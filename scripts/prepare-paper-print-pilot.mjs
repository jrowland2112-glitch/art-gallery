#!/usr/bin/env node
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

import { sha256File } from './lib/catalog.mjs';
import { prepareBorderedPaperPrint } from './lib/images.mjs';

export async function prepareGladeCreekPaperPilot({
  source = 'C:/Users/jrowl/OneDrive/Desktop/WHCC_Upload_Photos/Glade_Creek_Grist_Mill_WHCC.jpg',
  destination = path.resolve('.bulk-upload', 'paper-print-pilot', 'Glade_Creek_Grist_Mill_12x18_bordered.jpg'),
  output = console,
} = {}) {
  const prepared = await prepareBorderedPaperPrint({ filename: source, title: 'Glade Creek Grist Mill' }, destination);
  const checksum = await sha256File(destination);
  output.log(`Prepared bordered paper-print pilot: ${destination}`);
  output.log(`Output: ${prepared.width}x${prepared.height}px, 300 PPI, embedded sRGB, ${(prepared.size / 1024 / 1024).toFixed(2)} MB`);
  output.log('The source photograph was not modified or cropped.');
  return { ...prepared, checksum };
}

if (fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  prepareGladeCreekPaperPilot().catch((error) => {
    console.error(`ERROR: ${error.message}`);
    process.exitCode = 1;
  });
}
