import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { DEFAULT_ESTABLISHMENT } from '../utils/formatters';

const DEMO_FOODS_KEY = 'buchoxei_admin_demo_foods';
const DEMO_ORDERS_KEY = 'buchoxei_admin_demo_orders';
const DEMO_COUPONS_KEY = 'buchoxei_admin_demo_coupons';
const DEMO_SUPPORT_KEY = 'buchoxei_admin_demo_support';
const DEMO_EST_KEY = 'buchoxei_demo_establishment';
const DEMO_ZONES_KEY = 'buchoxei_admin_demo_zones';

const readJson = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const SEED_FOODS = [
  { id: 'f1', name: 'X-Bucho Artesanal Duplo', category: 'Hambúrgueres', price: 32.9, promo_price: 28.9, is_available: true, is_veg: false, image_url: '', description: 'Dois blends 160g, cheddar e molho da casa.' },
  { id: 'f2', name: 'Pizza Artesanal da Casa (G)', category: 'Pizzas', price: 54.9, promo_price: 49.9, is_available: true, is_veg: false, image_url: '', description: 'Fermentação lenta, mussarela e orégano.' },
  { id: 'f3', name: 'Prato Regional Completo', category: 'Pratos Regionais', price: 38.0, promo_price: null, is_available: true, is_veg: false, image_url: '', description: 'Carne de sol, arroz, feijão tropeiro e salada.' },
];

const SEED_ORDERS = [
  { id: 'o1', order_code: 'BX-DEMO01', customer_name: 'Cliente Exemplo', phone: '(83) 99999-1111', delivery_address: 'Rua Central, 50', neighborhood: 'Centro', city: 'Catolé do Rocha', state: 'PB', payment_method: 'pix', status: 'Pedido Recebido', amount: 61.8, items: [{ name: 'X-Bucho Artesanal Duplo', quantity: 2 }], created_at: new Date().toISOString() },
];

const SEED_COUPONS = [
  { id: 'c1', code: 'BEMVINDO15', description: '15% OFF na primeira compra', discount_type: 'percent', discount_value: 15, min_order_amount: 35, max_discount_amount: 20, is_active: true },
  { id: 'c2', code: 'BUCHO10', description: 'R$ 10 OFF acima de R$ 50', discount_type: 'fixed', discount_value: 10, min_order_amount: 50, max_discount_amount: 10, is_active: true },
];

const SEED_ZONES = [
  { id: 'z1', neighborhood: 'Centro', city: 'Catolé do Rocha', state: 'PB', delivery_fee: 5.0, estimated_minutes: 25, is_active: true },
  { id: 'z2', neighborhood: 'Batalhão', city: 'Catolé do Rocha', state: 'PB', delivery_fee: 6.0, estimated_minutes: 30, is_active: true },
  { id: 'z3', neighborhood: 'Tancredo Neves', city: 'Catolé do Rocha', state: 'PB', delivery_fee: 6.0, estimated_minutes: 30, is_active: true },
];

// Establishment
export const getEstablishment = async () => {
  if (!isSupabaseConfigured) {
    return { ...DEFAULT_ESTABLISHMENT, ...readJson(DEMO_EST_KEY, {}) };
  }
  const slug = import.meta.env.VITE_DEFAULT_ESTABLISHMENT_SLUG || 'bucho-xei-catole';
  const { data } = await supabase.from('establishments').select('*').eq('slug', slug).maybeSingle();
  if (data) return data;
  const { data: first } = await supabase.from('establishments').select('*').limit(1).maybeSingle();
  return first || DEFAULT_ESTABLISHMENT;
};

export const saveEstablishment = async (est) => {
  if (!isSupabaseConfigured) {
    localStorage.setItem(DEMO_EST_KEY, JSON.stringify(est));
    return est;
  }
  const { id, created_at, updated_at, ...fields } = est;
  const { data, error } = await supabase.from('establishments').update(fields).eq('id', id).select().single();
  if (error) throw error;
  return data;
};

// Delivery Zones
export const listZones = async (establishmentId) => {
  if (!isSupabaseConfigured) return readJson(DEMO_ZONES_KEY, SEED_ZONES);
  const { data, error } = await supabase.from('delivery_zones').select('*').eq('establishment_id', establishmentId).order('neighborhood');
  if (error) throw error;
  return data || [];
};

export const addZone = async (zone) => {
  if (!isSupabaseConfigured) {
    const next = [...readJson(DEMO_ZONES_KEY, SEED_ZONES), { ...zone, id: `z-${Date.now()}` }];
    localStorage.setItem(DEMO_ZONES_KEY, JSON.stringify(next));
    return next[next.length - 1];
  }
  const { data, error } = await supabase.from('delivery_zones').insert([zone]).select().single();
  if (error) throw error;
  return data;
};

export const deleteZone = async (id) => {
  if (!isSupabaseConfigured) {
    localStorage.setItem(DEMO_ZONES_KEY, JSON.stringify(readJson(DEMO_ZONES_KEY, SEED_ZONES).filter((z) => z.id !== id)));
    return;
  }
  const { error } = await supabase.from('delivery_zones').delete().eq('id', id);
  if (error) throw error;
};

// Orders
export const listOrders = async () => {
  if (!isSupabaseConfigured) return readJson(DEMO_ORDERS_KEY, SEED_ORDERS);
  const { data, error } = await supabase.from('orders').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
};

export const updateOrderStatus = async (orderId, status) => {
  if (!isSupabaseConfigured) {
    const next = readJson(DEMO_ORDERS_KEY, SEED_ORDERS).map((o) => (o.id === orderId ? { ...o, status } : o));
    localStorage.setItem(DEMO_ORDERS_KEY, JSON.stringify(next));
    return next.find((o) => o.id === orderId);
  }
  const { data, error } = await supabase.from('orders').update({ status }).eq('id', orderId).select().single();
  if (error) throw error;
  return data;
};

// Foods
export const listFoods = async () => {
  if (!isSupabaseConfigured) return readJson(DEMO_FOODS_KEY, SEED_FOODS);
  const { data, error } = await supabase.from('food_items').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
};

export const uploadFoodImage = async (file) => {
  if (!file) return '';
  if (!isSupabaseConfigured) return URL.createObjectURL(file);
  const ext = file.name.split('.').pop() || 'png';
  const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from('food-images').upload(fileName, file, { upsert: false });
  if (error) throw error;
  const { data } = supabase.storage.from('food-images').getPublicUrl(fileName);
  return data.publicUrl;
};

export const createFood = async (payload) => {
  if (!isSupabaseConfigured) {
    const item = { ...payload, id: `f-${Date.now()}` };
    localStorage.setItem(DEMO_FOODS_KEY, JSON.stringify([item, ...readJson(DEMO_FOODS_KEY, SEED_FOODS)]));
    return item;
  }
  const { data, error } = await supabase.from('food_items').insert([payload]).select().single();
  if (error) throw error;
  return data;
};

export const updateFood = async (id, patch) => {
  if (!isSupabaseConfigured) {
    const next = readJson(DEMO_FOODS_KEY, SEED_FOODS).map((f) => (f.id === id ? { ...f, ...patch } : f));
    localStorage.setItem(DEMO_FOODS_KEY, JSON.stringify(next));
    return next.find((f) => f.id === id);
  }
  const { data, error } = await supabase.from('food_items').update(patch).eq('id', id).select().single();
  if (error) throw error;
  return data;
};

export const removeFood = async (id) => {
  if (!isSupabaseConfigured) {
    localStorage.setItem(DEMO_FOODS_KEY, JSON.stringify(readJson(DEMO_FOODS_KEY, SEED_FOODS).filter((f) => f.id !== id)));
    return;
  }
  const { error } = await supabase.from('food_items').delete().eq('id', id);
  if (error) throw error;
};

// Coupons
export const listCoupons = async () => {
  if (!isSupabaseConfigured) return readJson(DEMO_COUPONS_KEY, SEED_COUPONS);
  const { data, error } = await supabase.from('coupons').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
};

export const createCoupon = async (payload) => {
  if (!isSupabaseConfigured) {
    const c = { ...payload, id: `c-${Date.now()}` };
    localStorage.setItem(DEMO_COUPONS_KEY, JSON.stringify([c, ...readJson(DEMO_COUPONS_KEY, SEED_COUPONS)]));
    return c;
  }
  const { data, error } = await supabase.from('coupons').insert([payload]).select().single();
  if (error) throw error;
  return data;
};

export const toggleCoupon = async (id, is_active) => {
  if (!isSupabaseConfigured) {
    const next = readJson(DEMO_COUPONS_KEY, SEED_COUPONS).map((c) => (c.id === id ? { ...c, is_active } : c));
    localStorage.setItem(DEMO_COUPONS_KEY, JSON.stringify(next));
    return;
  }
  const { error } = await supabase.from('coupons').update({ is_active }).eq('id', id);
  if (error) throw error;
};

export const removeCoupon = async (id) => {
  if (!isSupabaseConfigured) {
    localStorage.setItem(DEMO_COUPONS_KEY, JSON.stringify(readJson(DEMO_COUPONS_KEY, SEED_COUPONS).filter((c) => c.id !== id)));
    return;
  }
  const { error } = await supabase.from('coupons').delete().eq('id', id);
  if (error) throw error;
};

// Support
export const listSupportMessages = async () => {
  if (!isSupabaseConfigured) return readJson(DEMO_SUPPORT_KEY, []);
  const { data, error } = await supabase.from('support_messages').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
};

export const replySupportMessage = async (id, reply) => {
  if (!isSupabaseConfigured) {
    const next = readJson(DEMO_SUPPORT_KEY, []).map((m) => (m.id === id ? { ...m, reply, status: 'Respondido' } : m));
    localStorage.setItem(DEMO_SUPPORT_KEY, JSON.stringify(next));
    return;
  }
  const { error } = await supabase.from('support_messages').update({ reply, status: 'Respondido' }).eq('id', id);
  if (error) throw error;
};
