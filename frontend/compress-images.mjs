import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = 'public/images';
let count = 0;

for (const name of await readdir(root, { recursive: true })) {
  const format = { '.jpg': 'jpeg', '.jpeg': 'jpeg', '.webp': 'webp', '.avif': 'avif' }[path.extname(name).toLowerCase()];
  if (!format) continue;
  const file = path.join(root, name);
  const input = await readFile(file);
  const output = await sharp(input).rotate()
    .resize({ width: 1600, withoutEnlargement: true })
    .toFormat(format, { quality: format === 'avif' ? 55 : 75 })
    .toBuffer();
  if (output.length < input.length * 0.9) {
    await writeFile(file, output);
    count++;
  }
}
console.log(`Done. Compressed ${count} images.`);