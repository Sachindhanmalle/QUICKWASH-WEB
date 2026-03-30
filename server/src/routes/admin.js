import { Router } from 'express';
import { Order, ORDER_STATUSES } from '../models/Order.js';
import { User } from '../models/User.js';
import { authRequired, shopOrAdmin } from '../middleware/auth.js';

const router = Router();

/**
 * GET /admin/orders — shop owners see their shop's orders; admin sees all
 */
router.get('/orders', authRequired, shopOrAdmin, async (req, res) => {
  try {
    const query = {};
    if (req.user.role === 'shop_owner') {
      const user = await User.findById(req.user.id);
      if (!user?.shopId) {
        return res.json({ orders: [], message: 'No shop linked to this account' });
      }
      query.shop = user.shopId;
    }
    const orders = await Order.find(query)
      .populate('user', 'name email phone')
      .populate('shop', 'name address')
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    res.json({ orders });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * PATCH /admin/orders/:id/accept — shop accepts order
 */
router.patch('/orders/:id/accept', authRequired, shopOrAdmin, async (req, res) => {
  const user = await User.findById(req.user.id);
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found' });
  if (req.user.role === 'shop_owner' && user.shopId?.toString() !== order.shop.toString()) {
    return res.status(403).json({ message: 'Not your shop order' });
  }
  order.shopAccepted = true;
  await order.save();
  res.json({ order });
});

/**
 * PATCH /admin/orders/:id/reject
 */
router.patch('/orders/:id/reject', authRequired, shopOrAdmin, async (req, res) => {
  const user = await User.findById(req.user.id);
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found' });
  if (req.user.role === 'shop_owner' && user.shopId?.toString() !== order.shop.toString()) {
    return res.status(403).json({ message: 'Not your shop order' });
  }
  order.shopAccepted = false;
  await order.save();
  res.json({ order });
});

/**
 * PATCH /admin/orders/:id/status — body: { status }
 */
router.patch('/orders/:id/status', authRequired, shopOrAdmin, async (req, res) => {
  const { status } = req.body;
  if (!ORDER_STATUSES.includes(status)) {
    return res.status(400).json({ message: 'Invalid status', allowed: ORDER_STATUSES });
  }
  const user = await User.findById(req.user.id);
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found' });
  if (req.user.role === 'shop_owner' && user.shopId?.toString() !== order.shop.toString()) {
    return res.status(403).json({ message: 'Not your shop order' });
  }
  order.status = status;
  await order.save();
  res.json({ order });
});

export default router;
