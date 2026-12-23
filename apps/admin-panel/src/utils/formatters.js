export const CATEGORIES = [
  'Hambúrgueres',
  'Pizzas',
  'Pratos Regionais',
  'Wraps & Porções',
  'Saladas',
  'Bolos & Doces',
  'Sorvetes & Açaí',
  'Bebidas',
];

export const ORDER_STATUSES = [
  'Pedido Recebido',
  'Confirmado',
  'Em Preparo',
  'Saiu para Entrega',
  'Entregue',
  'Cancelado',
];

export const DEFAULT_ESTABLISHMENT = {
  id: '11111111-1111-4111-8111-111111111111',
  slug: import.meta.env.VITE_DEFAULT_ESTABLISHMENT_SLUG || 'bucho-xei-catole',
  name: 'BUCHO XEI!',
  tagline: 'Sabor de verdade entregue quentinho na sua porta',
  description: 'Hambúrgueres artesanais, pizzas no forno, pratos regionais e sobremesas.',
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
  delivery_fee: 6.0,
  free_delivery_threshold: 80.0,
  min_order_amount: 15.0,
  estimated_delivery_min: 25,
  estimated_delivery_max: 45,
  service_area_radius_km: 12.0,
  service_neighborhoods: ['Centro', 'Batalhão', 'Tancredo Neves', 'Corrente', 'Luzia Maia', 'Cajazeirinha', 'São Francisco', 'Tabajaras', 'Sítio Riachão'],
  opening_hours: { seg_qui: '11:00 - 22:30', sex_dom: '11:00 - 23:30' },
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

export const formatBRL = (value) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(value || 0));

export const buildWhatsAppOrderLink = (phone, customerName, orderCode, status) => {
  const digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return null;
  const full = digits.startsWith('55') ? digits : `55${digits}`;
  const msg = `Olá ${customerName || 'cliente'}! Atualização do seu pedido ${orderCode || ''} no BUCHO XEI!: *${status}*.`;
  return `https://wa.me/${full}?text=${encodeURIComponent(msg)}`;
};

export const exportOrdersCsv = (orders) => {
  const headers = ['Codigo', 'Cliente', 'Telefone', 'Bairro', 'Cidade', 'UF', 'Pagamento', 'Status', 'Total_BRL', 'Criado_em'];
  const rows = orders.map((o) => [
    o.order_code || o.id,
    `"${String(o.customer_name || '').replace(/"/g, '""')}"`,
    o.phone || '',
    `"${String(o.neighborhood || '').replace(/"/g, '""')}"`,
    `"${String(o.city || '').replace(/"/g, '""')}"`,
    o.state || '',
    o.payment_method || '',
    o.status || '',
    Number(o.amount || 0).toFixed(2),
    o.created_at || '',
  ].join(';'));
  const csv = [headers.join(';'), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `bucho-xei-pedidos-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
};

export const isAdminAllowed = (email) => {
  const allowRaw = import.meta.env.VITE_ADMIN_EMAILS || '';
  if (!allowRaw.trim()) return true;
  const allowList = allowRaw.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
  return allowList.includes(String(email || '').trim().toLowerCase());
};
