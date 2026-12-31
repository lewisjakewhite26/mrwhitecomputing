-- Theme park saves. A park is known by two words from fixed lists (stored as their places in the list) and a number.
-- Nothing here says who made it. park_ok turns away any text that isn't a word the game itself uses.
create table public.park_saves (
  a smallint not null check (a between 0 and 15),
  b smallint not null check (b between 0 and 11),
  num smallint not null check (num between 100 and 999),
  rev integer not null default 1,
  data jsonb not null,
  olds jsonb not null default '[]'::jsonb,
  old_at timestamptz,
  made_on date not null default current_date,
  saved_at timestamptz not null default now(),
  primary key (a, b, num)
);
alter table public.park_saves enable row level security;
comment on table public.park_saves is 'Theme park game saves. No names, classes or devices. No public policies: used only through the park_ functions.';

create table public.park_teacher_code (only_one boolean primary key default true check (only_one), hash text not null);
alter table public.park_teacher_code enable row level security;
comment on table public.park_teacher_code is 'Scrambled teacher code for the parks page. No public policies.';

create function public.park_ok(p jsonb) returns boolean language sql immutable set search_path = '' as $$
  select jsonb_typeof(p) = 'object' and octet_length(p::text) <= 60000
    and not jsonb_path_exists(p, '$.** ? (@.type() == "string" && !(@ like_regex "^(lights|flags|open|guests|pay|go|wait|repeat|on|speed|stop|twirl|swap|off|turn|pour|cook|cheese|hand|climb|drop|left|right|loop|brakes|join|set|change|helter|cups|wheel|coaster|van|tree|flowers|lamp|flag|picnic|balloons|fountain|tent|dragon|hotair|fire|rainbow|drink|burger|double|meal|love|like|fine|meadow|snow|desert|space)$"))')
    and not jsonb_path_exists(p, '$.** ? (@.type() == "object").keyvalue().key ? (!(@ like_regex "^(v|n|theme|have|cash|took|came|rep|nid|got|paths|things|gates|count|sky|id|k|c|r|f|code|codes|good|price|cap|secs|mood|fun|in|out|start|ok|drink|burger|cheese|double|meal)$"))');
$$;

create function public.park_new(p_a integer, p_b integer, p_data jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_num smallint; v_try integer := 0;
begin
  if not public.park_ok(p_data) then return jsonb_build_object('refused', true); end if;
  delete from public.park_saves where saved_at < now() - interval '120 days';
  if (select count(*) from public.park_saves where made_on = current_date) >= 1500 then return jsonb_build_object('full', true); end if;
  loop
    v_try := v_try + 1; v_num := 100 + floor(random() * 900);
    begin
      insert into public.park_saves (a, b, num, data) values (p_a, p_b, v_num, p_data);
      return jsonb_build_object('num', v_num, 'rev', 1);
    exception when unique_violation then if v_try > 40 then return jsonb_build_object('full', true); end if;
    end;
  end loop;
end $$;

-- rev stops an iPad with an older copy from saving over a newer one. The last three versions, at least ten minutes apart, are kept to go back to
create function public.park_save(p_a integer, p_b integer, p_num integer, p_rev integer, p_data jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare q public.park_saves;
begin
  if not public.park_ok(p_data) then return jsonb_build_object('refused', true); end if;
  select * into q from public.park_saves where a = p_a and b = p_b and num = p_num for update;
  if not found then return jsonb_build_object('gone', true); end if;
  if q.rev <> p_rev then return jsonb_build_object('clash', true, 'rev', q.rev); end if;
  update public.park_saves set data = p_data, rev = q.rev + 1, saved_at = now(),
    olds = case when q.old_at is null or q.old_at < now() - interval '10 minutes' then (select coalesce(jsonb_agg(e order by i), '[]'::jsonb) from jsonb_array_elements(jsonb_build_array(jsonb_build_object('at', q.saved_at, 'data', q.data)) || q.olds) with ordinality t(e, i) where i <= 3) else q.olds end,
    old_at = case when q.old_at is null or q.old_at < now() - interval '10 minutes' then now() else q.old_at end
  where a = p_a and b = p_b and num = p_num;
  return jsonb_build_object('rev', q.rev + 1);
end $$;

create function public.park_load(p_a integer, p_b integer, p_num integer) returns jsonb language plpgsql security definer set search_path = '' as $$
declare q public.park_saves;
begin
  select * into q from public.park_saves where a = p_a and b = p_b and num = p_num;
  if not found then perform pg_catalog.pg_sleep(0.6); return jsonb_build_object('none', true); end if;
  return jsonb_build_object('rev', q.rev, 'data', q.data);
end $$;

-- the teacher picks a code the first time. After that it can only be used, not changed from the page
create function public.park_teacher_set(p_code text) returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if p_code is null then return jsonb_build_object('needed', not exists (select 1 from public.park_teacher_code)); end if;
  if length(p_code) < 6 or length(p_code) > 60 then return jsonb_build_object('short', true); end if;
  insert into public.park_teacher_code (hash) values (extensions.crypt(p_code, extensions.gen_salt('bf', 9))) on conflict do nothing;
  if not found then return jsonb_build_object('taken', true); end if;
  return jsonb_build_object('ok', true);
end $$;

create function public.park_teacher(p_code text, p_do text, p_a integer default null, p_b integer default null, p_num integer default null, p_which integer default null) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_hash text; q public.park_saves; n integer;
begin
  select hash into v_hash from public.park_teacher_code;
  if v_hash is null or p_code is null or extensions.crypt(p_code, v_hash) <> v_hash then perform pg_catalog.pg_sleep(1.5); return jsonb_build_object('wrong', true); end if;
  if p_do = 'list' then return jsonb_build_object('parks', (select coalesce(jsonb_agg(jsonb_build_object('a', a, 'b', b, 'num', num, 'at', saved_at, 'cash', data->'cash', 'things', jsonb_array_length(coalesce(data->'things', '[]'::jsonb)), 'olds', (select coalesce(jsonb_agg(jsonb_build_object('at', o->'at', 'cash', o->'data'->'cash', 'things', jsonb_array_length(coalesce(o->'data'->'things', '[]'::jsonb))) order by i), '[]'::jsonb) from jsonb_array_elements(olds) with ordinality t(o, i))) order by saved_at desc), '[]'::jsonb) from public.park_saves)); end if;
  if p_do = 'clear' then delete from public.park_saves where true; get diagnostics n = row_count; return jsonb_build_object('deleted', n); end if;
  select * into q from public.park_saves where a = p_a and b = p_b and num = p_num for update;
  if not found then return jsonb_build_object('gone', true); end if;
  if p_do = 'delete' then delete from public.park_saves where a = p_a and b = p_b and num = p_num; return jsonb_build_object('deleted', 1); end if;
  if p_do = 'undo' and q.olds->p_which is not null then
    update public.park_saves set data = q.olds->p_which->'data', rev = q.rev + 1, saved_at = now(), old_at = now(),
      olds = jsonb_build_array(jsonb_build_object('at', q.saved_at, 'data', q.data)) || (select coalesce(jsonb_agg(e order by i), '[]'::jsonb) from jsonb_array_elements(q.olds) with ordinality t(e, i) where i - 1 <> p_which)
    where a = p_a and b = p_b and num = p_num;
    return jsonb_build_object('ok', true);
  end if;
  return jsonb_build_object('nothing', true);
end $$;

revoke all on public.park_saves, public.park_teacher_code from anon, authenticated;
revoke execute on function public.park_ok(jsonb), public.park_new(integer, integer, jsonb), public.park_save(integer, integer, integer, integer, jsonb), public.park_load(integer, integer, integer), public.park_teacher_set(text), public.park_teacher(text, text, integer, integer, integer, integer) from public, anon, authenticated;
grant execute on function public.park_new(integer, integer, jsonb), public.park_save(integer, integer, integer, integer, jsonb), public.park_load(integer, integer, integer), public.park_teacher_set(text), public.park_teacher(text, text, integer, integer, integer, integer) to anon;
