import mongoose from 'mongoose';

/**
 * App users: customers, shop owners, and admins.
 * Password is stored hashed (never plain text).
 */
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    phone: { type: String, default: '' },
    address: { type: String, default: '' },
    /** Links a shop owner account to their Shop document */
    shopId: { type: mongoose.Schema.Types.ObjectId, ref: 'Shop', default: null },
    role: {
      type: String,
      enum: ['customer', 'shop_owner', 'admin'],
      default: 'customer',
    },
  },
  { timestamps: true }
);

export const User = mongoose.model('User', userSchema);
