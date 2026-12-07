-- Hubtel online payments (Mobile Money / card).
-- 1) allow the new payment method  2) let the server record a verified payment.

alter table public.orders drop constraint if exists orders_payment_method_check;
alter table public.orders add constraint orders_payment_method_check
  check (payment_method in ('cod', 'momo', 'bank', 'hubtel'));

create or replace function public.create_order(
  p_email text, p_full_name text, p_phone text, p_address jsonb,
  p_payment_method text, p_notes text, p_items jsonb
) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_order_id uuid;
  v_number text;
  v_subtotal numeric(12,2) := 0;
  v_fee numeric(12,2);
  v_item record;
  v_product public.products;
begin
  if coalesce(trim(p_email), '') = '' or coalesce(trim(p_full_name), '') = '' or coalesce(trim(p_phone), '') = '' then
    raise exception 'Contact details are required';
  end if;
  if p_payment_method not in ('cod','momo','bank','hubtel') then
    raise exception 'Unsupported payment method';
  end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Your bag is empty';
  end if;

  -- First pass: validate and total
  for v_item in select (e ->> 'product_id')::uuid as product_id, (e ->> 'quantity')::int as quantity
                from jsonb_array_elements(p_items) e loop
    if v_item.quantity is null or v_item.quantity < 1 or v_item.quantity > 10000 then
      raise exception 'Invalid quantity';
    end if;
    select * into v_product from public.products where id = v_item.product_id and active for update;
    if not found then raise exception 'A product in your bag is no longer available'; end if;
    if v_product.stock < v_item.quantity then
      raise exception 'Only % left of %', v_product.stock, v_product.name;
    end if;
    v_subtotal := v_subtotal + v_product.price * v_item.quantity;
  end loop;

  v_fee := public.delivery_fee(v_subtotal);

  insert into public.orders (user_id, email, full_name, phone, shipping_address, payment_method, subtotal, shipping_fee, total, notes)
  values (auth.uid(), lower(trim(p_email)), trim(p_full_name), trim(p_phone), p_address, p_payment_method,
          v_subtotal, v_fee, v_subtotal + v_fee, nullif(trim(coalesce(p_notes, '')), ''))
  returning id, order_number into v_order_id, v_number;

  -- Second pass: snapshot lines + decrement stock
  for v_item in select (e ->> 'product_id')::uuid as product_id, (e ->> 'quantity')::int as quantity
                from jsonb_array_elements(p_items) e loop
    select * into v_product from public.products where id = v_item.product_id;
    insert into public.order_items (order_id, product_id, name, sku, pattern_key, color_hex, accent_hex, unit, unit_price, quantity)
    values (v_order_id, v_product.id, v_product.name, v_product.sku, v_product.pattern_key, v_product.color_hex,
            v_product.accent_hex, v_product.unit, v_product.price, v_item.quantity);
    update public.products set stock = stock - v_item.quantity where id = v_product.id;
  end loop;

  insert into public.order_events (order_id, status, message)
  values (v_order_id, 'pending', 'Order received. We will confirm it shortly.');

  return jsonb_build_object('order_number', v_number, 'total', v_subtotal + v_fee);
end $$;

-- Marks an order paid. Callable ONLY with the server's service-role key (never from the browser):
-- anyone able to call it could mark orders paid. Idempotent, and refuses if the amount differs from the order total.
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
  if abs(v_order.total - p_amount) > 0.009 then return 'amount_mismatch'; end if;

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
