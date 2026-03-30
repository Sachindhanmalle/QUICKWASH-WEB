import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import { User } from './models/User.js';
import { Shop } from './models/Shop.js';

/**
 * Seeds sample shops and a demo shop-owner account.
 * Run: npm run seed (from server folder) or npm run seed from repo root.
 */
const DEMO_VIDEO =
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4';

async function seed() {
  await connectDB();

  await Shop.deleteMany({ name: /^QuickWash Demo/i });
  await User.deleteMany({
    $or: [{ email: /^owner\d@quickwash\.demo$/ }, { email: 'admin@quickwash.demo' }],
  });

  // Coordinates near central Bangalore (example area) for realistic "nearby" tests
  const shops = [
    {
      name: 'QuickWash Demo — MG Road',
      address: '45 MG Road, Bengaluru',
      area: 'MG Road',
      pincode: '560001',
      location: { type: 'Point', coordinates: [77.610116, 12.91529] },
      images: [
        'https://images.unsplash.com/photo-1582735689369-4fe89db7114c?w=800',
        'https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?w=800',
      ],
      demoVideoUrl: DEMO_VIDEO,
    },
    {
      name: 'QuickWash Demo — Koramangala',
      address: '12 4th Block, Koramangala, Bengaluru',
      area: 'Koramangala',
      pincode: '560034',
      location: { type: 'Point', coordinates: [77.624653, 12.935192] },
      images: [
        'https://images.unsplash.com/photo-1517677208171-0bc6725a3e60?w=800',
        'https://images.unsplash.com/photo-1563453392212-326f5e854473?w=800',
      ],
      demoVideoUrl: DEMO_VIDEO,
    },
    {
      name: 'QuickWash Demo — Indiranagar',
      address: '88 CMH Road, Indiranagar, Bengaluru',
      area: 'Indiranagar',
      pincode: '560038',
      location: { type: 'Point', coordinates: [77.641154, 12.978369] },
      images: [
        'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=800',
        'https://images.unsplash.com/photo-1610557892470-b26167e169d0?w=800',
      ],
      demoVideoUrl: DEMO_VIDEO,
    },
  ];

  const created = await Shop.insertMany(shops);

  const passwordHash = await bcrypt.hash('owner123', 10);
  const adminHash = await bcrypt.hash('admin123', 10);

  for (let i = 0; i < created.length; i++) {
    await User.create({
      name: `Demo Owner ${i + 1}`,
      email: `owner${i + 1}@quickwash.demo`,
      passwordHash,
      phone: `987654321${i}`,
      address: created[i].address,
      role: 'shop_owner',
      shopId: created[i]._id,
    });
  }

  await User.create({
    name: 'Demo Admin',
    email: 'admin@quickwash.demo',
    passwordHash: adminHash,
    phone: '9800000000',
    address: 'HQ',
    role: 'admin',
  });

  console.log('Seed complete.');
  console.log('Shop owners: owner1@quickwash.demo … owner3@quickwash.demo / owner123');
  console.log('Admin: admin@quickwash.demo / admin123');
  console.log('Shops:', created.map((s) => s.name).join(', '));

  await mongoose.disconnect();
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
