import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../api/client.js';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch('/order/mine')
      .then((d) => setOrders(d.orders || []))
      .catch((e) => setError(e.message || 'Failed to load orders'));
  }, []);

  if (error) {
    return <p className="text-center text-red-600 py-12">{error}</p>;
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">My orders</h1>
      <p className="text-slate-600 mt-1 text-sm">Track pickup and delivery progress.</p>
      <ul className="mt-8 space-y-4">
        {orders.map((o) => (
          <li
            key={o._id}
            className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-wrap justify-between gap-4 items-center"
          >
            <div>
              <p className="font-semibold text-slate-900">
                {o.shop?.name || 'Shop'} · {o.weightKg} kg
              </p>
              <p className="text-sm text-slate-500 mt-1">{o.status}</p>
              <p className="text-sm text-slate-600 mt-1">
                ₹{o.totalAmount} · {o.paymentStatus === 'paid' ? 'Paid' : 'Payment pending'}
              </p>
            </div>
            <Link
              to={`/orders/${o._id}`}
              className="rounded-xl bg-wash-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-wash-700"
            >
              Track
            </Link>
          </li>
        ))}
      </ul>
      {orders.length === 0 && (
        <p className="mt-8 text-slate-500 text-center">No orders yet. Book a pickup from home.</p>
      )}
    </div>
  );
}
