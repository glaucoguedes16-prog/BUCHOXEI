import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { DEMO_COUPONS } from '../utils/constants';
import { evaluateCoupon } from '../utils/cartUtils';

export const validateCouponCode = async (code, subtotal, deliveryFee, establishmentId) => {
  const normalized = String(code || '').trim().toUpperCase();
  if (!normalized) {
    return { valid: false, message: 'Digite um código de cupom.' };
  }

  if (!isSupabaseConfigured) {
    const localCoupon = DEMO_COUPONS.find((c) => c.code.toUpperCase() === normalized);
    const res = evaluateCoupon(localCoupon, subtotal, deliveryFee);
    return { ...res, coupon: localCoupon || null };
  }

  const { data, error } = await supabase
    .from('coupons')
    .select('*')
    .eq('establishment_id', establishmentId)
    .ilike('code', normalized)
    .eq('is_active', true)
    .maybeSingle();

  if (error || !data) {
    return { valid: false, message: 'Cupom não encontrado ou expirado.' };
  }
  if (data.expires_at && new Date(data.expires_at).getTime() < Date.now()) {
    return { valid: false, message: 'Este cupom já expirou.' };
  }
  if (data.usage_limit && data.used_count >= data.usage_limit) {
    return { valid: false, message: 'Este cupom atingiu o limite de usos.' };
  }

  const res = evaluateCoupon(data, subtotal, deliveryFee);
  return { ...res, coupon: data };
};
