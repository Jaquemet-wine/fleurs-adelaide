import { requireAdmin } from "@/lib/supabase/auth";
import { getGallery } from "@/lib/data";
import { addGalleryItems, deleteGalleryItem } from "@/app/actions/admin";
import { Card, PageTitle } from "@/components/admin/ui";

export const metadata = { title: "Galerie" };

export default async function GalleryAdmin() {
  await requireAdmin();
  const items = await getGallery();
  return (
    <>
      <PageTitle>Galerie « Réalisations »</PageTitle>
      <Card className="mb-8">
        <form action={addGalleryItems} className="grid gap-4">
          <label className="field">
            Photos <span className="text-sm font-normal text-gris">(jusqu&apos;à 12 à la fois, 5 Mo maximum chacune)</span>
            <input className="input" type="file" name="images" accept="image/*" multiple required />
          </label>
          <label className="field">
            Légende <span className="text-sm font-normal text-gris">(facultatif, ex. « Mariage de Léa & Tom, juin »)</span>
            <input className="input" name="caption" maxLength={200} />
          </label>
          <div>
            <button className="btn btn-roi btn-sm">Ajouter à la galerie</button>
          </div>
        </form>
      </Card>
      {items.length === 0 ? (
        <p>La galerie est vide : en attendant, la page Réalisations affiche les produits de la boutique.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((g) => (
            <li key={g.id} className="overflow-hidden rounded-[20px] border-2 border-encre bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={g.image_url} alt={g.caption} className="aspect-square w-full object-cover" />
              <div className="flex items-center justify-between gap-2 p-2 text-sm">
                <span className="truncate">{g.caption || "Sans légende"}</span>
                <form action={deleteGalleryItem.bind(null, g.id)}>
                  <button className="font-medium text-fuchsia underline">Retirer</button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
