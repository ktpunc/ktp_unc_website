import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import ts from 'typescript';

export function studioPortraitPath(assets, member) {
  return path.join(assets, 'studio-relit-headshots', path.basename(member.image, path.extname(member.image)) + '.png');
}

export async function validateStudioPortraits(members, assets, { allowMissing = false } = {}) {
  const names = new Set();
  const files = new Set();
  const fingerprints = new Map();
  const missing = [];
  const errors = [];
  const portraits = [];
  for (const member of members) {
    if (names.has(member.name)) errors.push(`Duplicate member: ${member.name}`);
    names.add(member.name);
    const file = studioPortraitPath(assets, member);
    if (files.has(file.toLowerCase())) errors.push(`Studio filename collision: ${member.name} (${file})`);
    files.add(file.toLowerCase());
    let data;
    try {
      data = await fs.readFile(file);
    } catch (error) {
      if (error.code === 'ENOENT') { missing.push(member.name); continue; }
      errors.push(`Cannot read ${member.name}: ${error.message}`);
      continue;
    }
    try {
      const metadata = await sharp(data, { failOn: 'warning' }).metadata();
      if (metadata.format !== 'png') errors.push(`Expected PNG: ${member.name}`);
      if (metadata.width < 235 || metadata.height < 274) errors.push(`Portrait too small: ${member.name} (${metadata.width}×${metadata.height})`);
      if (metadata.pages && metadata.pages !== 1) errors.push(`Expected one image: ${member.name}`);
      // Decode every pixel, not only the PNG header, to detect damaged/partial saves.
      const { data: pixels, info } = await sharp(data, { failOn: 'warning' }).rotate().removeAlpha().raw().toBuffer({ resolveWithObject: true });
      const fingerprint = createHash('sha256').update(`${info.width}x${info.height}x${info.channels}:`).update(pixels).digest('hex');
      if (fingerprints.has(fingerprint)) errors.push(`Identical portraits: ${fingerprints.get(fingerprint)} and ${member.name}`);
      fingerprints.set(fingerprint, member.name);
      portraits.push({ name: member.name, file, width: metadata.width, height: metadata.height, sha256: createHash('sha256').update(data).digest('hex') });
    } catch (error) {
      errors.push(`Cannot decode ${member.name}: ${error.message}`);
    }
  }
  if (missing.length && !allowMissing) errors.push(`Missing ${missing.length} studio portraits: ${missing.join(', ')}`);
  if (errors.length) throw new Error(`Studio validation failed:\n${errors.map(error => `- ${error}`).join('\n')}`);
  return { expected: members.length, complete: portraits.length, missing, portraits };
}

async function readActiveRoster(root) {
  const members = [];
  for (const year of [2027, 2028, 2029]) {
    const file = path.join(root, `src/app/members/gen_body_${year}.tsx`);
    const source = ts.createSourceFile(file, await fs.readFile(file, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    let found = false;
    function visit(node) {
      if (ts.isVariableDeclaration(node) && node.name.getText(source) === `class_${year}`) {
        if (!ts.isArrayLiteralExpression(node.initializer)) throw new Error(`Expected roster array in ${file}`);
        for (const object of node.initializer.elements) {
          const values = Object.fromEntries(object.properties.filter(property => ts.isPropertyAssignment(property) && ts.isStringLiteral(property.initializer)).map(property => [property.name.text, property.initializer.text]));
          if (!values.name || !values.image) throw new Error(`Roster member missing name/image in ${file}`);
          members.push({ name: values.name, image: values.image });
        }
        found = true;
      }
      ts.forEachChild(node, visit);
    }
    visit(source);
    if (!found) throw new Error(`No active roster in ${file}`);
  }
  return members;
}

async function main() {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const assets = path.join(root, 'artifacts/composite');
  const members = await readActiveRoster(root);
  const report = await validateStudioPortraits(members, assets, { allowMissing: process.argv.includes('--allow-missing') });
  console.log(`Studio portraits: ${report.complete}/${report.expected} present, fully decodable, sufficiently sized, and unique.`);
  if (report.missing.length) console.log(`Pending: ${report.missing.join(', ')}`);
  if (process.argv.includes('--check-composite') || process.argv.includes('--check-public')) {
    if (report.missing.length) throw new Error('Cannot verify a completed composite while studio portraits are missing.');
    const compositeDir = path.join(assets, 'studio-all');
    const roster = JSON.parse(await fs.readFile(path.join(compositeDir, 'roster.json'), 'utf8'));
    const expected = new Map(members.map(member => [member.name, member]));
    if (roster.length !== members.length || new Set(roster.map(member => member.name)).size !== members.length) throw new Error('Composite roster must contain each active member once.');
    for (const member of roster) {
      const original = expected.get(member.name);
      if (!original) throw new Error(`Unexpected composite member: ${member.name}`);
      const studioImage = path.relative(root, studioPortraitPath(assets, original)).split(path.sep).join('/');
      if (member.studioImage !== studioImage) throw new Error(`Composite is missing studio provenance for ${member.name}`);
    }
    const image = await fs.readFile(path.join(compositeDir, 'ktp-composite.png'));
    const { info } = await sharp(image, { failOn: 'warning' }).raw().toBuffer({ resolveWithObject: true });
    if (info.width !== 3600 || info.height !== 3300) throw new Error(`Unexpected composite dimensions: ${info.width}×${info.height}`);
    const svg = await fs.readFile(path.join(compositeDir, 'ktp-composite.svg'), 'utf8');
    if ((svg.match(/id="portrait-\d+"/g) ?? []).length !== members.length) throw new Error('Composite SVG does not contain one portrait per active member.');
    console.log(`Composite: ${members.length} roster entries and portrait frames; 3600×3300 image decodes successfully.`);
    if (process.argv.includes('--check-public')) {
      const publicImage = await fs.readFile(path.join(root, 'public/composites/ktp-spring-2027.png'));
      if (!image.equals(publicImage)) throw new Error('Members tab composite does not match the full studio composite.');
      console.log('Public Members tab image matches the studio composite byte for byte.');
    }
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(error => { console.error(error.message); process.exitCode = 1; });
}
