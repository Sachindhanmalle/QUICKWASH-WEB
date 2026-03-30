import { Router } from 'express';
import { Shop } from '../models/Shop.js';
import { Review } from '../models/Review.js';
import { distanceKm } from '../utils/haversine.js';
import { PRICE_WASH_PER_KG, PRICE_WASH_IRON_PER_KG } from '../utils/pricing.js';

const router = Router();

/**
 * GET /shops/nearby?lat=&lng=&limit=
 * Returns shops sorted by distance with price per kg for list cards.
 */
router.get('/nearby', async (req, res) => {
  try {
    const lat = parseFloat(req.query.lat);
    const lng = parseFloat(req.query.lng);
    const limit = Math.min(parseInt(req.query.limit, 10) || 12, 50);

    if (Number.isNaN(lat) || Number.isNaN(lng)) {
      return res.status(400).json({ message: 'Query params lat and lng are required' });
    }

    const shops = await Shop.find({ isActive: true }).lean();
    const withDistance = shops
      .map((s) => {
        const [slng, slat] = s.location?.coordinates || [lng, lat];
        const dist = distanceKm(lat, lng, slat, slng);
        return {
          ...s,
          distanceKm: Math.round(dist * 10) / 10,
          pricePerKgWash: PRICE_WASH_PER_KG,
          pricePerKgWashIron: PRICE_WASH_IRON_PER_KG,
        };
      })
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .slice(0, limit);

    res.json({ shops: withDistance });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * GET /shops/:id — shop detail for "View Shop" page
 */
router.get('/:id', async (req, res) => {
  try {
    const shop = await Shop.findById(req.params.id).lean();
    if (!shop) return res.status(404).json({ message: 'Shop not found' });
    const reviews = await Review.find({ shop: shop._id })
      .populate('user', 'name')
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();
    res.json({
      shop: {
        ...shop,
        pricing: {
          washingPerKg: PRICE_WASH_PER_KG,
          washingIroningPerKg: PRICE_WASH_IRON_PER_KG,
        },
      },
      reviews,
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
