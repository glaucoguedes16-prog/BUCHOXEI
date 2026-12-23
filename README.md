# BUCHO XEI! — Plataforma Completa de Delivery, Cardápio Digital, Gestão e Android

Plataforma full-stack com identidade visual própria **BUCHO XEI!**, pronta para evolução comercial, com **localização padrão inicial em Catolé do Rocha – Paraíba – Brasil** e personalização completa por estabelecimento direto pelo painel administrativo ou banco de dados.

## Estrutura do Pacote

```text
BUCHO-XEI-COMPLETO/
├── apps/
│   ├── customer-web/          # App do Cliente (React 18 + Vite 5 + Bootstrap 5 + PWA)
│   ├── admin-panel/           # Painel Gestor (React 19 + Vite 6 + Bootstrap 5 + PWA)
│   └── android/               # Projeto Android (Capacitor 6, br.com.buchoxei.app)
├── backend/
│   ├── supabase/
│   │   ├── migrations/        # Schema PostgreSQL multi-estabelecimento + RLS
│   │   ├── functions/         # Edge Functions Deno (pagamento, webhook, notificação, cupons)
│   │   ├── seed.sql           # Seed inicial (Catolé do Rocha - PB - Brasil)
│   │   ├── config.toml
│   │   └── cors.json
│   └── api/                   # API auxiliar opcional Node/Express (healthcheck/Docker)
├── assets/
│   ├── brand/                 # Logotipo e ícones proprietários BUCHO XEI!
│   ├── food-images/           # 33 fotos preservadas + 2 ilustrações neutras substitutas
│   └── original-unused/       # Ativo fotográfico preservado do acervo base
├── docs/                      # Arquitetura, Deploy, Android, Banco, Integrações e Licenciamento
├── tests/                     # Testes unitários, estáticos, E2E e smoke check SQL
├── docker-compose.yml
├── package.json
├── LICENSE
└── THIRD_PARTY_NOTICES.md
```

## Principais Recursos

- **Multi-estabelecimento e localização personalizável**: vem configurado por padrão para **Catolé do Rocha – PB – Brasil** (`bucho-xei-catole`), com bairros e taxas de entrega editáveis no Painel Gestor (`/settings`).
- **Cardápio digital em tempo real**: categorias em português brasileiro, busca, filtro vegetariano, ordenação, preços promocionais e página de detalhes.
- **Carrinho e checkout completos**: persistência local, cupons (`BEMVINDO15`, `BUCHO10`, `FRETEGRATIS`), consulta automática de CEP via ViaCEP, taxa dinâmica por bairro, frete grátis configurável, Pix Copia e Cola EMV (padrão Banco Central com CRC16), cartão ou dinheiro com troco.
- **Painel Administrativo completo**: dashboard operacional com fila ao vivo, histórico com exportação CSV e aviso via WhatsApp, CRUD de cardápio com upload para Supabase Storage, gestão de cupons, atendimento/suporte e configurações do estabelecimento/zonas de entrega.
- **PWA instalável + Android Capacitor 6**: manifest, Service Worker, fallback offline, ícones 72–512 px, maskable, Apple Touch, mipmaps adaptativos e splash screen.
- **Backend seguro**: PostgreSQL com RLS granular (`establishment_members`), idempotência em webhooks (`payment_events`), auditoria (`audit_logs`) e adaptadores prontos para Mercado Pago e Stripe.

## Início Rápido (Local)

```bash
# 1. Instalar dependências
npm run install:all

# 2. Copiar variáveis de ambiente (opcional: sem .env os apps rodam em Modo Demo local)
cp apps/customer-web/.env.example apps/customer-web/.env
cp apps/admin-panel/.env.example apps/admin-panel/.env

# 3. Rodar em paralelo
npm run dev:customer   # http://localhost:5173
npm run dev:admin      # http://localhost:5174
```

Para detalhes de configuração do Supabase, deploy e build Android, consulte a pasta [`docs/`](./docs/).
