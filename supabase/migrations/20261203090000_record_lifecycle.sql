-- Record lifecycle operations remain behind active administrator checks.
alter table public.job_cards add column archived_at timestamptz;
alter table public.service_reminders add column archived_at timestamptz;

create function public.record_dependencies(p_table text,p_id uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare result jsonb; target jsonb;
begin
 if not private.is_staff() then raise exception 'Staff access required'; end if;
 if p_table is null or p_table not in ('customers','vehicles','job_cards','service_reminders') then raise exception 'Invalid record type'; end if;
 execute format('select to_jsonb(t) from public.%I t where id=$1',p_table) into target using p_id;
 if target is null then raise exception 'Record not found'; end if;
 select jsonb_build_object('record',p_id,'label',coalesce(target->>'full_name',target->>'registration',target->>'job_number',target->>'scheduled_date'),
 'vehicles',coalesce((select jsonb_agg(jsonb_build_object('id',id,'label',registration) order by id) from public.vehicles where p_table='customers' and customer_id=p_id),'[]'::jsonb),
 'jobs',coalesce((select jsonb_agg(jsonb_build_object('id',id,'label',job_number) order by id) from public.job_cards where (p_table='customers' and customer_id=p_id) or (p_table='vehicles' and vehicle_id=p_id)),'[]'::jsonb),
 'reminders',coalesce((select jsonb_agg(jsonb_build_object('id',id,'label',status||' / '||scheduled_date) order by id) from public.service_reminders where (p_table='customers' and customer_id=p_id) or (p_table='vehicles' and vehicle_id=p_id) or (p_table='job_cards' and job_card_id=p_id)),'[]'::jsonb)) into result;
 return result;
end; $$;

create function public.manage_record(p_table text,p_id uuid,p_action text,p_reason text,p_expected jsonb,p_dummy boolean default false) returns void
language plpgsql security definer set search_path='' as $$
declare prior jsonb; dependencies jsonb;
begin
 if not private.is_admin() then raise exception 'Active administrator required'; end if;
 if p_table is null or p_table not in ('customers','vehicles','job_cards','service_reminders') or p_action is null or p_action not in ('archive','restore','delete') then raise exception 'Invalid record action'; end if;
 if length(trim(coalesce(p_reason,''))) not between 10 and 1000 then raise exception 'Provide a reason of at least 10 characters'; end if;
 -- Short atomic lifecycle transaction: serialize dependent inserts and queue claims.
 lock table public.customers,public.vehicles,public.job_cards,public.service_reminders in share row exclusive mode;
 dependencies:=public.record_dependencies(p_table,p_id);
 if dependencies is distinct from p_expected then raise exception 'Dependencies changed. Review the record again.'; end if;
 execute format('select to_jsonb(t) from public.%I t where id=$1 for update',p_table) into prior using p_id;
 if exists(select 1 from public.service_reminders where status='Processing' and
 ((p_table='customers' and customer_id=p_id) or (p_table='vehicles' and vehicle_id=p_id) or (p_table='job_cards' and job_card_id=p_id) or (p_table='service_reminders' and id=p_id))) then
 raise exception 'Delivery is in progress. Reconcile it before changing this record.'; end if;
 if p_action='delete' then
   if p_dummy is distinct from true then raise exception 'Confirm this is a dummy or accidental record'; end if;
   if p_table='job_cards' and prior->>'status'='Completed' then raise exception 'Completed job cards must be retained; archive instead'; end if;
   if p_table='service_reminders' and ((prior->>'attempts')::int>0 or prior->>'status'='Sent' or prior->>'provider_message_id' is not null) then raise exception 'Attempted delivery history must be retained'; end if;
   if jsonb_array_length(dependencies->'vehicles')+jsonb_array_length(dependencies->'jobs')+jsonb_array_length(dependencies->'reminders')>0 then raise exception 'Remove eligible dependencies individually first, or archive this record'; end if;
   execute format('delete from public.%I where id=$1',p_table) using p_id;
 else
   if p_action='archive' then
     update public.service_reminders set status='Cancelled',updated_at=now(),last_error='Record archived' where status in ('Pending','Failed') and
      ((p_table='customers' and customer_id=p_id) or (p_table='vehicles' and vehicle_id=p_id) or (p_table='job_cards' and job_card_id=p_id) or (p_table='service_reminders' and id=p_id));
   end if;
   execute format('update public.%I set archived_at=$2,updated_at=now() where id=$1',p_table) using p_id,case when p_action='archive' then now() else null::timestamptz end;
 end if;
 insert into public.audit_logs(actor_id,entity,entity_id,action,reason,changes) values(auth.uid(),p_table,p_id,upper(p_action),p_reason,jsonb_build_object('before',prior,'dependencies',dependencies,'dummy_attestation',p_dummy));
end; $$;
revoke all on function public.record_dependencies(text,uuid),public.manage_record(text,uuid,text,text,jsonb,boolean) from public,anon;
grant execute on function public.record_dependencies(text,uuid),public.manage_record(text,uuid,text,text,jsonb,boolean) to authenticated;
-- Require the audited operation for archive/restore, including direct API calls.
revoke update(archived_at) on public.customers,public.vehicles from authenticated;

-- Archived jobs cannot be edited or silently schedule new mail.
create function private.guard_archived_job() returns trigger language plpgsql set search_path='' as $$
begin
 if old.archived_at is not null and (to_jsonb(new)-'archived_at'-'updated_at') is distinct from (to_jsonb(old)-'archived_at'-'updated_at') then raise exception 'Restore this job before editing'; end if;
 return new;
end; $$;
create trigger guard_archived_job before update on public.job_cards for each row execute function private.guard_archived_job();

create or replace function public.search_records(p_query text) returns table(customer_id uuid,customer_name text,phone text,email text,vehicle_id uuid,registration text,make text,model text,job_id uuid,job_number text)
language sql stable security invoker set search_path='' as $$
 select distinct c.id,c.full_name,c.phone,c.email,v.id,v.registration,v.make,v.model,j.id,j.job_number
 from public.customers c left join public.vehicles v on v.customer_id=c.id and v.archived_at is null
 left join public.job_cards j on j.vehicle_id=v.id and j.archived_at is null and j.job_number ilike '%'||p_query||'%'
 where length(trim(p_query))>=2 and c.archived_at is null and (
 c.full_name ilike '%'||p_query||'%' or c.email ilike '%'||p_query||'%'
 or (length(public.normalise_phone(p_query))>=3 and c.phone_normalised like '%'||public.normalise_phone(p_query)||'%')
 or c.date_of_birth::text=p_query or v.registration_normalised ilike '%'||upper(regexp_replace(p_query,'[^a-zA-Z0-9]','','g'))||'%'
 or v.vin ilike '%'||p_query||'%' or j.id is not null) limit 30;
$$;

-- Scheduler telemetry contains no customer data; only the server worker may write it.
create table public.reminder_scheduler_state (
 id text primary key check(id='reminders'),
 last_started_at timestamptz not null,
 last_finished_at timestamptz,
 outcome text not null check(outcome in ('Running','Disabled','Succeeded','Failed')),
 claimed integer not null default 0,
 sent integer not null default 0,
 failed integer not null default 0
);
alter table public.reminder_scheduler_state enable row level security;
create policy scheduler_staff_read on public.reminder_scheduler_state for select to authenticated using(private.is_staff());
revoke all on public.reminder_scheduler_state from anon,authenticated;
grant select on public.reminder_scheduler_state to authenticated;
grant all on public.reminder_scheduler_state to service_role;
-- Generated customer columns require this immutable helper for service-side maintenance.
grant execute on function public.normalise_phone(text) to service_role;
