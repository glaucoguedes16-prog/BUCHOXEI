import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';

const DEMO_ORDERS_KEY = 'buchoxei_demo_orders';

const readDemoOrders = () => {
  try {
    return JSON.parse(localStorage.getItem(DEMO_ORDERS_KEY) || '[]');
  } catch {
    return [];
  }
};

export const fetchUserOrders = async (userId) => {
  if (!isSupabaseConfigured) {
    return readDemoOrders().filter((o) => !userId || o.user_id === userId);
  }
  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
};

export const createOrder = async (orderPayload) => {
  if (!isSupabaseConfigured) {
    const newOrder = {
      id: `demo-order-${Date.now()}`,
      order_code: `BX-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      ...orderPayload,
      created_at: new Date().toISOString(),
    };
    const all = [newOrder, ...readDemoOrders()];
    localStorage.setItem(DEMO_ORDERS_KEY, JSON.stringify(all));
    return newOrder;
  }
  const { data, error } = await supabase
    .from('orders')
    .insert([orderPayload])
    .select()
    .single();
  if (error) throw error;
  return data;
};

export const updatePaymentStatus = async (orderId, paymentStatus, paymentReference = '') => {
  if (!isSupabaseConfigured) {
    const all = readDemoOrders().map((o) =>
      o.id === orderId
        ? {
            ...o,
            payment_status: paymentStatus,
            payment_reference: paymentReference || o.payment_reference,
            status: paymentStatus === 'paid' ? 'Confirmado' : o.status,
          }
        : o
    );
    localStorage.setItem(DEMO_ORDERS_KEY, JSON.stringify(all));
    return all.find((o) => o.id === orderId) || null;
  }
  const { data, error } = await supabase
    .from('orders')
    .update({
      payment_status: paymentStatus,
      payment_reference: paymentReference,
      ...(paymentStatus === 'paid' ? { status: 'Confirmado' } : {}),
    })
    .eq('id', orderId)
    .select()
    .single();
  if (error) throw error;
  return data;
};
