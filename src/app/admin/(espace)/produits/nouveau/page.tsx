import Link from "next/link";
import { requireAdmin } from "@/lib/supabase/auth";
import { PageTitle } from "@/components/admin/ui";
import { ProductForm } from "../ProductForm";

export const metadata = { title: "Nouveau produit" };

export default async function NewProduct() {
  await requireAdmin();
  return (
    <>
      <Link href="/admin/produits" className="text-sm underline">← Produits</Link>
      <PageTitle>Nouveau produit</PageTitle>
      <ProductForm product={null} />
    </>
  );
}
