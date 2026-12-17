import { PolicyPage, policyMetadata } from "../policy-page";

export const metadata = policyMetadata("refunds");

export default function Page() {
  return <PolicyPage slug="refunds" />;
}
