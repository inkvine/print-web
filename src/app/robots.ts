import type { MetadataRoute } from "next";
import { sectionUrl } from "@/lib/sections";
import { IS_STAGING } from "@/lib/stage";

/** Served on the customer host; the seller and admin hosts sign in first. Staging keeps
 *  every crawler out and names no sitemap. */
export default function robots(): MetadataRoute.Robots {
  if (IS_STAGING) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/account", "/cart", "/checkout", "/orders", "/change-password"],
    },
    sitemap: sectionUrl("customer", "/sitemap.xml"),
  };
}
