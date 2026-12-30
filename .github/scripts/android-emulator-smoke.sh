#!/bin/sh
set -eu
wait_for_android() {
  deadline=$(( $(date +%s) + 240 ))
  while [ "$(date +%s)" -lt "$deadline" ]; do
    state="$(adb get-state 2>/dev/null || true)"
    boot="$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r' || true)"
    if [ "$state" = "device" ] && [ "$boot" = "1" ]; then
      # Wait until Package Manager answers before attempting installation.
      if adb shell pm path android >/dev/null 2>&1; then return 0; fi
    fi
    adb reconnect offline >/dev/null 2>&1 || true
    sleep 3
  done
  adb devices -l || true
  echo "Android emulator/Package Manager did not become ready."
  return 1
}
if ! timeout 180s adb wait-for-device; then
  adb devices -l || true
  echo "Android emulator did not become available to ADB."
  exit 1
fi
wait_for_android
adb devices -l
adb shell getprop sys.boot_completed
# The emulator is disposable CI infrastructure. Disable Play Protect/package
# verification here so a transient verifier timeout cannot prevent the app test.
adb shell settings put global package_verifier_enable 0 || true
adb shell settings put global verifier_verify_adb_installs 0 || true
if ! adb install --no-streaming app-debug.apk; then
  echo "First APK install attempt failed; reconnecting ADB and retrying once."
  adb reconnect offline >/dev/null 2>&1 || true
  wait_for_android
  adb install --no-streaming app-debug.apk
fi
adb logcat -c
adb shell am force-stop br.com.myn.roclassicidle
adb shell am start -n br.com.myn.roclassicidle/.MainActivity --ez myn_smoke_home true
# Cold start on the software-rendered CI emulator can be very slow.
# Give WebView time to finish the independent home poll, then capture diagnostics before asserting the home screen.
sleep 65
if ! timeout 180s adb wait-for-device; then
  adb devices -l || true
  echo "ADB connection lost during home smoke."
  exit 1
fi
adb logcat -d -v time > emulator-home-all.log
adb shell screencap -p /sdcard/myn-home.png || true
adb pull /sdcard/myn-home.png myn-home.png || true
grep -E 'MYN_BOOT|MYN_HOME|MYN_PAGE|MYN_JS|AndroidRuntime|FATAL EXCEPTION|chromium' emulator-home-all.log > emulator-home.log || true
cat emulator-home.log
grep -Fq 'HOME_OK' emulator-home.log
grep -Fq '"homeActive":true' emulator-home.log
grep -Fq '"activePage":"home"' emulator-home.log
grep -Fq '"modalOpen":false' emulator-home.log
grep -Fq '"wikiAvailable":true' emulator-home.log
adb shell am force-stop br.com.myn.roclassicidle
adb shell am start -n br.com.myn.roclassicidle/.MainActivity --ez myn_smoke true
# Allow WebView and the local catalogue to finish the independent functional poll on the CI emulator.
sleep 100
if ! timeout 180s adb wait-for-device; then
  adb devices -l || true
  echo "ADB connection lost during functional smoke."
  exit 1
fi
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
