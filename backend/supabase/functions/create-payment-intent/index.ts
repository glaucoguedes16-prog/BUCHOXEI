import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const provider = (Deno.env.get("PAYMENT_PROVIDER") ?? "pix").toLowerCase();

    const { orderId, paymentMethod = provider } = await req.json();
    if (!orderId) {
      return new Response(JSON.stringify({ error: "orderId é obrigatório." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const admin = createClient(supabaseUrl, serviceKey);
    const { data: order, error } = await admin
      .from("orders")
      .select("id, order_code, amount, email, customer_name, establishment_id")
      .eq("id", orderId)
      .single();

    if (error || !order) {
      return new Response(JSON.stringify({ error: "Pedido não encontrado." }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Mercado Pago adapter (ativo se MERCADOPAGO_ACCESS_TOKEN estiver configurado)
    const mpToken = Deno.env.get("MERCADOPAGO_ACCESS_TOKEN");
    if (paymentMethod === "mercadopago" && mpToken) {
      const mpRes = await fetch("https://api.mercadopago.com/v1/payments", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${mpToken}`,
          "Content-Type": "application/json",
          "X-Idempotency-Key": `buchoxei-${order.id}`,
        },
        body: JSON.stringify({
          transaction_amount: Number(order.amount),
          description: `Pedido ${order.order_code} - BUCHO XEI!`,
          payment_method_id: "pix",
          payer: { email: order.email, first_name: order.customer_name },
          external_reference: order.id,
        }),
      });
      const mpData = await mpRes.json();
      await admin.from("orders").update({ payment_reference: String(mpData.id ?? "") }).eq("id", order.id);
      return new Response(JSON.stringify({ provider: "mercadopago", payment: mpData }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Stripe adapter (ativo se STRIPE_SECRET_KEY estiver configurado)
    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (paymentMethod === "stripe" && stripeKey) {
      const params = new URLSearchParams({
        amount: String(Math.round(Number(order.amount) * 100)),
        currency: "brl",
        "metadata[order_id]": order.id,
        description: `Pedido ${order.order_code} - BUCHO XEI!`,
      });
      const sRes = await fetch("https://api.stripe.com/v1/payment_intents", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${stripeKey}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: params,
      });
      const sData = await sRes.json();
      await admin.from("orders").update({ payment_reference: String(sData.id ?? "") }).eq("id", order.id);
      return new Response(JSON.stringify({ provider: "stripe", clientSecret: sData.client_secret, id: sData.id }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Padrão seguro: instruções Pix direto (ou pagamento na entrega)
    return new Response(
      JSON.stringify({
        provider: "pix_direct",
        orderId: order.id,
        orderCode: order.order_code,
        amount: Number(order.amount),
        status: "pending",
        message: "Use o código Pix Copia e Cola gerado para este pedido ou pague na entrega.",
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
