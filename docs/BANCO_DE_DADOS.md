# Modelo de Banco de Dados — BUCHO XEI!

Principais tabelas definidas em `backend/supabase/migrations/001_initial_schema.sql`:

| Tabela | Finalidade |
| --- | --- |
| `establishments` | Dados comerciais, endereço, cidade/UF/país, taxa padrão, frete grátis, raio em km, Pix, horários e status aberto/fechado |
| `profiles` | Dados complementares do usuário e flag `is_platform_admin` |
| `establishment_members` | Vínculo RBAC (`owner`, `admin`, `manager`, `staff`, `courier`) por estabelecimento |
| `delivery_zones` | Bairros/localidades atendidas com taxa e prazo próprios |
| `food_categories` | Categorias ordenáveis do cardápio |
| `food_items` | Pratos, preços, promoções, disponibilidade, tempo de preparo e imagem |
| `coupons` | Regras de desconto (`percent`, `fixed`, `free_delivery`), pedido mínimo, limite e validade |
| `orders` / `order_items` | Pedidos em tempo real, código único `BX-XXXXXX`, método/status de pagamento e troco |
| `support_messages` | Chamados e respostas do atendimento |
| `payment_events` | Controle de idempotência de webhooks de pagamento |
| `audit_logs` | Trilha de auditoria administrativa |

A localização padrão inicial no `seed.sql` é **Catolé do Rocha – PB – Brasil**, podendo ser editada diretamente no Painel Gestor (`/settings`) ou replicada para múltiplas filiais/estabelecimentos.
