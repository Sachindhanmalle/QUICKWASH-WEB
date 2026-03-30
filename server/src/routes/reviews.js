import { Router } from 'express';
import { Review } from '../models/Review.js';
import { Shop } from '../models/Shop.js';
import { authRequired } from '../middleware/auth.js';

const router = Router();

/**
 * POST /reviews — { shopId, rating, comment }
 */
router.post('/', authRequired, async (req, res) => {
  try {
    const { shopId, rating, comment } = req.body;
    const r = parseInt(rating, 10);
    if (!shopId || r < 1 || r > 5) {
      return res.status(400).json({ message: 'shopId and rating 1-5 required' });
    }
    const shop = await Shop.findById(shopId);
    if (!shop) return res.status(404).json({ message: 'Shop not found' });

    const review = await Review.findOneAndUpdate(
      { user: req.user.id, shop: shopId },
      { rating: r, comment: comment || '' },
      { upsert: true, new: true }
    );

    // Recompute shop average
    const agg = await Review.aggregate([
      { $match: { shop: shop._id } },
      { $group: { _id: '$shop', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
    ]);
    if (agg[0]) {
      shop.ratingAvg = Math.round(agg[0].avg * 10) / 10;
      shop.ratingCount = agg[0].count;
      await shop.save();
    }

    res.status(201).json({ review });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
