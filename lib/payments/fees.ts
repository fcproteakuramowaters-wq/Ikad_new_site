// Paystack fee settings for passing the card fee on to the guest (the hotel's choice, Dec 2026).
// Source: Paystack Nigeria pricing for local payments: 1.5% + ₦100, the ₦100 waived under ₦2,500,
// and fees capped at ₦2,000 per payment. If Paystack changes its pricing, change these numbers only.

export const PAYSTACK_FEE = {
  percent: 0.015,
  flat: 100,
  flatWaivedBelow: 2500,
  cap: 2000,
};

/**
 * Works out what to charge so that, after Paystack takes its fee, the hotel receives `amount` in full.
 * Uses Paystack's published pass-on formula: (amount + flat) / (1 - percent), or amount + cap when the
 * fee would be above the cap. Rounded up to the next whole naira.
 */
export function withPaystackFee(amount: number) {
  const { percent, flat, flatWaivedBelow, cap } = PAYSTACK_FEE;
  const flatFee = amount < flatWaivedBelow ? 0 : flat;
  const directFee = amount * percent + flatFee;
  if (directFee > cap) return { amount, fee: cap, total: amount + cap };

  let total = Math.ceil((amount + flatFee) / (1 - percent));
  // The ₦100 is waived when the total charged is below the threshold, so recheck at the boundary.
  if (total < flatWaivedBelow) total = Math.ceil(amount / (1 - percent));
  const fee = Math.min(total - amount, cap);
  return { amount, fee, total: amount + fee };
}
