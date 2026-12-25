// Delivery Policy. Markdown; {{tokens}} come from src/lib/business.ts.
const delivery = `
**In short:** each store delivers its own books, or lets you collect them. You see the delivery fee and time at checkout, before you pay. If a store hasn't sent your order, or you haven't collected it, within **7 days** of paying, it's cancelled and you're refunded.

## 1. Who delivers

Stores on {{brand}} deliver their own orders. Some also let you collect your books from them, free of charge.

We deliver only to addresses in Nigeria.

## 2. Delivery fees

Each store sets its own delivery fees, depending on where you are. You see each store's fee at checkout, before you pay. If a store doesn't deliver to your area, checkout tells you, and you can choose another store or pickup.

## 3. Delivery times

- Each store's delivery time for your area is shown at checkout, and is never more than **7 days**.
- Pickup orders are ready within **3 days**.
- Times are counted from when your payment is confirmed. You can follow each store's progress on your order page.

## 4. Late orders

- If the store hasn't shipped by the time it promised, you can cancel that part of your order for a full refund.
- If it hasn't been sent, or you haven't collected it, within **7 days** of paying, we cancel it and refund you in full.
- If it has been sent but not marked delivered within **7 days** of paying, or **10 days** if it's coming from another state, we treat it as delivered. If it never arrived, report it within **4 days** of then (see the [Refund & Returns Policy](/refunds)).

## 5. Your part

- Give an accurate address and phone number, and be reachable on it. If a delivery fails because the details were wrong, contact us and we'll help you sort it out with the store.
- For pickup, collect your books once the store tells you they're ready, and bring your order number.
- Check your books when they arrive. If something is wrong, report it from your order page (see the [Refund & Returns Policy](/refunds)).

## 6. Contact

Questions about a delivery: {{supportEmail}}.
`;

export default delivery;
