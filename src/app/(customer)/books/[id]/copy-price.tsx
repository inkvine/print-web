import { formatPrice } from "@/lib/format-price";
import { cn } from "@/lib/utils";
import type { Copy } from "./offer-list";

const SIZES = {
  lg: { pencil: "text-[40px]", printed: "text-[32px]" },
  md: { pencil: "text-[30px]", printed: "text-[22px]" },
  sm: { pencil: "text-[26px]", printed: "text-lg" },
} as const;

/** A copy's price: pencilled in for a pre-loved copy, printed for a new one. */
export function CopyPrice({
  copy,
  size = "md",
  className,
}: {
  copy: Copy;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  const price = formatPrice(copy.offer.price, copy.offer.currency);
  return copy.group === "USED" ? (
    <p className={cn("pencil leading-none", SIZES[size].pencil, className)}>{price}</p>
  ) : (
    <p className={cn("font-bold leading-none tabular-nums", SIZES[size].printed, className)}>{price}</p>
  );
}
