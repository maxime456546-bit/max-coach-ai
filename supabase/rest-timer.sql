-- Max Coach AI · envoi uniquement pendant un repos programmé
begin;
create extension if not exists pg_cron;
create extension if not exists pg_net;
create schema if not exists rest525;
revoke all on schema rest525 from public, anon, authenticated;
create table if not exists rest525.keys (
 singleton boolean primary key default true check(singleton), pair jsonb not null
);
create table if not exists rest525.jobs (
 account uuid not null, device uuid not null, version bigint not null,
 ticket uuid not null default gen_random_uuid() unique, due timestamptz,
 subscription jsonb, sent_at timestamptz, touched timestamptz default now(),
 primary key(account,device)
);
revoke all on all tables in schema rest525 from public,anon,authenticated;

create or replace function rest525.tick() returns void
language plpgsql set search_path='' as $$
declare j record;
begin
 perform pg_advisory_xact_lock(525272);
 update rest525.jobs set due=null,subscription=null where due<now()-interval '25 seconds';
 for j in update rest525.jobs set sent_at=now()
    where due<=now() and (sent_at is null or sent_at<now()-interval '9 seconds')
    returning ticket
 loop
   perform net.http_post(
     url:='https://arhxgshjqdgbhzfzxnlp.supabase.co/functions/v1/rest-timer',
     body:=jsonb_build_object('ticket',j.ticket),timeout_milliseconds:=8000);
 end loop;
 if not exists(select from rest525.jobs where due is not null) then
   perform cron.unschedule('maxcoach-rest525');
 end if;
end $$;
revoke all on function rest525.tick() from public,anon,authenticated;

create or replace function public.rest525_api(p jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare j rest525.jobs; t timestamptz;
begin
 if p->>'op'='key' then
   insert into rest525.keys(pair) values(p->'keys') on conflict do nothing;
   return (select pair->'publicKey' from rest525.keys);
 elsif p->>'op'='claim' then
   select * into j from rest525.jobs
    where ticket=(p->>'ticket')::uuid and due between now()-interval '25 seconds' and now()
    for update;
   if not found then return null; end if;
   update rest525.jobs set due=null,subscription=null where ticket=j.ticket;
   return jsonb_build_object('keys',(select pair from rest525.keys),'subscription',j.subscription);
 end if;
 if p->>'op' not in ('arm','cancel') then raise exception 'invalid operation'; end if;
 perform pg_advisory_xact_lock(525272);
 delete from rest525.jobs where touched<now()-interval '1 day';
 if p->>'op'='arm' then
   t:=now()+make_interval(secs=>least(120,(p->>'seconds')::double precision));
 end if;
 insert into rest525.jobs as old(account,device,version,due,subscription)
 values((p->>'uid')::uuid,(p->>'device')::uuid,(p->>'version')::bigint,t,p->'subscription')
 on conflict(account,device) do update set version=excluded.version,due=excluded.due,
 subscription=excluded.subscription,ticket=excluded.ticket,sent_at=null,touched=now()
 where old.version<excluded.version;
 if not found then return 'false'::jsonb; end if;
 if t is not null and not exists(select from cron.job where jobname='maxcoach-rest525') then
   perform cron.schedule('maxcoach-rest525','2 seconds','select rest525.tick()');
 end if;
 return 'true'::jsonb;
end $$;
revoke all on function public.rest525_api(jsonb) from public,anon,authenticated;
grant execute on function public.rest525_api(jsonb) to service_role;
commit;
