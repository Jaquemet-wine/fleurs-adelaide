-- Bucket public pour les photos produits, la galerie et les visuels générés.
-- (À exécuter sur Supabase : le schéma "storage" n'existe que là.)
insert into storage.buckets (id, name, public)
values ('images', 'images', true)
on conflict (id) do nothing;
