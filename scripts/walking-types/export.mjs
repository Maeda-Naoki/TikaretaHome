import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { Resvg } from '@resvg/resvg-js';

import { art, artwork, illustration } from './art.mjs';
import { types } from './copy.mjs';
import { layoutQuote } from './quote.mjs';

const check = process.argv.includes('--check');
const renderPosters = process.argv.includes('--render-posters');
const out = join(import.meta.dirname, '../../public/walking-types');
const outputs = new Map();
const fontDir = join(import.meta.dirname, '../.fonts');
const file = 'ZenKakuGothicNew-Black.ttf';
const cache = join(fontDir, file);
async function fontData() {
  if (existsSync(cache)) return readFileSync(cache);
  const response = await fetch(
    'https://raw.githubusercontent.com/google/fonts/b8f2790b12018153309b61335c4887ce939fde37/ofl/zenkakugothicnew/' +
      file
  );
  if (!response.ok) throw Error('Font download failed: ' + response.status);
  return Buffer.from(await response.arrayBuffer());
}
if (renderPosters) {
  const font = await fontData();
  if (
    createHash('sha256').update(font).digest('hex') !==
    '795819a979184981842994d8f4eb9e14ce443d687bd5e731d6ca67ded8f92261'
  )
    throw Error('Check font version and license before exporting');
  if (!existsSync(cache)) {
    mkdirSync(fontDir, { recursive: true });
    writeFileSync(cache, font);
  }
}

const cta = 'おさんぽタイプを診断する';
const formats = { feed: 1350, story: 1920 };
const options = { font: { fontFiles: [cache], loadSystemFonts: false } };
const family = 'Zen Kaku Gothic New';
const text = (x, y, sz, fill, str, attrs = '') =>
  `<text x="${x}" y="${y}" font-family="${family}" font-size="${sz}" font-weight="900" fill="${fill}" ${attrs}>${str.replaceAll('&', '&amp;').replaceAll('<', '&lt;')}</text>`;

function fits(value, size) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="128">${text(76, 80, size, 'black', value)}</svg>`;
  const box = new Resvg(svg, options).getBBox();
  return box && box.x >= 64 && box.x + box.width <= 1016;
}
function poster({ id, nameJa }, height, lines) {
  const { bg, ink, split } = art[id];
  const title = split ? [nameJa.slice(0, split), nameJa.slice(split)] : [nameJa];
  const story = height === formats.story;
  const top = story ? 272 : 0;
  const artY = story ? 680 : 382;
  const quoteY = story ? 1440 : 1128;
  const ctaY = story ? 1574 : 1248;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="${height}">
    <rect width="1080" height="${height}" fill="${bg}"/>
    ${text(76, top + 118, 42, ink, 'Tikareta', 'letter-spacing="1"')}
    ${title.map((line, i) => text(72, top + 253 + i * 113, Math.min(112, Math.floor(920 / line.length)), ink, line, 'letter-spacing="-3"')).join('')}

    ${artwork(id, artY)}
    ${lines.map(({ text: value, size }, i) => text(76, quoteY + (i - (lines.length - 1) / 2) * 60, size, ink, value)).join('')}
    <path d="M76 ${ctaY - 81}h928" stroke="${ink}" stroke-opacity=".35" stroke-width="2"/>
    ${text(76, ctaY, 42, ink, cta)}
    <path d="M937 ${ctaY - 15}h66m-27 -25 27 25-27 25" fill="none" stroke="${ink}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;
}

const manifest = types.map((type) => {
  const { id, nameJa, quote } = type;
  const svg = illustration(id);
  const image = id + '.svg';
  outputs.set(image, svg + '\n');
  const posts = {};
  const quoteLabels = renderPosters ? layoutQuote(type, fits, [48]) : [];
  for (const [format, height] of Object.entries(formats)) {
    const filename = id + '-' + format + '.png';
    const png = renderPosters
      ? new Resvg(poster(type, height, quoteLabels), options).render().asPng()
      : readFileSync(join(out, filename));
    if (
      png.length < 24 ||
      png.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a' ||
      png.toString('ascii', 12, 16) !== 'IHDR' ||
      png.readUInt32BE(16) !== 1080 ||
      png.readUInt32BE(20) !== height
    )
      throw new Error(`${filename} は 1080×${height} の PNG が必要です。`);
    if (renderPosters) outputs.set(filename, png);
    posts[format] = {
      filename,
      width: 1080,
      height,
      sha256: createHash('sha256').update(png).digest('hex'),
      utm_content: id + '_' + format,
    };
  }
  const alt = art[id].alt;
  return {
    ...type,
    image,
    alt,
    postAlt: `Tikareta「${nameJa}」。${alt}。${quote} ${cta}`,
    posts,
  };
});
outputs.set('manifest.json', JSON.stringify(manifest, null, 2) + '\n');

// 全タイプの素材を検証してから書き出す。
if (!check) mkdirSync(out, { recursive: true });
for (const [name, data] of outputs) {
  const path = join(out, name);
  if (!check) writeFileSync(path, data);
  else if (!existsSync(path) || !readFileSync(path).equals(Buffer.from(data))) {
    throw new Error(`${name} が生成結果と一致しません。pnpm social を実行してください。`);
  }
}
