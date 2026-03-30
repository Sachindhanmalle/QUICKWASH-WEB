/**
 * Central pricing rules for QuickWash (₹ per kg).
 * Washing only vs washing + ironing.
 */
export const PRICE_WASH_PER_KG = 100;
export const PRICE_WASH_IRON_PER_KG = 130;

/** Free pickup when order weight is at or above this threshold (kg). */
export const FREE_PICKUP_MIN_KG = 10;

/** Flat delivery fee for home pickup orders below FREE_PICKUP_MIN_KG (optional rule). */
export const DELIVERY_FEE_SMALL_ORDER = 49;

/**
 * Computes line total for a service type and weight.
 */
export function serviceTotalKg(service, weightKg) {
  const rate = service === 'wash_iron' ? PRICE_WASH_IRON_PER_KG : PRICE_WASH_PER_KG;
  return Math.round(rate * weightKg * 100) / 100;
}

/**
 * Pickup/delivery extras: free pickup ≥ 10 kg; smaller weights may incur a delivery fee.
 */
export function pickupDeliveryExtras(weightKg) {
  if (weightKg >= FREE_PICKUP_MIN_KG) {
    return { pickupFee: 0, note: 'Free pickup (10 kg or more)' };
  }
  return {
    pickupFee: DELIVERY_FEE_SMALL_ORDER,
    note: `Delivery fee for orders under ${FREE_PICKUP_MIN_KG} kg`,
  };
}
