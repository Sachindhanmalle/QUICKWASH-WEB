import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiFetch } from '../api/client.js';

/**
 * Shop page: gallery, demo video with washing / drying / ironing trust sections, pricing, Visit Shop.
 */
const DEFAULT_VIDEO =
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4';

export default function ShopDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [reviewMsg, setReviewMsg] = useState('');

  useEffect(() => {
    apiFetch(`/shops/${id}`)
      .then(setData)
      .catch((e) => setError(e.message || 'Failed to load shop'));
  }, [id]);

  async function submitReview() {
    setReviewMsg('');
    try {
      await apiFetch('/reviews', {
        method: 'POST',
        body: JSON.stringify({
          shopId: id,
          rating: reviewRating,
          comment: reviewText,
        }),
      });
      setReviewMsg('Thanks! Your review was saved.');
      const fresh = await apiFetch(`/shops/${id}`);
      setData(fresh);
      setReviewText('');
    } catch (e) {
      setReviewMsg(e.message || 'Login required to review');
    }
  }

  if (error) {
    return (
      <p className="text-center text-red-600 py-12">
        {error}{' '}
        <Link to="/" className="text-wash-700 underline">
          Home
        </Link>
      </p>
    );
  }
  if (!data) {
    return <p className="text-center py-12 text-slate-500">Loading shop…</p>;
  }

  const { shop, reviews } = data;
  const videoSrc = shop.demoVideoUrl || DEFAULT_VIDEO;
  const pricing = shop.pricing || { washingPerKg: 100, washingIroningPerKg: 130 };

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link to="/" className="text-sm text-wash-700 hover:underline">
            ← Back to home
          </Link>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">{shop.name}</h1>
          <p className="text-slate-600 mt-1">{shop.address}</p>
          <p className="text-sm text-slate-500 mt-2">
            Rating {shop.ratingAvg?.toFixed(1) ?? '—'} ({shop.ratingCount || 0} reviews)
          </p>
        </div>
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
            shop.address || shop.name
          )}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center rounded-xl bg-wash-600 px-6 py-3 font-semibold text-white hover:bg-wash-700"
        >
          Visit Shop
        </a>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {(shop.images || []).map((src) => (
          <img
            key={src}
            src={src}
            alt={shop.name}
            className="h-56 w-full rounded-2xl object-cover border border-slate-100"
          />
        ))}
      </div>

      <section className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">See how we treat your clothes</h2>
        <p className="text-slate-600 mt-2 text-sm max-w-3xl">
          This short demo walks through our standard process so you know what happens after you drop
          off or schedule a pickup: thorough washing, careful drying, and crisp ironing.
        </p>

        <div className="mt-6 rounded-2xl overflow-hidden bg-black border border-slate-800 shadow-lg">
          <video
            className="w-full max-h-[420px]"
            controls
            playsInline
            src={videoSrc}
          >
            Your browser does not support the video tag.
          </video>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl bg-wash-50 border border-wash-100 p-4">
            <p className="text-xs font-semibold uppercase text-wash-700">Step 1</p>
            <h3 className="font-semibold text-slate-900 mt-1">Washing</h3>
            <p className="text-sm text-slate-600 mt-2">
              Fabric-safe detergents, sorted loads, and gentle cycles for colours and whites.
            </p>
          </div>
          <div className="rounded-2xl bg-sky-50 border border-sky-100 p-4">
            <p className="text-xs font-semibold uppercase text-sky-700">Step 2</p>
            <h3 className="font-semibold text-slate-900 mt-1">Drying</h3>
            <p className="text-sm text-slate-600 mt-2">
              Controlled drying to protect elasticity and avoid shrinkage on delicate items.
            </p>
          </div>
          <div className="rounded-2xl bg-amber-50 border border-amber-100 p-4">
            <p className="text-xs font-semibold uppercase text-amber-800">Step 3</p>
            <h3 className="font-semibold text-slate-900 mt-1">Ironing</h3>
            <p className="text-sm text-slate-600 mt-2">
              Steam or dry ironing by garment type so shirts and linens look sharp.
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">Pricing</h2>
        <ul className="mt-4 space-y-3 text-slate-700">
          <li className="flex justify-between border-b border-slate-100 pb-3">
            <span>Washing</span>
            <span className="font-semibold">₹{pricing.washingPerKg}/kg</span>
          </li>
          <li className="flex justify-between">
            <span>Washing + ironing</span>
            <span className="font-semibold">₹{pricing.washingIroningPerKg}/kg</span>
          </li>
        </ul>
      </section>

      <section className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">Ratings & reviews</h2>
        <div className="mt-4 flex flex-col sm:flex-row gap-4 max-w-xl">
          <select
            value={reviewRating}
            onChange={(e) => setReviewRating(Number(e.target.value))}
            className="rounded-xl border border-slate-200 px-3 py-2"
          >
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>
                {n} stars
              </option>
            ))}
          </select>
          <textarea
            value={reviewText}
            onChange={(e) => setReviewText(e.target.value)}
            placeholder="Share your experience…"
            rows={3}
            className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
        </div>
        <button
          type="button"
          onClick={submitReview}
          className="mt-3 rounded-xl bg-slate-900 text-white px-5 py-2 text-sm font-semibold hover:bg-slate-800"
        >
          Submit review
        </button>
        {reviewMsg && <p className="mt-2 text-sm text-slate-600">{reviewMsg}</p>}
        <ul className="mt-6 space-y-4">
          {(reviews || []).map((r) => (
            <li key={r._id} className="border-t border-slate-100 pt-4">
              <p className="font-medium text-slate-900">
                {r.user?.name || 'Customer'} · {r.rating}★
              </p>
              <p className="text-sm text-slate-600 mt-1">{r.comment}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
