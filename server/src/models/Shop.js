import mongoose from 'mongoose';

/**
 * Laundry shops with geo location for "nearby" search.
 * demoVideoUrl: single video shown on shop page (washing → drying → ironing narrative in UI).
 */
const shopSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    address: { type: String, default: '' },
    area: { type: String, default: '' },
    pincode: { type: String, default: '' },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], default: [0, 0] }, // [lng, lat] for GeoJSON
    },
    /** Display price hints (detailed pricing on shop page uses global rules) */
    pricePerKgWash: { type: Number, default: 100 },
    pricePerKgWashIron: { type: Number, default: 130 },
    images: [{ type: String }],
    /** Public URL to a short demo video (process overview) */
    demoVideoUrl: { type: String, default: '' },
    ratingAvg: { type: Number, default: 4.5 },
    ratingCount: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

shopSchema.index({ location: '2dsphere' });

export const Shop = mongoose.model('Shop', shopSchema);
