import type { Metadata } from "next";
import { getAuthTokenFromRequest } from "@/lib/auth/server-cookie";
import { resolveDeliverTo } from "@/lib/deliver-to-server";
import { CartView } from "./cart-view";

export const metadata: Metadata = {
  title: "Your cart",
  robots: { index: false },
};

/** The cart is kept in the browser; the page brings where to price delivery to (the
 *  customer's chosen area, else their address) and whether they're signed in. */
export default async function CartPage() {
  const [place, token] = await Promise.all([
    resolveDeliverTo(),
    getAuthTokenFromRequest(),
  ]);
  return <CartView initialPlace={place} signedIn={token !== null} />;
}
