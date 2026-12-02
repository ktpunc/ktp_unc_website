import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const assets = path.join(root, 'artifacts/composite');
const manifest = JSON.parse(await fs.readFile(path.join(assets, 'studio-manifest.json'), 'utf8'));
const edited = process.argv.includes('--edited');
const items = [];
const labels = [];
const esc = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
for (const [index, member] of manifest.entries()) {
  const x = (index % 8) * 185, y = Math.floor(index / 8) * 255;
  let input = edited ? member.output : member.input;
  try { await fs.access(input); } catch { input = member.original; }
  items.push({input: await sharp(input).resize(175, 219, {fit: 'cover'}).jpeg().toBuffer(), left: x + 5, top: y});
  labels.push(`<text x="${x + 92}" y="${y + 237}" text-anchor="middle">${esc(member.name)}</text>`);
}
const height = Math.ceil(manifest.length / 8) * 255;
items.push({input: Buffer.from(`<svg width="1480" height="${height}"><g fill="white" font-family="Arial" font-size="12">${labels.join('')}</g></svg>`), left:0, top:0});
await sharp({create:{width:1480,height,channels:3,background:'#3E64A5'}}).composite(items).jpeg({quality:90}).toFile(path.join(assets, edited ? 'studio-edited-contact.jpg' : 'studio-input-contact.jpg'));
