import { appUrl } from '../data/navigation';
import { results } from '../data/quiz';

// Only fixed triples leave this origin. Never copy the incoming query or referrer.
const channels = {
  quiz: ['share', 'social', 'quiz'],
  store: ['store', 'qr', 'store_visit'],
  instagram: ['instagram', 'social', 'walking_types'],
} as const;
type Channel = keyof typeof channels;
const keys = ['utm_source', 'utm_medium', 'utm_campaign'] as const;
const storageKey = 'tikareta-entry';

function entryChannel(params: URLSearchParams): Channel | undefined {
  const types = params.getAll('type');
  if (types.length === 1 && Object.hasOwn(results, types[0])) return 'quiz';

  return (Object.keys(channels) as Channel[]).find((id) =>
    keys.every((key, i) => {
      const values = params.getAll(key);
      return values.length === 1 && values[0] === channels[id][i];
    })
  );
}

function sessionChannel(): Channel | undefined {
  const entry = entryChannel(new URLSearchParams(location.search));
  try {
    const saved = sessionStorage.getItem(storageKey);
    if (saved) {
      const [time, channel] = saved.split(':');
      const age = Date.now() - Number(time);
      if (age >= 0 && age < 7 * 86400000 && Object.hasOwn(channels, channel)) {
        return channel as Channel;
      }
      sessionStorage.removeItem(storageKey);
    }
    if (entry) sessionStorage.setItem(storageKey, Date.now() + ':' + entry);
  } catch {
    // Storage may be blocked. Links on this page still work.
  }
  return entry;
}

export function tagAppLinks() {
  const declined =
    navigator.doNotTrack === '1' ||
    ('globalPrivacyControl' in navigator && navigator.globalPrivacyControl);
  if (declined) {
    try {
      sessionStorage.removeItem(storageKey);
    } catch {
      // Storage can be disabled independently of the privacy signal.
    }
  }
  const channel = declined ? undefined : sessionChannel();
  if (!declined && !channel) return;

  for (const link of document.links) {
    if (link.origin !== appUrl || !['/welcome', '/auth/login'].includes(link.pathname)) continue;
    const url = new URL(link.pathname, appUrl);
    if (channel) keys.forEach((key, i) => url.searchParams.set(key, channels[channel][i]));
    link.href = url.href;
  }
}
