-- 1) Run AFTER running the updated setup.sql.
-- 2) Marks the two test orders as paid (the amounts are what Hubtel reported).
select public.record_payment('AGY-100249', 1.01, 'f931dfdcc6224283a0d66551aba8205f');
-- Only run this line if AGY-100248 was also really paid on Hubtel (check its amount in your Hubtel dashboard):
-- select public.record_payment('AGY-100248', 1.01, 'manual');
