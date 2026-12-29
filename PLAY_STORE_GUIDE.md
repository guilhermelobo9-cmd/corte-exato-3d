# Corte Exato 3D — Guia Android & Google Play Store

Edição **3D WebGL (SDF/raymarching)** independente da versão 2D, com `appId` próprio (`com.guilhermelobo.corteexato3d`), ranking separado (`daily_scores_3d`), ícone e banner exclusivos.

## 1. Gerar APK de teste na nuvem (GitHub Actions — sem Android Studio)
1. Suba esta pasta para um repositório próprio no GitHub.
2. O workflow `.github/workflows/android-build.yml` injeta automaticamente o **`ADMOB_APP_ID`** (usa o ID de teste do Google se o secret não estiver definido), trava o app em modo retrato e gera **`corte-exato-3d-android-apk`**.
3. Baixe `app-debug.apk` na aba **Actions** e instale no Android.

## 2. Gerar `.aab` oficial para a Google Play Store (Capacitor + Android Studio)
1. Confirme o `appId` `com.guilhermelobo.corteexato3d` em `capacitor.config.json`.
2. Use **Node.js 22+** e **JDK 21**. O projeto Android é gerado pelo Capacitor 8 com `minSdkVersion = 24`, `compileSdkVersion = 36` e `targetSdkVersion = 36` (exigência atual da Google Play para apps novos).
3. Instale e sincronize:
   ```bash
   npm install
   npm run android:add
   ```
4. Exporte os PNGs em `store-assets/export-pngs.html` (`512×512`, `1024×1024` e `1024×500`).
5. Abra no Android Studio (`npm run android:open`) → **Build → Generate Signed Bundle / APK → Android App Bundle (`.aab`)**.
6. O workflow `.github/workflows/build-aab.yml` gera a pasta `android/` no CI, fixa esses valores de SDK e produz o AAB assinado.

## 3. Ativar Anúncios Reais (Google AdMob)
1. Crie um app **separado** no AdMob para o **Corte Exato 3D** e crie um bloco **Premiado (Rewarded)**.
2. Coloque o App ID (`ca-app-pub-...~...`) no secret `ADMOB_APP_ID` do GitHub (ou no `AndroidManifest.xml`).
3. Em `js/config.js`, cole seu `ADMOB_REWARDED_ID` real e troque `ADMOB_IS_TESTING: false` **somente no build final da Play Store**.
4. Marque **"Sim, contém anúncios"** e declare o `AD_ID` no Google Play Console.

## 4. Ativar Ranking Global (Supabase)
Execute `supabase/schema.sql` no seu projeto Supabase (ele cria `daily_scores_3d`, separado da versão 2D) e preencha `SUPABASE_URL` e `SUPABASE_ANON_KEY` em `js/config.js`.

## 5. Política de Privacidade & Textos da Loja
- A política em `privacy.html` usa o e-mail de suporte `guilhermelobo9@gmail.com`; hospede-a em HTTPS.
- Copie título, descrições e tags prontos em `PLAY_STORE_LISTING.md`.
