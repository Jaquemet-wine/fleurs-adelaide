import type { Metadata } from "next";
import { CartView } from "./CartView";

export const metadata: Metadata = { title: "Mon panier" };

export default function CartPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <h1 className="text-5xl font-black">
        Mon <span className="text-roi italic">panier</span>
      </h1>
      <CartView />
    </div>
  );
}
