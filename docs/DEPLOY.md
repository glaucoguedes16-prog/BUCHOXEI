# Guia de Deploy — BUCHO XEI!

## 1. Supabase (Banco, Storage e Edge Functions)
1. Crie um projeto no painel do Supabase.
2. Execute em ordem no SQL Editor (ou via `supabase db push`):
   - `backend/supabase/migrations/001_initial_schema.sql`
   - `backend/supabase/migrations/002_rls_policies.sql`
   - `backend/supabase/seed.sql`
3. Confirme a criação do bucket público `food-images` em **Storage**.
4. Configure os segredos das Edge Functions:
   ```bash
   supabase secrets set PAYMENT_PROVIDER=pix
   supabase secrets set MERCADOPAGO_ACCESS_TOKEN=...
   supabase secrets set STRIPE_SECRET_KEY=...
   supabase secrets set NOTIFICATION_WEBHOOK_URL=...
   ```
5. Publique as funções:
   ```bash
   supabase functions deploy create-payment-intent
   supabase functions deploy payment-webhook
   supabase functions deploy order-notifications
   supabase functions deploy validate-coupon
   ```

## 2. Frontend Cliente e Painel Admin (Vercel)
- Crie dois projetos separados na Vercel apontando para o mesmo repositório:
  - **Cliente**: Root Directory = `apps/customer-web`
  - **Admin**: Root Directory = `apps/admin-panel`
- Preencha `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` e demais variáveis de `.env.example`.
- Os arquivos `vercel.json` já incluem rewrite de SPA e headers de cache para `sw.js` e `manifest.webmanifest`.

## 3. Segurança Pós-Deploy
- Promova seu usuário admin inserindo seu `user_id` em `public.profiles` (`is_platform_admin = true`) e/ou `public.establishment_members` (`role = 'owner'`).
- Configure `VITE_ADMIN_EMAILS` no painel administrativo como camada adicional de controle no login.
- Atualize **Authentication → URL Configuration** no Supabase com os domínios finais.
