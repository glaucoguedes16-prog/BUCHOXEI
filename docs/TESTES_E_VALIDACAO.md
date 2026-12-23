# Relatório de Testes e Validação

Este ambiente de geração executa validações estáticas automatizadas em Python (verificando JSON, Webmanifest, XML Android, imports relativos, integridade de imagens via Pillow, balanceamento de delimitadores e varredura de marca/ativos proibidos).

## Validações que requerem ambiente local com Node.js / SDK Android / Supabase
Como o sandbox não possui `node`/`npm`, navegador headless ou SDK Android/Gradle instalados, os comandos abaixo estão prontos para execução no seu ambiente local ou no pipeline CI (`.github/workflows/ci.yml`):

```bash
npm run test:static      # Validador estático Python
npm run test:unit        # Testes unitários Node (carrinho, cupons e Pix EMV CRC16)
npm run build:all        # Build Vite de produção (Customer Web + Admin Panel)
npm run test:e2e         # Testes E2E Selenium (com app em execução)
```
