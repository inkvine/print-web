// How buying works: the customer's guide to the order and payment flow.
// Markdown; {{tokens}} come from src/lib/business.ts.
const howItWorks = `
{{brand}} is a marketplace of independent bookstores. You buy from the stores; we take your payment and pay the store once your books have arrived safely.

## 1. Choose your books

Each book page lists the stores selling it and their prices. One order can include books from several stores.

Every store on {{brand}} is verified: before it can sell, we check its owner's identity, or its business registration, against the name on its bank account.

## 2. Check out

Choose delivery or pickup. For each store you see the delivery fee and how long delivery takes. The total is everything you pay: there's no {{brand}} fee.

## 3. Pay

You pay through our payment provider's secure checkout. Your payment goes to {{operator}}, acting for the stores in your order.

## 4. The store delivers

Each store delivers its part of your order within the time shown at checkout, or gets it ready for you to collect. If a store hasn't sent your order, or you haven't collected it, within **7 days** of paying, we cancel it and refund you in full.

## 5. You check your books

If something's wrong (it didn't arrive, arrived damaged, is the wrong book or isn't as described), report it from your order page within **4 days** of delivery, or 2 days if you've confirmed receipt. We decide within **3 days**, or you're refunded.

## 6. The store is paid

**We pay each store only after your books have arrived** and your time to report a problem has passed.

## Changing your mind

You can cancel any part of your order, for a full refund, until the store ships it. After delivery, refunds are for problems with the order, not change of mind. See the [Refund & Returns Policy](/refunds).

## Where to find the details

- [Delivery Policy](/delivery): fees, delivery times, late orders and pickup.
- [Refund & Returns Policy](/refunds): cancelling, reporting a problem, and refunds.
- [Terms of Use](/terms): the full terms for buying on {{brand}}.
- Anything else: email {{supportEmail}}.
`;

export default howItWorks;
