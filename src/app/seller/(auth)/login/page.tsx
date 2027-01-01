import { StoreSignIn } from "./sign-in";

export default async function SellerLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string; redirect?: string; invite?: string }>;
}) {
  const { reason, redirect, invite } = await searchParams;
  return <StoreSignIn reason={reason} redirect={redirect} invite={invite ?? null} />;
}
