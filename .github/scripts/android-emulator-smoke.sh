#!/bin/sh
set -eu
# O runner pode iniciar o emulador antes de o daemon ADB aceitar conexões.
# Recupera o daemon e aguarda o dispositivo ficar realmente online e terminar o boot.
adb start-server >/dev/null 2>&1 || true
adb_ready=0
for attempt in $(seq 1 60); do
  if adb devices 2>/dev/null | grep -qE '^emulator-[0-9]+[[:space:]]+device$'; then
    adb_ready=1
    break
  fi
  if [ "$attempt" -eq 10 ] || [ "$attempt" -eq 30 ]; then
    adb kill-server >/dev/null 2>&1 || true
    sleep 2
    adb start-server >/dev/null 2>&1 || true
  fi
  sleep 3
done
if [ "$adb_ready" -ne 1 ]; then
  adb devices -l || true
  echo "Android emulator did not become available to ADB after daemon recovery."
  exit 1
fi
if ! timeout 180s adb wait-for-device; then
  adb devices -l || true
  echo "Android emulator disappeared before boot."
  exit 1
fi
boot_ready=0
for attempt in $(seq 1 90); do
  if [ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = "1" ]; then
    boot_ready=1
    break
  fi
  sleep 2
done
if [ "$boot_ready" -ne 1 ]; then
  adb logcat -d -t 300 || true
  echo "Android emulator connected but Android boot did not complete."
  exit 1
fi
adb devices -l
adb shell getprop sys.boot_completed
adb install app-debug.apk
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
# Capture directly to the runner; avoid Android shared-storage permissions.
if ! adb exec-out screencap -p > myn-home.png; then
  echo "Could not capture the emulator home screen."
  exit 1
fi
test -s myn-home.png
grep -E 'MYN_BOOT|MYN_HOME|MYN_PAGE|MYN_JS|AndroidRuntime|FATAL EXCEPTION|chromium' emulator-home-all.log > emulator-home.log || true
cat emulator-home.log
grep -Fq 'HOME_OK' emulator-home.log
grep -Fq '"homeActive":true' emulator-home.log
grep -Fq '"activePage":"home"' emulator-home.log
grep -Fq '"modalOpen":false' emulator-home.log
grep -Fq '"wikiAvailable":true' emulator-home.log

# Validate an actual Android touchscreen event, not only JavaScript function calls.
screen_size=$(adb shell wm size | sed -n 's/.*: \([0-9][0-9]*\)x\([0-9][0-9]*\).*/\1 \2/p' | tail -n 1)
set -- $screen_size
if [ "$#" -ne 2 ]; then
  echo "Could not determine emulator screen size for touch test."
  exit 1
fi
tap_x=$(( $1 * 3 / 10 ))
tap_y=$(( $2 - 45 ))
adb shell input tap "$tap_x" "$tap_y"
sleep 3
adb logcat -d -v time | grep 'MYN_TOUCH' > emulator-touch.log || true
cat emulator-touch.log
grep -Fq 'activePage=character' emulator-touch.log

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
