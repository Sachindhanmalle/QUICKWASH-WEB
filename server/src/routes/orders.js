import { Router } from 'express';
import { Order, ORDER_STATUSES } from '../models/Order.js';
import { Shop } from '../models/Shop.js';
import { User } from '../models/User.js';
import { authRequired } from '../middleware/auth.js';
import { distanceKm } from '../utils/haversine.js';
import {
  serviceTotalKg,
  pickupDeliveryExtras,
  FREE_PICKUP_MIN_KG,
} from '../utils/pricing.js';
import { notifyShopOwnerEmail, notifySmsPlaceholder } from '../utils/notify.js';

const router = Router();

/** Find nearest shop by coordinates */
function nearestShop(lat, lng, shops) {
  let best = null;
  let bestD = Infinity;
  for (const s of shops) {
    const [slng, slat] = s.location?.coordinates || [lng, lat];
    const d = distanceKm(lat, lng, slat, slng);
    if (d < bestD) {
      bestD = d;
      best = s;
    }
  }
  return best;
}

/**
 * POST /order/create
 * Assigns nearest laundry shop; notifies owner (email/SMS placeholders).
 */
router.post('/create', authRequired, async (req, res) => {
  try {
    const { service, weightKg, pickupAddress, pickupTimeSlot, userLat, userLng } = req.body;
    const w = parseFloat(weightKg);
    if (!service || !w || w < 0.5) {
      return res.status(400).json({ message: 'service and weightKg (min 0.5) required' });
    }
    if (w < FREE_PICKUP_MIN_KG) {
      return res.status(400).json({
        message: `Home pickup booking requires at least ${FREE_PICKUP_MIN_KG} kg. Visit a nearby shop for smaller loads.`,
      });
    }

    const lat = parseFloat(userLat);
    const lng = parseFloat(userLng);
    if (Number.isNaN(lat) || Number.isNaN(lng)) {
      return res.status(400).json({ message: 'userLat and userLng required for assignment' });
    }

    const shops = await Shop.find({ isActive: true });
    if (!shops.length) {
      return res.status(503).json({ message: 'No shops available' });
    }
    const shopDoc = nearestShop(lat, lng, shops);
    const subtotal = serviceTotalKg(service, w);
    const extras = pickupDeliveryExtras(w);
    const total = subtotal + extras.pickupFee;

    const user = await User.findById(req.user.id);
    const address = pickupAddress || user?.address || '';

    const order = await Order.create({
      user: req.user.id,
      shop: shopDoc._id,
      service,
      weightKg: w,
      pickupAddress: address,
      pickupTimeSlot: pickupTimeSlot || '',
      amountSubtotal: subtotal,
      pickupDeliveryFee: extras.pickupFee,
      totalAmount: total,
      flowType: 'home_pickup',
      status: 'Pickup Scheduled',
      shopAccepted: null,
    });

    const owner = await User.findOne({ shopId: shopDoc._id, role: 'shop_owner' });
    const msg = `New QuickWash order ${order._id}: ${w} kg, ${service}. Slot: ${pickupTimeSlot || 'N/A'}. Address: ${address}`;
    if (owner?.email) {
      await notifyShopOwnerEmail(owner.email, `New order #${order._id}`, msg);
    }
    if (owner?.phone) {
      notifySmsPlaceholder(owner.phone, msg);
    }

    res.status(201).json({
      order,
      pricingNote: extras.note,
      assignedShop: { id: shopDoc._id, name: shopDoc.name },
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * GET /order/status?orderId=
 */
router.get('/status', authRequired, async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.query.orderId,
      user: req.user.id,
    })
      .populate('shop', 'name address')
      .lean();
    if (!order) return res.status(404).json({ message: 'Order not found' });
    const stepIndex = ORDER_STATUSES.indexOf(order.status);
    res.json({ order, progressStep: Math.max(0, stepIndex) });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error' });
  }
});

/** List my orders */
router.get('/mine', authRequired, async (req, res) => {
  const orders = await Order.find({ user: req.user.id })
    .populate('shop', 'name address')
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();
  res.json({ orders });
});

export default router;
