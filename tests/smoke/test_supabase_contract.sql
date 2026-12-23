-- Smoke check de contrato do banco BUCHO XEI! (executar após migrations + seed)
select table_name
from information_schema.tables
where table_schema = 'public'
order by table_name;

select slug, name, city, state, country, currency, delivery_fee
from public.establishments
where slug = 'bucho-xei-catole';

select count(*) as total_zonas from public.delivery_zones;
select count(*) as total_itens from public.food_items;
select count(*) as total_cupons from public.coupons;
