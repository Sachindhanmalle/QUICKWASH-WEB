import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ShopCard from '../components/ShopCard.jsx';
import { apiFetch } from '../api/client.js';
import { geocodeQuery } from '../utils/geocode.js';
import { useAuth } from '../context/AuthContext.jsx';

const PRICE_WASH = 100;
const PRICE_WASH_IRON = 130;
const FREE_PICKUP_MIN_KG = 10;
const DELIVERY_FEE_SMALL = 49;

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [area, setArea] = useState('');
  const [lat, setLat] = useState(null);
  const [lng, setLng] = useState(null);
  const [locLabel, setLocLabel] = useState('');
  const [geoLoading, setGeoLoading] = useState(false);
  const [shops, setShops] = useState([]);
  const [shopsLoading, setShopsLoading] = useState(false);
  const [error, setError] = useState('');

  const [weightKg, setWeightKg] = useState('');
  const [service, setService] = useState('wash_iron');
  const [pickupSlot, setPickupSlot] = useState('morning');
  const [bookingMsg, setBookingMsg] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);

  /** Browser geolocation → nearest shops */
  function detectLocation() {
    setError('');
    if (!navigator.geolocation) {
      setError('Geolocation is not supported in this browser.');
      return;
    }
    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        setLat(latitude);
        setLng(longitude);
        setLocLabel('Your current location');
        setGeoLoading(false);
        await loadNearby(latitude, longitude);
      },
      () => {
        setGeoLoading(false);
        setError('Could not read location. Allow permission or enter area / pincode.');
      },
      { enableHighAccuracy: true, timeout: 15000 }
    );
  }

  /** Area or pincode → geocode → nearby shops */
  async function searchArea() {
    setError('');
    if (!area.trim()) {
      setError('Enter an area or pincode.');
      return;
    }
    setGeoLoading(true);
    try {
      const { lat: la, lng: ln, displayName } = await geocodeQuery(area);
      setLat(la);
      setLng(ln);
      setLocLabel(displayName);
      await loadNearby(la, ln);
    } catch (e) {
      setError(e.message || 'Location lookup failed');
    } finally {
      setGeoLoading(false);
    }
  }

  async function loadNearby(la, ln) {
    setShopsLoading(true);
    setError('');
    try {
      const data = await apiFetch(`/shops/nearby?lat=${la}&lng=${ln}&limit=12`);
      setShops(data.shops || []);
    } catch (e) {
      setError(e.message || 'Failed to load shops');
      setShops([]);
    } finally {
      setShopsLoading(false);
    }
  }

  const w = parseFloat(weightKg);
  const validWeight = !Number.isNaN(w) && w > 0;
  const isHeavy = validWeight && w >= FREE_PICKUP_MIN_KG;
  const isLight = validWeight && w < FREE_PICKUP_MIN_KG;

  const rate = service === 'wash_iron' ? PRICE_WASH_IRON : PRICE_WASH;
  const subtotal = validWeight ? Math.round(w * rate * 100) / 100 : 0;
  const pickupExtra =
    validWeight && w < FREE_PICKUP_MIN_KG ? DELIVERY_FEE_SMALL : 0;
  const total = subtotal + pickupExtra;

  async function bookPickup() {
    setBookingMsg('');
    if (!user) {
      navigate('/login');
      return;
    }
    if (!validWeight || w < FREE_PICKUP_MIN_KG) {
      setBookingMsg(`Pickup booking needs at least ${FREE_PICKUP_MIN_KG} kg.`);
      return;
    }
    if (lat == null || lng == null) {
      setBookingMsg('Set your location first (area / pincode or detect).');
      return;
    }
    setBookingLoading(true);
    try {
      const data = await apiFetch('/order/create', {
        method: 'POST',
        body: JSON.stringify({
          service,
          weightKg: w,
          pickupAddress: user.address || '',
          pickupTimeSlot: pickupSlot,
          userLat: lat,
          userLng: lng,
        }),
      });
      setBookingMsg(`Order placed! Nearest shop: ${data.assignedShop?.name}.`);
      navigate(`/orders/${data.order._id}`);
    } catch (e) {
      setBookingMsg(e.message || 'Booking failed');
    } finally {
      setBookingLoading(false);
    }
  }

  return (
    <div className="space-y-10">
      <section className="text-center max-w-2xl mx-auto">
        <p className="text-wash-600 font-medium text-sm uppercase tracking-wide">
          On-demand laundry
        </p>
        <h1 className="mt-2 text-3xl sm:text-4xl font-bold text-slate-900">
          Fresh clothes,{' '}
          <span className="text-wash-600">without the hassle</span>
        </h1>
        <p className="mt-3 text-slate-600">
          Enter your area or pincode, set clothes weight, and we will show nearby shops or schedule
          a pickup.
        </p>
      </section>

      <section className="rounded-3xl bg-white border border-slate-200 shadow-sm p-6 sm:p-8">
        <h2 className="text-lg font-semibold text-slate-900">Where are you?</h2>
        <p className="text-sm text-slate-600 mt-2">
          Type a <strong>6-digit PIN</strong> (e.g. 560001) or an <strong>area with city</strong>{' '}
          (e.g. Koramangala Bangalore). Then click <strong>Search</strong>. Or use{' '}
          <strong>Use my location</strong> for GPS.
        </p>
        <div className="mt-4 flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={area}
            onChange={(e) => setArea(e.target.value)}
            placeholder="e.g. 560001 or Indiranagar, Bengaluru"
            className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-slate-800 placeholder:text-slate-400 focus:ring-2 focus:ring-wash-500 focus:border-wash-500 outline-none"
          />
          <button
            type="button"
            onClick={searchArea}
            disabled={geoLoading}
            className="rounded-xl bg-wash-600 px-6 py-3 font-semibold text-white hover:bg-wash-700 disabled:opacity-60"
          >
            {geoLoading ? 'Searching…' : 'Search'}
          </button>
          <button
            type="button"
            onClick={detectLocation}
            disabled={geoLoading}
            className="rounded-xl border border-wash-200 bg-wash-50 px-6 py-3 font-semibold text-wash-800 hover:bg-wash-100"
          >
            Use my location
          </button>
        </div>
        {locLabel && (
          <p className="mt-3 text-sm text-slate-600">
            <span className="font-medium text-slate-800">Location:</span> {locLabel}
          </p>
        )}
        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
      </section>

      <section className="rounded-3xl bg-white border border-slate-200 shadow-sm p-6 sm:p-8">
        <h2 className="text-lg font-semibold text-slate-900">Estimated clothes weight</h2>
        <p className="text-sm text-slate-500 mt-1">
          Under {FREE_PICKUP_MIN_KG} kg: browse nearest shops and visit in person.{' '}
          {FREE_PICKUP_MIN_KG} kg or more: book a home pickup (free pickup).
        </p>
        <div className="mt-4 max-w-xs">
          <label className="text-sm font-medium text-slate-700">Weight (kg)</label>
          <input
            type="number"
            min="0.5"
            step="0.5"
            value={weightKg}
            onChange={(e) => setWeightKg(e.target.value)}
            placeholder="e.g. 8 or 12"
            className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 focus:ring-2 focus:ring-wash-500 outline-none"
          />
        </div>

        {isLight && (
          <div className="mt-8">
            <h3 className="font-semibold text-slate-900">Nearest laundry shops</h3>
            {shopsLoading && <p className="mt-4 text-slate-500">Loading shops…</p>}
            {!shopsLoading && shops.length === 0 && lat != null && (
              <p className="mt-4 text-slate-500">No shops found. Try another area.</p>
            )}
            {!shopsLoading && lat == null && (
              <p className="mt-4 text-amber-800 bg-amber-50 border border-amber-100 rounded-xl px-4 py-3 text-sm">
                Set your location above to see nearby shops.
              </p>
            )}
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {shops.map((s) => (
                <ShopCard key={s._id} shop={s} />
              ))}
            </div>
          </div>
        )}

        {isHeavy && (
          <div className="mt-8 space-y-6 border-t border-slate-100 pt-8">
            <h3 className="font-semibold text-slate-900">Book home pickup</h3>
            {!user && (
              <p className="text-sm text-amber-800 bg-amber-50 rounded-xl px-4 py-3 border border-amber-100">
                <button
                  type="button"
                  className="font-semibold underline"
                  onClick={() => navigate('/login')}
                >
                  Log in
                </button>{' '}
                to book. Your saved address will be used for pickup.
              </p>
            )}
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-slate-700">Service</label>
                <select
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 bg-white"
                >
                  <option value="wash">Washing only — ₹{PRICE_WASH}/kg</option>
                  <option value="wash_iron">Washing + ironing — ₹{PRICE_WASH_IRON}/kg</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700">Pickup time slot</label>
                <select
                  value={pickupSlot}
                  onChange={(e) => setPickupSlot(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 bg-white"
                >
                  <option value="morning">Morning (9–12)</option>
                  <option value="afternoon">Afternoon (12–4)</option>
                  <option value="evening">Evening (4–8)</option>
                </select>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Pickup address</label>
              <p className="mt-1 rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-3 text-slate-700 text-sm">
                {user?.address || 'Add your address in your profile (we use account address).'}
              </p>
            </div>

            <div className="rounded-2xl bg-wash-50 border border-wash-100 p-5">
              <h4 className="font-semibold text-wash-900">Pricing summary</h4>
              <dl className="mt-3 space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt>Service ({w} kg × ₹{rate})</dt>
                  <dd>₹{subtotal.toFixed(2)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Pickup / delivery</dt>
                  <dd>{pickupExtra === 0 ? 'Free (10 kg+)' : `₹${pickupExtra}`}</dd>
                </div>
                <div className="flex justify-between font-semibold text-wash-900 pt-2 border-t border-wash-200">
                  <dt>Estimated total</dt>
                  <dd>₹{total.toFixed(2)}</dd>
                </div>
              </dl>
              <button
                type="button"
                onClick={bookPickup}
                disabled={bookingLoading || !user}
                className="mt-5 w-full rounded-xl bg-wash-600 py-3 font-semibold text-white hover:bg-wash-700 disabled:opacity-50"
              >
                {bookingLoading ? 'Booking…' : 'Book Pickup'}
              </button>
              {bookingMsg && <p className="mt-3 text-sm text-slate-700">{bookingMsg}</p>}
            </div>
          </div>
        )}

        {validWeight && !isLight && !isHeavy && (
          <p className="mt-4 text-sm text-slate-500">Enter a positive weight to continue.</p>
        )}
      </section>
    </div>
  );
}
