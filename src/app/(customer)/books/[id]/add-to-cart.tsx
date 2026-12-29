"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Minus, Plus } from "lucide-react";
import { toast } from "sonner";
import { addToCart, useCart } from "@customer/cart";
import { Button } from "@/components/ui/button";
import { firstImage } from "@/lib/cover";
import { parseAmount } from "@/lib/format-price";
import { cn } from "@/lib/utils";
import { describeCopy, editionLine, type Copy, type CopyWork } from "./offer-list";
import { BUY_BUTTON } from "../../brand";

/**
 * A quantity stepper and Add to cart, for the buy box and each copy. The stepper stops at
 * what's in stock less what's already in the cart.
 */
export function AddToCart({
  copy,
  work,
  compact = false,
  large = false,
  buy = false,
  className,
}: {
  copy: Copy;
  work: CopyWork;
  /** Just the button: one at a time, no stepper or cart note. */
  compact?: boolean;
  /** The buy box's taller button. */
  large?: boolean;
  /** The page's one buy button, in ochre (the buy box and the phone's buy bar); each copy's
   *  own button stays ink. */
  buy?: boolean;
  className?: string;
}) {
  const router = useRouter();
  const { lines, ready } = useCart();
  const [quantity, setQuantity] = useState(1);
  const inCart = lines.find((line) => line.storeInventoryId === copy.offer.id)?.quantity ?? 0;
  const left = Math.max(0, copy.offer.stock - inCart);
  const amount = Math.min(quantity, Math.max(left, 1));

  function add() {
    if (left === 0) return;
    const unitPrice = parseAmount(copy.offer.price);
    if (unitPrice == null) return;
    const held = addToCart(
      {
        storeInventoryId: copy.offer.id,
        quantity: amount,
        unitPrice,
        title: copy.publication.title || work.title,
        image:
          firstImage(copy.offer.photos) || firstImage(copy.publication.images) || work.cover,
        storeId: copy.store.id,
        storeName: copy.store.name,
        configLabel: describeCopy(copy),
        workId: work.id,
        author: work.author,
        edition: editionLine(copy, work.language) || null,
        condition: copy.offer.condition ?? null,
        used: copy.group === "USED",
        storeLogo: copy.store.logo ?? null,
      },
      { max: copy.offer.stock },
    );
    setQuantity(1);
    toast.success(held === 1 ? "Added to cart" : `Added to cart · ${held} in cart`, {
      action: { label: "View cart", onClick: () => router.push("/cart") },
    });
  }

  return (
    <div className={cn("space-y-2", className)}>
      {/* Wraps the button under the stepper rather than overflowing a narrow column. */}
      <div className="flex flex-wrap items-stretch gap-2">
        {copy.offer.stock > 1 && !compact ? (
          <div
            className="field worn-chip flex items-center"
            role="group"
            aria-label="Quantity"
          >
            <button
              type="button"
              className="flex h-11 w-10 items-center justify-center disabled:opacity-40"
              onClick={() => setQuantity((n) => Math.max(1, n - 1))}
              disabled={amount <= 1}
              aria-label="One fewer"
            >
              <Minus className="size-4" aria-hidden />
            </button>
            <output className="w-6 text-center text-sm tabular-nums" aria-live="polite">
              {amount}
            </output>
            <button
              type="button"
              className="flex h-11 w-10 items-center justify-center disabled:opacity-40"
              onClick={() => setQuantity((n) => Math.min(left, n + 1))}
              disabled={amount >= left}
              aria-label="One more"
            >
              <Plus className="size-4" aria-hidden />
            </button>
          </div>
        ) : null}
        <Button
          type="button"
          className={cn(
            "worn-btn-alt h-auto min-w-[7.5rem] flex-1 text-[15px] font-bold",
            buy ? BUY_BUTTON : "bg-accent text-accent-foreground hover:bg-accent/90",
            large ? "min-h-[50px] text-base" : "min-h-[46px]",
          )}
          onClick={add}
          disabled={!ready || left === 0}
        >
          {left === 0 ? "All in your cart" : "Add to cart"}
        </Button>
      </div>
      {inCart > 0 && !compact ? (
        <p className="text-[13px] text-muted-foreground">
          {inCart} in your{" "}
          <Link href="/cart" className="font-bold text-accent underline decoration-[1.5px] underline-offset-4 hover:decoration-2">
            cart
          </Link>
        </p>
      ) : null}
    </div>
  );
}
