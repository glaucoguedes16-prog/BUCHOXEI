export const formatBRL = (value) => {
  const num = Number(value || 0);
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(Number.isFinite(num) ? num : 0);
};

export const getEffectiveUnitPrice = (food) => {
  if (!food) return 0;
  const promo = food.promoPrice ?? food.promo_price;
  if (promo !== null && promo !== undefined && promo !== '' && Number(promo) > 0 && Number(promo) < Number(food.price)) {
    return Number(promo);
  }
  return Number(food.price || 0);
};

export const evaluateCoupon = (coupon, subtotal, deliveryFee) => {
  if (!coupon || coupon.is_active === false) {
    return { valid: false, discount: 0, freeDelivery: false, message: 'Cupom inválido ou inativo.' };
  }
  const minOrder = Number(coupon.min_order_amount || 0);
  if (subtotal < minOrder) {
    return {
      valid: false,
      discount: 0,
      freeDelivery: false,
      message: `Pedido mínimo de ${formatBRL(minOrder)} para usar o cupom ${coupon.code}.`,
    };
  }
  const type = coupon.discount_type;
  const val = Number(coupon.discount_value || 0);
  let discount = 0;
  let freeDelivery = false;

  if (type === 'percent') {
    discount = (subtotal * val) / 100;
    if (coupon.max_discount_amount) {
      discount = Math.min(discount, Number(coupon.max_discount_amount));
    }
  } else if (type === 'fixed') {
    discount = Math.min(subtotal, val);
  } else if (type === 'free_delivery') {
    freeDelivery = true;
    discount = 0;
  }

  return {
    valid: true,
    code: String(coupon.code).toUpperCase(),
    discount: Number(discount.toFixed(2)),
    freeDelivery,
    description: coupon.description || '',
    message: 'Cupom aplicado com sucesso!',
  };
};

export const calculateCartTotals = (
  cartItems,
  quantities,
  establishment = {},
  appliedCoupon = null,
  customDeliveryFee = null
) => {
  const baseFee =
    customDeliveryFee !== null && customDeliveryFee !== undefined
      ? Number(customDeliveryFee)
      : Number(establishment?.delivery_fee ?? 6.0);
  const freeThreshold = Number(establishment?.free_delivery_threshold ?? 80.0);

  const subtotal = (cartItems || []).reduce((acc, food) => {
    const qty = Number(quantities?.[food.id] || 0);
    return acc + getEffectiveUnitPrice(food) * qty;
  }, 0);

  const roundedSubtotal = Number(subtotal.toFixed(2));
  const qualifiesFreeShipping = roundedSubtotal > 0 && freeThreshold > 0 && roundedSubtotal >= freeThreshold;

  let deliveryFee = roundedSubtotal === 0 || qualifiesFreeShipping ? 0 : baseFee;
  let discount = 0;
  let couponFeedback = null;

  if (appliedCoupon && roundedSubtotal > 0) {
    const res = evaluateCoupon(appliedCoupon, roundedSubtotal, deliveryFee);
    couponFeedback = res;
    if (res.valid) {
      discount = res.discount;
      if (res.freeDelivery) deliveryFee = 0;
    }
  }

  const total = Math.max(0, Number((roundedSubtotal - discount + deliveryFee).toFixed(2)));
  const remainingForFreeShipping =
    freeThreshold > 0 && roundedSubtotal < freeThreshold
      ? Number((freeThreshold - roundedSubtotal).toFixed(2))
      : 0;

  return {
    subtotal: roundedSubtotal,
    discount,
    deliveryFee: Number(deliveryFee.toFixed(2)),
    shipping: Number(deliveryFee.toFixed(2)),
    total,
    freeThreshold,
    remainingForFreeShipping,
    qualifiesFreeShipping,
    couponFeedback,
  };
};
