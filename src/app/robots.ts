import type { MetadataRoute } from "next";
import { sectionUrl } from "@/lib/sections";

/** Served on the customer host; the seller and admin hosts sign in first. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/account", "/cart", "/checkout", "/orders", "/change-password"],
    },
    sitemap: sectionUrl("customer", "/sitemap.xml"),
  };
}
