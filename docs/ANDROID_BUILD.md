# Build Android (Capacitor 6) — BUCHO XEI!

## Pré-requisitos
- Node.js 18+
- Android Studio (Koala ou superior) com Android SDK 34 e Java 17

## Passos para gerar APK / AAB
```bash
# 1. Instalar dependências do app web e gerar build de produção
npm --prefix apps/customer-web install
npm --prefix apps/customer-web run build

# 2. Instalar dependências Capacitor e sincronizar assets
npm --prefix apps/android install
npm --prefix apps/android exec cap sync android

# 3. Abrir no Android Studio
npm --prefix apps/android exec cap open android
```

## Build via linha de comando
```bash
cd apps/android/android
./gradlew assembleDebug    # Gera APK de teste
./gradlew bundleRelease    # Gera AAB para Google Play (após configurar keystore)
```

O projeto já inclui `AndroidManifest.xml`, `MainActivity.java`, `network_security_config.xml`, `file_paths.xml`, ícones adaptativos em todas as densidades (`mipmap-mdpi` até `xxxhdpi`) e tela de abertura (`drawable/splash.png`).
