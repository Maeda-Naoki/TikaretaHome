import { expect, it, vi } from 'vitest';

import worker from '../worker';

it('logs only allowlisted same-origin metrics and respects privacy signals', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {});
  try {
    const env = { ASSETS: { fetch: vi.fn() } };
    const send = (extra: Record<string, string>) =>
      worker.fetch(
        new Request('https://home.example/api/type-events', {
          method: 'POST',
          headers: {
            'sec-fetch-site': 'same-origin',
            'x-type-event': 'quiz_start',
            'x-type-page': 'en_index',
            ...extra,
          },
        }),
        env
      );
    await send({});
    await send({ 'sec-fetch-site': 'cross-site' });
    await send({ 'x-type-event': 'signup' });
    await send({ 'x-type-page': 'ja_unknown' });
    await send({ 'x-type-page': 'ja_explorer_private' });
    await send({ DNT: '1' });
    await send({ 'Sec-GPC': '1' });
    expect(log).toHaveBeenCalledTimes(1);
    expect(JSON.parse(log.mock.calls[0][0])).toEqual({
      metric: 'walking_types',
      event: 'quiz_start',
      page: 'en_index',
    });
    const req = new Request('https://home.example/404');
    await worker.fetch(req, env);
    expect(env.ASSETS.fetch).toHaveBeenCalledWith(req);
  } finally {
    log.mockRestore();
  }
});
