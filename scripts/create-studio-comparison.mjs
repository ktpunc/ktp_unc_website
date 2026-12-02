import sharp from 'sharp';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const assets = path.join(root, 'artifacts/composite');
const sampleFolder = 'studio-relit';
const crop = { left: 1200, top: 70, width: 1200, height: 365 };
const before = await sharp(path.join(assets, 'ktp-composite.png')).extract(crop).png().toBuffer();
const after = await sharp(path.join(assets, sampleFolder, 'ktp-composite.png')).extract(crop).png().toBuffer();
const labels = Buffer.from('<svg width="1200" height="900"><g font-family="Arial" font-size="24" fill="white"><text x="30" y="38">ORIGINAL PHOTOS</text><text x="30" y="488">SLATE-BLUE BACKDROP + SOFT STUDIO LIGHTING</text></g></svg>');
await sharp({ create: { width: 1200, height: 900, channels: 3, background: '#3E64A5' } })
  .composite([{ input: before, left: 0, top: 55 }, { input: after, left: 0, top: 505 }, { input: labels, left: 0, top: 0 }])
  .png().toFile(path.join(assets, sampleFolder, 'top-four-comparison.png'));
