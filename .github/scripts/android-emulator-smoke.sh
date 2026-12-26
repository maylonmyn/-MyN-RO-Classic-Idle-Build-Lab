#!/bin/sh
set -eu

# O android-emulator-runner controla o daemon ADB. Nunca reiniciar/derrubar o daemon
# por dentro do job: isso pode desconectar o emulador que o runner acabou de iniciar.
adb_ready=0
for attempt in $(seq 1 90); do
  if adb devices 2>/dev/null | grep -qE '^emulator-[0-9]+[[:space:]]+device$'; then
    adb_ready=1
    break
  fi
  sleep 2
done
if [ "$adb_ready" -ne 1 ]; then
  adb devices -l || true
  echo "ERRO: emulador não ficou disponível no ADB; daemon não foi reiniciado."
  exit 1
fi
if ! timeout 180s adb wait-for-device; then
  adb devices -l || true
  echo "ERRO: emulador desconectou antes do boot."
  exit 1
fi
boot_ready=0
for attempt in $(seq 1 120); do
  if [ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = "1" ]; then
    boot_ready=1
    break
  fi
  sleep 2
done
if [ "$boot_ready" -ne 1 ]; then
  adb logcat -d -t 500 > emulator-boot-failure.log || true
  adb devices -l || true
  echo "ERRO: Android não concluiu o boot."
  exit 1
fi
adb devices -l
adb shell getprop sys.boot_completed

# Espera por um evento real do aplicativo. A cada 30s recolhe estado e logcat;
# o limite de 300s evita falsos positivos e fornece tempo suficiente para cold start.
wait_for_marker() {
  marker="$1"
  logfile="$2"
  limit="${3:-300}"
  elapsed=0
  while [ "$elapsed" -lt "$limit" ]; do
    adb logcat -d -v time > "$logfile" || true
    if grep -Fq "$marker" "$logfile"; then
      return 0
    fi
    # Não trate quedas de serviços do Android (Bluetooth, mídia etc.) como crash do app.
    # O processo do pacote e o callback explícito do renderer são os sinais relevantes.
    if grep -Fq 'MYN_RENDERER_GONE' "$logfile"; then
      echo "ERRO: processo de renderização do WebView encerrou aguardando $marker."
      return 1
    fi
    # Android pode levar alguns segundos para criar o processo após am start.
    # Só declare ausência do processo após 45s e depois de salvar o log completo.
    if grep -Fq 'FATAL EXCEPTION' "$logfile" && grep -Fq 'br.com.myn.roclassicidle' "$logfile"; then
      echo "ERRO: exceção fatal do pacote aguardando $marker."
      return 1
    fi
    if [ "$elapsed" -ge 45 ] && ! adb shell pidof br.com.myn.roclassicidle >/dev/null 2>&1; then
      adb logcat -d -v threadtime > "${logfile%.log}-failure.log" || true
      echo "ERRO: processo br.com.myn.roclassicidle não permaneceu ativo após 45s aguardando $marker."
      tail -n 160 "${logfile%.log}-failure.log" || true
      return 1
    fi
    if grep -Fq 'HOME_FAIL' "$logfile"; then
      echo "ERRO: a própria verificação de inicialização retornou HOME_FAIL."
      return 1
    fi
    if [ $((elapsed % 30)) -eq 0 ]; then
      echo "AUDITORIA_STARTUP elapsed=${elapsed}s aguardando=$marker"
      adb shell pidof br.com.myn.roclassicidle || true
      adb shell dumpsys activity activities | grep -E 'mResumedActivity|topResumedActivity' | tail -n 2 || true
      adb shell dumpsys webviewupdate | grep -E 'Current WebView package|Valid package' | head -n 4 || true
    fi
    sleep 5
    elapsed=$((elapsed + 5))
  done
  adb logcat -d -v threadtime > "$logfile" || true
  echo "ERRO: timeout de ${limit}s aguardando marcador obrigatório: $marker"
  return 1
}

test -f old-apk/app-debug.apk
test -f debug-key/debug.keystore
adb uninstall br.com.myn.roclassicidle >/dev/null 2>&1 || true
rm -rf old-apk/unpacked
mkdir -p old-apk/unpacked
unzip -q old-apk/app-debug.apk -d old-apk/unpacked
node <<'NODE'
const fs=require('fs');
const p='old-apk/unpacked/assets/www/index.html';
let html=fs.readFileSync(p,'utf8');
const seed={name:'MyN Upgrade Test',class:'',level:'85',joblevel:'50',hp:'',sp:'',zeny:'',goal:'',mode:'',equips:'',skills:'',notes:'Upgrade smoke marker',stats:{str:{base:1,bonus:0},agi:{base:1,bonus:0},vit:{base:1,bonus:0},int:{base:1,bonus:0},dex:{base:1,bonus:0},luk:{base:1,bonus:0}}};
const script='<script>if(!localStorage.getItem("rocl_char"))localStorage.setItem("rocl_char",'+JSON.stringify(JSON.stringify(seed))+');</script>';
if(!html.includes('<head>'))throw new Error('HTML anterior sem head');
html=html.replace('<head>','<head>'+script);
fs.writeFileSync(p,html);
NODE
rm -f old-apk/unpacked/META-INF/*.RSA old-apk/unpacked/META-INF/*.SF old-apk/unpacked/META-INF/*.MF old-apk/unpacked/META-INF/*.DSA old-apk/unpacked/META-INF/*.EC 2>/dev/null || true
(cd old-apk/unpacked && zip -qr ../old-unsigned.apk . -x resources.arsc && zip -0 -q ../old-unsigned.apk resources.arsc)
"$ANDROID_HOME/build-tools/35.0.0/zipalign" -f -p 4 old-apk/old-unsigned.apk old-apk/old-aligned.apk
"$ANDROID_HOME/build-tools/35.0.0/apksigner" sign --ks debug-key/debug.keystore --ks-pass pass:android --key-pass pass:android --out old-apk/app-debug-2.1.1-seeded.apk old-apk/old-aligned.apk
"$ANDROID_HOME/build-tools/35.0.0/apksigner" verify old-apk/app-debug-2.1.1-seeded.apk

# Cenário A: inicializa APK anterior com personagem semeado e confirma a tela carregada.
adb install old-apk/app-debug-2.1.1-seeded.apk
adb shell dumpsys package br.com.myn.roclassicidle | grep -F 'versionName=2.1.1'
adb logcat -c
adb shell am start -n br.com.myn.roclassicidle/.MainActivity --ez myn_smoke_home true
wait_for_marker 'loading local index.html' emulator-old-home-all.log 120
# A versão 2.1.1 não trata a queda do renderer em alguns WebViews do emulador.
# A auditoria de upgrade não precisa esperar a tela antiga terminar de renderizar:
# o marcador de personagem é inserido no <head> e a instalação nova valida sua persistência.
sleep 15
adb logcat -d -v time > emulator-old-home-all.log || true
grep -E 'MYN_HOME|MYN_PAGE|MYN_ASSET|MYN_PROGRESS|MYN_JS|MYN_RENDERER_GONE|AndroidRuntime|FATAL EXCEPTION' emulator-old-home-all.log > emulator-old-home.log || true
adb shell pidof br.com.myn.roclassicidle >/dev/null

# Atualização por cima: NÃO desinstalar. Os dados do personagem precisam sobreviver.
adb install -r app-debug.apk
adb shell dumpsys package br.com.myn.roclassicidle | grep -F 'versionName=2.1.2'
adb shell am force-stop br.com.myn.roclassicidle
adb logcat -c
adb shell am start -n br.com.myn.roclassicidle/.MainActivity --ez myn_smoke_home true
wait_for_marker 'HOME_OK' emulator-home-all.log 300
grep -E 'MYN_BOOT|MYN_HOME|MYN_PAGE|MYN_ASSET|MYN_PROGRESS|MYN_TOUCH|MYN_JS|MYN_RENDERER_GONE|AndroidRuntime|FATAL EXCEPTION|chromium' emulator-home-all.log > emulator-home.log || true
cat emulator-home.log
grep -Fq '"homeActive":true' emulator-home.log
grep -Fq '"activePage":"home"' emulator-home.log
grep -Fq '"modalOpen":false' emulator-home.log
grep -Fq '"wikiAvailable":true' emulator-home.log
grep -Fq '"characterPresent":true' emulator-home.log
adb exec-out screencap -p > myn-home.png
test -s myn-home.png

# Toque físico no botão Personagem: mede posição do nav pelo layout conhecido,
# usa coordenada central da faixa de navegação em vez de um ponto arbitrário no cabeçalho.
screen_size=$(adb shell wm size | sed -n 's/.*: \([0-9][0-9]*\)x\([0-9][0-9]*\).*/\1 \2/p' | tail -n 1)
set -- $screen_size
if [ "$#" -ne 2 ]; then echo "ERRO: não foi possível medir a tela para o toque."; exit 1; fi
tap_x=$(( $1 * 30 / 100 ))
# Barra fixa de navegação fica no rodapé; toque no centro vertical da faixa inferior.
tap_y=$(( $2 * 95 / 100 ))
adb logcat -c
adb shell input tap "$tap_x" "$tap_y"
wait_for_marker 'MYN_TOUCH' emulator-touch-all.log 30
grep -E 'MYN_TOUCH' emulator-touch-all.log > emulator-touch.log || true
cat emulator-touch.log
grep -Fq 'activePage=character' emulator-touch.log

# Cenário B: instalação limpa do APK 2.1.2 no MESMO emulador.
adb shell am force-stop br.com.myn.roclassicidle
adb uninstall br.com.myn.roclassicidle
adb install app-debug.apk
adb logcat -c
adb shell am start -n br.com.myn.roclassicidle/.MainActivity --ez myn_smoke_home true
wait_for_marker 'HOME_OK' emulator-clean-home-all.log 300
grep -E 'MYN_HOME|MYN_PAGE|MYN_ASSET|MYN_PROGRESS|MYN_JS|MYN_RENDERER_GONE|AndroidRuntime|FATAL EXCEPTION' emulator-clean-home-all.log > emulator-clean-home.log || true
grep -Fq '"characterPresent":false' emulator-clean-home.log
grep -Fq '"homeActive":true' emulator-clean-home.log

# Suíte funcional da aplicação.
adb shell am force-stop br.com.myn.roclassicidle
adb logcat -c
adb shell am start -n br.com.myn.roclassicidle/.MainActivity --ez myn_smoke true
wait_for_marker 'MYN_SMOKE' emulator-smoke-all.log 300
grep -E 'MYN_BOOT|MYN_HOME|MYN_PAGE|MYN_ASSET|MYN_PROGRESS|MYN_SMOKE|MYN_JS|MYN_RENDERER_GONE|AndroidRuntime|FATAL EXCEPTION|chromium' emulator-smoke-all.log > emulator-smoke.log || true
cat emulator-smoke.log
grep -Fq '"builds":34' emulator-smoke.log
grep -Fq '"classes":46' emulator-smoke.log
grep -Eq '"presets":[1-9][0-9]*' emulator-smoke.log
grep -Fq '"detailHasPre":false' emulator-smoke.log
grep -Fq '"detailHasProgress":true' emulator-smoke.log
grep -Fq '"modalOpen":true' emulator-smoke.log
grep -Eq '"gearCount":[1-9][0-9]*' emulator-smoke.log
grep -Eq '"gearSearchCount":[1-9][0-9]*' emulator-smoke.log
grep -Eq '"skillCount":[1-9][0-9]*' emulator-smoke.log
grep -Fq '"backupExport":true' emulator-smoke.log
grep -Fq '"ocrFunction":true' emulator-smoke.log
grep -Fq '"nativeUpdater":true' emulator-smoke.log
grep -Fq '"catalogUpdater":true' emulator-smoke.log
grep -Fq '"buildExperience":true' emulator-smoke.log
grep -Fq '"classTabs":true' emulator-smoke.log
grep -Fq '"wikiAvailable":true' emulator-smoke.log
grep -Fq '"wikiDetailStructured":true' emulator-smoke.log
grep -Eq '"wikiGalleryCount":[1-9][0-9]*' emulator-smoke.log
grep -Fq '"levelGate":true' emulator-smoke.log
grep -Fq '"finalTab":true' emulator-smoke.log
grep -Fq '"compareTab":true' emulator-smoke.log
grep -Fq '"progressTab":true' emulator-smoke.log
grep -Fq '"edenPlanner":true' emulator-smoke.log
grep -Fq '"edenCaveat":true' emulator-smoke.log
echo "ANDROID_EMULATOR_AUDIT_PASSED: update-preservation, clean-install, touch, and functional suite."
