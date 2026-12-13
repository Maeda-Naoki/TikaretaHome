import { existsSync, readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { en } from '../src/data/translations/en';
import { ja } from '../src/data/translations/ja';
import { SITE_URL } from '../src/utils/seo';

describe('Public service information', () => {
  it.each([ja, en])('keeps the headline and footer consistent with the social preview', (t) => {
    expect(t.hero.title.replaceAll('\n', t === ja ? '' : ' ')).toBe(t.site.tagline);
    expect(t.footer.tagline).toContain(t.site.tagline);
  });

  it('links only to public pages from llms.txt', () => {
    const guide = readFileSync(new URL('../public/llms.txt', import.meta.url), 'utf8');
    expect(guide).toContain(ja.site.tagline);
    const links = Array.from(guide.matchAll(/\]\(([^)]+)\)/g), (match) => new URL(match[1]));
    expect(links.map((url) => url.href)).toContain(SITE_URL + '/features/');
    expect(links.map((url) => url.href)).toContain(SITE_URL + '/en/faq/');
    for (const url of links) {
      expect(url.search + url.hash).toBe('');
      if (url.origin === SITE_URL) {
        const path =
          url.pathname === '/'
            ? '/index'
            : url.pathname === '/en/'
              ? '/en/index'
              : url.pathname.replace(/\/$/, '');
        expect(existsSync(new URL('../src/pages' + path + '.astro', import.meta.url))).toBe(true);
      } else {
        expect(url.origin).toBe('https://tikareta.luckyretriever.app');
        expect(['/welcome', '/privacy', '/legal/terms']).toContain(url.pathname);
      }
    }
  });
});
