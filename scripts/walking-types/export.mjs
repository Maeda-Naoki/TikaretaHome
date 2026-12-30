import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { Resvg } from '@resvg/resvg-js';

import { art, illustration } from './art.mjs';
import { types } from './copy.mjs';
import { layoutQuote } from './quote.mjs';

const check = process.argv.includes('--check');
const out = join(import.meta.dirname, '../../public/walking-types');
const outputs = new Map();
const fontDir = join(import.meta.dirname, '../.fonts');
mkdirSync(fontDir, { recursive: true });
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
const font = await fontData();
if (
  createHash('sha256').update(font).digest('hex') !==
  '795819a979184981842994d8f4eb9e14ce443d687bd5e731d6ca67ded8f92261'
)
  throw Error('Check font version and license before exporting');
if (!existsSync(cache)) writeFileSync(cache, font);

const ink = '#392937';
const cta = 'うちの子は？ おさんぽタイプ診断へ';
const formats = { feed: 1350, story: 1920 };
function label(y, size, value, color = ink) {
  const escaped = value.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
  return `<text x="540" y="${y}" text-anchor="middle" font-family="Zen Kaku Gothic New" font-weight="900" font-size="${size}" fill="${color}">${escaped}</text>`;
}
// resvg に検証済みの TTF を渡し、計測と描画で同じフォントを使う。
const options = { font: { fontFiles: [cache], loadSystemFonts: false } };
function fits(text, size) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="128">${label(80, size, text)}</svg>`;
  const box = new Resvg(svg, options).getBBox();
  return box && box.x >= 64 && box.x + box.width <= 1016;
}
function poster(type, index, svg, height, quoteLabels) {
  // ストーリーズの上下には操作UI用の余白を確保する。
  const top = (height - 1350) / 2;
  const titleSize = Math.min(106, Math.floor(952 / type.nameJa.length));
  const portrait = svg.replace(
    'width="400" height="320"',
    'x="140" y="164" width="800" height="640"'
  );
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="${height}">
  <rect width="1080" height="${height}" fill="#fffbf5"/>
  <g transform="translate(0 ${top})">
    <path d="M84 90H206 M874 90H996" stroke="#f97316" stroke-width="7" stroke-linecap="round"/>
    ${label(107, 46, 'Tikareta   /   おさんぽ図鑑   ' + String(index + 1).padStart(2, '0'), '#97410d')}
    ${portrait}
    ${label(948, titleSize, type.nameJa)}
    ${quoteLabels}
    <rect x="70" y="1140" width="940" height="138" rx="69" fill="#116355"/>
    ${label(1226, 48, cta, 'white')}
  </g></svg>`;
}

const manifest = types.map((type, index) => {
  const { id, nameJa, quote } = type;
  const svg = illustration(id);
  const image = id + '.svg';
  outputs.set(image, svg + '\n');
  const quoteLabels = layoutQuote(type, fits)
    .map(({ y, size, text }) => label(y, size, text))
    .join('');
  const posts = {};
  for (const [format, height] of Object.entries(formats)) {
    const renderer = new Resvg(poster(type, index, svg, height, quoteLabels), options);
    const filename = id + '-' + format + '.png';
    const png = renderer.render().asPng();
    outputs.set(filename, png);
    posts[format] = {
      filename,
      width: 1080,
      height,
      sha256: createHash('sha256').update(png).digest('hex'),
      utm_content: id + '_' + format,
    };
  }
  const alt = art[id][0];
  return {
    ...type,
    image,
    alt,
    postAlt: `Tikareta おさんぽ図鑑 ${index + 1}「${nameJa}」。${alt}。${quote} ${cta}`,
    posts,
  };
});
outputs.set('manifest.json', JSON.stringify(manifest, null, 2) + '\n');

// 全タイプのレイアウトと描画に成功してから書き出す。
if (!check) mkdirSync(out, { recursive: true });
for (const [name, data] of outputs) {
  const path = join(out, name);
  if (!check) writeFileSync(path, data);
  else if (!existsSync(path) || !readFileSync(path).equals(Buffer.from(data))) {
    throw new Error(`${name} が生成結果と一致しません。pnpm social を実行してください。`);
  }
}
