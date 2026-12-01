import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/supabase/auth";
import { db } from "@/lib/supabase/server";
import type { Product } from "@/lib/types";
import { deleteProduct } from "@/app/actions/admin";
import { PageTitle } from "@/components/admin/ui";
import { ProductForm } from "../ProductForm";

export const metadata = { title: "Modifier un produit" };

export default async function EditProduct({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ cree?: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const { cree } = await searchParams;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const { data } = await db().from("products").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const product = data as Product;

  return (
    <>
      <Link href="/admin/produits" className="text-sm underline">← Produits</Link>
      <PageTitle
        action={
          <Link href={`/boutique/${product.slug}`} target="_blank" className="btn btn-ghost btn-sm">
            Voir sur le site
          </Link>
        }
      >
        {product.name}
      </PageTitle>
      {cree && <p className="mb-4 rounded-2xl bg-feuille-light p-4 font-medium">Produit créé !</p>}
      <ProductForm product={product} />
      <form action={deleteProduct.bind(null, product.id)} className="mt-8">
        <details>
          <summary className="cursor-pointer text-sm font-medium text-fuchsia">Supprimer ce produit…</summary>
          <p className="mt-2 text-sm">La suppression est définitive. Pour le cacher temporairement, décochez plutôt « Visible sur le site ».</p>
          <button className="btn btn-fuchsia btn-sm mt-3">Supprimer définitivement</button>
        </details>
      </form>
    </>
  );
}
