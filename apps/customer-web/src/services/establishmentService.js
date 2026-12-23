import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { DEFAULT_ESTABLISHMENT, DEFAULT_ESTABLISHMENT_SLUG } from '../utils/constants';
import { DEMO_DELIVERY_ZONES } from '../utils/demoCatalog';

export const fetchDefaultEstablishment = async () => {
  if (!isSupabaseConfigured) {
    const saved = localStorage.getItem('buchoxei_demo_establishment');
    return saved ? { ...DEFAULT_ESTABLISHMENT, ...JSON.parse(saved) } : DEFAULT_ESTABLISHMENT;
  }
  const { data, error } = await supabase
    .from('establishments')
    .select('*')
    .eq('slug', DEFAULT_ESTABLISHMENT_SLUG)
    .maybeSingle();

  if (error || !data) {
    const fallback = await supabase.from('establishments').select('*').eq('is_active', true).limit(1).maybeSingle();
    return fallback.data || DEFAULT_ESTABLISHMENT;
  }
  return data;
};

export const fetchDeliveryZones = async (establishmentId) => {
  if (!isSupabaseConfigured) {
    return DEMO_DELIVERY_ZONES;
  }
  const { data, error } = await supabase
    .from('delivery_zones')
    .select('*')
    .eq('establishment_id', establishmentId)
    .eq('is_active', true)
    .order('neighborhood', { ascending: true });

  if (error || !data?.length) return DEMO_DELIVERY_ZONES;
  return data;
};
