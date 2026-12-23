# Avisos de Terceiros e Licenciamento

Este projeto deriva tecnicamente da estrutura inicial de um repositório web sob
licença **MIT** (`Copyright (c) 2026 Prawin`). O texto integral da licença MIT
encontra-se preservado no arquivo [`LICENSE`](./LICENSE).

## Componentes e Bibliotecas de Terceiros

| Biblioteca / Serviço | Licença | Uso no BUCHO XEI! |
| --- | --- | --- |
| React / React DOM / React Router | MIT | Interface SPA (cliente e painel administrativo) |
| Vite | MIT | Bundler e servidor de desenvolvimento |
| Bootstrap / Bootstrap Icons | MIT | Sistema de grid, componentes e ícones |
| `@supabase/supabase-js` | MIT | Autenticação, PostgreSQL, Realtime e Storage |
| Lucide React | ISC | Ícones vetoriais modernos |
| React Toastify | MIT | Notificações e feedback visual |
| Axios | MIT | Requisições HTTP auxiliares |
| `@capacitor/core` / `@capacitor/android` | MIT | Empacotamento nativo Android |
| Chart.js / Recharts (opcional) | MIT | Expansão futura de gráficos no painel |
| Express / Cors (API auxiliar opcional) | MIT | Gateway HTTP/webhook opcional em `backend/api` |

## Ativos Visuais e Imagens

1. **Identidade visual própria (BUCHO XEI!)**: logotipos, ícones PWA (72–512 px, maskable, Apple Touch), ícones Android adaptativos (`mipmap-*`) e splash screen (`splash.png`) foram gerados exclusivamente para o projeto BUCHO XEI!.
2. **Substituições realizadas**: duas imagens com marcas comerciais/personagens de terceiros foram removidas integralmente do pacote e substituídas por ilustrações culinárias neutras geradas para o projeto:
   - `1660db1f` → `assets/food-images/prato-artesanal-01.png` (901×602)
   - `c67f94a3` → `assets/food-images/prato-artesanal-02.png` (421×495)
3. **Imagens preservadas do repositório base**: todas as demais 33 fotografias de alimentos e 27 imagens/ícones de interface foram preservadas conforme registrado em [`docs/ASSET_MANIFEST.json`](./docs/ASSET_MANIFEST.json). **Recomendação jurídica**: antes de uso comercial público em larga escala, substitua ou confirme a licença de uso comercial de cada foto de banco de imagens externo herdada do repositório base (incluindo uma imagem de salada com marca d'água sutil identificada na auditoria visual).
