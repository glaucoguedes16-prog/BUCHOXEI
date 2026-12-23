-- =============================================================================
-- BUCHO XEI! — Seed Inicial
-- Localização padrão: Catolé do Rocha - Paraíba - Brasil
-- Todos os campos são 100% personalizáveis por estabelecimento via Painel Admin.
-- =============================================================================

insert into public.establishments (
  id, slug, name, tagline, description,
  city, state, state_full, country, neighborhood, address_line, postal_code,
  phone, whatsapp, email, currency,
  delivery_fee, free_delivery_threshold, min_order_amount,
  estimated_delivery_min, estimated_delivery_max, service_area_radius_km,
  service_neighborhoods, opening_hours, is_open,
  accepts_pix, accepts_card, accepts_cash,
  pix_key, pix_key_type, pix_merchant_name, pix_merchant_city,
  primary_color, is_active
) values (
  '11111111-1111-4111-8111-111111111111',
  'bucho-xei-catole',
  'BUCHO XEI!',
  'Sabor de verdade entregue quentinho na sua porta',
  'Hambúrgueres artesanais, pizzas no forno, pratos regionais, porções e sobremesas com entrega rápida em Catolé do Rocha - PB e região configurável.',
  'Catolé do Rocha',
  'PB',
  'Paraíba',
  'Brasil',
  'Centro',
  'Praça Prefeito José Sérgio Maia, 120',
  '58884-000',
  '(83) 99999-0000',
  '5583999990000',
  'contato@buchoxei.com.br',
  'BRL',
  6.00,
  80.00,
  15.00,
  25,
  45,
  12.00,
  '["Centro","Batalhão","Tancredo Neves","Corrente","Luzia Maia","Cajazeirinha","São Francisco","Tabajaras","Sítio Riachão"]'::jsonb,
  '{"seg_qui":"11:00 - 22:30","sex_dom":"11:00 - 23:30"}'::jsonb,
  true,
  true,
  true,
  true,
  'contato@buchoxei.com.br',
  'email',
  'BUCHO XEI',
  'CATOLE DO ROCHA',
  '#EA580C',
  true
) on conflict (slug) do nothing;

-- Zonas de entrega padrão (Catolé do Rocha - PB)
insert into public.delivery_zones (establishment_id, neighborhood, city, state, delivery_fee, estimated_minutes) values
  ('11111111-1111-4111-8111-111111111111', 'Centro', 'Catolé do Rocha', 'PB', 5.00, 25),
  ('11111111-1111-4111-8111-111111111111', 'Batalhão', 'Catolé do Rocha', 'PB', 6.00, 30),
  ('11111111-1111-4111-8111-111111111111', 'Tancredo Neves', 'Catolé do Rocha', 'PB', 6.00, 30),
  ('11111111-1111-4111-8111-111111111111', 'Corrente', 'Catolé do Rocha', 'PB', 7.00, 35),
  ('11111111-1111-4111-8111-111111111111', 'Luzia Maia', 'Catolé do Rocha', 'PB', 7.00, 35),
  ('11111111-1111-4111-8111-111111111111', 'Cajazeirinha', 'Catolé do Rocha', 'PB', 8.00, 40),
  ('11111111-1111-4111-8111-111111111111', 'São Francisco', 'Catolé do Rocha', 'PB', 7.00, 35),
  ('11111111-1111-4111-8111-111111111111', 'Tabajaras', 'Catolé do Rocha', 'PB', 8.00, 40),
  ('11111111-1111-4111-8111-111111111111', 'Sítio Riachão', 'Catolé do Rocha', 'PB', 10.00, 45)
on conflict (establishment_id, neighborhood, city) do nothing;

-- Categorias
insert into public.food_categories (establishment_id, slug, name, sort_order) values
  ('11111111-1111-4111-8111-111111111111', 'hamburgueres', 'Hambúrgueres', 1),
  ('11111111-1111-4111-8111-111111111111', 'pizzas', 'Pizzas', 2),
  ('11111111-1111-4111-8111-111111111111', 'pratos-regionais', 'Pratos Regionais', 3),
  ('11111111-1111-4111-8111-111111111111', 'porcoes-wraps', 'Wraps & Porções', 4),
  ('11111111-1111-4111-8111-111111111111', 'saladas', 'Saladas', 5),
  ('11111111-1111-4111-8111-111111111111', 'bolos-sobremesas', 'Bolos & Doces', 6),
  ('11111111-1111-4111-8111-111111111111', 'sorvetes-acai', 'Sorvetes & Açaí', 7)
on conflict (establishment_id, slug) do nothing;

-- Cardápio inicial (usa imagens locais/neutras em /menu-images/)
insert into public.food_items (
  establishment_id, name, description, category, price, promo_price, image_url,
  is_veg, is_featured, is_available, prep_time_minutes, rating, sort_order
) values
  ('11111111-1111-4111-8111-111111111111', 'X-Bucho Artesanal Duplo', 'Pão brioche selado na manteiga, dois blends 160g, queijo cheddar derretido, alface crocante, tomate e maionese da casa.', 'Hambúrgueres', 32.90, 28.90, '/menu-images/prato-artesanal-01.png', false, true, true, 20, 4.9, 1),
  ('11111111-1111-4111-8111-111111111111', 'Clássico do Sertão Burger', 'Blend bovino 180g, queijo coalho grelhado, cebola caramelizada e molho especial.', 'Hambúrgueres', 29.90, null, '/menu-images/burger.png', false, true, true, 18, 4.8, 2),
  ('11111111-1111-4111-8111-111111111111', 'Pizza Artesanal da Casa (G)', 'Massa de fermentação lenta, molho de tomate pelado, mussarela especial, calabresa ou frango e orégano fresco.', 'Pizzas', 54.90, 49.90, '/menu-images/pizza.png', false, true, true, 30, 4.9, 3),
  ('11111111-1111-4111-8111-111111111111', 'Prato Regional Completo', 'Carne de sol acebolada, arroz da casa, feijão tropeiro e salada fresca preparada na hora.', 'Pratos Regionais', 38.00, null, '/menu-images/prato-artesanal-02.png', false, true, true, 25, 4.9, 4),
  ('11111111-1111-4111-8111-111111111111', 'Arroz Temperado com Frango', 'Arroz aromático refogado com ervas, frango dourado em cubos e especiarias suaves.', 'Pratos Regionais', 31.90, null, '/menu-images/biryani.png', false, false, true, 25, 4.7, 5),
  ('11111111-1111-4111-8111-111111111111', 'Wrap Crocante de Frango', 'Tortilha tostada com frango temperado, folhas verdes, cenoura, tomate e molho de ervas.', 'Wraps & Porções', 24.90, null, '/menu-images/rolls.png', false, false, true, 15, 4.7, 6),
  ('11111111-1111-4111-8111-111111111111', 'Salada Verde Especial', 'Mix de folhas frescas, tomate-cereja, pepino, cenoura, castanhas e molho cítrico leve.', 'Saladas', 22.90, null, '/menu-images/salad.png', true, false, true, 12, 4.8, 7),
  ('11111111-1111-4111-8111-111111111111', 'Bolo Gelado de Chocolate', 'Fatia generosa de bolo fofinho com ganache cremosa de chocolate meio amargo.', 'Bolos & Doces', 18.50, null, '/menu-images/cakes.jpg', true, false, true, 10, 4.9, 8),
  ('11111111-1111-4111-8111-111111111111', 'Taça Gelada Cremosa', 'Duas bolas artesanais cremosas com calda especial e farofa crocante.', 'Sorvetes & Açaí', 16.90, null, '/menu-images/icecream.jpg', true, true, true, 10, 4.8, 9);

-- Cupons iniciais
insert into public.coupons (establishment_id, code, description, discount_type, discount_value, min_order_amount, max_discount_amount) values
  ('11111111-1111-4111-8111-111111111111', 'BEMVINDO15', '15% OFF na primeira compra acima de R$ 35,00', 'percent', 15.00, 35.00, 20.00),
  ('11111111-1111-4111-8111-111111111111', 'BUCHO10', 'R$ 10,00 de desconto em pedidos acima de R$ 50,00', 'fixed', 10.00, 50.00, 10.00),
  ('11111111-1111-4111-8111-111111111111', 'FRETEGRATIS', 'Entrega grátis em pedidos acima de R$ 40,00', 'free_delivery', 0.00, 40.00, null)
on conflict (establishment_id, code) do nothing;
