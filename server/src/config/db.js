import mongoose from 'mongoose';

/**
 * Connects to MongoDB using the URI from environment variables.
 * Call once when the Express app starts.
 */
export async function connectDB() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/quickwash';
  await mongoose.connect(uri);
  console.log('MongoDB connected:', uri.replace(/\/\/.*@/, '//***@'));
}
