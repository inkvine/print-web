"use client";

import { useEffect, useState } from "react";
import { parseAmount } from "@/lib/format-price";

export type CartLine = {
  storeInventoryId: string;
  quantity: number;
  unitPrice: number;
  title: string;
  image?: string | null;
  storeId?: string | null;
  storeName?: string | null;
  configLabel?: string | null;
};


const CART_STORAGE_KEY = "print.cart.v1";
const CART_EVENT = "print:cart-updated";

function canUseStorage(): boolean {
  return typeof window !== "undefined" && typeof localStorage !== "undefined";
}

function notify() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(CART_EVENT));
}

export function readCart(): CartLine[] {
  if (!canUseStorage()) return [];
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CartLine[];
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((line) => {
      if (
        !line ||
        typeof line.storeInventoryId !== "string" ||
        typeof line.quantity !== "number" ||
        line.quantity <= 0
      ) {
        return [];
      }
      // Carts saved before prices were read as numbers hold the API's strings.
      const unitPrice = parseAmount(line.unitPrice);
      return unitPrice == null ? [] : [{ ...line, unitPrice }];
    });
  } catch {
    return [];
  }
}

function writeCart(lines: CartLine[]) {
  if (!canUseStorage()) return;
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(lines));
  notify();
}

export function cartItemCount(lines: CartLine[] = readCart()): number {
  return lines.reduce((sum, line) => sum + line.quantity, 0);
}

export function cartTotal(lines: CartLine[] = readCart()): number {
  return lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0);
}

export function uniqueStoreIds(lines: CartLine[] = readCart()): string[] {
  const ids: string[] = [];
  for (const line of lines) {
    if (line.storeId && !ids.includes(line.storeId)) {
      ids.push(line.storeId);
    }
  }
  return ids;
}

export function cartStoreId(lines: CartLine[] = readCart()): string | null {
  return lines[0]?.storeId ?? null;
}

export function cartQuantity(storeInventoryId: string, lines: CartLine[] = readCart()): number {
  return lines.find((line) => line.storeInventoryId === storeInventoryId)?.quantity ?? 0;
}

/**
 * Add a copy, or more of one already in the cart. With `max` (the copies in stock), the
 * cart never holds more than that. Returns how many the cart now holds.
 */
export function addToCart(input: CartLine, options: { max?: number } = {}): number {
  const lines = readCart();
  const existing = lines.find((line) => line.storeInventoryId === input.storeInventoryId);
  const held = existing?.quantity ?? 0;
  const wanted = held + Math.max(1, input.quantity);
  const quantity = options.max != null ? Math.min(wanted, Math.max(options.max, held)) : wanted;
  if (existing) {
    existing.quantity = quantity;
    writeCart(lines);
    return quantity;
  }

  lines.push({
    storeInventoryId: input.storeInventoryId,
    quantity,
    unitPrice: input.unitPrice,
    title: input.title,
    image: input.image ?? null,
    storeId: input.storeId ?? null,
    storeName: input.storeName ?? null,
    configLabel: input.configLabel ?? null,
  });
  writeCart(lines);
  return quantity;
}

export function setCartLineQuantity(storeInventoryId: string, quantity: number) {
  const lines = readCart();
  const next =
    quantity <= 0
      ? lines.filter((line) => line.storeInventoryId !== storeInventoryId)
      : lines.map((line) =>
          line.storeInventoryId === storeInventoryId ? { ...line, quantity } : line,
        );
  writeCart(next);
}

export function removeFromCart(storeInventoryId: string) {
  writeCart(readCart().filter((line) => line.storeInventoryId !== storeInventoryId));
}

export function clearCart() {
  writeCart([]);
}

function subscribeCart(onChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => onChange();
  window.addEventListener(CART_EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(CART_EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}

export function useCart() {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const sync = () => setLines(readCart());
    sync();
    setReady(true);
    return subscribeCart(sync);
  }, []);

  return {
    lines,
    ready,
    count: cartItemCount(lines),
    total: cartTotal(lines),
    storeIds: uniqueStoreIds(lines),
    clearCart,
  };
}
