MYN · RO CLASSIC IDLE BUILD LAB — ANDROID NATIVO

Este é o projeto-fonte Android WebView com banco e interface incluídos localmente.
Não é um APK já compilado. Para gerar um APK instalável:
1) Instale Android Studio (versão estável atual) e Android SDK Platform 35.
2) Abra esta pasta android/ no Android Studio.
3) Aguarde a sincronização Gradle e aceite instalar os componentes sugeridos.
4) Menu Build > Build Bundle(s) / APK(s) > Build APK(s).
5) O APK de teste será gerado em app/build/outputs/apk/debug/app-debug.apk.
6) Para distribuir fora do seu aparelho, use Build > Generate Signed Bundle / APK e crie uma chave de assinatura própria. Guarde a chave e a senha com segurança.

Requisitos do projeto: JDK 17, Android Gradle Plugin 8.7.3, compileSdk 35.
Application ID: br.com.myn.roclassicidle
Version: 1.4.0 (versionCode 4)

A aplicação carrega HTML/JSON dos assets locais por WebViewAssetLoader. O OCR usa Tesseract CDN e requer internet. O seletor de arquivos/câmera é suportado pelo WebView. A ficha continua salva localmente no armazenamento do WebView.
