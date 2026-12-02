begin;

-- The migration links the profile to a Supabase Auth account and stores the authorized role type. RLS protects the table at the database level.
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check (char_length(btrim(full_name)) between 1 and 200),
  role text not null check (role in ('visitor', 'organizer')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

revoke all on table public.profiles from public, anon, authenticated;
grant select on table public.profiles to authenticated;

create policy "Users can read their own profile"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references public.profiles(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 200),
  created_at timestamptz not null default now()
);

alter table public.organizations enable row level security;

revoke all on table public.organizations from public, anon, authenticated;
grant select on table public.organizations to authenticated;

create policy "Owners can read their own organization"
  on public.organizations for select
  to authenticated
  using ((select auth.uid()) = owner_id);

create function public.create_profile_and_organization()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  account_role text;
  account_name text;
  organization_name text;
begin
  if jsonb_typeof(new.raw_user_meta_data -> 'role') is distinct from 'string'
    or jsonb_typeof(new.raw_user_meta_data -> 'full_name') is distinct from 'string'
  then
    raise exception 'A role and full name are required' using errcode = '22023';
  end if;

  account_role := new.raw_user_meta_data ->> 'role';
  account_name := btrim(new.raw_user_meta_data ->> 'full_name');

  if account_role not in ('visitor', 'organizer')
    or char_length(account_name) not between 1 and 200
  then
    raise exception 'Invalid role or full name' using errcode = '22023';
  end if;

  if account_role = 'organizer' then
    if jsonb_typeof(new.raw_user_meta_data -> 'organization_name') is distinct from 'string' then
      raise exception 'An organization name is required' using errcode = '22023';
    end if;

    organization_name := btrim(new.raw_user_meta_data ->> 'organization_name');
    if char_length(organization_name) not between 1 and 200 then
      raise exception 'Invalid organization name' using errcode = '22023';
    end if;
  end if;

  insert into public.profiles (id, full_name, role)
  values (new.id, account_name, account_role);

  if account_role = 'organizer' then
    insert into public.organizations (owner_id, name)
    values (new.id, organization_name);
  end if;

  return new;
end;
$$;

revoke all on function public.create_profile_and_organization() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.create_profile_and_organization();

commit;
