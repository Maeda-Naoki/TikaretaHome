import { isTypePage } from './src/utils/typeMetrics';

interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
}

export default {
  fetch(request: Request, env: Env) {
    const url = new URL(request.url);
    if (url.pathname !== '/api/type-events') return env.ASSETS.fetch(request);

    const headers = request.headers;
    const event = headers.get('X-Type-Event');
    const page = headers.get('X-Type-Page');
    if (
      request.method === 'POST' &&
      headers.get('Sec-Fetch-Site') === 'same-origin' &&
      headers.get('DNT') !== '1' &&
      headers.get('Sec-GPC') !== '1' &&
      (event === 'view' || event === 'quiz_start') &&
      page &&
      isTypePage(page)
    ) {
      console.log(JSON.stringify({ metric: 'walking_types', event, page }));
    }
    return new Response(null, { status: 204 });
  },
};
