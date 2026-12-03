"use client";

import Link from "next/link";
import { useCart } from "./CartProvider";

export function CartButton() {
  const { count } = useCart();
  return (
    <Link
      href="/panier"
      className="relative inline-flex h-12 w-12 items-center justify-center rounded-full bg-nuit text-white transition hover:bg-roi"
      aria-label={count ? `Panier, ${count} article${count > 1 ? "s" : ""}` : "Panier vide"}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M5 8h14l-1.5 12h-11z" />
        <path d="M9 8V6a3 3 0 0 1 6 0v2" />
      </svg>
      {count > 0 && (
        <span className="absolute -top-1 -right-1 flex h-6 min-w-6 items-center justify-center rounded-full bg-fuchsia px-1.5 text-xs font-bold text-white ring-2 ring-white">
          {count}
        </span>
      )}
    </Link>
  );
}
