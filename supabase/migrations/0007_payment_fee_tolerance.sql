-- Hubtel reports the amount the customer actually paid, which includes its processing fee
-- (e.g. GH₵1.01 for a GH₵1.00 order). Accept the order total up to total + 5% + GH₵0.10; never less than the total.
create or replace function public.record_payment(p_order_number text, p_amount numeric, p_reference text)
returns text
language plpgsql security definer set search_path = public as $$
declare
  v_order public.orders;
begin
  select * into v_order from public.orders where upper(order_number) = upper(trim(p_order_number)) for update;
  if not found then return 'not_found'; end if;
  if v_order.payment_status = 'paid' then return 'already_paid'; end if;
  if v_order.status = 'cancelled' then return 'cancelled'; end if;
  if p_amount < v_order.total - 0.009 or p_amount > round(v_order.total * 1.05 + 0.10, 2) then return 'amount_mismatch'; end if;

  update public.orders
     set payment_status = 'paid',
         status = case when status = 'pending' then 'confirmed' else status end
   where id = v_order.id;

  insert into public.order_events (order_id, status, message)
  values (v_order.id, case when v_order.status = 'pending' then 'confirmed' else v_order.status end,
          'Payment received online' || coalesce(' (ref ' || nullif(trim(p_reference), '') || ')', '') || '.');
  return 'paid';
end $$;

revoke all on function public.record_payment(text, numeric, text) from public, anon, authenticated;
grant execute on function public.record_payment(text, numeric, text) to service_role;
