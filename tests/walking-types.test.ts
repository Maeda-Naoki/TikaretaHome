import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import catalog from '../public/walking-types/manifest.json';
import { illustration } from '../scripts/walking-types/art.mjs';
import { types } from '../scripts/walking-types/copy.mjs';
import { layoutQuote } from '../scripts/walking-types/quote.mjs';
import { results } from '../src/data/quiz';
import { typeIds } from '../src/data/walkingTypes';

const asset = (file: string) =>
  readFileSync(new URL('../public/walking-types/' + file, import.meta.url));

describe('おさんぽ図鑑', () => {
  it('全14種の正式名・IDとサイトの掲載例が一致する', () => {
    expect(new Set(catalog.map((t) => t.id)).size).toBe(14);
    expect(catalog.map(({ id, nameJa, nameEn, quote }) => ({ id, nameJa, nameEn, quote }))).toEqual(
      types
    );
    for (const id of typeIds) {
      const item = catalog.find((t) => t.id === id);
      expect(item?.nameJa).toBe(results[id].ja.name);
      expect(item?.nameEn).toBe(results[id].en.name);
    }
  });
  it.each(catalog)('$id の原画、代替テキストと投稿サイズ', (item) => {
    expect(item.image).toBe(item.id + '.svg');
    expect(asset(item.image).toString().trim()).toBe(illustration(item.id));
    for (const text of [item.nameJa, item.alt, item.quote, 'おさんぽタイプを診断する']) {
      expect(text).toBeTruthy();
      expect(item.postAlt).toContain(text);
    }
    for (const format of ['feed', 'story'] as const) {
      const post = item.posts[format];
      expect(post.filename).toBe(`${item.id}-${format}.png`);
      const png = asset(post.filename);
      expect(createHash('sha256').update(png).digest('hex'), post.filename).toBe(post.sha256);
      expect(png.toString('ascii', 1, 4)).toBe('PNG');
      expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([
        1080,
        format === 'feed' ? 1350 : 1920,
      ]);
      expect(post.utm_content).toBe(item.id + '_' + format);
    }
  });
});

describe('投稿の一言', () => {
  const fits = (text: string, size: number) => text.length * size <= 952;
  const id = 'shade-hunter';
  it('1行で読める範囲で縮小する', () => {
    const quote = 'あ'.repeat(19);
    expect(layoutQuote({ id, quote }, fits)).toEqual([{ text: quote, size: 50, y: 1060 }]);
  });
  it('長い一言を切り捨てず、文節の後で改行する', () => {
    const quote = '暑い日でも、いつもの木陰に着けばのんびりひと休み。';
    const lines = layoutQuote({ id, quote }, fits);
    expect(lines).toHaveLength(2);
    expect(lines[0].text).toBe('暑い日でも、いつもの木陰に着けば');
    expect(lines.map((line) => line.text).join('')).toBe(quote);
    for (const { text, size } of lines) {
      expect(size).toBeGreaterThanOrEqual(48);
      expect(fits(text, size)).toBe(true);
    }
  });
  it('空欄・上限超過・2行に収まらない原稿はID付きで拒否する', () => {
    for (const quote of ['', 'あ'.repeat(39), 'あ'.repeat(38)]) {
      expect(() => layoutQuote({ id, quote }, (text: string) => text.length <= 18)).toThrow(id);
    }
  });
});
