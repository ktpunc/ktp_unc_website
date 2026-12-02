import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
const assets = path.resolve('artifacts/composite');
const manifest = JSON.parse(await fs.readFile(path.join(assets, 'studio-manifest.json'), 'utf8'));
const names = ['Trisha Deepak', 'Andrew Wang', 'Abhiraam Aremanda', 'Yewon Song', 'Nithya Indlamuri', 'Dao Bui'];
const pieces = [];
const labels = [];
for (const [i, name] of names.entries()) {
  const member = manifest.find(member => member.name === name);
  const x = (i % 2) * 640, y = Math.floor(i / 2) * 430;
  for (const [j, input] of [member.input, member.output].entries()) pieces.push({input: await sharp(input).resize(300, 375, {fit:'cover'}).png().toBuffer(), left:x + j * 310, top:y + 30});
  labels.push(`<text x="${x + 10}" y="${y + 20}">${name}: original / edited</text>`);
}
pieces.push({input:Buffer.from(`<svg width="1280" height="1290"><g fill="white" font-family="Arial" font-size="18">${labels.join('')}</g></svg>`),left:0,top:0});
await sharp({create:{width:1280,height:1290,channels:3,background:'#3E64A5'}}).composite(pieces).jpeg({quality:92}).toFile(path.join(assets,'qa/portrait-pairs.jpg'));
