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

# Add only a CI test character to the old APK's local HTML; package/version remain 2.1.2.
mkdir -p old-apk/fixture/assets/www
unzip -p old-apk/app-debug.apk assets/www/index.html > old-apk/fixture/assets/www/index.html
python3 - <<'PY'
from pathlib import Path
p=Path('old-apk/fixture/assets/www/index.html')
html=p.read_text(encoding='utf-8')
seed="""<script>(function(){try{var p={name:'MyN Upgrade Test',class:'Lord_Knight',level:75,joblevel:50,hp:0,sp:0,zeny:0,goal:'Subir de nível',mode:'Solo',stats:{str:{base:1,bonus:0},agi:{base:1,bonus:0},vit:{base:1,bonus:0},int:{base:1,bonus:0},dex:{base:1,bonus:0},luk:{base:1,bonus:0}},equips:'',skills:'',notes:'upgrade-smoke'};var a=JSON.parse(localStorage.getItem('myn_characters_v1')||'[]');if(!Array.isArray(a))a=[];var i=a.findIndex(function(x){return x&&x.name===p.name;});if(i>=0)a[i]=p;else a.push(p);localStorage.setItem('myn_characters_v1',JSON.stringify(a));localStorage.setItem('myn_active_nick',p.name);localStorage.setItem('rocl_char',JSON.stringify(p));localStorage.setItem('myn_smoke_preserve_marker','created-before-update');if(window.AndroidSmoke)window.AndroidSmoke.recordTap('SEED_OK','home');}catch(e){if(window.AndroidSmoke)window.AndroidSmoke.recordTap('SEED_FAIL:'+String(e),'home');}})();</script>"""
if '</body>' not in html:
    raise SystemExit('Old APK index.html has no body close marker')
p.write_text(html.replace('</body>',seed+'</body>',1),encoding='utf-8')
PY
cp old-apk/app-debug.apk old-apk/app-debug-fixture-unsigned.apk
zip -q -d old-apk/app-debug-fixture-unsigned.apk 'assets/www/index.html' 'META-INF/*.RSA' 'META-INF/*.SF' 'META-INF/*.MF' || true
(cd old-apk/fixture && zip -q -u ../app-debug-fixture-unsigned.apk assets/www/index.html)
"$BUILD_TOOLS/zipalign" -f -p 4 old-apk/app-debug-fixture-unsigned.apk old-apk/app-debug-fixture-aligned.apk
"$BUILD_TOOLS/apksigner" sign --ks debug-key/debug.keystore --ks-pass pass:android --key-pass pass:android --out old-apk/app-debug-fixture.apk old-apk/app-debug-fixture-aligned.apk
FIXTURE_CERT=$("$BUILD_TOOLS/apksigner" verify --print-certs old-apk/app-debug-fixture.apk | awk -F': ' '/Signer #1 certificate SHA-256 digest/ {print $2;exit}' | tr -d ':' | tr '[:upper:]' '[:lower:]')
NEW_CERT=$("$BUILD_TOOLS/apksigner" verify --print-certs app-debug.apk | awk -F': ' '/Signer #1 certificate SHA-256 digest/ {print $2;exit}' | tr -d ':' | tr '[:upper:]' '[:lower:]')
if [ "$FIXTURE_CERT" != "$KEY_CERT" ] || [ "$NEW_CERT" != "$KEY_CERT" ]; then
  echo "Signing certificate changed between 2.1.2 and 2.1.3."
  echo "KEY_CERT=$KEY_CERT FIXTURE_CERT=$FIXTURE_CERT NEW_CERT=$NEW_CERT"
  exit 1
fi
echo "MYN_SIGNATURE_MATCH=$KEY_CERT"
adb install old-apk/app-debug-fixture.apk
adb logcat -c
adb shell am start -n br.com.myn.roclassicidle/.MainActivity --ez myn_smoke_home true
elapsed=0
while [ "$elapsed" -lt 60 ]; do
  adb logcat -d -v time > emulator-old-home-all.log
  if grep -q 'target=SEED_OK' emulator-old-home-all.log; then break; fi
  sleep 2
  elapsed=$((elapsed + 2))
done
grep -q 'target=SEED_OK' emulator-old-home-all.log || { cat emulator-old-home-all.log; echo "Could not seed old-version localStorage fixture"; exit 1; }
echo "MYN_OLD_DATA_SEEDED"
adb shell am force-stop br.com.myn.roclassicidle
adb install -r app-debug.apk
echo "MYN_UPGRADE_IN_PLACE_INSTALLED"
adb logcat -c
adb shell am start -n br.com.myn.roclassicidle/.MainActivity --ez myn_smoke_home true --ez myn_smoke_expect_character true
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
for marker in '"homeActive":true' '"activePage":"home"' '"modalOpen":false' '"wikiAvailable":true' '"bootReady":true' '"goAvailable":true' '"populateSelectsAvailable":true' '"getCharAvailable":true' '"saveCharAvailable":true' '"clearCharAvailable":true' '"navCount":5' '"characterPresent":true' '"preserveMarker":"created-before-update"'; do
  if ! grep -Fq "$marker" emulator-home.log; then echo "HOME_CHECK_MISSING=$marker"; HOME_CHECK=0; fi
done
# Tap the five bottom-navigation destinations through Android input (real touch events).
SIZE=$(adb shell wm size | awk -F': ' '/(Override|Physical) size:/{v=$2} END{gsub("\r","",v);print v}')
DPI=$(adb shell wm density | awk -F': ' '/(Override|Physical) density:/{v=$2} END{gsub("\r","",v);print v}')
[ -n "$SIZE" ] || { echo "Could not read emulator screen size"; exit 1; }
[ -n "$DPI" ] || DPI=160
W=${SIZE%x*}; H=${SIZE#*x}
Y=$((H - (45 * DPI / 160)))
adb logcat -c
for IDX in 0 1 2 3 4; do
  X=$(((2 * IDX + 1) * W / 10))
  echo "TOUCH_TARGET index=$IDX x=$X y=$Y screen=${W}x${H} dpi=$DPI"
  adb shell input tap "$X" "$Y"
  sleep 1
done
adb logcat -d -v time > emulator-touch-all.log
grep 'MYN_TOUCH' emulator-touch-all.log > emulator-touch.log || true
cat emulator-touch.log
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
