-- Run after supabase/member-memberships.sql.
-- This migration stores Paystack test-mode membership payments. It never activates a membership.

alter table public.member_payments
  alter column recorded_by drop not null,
  add column if not exists payment_reference text,
  add column if not exists payment_status text not null default 'paid';

alter table public.member_payments
  drop constraint if exists member_payments_payment_method_check,
  drop constraint if exists member_payments_payment_status_check;

alter table public.member_payments
  add constraint member_payments_payment_method_check
    check (payment_method in ('Cash', 'Bank transfer', 'Paystack')),
  add constraint member_payments_payment_status_check
    check (payment_status in ('pending', 'paid', 'failed'));

create unique index if not exists member_payments_payment_reference_uidx
  on public.member_payments (payment_reference)
  where payment_reference is not null;

create or replace function public.create_paystack_membership_payment(
  p_member_id uuid,
  p_plan_name text,
  p_amount_ngn integer,
  p_reference text
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if p_plan_name is null or char_length(trim(p_plan_name)) not between 1 and 80
    or p_amount_ngn is null or p_amount_ngn not between 1 and 21474836
    or p_reference is null or char_length(p_reference) not between 1 and 100 then
    raise exception 'Invalid Paystack membership payment details.';
  end if;

  if not exists (
    select 1 from public.member_memberships where member_id = p_member_id
  ) then
    raise exception 'Membership record not found.';
  end if;

  insert into public.member_payments (
    member_id, plan_name, amount_ngn, payment_method, payment_status,
    payment_reference, recorded_by
  ) values (
    p_member_id, trim(p_plan_name), p_amount_ngn, 'Paystack', 'pending',
    p_reference, null
  );
end;
$$;

create or replace function public.confirm_paystack_membership_payment(
  p_reference text,
  p_amount_kobo bigint,
  p_currency text
)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  payment_row public.member_payments%rowtype;
begin
  select *
    into payment_row
    from public.member_payments
    where payment_reference = p_reference
      and payment_method = 'Paystack'
    for update;

  if not found then
    raise exception 'Paystack membership payment not found.';
  end if;
  if p_currency <> 'NGN' or p_amount_kobo <> payment_row.amount_ngn::bigint * 100 then
    raise exception 'Paystack transaction amount or currency does not match.';
  end if;
  if payment_row.payment_status = 'paid' then
    return true;
  end if;
  if payment_row.payment_status <> 'pending' then
    raise exception 'Paystack membership payment is not pending.';
  end if;

  update public.member_payments
    set payment_status = 'paid', received_at = now()
    where id = payment_row.id;
  return true;
end;
$$;

create or replace function public.fail_paystack_membership_payment(p_reference text)
returns void
language sql
security definer
set search_path = public, pg_temp
as $$
  update public.member_payments
    set payment_status = 'failed'
    where payment_reference = p_reference
      and payment_method = 'Paystack'
      and payment_status = 'pending';
$$;

revoke all on function public.create_paystack_membership_payment(uuid, text, integer, text) from public, anon, authenticated;
revoke all on function public.confirm_paystack_membership_payment(text, bigint, text) from public, anon, authenticated;
revoke all on function public.fail_paystack_membership_payment(text) from public, anon, authenticated;
grant execute on function public.create_paystack_membership_payment(uuid, text, integer, text) to service_role;
grant execute on function public.confirm_paystack_membership_payment(text, bigint, text) to service_role;
grant execute on function public.fail_paystack_membership_payment(text) to service_role;
