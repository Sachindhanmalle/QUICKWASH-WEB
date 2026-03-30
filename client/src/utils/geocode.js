import { API_BASE } from '../api/client.js';

const OPEN_METEO =
  'https://geocoding-api.open-meteo.com/v1/search';

/**
 * Open-Meteo geocoding (CORS-friendly, no API key). Tries several query variants because
 * "Koramangala Bangalore" often fails as one string, while "Koramangala" works.
 */
async function geocodeOpenMeteo(attempts) {
  for (const name of attempts) {
    if (!name || name.length < 2) continue;
    const url = `${OPEN_METEO}?name=${encodeURIComponent(name)}&count=5&countryCode=IN&language=en`;
    const res = await fetch(url);
    if (!res.ok) continue;
    const data = await res.json().catch(() => null);
    const row = data?.results?.[0];
    if (row) {
      const parts = [row.name, row.admin2, row.admin1, row.country].filter(Boolean);
      return {
        lat: row.latitude,
        lng: row.longitude,
        displayName: parts.join(', '),
      };
    }
  }
  return null;
}

/** Build search variants: full text, comma parts, then individual words (longest first). */
function queryVariants(raw) {
  const q = raw.trim();
  if (!q) return [];
  const seen = new Set();
  const out = [];
  const push = (s) => {
    const t = s.trim();
    if (t.length >= 2 && !seen.has(t.toLowerCase())) {
      seen.add(t.toLowerCase());
      out.push(t);
    }
  };
  push(q);
  q.split(',').forEach((p) => push(p));
  const words = q.split(/\s+/).filter((w) => w.length >= 2);
  // Prefer longer phrases first (e.g. "Koramangala" before "Bangalore" if both needed)
  words.sort((a, b) => b.length - a.length);
  words.forEach((w) => push(w));
  // Common: area + city as two words — try first word only if multi-word
  if (words.length >= 2) push(words[0]);
  return out;
}

/**
 * Server proxy to Nominatim — good for 6-digit PINs when Open-Meteo has no match.
 */
async function geocodeServerProxy(query) {
  const q = encodeURIComponent(query.trim());
  const res = await fetch(`${API_BASE}/geo/search?q=${q}`);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data.message || `Location lookup failed (${res.status})`;
    throw new Error(msg);
  }
  return {
    lat: data.lat,
    lng: data.lng,
    displayName: data.displayName,
  };
}

/**
 * Resolve area or pincode to lat/lng.
 *
 * What to type:
 * - 6-digit Indian PIN (e.g. 560001)
 * - Area + city (e.g. "Koramangala Bangalore" — we try multiple search variants)
 */
export async function geocodeQuery(query) {
  const trimmed = query.trim();
  if (!trimmed) {
    throw new Error('Enter an area or pincode.');
  }

  // 1) Open-Meteo (works in the browser; no backend required)
  const om = await geocodeOpenMeteo(queryVariants(trimmed));
  if (om) return om;

  // 2) Backend + Nominatim — especially for PIN codes
  try {
    return await geocodeServerProxy(trimmed);
  } catch (e) {
    const hint =
      ' Try a 6-digit PIN (e.g. 560034), or a short area like "Koramangala". PIN lookup needs the API server on port 5000 (`npm run dev`).';
    throw new Error((e.message || 'Could not look up location') + hint);
  }
}
