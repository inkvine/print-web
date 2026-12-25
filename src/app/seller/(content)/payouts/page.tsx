import { PayoutsSummary } from "./payouts-summary";
import { PayoutsTable } from "./payouts-table";

export default function PayoutsPage() {
  return (
    <div className="space-y-6">
      <p className="max-w-prose text-sm text-muted-foreground">
        We pay your share of each order by bank transfer 4 days after it&apos;s delivered, or 2
        days after the customer confirms they have it. Your share is the order total less our
        commission on the books.
      </p>
      <PayoutsSummary />
      <PayoutsTable />
    </div>
  );
}
