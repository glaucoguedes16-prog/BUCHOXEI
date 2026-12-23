import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const body = await req.json();
    const { orderCode, status, customerName, phone, city } = body;
    const webhookUrl = Deno.env.get("NOTIFICATION_WEBHOOK_URL");

    const message = `BUCHO XEI! — Olá ${customerName ?? "cliente"}! Seu pedido ${orderCode ?? ""} está agora com status: ${status ?? "Atualizado"}${city ? ` (${city})` : ""}.`;

    let dispatched = false;
    if (webhookUrl) {
      const res = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderCode, status, phone, message }),
      });
      dispatched = res.ok;
    }

    return new Response(
      JSON.stringify({
        ok: true,
        dispatched,
        whatsappLink: phone
          ? `https://wa.me/${String(phone).replace(/\D/g, "")}?text=${encodeURIComponent(message)}`
          : null,
        message,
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
