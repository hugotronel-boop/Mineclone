-- Capability-based rooms. No public table access. A separate device key owns each save.
create schema mc;
revoke all on schema mc from public, anon, authenticated;
create table mc.worlds (
 id uuid primary key default gen_random_uuid(), ticket bytea unique not null,
 seed int not null, mode text not null, rev bigint not null default 0,
 created timestamptz not null default now(), touched timestamptz not null default now(),
 clock_s double precision not null default 0
);
create table mc.members (
 world uuid references mc.worlds on delete cascade, device bytea, sid uuid not null,
 nickname text not null, seen timestamptz, pose jsonb, inventory jsonb,
 primary key(world,device)
);
create table mc.cells (
 world uuid references mc.worlds on delete cascade, x int, y int, z int,
 rev bigint not null, cell jsonb not null, primary key(world,x,y,z)
);
create index cells_delta on mc.cells(world,rev);
alter table mc.worlds enable row level security;
alter table mc.members enable row level security;
alter table mc.cells enable row level security;
revoke all on all tables in schema mc from public,anon,authenticated;

create function mc.sync(p jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare
 w mc.worlds; m mc.members; item jsonb; delta jsonb; roster jsonb;
 ticket_hash bytea:=sha256(convert_to(p->>'code','UTF8'));
 who bytea:=sha256(convert_to(p->>'key','UTF8'));
 session_id uuid:=(p->>'sid')::uuid;
 op text:=p->>'op'; tick timestamptz:=clock_timestamp();
 cursor_rev bigint:=coalesce((p->>'after')::bigint,0);
begin
 if coalesce(p->>'code','') !~ '^[A-F0-9]{20}$' or coalesce(p->>'key','') !~ '^[a-f0-9]{64}$'
    or session_id is null or coalesce(op,'') not in ('new','join','sync','leave')
    or octet_length(p::text)>90000 then raise exception 'INVALID'; end if;
 if op='new' then
   perform pg_advisory_xact_lock(7535932);
   if (select count(*) from mc.worlds where created>now()-interval '1 minute')>=15
     or (select count(*) from mc.worlds)>=3000 then raise exception 'LIMIT'; end if;
   insert into mc.worlds(ticket,seed,mode) values(ticket_hash,greatest(1,(p->>'seed')::int),
     case when p->>'mode'='creative' then 'creative' else 'survival' end);
 end if;
 select * into w from mc.worlds where ticket=ticket_hash for update;
 if not found then raise exception 'UNKNOWN_ROOM'; end if;
 select * into m from mc.members where world=w.id and device=who;
 if op in ('new','join') then
   if length(btrim(coalesce(p->>'name',''))) not between 1 and 18 then raise exception 'NAME'; end if;
   if (select count(*) from mc.members where world=w.id and device<>who and seen>tick-interval '30 seconds')>=8 then raise exception 'FULL_ROOM'; end if;
   if m.device is null and (select count(*) from mc.members where world=w.id)>=128 then raise exception 'LIMIT'; end if;
   insert into mc.members(world,device,sid,nickname,seen) values(w.id,who,session_id,btrim(p->>'name'),tick)
    on conflict(world,device) do update set sid=excluded.sid,nickname=excluded.nickname,seen=tick,pose=null;
 else
   if m.sid is distinct from session_id or m.seen is null then raise exception 'SESSION_ENDED'; end if;
   if m.seen<=tick-interval '30 seconds' and (select count(*) from mc.members where world=w.id and seen>tick-interval '30 seconds')>=8 then raise exception 'FULL_ROOM'; end if;
   if length((p->'pose')::text)>180 or length((p->'save')::text)>48000 or jsonb_array_length(p->'cells')>128 then raise exception 'LIMIT'; end if;
   update mc.members set seen=case when op='leave' then null else tick end,
     pose=p->'pose',inventory=coalesce(p->'save',inventory) where world=w.id and device=who;
   for item in select value from jsonb_array_elements(p->'cells') loop
     if jsonb_typeof(item)<>'array' or length(item::text)>240 or jsonb_array_length(item)<>9
       or not (coalesce(item->>0,'') ~ '^-?[0-9]{1,5}$' and coalesce(item->>2,'') ~ '^-?[0-9]{1,5}$'
       and (item->>1)::int between 0 and 255 and (item->>3)::int between 0 and 255)
       or item->>1 is null or item->>3 is null then raise exception 'CELL'; end if;
     w.rev:=w.rev+1;
     insert into mc.cells values(w.id,(item->>0)::int,(item->>1)::int,(item->>2)::int,w.rev,item)
       on conflict(world,x,y,z) do update set rev=excluded.rev,cell=excluded.cell;
   end loop;
 end if;
 w.clock_s:=w.clock_s+least(30,greatest(0,extract(epoch from tick-w.touched)));
 update mc.worlds set rev=w.rev,touched=greatest(tick,touched),clock_s=w.clock_s where id=w.id;
 select jsonb_agg(jsonb_build_array(sid,nickname,pose)) into roster from mc.members where world=w.id and seen>tick-interval '30 seconds';
 select jsonb_agg(cell order by rev),coalesce(max(rev),w.rev) into delta,cursor_rev
 from (select rev,cell from mc.cells where world=w.id and rev>cursor_rev order by rev limit 384) page;
 return jsonb_build_object('room',w.id,'mode',w.mode,'seed',w.seed,'time',w.clock_s,'players',roster,
   'cells',delta,'after',cursor_rev,'more',cursor_rev<w.rev,'save',case when op='join' then m.inventory end);
end $$;
revoke all on function mc.sync(jsonb) from public;
grant usage on schema mc to anon,authenticated;
grant execute on function mc.sync(jsonb) to anon,authenticated;
create function public.mineclone_sync(p jsonb) returns jsonb language sql security invoker set search_path=''
 as $$ select mc.sync(p) $$;
revoke all on function public.mineclone_sync(jsonb) from public;
grant execute on function public.mineclone_sync(jsonb) to anon,authenticated;
