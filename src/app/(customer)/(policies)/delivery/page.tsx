import { PolicyPage, policyMetadata } from "../policy-page";

export const metadata = policyMetadata("delivery");

export default function Page() {
  return <PolicyPage slug="delivery" />;
}
