export const CHECKOUT_URL = (import.meta.env.CHECKOUT_URL ?? '').trim();

export function startCheckout() {
  if (!CHECKOUT_URL) return false;
  window.location.assign(CHECKOUT_URL);
  return true;
}
