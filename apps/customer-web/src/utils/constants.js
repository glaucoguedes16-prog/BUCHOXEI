export const APP_NAME = import.meta.env.VITE_APP_NAME || 'BUCHO XEI!';
export const DEFAULT_ESTABLISHMENT_SLUG = import.meta.env.VITE_DEFAULT_ESTABLISHMENT_SLUG || 'bucho-xei-catole';

export const DEFAULT_ESTABLISHMENT = {
  id: '11111111-1111-4111-8111-111111111111',
  slug: DEFAULT_ESTABLISHMENT_SLUG,
  name: APP_NAME,
  tagline: 'Sabor de verdade entregue quentinho na sua porta',
  description: 'Hambúrgueres artesanais, pizzas no forno, pratos regionais, porções e sobremesas com entrega rápida.',
  city: import.meta.env.VITE_DEFAULT_CITY || 'Catolé do Rocha',
  state: import.meta.env.VITE_DEFAULT_STATE || 'PB',
  state_full: 'Paraíba',
  country: import.meta.env.VITE_DEFAULT_COUNTRY || 'Brasil',
  neighborhood: 'Centro',
  address_line: 'Praça Prefeito José Sérgio Maia, 120',
  postal_code: '58884-000',
  phone: '(83) 99999-0000',
  whatsapp: '5583999990000',
  email: 'contato@buchoxei.com.br',
  currency: 'BRL',
  delivery_fee: 6.0,
  free_delivery_threshold: 80.0,
  min_order_amount: 15.0,
  estimated_delivery_min: 25,
  estimated_delivery_max: 45,
  service_area_radius_km: 12,
  service_neighborhoods: [
    'Centro',
    'Batalhão',
    'Tancredo Neves',
    'Corrente',
    'Luzia Maia',
    'Cajazeirinha',
    'São Francisco',
    'Tabajaras',
    'Sítio Riachão',
  ],
  opening_hours: {
    seg_qui: '11:00 - 22:30',
    sex_dom: '11:00 - 23:30',
  },
  is_open: true,
  accepts_pix: true,
  accepts_card: true,
  accepts_cash: true,
  pix_key: 'contato@buchoxei.com.br',
  pix_key_type: 'email',
  pix_merchant_name: 'BUCHO XEI',
  pix_merchant_city: 'CATOLE DO ROCHA',
  primary_color: '#EA580C',
};

export const DEMO_COUPONS = [
  {
    code: 'BEMVINDO15',
    description: '15% OFF na primeira compra acima de R$ 35,00',
    discount_type: 'percent',
    discount_value: 15,
    min_order_amount: 35,
    max_discount_amount: 20,
    is_active: true,
  },
  {
    code: 'BUCHO10',
    description: 'R$ 10,00 OFF em pedidos acima de R$ 50,00',
    discount_type: 'fixed',
    discount_value: 10,
    min_order_amount: 50,
    max_discount_amount: 10,
    is_active: true,
  },
  {
    code: 'FRETEGRATIS',
    description: 'Frete grátis em pedidos acima de R$ 40,00',
    discount_type: 'free_delivery',
    discount_value: 0,
    min_order_amount: 40,
    max_discount_amount: null,
    is_active: true,
  },
];

export const ORDER_STATUS_STEPS = [
  'Pedido Recebido',
  'Confirmado',
  'Em Preparo',
  'Saiu para Entrega',
  'Entregue',
];

export const PAYMENT_METHOD_LABELS = {
  pix: 'Pix (Copia e Cola / QR)',
  card: 'Cartão (na entrega / online)',
  cash: 'Dinheiro na entrega',
  mercadopago: 'Mercado Pago',
  stripe: 'Cartão Online (Stripe)',
};
