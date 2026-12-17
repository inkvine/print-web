import { PolicyPage, policyMetadata } from "../policy-page";

export const metadata = policyMetadata("about");

export default function Page() {
  return <PolicyPage slug="about" />;
}
