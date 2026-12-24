MYN · RO CLASSIC IDLE BUILD LAB — ANDROID

Projeto-fonte Android WebView com HTML, JavaScript e catálogo incluídos localmente.
Versão do aplicativo: 1.4.14 (versionCode 28).
Application ID: br.com.myn.roclassicidle
Requisitos: JDK 17, Android SDK Platform 35 e Gradle 8.9.

Compilação automatizada:
1) Abra a aba Actions do repositório no GitHub.
2) Execute ou abra o workflow "Build MyN Android APK".
3) Aguarde os trabalhos "build" e "emulator-smoke" terminarem com sucesso.
4) Baixe o artefato MyN-RO-Classic-Idle-Build-Lab-1.4.14 e extraia o APK.

O APK de Actions é uma compilação debug, adequada para teste. Para distribuição pública e atualizações sobre instalações existentes, é necessário configurar uma chave de assinatura release e manter a mesma chave nas versões futuras.

A aplicação carrega HTML/JSON locais com WebViewAssetLoader. O OCR utiliza Tesseract.js e o modelo de português via CDN, portanto requer internet para carregar o mecanismo/modelo. A ficha e os dados de planejamento são armazenados localmente no WebView.
