-- =====================================================================
-- PetLuxe — Setup do Storage para fotos de pets
-- Rode este arquivo no SQL Editor do Supabase APÓS criar o projeto.
-- Idempotente: pode rodar várias vezes.
-- =====================================================================

-- 1. Cria o bucket público "pet-photos"
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'pet-photos',
  'pet-photos',
  true,
  5242880,                           -- 5 MB
  array['image/jpeg','image/png','image/webp','image/gif']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- 2. Policies para o bucket pet-photos
--    (storage.objects já tem RLS habilitado por padrão no Supabase)

-- Leitura pública (todo mundo pode ver as fotos pelas URLs)
drop policy if exists "pet_photos_public_read" on storage.objects;
create policy "pet_photos_public_read"
  on storage.objects for select
  using (bucket_id = 'pet-photos');

-- Upload por usuários autenticados
drop policy if exists "pet_photos_auth_upload" on storage.objects;
create policy "pet_photos_auth_upload"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'pet-photos');

-- Atualizar arquivo (substituir foto)
drop policy if exists "pet_photos_auth_update" on storage.objects;
create policy "pet_photos_auth_update"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'pet-photos')
  with check (bucket_id = 'pet-photos');

-- Deletar (remover foto antiga)
drop policy if exists "pet_photos_auth_delete" on storage.objects;
create policy "pet_photos_auth_delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'pet-photos');

-- =====================================================================
-- Pronto. Teste o upload — se ainda falhar, abra o console do navegador
-- (F12) que a mensagem completa do Supabase aparecerá no log com prefixo
-- "[upload] erro completo:".
-- =====================================================================
