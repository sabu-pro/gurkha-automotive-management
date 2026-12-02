-- Additive initial schema. Inspect the CONFIRMED project before applying.
create extension if not exists pg_trgm;
create schema if not exists private;
revoke all on schema private from public;
create sequence public.job_card_sequence;

create table public.staff_profiles (
 id uuid primary key references auth.users(id) on delete restrict,
 full_name text not null check (length(trim(full_name)) between 1 and 150),
 role text not null default 'staff' check (role in ('admin','staff')),
 active boolean not null default true,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create function private.is_staff() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.staff_profiles where id=auth.uid() and active);
$$;
create function private.is_admin() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.staff_profiles where id=auth.uid() and active and role='admin');
$$;
grant usage on schema private to authenticated;
grant execute on function private.is_staff(), private.is_admin() to authenticated;
create function public.normalise_phone(value text) returns text language sql immutable set search_path='' as $$
 select case when regexp_replace(value,'[^0-9]','','g') like '61%' then '0'||substr(regexp_replace(value,'[^0-9]','','g'),3) else regexp_replace(value,'[^0-9]','','g') end;
$$;
create table public.customers (
 id uuid primary key default gen_random_uuid(), full_name text not null check(length(trim(full_name)) between 1 and 150),
 phone text not null check(length(phone) between 6 and 40), phone_normalised text generated always as (public.normalise_phone(phone)) stored,
 email text check(email is null or (length(email)<=254 and email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$')),
 date_of_birth date check(date_of_birth is null or date_of_birth between date '1900-01-01' and current_date),
 address text check(length(address)<=500), reminder_consent boolean not null default false,
 consent_at timestamptz, archived_at timestamptz,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 check(not reminder_consent or email is not null)
);
create table public.vehicles (
 id uuid primary key default gen_random_uuid(), customer_id uuid not null references public.customers on delete restrict,
 registration text not null check(length(trim(registration)) between 1 and 15),
 registration_normalised text generated always as (upper(regexp_replace(registration,'[^a-zA-Z0-9]','','g'))) stored,
 registration_state text not null default 'VIC' check(registration_state in ('VIC','NSW','QLD','SA','WA','TAS','ACT','NT')),
 make text not null check(length(trim(make)) between 1 and 80), model text not null check(length(trim(model)) between 1 and 80),
 year integer check(year between 1886 and 2100), vin text check(length(vin) between 3 and 40),
 odometer integer not null default 0 check(odometer between 0 and 9999999),
 fuel_level text check(fuel_level in ('Empty','1/4','1/2','3/4','Full')), archived_at timestamptz,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create unique index unique_active_registration on public.vehicles(registration_normalised,registration_state) where archived_at is null;
create unique index unique_active_vin on public.vehicles(upper(regexp_replace(vin,'[^a-zA-Z0-9]','','g'))) where vin is not null and archived_at is null;
create table public.job_cards (
 id uuid primary key default gen_random_uuid(), request_id uuid not null unique,
 job_number text not null unique default ('GA-'||extract(year from now() at time zone 'Australia/Melbourne')::text||'-'||lpad(nextval('public.job_card_sequence')::text,6,'0')),
 customer_id uuid not null references public.customers on delete restrict,
 vehicle_id uuid not null references public.vehicles on delete restrict,
 customer_snapshot jsonb not null, vehicle_snapshot jsonb not null,
 odometer integer not null check(odometer between 0 and 9999999), fuel_level text check(fuel_level in ('Empty','1/4','1/2','3/4','Full')),
 date_in date not null, customer_request text not null check(length(trim(customer_request)) between 1 and 20000),
 technician_notes text not null default '' check(length(technician_notes)<=40000), technician_name text not null default '' check(length(technician_name)<=150),
 status text not null default 'Pending' check(status in ('Pending','In Progress','Completed')),
 completed_date date, next_service_date date,
 created_by uuid not null references public.staff_profiles on delete restrict,
 version integer not null default 1,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 check(status <> 'Completed' or (completed_date is not null and length(trim(technician_name))>0 and length(trim(technician_notes))>0)),
 check(completed_date is null or completed_date>=date_in)
);
create table public.service_reminders (
 id uuid primary key default gen_random_uuid(), job_card_id uuid not null unique references public.job_cards on delete restrict,
 customer_id uuid not null references public.customers on delete restrict, vehicle_id uuid not null references public.vehicles on delete restrict,
 scheduled_date date not null, status text not null default 'Pending' check(status in ('Pending','Processing','Sent','Failed','Cancelled','Superseded')),
 attempts integer not null default 0 check(attempts between 0 and 5), last_attempt_at timestamptz, first_attempt_at timestamptz,
 lease_token uuid, sent_at timestamptz, provider_message_id text, last_error text,
 delivery_payload jsonb, delivery_mode text, retry_safe boolean not null default true,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.audit_logs (
 id uuid primary key default gen_random_uuid(), actor_id uuid references auth.users on delete restrict,
 entity text not null, entity_id uuid not null, action text not null, reason text, changes jsonb,
 created_at timestamptz not null default now()
);
create index customers_name_search on public.customers using gin(full_name gin_trgm_ops);
create index customers_phone_search on public.customers(phone_normalised);
create index customers_email_search on public.customers using gin(lower(email) gin_trgm_ops);
create index vehicles_registration_search on public.vehicles using gin(registration_normalised gin_trgm_ops);
create index vehicles_customer on public.vehicles(customer_id);
create index job_cards_vehicle_date on public.job_cards(vehicle_id,date_in desc);
create index job_cards_customer on public.job_cards(customer_id);
create index reminders_due on public.service_reminders(status,scheduled_date);

create function private.track_change() returns trigger language plpgsql security definer set search_path='' as $$
begin
 new.updated_at := now();
 if tg_table_name='customers' then
   if tg_op='INSERT' then new.consent_at := case when new.reminder_consent then now() end;
   elsif new.reminder_consent is distinct from old.reminder_consent then new.consent_at:=now(); end if;
 end if;
 insert into public.audit_logs(actor_id,entity,entity_id,action,changes)
 values(auth.uid(),tg_table_name,new.id,tg_op,case when tg_op='UPDATE' then jsonb_build_object('before',to_jsonb(old),'after',to_jsonb(new)) else null end);
 return new;
end; $$;
create trigger track_customers before insert or update on public.customers for each row execute function private.track_change();
create trigger track_vehicles before insert or update on public.vehicles for each row execute function private.track_change();
create trigger track_staff before insert or update on public.staff_profiles for each row execute function private.track_change();

create function private.cancel_ineligible() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if tg_table_name='customers' then
   if not new.reminder_consent or new.archived_at is not null or new.email is null or new.email is distinct from old.email then
     update public.service_reminders set status='Cancelled',updated_at=now(),last_error='Customer no longer eligible' where customer_id=new.id and status in ('Pending','Failed','Processing');
   end if;
 else
   if new.archived_at is not null or new.customer_id<>old.customer_id then
     update public.service_reminders set status='Cancelled',updated_at=now(),last_error='Vehicle archived or ownership changed' where vehicle_id=new.id and status in ('Pending','Failed','Processing');
   end if;
 end if;
 return new;
end; $$;
create trigger cancel_customer_reminders after update on public.customers for each row execute function private.cancel_ineligible();
create trigger cancel_vehicle_reminders after update on public.vehicles for each row execute function private.cancel_ineligible();

alter table public.staff_profiles enable row level security;
alter table public.customers enable row level security;
alter table public.vehicles enable row level security;
alter table public.job_cards enable row level security;
alter table public.service_reminders enable row level security;
alter table public.audit_logs enable row level security;
create policy staff_read on public.staff_profiles for select to authenticated using (private.is_staff());
create policy customers_read on public.customers for select to authenticated using (private.is_staff());
create policy customers_insert on public.customers for insert to authenticated with check(private.is_staff());
create policy customers_update on public.customers for update to authenticated using(private.is_staff()) with check(private.is_staff());
create policy vehicles_read on public.vehicles for select to authenticated using(private.is_staff());
create policy vehicles_insert on public.vehicles for insert to authenticated with check(private.is_staff());
create policy vehicles_update on public.vehicles for update to authenticated using(private.is_staff()) with check(private.is_staff());
create policy jobs_read on public.job_cards for select to authenticated using(private.is_staff());
create policy reminders_read on public.service_reminders for select to authenticated using(private.is_staff());
create policy audit_admin on public.audit_logs for select to authenticated using(private.is_admin());
revoke all on public.staff_profiles,public.customers,public.vehicles,public.job_cards,public.service_reminders,public.audit_logs from anon,authenticated;
grant select on public.staff_profiles,public.customers,public.vehicles,public.job_cards,public.service_reminders,public.audit_logs to authenticated;
grant insert(full_name,phone,email,date_of_birth,address,reminder_consent),update(full_name,phone,email,date_of_birth,address,reminder_consent,archived_at) on public.customers to authenticated;
grant insert(customer_id,registration,registration_state,make,model,year,vin,odometer,fuel_level),update(customer_id,registration,registration_state,make,model,year,vin,odometer,fuel_level,archived_at) on public.vehicles to authenticated;

create function public.save_job(p_data jsonb, p_id uuid default null, p_version integer default null, p_reason text default null) returns uuid
language plpgsql security definer set search_path='' as $$
declare c public.customers; v public.vehicles; j public.job_cards; result_id uuid; completion date; new_status text; prior jsonb;
begin
 if not private.is_staff() then raise exception 'Staff access required'; end if;
 new_status:=p_data->>'status'; completion:=nullif(p_data->>'completed_date','')::date;
 if new_status='Completed' and (completion is null or completion>(now() at time zone 'Australia/Melbourne')::date) then raise exception 'Invalid completion date'; end if;
 if p_id is null then
   -- Serialise visits for the vehicle to keep reminders consistent under concurrent completion.
   select * into v from public.vehicles where id=(p_data->>'vehicle_id')::uuid and archived_at is null for update;
   if v.id is null then raise exception 'Active vehicle required'; end if;
   select * into c from public.customers where id=v.customer_id and archived_at is null;
   if c.id is null then raise exception 'Active customer required'; end if;
   select id into result_id from public.job_cards where request_id=(p_data->>'request_id')::uuid;
   if result_id is not null then return result_id; end if;
   insert into public.job_cards(request_id,customer_id,vehicle_id,customer_snapshot,vehicle_snapshot,odometer,fuel_level,date_in,customer_request,technician_notes,technician_name,status,completed_date,next_service_date,created_by)
   values((p_data->>'request_id')::uuid,c.id,v.id,to_jsonb(c)-'date_of_birth',to_jsonb(v),(p_data->>'odometer')::integer,nullif(p_data->>'fuel_level',''),(p_data->>'date_in')::date,p_data->>'customer_request',coalesce(p_data->>'technician_notes',''),coalesce(p_data->>'technician_name',''),new_status,case when new_status='Completed' then completion end,case when new_status='Completed' then (completion+interval '6 months')::date end,auth.uid()) returning id into result_id;
 else
   select vehicle_id into result_id from public.job_cards where id=p_id;
   perform 1 from public.vehicles where id=result_id for update;
   select * into j from public.job_cards where id=p_id for update;
   if j.id is null then raise exception 'Job not found'; end if;
   if j.version is distinct from p_version then raise exception 'This record changed. Reload before saving.'; end if;
   if j.status='Completed' then
     if not private.is_admin() or length(trim(coalesce(p_reason,'')))<10 then raise exception 'Completed corrections require administrator and reason'; end if;
     if new_status<>'Completed' or completion<>j.completed_date then raise exception 'Completion date and status are locked'; end if;
   end if;
   prior:=to_jsonb(j);
   update public.job_cards set odometer=(p_data->>'odometer')::integer,fuel_level=nullif(p_data->>'fuel_level',''),date_in=(p_data->>'date_in')::date,customer_request=p_data->>'customer_request',technician_notes=coalesce(p_data->>'technician_notes',''),technician_name=coalesce(p_data->>'technician_name',''),status=new_status,completed_date=case when new_status='Completed' then completion end,next_service_date=case when new_status='Completed' then (completion+interval '6 months')::date end,version=version+1,updated_at=now() where id=p_id;
   result_id:=p_id;
 end if;
 select * into j from public.job_cards where id=result_id;
 update public.vehicles set odometer=greatest(odometer,j.odometer) where id=j.vehicle_id;
 if j.status='Completed' then
   -- Historical backfills never supersede a more recent completed visit.
   if not exists(select 1 from public.job_cards x where x.vehicle_id=j.vehicle_id and x.status='Completed' and (x.completed_date,x.created_at,x.id)>(j.completed_date,j.created_at,j.id)) then
     update public.service_reminders set status='Superseded',updated_at=now() where vehicle_id=j.vehicle_id and job_card_id<>j.id and status in ('Pending','Failed','Processing');
     insert into public.service_reminders(job_card_id,customer_id,vehicle_id,scheduled_date) values(j.id,j.customer_id,j.vehicle_id,j.next_service_date) on conflict(job_card_id) do nothing;
   end if;
 end if;
 insert into public.audit_logs(actor_id,entity,entity_id,action,reason,changes) values(auth.uid(),'job_cards',j.id,case when p_id is null then 'CREATE' else 'UPDATE' end,p_reason,jsonb_build_object('before',prior,'after',to_jsonb(j)));
 return result_id;
end; $$;

create function public.search_records(p_query text) returns table(customer_id uuid,customer_name text,phone text,email text,vehicle_id uuid,registration text,make text,model text,job_id uuid,job_number text)
language sql stable security invoker set search_path='' as $$
 select distinct c.id,c.full_name,c.phone,c.email,v.id,v.registration,v.make,v.model,j.id,j.job_number
 from public.customers c left join public.vehicles v on v.customer_id=c.id and v.archived_at is null
 left join public.job_cards j on j.vehicle_id=v.id and j.job_number ilike '%'||p_query||'%'
 where length(trim(p_query))>=2 and c.archived_at is null and (
 c.full_name ilike '%'||p_query||'%' or c.email ilike '%'||p_query||'%'
 or (length(public.normalise_phone(p_query))>=3 and c.phone_normalised like '%'||public.normalise_phone(p_query)||'%')
 or c.date_of_birth::text=p_query or v.registration_normalised ilike '%'||upper(regexp_replace(p_query,'[^a-zA-Z0-9]','','g'))||'%'
 or v.vin ilike '%'||p_query||'%' or j.id is not null) limit 30;
$$;

create function public.manage_reminder(p_id uuid,p_action text,p_date date default null) returns void language plpgsql security definer set search_path='' as $$
declare r public.service_reminders;
begin
 if not private.is_staff() then raise exception 'Staff access required'; end if;
 select * into r from public.service_reminders where id=p_id for update;
 if r.id is null or r.status not in ('Pending','Failed') then raise exception 'Reminder cannot be changed in its current state'; end if;
 if p_action='cancel' then update public.service_reminders set status='Cancelled',updated_at=now() where id=p_id;
 elsif p_action='reschedule' and r.status='Pending' and r.attempts=0 and p_date>=(now() at time zone 'Australia/Melbourne')::date then
   update public.service_reminders set scheduled_date=p_date,updated_at=now() where id=p_id;
 elsif p_action='retry' and r.status='Failed' and r.retry_safe and r.attempts<5 and (r.first_attempt_at is null or r.first_attempt_at>now()-interval '23 hours') then
   update public.service_reminders set status='Pending',updated_at=now() where id=p_id;
 else raise exception 'Unsafe retry or invalid reschedule'; end if;
 insert into public.audit_logs(actor_id,entity,entity_id,action) values(auth.uid(),'service_reminders',p_id,p_action);
end; $$;

create function public.set_staff_access(p_id uuid,p_role text,p_active boolean) returns void language plpgsql security definer set search_path='' as $$
begin
 if not private.is_admin() then raise exception 'Administrator required'; end if;
 if p_id=auth.uid() then raise exception 'You cannot alter your own access'; end if;
 update public.staff_profiles set role=p_role,active=p_active where id=p_id;
 if not found then raise exception 'Staff member not found'; end if;
end; $$;

-- Service-only worker primitives. A lease is short; retries use the same frozen payload and idempotency key.
create function public.claim_reminders(p_limit integer default 10) returns setof public.service_reminders language plpgsql security definer set search_path='' as $$
begin
 update public.service_reminders set status='Failed',retry_safe=false,last_error='Delivery uncertain: reconcile provider before any resend',updated_at=now()
 where status in ('Processing','Pending','Failed') and first_attempt_at<now()-interval '23 hours' and sent_at is null;
 update public.service_reminders set status='Pending',updated_at=now() where status in ('Processing','Failed') and retry_safe and last_attempt_at<now()-interval '15 minutes' and first_attempt_at>now()-interval '23 hours' and attempts<5;
 update public.service_reminders set status='Failed',retry_safe=false,last_error='Maximum attempts reached; reconcile provider before any resend',updated_at=now() where status='Processing' and attempts>=5 and last_attempt_at<now()-interval '15 minutes';
 update public.service_reminders r set status='Cancelled',last_error='No longer eligible',updated_at=now()
 where r.status in ('Pending','Failed') and not exists(select 1 from public.customers c join public.vehicles v on v.id=r.vehicle_id join public.job_cards j on j.id=r.job_card_id where c.id=r.customer_id and c.reminder_consent and c.email is not null and c.archived_at is null and v.archived_at is null and v.customer_id=c.id and j.status='Completed');
 update public.service_reminders r set status='Superseded',updated_at=now() where r.status in ('Pending','Failed') and exists(select 1 from public.job_cards newer join public.job_cards old on old.id=r.job_card_id where newer.vehicle_id=r.vehicle_id and newer.status='Completed' and (newer.completed_date,newer.created_at,newer.id)>(old.completed_date,old.created_at,old.id));
 return query with candidates as (
 select id from public.service_reminders where status='Pending' and attempts<5 and scheduled_date<=(now() at time zone 'Australia/Melbourne')::date order by scheduled_date for update skip locked limit least(greatest(p_limit,1),20)
 ) update public.service_reminders r set status='Processing',attempts=r.attempts+1,last_attempt_at=now(),first_attempt_at=coalesce(r.first_attempt_at,now()),lease_token=gen_random_uuid(),updated_at=now() from candidates where r.id=candidates.id returning r.*;
end; $$;
create function public.prepare_delivery(p_id uuid,p_lease uuid,p_payload jsonb,p_mode text) returns jsonb language plpgsql security definer set search_path='' as $$
declare r public.service_reminders;
begin
 select * into r from public.service_reminders where id=p_id and lease_token=p_lease and status='Processing' for update;
 if r.id is null then return null; end if;
 if not exists(select 1 from public.customers c join public.vehicles v on v.id=r.vehicle_id where c.id=r.customer_id and c.reminder_consent and c.archived_at is null and v.archived_at is null and v.customer_id=c.id and c.email is not null) then
 update public.service_reminders set status='Cancelled',updated_at=now() where id=p_id; return null; end if;
 if r.delivery_mode is not null and r.delivery_mode<>p_mode then
 update public.service_reminders set status='Failed',retry_safe=false,last_error='Delivery mode changed; manual reconciliation required' where id=p_id; return null; end if;
 update public.service_reminders set delivery_payload=coalesce(delivery_payload,p_payload),delivery_mode=p_mode where id=p_id returning * into r;
 return r.delivery_payload;
end; $$;
create function public.finish_delivery(p_id uuid,p_lease uuid,p_provider_id text,p_error text default null,p_retry_safe boolean default true) returns void language plpgsql security definer set search_path='' as $$
begin
 update public.service_reminders set status=case when p_provider_id is not null then 'Sent' else 'Failed' end,provider_message_id=p_provider_id,sent_at=case when p_provider_id is not null then now() end,last_error=p_error,retry_safe=p_retry_safe,updated_at=now() where id=p_id and lease_token=p_lease and status='Processing';
end; $$;
create function public.unsubscribe_customer(p_id uuid) returns void language plpgsql security definer set search_path='' as $$
begin update public.customers set reminder_consent=false where id=p_id; end; $$;

-- Durable rate limiting stores only keyed hashes, never raw IP addresses or emails.
create table private.rate_limits (key text primary key,window_start timestamptz not null,hits integer not null);
create function public.check_rate_limit(p_key text,p_max integer,p_seconds integer) returns boolean language plpgsql security definer set search_path='' as $$
declare n integer;
begin
 delete from private.rate_limits where window_start<now()-interval '1 day';
 insert into private.rate_limits values(p_key,now(),1) on conflict(key) do update set hits=case when private.rate_limits.window_start<now()-make_interval(secs=>p_seconds) then 1 else private.rate_limits.hits+1 end,window_start=case when private.rate_limits.window_start<now()-make_interval(secs=>p_seconds) then now() else private.rate_limits.window_start end returning hits into n;
 return n<=p_max;
end; $$;
revoke execute on all functions in schema public from public,anon,authenticated;
grant execute on function public.normalise_phone(text),public.search_records(text),public.save_job(jsonb,uuid,integer,text),public.manage_reminder(uuid,text,date),public.set_staff_access(uuid,text,boolean) to authenticated;
grant execute on function public.claim_reminders(integer),public.prepare_delivery(uuid,uuid,jsonb,text),public.finish_delivery(uuid,uuid,text,text,boolean),public.unsubscribe_customer(uuid),public.check_rate_limit(text,integer,integer) to service_role;
grant all on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;
