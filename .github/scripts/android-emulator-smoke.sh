#!/bin/sh
set -eu
if ! timeout 180s adb wait-for-device; then
  adb devices -l || true
  echo "Android emulator did not become available to ADB."
  exit 1
fi
adb devices -l
adb shell getprop sys.boot_completed
adb install -r app-debug.apk
adb logcat -c
adb shell am force-stop br.com.myn.roclassicidle
adb shell am start -n br.com.myn.roclassicidle/.MainActivity --ez myn_smoke_home true
# Wait for the WebView's independent home audit instead of assuming a fixed startup time.
# CI emulators can spend over a minute rendering the first local page.
elapsed=0
while [ "$elapsed" -lt 180 ]; do
  adb logcat -d -v time > emulator-home-all.log
  if grep -Eq 'HOME_OK|HOME_FAIL' emulator-home-all.log; then
    break
  fi
  sleep 5
  elapsed=$((elapsed + 5))
done
# Capture directly over ADB stdout; Android 15 may deny writes to the shared /sdcard root.
adb exec-out screencap -p > myn-home.png || true
adb logcat -d -v time > emulator-home-all.log
grep -E 'MYN_BOOT|MYN_HOME|MYN_PAGE|MYN_JS|AndroidRuntime|FATAL EXCEPTION|chromium' emulator-home-all.log > emulator-home.log || true
cat emulator-home.log
grep -Fq 'HOME_OK' emulator-home.log
grep -Fq '"homeActive":true' emulator-home.log
grep -Fq '"activePage":"home"' emulator-home.log
grep -Fq '"modalOpen":false' emulator-home.log
grep -Fq '"wikiAvailable":true' emulator-home.log
adb shell am force-stop br.com.myn.roclassicidle
adb shell am start -n br.com.myn.roclassicidle/.MainActivity --ez myn_smoke true
# Wait for the independent functional audit to finish on slow CI WebView renderers.
elapsed=0
while [ "$elapsed" -lt 180 ]; do
  adb logcat -d -v time > emulator-smoke-all.log
  if grep -q 'MYN_SMOKE' emulator-smoke-all.log; then
    break
  fi
  sleep 5
  elapsed=$((elapsed + 5))
done
adb logcat -d -v time > emulator-smoke-all.log
grep -E 'MYN_BOOT|MYN_HOME|MYN_PAGE|MYN_SMOKE|MYN_JS|AndroidRuntime|FATAL EXCEPTION|chromium' emulator-smoke-all.log > emulator-smoke.log || true
cat emulator-smoke.log
grep -q 'MYN_SMOKE' emulator-smoke.log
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
