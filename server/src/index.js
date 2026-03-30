import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDB } from './config/db.js';
import authRoutes from './routes/auth.js';
import shopRoutes from './routes/shops.js';
import orderRoutes from './routes/orders.js';
import adminRoutes from './routes/admin.js';
import reviewRoutes from './routes/reviews.js';
import paymentRoutes from './routes/payments.js';
import geoRoutes from './routes/geo.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json());

// Friendly root message for beginners hitting the API in a browser
app.get('/', (_req, res) => {
  res.json({
    name: 'QuickWash API',
    version: '1.0.0',
    endpoints: [
      'POST /signup',
      'POST /login',
      'GET /shops/nearby',
      'GET /shops/:id',
      'POST /order/create',
      'GET /order/status',
      'GET /order/mine',
      'GET /admin/orders',
      'POST /reviews',
      'POST /payments/create-order',
      'POST /payments/verify',
    ],
  });
});

// Mount routes (paths match requirements + REST grouping)
app.use('/', authRoutes);
app.use('/shops', shopRoutes);
app.use('/order', orderRoutes);
app.use('/admin', adminRoutes);
app.use('/reviews', reviewRoutes);
app.use('/payments', paymentRoutes);
app.use('/geo', geoRoutes);

await connectDB();

app.listen(PORT, () => {
  console.log(`QuickWash API listening on http://localhost:${PORT}`);
});
