#!/usr/bin/env node
import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';
import { promisify } from 'node:util';

import sharp from 'sharp';

import { sha256File } from './lib/catalog.mjs';
import { PAPER_PRINT_BORDER_PIXELS, prepareBorderedPaperPrint } from './lib/images.mjs';
import { createShopifyClient } from './lib/shopify.mjs';
import { storageConfig, storePrintFile } from './lib/storage.mjs';

const execFileAsync = promisify(execFile);
const PAPER_FINISHES = new Set(['Paper Print - Lustre', 'Paper Print - Photo Rag Matte']);

const wait = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

async function retry(operation, label, attempts = 4) {
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      if (attempt === attempts) break;
      console.warn(`${label} failed (attempt ${attempt}/${attempts}); retrying.`);
      await wait(attempt * 1000);
    }
  }
  throw lastError;
}

function parseArgs(argv) {
  const args = { apply: false, backupDir: path.resolve('.bulk-upload', 'paper-border-backups') };
  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];
    if (token === '--apply') args.apply = true;
    else if (token === '--backup-dir') {
      const value = argv[++index];
      if (!value) throw new Error('--backup-dir requires a path.');
      args.backupDir = path.resolve(value);
    } else throw new Error(`Unknown option: ${token}`);
  }
  return args;
}

function option(variant, name) {
  return variant.selectedOptions?.find((item) => item.name.toLowerCase() === name.toLowerCase())?.value;
}

function isPaperVariant(variant) {
  return PAPER_FINISHES.has(option(variant, 'Finish')) && option(variant, 'Size') === '12x18';
}

function parseMapping(variant) {
  try {
    return JSON.parse(variant.mapping?.value || 'null');
  } catch {
    return null;
  }
}

async function productsWithPaperVariants(client) {
  const data = await client.graphql(`
    query ActivePaperPrintProducts {
      products(first: 250, query: "status:active", sortKey: TITLE) {
        nodes {
          id title handle status productType
          source: metafield(namespace: "rowland", key: "source_object_key") { value }
          variants(first: 250) {
            nodes {
              id title selectedOptions { name value }
              source: metafield(namespace: "rowland", key: "source_object_key") { value }
              mapping: metafield(namespace: "rowland", key: "whcc_mapping") { value }
            }
          }
        }
      }
    }
  `);
  return (data.products?.nodes || [])
    .filter((product) => !product.productType || product.productType === 'Fine Art Print')
    .map((product) => ({ ...product, paperVariants: product.variants.nodes.filter(isPaperVariant) }))
    .filter((product) => product.paperVariants.length > 0);
}

function validate(products) {
  const errors = [];
  for (const product of products) {
    if (!product.source?.value) errors.push(`${product.title}: missing product source file.`);
    for (const variant of product.paperVariants) {
      const mapping = parseMapping(variant);
      const finish = option(variant, 'Finish');
      const expectedProduct = finish === 'Paper Print - Lustre' ? 'photo-print' : 'fine-art-print';
      if (!mapping) errors.push(`${product.title} / ${variant.title}: missing WHCC mapping.`);
      else if (mapping.productRef !== expectedProduct || mapping.size !== '12x18' || mapping.finish !== finish) {
        errors.push(`${product.title} / ${variant.title}: unexpected WHCC mapping.`);
      }
    }
  }
  if (errors.length) throw new Error(`Migration preflight failed:\n${errors.map((error) => `  - ${error}`).join('\n')}`);
}

async function downloadR2Object(config, key, destination) {
  if (config.provider !== 'wrangler-r2') {
    throw new Error('This maintenance command currently requires the Wrangler R2 storage configuration.');
  }
  const cli = path.resolve('node_modules', 'wrangler', 'bin', 'wrangler.js');
  await execFileAsync(process.execPath, [
    cli,
    'r2', 'object', 'get', `${config.bucket}/${key}`,
    '--file', destination,
    '--remote',
  ], { windowsHide: true, maxBuffer: 2 * 1024 * 1024 });
}

async function verifyBorder(filename) {
  const metadata = await sharp(filename).metadata();
  if (metadata.width !== 5400 && metadata.height !== 5400) throw new Error(`${filename}: expected a 12x18 300-PPI file.`);
  if (metadata.width !== 3600 && metadata.height !== 3600) throw new Error(`${filename}: expected a 12x18 300-PPI file.`);
  if (metadata.density !== 300 || !metadata.hasProfile) throw new Error(`${filename}: missing 300-PPI metadata or ICC profile.`);
  const landscape = metadata.width > metadata.height;
  const inset = 10;
  const sampleSpan = PAPER_PRINT_BORDER_PIXELS - (inset * 2);
  const sample = await sharp(filename).extract({
    left: landscape ? Math.floor(metadata.width / 2) - 5 : inset,
    top: landscape ? inset : Math.floor(metadata.height / 2) - 5,
    width: landscape ? 10 : sampleSpan,
    height: landscape ? sampleSpan : 10,
  }).raw().toBuffer();
  if (![...sample].every((channel) => channel >= 245)) throw new Error(`${filename}: half-inch white border validation failed.`);
}

async function setVariantSources(client, changes, backupPath, backup) {
  for (let index = 0; index < changes.length; index += 25) {
    const group = changes.slice(index, index + 25);
    const data = await client.graphql(`
      mutation SetCorrectedPaperSources($metafields: [MetafieldsSetInput!]!) {
        metafieldsSet(metafields: $metafields) { userErrors { field message code } }
      }
    `, {
      metafields: group.map((change) => ({
        ownerId: change.variantId,
        namespace: 'rowland',
        key: 'source_object_key',
        type: 'single_line_text_field',
        value: change.newSource,
      })),
    });
    const errors = data.metafieldsSet?.userErrors || [];
    if (errors.length) throw new Error(errors.map((error) => `${error.field?.join('.')}: ${error.message}`).join('; '));
    backup.appliedVariantIds.push(...group.map((change) => change.variantId));
    await writeFile(backupPath, `${JSON.stringify(backup, null, 2)}\n`, 'utf8');
  }
}

async function main(argv = process.argv.slice(2)) {
  const args = parseArgs(argv);
  const client = await createShopifyClient({});
  const products = await productsWithPaperVariants(client);
  validate(products);
  const variantCount = products.reduce((sum, product) => sum + product.paperVariants.length, 0);
  console.log(`${args.apply ? 'APPLY' : 'DRY RUN'}: ${products.length} active product(s), ${variantCount} paper variant(s).`);
  console.log(`New minimum border: ${PAPER_PRINT_BORDER_PIXELS / 300} inch at 300 PPI.`);
  if (!args.apply) {
    for (const product of products) console.log(`  ${product.title}: ${product.paperVariants.length} paper variant(s)`);
    console.log('Dry run complete. Nothing was uploaded or changed.');
    return;
  }

  const config = storageConfig();
  if (!config) throw new Error('Private fulfillment storage is not configured.');
  await mkdir(args.backupDir, { recursive: true });
  const checkpointPath = path.join(args.backupDir, 'paper-border-preparation-half-inch.json');
  let checkpoint = { borderPixels: PAPER_PRINT_BORDER_PIXELS, prepared: {} };
  try {
    const saved = JSON.parse(await readFile(checkpointPath, 'utf8'));
    if (saved.borderPixels === PAPER_PRINT_BORDER_PIXELS && saved.prepared) checkpoint = saved;
  } catch (error) {
    if (error?.code !== 'ENOENT') throw error;
  }
  const temp = await mkdtemp(path.join(os.tmpdir(), 'rowland-paper-border-migration-'));
  const changes = [];
  try {
    for (let index = 0; index < products.length; index += 1) {
      const product = products[index];
      const saved = checkpoint.prepared[product.id];
      if (saved?.productSource === product.source.value && saved?.newSource) {
        for (const variant of product.paperVariants) {
          changes.push({
            productId: product.id,
            product: product.title,
            handle: product.handle,
            variantId: variant.id,
            variant: variant.title,
            previousSource: variant.source?.value || null,
            newSource: saved.newSource,
          });
        }
        console.log(`[${index + 1}/${products.length}] Reused ${product.title}`);
        continue;
      }
      const master = path.join(temp, `${product.handle}-master.jpg`);
      const bordered = path.join(temp, `${product.handle}-paper-12x18-half-inch-border.jpg`);
      await retry(() => downloadR2Object(config, product.source.value, master), `Download for ${product.title}`);
      await prepareBorderedPaperPrint({ filename: master, title: product.title }, bordered);
      await verifyBorder(bordered);
      const checksum = await sha256File(bordered);
      const stored = await retry(() => storePrintFile(bordered, checksum), `Upload for ${product.title}`);
      if (!stored?.key) throw new Error(`${product.title}: corrected fulfillment file was not stored.`);
      for (const variant of product.paperVariants) {
        changes.push({
          productId: product.id,
          product: product.title,
          handle: product.handle,
          variantId: variant.id,
          variant: variant.title,
          previousSource: variant.source?.value || null,
          newSource: stored.key,
        });
      }
      checkpoint.prepared[product.id] = { product: product.title, productSource: product.source.value, newSource: stored.key };
      checkpoint.updatedAt = new Date().toISOString();
      await writeFile(checkpointPath, `${JSON.stringify(checkpoint, null, 2)}\n`, 'utf8');
      await rm(master, { force: true });
      await rm(bordered, { force: true });
      console.log(`[${index + 1}/${products.length}] Prepared ${product.title}`);
    }

    await writeFile(path.join(temp, 'complete.marker'), 'prepared\n', 'utf8');
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupPath = path.join(args.backupDir, `paper-border-migration-${stamp}.json`);
    const backup = {
      createdAt: new Date().toISOString(),
      borderPixels: PAPER_PRINT_BORDER_PIXELS,
      products: products.length,
      variants: changes.length,
      changes,
      appliedVariantIds: [],
    };
    await writeFile(backupPath, `${JSON.stringify(backup, null, 2)}\n`, { encoding: 'utf8', flag: 'wx' });
    console.log(`Rollback manifest: ${backupPath}`);
    await setVariantSources(client, changes, backupPath, backup);

    const verified = await productsWithPaperVariants(client);
    const liveSources = new Map(verified.flatMap((product) => product.paperVariants.map((variant) => [variant.id, variant.source?.value])));
    const mismatches = changes.filter((change) => liveSources.get(change.variantId) !== change.newSource);
    if (mismatches.length) throw new Error(`${mismatches.length} Shopify variant source update(s) did not verify.`);
    backup.completedAt = new Date().toISOString();
    await writeFile(backupPath, `${JSON.stringify(backup, null, 2)}\n`, 'utf8');
    checkpoint.completedAt = backup.completedAt;
    await writeFile(checkpointPath, `${JSON.stringify(checkpoint, null, 2)}\n`, 'utf8');
    console.log(`Verified ${changes.length} corrected paper variant source(s).`);
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
}

main().catch((error) => {
  console.error(`ERROR: ${error.message}`);
  process.exitCode = 1;
});
