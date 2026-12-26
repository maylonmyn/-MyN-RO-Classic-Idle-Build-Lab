#!/bin/sh
set -eu
if ! timeout 180s adb wait-for-device; then
  adb devices -l || true
  echo "Android emulator did not become available to ADB."
  exit 1
fi
adb devices -l
adb shell getprop sys.boot_completed
# Upgrade path: install the previous APK, signed with this run's stable debug key,
# then update it in-place with the candidate. Both APKs share the same signing identity.
if [ -f old-apk/app-debug.apk ] && [ -f debug-key/debug.keystore ]; then
  "$ANDROID_HOME/build-tools/35.0.0/apksigner" sign --ks debug-key/debug.keystore --ks-pass pass:android --key-pass pass:android --out old-apk/app-debug-upgrade.apk old-apk/app-debug.apk
  adb install old-apk/app-debug-upgrade.apk
  echo "MYN_UPGRADE_BASE_INSTALLED"
fi
adb install -r app-debug.apk
echo "MYN_UPGRADE_IN_PLACE_INSTALLED"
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

# Tap the five bottom-navigation destinations through Android input (real touch events).
SIZE=$(adb shell wm size | awk -F': ' '/(Override|Physical) size:/{v=$2} END{gsub("\r","",v);print v}')
DPI=$(adb shell wm density | awk -F': ' '/(Override|Physical) density:/{v=$2} END{gsub("\r","",v);print v}')
[ -n "$SIZE" ] || { echo "Could not read emulator screen size"; exit 1; }
[ -n "$DPI" ] || DPI=160
W=${SIZE%x*}; H=${SIZE#*x}
Y=$((H - (55 * DPI / 160)))
for IDX in 0 1 2 3 4; do
  X=$(((2 * IDX + 1) * W / 10))
  adb shell input tap "$X" "$Y"
  sleep 1
done
adb logcat -d -v time > emulator-touch-all.log
grep 'MYN_TOUCH' emulator-touch-all.log > emulator-touch.log || true
cat emulator-touch.log
grep -Fq 'activePage=home' emulator-touch.log
grep -Fq 'activePage=character' emulator-touch.log
grep -Fq 'activePage=wiki' emulator-touch.log
grep -Fq 'activePage=tools' emulator-touch.log
grep -Fq 'activePage=updates' emulator-touch.log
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

# Clean-install path: remove the upgraded package, install the candidate from zero,
# and verify that Android can launch the fresh installation on the same emulator.
adb shell am force-stop br.com.myn.roclassicidle
adb uninstall br.com.myn.roclassicidle
adb install app-debug.apk
echo "MYN_CLEAN_INSTALL_INSTALLED"
adb shell am start -n br.com.myn.roclassicidle/.MainActivity --ez myn_smoke_home true
elapsed=0
while [ "$elapsed" -lt 180 ]; do
  adb logcat -d -v time > emulator-clean-home-all.log
  if grep -Eq 'HOME_OK|HOME_FAIL' emulator-clean-home-all.log; then break; fi
  sleep 5
  elapsed=$((elapsed + 5))
done
grep -E 'MYN_BOOT|MYN_HOME|MYN_PAGE|MYN_JS|AndroidRuntime|FATAL EXCEPTION|chromium' emulator-clean-home-all.log > emulator-clean-home.log || true
cat emulator-clean-home.log
grep -Fq 'HOME_OK' emulator-clean-home.log
grep -Fq '"homeActive":true' emulator-clean-home.log
