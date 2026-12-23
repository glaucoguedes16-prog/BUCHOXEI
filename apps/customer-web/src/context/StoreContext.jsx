import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { fetchFoodList } from '../services/foodService';
import { fetchDefaultEstablishment, fetchDeliveryZones } from '../services/establishmentService';
import { DEFAULT_ESTABLISHMENT } from '../utils/constants';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';

export const StoreContext = createContext(null);

const CART_KEY = 'buchoxei_cart';
const LOCATION_KEY = 'buchoxei_selected_neighborhood';

export const StoreContextProvider = ({ children }) => {
  const [establishment, setEstablishment] = useState(DEFAULT_ESTABLISHMENT);
  const estRef = useRef(DEFAULT_ESTABLISHMENT);
  const [deliveryZones, setDeliveryZones] = useState([]);
  const [selectedNeighborhood, setSelectedNeighborhood] = useState(
    () => localStorage.getItem(LOCATION_KEY) || 'Centro'
  );
  const [foodList, setFoodList] = useState([]);
  const [loadingMenu, setLoadingMenu] = useState(true);
  const [quantities, setQuantities] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY) || '{}');
    } catch {
      return {};
    }
  });
  const [appliedCoupon, setAppliedCoupon] = useState(null);

  useEffect(() => {
    estRef.current = establishment;
  }, [establishment]);

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(quantities));
  }, [quantities]);

  useEffect(() => {
    if (selectedNeighborhood) {
      localStorage.setItem(LOCATION_KEY, selectedNeighborhood);
    }
  }, [selectedNeighborhood]);

  useEffect(() => {
    let active = true;
    const bootstrap = async () => {
      setLoadingMenu(true);
      const est = await fetchDefaultEstablishment();
      if (!active) return;
      setEstablishment(est);
      estRef.current = est;
      const [zones, foods] = await Promise.all([
        fetchDeliveryZones(est.id),
        fetchFoodList(est.id),
      ]);
      if (!active) return;
      setDeliveryZones(zones);
      if (zones.length && !zones.some((z) => z.neighborhood === selectedNeighborhood)) {
        setSelectedNeighborhood(zones[0].neighborhood);
      }
      setFoodList(foods);
      setLoadingMenu(false);
    };
    bootstrap();

    if (!isSupabaseConfigured) {
      return () => {
        active = false;
      };
    }

    const channel = supabase
      .channel('customer-live-menu')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'food_items' }, () => {
        fetchFoodList(estRef.current.id).then((list) => {
          if (active) setFoodList(list);
        });
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'establishments' }, (payload) => {
        if (active && payload.new?.slug === estRef.current.slug) {
          setEstablishment(payload.new);
        }
      })
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const increaseQty = (foodId) => {
    setQuantities((prev) => ({ ...prev, [foodId]: (prev[foodId] || 0) + 1 }));
  };

  const decreaseQty = (foodId) => {
    setQuantities((prev) => {
      const next = { ...prev };
      if ((next[foodId] || 0) <= 1) {
        delete next[foodId];
      } else {
        next[foodId] -= 1;
      }
      return next;
    });
  };

  const removeFromCart = (foodId) => {
    setQuantities((prev) => {
      const next = { ...prev };
      delete next[foodId];
      return next;
    });
  };

  const clearCart = () => {
    setQuantities({});
    setAppliedCoupon(null);
  };

  const activeZone = deliveryZones.find((z) => z.neighborhood === selectedNeighborhood) || null;
  const activeDeliveryFee = activeZone ? Number(activeZone.delivery_fee) : Number(establishment.delivery_fee ?? 6);
  const cartCount = Object.values(quantities).reduce((sum, n) => sum + Number(n || 0), 0);

  return (
    <StoreContext.Provider
      value={{
        establishment,
        setEstablishment,
        deliveryZones,
        selectedNeighborhood,
        setSelectedNeighborhood,
        activeZone,
        activeDeliveryFee,
        foodList,
        loadingMenu,
        quantities,
        increaseQty,
        decreaseQty,
        removeFromCart,
        clearCart,
        cartCount,
        appliedCoupon,
        setAppliedCoupon,
        isDemoMode: !isSupabaseConfigured,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useStore = () => useContext(StoreContext);
