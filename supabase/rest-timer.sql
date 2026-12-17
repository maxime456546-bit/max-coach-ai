-- Retire only the rest alert feature. Keep shared extensions and workout records.
select pg_advisory_xact_lock(525272);
select cron.unschedule(jobid) from cron.job where jobname='maxcoach-rest525';
drop function if exists public.rest525_api(jsonb);
drop function if exists rest525.tick();
drop table if exists rest525.jobs;
drop table if exists rest525.keys;
drop schema if exists rest525;
