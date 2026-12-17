import type { MetadataRoute } from "next";
import { POLICY_PATHS } from "@/content/policies";
import { sectionUrl } from "@/lib/sections";

/** The customer site's fixed pages. Book and store pages are found through /books. */
export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/books", ...Object.values(POLICY_PATHS)].map((path) => ({
    url: sectionUrl("customer", path),
  }));
}
