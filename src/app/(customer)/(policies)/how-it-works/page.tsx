import { PolicyPage, policyMetadata } from "../policy-page";

export const metadata = policyMetadata("howItWorks");

export default function Page() {
  return <PolicyPage slug="howItWorks" />;
}
