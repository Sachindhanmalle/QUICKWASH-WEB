import { Router } from 'express';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import { Order } from '../models/Order.js';
import { Payment } from '../models/Payment.js';
import { authRequired } from '../middleware/auth.js';

const router = Router();

function getRazorpay() {
  const key = process.env.RAZORPAY_KEY_ID;
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!key || !secret) return null;
  return new Razorpay({ key_id: key, key_secret: secret });
}

/**
 * POST /payments/create-order — create Razorpay order for an existing QuickWash order
 */
router.post('/create-order', authRequired, async (req, res) => {
  try {
    const rp = getRazorpay();
    if (!rp) {
      return res.status(503).json({
        message: 'Razorpay not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env',
      });
    }
    const { orderId } = req.body;
    const order = await Order.findOne({ _id: orderId, user: req.user.id });
    if (!order) return res.status(404).json({ message: 'Order not found' });

    const amountPaise = Math.round(order.totalAmount * 100);
    const rz = await rp.orders.create({
      amount: amountPaise,
      currency: 'INR',
      receipt: order._id.toString().slice(0, 40),
    });

    order.razorpayOrderId = rz.id;
    await order.save();

    await Payment.findOneAndUpdate(
      { order: order._id },
      {
        user: req.user.id,
        order: order._id,
        amountPaise,
        razorpayOrderId: rz.id,
        status: 'created',
      },
      { upsert: true }
    );

    res.json({
      razorpayOrderId: rz.id,
      amount: amountPaise,
      currency: 'INR',
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Payment init failed' });
  }
});

/**
 * POST /payments/verify — verify signature after client-side Razorpay checkout
 */
router.post('/verify', authRequired, async (req, res) => {
  try {
    const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;
    const order = await Order.findOne({ _id: orderId, user: req.user.id });
    if (!order) return res.status(404).json({ message: 'Order not found' });

    const secret = process.env.RAZORPAY_KEY_SECRET || '';
    const body = `${razorpayOrderId}|${razorpayPaymentId}`;
    const expected = crypto.createHmac('sha256', secret).update(body).digest('hex');
    if (expected !== razorpaySignature) {
      return res.status(400).json({ message: 'Invalid signature' });
    }

    order.paymentStatus = 'paid';
    await order.save();
    await Payment.findOneAndUpdate(
      { order: order._id },
      {
        razorpayPaymentId,
        razorpaySignature,
        status: 'paid',
      }
    );

    res.json({ ok: true, order });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Verification failed' });
  }
});

export default router;
