import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';

const DEMO_SUPPORT_KEY = 'buchoxei_demo_support';

const readDemo = () => {
  try {
    return JSON.parse(localStorage.getItem(DEMO_SUPPORT_KEY) || '[]');
  } catch {
    return [];
  }
};

export const sendSupportMessage = async (payload) => {
  if (!isSupabaseConfigured) {
    const msg = {
      id: `sup-${Date.now()}`,
      ...payload,
      status: 'Aberto',
      reply: null,
      created_at: new Date().toISOString(),
    };
    localStorage.setItem(DEMO_SUPPORT_KEY, JSON.stringify([msg, ...readDemo()]));
    return msg;
  }
  const { data, error } = await supabase.from('support_messages').insert([payload]).select().single();
  if (error) throw error;
  return data;
};

export const fetchUserQueries = async (userId) => {
  if (!isSupabaseConfigured) return readDemo();
  const { data, error } = await supabase
    .from('support_messages')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
};
