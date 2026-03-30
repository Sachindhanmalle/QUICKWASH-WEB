import { useEffect, useState } from 'react';
import { apiFetch } from '../api/client.js';

const STATUSES = [
  'Pickup Scheduled',
  'Picked Up',
  'Washing (6 hours)',
  'Out for Delivery',
  'Delivered (within 8 hours)',
];

/**
 * Shop owner / admin: incoming orders, accept/reject, update status.
 */
export default function AdminDashboard() {
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState('');

  function load() {
    return apiFetch('/admin/orders')
      .then((d) => setOrders(d.orders || []))
      .catch((e) => setMessage(e.message || 'Failed to load'));
  }

  useEffect(() => {
    load();
  }, []);

  async function accept(id) {
    setMessage('');
    await apiFetch(`/admin/orders/${id}/accept`, { method: 'PATCH' });
    load();
  }

  async function reject(id) {
    setMessage('');
    await apiFetch(`/admin/orders/${id}/reject`, { method: 'PATCH' });
    load();
  }

  async function setStatus(id, status) {
    setMessage('');
    await apiFetch(`/admin/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    load();
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Shop dashboard</h1>
      <p className="text-slate-600 mt-1 text-sm">Accept orders and move them through each stage.</p>
      {message && <p className="mt-3 text-sm text-red-600">{message}</p>}

      <ul className="mt-8 space-y-6">
        {orders.map((o) => (
          <li
            key={o._id}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4"
          >
            <div className="flex flex-wrap justify-between gap-4">
              <div>
                <p className="font-semibold text-slate-900">
                  Order #{String(o._id).slice(-6)} · {o.weightKg} kg
                </p>
                <p className="text-sm text-slate-600 mt-1">
                  {o.user?.name} · {o.user?.phone} · {o.user?.email}
                </p>
                <p className="text-sm text-slate-600 mt-2">{o.pickupAddress}</p>
                <p className="text-sm text-slate-500 mt-1">Slot: {o.pickupTimeSlot || '—'}</p>
                <p className="text-sm font-medium text-wash-800 mt-2">
                  ₹{o.totalAmount} · {o.paymentStatus}
                </p>
              </div>
              <div className="flex flex-col gap-2">
                {o.shopAccepted == null && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => accept(o._id)}
                      className="rounded-lg bg-emerald-600 text-white px-4 py-2 text-sm font-semibold hover:bg-emerald-700"
                    >
                      Accept
                    </button>
                    <button
                      type="button"
                      onClick={() => reject(o._id)}
                      className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <label className="text-sm text-slate-600">Status</label>
              <select
                value={o.status}
                onChange={(e) => setStatus(o._id, e.target.value)}
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </li>
        ))}
      </ul>
      {orders.length === 0 && (
        <p className="mt-8 text-center text-slate-500">No orders yet.</p>
      )}
    </div>
  );
}
