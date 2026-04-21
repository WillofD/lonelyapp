/**
 * Auto-crops 4x3 portrait grids into individual avatar images.
 *
 * SETUP:
 *   cd scripts/avatars
 *   npm install sharp
 *
 * USAGE:
 *   1. Place your 3 grid images in scripts/avatars/input/ with these exact names:
 *        north.jpg     → North Indian grid (for hi, mr, pa, gu)
 *        general.jpg   → General Indian grid (for en fallback)
 *        south.jpg     → South Indian grid (for kn, ta, te, ml)
 *   2. Run: node crop-avatars.js
 *   3. Check output/ folder — 36 individual portraits ready to upload
 */

const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const INPUT_DIR = path.join(__dirname, 'input');
const OUTPUT_DIR = path.join(__dirname, 'output');

const GRIDS = [
  { file: 'north.jpg',   prefix: 'north',   cols: 4, rows: 3 },
  { file: 'general.jpg', prefix: 'general', cols: 4, rows: 3 },
  { file: 'south.jpg',   prefix: 'south',   cols: 4, rows: 3 },
];

async function cropGrid({ file, prefix, cols, rows }) {
  const inputPath = path.join(INPUT_DIR, file);

  if (!fs.existsSync(inputPath)) {
    console.warn(`  ⚠️  Skipping ${file} — not found in input/`);
    return 0;
  }

  const outDir = path.join(OUTPUT_DIR, prefix);
  fs.mkdirSync(outDir, { recursive: true });

  const meta = await sharp(inputPath).metadata();
  const cellW = Math.floor(meta.width / cols);
  const cellH = Math.floor(meta.height / rows);

  let count = 1;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const outFile = path.join(outDir, `${prefix}_${count}.jpg`);
      await sharp(inputPath)
        .extract({ left: col * cellW, top: row * cellH, width: cellW, height: cellH })
        .resize(300, 300, { fit: 'cover', position: 'top' })
        .jpeg({ quality: 82, mozjpeg: true })
        .toFile(outFile);
      count++;
    }
  }

  const saved = count - 1;
  console.log(`  ✅ ${prefix}: ${saved} portraits saved → output/${prefix}/`);
  return saved;
}

async function main() {
  console.log('\n🖼️  LonelyApp Avatar Cropper\n');
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  let total = 0;
  for (const grid of GRIDS) {
    total += await cropGrid(grid);
  }

  if (total === 0) {
    console.log('\n❌ No images processed. Did you place grid images in input/ folder?');
    console.log('   Expected files: north.jpg, general.jpg, south.jpg\n');
    return;
  }

  console.log(`\n🎉 Done! ${total} portraits ready in output/`);
  console.log('👉 Next step: run node upload-avatars.js\n');
}

main().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});
