import mongoose from 'mongoose';

/**
 * Star ratings and text reviews for shops (bonus feature).
 */
const reviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    shop: { type: mongoose.Schema.Types.ObjectId, ref: 'Shop', required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, default: '', maxlength: 2000 },
  },
  { timestamps: true }
);

reviewSchema.index({ shop: 1, user: 1 }, { unique: true });

export const Review = mongoose.model('Review', reviewSchema);
