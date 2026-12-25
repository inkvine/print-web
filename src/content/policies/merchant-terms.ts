// Merchant Terms: the agreement with the people and businesses that run stores.
// Markdown; {{tokens}} come from src/lib/business.ts.
const merchantTerms = `
These terms are the agreement between **{{operator}}** ({{address}}), which runs {{brand}} ("we", "us"), and you, the person or business that runs one or more stores on {{brand}} (the "merchant"). You accept them when you submit your identity details or open a store. They sit alongside the customer [Terms of Use](/terms), [Delivery Policy](/delivery), [Refund & Returns Policy](/refunds) and [Privacy Notice](/privacy), which you agree to follow towards your customers.

## 1. Your role and ours

- **You are the seller.** You sell your books to customers in your own name. The contract of sale is between you and the customer, and you're responsible for the books, their description and their delivery.
- **We run the marketplace.** We list your books, take customers' payments, keep your share until delivery is complete, pay you, and handle cancellations, refunds and reported problems under the policies above.

## 2. Appointing us to collect payments for you

- You appoint {{operator}} as your **limited agent to collect payments** from customers for your sales on {{brand}}, and for nothing else.
- When a customer pays us for your order, the customer has paid **you**. You can't ask the customer to pay you again for it, even if we haven't yet paid you.
- Customers pay through our payment provider. We keep your share in our account with the payment provider until it's released to you under section 4. It isn't a deposit or a savings account, and it earns no interest.
- We don't take ownership of your books, and we don't use your share for anything except paying you, or refunding your customer under section 6.

## 3. Who can sell

- **Identity.** Before your store can take payments, you must verify who you are. An individual gives their National Identification Number (NIN). A business gives its CAC registration number and the NIN of the person running it. We check these with our verification provider.
- **Payout account.** You must add a bank account in the same name the registry gave us: the individual's NIN name, or the business's CAC name. Accounts in another name are reviewed by our staff and may be refused.
- **Changes.** Only the store owner can add or change a payout account. Changes need the owner's confirmation and may wait for a period before taking effect, to protect you from fraud.
- **Several stores.** One merchant can run several stores. Each store can be paid into its own account in the merchant's name, or into the merchant's shared account.
- We may refuse or stop a merchant whose details we can't verify, or who gives false details.

## 4. When you're paid

Days are counted from when the customer's payment is confirmed.

1. **You deliver within the time you promised** for the customer's area, at most 7 days, or have pickup orders ready within 3 days.
2. **Delivery or collection is recorded** when you mark the order delivered or collected, or the customer confirms it. A shipped order that nobody has marked delivered by **day 7** is treated as delivered then, or by **day 10** if it's going to another state than your store's address, or your store has no address.
3. **The customer has 4 days after delivery** to report a problem, or 2 days once they confirm they've received their books.
4. **We pay your share** by bank transfer to your payout account when that time ends with no problem reported, so by **day 11** at the latest, or **day 14** for delivery to another state.
5. **If a customer reports a problem,** your share for that order stays with us until we decide, within **3 days** of the report. Your share is never kept for more than **14 days** after the customer paid, or **17 days** for delivery to another state.

A payout may also wait while your identity or payout account is being reviewed, or if your verification lapses. We pay it as soon as the review is complete.

## 5. Fees

- **Commission:** **10%** of the price of the books in each order you fulfil. We deduct it from your share before paying you.
- **Delivery fees** you charge are passed to you in full, with no commission.
- **Payment processing:** we pay the payment provider's fees. They're not deducted from your share.
- **Refunded orders:** if an order is cancelled or refunded, the customer gets everything back and we charge no commission on it.
- There's no fee to open a store or list books.
- Each party is responsible for its own taxes.

We'll give you at least 14 days' notice by email before changing our fees. A change never applies to orders placed before it takes effect.

## 6. Cancellations, refunds and reported problems

- **The customer can cancel** your part of an order, for a full refund, until you mark it shipped or ready for pickup.
- **You can cancel** an order you can't fulfil, before it ships. The customer is refunded in full. Cancel as soon as you know, rather than letting it run late.
- **Late orders.** On **day 7** we cancel anything not yet shipped or made ready for pickup, and any pickup not yet collected, and refund the customer.
- **Reported problems.** When a customer reports that an order didn't arrive, arrived damaged, was the wrong book or wasn't as described, we email you straight away. Send us anything that helps, such as the carrier, tracking reference or photos. We decide within 3 days of the report, and tell you and the customer what we decided and why. If we decide for the customer, or haven't decided in that time, the customer is refunded from your share and you aren't paid for that order. Our decision, or a refund when the 3 days pass, settles that order's payment under these terms. It doesn't affect any rights you have against the customer.
- **Books aren't returned automatically.** A customer refunded for a damaged, wrong or not-as-described book doesn't have to send it back. If you'd like a book back, ask us; we'll put it to the customer, but they don't have to agree.

## 7. Your listings

- Sell only books you own or are allowed to sell. **No pirated, counterfeit or photocopied editions**, and nothing that's unlawful to sell in Nigeria.
- Describe each book accurately, including its condition (New, Like New, Very Good, Good or Acceptable), format, edition, and whether it's signed. Use photos of the actual copy when it isn't new.
- Keep your prices and stock up to date. The price you list is the full price of the book, without the delivery fee.
- We may remove a listing that breaks these terms or that we reasonably believe is unlawful or misleading.

## 8. Delivering orders

- Set delivery areas, fees and times that you can actually meet, at most 7 days.
- Pack books so they arrive in the condition you described.
- Update each order honestly and promptly: mark it shipped (with the carrier and any tracking reference) only when it has left you, and delivered only when it has arrived.
- If you offer pickup, keep your pickup address and phone number correct, and have orders ready within 3 days.

## 9. Customers' personal data

You receive each customer's name, delivery phone, delivery address and order so that you can fulfil the order. You may use them only for that order. Don't use them for marketing, don't share them with anyone except the rider or courier delivering the order, keep them secure, and delete them when you no longer need them for the order. You're responsible for how the members of your store team use them.

## 10. Things you mustn't do

- Buy from your own store, or have someone do it for you, or place orders that aren't real.
- Ask customers to pay you outside {{brand}} for an order placed on {{brand}}.
- Mark orders shipped or delivered when they weren't.
- Use {{brand}} to launder money or to sell anything unlawful.

## 11. Chargebacks and money owed to us

If a customer's bank reverses a payment after you've been paid, or we have to refund a customer after paying you because of something you did or didn't do, you must repay us that amount. We may deduct it from your later payouts, and we'll show you what we deducted and why.

## 12. Suspension and closing a store

- We may pause your listings or payouts, or close your store, if you break these terms, if we suspect fraud, or if the law requires it. We'll tell you why unless the law prevents it.
- You can close your store at any time once its open orders are finished.
- When a store closes or is suspended, orders already delivered are still paid under section 4, less anything you owe us.

## 13. Money we can't pay out

If we can't pay you, for example because your payout account no longer works, we keep your money, contact you and pay it as soon as you give us a working account in your name. We never treat it as ours.

## 14. Liability

- You're responsible for your books and for meeting your obligations to customers. You agree to cover our losses from claims caused by your listings, your books, or your breach of these terms.
- We're responsible for running {{brand}} with reasonable care and for paying you what's due under these terms. We aren't liable to you for a refund we make in good faith under section 6, for lost profits, or for losses we couldn't reasonably have foreseen.

## 15. Changes to these terms

We may update these terms. We'll email you at least 14 days before a change that affects you takes effect. If you keep selling after that, the new terms apply. If you don't agree, you can close your store.

## 16. Law and disputes

These terms are governed by the laws of the Federal Republic of Nigeria. If we disagree about them, we'll first try to settle it by talking. Failing that, the Nigerian courts can decide it.

## 17. Contact

{{supportEmail}}
`;

export default merchantTerms;
