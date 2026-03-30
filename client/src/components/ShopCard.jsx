import { Link } from 'react-router-dom';

/**
 * Card for a nearby laundry shop (weight &lt; 10 kg flow).
 */
export default function ShopCard({ shop }) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition-shadow">
      <h3 className="text-lg font-semibold text-slate-900">{shop.name}</h3>
      <p className="text-sm text-slate-500 mt-1">{shop.area || shop.address}</p>
      <dl className="mt-4 grid grid-cols-2 gap-2 text-sm">
        <div>
          <dt className="text-slate-500">Distance</dt>
          <dd className="font-medium text-wash-800">{shop.distanceKm} km</dd>
        </div>
        <div>
          <dt className="text-slate-500">Wash / kg</dt>
          <dd className="font-medium">₹{shop.pricePerKgWash}</dd>
        </div>
        <div>
          <dt className="text-slate-500">Wash + iron / kg</dt>
          <dd className="font-medium">₹{shop.pricePerKgWashIron}</dd>
        </div>
      </dl>
      <Link
        to={`/shops/${shop._id}`}
        className="mt-5 inline-flex w-full justify-center rounded-xl bg-wash-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-wash-700"
      >
        View Shop
      </Link>
    </article>
  );
}
