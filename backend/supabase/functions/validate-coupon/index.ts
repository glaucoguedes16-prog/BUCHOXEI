import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const { code, subtotal = 0, deliveryFee = 0, establishmentId } = await req.json();
    if (!code) {
      return new Response(JSON.stringify({ valid: false, message: "Informe um código de cupom." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const admin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );
    let query = admin
      .from("coupons")
      .select("*")
      .ilike("code", String(code).trim())
      .eq("is_active", true);
    if (establishmentId) query = query.eq("establishment_id", establishmentId);

    const { data: coupon, error } = await query.maybeSingle();
    if (error || !coupon) {
      return new Response(JSON.stringify({ valid: false, message: "Cupom inválido ou expirado." }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const now = Date.now();
    if (coupon.expires_at && new Date(coupon.expires_at).getTime() < now) {
      return new Response(JSON.stringify({ valid: false, message: "Este cupom já expirou." }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (coupon.usage_limit && coupon.used_count >= coupon.usage_limit) {
      return new Response(JSON.stringify({ valid: false, message: "Limite de usos atingido." }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (Number(subtotal) < Number(coupon.min_order_amount)) {
      return new Response(
        JSON.stringify({
          valid: false,
          message: `Pedido mínimo de R$ ${Number(coupon.min_order_amount).toFixed(2).replace(".", ",")} para este cupom.`,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    let discount = 0;
    let freeDelivery = false;
    if (coupon.discount_type === "percent") {
      discount = (Number(subtotal) * Number(coupon.discount_value)) / 100;
      if (coupon.max_discount_amount) discount = Math.min(discount, Number(coupon.max_discount_amount));
    } else if (coupon.discount_type === "fixed") {
      discount = Math.min(Number(subtotal), Number(coupon.discount_value));
    } else if (coupon.discount_type === "free_delivery") {
      freeDelivery = true;
      discount = Number(deliveryFee);
    }

    return new Response(
      JSON.stringify({
        valid: true,
        code: coupon.code,
        discount: Number(discount.toFixed(2)),
        freeDelivery,
        description: coupon.description,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    return new Response(JSON.stringify({ valid: false, error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
