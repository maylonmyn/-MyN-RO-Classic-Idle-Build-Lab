const fs=require('fs');
const java=fs.readFileSync('MainActivity.java','utf8');
const gradle=fs.readFileSync('app/build.gradle','utf8');
const html=fs.readFileSync('index.html','utf8');
const sw=fs.readFileSync('sw.js','utf8');
function ok(condition,message){if(!condition)throw new Error(message);console.log('OK:',message);}
ok(java.includes('cleanupObsoleteAppFiles();'),'migração segura executada ao iniciar');
ok(java.includes('deleteCacheContents(getCacheDir())'),'cache privado temporário removido');
ok(java.includes('deleteCacheContents(externalCache)'),'cache externo temporário removido');
ok(java.includes('webView.clearCache(true)'),'cache HTTP do WebView limpo');
ok(!/getFilesDir\\(\\).*delete|deleteDatabase\\(|deleteSharedPreferences\\(|localStorage\\.clear|\.clearCache\\(true\\).*DOM/i.test(java),'nenhuma rotina apaga dados persistentes');
ok(java.includes('Nunca tocar em filesDir, databases, shared_prefs'),'proteção explícita dos dados persistentes');
ok(html.includes("myn_characters_v1") || fs.readFileSync('myn-backup-enhancements.js','utf8').includes("myn_characters_v1"),'chave de personagens reconhecida pelo app');
ok(sw.includes('myn-rocl-buildlab-v13'),'cache do service worker versionado');
ok(gradle.includes("versionName '1.4.9'") && gradle.includes('versionCode 23'),'versão Android 1.4.9 configurada');
console.log('Migração segura validada.');
