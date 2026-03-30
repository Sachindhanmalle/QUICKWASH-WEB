import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiFetch } from '../api/client.js';
import OrderProgress from '../components/OrderProgress.jsx';
import RazorpayPayButton from '../components/RazorpayPayButton.jsx';

export default function OrderTrack() {
  const { orderId } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  function refresh() {
    return apiFetch(`/order/status?orderId=${orderId}`)
      .then(setData)
      .catch((e) => setError(e.message || 'Failed to load order'));
  }

  useEffect(() => {
    refresh();
  }, [orderId]);

  if (error) {
    return (
      <p className="text-center text-red-600 py-12">
        {error}{' '}
        <Link to="/orders" className="underline text-wash-700">
          Back to orders
        </Link>
      </p>
    );
  }
  if (!data) {
    return <p className="text-center py-12 text-slate-500">Loading…</p>;
  }

  const { order } = data;

  return (
    <div className="max-w-xl mx-auto space-y-8">
      <div>
        <Link to="/orders" className="text-sm text-wash-700 hover:underline">
          ← All orders
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">Order tracking</h1>
        <p className="text-slate-600 text-sm mt-1">
          {order.shop?.name} · {order.weightKg} kg · {order.service === 'wash_iron' ? 'Wash + iron' : 'Wash only'}
        </p>
      </div>

      <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
        <p className="text-sm font-medium text-slate-500">Current status</p>
        <p className="text-xl font-semibold text-wash-800 mt-1">{order.status}</p>
        <div className="mt-6">
          <OrderProgress currentStatus={order.status} />
        </div>
      </div>

      <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
        <h2 className="font-semibold text-slate-900">Payment</h2>
        <p className="text-sm text-slate-600 mt-2">
          Total ₹{order.totalAmount} ·{' '}
          {order.paymentStatus === 'paid' ? (
            <span className="text-emerald-700 font-medium">Paid</span>
          ) : (
            <span className="text-amber-700 font-medium">Pending</span>
          )}
        </p>
        {order.paymentStatus !== 'paid' && (
          <div className="mt-4">
            <RazorpayPayButton
              orderId={order._id}
              amount={order.totalAmount}
              onPaid={refresh}
            />
          </div>
        )}
      </div>
    </div>
  );
}
