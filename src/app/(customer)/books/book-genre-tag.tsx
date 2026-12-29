import Link from "next/link";
import { cn } from "@/lib/utils";
import { tintFor, wornCorners } from "../brand";

type BookGenreTagProps = {
  label: string;
  href?: string;
  className?: string;
};

/** A genre as a pill on its tint, the same tint as its tile on the home page. */
export function BookGenreTag({ label, href, className }: BookGenreTagProps) {
  const classes = cn(
    "inline-flex px-3 py-1 text-[13px] font-bold leading-snug text-foreground",
    tintFor(label),
    wornCorners(label),
    className,
  );

  if (href) {
    // No click handler: the book page renders this on the server.
    return (
      <Link href={href} className={cn(classes, "underline-offset-4 hover:underline")}>
        {label}
      </Link>
    );
  }

  return <span className={classes}>{label}</span>;
}
