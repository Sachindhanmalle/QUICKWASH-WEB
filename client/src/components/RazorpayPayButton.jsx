import { useState } from 'react';
import { apiFetch } from '../api/client.js';

const RAZORPAY_SCRIPT = 'https://checkout.razorpay.com/v1/checkout.js';

/**
 * Loads Razorpay checkout script once, then opens payment for a QuickWash order.
 * Requires VITE_RAZORPAY_KEY_ID and server RAZORPAY_* keys in .env
 */
function loadScript(src) {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve();
      return;
    }
    const s = document.createElement('script');
    s.src = src;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error('Failed to load Razorpay'));
    document.body.appendChild(s);
  });
}

export default function RazorpayPayButton({ orderId, amount, onPaid }) {
  const [busy, setBusy] = useState(false);
  const keyId = import.meta.env.VITE_RAZORPAY_KEY_ID;

  if (!keyId) {
    return (
      <p className="text-sm text-slate-500">
        Add <code className="bg-slate-100 px-1 rounded">VITE_RAZORPAY_KEY_ID</code> to enable card /
        UPI / netbanking checkout.
      </p>
    );
  }

  async function pay() {
    setBusy(true);
    try {
      await loadScript(RAZORPAY_SCRIPT);
      const init = await apiFetch('/payments/create-order', {
        method: 'POST',
        body: JSON.stringify({ orderId }),
      });
      const options = {
        key: keyId,
        amount: init.amount,
        currency: init.currency || 'INR',
        order_id: init.razorpayOrderId,
        name: 'QuickWash',
        description: 'Laundry order',
        handler: async (response) => {
          await apiFetch('/payments/verify', {
            method: 'POST',
            body: JSON.stringify({
              orderId,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            }),
          });
          onPaid?.();
        },
        theme: { color: '#0284c7' },
      };
      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (e) {
      console.error(e);
      alert(e.message || 'Payment failed to start');
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={pay}
      disabled={busy}
      className="rounded-xl bg-slate-900 text-white px-5 py-2.5 text-sm font-semibold hover:bg-slate-800 disabled:opacity-60"
    >
      {busy ? 'Opening…' : `Pay ₹${amount?.toFixed?.(2) ?? amount}`}
    </button>
  );
}
