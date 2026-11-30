-- Sold out: items with sold_out = true stay on the menu, marked "Дууссан", but can't be ordered.
-- Toggled per item on /admin/menu. Run once in Supabase → SQL Editor.
alter table public.menu_items add column if not exists sold_out boolean not null default false;
