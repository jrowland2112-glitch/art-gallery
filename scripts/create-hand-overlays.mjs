import sharp from 'sharp';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const assets = path.join(root, 'assets');
const width = 1400;
const height = 1120;

const definitions = [
  { source: 'metal-lifestyle-landscape.jpg', output: 'metal-lifestyle-landscape-right-hand-overlay.png', roi: [1140, 700, 150, 210] },
  { source: 'metal-lifestyle-portrait.jpg', output: 'metal-lifestyle-portrait-left-hand-overlay.png', roi: [320, 790, 120, 170] },
  { source: 'metal-lifestyle-portrait.jpg', output: 'metal-lifestyle-portrait-right-hand-overlay.png', roi: [950, 790, 120, 190] },
  { source: 'gallery-wrap-lifestyle-landscape.jpg', output: 'gallery-wrap-lifestyle-landscape-left-hand-overlay.png', roi: [130, 710, 120, 170] },
  { source: 'gallery-wrap-lifestyle-landscape.jpg', output: 'gallery-wrap-lifestyle-landscape-right-hand-overlay.png', roi: [1140, 700, 150, 210] },
  { source: 'gallery-wrap-lifestyle-portrait.jpg', output: 'gallery-wrap-lifestyle-portrait-left-hand-overlay.png', roi: [320, 790, 120, 170] },
  { source: 'gallery-wrap-lifestyle-portrait.jpg', output: 'gallery-wrap-lifestyle-portrait-right-hand-overlay.png', roi: [950, 790, 120, 190] },
];

function skinAlpha(r, g, b) {
  const cb = 128 - (0.168736 * r) - (0.331264 * g) + (0.5 * b);
  const cr = 128 + (0.5 * r) - (0.418688 * g) - (0.081312 * b);
  if (r < 75 || r < g || g < b || cb < 72 || cb > 132 || cr < 132 || cr > 180) return 0;
  const warmth = Math.min(r - g, g - b, r - b);
  const edge = Math.min((cr - 132) / 6, (180 - cr) / 8, (132 - cb) / 8, (r - 75) / 20);
  return Math.max(0, Math.min(255, Math.round(255 * Math.min(1, edge + (warmth / 40)))));
}

async function createOverlay({ source, output, roi }) {
  const input = sharp(path.join(assets, source));
  const { data, info } = await input.raw().toBuffer({ resolveWithObject: true });
  const rgba = Buffer.alloc(width * height * 4);
  const [left, top, roiWidth, roiHeight] = roi;
  for (let y = top; y < top + roiHeight; y += 1) {
    for (let x = left; x < left + roiWidth; x += 1) {
      const inputOffset = (y * info.width + x) * info.channels;
      const outputOffset = (y * width + x) * 4;
      const r = data[inputOffset];
      const g = data[inputOffset + 1];
      const b = data[inputOffset + 2];
      rgba[outputOffset] = r;
      rgba[outputOffset + 1] = g;
      rgba[outputOffset + 2] = b;
      rgba[outputOffset + 3] = skinAlpha(r, g, b);
    }
  }
  await sharp(rgba, { raw: { width, height, channels: 4 } }).png().toFile(path.join(assets, output));
}

for (const definition of definitions) await createOverlay(definition);

// Preserve the already-approved landscape metal left-hand extraction and report all overlay bounds.
const outputs = ['metal-lifestyle-landscape-left-hand-overlay.png', ...definitions.map(({ output }) => output)];
for (const output of outputs) {
  const { data, info } = await sharp(path.join(assets, output)).raw().toBuffer({ resolveWithObject: true });
  let count = 0;
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < info.height; y += 1) {
    for (let x = 0; x < info.width; x += 1) {
      if (data[(y * info.width + x) * 4 + 3] > 0) {
        count += 1;
        minX = Math.min(minX, x);
        minY = Math.min(minY, y);
        maxX = Math.max(maxX, x);
        maxY = Math.max(maxY, y);
      }
    }
  }
  console.log(JSON.stringify({ output, count, bounds: [minX, minY, maxX, maxY] }));
}

