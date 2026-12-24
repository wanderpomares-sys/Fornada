-- Fornada (gestão de fábrica de pão congelado): SOMENTE objetos novos com prefixo pao_.
-- Nenhuma tabela que já existe no projeto é alterada. Projeto Supabase: Smart Finance Family.
-- Multi-empresa: cada fábrica é uma "empresa"; RLS por empresa e, para o portal, por cliente.

create table public.pao_empresas(
  id uuid primary key default gen_random_uuid(),
  nome text not null default 'Minha Fábrica',
  codigo text not null unique default upper(substr(replace(gen_random_uuid()::text,'-',''),1,6)),
  dono uuid not null default auth.uid() references auth.users(id) on delete cascade,
  criado timestamptz not null default now()
);
create table public.pao_membros(
  empresa_id uuid not null references public.pao_empresas(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  papel text not null check (papel in ('dono','gerente','comercial','vendedor','logistica','motorista','producao','tecnico','financeiro','cliente','pendente')),
  cliente_id text,
  nome text not null default '',
  email text not null default '',
  criado timestamptz not null default now(),
  primary key (empresa_id,user_id)
);
create index pao_membros_user_idx on public.pao_membros(user_id);
create table public.pao_convites(
  empresa_id uuid not null references public.pao_empresas(id) on delete cascade,
  email text not null check (email = lower(email)),
  papel text not null check (papel in ('gerente','comercial','vendedor','logistica','motorista','producao','tecnico','financeiro','cliente')),
  cliente_id text,
  criado_por uuid not null default auth.uid() references auth.users(id) on delete cascade,
  criado timestamptz not null default now(),
  primary key (empresa_id,email)
);
create index pao_convites_email_idx on public.pao_convites(email);
create table public.pao_registros(
  empresa_id uuid not null references public.pao_empresas(id) on delete cascade,
  tipo text not null check (tipo in ('cfg','cliente','produto','regiao','pedido','lote','temp','camara','veiculo','viagem','abast','equip','chamado','receita','treino','insumo','ficha','custo')),
  id text not null,
  cliente_id text,
  dados jsonb not null default '{}'::jsonb,
  apagado boolean not null default false,
  atualizado timestamptz not null default now(),
  atualizado_por uuid default auth.uid(),
  primary key (empresa_id,tipo,id)
);
create index pao_registros_emp_idx on public.pao_registros(empresa_id,atualizado);
create index pao_registros_cli_idx on public.pao_registros(empresa_id,cliente_id);

create function public.pao_papel(e uuid) returns text language sql stable security definer set search_path=public as $$
  select papel from public.pao_membros where empresa_id=e and user_id=auth.uid() and papel<>'pendente'
$$;
create function public.pao_cli(e uuid) returns text language sql stable security definer set search_path=public as $$
  select cliente_id from public.pao_membros where empresa_id=e and user_id=auth.uid() and papel='cliente'
$$;
-- Quem pode ler cada tipo
create function public.pao_le(e uuid, t text, cid text) returns boolean language sql stable security definer set search_path=public as $$
  select case
    when public.pao_papel(e) is null then false
    when public.pao_papel(e)='cliente' then t in ('cfg','produto','receita','regiao')
      or (cid is not null and cid=public.pao_cli(e) and t in ('cliente','pedido','chamado','equip','treino'))
    when t in ('insumo','ficha','custo') then public.pao_papel(e) in ('dono','gerente','financeiro','producao')
    else true end
$$;
-- Quem pode gravar cada tipo
create function public.pao_pode(e uuid, t text, cid text) returns boolean language sql stable security definer set search_path=public as $$
  select case public.pao_papel(e)
    when 'dono' then true when 'gerente' then true
    when 'comercial' then t in ('cliente','pedido','produto')
    when 'vendedor' then t in ('cliente','pedido')
    when 'logistica' then t in ('regiao','pedido','viagem','abast','veiculo','lote')
    when 'motorista' then t in ('pedido','viagem','abast')
    when 'producao' then t in ('lote','temp','camara','insumo','ficha')
    when 'tecnico' then t in ('equip','chamado','treino','receita')
    when 'financeiro' then t in ('pedido','cliente','insumo','ficha','custo')
    when 'cliente' then t in ('pedido','chamado') and cid is not null and cid=public.pao_cli(e)
    else false end
$$;

create function public.pao_empresa_dono() returns trigger language plpgsql security definer set search_path=public as $$
begin
  insert into public.pao_membros(empresa_id,user_id,papel,nome,email)
  select new.id,new.dono,'dono',coalesce(u.raw_user_meta_data->>'full_name',u.raw_user_meta_data->>'name',''),coalesce(u.email,'')
  from auth.users u where u.id=new.dono;
  return new;
end $$;
create trigger pao_empresa_dono_trg after insert on public.pao_empresas for each row execute function public.pao_empresa_dono();

create function public.pao_entrar_codigo(cod text) returns uuid language plpgsql security definer set search_path=public as $$
declare a uuid;
begin
  if auth.uid() is null then raise exception 'login necessário'; end if;
  select id into a from public.pao_empresas where codigo=upper(trim(cod));
  if a is null then return null; end if;
  insert into public.pao_membros(empresa_id,user_id,papel,nome,email)
  select a,u.id,'pendente',coalesce(u.raw_user_meta_data->>'full_name',u.raw_user_meta_data->>'name',''),coalesce(u.email,'')
  from auth.users u where u.id=auth.uid()
  on conflict (empresa_id,user_id) do nothing;
  return a;
end $$;

create function public.pao_aceitar_convites() returns integer language plpgsql security definer set search_path=public as $$
declare n integer:=0; em text;
begin
  if auth.uid() is null then return 0; end if;
  select lower(email) into em from auth.users where id=auth.uid();
  if em is null or em='' then return 0; end if;
  insert into public.pao_membros(empresa_id,user_id,papel,cliente_id,nome,email)
  select c.empresa_id,u.id,c.papel,c.cliente_id,coalesce(u.raw_user_meta_data->>'full_name',u.raw_user_meta_data->>'name',''),em
  from public.pao_convites c join auth.users u on u.id=auth.uid() where c.email=em
  on conflict (empresa_id,user_id) do update set papel=excluded.papel, cliente_id=excluded.cliente_id where public.pao_membros.papel='pendente';
  get diagnostics n=row_count;
  delete from public.pao_convites where email=em;
  return n;
end $$;

-- Excluir conta no Fornada: apaga as empresas em que é dono e tira a pessoa das outras.
-- O login (auth.users) é compartilhado com outros apps do mesmo projeto e não é apagado aqui.
create function public.pao_apagar_minha_conta() returns void language plpgsql security definer set search_path=public as $$
begin
  if auth.uid() is null then raise exception 'login necessário'; end if;
  delete from public.pao_empresas where dono=auth.uid();
  delete from public.pao_membros where user_id=auth.uid();
  delete from public.pao_convites where criado_por=auth.uid();
end $$;

alter table public.pao_empresas enable row level security;
alter table public.pao_membros enable row level security;
alter table public.pao_convites enable row level security;
alter table public.pao_registros enable row level security;

create policy pao_empresas_sel on public.pao_empresas for select to authenticated
  using (dono=auth.uid() or exists(select 1 from public.pao_membros m where m.empresa_id=pao_empresas.id and m.user_id=auth.uid()));
create policy pao_empresas_ins on public.pao_empresas for insert to authenticated with check (dono=auth.uid());
create policy pao_empresas_upd on public.pao_empresas for update to authenticated
  using (public.pao_papel(id) in ('dono','gerente')) with check (public.pao_papel(id) in ('dono','gerente'));
create policy pao_empresas_del on public.pao_empresas for delete to authenticated using (dono=auth.uid());

create policy pao_membros_sel on public.pao_membros for select to authenticated
  using (user_id=auth.uid() or coalesce(public.pao_papel(empresa_id),'cliente')<>'cliente');
create policy pao_membros_upd on public.pao_membros for update to authenticated
  using (public.pao_papel(empresa_id) in ('dono','gerente') and papel<>'dono')
  with check (public.pao_papel(empresa_id) in ('dono','gerente') and papel<>'dono');
create policy pao_membros_del on public.pao_membros for delete to authenticated
  using (papel<>'dono' and (user_id=auth.uid() or public.pao_papel(empresa_id) in ('dono','gerente')));

create policy pao_convites_all on public.pao_convites for all to authenticated
  using (public.pao_papel(empresa_id) in ('dono','gerente'))
  with check (public.pao_papel(empresa_id) in ('dono','gerente'));

create policy pao_registros_sel on public.pao_registros for select to authenticated
  using (public.pao_le(empresa_id,tipo,cliente_id));
create policy pao_registros_ins on public.pao_registros for insert to authenticated
  with check (public.pao_pode(empresa_id,tipo,cliente_id)
    and (public.pao_papel(empresa_id)<>'cliente' or tipo='chamado' or dados->>'st'='novo'));
create policy pao_registros_upd on public.pao_registros for update to authenticated
  using (public.pao_pode(empresa_id,tipo,cliente_id)
    and (public.pao_papel(empresa_id)<>'cliente' or tipo='chamado' or dados->>'st'='novo'))
  with check (public.pao_pode(empresa_id,tipo,cliente_id)
    and (public.pao_papel(empresa_id)<>'cliente' or tipo='chamado' or dados->>'st' in ('novo','cancelado')));

revoke all on function public.pao_entrar_codigo(text) from public, anon;
revoke all on function public.pao_aceitar_convites() from public, anon;
revoke all on function public.pao_apagar_minha_conta() from public, anon;
grant execute on function public.pao_entrar_codigo(text) to authenticated;
grant execute on function public.pao_aceitar_convites() to authenticated;
grant execute on function public.pao_apagar_minha_conta() to authenticated;
grant select,insert,update,delete on public.pao_empresas,public.pao_membros,public.pao_convites,public.pao_registros to authenticated;

alter publication supabase_realtime add table public.pao_registros, public.pao_membros;
