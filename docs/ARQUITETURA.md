# Arquitetura da Plataforma BUCHO XEI!

- **Camada Cliente (`apps/customer-web`)**: SPA React 18 com roteamento via React Router 6, estados globais em `AuthContext` e `StoreContext`, persistência local de carrinho/localidade e registro de Service Worker para instalação como PWA.
- **Camada Administrativa (`apps/admin-panel`)**: SPA React 19 voltada para operação diária (pedidos em tempo real, cardápio, cupons, suporte, zonas de entrega e parâmetros comerciais do estabelecimento).
- **Camada Android (`apps/android`)**: Projeto Capacitor 6 apontando para `apps/customer-web/dist`, com pacote `br.com.buchoxei.app`, splash screen personalizada e ícones adaptativos em todas as densidades (`mdpi` a `xxxhdpi`).
- **Camada de Dados e Regras (`backend/supabase`)**: PostgreSQL com suporte multi-estabelecimento (`establishments`, `establishment_members`, `delivery_zones`, `food_categories`, `food_items`, `coupons`, `orders`, `order_items`, `support_messages`, `payment_events`, `audit_logs`), Realtime e Storage (`food-images`).
- **Modo Demo Offline-Safe**: quando `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` não estão preenchidos, ambos os frontends operam automaticamente com dados de demonstração locais em `localStorage`, facilitando testes imediatos de interface.
