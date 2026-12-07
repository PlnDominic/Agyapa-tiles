-- Lets a signed-in customer attach a guest order to their account.
-- Requires the order number AND the email used at checkout (same proof as order tracking), so nobody can claim a stranger's order.
create or replace function public.claim_order(p_number text, p_email text)
returns boolean
language plpgsql security definer set search_path = public as $$
declare
  v_id uuid;
begin
  if auth.uid() is null then return false; end if;
  update public.orders
     set user_id = auth.uid()
   where upper(order_number) = upper(trim(p_number))
     and lower(email) = lower(trim(p_email))
     and user_id is null
  returning id into v_id;
  return v_id is not null;
end $$;

revoke all on function public.claim_order(text, text) from public, anon;
grant execute on function public.claim_order(text, text) to authenticated;
