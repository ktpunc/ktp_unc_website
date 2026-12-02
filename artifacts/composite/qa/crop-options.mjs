import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
const dir = path.resolve('artifacts/composite/studio-relit-headshots');
const output = path.resolve('artifacts/composite/qa');
const crops = {
  trishadeepak2: { left:.05, top:.04, width:.90, height:.84 },
  nithya: { left:.08, top:.17, width:.84, height:.785 },
  abhi: { left:.068, top:.135, width:.864, height:.807 },
};
const files = ['zoeray','chet_headshot','trishadeepak2','nithya','abhi'];
const pieces = [];
const names = [];
const mask = Buffer.from('<svg width="235" height="274"><ellipse cx="117.5" cy="137" rx="117.5" ry="137" fill="white"/></svg>');
for (let row = 0; row < 2; row++) {
  for (const [i, file] of files.entries()) {
    const input = path.join(dir,file+'.png');
    let photo = sharp(input);
    const crop = row === 1 ? crops[file] : null;
    if (crop) {
      const m = await photo.metadata();
      photo = photo.extract({left:Math.round(crop.left*m.width),top:Math.round(crop.top*m.height),width:Math.round(crop.width*m.width),height:Math.round(crop.height*m.height)});
    }
    const resized = await photo.resize(235,274,{fit:'cover'}).png().toBuffer();
    const oval = await sharp(resized).composite([{input:mask,blend:'dest-in'}]).png().toBuffer();
    const x = i*250+7, y = row*340+35;
    pieces.push({input:oval,left:x,top:y});
    names.push(`<text x="${x+117}" y="${y+297}" text-anchor="middle">${file}</text>`);
  }
}
pieces.push({input:Buffer.from(`<svg width="1250" height="680"><g fill="white" font-family="Arial" font-size="17"><text x="10" y="23">CURRENT CROP</text><text x="10" y="363">PROPOSED CROP (Zoe/Chet unchanged)</text>${names.join('')}</g></svg>`),left:0,top:0});
await sharp({create:{width:1250,height:680,channels:3,background:'#3E64A5'}}).composite(pieces).png().toFile(path.join(output,'crop-options.png'));
await fs.writeFile(path.join(output,'crop-options.json'), JSON.stringify(crops,null,2)+'\n');
