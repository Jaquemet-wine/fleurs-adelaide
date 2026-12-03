-- Bandeau d'annonce « du moment », modifiable depuis l'espace Elisabeth
alter table settings add column if not exists announcement text not null default '';
alter table settings add column if not exists announcement_link text not null default '';
