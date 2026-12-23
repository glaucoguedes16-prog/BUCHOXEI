# Integrações da Plataforma BUCHO XEI!

1. **Pix EMV BR Code (nativo)**: `apps/customer-web/src/utils/pixUtils.js` gera payloads Copia e Cola com CRC16-CCITT usando a chave Pix, nome e cidade configurados no estabelecimento.
2. **Mercado Pago / Stripe (server-side)**: adaptadores prontos em `backend/supabase/functions/create-payment-intent/index.ts` e processamento idempotente em `payment-webhook/index.ts`, ativados apenas quando as chaves privadas são definidas no Supabase Secrets.
3. **ViaCEP**: preenchimento automático de endereço no checkout brasileiro (`apps/customer-web/src/services/cepService.js`).
4. **WhatsApp Deep Link**: links diretos no rodapé, contato e botões de atualização rápida de status no Painel Gestor.
5. **Supabase Realtime**: atualização instantânea do cardápio no cliente e fila de pedidos no painel administrativo.
