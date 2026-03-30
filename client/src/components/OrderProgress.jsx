/**
 * Visual progress for order status (5 steps).
 */
const STEPS = [
  'Pickup Scheduled',
  'Picked Up',
  'Washing (6 hours)',
  'Out for Delivery',
  'Delivered (within 8 hours)',
];

export default function OrderProgress({ currentStatus }) {
  const idx = Math.max(0, STEPS.indexOf(currentStatus));

  return (
    <div className="w-full">
      <div className="flex justify-between text-xs text-slate-500 mb-2">
        <span>Start</span>
        <span>Delivered</span>
      </div>
      <div className="relative h-3 rounded-full bg-slate-200 overflow-hidden">
        <div
          className="absolute inset-y-0 left-0 bg-gradient-to-r from-wash-500 to-emerald-500 transition-all duration-500"
          style={{ width: `${((idx + 1) / STEPS.length) * 100}%` }}
        />
      </div>
      <ol className="mt-4 space-y-2">
        {STEPS.map((label, i) => (
          <li
            key={label}
            className={`flex items-center gap-2 text-sm ${
              i <= idx ? 'text-wash-800 font-medium' : 'text-slate-400'
            }`}
          >
            <span
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs ${
                i < idx
                  ? 'bg-emerald-500 text-white'
                  : i === idx
                    ? 'bg-wash-600 text-white'
                    : 'bg-slate-200 text-slate-500'
              }`}
            >
              {i < idx ? '✓' : i + 1}
            </span>
            {label}
          </li>
        ))}
      </ol>
    </div>
  );
}
