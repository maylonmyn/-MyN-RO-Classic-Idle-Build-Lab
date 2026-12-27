#!/bin/sh
set -eu
if ! timeout 180s adb wait-for-device; then
  adb devices -l || true
  echo "Android emulator did not become available to ADB."
  exit 1
fi
adb devices -l
adb shell getprop sys.boot_completed
BUILD_TOOLS="$ANDROID_HOME/build-tools/35.0.0"
[ -f old-apk/app-debug.apk ] || { echo "Missing original 2.1.2 APK"; exit 1; }
[ -f debug-key/debug.keystore ] || { echo "Missing persistent debug signing key"; exit 1; }

# Verify the ORIGINAL 2.1.2 APK already has the persistent certificate.
KEY_CERT=$(keytool -list -v -keystore debug-key/debug.keystore -storepass android -alias androiddebugkey | awk '/SHA256:/{print $2;exit}' | tr -d ':' | tr '[:upper:]' '[:lower:]')
OLD_CERT=$("$BUILD_TOOLS/apksigner" verify --print-certs old-apk/app-debug.apk | awk -F': ' '/Signer #1 certificate SHA-256 digest/ {print $2;exit}' | tr -d ':' | tr '[:upper:]' '[:lower:]')
if [ -z "$KEY_CERT" ] || [ -z "$OLD_CERT" ] || [ "$OLD_CERT" != "$KEY_CERT" ]; then
  echo "Original 2.1.2 APK does not match the persistent signing key; refusing a false-positive upgrade test."
  echo "KEY_CERT=$KEY_CERT OLD_CERT=$OLD_CERT"
  exit 1
fi

# Install the previous version without seeded characters. Character preservation is not a release requirement;
# the user has authorized rebuilding characters, so the upgrade gate checks app startup and navigation instead.
adb install old-apk/app-debug.apk
adb logcat -c
adb shell am start -n br.com.myn.roclassicidle/.MainActivity
sleep 10
adb shell pidof br.com.myn.roclassicidle >/dev/null || { adb logcat -d -v time; echo "Previous app did not remain running"; exit 1; }
echo "MYN_OLD_VERSION_STARTED"
adb shell am force-stop br.com.myn.roclassicidle
adb install -r app-debug.apk
echo "MYN_UPGRADE_IN_PLACE_INSTALLED"
adb logcat -c
adb shell am start -n br.com.myn.roclassicidle/.MainActivity --ez myn_smoke_home true
elapsed=0
while [ "$elapsed" -lt 180 ]; do
  adb logcat -d -v time > emulator-home-all.log
  if grep -q 'MYN_HOME_STATE' emulator-home-all.log; then break; fi
  sleep 5
  elapsed=$((elapsed + 5))
done
adb exec-out screencap -p > myn-home.png || true
adb logcat -d -v time > emulator-home-all.log
grep -E 'MYN_BOOT|MYN_HOME|MYN_PAGE|MYN_JS|MYN_ASSET|MYN_SW|AndroidRuntime|FATAL EXCEPTION|chromium' emulator-home-all.log > emulator-home.log || true
cat emulator-home.log
HOME_CHECK=1
for marker in '"homeActive":true' '"activePage":"home"' '"modalOpen":false' '"wikiAvailable":true' '"bootReady":true' '"goAvailable":true' '"populateSelectsAvailable":true' '"getCharAvailable":true' '"saveCharAvailable":true' '"clearCharAvailable":true' '"navCount":5'; do
  if ! grep -Fq "$marker" emulator-home.log; then echo "HOME_CHECK_MISSING=$marker"; HOME_CHECK=0; fi
done
# Tap the five bottom-navigation destinations through Android input (real touch events).
SIZE=$(adb shell wm size | awk -F': ' '/(Override|Physical) size:/{v=$2} END{gsub("\r","",v);print v}')
DPI=$(adb shell wm density | awk -F': ' '/(Override|Physical) density:/{v=$2} END{gsub("\r","",v);print v}')
[ -n "$SIZE" ] || { echo "Could not read emulator screen size"; exit 1; }
[ -n "$DPI" ] || DPI=160
W=${SIZE%x*}; H=${SIZE#*x}
# Screenshot confirms bottom navigation is centered 35dp above the screen edge.
Y=$((H - (35 * DPI / 160)))
adb logcat -c
for IDX in 0 1 2 3 4; do
  X=$(((2 * IDX + 1) * W / 10))
  echo "TOUCH_TARGET index=$IDX x=$X y=$Y screen=${W}x${H} dpi=$DPI nav-center=35dp"
  adb shell input tap "$X" "$Y"
  sleep 1
done
adb logcat -d -v time > emulator-touch-all.log
grep -E 'MYN_TOUCH|MYN_NATIVE_TOUCH|MYN_WEBVIEW_TOUCH|MYN_WEBVIEW_HIT' emulator-touch-all.log > emulator-touch.log || true
cat emulator-touch.log
grep -Fq 'MYN_NATIVE_TOUCH' emulator-touch.log
grep -Fq 'action=down' emulator-touch.log
grep -Fq 'action=up' emulator-touch.log
grep -Fq 'MYN_WEBVIEW_TOUCH' emulator-touch.log
grep -Fq 'event=click' emulator-touch.log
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

# Clean-install path: uninstall the upgraded package, reinstall from zero, and verify no old data leaked.
adb shell am force-stop br.com.myn.roclassicidle
adb uninstall br.com.myn.roclassicidle
adb install app-debug.apk
echo "MYN_CLEAN_INSTALL_INSTALLED"
adb logcat -c
adb shell am start -n br.com.myn.roclassicidle/.MainActivity --ez myn_smoke_home true
elapsed=0
while [ "$elapsed" -lt 180 ]; do
  adb logcat -d -v time > emulator-clean-home-all.log
  if grep -q 'MYN_HOME_STATE' emulator-clean-home-all.log; then break; fi
  sleep 5
  elapsed=$((elapsed + 5))
done
grep -E 'MYN_BOOT|MYN_HOME|MYN_PAGE|MYN_JS|MYN_ASSET|MYN_SW|AndroidRuntime|FATAL EXCEPTION|chromium' emulator-clean-home-all.log > emulator-clean-home.log || true
cat emulator-clean-home.log
CLEAN_HOME_CHECK=1
for marker in '"homeActive":true' '"bootReady":true' '"characterPresent":false' '"preserveMarker":""'; do
  if ! grep -Fq "$marker" emulator-clean-home.log; then echo "CLEAN_HOME_CHECK_MISSING=$marker"; CLEAN_HOME_CHECK=0; fi
done
if [ "$HOME_CHECK" -ne 1 ] || [ "$CLEAN_HOME_CHECK" -ne 1 ]; then
  echo "HOME_BOOT_CHECK_FAILED upgrade=$HOME_CHECK clean=$CLEAN_HOME_CHECK"
  exit 1
fi
