import Link from "next/link";
import { getSessionFromRequest } from "@/lib/auth/session-server";
import { BUSINESS } from "@/lib/business";
import { POLICY_PATHS } from "@/content/policies";

const COLUMNS: { heading: string; links: { label: string; href: string }[] }[] = [
  {
    heading: "Help",
    links: [
      { label: "How buying works", href: POLICY_PATHS.howItWorks },
      { label: "Delivery", href: POLICY_PATHS.delivery },
      { label: "Refunds & returns", href: POLICY_PATHS.refunds },
    ],
  },
  {
    heading: "Sell",
    links: [
      { label: `Sell on ${BUSINESS.brand}`, href: POLICY_PATHS.sell },
      { label: "Merchant terms", href: POLICY_PATHS.merchantTerms },
    ],
  },
  {
    heading: "Legal",
    links: [
      { label: "Terms of use", href: POLICY_PATHS.terms },
      { label: "Privacy notice", href: POLICY_PATHS.privacy },
      { label: `About ${BUSINESS.brand}`, href: POLICY_PATHS.about },
    ],
  },
];

export async function Footer() {
  const session = await getSessionFromRequest();
  const shop = [
    { label: "Books", href: "/books" },
    ...(session ? [] : [{ label: "Sign in", href: "/login" }]),
  ];

  return (
    <footer className="storefront-footer">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-[1.5fr_repeat(4,1fr)]">
          <div>
            <p className="font-display text-2xl font-bold tracking-tight">{BUSINESS.brand}</p>
            <p className="storefront-footer-muted mt-2 max-w-xs text-sm">
              New and second-hand books from independent stores across Nigeria.
            </p>
            <p className="mt-4 text-sm">
              <a href={`mailto:${BUSINESS.supportEmail}`} className="hover:underline">
                {BUSINESS.supportEmail}
              </a>
            </p>
          </div>
          {[{ heading: "Shop", links: shop }, ...COLUMNS].map((column) => (
            <nav key={column.heading} aria-label={column.heading} className="text-sm">
              <p className="font-medium">{column.heading}</p>
              <ul className="mt-3 space-y-2">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="storefront-footer-muted hover:underline">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <p className="storefront-footer-muted mt-10 border-t border-current/15 pt-6 text-xs">
          © {new Date().getFullYear()} {BUSINESS.operator}
        </p>
      </div>
    </footer>
  );
}
