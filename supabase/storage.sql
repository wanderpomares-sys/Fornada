-- Fornada: fotos e assinaturas no Storage (bucket privado pao-fotos)
-- caminho: <empresa_id>/<cliente_id ou geral>/<arquivo>
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('pao-fotos','pao-fotos',false,2097152,array['image/jpeg','image/png'])
on conflict (id) do nothing;

create or replace function public.pao_foto_ok(nome text, escrever boolean) returns boolean
language plpgsql stable security definer set search_path=public as $$
declare p text[] := string_to_array(nome,'/'); e uuid; pap text;
begin
  if array_length(p,1) is distinct from 3 or p[1] !~ '^[0-9a-f-]{36}$' then return false; end if;
  e := p[1]::uuid; pap := public.pao_papel(e);
  if pap is null or pap='pendente' then return false; end if;
  if pap<>'cliente' then return true; end if;
  return p[2]=public.pao_cli(e) or (not escrever and p[2]='geral');
end $$;
revoke all on function public.pao_foto_ok(text,boolean) from public, anon;
grant execute on function public.pao_foto_ok(text,boolean) to authenticated;

create policy pao_fotos_ler on storage.objects for select to authenticated
  using (bucket_id='pao-fotos' and public.pao_foto_ok(name,false));
create policy pao_fotos_enviar on storage.objects for insert to authenticated
  with check (bucket_id='pao-fotos' and public.pao_foto_ok(name,true));
create policy pao_fotos_apagar on storage.objects for delete to authenticated
  using (bucket_id='pao-fotos' and public.pao_foto_ok(name,true) and public.pao_papel((string_to_array(name,'/'))[1]::uuid)<>'cliente');
