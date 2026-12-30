import { results } from '../data/quiz';

export function isTypePage(value: string): boolean {
  const [lang, id, ...rest] = value.split('_');
  return (
    rest.length === 0 &&
    (lang === 'ja' || lang === 'en') &&
    (id === 'index' || Object.hasOwn(results, id))
  );
}

export function reportTypeEvent(event: 'view' | 'quiz_start', page: string) {
  if (
    navigator.doNotTrack === '1' ||
    ('globalPrivacyControl' in navigator && navigator.globalPrivacyControl)
  )
    return;
  void fetch('/api/type-events', {
    method: 'POST',
    headers: { 'X-Type-Event': event, 'X-Type-Page': page },
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    keepalive: true,
  }).catch(() => {});
}
