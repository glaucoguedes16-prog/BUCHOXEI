import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { DEMO_FOOD_ITEMS } from '../utils/demoCatalog';

const mapFood = (item) => ({
  id: item.id,
  establishmentId: item.establishment_id,
  name: item.name,
  description: item.description || '',
  category: item.category,
  price: Number(item.price),
  promoPrice: item.promo_price !== null && item.promo_price !== undefined ? Number(item.promo_price) : null,
  imageUrl: item.image_url || '/menu-images/prato-artesanal-01.png',
  isVeg: Boolean(item.is_veg),
  isVegan: Boolean(item.is_vegan),
  isFeatured: Boolean(item.is_featured),
  isAvailable: item.is_available !== false,
  prepTimeMinutes: Number(item.prep_time_minutes || 20),
  rating: Number(item.rating || 4.8),
});

export const fetchFoodList = async (establishmentId) => {
  if (!isSupabaseConfigured) return DEMO_FOOD_ITEMS;
  let query = supabase.from('food_items').select('*').order('sort_order', { ascending: true }).order('created_at', { ascending: false });
  if (establishmentId) query = query.eq('establishment_id', establishmentId);
  const { data, error } = await query;
  if (error) {
    console.warn('Erro ao buscar cardápio no Supabase, usando catálogo demo:', error.message);
    return DEMO_FOOD_ITEMS;
  }
  return data.length > 0 ? data.map(mapFood) : DEMO_FOOD_ITEMS;
};

export const fetchFoodDetails = async (id) => {
  if (!isSupabaseConfigured || String(id).startsWith('demo-')) {
    return DEMO_FOOD_ITEMS.find((item) => item.id === id) || null;
  }
  const { data, error } = await supabase.from('food_items').select('*').eq('id', id).maybeSingle();
  if (error || !data) return DEMO_FOOD_ITEMS.find((item) => item.id === id) || null;
  return mapFood(data);
};
