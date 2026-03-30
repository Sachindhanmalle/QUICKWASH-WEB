import { Router } from 'express';

const router = Router();

const NOMINATIM = 'https://nominatim.openstreetmap.org/search';

/**
 * GET /geo/search?q=
 * Proxies OpenStreetMap Nominatim so the browser avoids CORS blocks.
 * Pass the same text you would type: pincode, area, or "Area, City".
 */
router.get('/search', async (req, res) => {
  const q = (req.query.q || '').trim();
  if (!q) {
    return res.status(400).json({ message: 'Query "q" is required (e.g. pincode or area name).' });
  }
  try {
    const search = encodeURIComponent(`${q}, India`);
    const url = `${NOMINATIM}?q=${search}&format=json&limit=1`;
    const r = await fetch(url, {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'QuickWash/1.0 (https://github.com/quickwash; contact@example.com)',
      },
    });
    if (!r.ok) {
      return res.status(502).json({ message: 'Location service unavailable. Try again.' });
    }
    const data = await r.json();
    if (!data.length) {
      return res.status(404).json({
        message:
          'No match. Try a 6-digit PIN (e.g. 560001), or area + city (e.g. Koramangala Bangalore).',
      });
    }
    const row = data[0];
    res.json({
      lat: parseFloat(row.lat),
      lng: parseFloat(row.lon),
      displayName: row.display_name,
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Geocoding failed' });
  }
});

export default router;
