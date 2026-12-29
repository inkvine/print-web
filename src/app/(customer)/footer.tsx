import Link from "next/link";
import { getSessionFromRequest } from "@/lib/auth/session-server";
import { BUSINESS } from "@/lib/business";
import { POLICY_PATHS } from "@/content/policies";
import { InkvineMark, Wordmark } from "./brand";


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
      { label: "How selling works", href: POLICY_PATHS.sell },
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
    { label: "Browse books", href: "/books" },
    ...(session ? [] : [{ label: "Sign in", href: "/login" }]),
  ];

  return (
    <footer className="storefront-footer">
      <div className="mx-auto max-w-6xl px-4 py-11 sm:px-6">
        <div className="flex flex-wrap justify-between gap-x-12 gap-y-10">
          <div className="max-w-sm space-y-2.5">
            <p className="flex items-center gap-2">
              <InkvineMark tone="light" className="size-8" />
              <Wordmark className="text-[23px]" />
            </p>
            <p className="storefront-footer-muted text-sm leading-relaxed">
              {BUSINESS.operator} · {BUSINESS.address}
            </p>
            <p className="pt-1 text-sm font-semibold">
              <a href={`mailto:${BUSINESS.supportEmail}`}>{BUSINESS.supportEmail}</a>
            </p>
          </div>
          <div className="grid grid-cols-2 gap-x-10 gap-y-8 sm:grid-cols-4">
            {[{ heading: "Shop", links: shop }, ...COLUMNS].map((column) => (
              <nav key={column.heading} aria-label={column.heading} className="text-sm">
                <p className="storefront-footer-muted font-typed text-[11px] font-semibold uppercase tracking-[0.08em]">
                  {column.heading}
                </p>
                <ul className="mt-3 space-y-2 font-semibold">
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href}>{link.label}</Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>
        <p className="storefront-footer-muted mt-10 border-t border-[rgba(242,236,224,0.18)] pt-6 text-xs">
          © {new Date().getFullYear()} {BUSINESS.operator}
        </p>
      </div>
    </footer>
  );
}
