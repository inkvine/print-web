/** Matches backend `app/payment/payout_eligibility.py`. */
export const STORE_PAYMENTS_UNAVAILABLE = "This store cannot accept payments yet";

export function isStorePaymentsUnavailableMessage(message: string): boolean {
  return message === STORE_PAYMENTS_UNAVAILABLE;
}

export function paymentErrorMessage(message: string): string {
  if (isStorePaymentsUnavailableMessage(message)) {
    return "This store is not ready to accept payments yet. Try again later, or contact us if it keeps happening.";
  }
  return message;
}
