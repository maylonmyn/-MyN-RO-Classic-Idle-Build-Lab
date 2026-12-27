package br.com.myn.roclassicidle;

import android.annotation.SuppressLint;
import android.app.DownloadManager;
import android.content.ActivityNotFoundException;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.database.Cursor;
import android.net.Uri;
import android.os.Bundle;
import android.os.Environment;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;
import android.util.Log;
import android.view.MotionEvent;
import android.webkit.ConsoleMessage;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import androidx.activity.OnBackPressedCallback;
import androidx.activity.ComponentActivity;
import androidx.core.view.WindowCompat;
import androidx.core.content.FileProvider;
import androidx.webkit.WebViewAssetLoader;
import java.io.File;
import java.io.FileInputStream;
import java.security.MessageDigest;
import java.util.Locale;

public class MainActivity extends ComponentActivity {
    private WebView webView;
    private ValueCallback<Uri[]> fileCallback;
    private boolean fileChooserActive = false;
    private static final int FILE_CHOOSER = 901;
    private static final int UNKNOWN_SOURCES = 902;
    private long pendingDownloadId = -1;
    private File pendingInstallFile;
    private String pendingDigest;
    private DownloadManager downloadManager;
    private BroadcastReceiver downloadReceiver;

    @Override public boolean dispatchTouchEvent(MotionEvent event) {
        Intent intent=getIntent();
        boolean smoke=intent!=null&&(intent.getBooleanExtra("myn_smoke_home",false)||intent.getBooleanExtra("myn_smoke",false));
        if(smoke&&(event.getActionMasked()==MotionEvent.ACTION_DOWN||event.getActionMasked()==MotionEvent.ACTION_UP)) {
            Log.i("MYN_NATIVE_TOUCH","action="+(event.getActionMasked()==MotionEvent.ACTION_DOWN?"down":"up")+" x="+Math.round(event.getX())+" y="+Math.round(event.getY()));
        }
        return super.dispatchTouchEvent(event);
    }

    @SuppressLint({"SetJavaScriptEnabled","UnspecifiedRegisterReceiverFlag"})
    @Override public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        boolean clearWebViewCache = cleanupObsoleteAppFiles(); // Limpeza temporária somente na primeira abertura da versão.
        WindowCompat.setDecorFitsSystemWindows(getWindow(), true);
        getWindow().setStatusBarColor(android.graphics.Color.rgb(11,18,32));
        getWindow().setNavigationBarColor(android.graphics.Color.rgb(11,18,32));
        downloadManager = (DownloadManager)getSystemService(DOWNLOAD_SERVICE);
        downloadReceiver = new BroadcastReceiver() {
            @Override public void onReceive(Context context, Intent intent) {
                if (!DownloadManager.ACTION_DOWNLOAD_COMPLETE.equals(intent.getAction())) return;
                long id = intent.getLongExtra(DownloadManager.EXTRA_DOWNLOAD_ID, -1);
                if (id != pendingDownloadId) return;
                DownloadManager.Query q = new DownloadManager.Query().setFilterById(id);
                try (Cursor c = downloadManager.query(q)) {
                    if (c == null || !c.moveToFirst()) { updateMessage("Não foi possível localizar o download."); return; }
                    int status = c.getInt(c.getColumnIndexOrThrow(DownloadManager.COLUMN_STATUS));
                    if (status != DownloadManager.STATUS_SUCCESSFUL) { updateMessage("Download não concluído. Verifique a conexão e tente novamente."); return; }
                    String path = c.getString(c.getColumnIndexOrThrow(DownloadManager.COLUMN_LOCAL_URI));
                    Uri local = Uri.parse(path);
                    File file = new File(local.getPath());
                    if (!file.isFile() || !verifySha256(file, pendingDigest)) {
                        file.delete(); updateMessage("Falha na validação SHA-256. O APK foi descartado."); return;
                    }
                    pendingInstallFile = file;
                    openInstallerIfAllowed();
                } catch (Exception e) {
                    Log.e("MYN_UPDATE", "Falha ao preparar APK", e);
                    updateMessage("Erro ao preparar instalação: " + e.getMessage());
                }
            }
        };
        IntentFilter filter = new IntentFilter(DownloadManager.ACTION_DOWNLOAD_COMPLETE);
        if (android.os.Build.VERSION.SDK_INT >= 33) registerReceiver(downloadReceiver, filter, Context.RECEIVER_NOT_EXPORTED);
        else registerReceiver(downloadReceiver, filter);

        Log.i("MYN_BOOT","onCreate before WebView construction");
        webView = new WebView(this);
        Log.i("MYN_BOOT","WebView constructed");
        if (clearWebViewCache) webView.clearCache(true); // Limpa cache HTTP uma vez; preserva DOM Storage/localStorage.
        setContentView(webView);
        webView.setOnTouchListener((view,event)->{ Intent intent=getIntent(); boolean smoke=intent!=null&&(intent.getBooleanExtra("myn_smoke_home",false)||intent.getBooleanExtra("myn_smoke",false)); if(smoke&&(event.getActionMasked()==MotionEvent.ACTION_DOWN||event.getActionMasked()==MotionEvent.ACTION_UP)){ int x=Math.round(event.getX()), y=Math.round(event.getY()); Log.i("MYN_WEBVIEW_TOUCH","action="+(event.getActionMasked()==MotionEvent.ACTION_DOWN?"down":"up")+" x="+x+" y="+y+" view="+view.getWidth()+"x"+view.getHeight()); if(event.getActionMasked()==MotionEvent.ACTION_UP) webView.evaluateJavascript("(function(){var n=document.querySelector('#nav'),r=n?n.getBoundingClientRect():null,e=document.elementFromPoint("+x+","+y+");var overlays=[].slice.call(document.querySelectorAll('body *')).filter(function(el){var s=getComputedStyle(el),b=el.getBoundingClientRect();return s.display!=='none'&&s.visibility!=='hidden'&&Number(s.opacity)>0&&b.width>0&&b.height>0&&(s.position==='fixed'||s.position==='absolute')&&(Number(s.zIndex)||0)>=10&&b.bottom>0&&b.top<innerHeight;}).slice(-20).map(function(el){var b=el.getBoundingClientRect(),s=getComputedStyle(el);return {tag:el.tagName,id:el.id,cls:String(el.className||'').slice(0,60),z:s.zIndex,pointer:s.pointerEvents,top:Math.round(b.top),bottom:Math.round(b.bottom)};});return JSON.stringify({probe:!!window.__mynTouchProbe,innerWidth:innerWidth,innerHeight:innerHeight,navRect:r?{top:r.top,bottom:r.bottom,left:r.left,right:r.right}:null,hit:e?{tag:e.tagName,id:e.id,cls:String(e.className||'').slice(0,80)}:null,navButton:!!(e&&e.closest&&e.closest('#nav button[data-page]')),bodyClasses:document.body.className,dialogs:[].slice.call(document.querySelectorAll('[aria-modal=true],dialog[open],.modal.open,.overlay.open,.popup.open,[data-myn-transient-overlay=true]')).map(function(el){return {id:el.id,cls:String(el.className||''),display:getComputedStyle(el).display,visibility:getComputedStyle(el).visibility,pointer:getComputedStyle(el).pointerEvents};}),topLayers:overlays});})()",value->Log.i("MYN_WEBVIEW_HIT",value)); } return false; });
        Log.i("MYN_BOOT","WebView attached to activity");
        WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this)).build();
        if (android.os.Build.VERSION.SDK_INT >= 24) {
            android.webkit.ServiceWorkerController.getInstance().setServiceWorkerClient(new android.webkit.ServiceWorkerClient() {
                @Override public android.webkit.WebResourceResponse shouldInterceptRequest(android.webkit.WebResourceRequest request) {
                    android.webkit.WebResourceResponse response=loader.shouldInterceptRequest(request.getUrl());
                    String path=request.getUrl().getPath();
                    if(path!=null&&path.endsWith(".json")) Log.i("MYN_SW_ASSET","path="+path+" response="+(response==null?"null":"asset"));
                    return response;
                }
            });
            Log.i("MYN_SW","WebViewAssetLoader conectado ao Service Worker");
        }
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(true);
        settings.setMediaPlaybackRequiresUserGesture(true);
        settings.setSupportZoom(true);
        settings.setBuiltInZoomControls(true);
        settings.setDisplayZoomControls(false);
        webView.addJavascriptInterface(new AndroidUpdater(), "AndroidUpdater");
        webView.addJavascriptInterface(new AndroidSmoke(), "AndroidSmoke");
        webView.setWebViewClient(new WebViewClient() {
            @Override public android.webkit.WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) { android.webkit.WebResourceResponse response=loader.shouldInterceptRequest(request.getUrl()); String path=request.getUrl().getPath(); if(request.isForMainFrame()) Log.i("MYN_ASSET","main-frame request url="+request.getUrl()+" response="+(response==null?"null":"status="+response.getStatusCode()+" mime="+response.getMimeType())); else if(path!=null&&path.endsWith(".json")) Log.i("MYN_ASSET","json request url="+request.getUrl()+" response="+(response==null?"null":"status="+response.getStatusCode()+" mime="+response.getMimeType())); return response; }
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri=request.getUrl();
                if ("https".equals(uri.getScheme()) && !"appassets.androidplatform.net".equals(uri.getHost())) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, uri)); } catch (ActivityNotFoundException ignored) {}
                    return true;
                }
                return false;
            }
            @Override public void onPageStarted(WebView view, String url, android.graphics.Bitmap favicon) {
                super.onPageStarted(view,url,favicon);
                Log.i("MYN_PAGE","started url="+url);
            }
            @Override public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view,url);
                boolean smokeHome=getIntent()!=null && getIntent().getBooleanExtra("myn_smoke_home",false);
                boolean smokeBuild=getIntent()!=null && getIntent().getBooleanExtra("myn_smoke",false);
                Log.i("MYN_PAGE","finished url="+url+" smokeHome="+smokeHome+" smokeBuild="+smokeBuild);
                if (smokeHome) view.evaluateJavascript("(function(){if(window.__mynTouchProbe)return;window.__mynTouchProbe=true;function describe(e){var t=e.target&&e.target.closest?e.target.closest('[data-page],button,[role=button],a'):e.target;var label=t?(t.id||t.getAttribute('data-page')||(t.textContent||'unknown').trim().slice(0,60)):'unknown';var p=document.querySelector('.page.active');if(window.AndroidSmoke)window.AndroidSmoke.recordEvent(e.type,String(label),p?p.id:'none',Math.round(e.clientX||0),Math.round(e.clientY||0));}['pointerdown','pointerup','touchstart','touchend'].forEach(function(type){document.addEventListener(type,describe,{capture:true,passive:true});});document.addEventListener('click',describe,{capture:false,passive:true});return 'touch-probe-ready events=pointerdown,pointerup,touchstart,touchend,click';})()", value -> Log.i("MYN_TOUCH","probe="+value));
            }
            @Override public boolean onRenderProcessGone(WebView view, android.webkit.RenderProcessGoneDetail detail) {
                Log.e("MYN_RENDERER_GONE","didCrash="+detail.didCrash()+" priorityAtExit="+detail.rendererPriorityAtExit()+" url="+view.getUrl());
                if(MainActivity.this.webView==view) MainActivity.this.webView=null;
                return true;
            }
            @Override public void onPageCommitVisible(WebView view,String url) {
                super.onPageCommitVisible(view,url);
                Log.i("MYN_PAGE","commit-visible url="+url);
            }
            @Override public void onReceivedError(WebView view,WebResourceRequest request,android.webkit.WebResourceError error) {
                super.onReceivedError(view,request,error);
                String path=request.getUrl().getPath(); if(request.isForMainFrame())Log.e("MYN_PAGE","main-frame error code="+error.getErrorCode()+" description="+error.getDescription()+" url="+request.getUrl()); else if(path!=null&&path.endsWith(".json"))Log.e("MYN_ASSET","JSON error code="+error.getErrorCode()+" description="+error.getDescription()+" url="+request.getUrl());
            }
            @Override public void onReceivedHttpError(WebView view,WebResourceRequest request,android.webkit.WebResourceResponse response) {
                super.onReceivedHttpError(view,request,response);
                String path=request.getUrl().getPath(); if(request.isForMainFrame())Log.e("MYN_PAGE","main-frame HTTP error status="+response.getStatusCode()+" url="+request.getUrl()); else if(path!=null&&path.endsWith(".json"))Log.e("MYN_ASSET","JSON HTTP error status="+response.getStatusCode()+" url="+request.getUrl());
            }
        });
        webView.setWebChromeClient(new WebChromeClient() {
            @Override public void onProgressChanged(WebView view,int newProgress) { Log.i("MYN_PROGRESS","progress="+newProgress+" url="+view.getUrl()); }
            @Override public boolean onConsoleMessage(ConsoleMessage message) {
                String text=message.message();
                if(text!=null&&text.startsWith("MYN_BOOT")) Log.i("MYN_BOOT",text+" @"+message.sourceId()+":"+message.lineNumber());
                else if(text!=null&&text.startsWith("MYN_HOME_STATE ")) Log.i("MYN_HOME_STATE",text.substring("MYN_HOME_STATE ".length()));
                else if(message.messageLevel()==ConsoleMessage.MessageLevel.ERROR) Log.e("MYN_JS",text+" @"+message.sourceId()+":"+message.lineNumber());
                return true;
            }
            @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if(fileCallback!=null)fileCallback.onReceiveValue(null);
                fileCallback=callback;
                fileChooserActive=true;
                try { startActivityForResult(params.createIntent(),FILE_CHOOSER); }
                catch(ActivityNotFoundException e){fileCallback=null;fileChooserActive=false;Toast.makeText(MainActivity.this,"Nenhum app disponível para selecionar imagem/arquivo.",Toast.LENGTH_LONG).show();return false;}
                return true;
            }
        });
        WebView.setWebContentsDebuggingEnabled((getApplicationInfo().flags & android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE)!=0);
        Log.i("MYN_PAGE","launching local app assets; smokeHome="+(getIntent()!=null && getIntent().getBooleanExtra("myn_smoke_home",false)));
        Log.i("MYN_BOOT","loading local index.html");
        webView.loadUrl("https://appassets.androidplatform.net/assets/www/index.html?v=2.1.3");
        boolean smokeHome=getIntent()!=null && getIntent().getBooleanExtra("myn_smoke_home",false);
        boolean smokeBuild=getIntent()!=null && getIntent().getBooleanExtra("myn_smoke",false);
        if(smokeHome||smokeBuild) {
            // Poll independently of page callbacks so a stalled WebView is diagnosed instead of timing out silently.
            new Handler(Looper.getMainLooper()).postDelayed(() -> {
                if(webView!=null) {
                    if(smokeBuild){Log.i("MYN_SMOKE","independent functional smoke poll started");pollMyNSmoke(webView,0);}
                    else {Log.i("MYN_HOME","independent home smoke poll started");pollMyNHomeSmoke(webView,0);}
                }
            },1500);
        }
        getOnBackPressedDispatcher().addCallback(this,new OnBackPressedCallback(true){
            @Override public void handleOnBackPressed(){
                webView.evaluateJavascript("(function(){var m=document.querySelector('#mynBuildModal.open,[aria-modal=\"true\"].open,.modal.open,.overlay.open,.popup.open');if(m){var b=m.querySelector('button[aria-label=\"Fechar\"],button.close,#mynBuildClose');if(b)b.click();else{m.classList.remove('open');m.setAttribute('aria-hidden','true');document.body.classList.remove('myn-modal-open');}return 'closed';}return 'normal';})()", value -> {
                    if ("\"closed\"".equals(value)) return;
                    if(webView.canGoBack())webView.goBack();else finish();
                });
            }
        });
    }

    private class AndroidSmoke {
        @JavascriptInterface public void recordTap(String target,String activePage) {
            Log.i("MYN_TOUCH","tap target="+target+" activePage="+activePage);
        }
        @JavascriptInterface public void recordEvent(String type,String target,String activePage,int x,int y) {
            Log.i("MYN_TOUCH","event="+type+" target="+target+" activePage="+activePage+" xy="+x+","+y);
        }
    }

    private class AndroidUpdater {
        @JavascriptInterface public void startUpdateDownload(String url,String sha256) {
            runOnUiThread(() -> {
                try {
                    Uri uri=Uri.parse(url);
                    if(!"https".equals(uri.getScheme()) || !("github.com".equals(uri.getHost()) || "release-assets.githubusercontent.com".equals(uri.getHost()))) {
                        updateMessage("Origem do APK não autorizada."); return;
                    }
                    if(sha256==null || !sha256.matches("(?i)[a-f0-9]{64}")) { updateMessage("Hash SHA-256 inválido. Download bloqueado."); return; }
                    if(pendingDownloadId!=-1) downloadManager.remove(pendingDownloadId);
                    pendingDigest=sha256.toLowerCase(Locale.ROOT);
                    DownloadManager.Request request=new DownloadManager.Request(uri);
                    request.setTitle("Atualização MyN Build Lab");
                    request.setDescription("Baixando e validando o pacote Android…");
                    request.setMimeType("application/vnd.android.package-archive");
                    request.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
                    if (android.os.Build.VERSION.SDK_INT >= 24) request.setAllowedOverMetered(true);
                    request.setAllowedOverRoaming(false);
                    request.setDestinationInExternalFilesDir(MainActivity.this,Environment.DIRECTORY_DOWNLOADS,"myn-update.apk");
                    pendingDownloadId=downloadManager.enqueue(request);
                    updateMessage("Download iniciado. Você receberá uma notificação quando terminar.");
                } catch(Exception e) { updateMessage("Não foi possível iniciar o download: "+e.getMessage()); }
            });
        }
    }

    /**
     * Limpeza temporária única da versão 2.0.0.
     * Não apaga filesDir, bancos, preferências do usuário ou o armazenamento DOM do WebView.
     * A única preferência gravada é a flag técnica desta migração.
     */
    private boolean cleanupObsoleteAppFiles() {
        android.content.SharedPreferences migration = getSharedPreferences("myn_migration", MODE_PRIVATE);
        if (migration.getBoolean("cache_cleanup_2_0_done", false)) return false;
        try {
            deleteCacheContents(getCacheDir());
            File externalCache = getExternalCacheDir();
            if (externalCache != null) deleteCacheContents(externalCache);
            File downloads = getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS);
            File oldApk = downloads == null ? null : new File(downloads, "myn-update.apk");
            if (oldApk != null && oldApk.isFile()
                    && System.currentTimeMillis() - oldApk.lastModified() > 24L * 60L * 60L * 1000L) {
                oldApk.delete();
            }
            migration.edit().putBoolean("cache_cleanup_2_0_done", true).apply();
            Log.i("MYN_MIGRATION", "Limpeza temporária única concluída; dados dos personagens preservados.");
            return true;
        } catch (Exception e) {
            Log.w("MYN_MIGRATION", "Limpeza de cache parcial; dados persistentes preservados.", e);
            return false;
        }
    }
    private void deleteCacheContents(File dir) {
        if (dir == null || !dir.exists() || !dir.isDirectory()) return;
        File[] children = dir.listFiles();
        if (children == null) return;
        for (File child : children) {
            if (child.isDirectory()) deleteCacheContents(child);
            // Apaga somente conteúdo sob cacheDir/externalCacheDir.
            try { child.delete(); } catch (Exception ignored) {}
        }
    }

    private boolean verifySha256(File file,String expected) {
        try {
            MessageDigest md=MessageDigest.getInstance("SHA-256");
            try(FileInputStream in=new FileInputStream(file)){byte[] buf=new byte[8192];int n;while((n=in.read(buf))>0)md.update(buf,0,n);}
            StringBuilder out=new StringBuilder();for(byte b:md.digest())out.append(String.format(Locale.ROOT,"%02x",b));
            return out.toString().equalsIgnoreCase(expected);
        } catch(Exception e){Log.e("MYN_UPDATE","SHA-256 failed",e);return false;}
    }
    private void openInstallerIfAllowed() {
        if(pendingInstallFile==null)return;
        if(android.os.Build.VERSION.SDK_INT>=26 && !getPackageManager().canRequestPackageInstalls()) {
            updateMessage("Autorize a instalação de apps para este aplicativo na tela do Android.");
            Intent i=new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,Uri.parse("package:"+getPackageName()));
            try{startActivityForResult(i,UNKNOWN_SOURCES);}catch(ActivityNotFoundException e){updateMessage("Não foi possível abrir a autorização de instalação.");}
            return;
        }
        try {
            Uri content=FileProvider.getUriForFile(this,getPackageName()+".fileprovider",pendingInstallFile);
            Intent install=new Intent(Intent.ACTION_VIEW);
            install.setDataAndType(content,"application/vnd.android.package-archive");
            install.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(install);
            // O Android pode chamar onResume e onActivityResult ao retornar do instalador.
            // Limpar a referência antes de sair evita abrir o mesmo instalador repetidamente.
            pendingInstallFile = null;
            updateMessage("APK validado. Confirme a instalação na tela do Android.");
        } catch(Exception e){Log.e("MYN_UPDATE","Installer launch failed",e);updateMessage("Não foi possível abrir o instalador: "+e.getMessage());}
    }
    private void updateMessage(String message) {
        runOnUiThread(() -> {
            Toast.makeText(this,message,Toast.LENGTH_LONG).show();
            if(webView!=null)webView.evaluateJavascript("var s=document.getElementById('updateStatus');if(s)s.textContent="+org.json.JSONObject.quote(message)+";",null);
        });
    }
    @Override protected void onResume(){super.onResume();if(webView!=null&&!fileChooserActive)webView.post(()->webView.evaluateJavascript("if(window.resetTransientUI)window.resetTransientUI('android-resume');else if(window.closeTransientOverlays)window.closeTransientOverlays('android-resume');",null));if(pendingInstallFile!=null && (android.os.Build.VERSION.SDK_INT<26 || getPackageManager().canRequestPackageInstalls()))openInstallerIfAllowed();}
    private void pollMyNHomeSmoke(WebView view,int attempt) {
        Log.i("MYN_HOME","poll-start="+attempt);
        String js="(function(){var d=typeof DB!=='undefined'?DB:null;var active=document.querySelector('.page.active');var modal=document.getElementById('mynBuildModal');return {ready:!!(d&&d.builds&&d.builds.length&&window.__MYN_BOOT_STAGE==='ready'),bootReady:window.__MYN_BOOT_STAGE==='ready',bootStage:window.__MYN_BOOT_STAGE||'missing',goAvailable:typeof window.go==='function',populateSelectsAvailable:typeof window.populateSelects==='function',getCharAvailable:typeof window.getChar==='function',saveCharAvailable:typeof window.saveChar==='function',clearCharAvailable:typeof window.clearChar==='function',navCount:document.querySelectorAll('#nav button[data-page]').length,readyState:document.readyState,activePage:active?active.id:null,homeActive:!!(active&&active.id==='home'),modalOpen:!!(modal&&modal.classList.contains('open')),title:document.title,status:document.getElementById('dbstatus')?.textContent||null,homeStatus:document.getElementById('homeDataStatus')?.textContent||null,wikiAvailable:typeof window.showWiki==='function',wikiGalleryCount:document.querySelectorAll('#wikiClassGallery .wiki-class-card').length,characterPresent:(document.getElementById('homeChar')?.textContent||'').includes('MyN Upgrade Test'),preserveMarker:localStorage.getItem('myn_smoke_preserve_marker')||''};})()";
        boolean expectCharacter=getIntent()!=null&&getIntent().getBooleanExtra("myn_smoke_expect_character",false);
        view.evaluateJavascript(js,value->{Log.i("MYN_HOME","poll="+attempt+" result="+value);boolean runtimeContract=value!=null&&value.contains("\"bootReady\":true")&&value.contains("\"goAvailable\":true")&&value.contains("\"populateSelectsAvailable\":true")&&value.contains("\"getCharAvailable\":true")&&value.contains("\"saveCharAvailable\":true")&&value.contains("\"clearCharAvailable\":true")&&value.contains("\"navCount\":5");boolean expectedData=!expectCharacter||(value!=null&&value.contains("\"characterPresent\":true")&&value.contains("\"preserveMarker\":\"created-before-update\""));if(value!=null&&value.contains("\"ready\":true")&&value.contains("\"homeActive\":true")&&value.contains("\"modalOpen\":false")&&value.contains("\"wikiAvailable\":true")&&runtimeContract&&expectedData)Log.i("MYN_HOME","HOME_OK "+value);else if(attempt>=60)Log.e("MYN_HOME","HOME_FAIL "+(value==null?"sem resposta do WebView":value));else { boolean posted=view.postDelayed(()->pollMyNHomeSmoke(view,attempt+1),1000); Log.i("MYN_HOME","poll-scheduled="+(attempt+1)+" posted="+posted); }});
    }
    private void pollMyNSmoke(WebView view,int attempt) {
        String js="(function(){var d=typeof DB!=='undefined'?DB:null;var detail=document.getElementById('mynBuildModalContent')||document.getElementById('buildDetail');if(d&&d.builds&&d.builds.length&&window.showBuild&&detail){var ready=!!(window.MyNBuildExperience&&window.MynGuidedBuild&&window.showWiki&&window.exportBackup&&window.runOCR&&window.MyNCatalogUpdater&&window.rankGear&&document.querySelector('#mynBuildExperience .mbe-tabs')&&document.querySelector('#mbeEden .mbe-caveat')&&document.getElementById('mynSkillList')&&document.getElementById('classPresets'));if(!ready)return {ready:false,status:document.getElementById('dbstatus')?.textContent};window.go('wiki');window.showBuild(d.builds[0].id);var wikiDetail=document.getElementById('wikiDetail');if(typeof window.showWiki==='function')window.showWiki('classes',1);var wikiDetailStructured=!!(wikiDetail&&wikiDetail.innerHTML.includes('Árvore de habilidades')&&!/<pre/i.test(wikiDetail.innerHTML));var wikiGalleryCount=document.querySelectorAll('#wikiClassGallery .wiki-class-card').length;var levelGate=typeof window.MynGuidedBuild?.gearEligibility==='function';var cs=document.getElementById('p_class');if(cs){cs.value='Lord_Knight';cs.dispatchEvent(new Event('change'));}var skills=document.getElementById('mynSkillList'),skillCount=skills?skills.querySelectorAll('.listitem').length:0;var slot=document.getElementById('gearSlot'),compat=document.getElementById('gearCompat'),hands=document.getElementById('gearHands'),query=document.getElementById('gearQuery'),gear=document.getElementById('gearResults');if(slot&&compat&&hands&&gear&&typeof window.rankGear==='function'){slot.value='arma';compat.value='all';hands.value='all';if(query)query.value='';window.rankGear();}var gearCount=gear?gear.querySelectorAll('.listitem').length:0;if(query&&gear&&typeof window.rankGear==='function'){query.value='Pilares';window.rankGear();var searchCount=gear.querySelectorAll('.listitem').length;query.value='';window.rankGear();}else var searchCount=0;return {ready:true,status:document.getElementById('dbstatus')?.textContent,builds:d.builds.length,classes:d.classes.length,presets:(document.getElementById('classPresets')?.innerHTML||'').length,detailLength:detail.innerHTML.length,detailHasPre:/<pre/i.test(detail.innerHTML),detailHasProgress:/Progressão completa/.test(detail.innerHTML),modalOpen:!!document.getElementById('mynBuildModal')?.classList.contains('open'),gearCount:gearCount,gearSearchCount:searchCount,skillCount:skillCount,backupExport:typeof window.exportBackup==='function',ocrFunction:typeof window.runOCR==='function',nativeUpdater:typeof AndroidUpdater!=='undefined'&&typeof AndroidUpdater.startUpdateDownload==='function',catalogUpdater:typeof window.MyNCatalogUpdater!=='undefined'&&typeof window.MyNCatalogUpdater.syncCatalog==='function',buildExperience:typeof window.MyNBuildExperience==='object',classTabs:!!document.querySelector('#mynBuildExperience .mbe-tabs'),finalTab:!!document.querySelector('#mynBuildExperience [data-tab=\"final\"]'),compareTab:!!document.querySelector('#mynBuildExperience [data-tab=\"compare\"]'),progressTab:!!document.querySelector('#mynBuildExperience [data-tab=\"progress\"]'),edenPlanner:!!document.getElementById('mbeEden'),wikiAvailable:typeof window.showWiki==='function',wikiDetailStructured:wikiDetailStructured,wikiGalleryCount:wikiGalleryCount,levelGate:levelGate,edenRewards:(function(){var l=document.getElementById('mbeEdenLevel');if(l){l.value='12';l.dispatchEvent(new Event('change'));}return document.querySelectorAll('#mbeEden [data-eden]').length;})(),edenCaveat:!!document.querySelector('#mbeEden .mbe-caveat')};}return {status:document.getElementById('dbstatus')?.textContent||'aguardando',ready:false};})()";
        view.evaluateJavascript(js,value->{if(value!=null&&value.contains("\"ready\":true"))Log.i("MYN_SMOKE",value);else if(attempt>=90)Log.e("MYN_SMOKE",value==null?"sem resposta do WebView":value);else new Handler(Looper.getMainLooper()).postDelayed(()->pollMyNSmoke(view,attempt+1),1000);});
    }
    @Override protected void onActivityResult(int requestCode,int resultCode,Intent data) {
        super.onActivityResult(requestCode,resultCode,data);
        if(requestCode==FILE_CHOOSER && fileCallback!=null){Uri[] result=WebChromeClient.FileChooserParams.parseResult(resultCode,data);fileCallback.onReceiveValue(result);fileCallback=null;fileChooserActive=false;}
        if(requestCode==UNKNOWN_SOURCES && (android.os.Build.VERSION.SDK_INT<26 || getPackageManager().canRequestPackageInstalls()))openInstallerIfAllowed();
    }
    @Override protected void onDestroy() {
        if(fileCallback!=null)fileCallback.onReceiveValue(null);
        if(downloadReceiver!=null)try{unregisterReceiver(downloadReceiver);}catch(Exception ignored){}
        if(webView!=null){webView.loadUrl("about:blank");webView.removeJavascriptInterface("AndroidUpdater");webView.destroy();}
        super.onDestroy();
    }
}