import { PolicyPage, policyMetadata } from "../policy-page";

export const metadata = policyMetadata("sell");

export default function Page() {
  return <PolicyPage slug="sell" />;
}
