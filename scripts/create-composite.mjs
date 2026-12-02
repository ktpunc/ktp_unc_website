import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import sharp from 'sharp';
import { studioPortraitPath, validateStudioPortraits } from './validate-studio.mjs';

// Standalone poster only. The class pages remain the source of truth.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const assets = path.join(root, 'artifacts', 'composite');
const prepareStudio = process.argv.includes('--prepare-studio');
const studioAll = process.argv.includes('--studio-all');
const publishStudio = process.argv.includes('--publish-studio');
const studioRelit = process.argv.includes('--studio-relit');
if (publishStudio && (!studioAll || prepareStudio || studioRelit)) throw new Error('--publish-studio requires --studio-all and cannot be combined with --prepare-studio or --studio-relit.');
if (studioAll && (prepareStudio || studioRelit)) throw new Error('--studio-all cannot be combined with --prepare-studio or --studio-relit.');
const studioSample = studioRelit || studioAll;
const out = studioAll ? path.join(assets, 'studio-all') : studioSample ? path.join(assets, 'studio-relit') : assets;
async function readArray(file, variable) {
  const source = ts.createSourceFile(file, await fs.readFile(path.join(root, file), 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  let result;
  function visit(node) {
    if (ts.isVariableDeclaration(node) && node.name.getText(source) === variable) {
      result = node.initializer.elements.map(object => Object.fromEntries(object.properties.map(property => {
        const value = property.initializer;
        if (!ts.isStringLiteral(value) && !ts.isNumericLiteral(value)) throw new Error('Expected literal roster data');
        return [property.name.text, ts.isNumericLiteral(value) ? Number(value.text) : value.text];
      })));
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
  if (!result) throw new Error(`Roster not found: ${variable}`);
  return result;
}
const roster = [];
for (const year of [2027, 2028, 2029]) {
  const members = await readArray(`src/app/members/gen_body_${year}.tsx`, `class_${year}`);
  roster.push(...members.map(member => ({ ...member, year })));
}
const unique = new Map(roster.map(member => [member.name, member]));
if (unique.size !== roster.length) throw new Error('Duplicate class roster entries');
const executives = await readArray('src/app/members/executive_board.tsx', 'executiveMembers');
for (const member of executives) if (!unique.has(member.name)) throw new Error(`Executive absent from active classes: ${member.name}`);
const executiveByName = new Map(executives.map(member => [member.name, member]));
const pledgeClasses = ['Alpha', 'Beta', 'Gamma', 'Delta', 'Epsilon', 'Zeta', 'Eta', 'Theta', 'Iota', 'Kappa'];
const membersWithRoles = roster.map(member => ({ ...member, ...executiveByName.get(member.name) }));
if (roster.some(member => !pledgeClasses.includes(member.class))) throw new Error('Unknown pledge class');
const leaders = ['President', 'Vice President'].map(title => {
  const matches = membersWithRoles.filter(member => title === 'Vice President'
    ? member.title?.startsWith('Vice President')
    : member.title === title);
  if (matches.length !== 1) throw new Error(`Expected one ${title}`);
  return matches[0];
});
const leaderNames = new Set(leaders.map(member => member.name));
const surname = member => member.name.trim().split(/\s+/).at(-1);
const remainingBoard = executives.filter(member => !leaderNames.has(member.name)).map(member => ({ ...unique.get(member.name), ...member }));
const executiveNames = new Set(executives.map(member => member.name));
const compositeTitle = member => ({
  'Ally Organo': 'Vice President',
  'Annalyn Crumpton': 'Director of Membership',
}[member.name] ?? member.title);
const board = [remainingBoard[0], ...leaders, remainingBoard[1], ...remainingBoard.slice(2)];
const ordered = membersWithRoles.filter(member => !executiveNames.has(member.name)).sort((a, b) =>
  pledgeClasses.indexOf(a.class) - pledgeClasses.indexOf(b.class) ||
  surname(a).localeCompare(surname(b)) || a.name.localeCompare(b.name)
);

const W = 3600, H = 3300, BLUE = '#3CDFFF', NAVY = '#3E64A5';
const escape = value => String(value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[ch]));
const parts = [`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><title>Kappa Theta Pi — UNC active chapter composite</title><desc>${roster.length} unique active members. Equal-sized portraits, executive board across the top with President and Vice President at top center. Four officers over eleven, with members framing the central title and crest before continuing in full rows. Remaining members by pledge class in Greek order, alphabetical by last name within each class.</desc><rect width="${W}" height="${H}" fill="${NAVY}"/><rect x="35" y="35" width="${W - 70}" height="${H - 70}" fill="none" stroke="${BLUE}" stroke-width="4"/><rect x="49" y="49" width="${W - 98}" height="${H - 98}" fill="none" stroke="${BLUE}" stroke-opacity=".5"/>`];
function text(value, x, y, size, options = '') {
  parts.push(`<text x="${x}" y="${y}" text-anchor="middle" font-family="Arial, sans-serif" font-size="${size}" fill="white" ${options}>${escape(value)}</text>`);
}
const pw = 235, ph = 274, start = 110;
const columns = 12;
const step = (W - 2 * start - pw) / (columns - 1);
const slots = [];
// Member rows widen around the central title, then continue across the poster.
for (const [row, cols] of [[0, [0, 1, 2, 9, 10, 11]], [1, [0, 1, 2, 3, 8, 9, 10, 11]]]) {
  for (const col of cols) slots.push([start + col * step, 795 + row * 350]);
}
for (let offset = slots.length, row = 2; offset < ordered.length; offset += columns, row++) {
  const count = Math.min(columns, ordered.length - offset);
  const rowStart = (W - ((count - 1) * step + pw)) / 2;
  for (let col = 0; col < count; col++) slots.push([rowStart + col * step, 795 + row * 350]);
}
// Four officers over eleven, with President and VP as the centered top pair.
const boardWidth = pw, boardHeight = ph;
// Optional composite-only viewports: left, top, width, height as image fractions.
const studioCrops = {
  'Trisha Deepak': [.05, .04, .90, .84],
  'Nithya Indlamuri': [.08, .17, .84, .785],
  'Abhiraam Aremanda': [.068, .135, .864, .807],
};
const placements = [...board.map((member, index) => {
  const row = index < 4 ? 0 : 1;
  const count = row === 0 ? 4 : board.length - 4;
  const column = row === 0 ? index : index - 4;
  return { member, slot: [(W - ((count - 1) * step + pw)) / 2 + column * step, 95 + row * 350] };
}), ...ordered.map((member, index) => ({ member, slot: slots[index] }))];
if (placements.length !== roster.length || new Set(placements.map(({ member }) => member.name)).size !== roster.length) throw new Error('Composite must include each active member once');
const studioNames = new Set(['Zoe Ray', 'Chet Allen', 'Ally Organo', 'Molly Yang']);
const usesStudio = member => studioAll || (studioRelit && studioNames.has(member.name));
if (studioSample) {
  const report = await validateStudioPortraits(placements.map(({ member }) => member).filter(usesStudio), assets);
  console.log(`Validated ${report.complete} studio portraits before rendering.`);
}
await fs.mkdir(out, { recursive: true });
if (prepareStudio) {
  const sourceDir = path.join(assets, 'studio-inputs');
  await fs.mkdir(sourceDir, { recursive: true });
  const manifest = [];
  for (const { member } of placements) {
    const file = path.basename(member.image, path.extname(member.image));
    const original = path.join(root, 'public', member.image.replace(/^\//, ''));
    const source = await sharp(original).rotate().toBuffer({ resolveWithObject: true });
    const ratio = 4 / 5;
    const width = Math.min(source.info.width, Math.floor(source.info.height * ratio));
    const height = Math.floor(width / ratio);
    const pos = member.imagePosition ?? 'center top';
    const vertical = pos.includes('%') ? Number(pos.match(/([\d.]+)%/)[1]) / 100 : pos.includes('top') ? 0 : .5;
    const target = path.join(sourceDir, file + '.jpg');
    await sharp(source.data).extract({left: Math.floor((source.info.width - width) / 2), top: Math.floor((source.info.height - height) * vertical), width, height}).resize({width: 1024, withoutEnlargement: true}).jpeg({quality: 94}).toFile(target);
    const output = path.join(assets, 'studio-relit-headshots', file + '.png');
    let complete = false;
    try { await fs.access(output); complete = true; } catch {}
    manifest.push({name: member.name, original, input: target, output, complete});
  }
  await fs.writeFile(path.join(assets, 'studio-manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  console.log(`Prepared ${manifest.length} portraits; ${manifest.filter(member => member.complete).length} edits already saved.`);
  process.exit(0);
}
for (const { member, slot: [x, y] } of placements) {
  const pw = executiveNames.has(member.name) ? boardWidth : 235;
  const ph = executiveNames.has(member.name) ? boardHeight : 274;
  const input = usesStudio(member)
    ? studioPortraitPath(assets, member)
    : path.join(root, 'public', member.image.replace(/^\//, ''));
  const relitPortrait = studioAll || (studioRelit && studioNames.has(member.name));
  // Refine framing for the composite while retaining each full edited portrait.
  let portrait = sharp(input).rotate();
  const viewport = relitPortrait ? studioCrops[member.name] : undefined;
  if (viewport) {
    const size = await portrait.metadata();
    const [left, top, width, height] = viewport;
    portrait = portrait.extract({left: Math.round(left * size.width), top: Math.round(top * size.height), width: Math.round(width * size.width), height: Math.round(height * size.height)});
  }
  const meta = await portrait.toBuffer({ resolveWithObject: true });
  const scale = relitPortrait ? 1 : member.imageScale ?? 1;
  const ratio = Math.max(pw / meta.info.width, ph / meta.info.height);
  const rw = Math.max(pw, Math.round(meta.info.width * ratio));
  const rh = Math.max(ph, Math.round(meta.info.height * ratio));
  const pos = relitPortrait ? 'center' : member.imagePosition ?? 'center top';
  const vertical = pos.includes('%') ? Number(pos.match(/([\d.]+)%/)[1]) / 100 : pos.includes('top') ? 0 : .5;
  let photo = await sharp(meta.data).resize(rw, rh).extract({ left: Math.round((rw - pw) / 2), top: Math.round((rh - ph) * vertical), width: pw, height: ph }).toBuffer();
  if (scale > 1) {
    const sw = Math.round(pw * scale), sh = Math.round(ph * scale);
    photo = await sharp(photo).resize(sw, sh).extract({ left: Math.round((sw - pw) / 2), top: Math.round((sh - ph) / 2), width: pw, height: ph }).toBuffer();
  }
  photo = await sharp(photo).jpeg({ quality: 94 }).toBuffer();
  const clipId = `portrait-${placements.findIndex(placement => placement.member.name === member.name)}`;
  const cx = x + pw / 2, cy = y + ph / 2;
  parts.push(`<g><title>${escape(member.name)}${member.title ? ` · ${escape(member.title)}` : ''}</title><defs><clipPath id="${clipId}"><ellipse cx="${cx}" cy="${cy}" rx="${pw / 2}" ry="${ph / 2}"/></clipPath></defs><image x="${x}" y="${y}" width="${pw}" height="${ph}" clip-path="url(#${clipId})" xlink:href="data:image/jpeg;base64,${photo.toString('base64')}"/><ellipse cx="${cx}" cy="${cy}" rx="${pw / 2 + 2}" ry="${ph / 2 + 2}" fill="none" stroke="${BLUE}" stroke-width="3"/></g>`);
  text(member.name.toUpperCase(), x + pw / 2, y + ph + 22, member.name.length > 20 ? 14 : 16, 'font-weight="700"');
  if (compositeTitle(member)) {
    const title = compositeTitle(member).replace('Director of ', '').replace('Professional Dev.', 'Professional Development');
    text(title, x + pw / 2, y + ph + 42, title.length > 26 ? 11 : 12);
  }
}

parts.push(`<g transform="translate(${(W - 3600) / 2},0)">`);
text('Kappa Theta Pi', 1800, 910, 130, 'style="font-family:Old English Text MT, Georgia, serif"');
text('ETA CHAPTER', 1800, 965, 24, `style="fill:${BLUE}" letter-spacing="6"`);
const crest = await fs.readFile(path.join(assets, 'ktp-unc-crest.png'));
parts.push(`<image x="1630" y="1110" width="340" height="340" xlink:href="data:image/png;base64,${crest.toString('base64')}"/>`);
text('Spring', 1400, 1310, 76, 'style="font-family:Old English Text MT, Georgia, serif"');
text('2027', 2200, 1310, 76, 'style="font-family:Old English Text MT, Georgia, serif"');
text('University of North Carolina', 1800, 1030, 58, 'style="font-family:Old English Text MT, Georgia, serif"');
text('at Chapel Hill', 1800, 1090, 46, 'style="font-family:Old English Text MT, Georgia, serif"');
parts.push('</g>');
text('KAPPA THETA PI  ·  UNC CHAPEL HILL', W / 2, H - 90, 18, 'letter-spacing="4"');
parts.push('</svg>');
const svg = parts.join('\n');
await fs.writeFile(path.join(out, 'ktp-composite.svg'), svg);
await sharp(Buffer.from(svg)).png().withMetadata({ density: 150 }).toFile(path.join(out, 'ktp-composite.png'));
const publicComposites = path.join(root, 'public', 'composites');
await sharp(Buffer.from(svg)).resize({ width: 1800 }).jpeg({ quality: 90 }).toFile(path.join(out, 'ktp-composite-preview.jpg'));
await fs.writeFile(path.join(out, 'roster.json'), JSON.stringify(placements.map(({ member, slot: [x, y] }) => {
  const { name, class: pledgeClass, year, title, secondaryTitle, image } = member;
  const studioImage = usesStudio(member) ? path.relative(root, studioPortraitPath(assets, member)).split(path.sep).join('/') : undefined;
  return { name, pledgeClass, year, title, secondaryTitle, image, studioImage, studioCrop: usesStudio(member) ? studioCrops[name] : undefined, x, y };
}), null, 2) + '\n');
if (!studioSample || publishStudio) {
  await fs.mkdir(publicComposites, { recursive: true });
  await fs.copyFile(path.join(out, 'ktp-composite.png'), path.join(publicComposites, 'ktp-spring-2027.png'));
}
console.log(`Created composite: ${placements.length} unique active members; executive board across the top, President and Vice President centered, remaining members sorted by pledge class and surname.\n${out}`);
