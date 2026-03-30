import mongoose from 'mongoose';

/**
 * Order lifecycle for home pickup (≥ 10 kg) or shop-visit flow reference.
 */
export const ORDER_STATUSES = [
  'Pickup Scheduled',
  'Picked Up',
  'Washing (6 hours)',
  'Out for Delivery',
  'Delivered (within 8 hours)',
];

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    shop: { type: mongoose.Schema.Types.ObjectId, ref: 'Shop', required: true },
    /** 'wash' | 'wash_iron' */
    service: { type: String, enum: ['wash', 'wash_iron'], required: true },
    weightKg: { type: Number, required: true, min: 0.5 },
    pickupAddress: { type: String, default: '' },
    pickupTimeSlot: { type: String, default: '' },
    status: {
      type: String,
      enum: ORDER_STATUSES,
      default: 'Pickup Scheduled',
    },
    /** Set when shop accepts; rejected orders can be hidden or marked */
    shopAccepted: { type: Boolean, default: null },
    amountSubtotal: { type: Number, required: true },
    pickupDeliveryFee: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true },
    /** For < 10 kg visit flow we still create a lightweight "visit" record optionally */
    flowType: { type: String, enum: ['home_pickup', 'shop_visit'], default: 'home_pickup' },
    paymentStatus: { type: String, enum: ['pending', 'paid', 'failed'], default: 'pending' },
    razorpayOrderId: { type: String, default: '' },
  },
  { timestamps: true }
);

export const Order = mongoose.model('Order', orderSchema);
