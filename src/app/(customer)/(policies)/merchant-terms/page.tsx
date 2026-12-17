import { PolicyPage, policyMetadata } from "../policy-page";

export const metadata = policyMetadata("merchantTerms");

export default function Page() {
  return <PolicyPage slug="merchantTerms" />;
}
