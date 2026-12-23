import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

serve(async (req) => {
  if (req.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405 });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const admin = createClient(supabaseUrl, serviceKey);

    const payload = await req.json();
    const externalEventId = String(payload.id ?? payload.data?.id ?? crypto.randomUUID());
    const provider = String(payload.provider ?? (payload.type?.includes("payment") ? "mercadopago" : "stripe"));
    const orderId = payload.orderId ?? payload.external_reference ?? payload.data?.object?.metadata?.order_id;
    const paid = ["approved", "paid", "succeeded", "payment_intent.succeeded"].includes(
      String(payload.status ?? payload.type ?? "").toLowerCase()
    );

    // Idempotência
    const { data: existing } = await admin
      .from("payment_events")
      .select("id")
      .eq("external_event_id", externalEventId)
      .maybeSingle();

    if (existing) {
      return new Response(JSON.stringify({ ok: true, deduplicated: true }), {
        headers: { "Content-Type": "application/json" },
      });
    }

    await admin.from("payment_events").insert({
      provider,
      external_event_id: externalEventId,
      order_id: orderId ?? null,
      payload,
    });

    if (orderId) {
      await admin
        .from("orders")
        .update({
          payment_status: paid ? "paid" : "pending",
          status: paid ? "Confirmado" : "Pedido Recebido",
        })
        .eq("id", orderId);
    }

    return new Response(JSON.stringify({ ok: true, orderId, paid }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
});
