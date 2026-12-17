import type { ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Markdown, { type Components } from "react-markdown";
import { BUSINESS, POLICY_TOKENS } from "@/lib/business";
import { POLICIES, type PolicySlug } from "@/content/policies";

/** Markdown's own punctuation in a value would change the text around it. */
function escapeMarkdown(value: string): string {
  return value.replace(/[\\[\]*_`]/g, (char) => `\\${char}`);
}

/** Email addresses become mailto links; other values are plain text. */
function fillTokens(text: string): string {
  return text.replace(/\{\{(\w+)\}\}/g, (token, name: string) => {
    if (!(name in POLICY_TOKENS)) return token;
    const value = POLICY_TOKENS[name];
    return name.endsWith("Email")
      ? `[${escapeMarkdown(value)}](mailto:${value})`
      : escapeMarkdown(value);
  });
}

function plainText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(plainText).join("");
  if (node && typeof node === "object" && "props" in node) {
    return plainText((node.props as { children?: ReactNode }).children);
  }
  return "";
}

function anchorId(text: string): string {
  return text
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** The section headings, for the contents list. */
function headingsOf(text: string): { id: string; label: string }[] {
  return text
    .split("\n")
    .filter((line) => line.startsWith("## "))
    .map((line) => {
      const label = line.slice(3).trim();
      return { id: anchorId(label), label };
    });
}

const components: Components = {
  h2: ({ children }) => <h2 id={anchorId(plainText(children))}>{children}</h2>,
  a: ({ href, children }) =>
    href?.startsWith("/") ? (
      <Link href={href}>{children}</Link>
    ) : href?.startsWith("http") ? (
      <a href={href} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    ) : (
      <a href={href}>{children}</a>
    ),
};

export function policyMetadata(slug: PolicySlug): Metadata {
  const doc = POLICIES[slug];
  return { title: doc.title, description: doc.description };
}

/** A document from src/content/policies, with the business details filled in. */
export function PolicyPage({ slug }: { slug: PolicySlug }) {
  const doc = POLICIES[slug];
  const text = fillTokens(doc.body);
  const headings = headingsOf(text);

  return (
    <div className="storefront-paper min-h-[70vh]">
      <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6 md:py-14">
        <header className="border-b border-border pb-6">
          <h1 className="font-display text-4xl font-bold tracking-tight md:text-5xl">
            {doc.title}
          </h1>
          {doc.kind === "policy" ? (
            <p className="mt-3 text-sm text-muted-foreground">
              Effective {BUSINESS.policiesEffectiveDate}
            </p>
          ) : null}
        </header>

        {/* {headings.length >= 4 ? (
          <nav aria-label="Contents" className="mt-6 text-sm">
            <p className="font-medium">Contents</p>
            <ol className="mt-2 columns-1 gap-8 space-y-1 sm:columns-2">
              {headings.map((heading) => (
                <li key={heading.id}>
                  <a
                    href={`#${heading.id}`}
                    className="text-muted-foreground underline-offset-4 hover:text-accent hover:underline"
                  >
                    {heading.label}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        ) : null} */}

        <div className="policy-prose prose mt-8 max-w-none">
          <Markdown components={components}>{text}</Markdown>
        </div>
      </article>
    </div>
  );
}
