(function(){
'use strict';
const CURRENT_VERSION='2.1.2';
const REPO='maylonmyn/-MyN-RO-Classic-Idle-Build-Lab';
const API='https://api.github.com/repos/'+REPO+'/releases/latest';
const DATA_BRANCH='myn/ui-ro-classic-redesign';
const RAW='https://raw.githubusercontent.com/'+REPO+'/'+DATA_BRANCH+'/';
const $=id=>document.getElementById(id);
const status=$('updateStatus'),details=$('updateDetails'),download=$('downloadUpdateBtn'),check=$('checkUpdatesBtn');
const catalogStatus=$('catalogUpdateStatus'),catalogDetails=$('catalogUpdateDetails'),sync=$('syncCatalogBtn');
let apk={url:'',digest:''};
function dateBR(value){const d=new Date(value);return Number.isNaN(d.getTime())?'Data não informada':d.toLocaleString('pt-BR',{dateStyle:'medium',timeStyle:'short'});}
function versionParts(value){return String(value||'').replace(/^v/i,'').split(/[.+-]/).map(x=>parseInt(x,10)||0);}
function newer(remote,local){const a=versionParts(remote),b=versionParts(local);for(let i=0;i<Math.max(a.length,b.length);i++){if((a[i]||0)>(b[i]||0))return true;if((a[i]||0)<(b[i]||0))return false;}return false;}
function esc(s){return String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function openDB(){return new Promise((resolve,reject)=>{let settled=false;const req=indexedDB.open('myn-roclassic-updates',1);const timer=setTimeout(()=>{if(!settled){settled=true;reject(new Error('IndexedDB demorou mais de 4 segundos para abrir; usando a base local do APK.'));}},4000);req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('catalog'))req.result.createObjectStore('catalog');};req.onsuccess=()=>{clearTimeout(timer);if(settled){try{req.result.close();}catch(e){}return;}settled=true;resolve(req.result);};req.onerror=()=>{clearTimeout(timer);if(!settled){settled=true;reject(req.error||new Error('IndexedDB indisponível'));}};req.onblocked=()=>{clearTimeout(timer);if(!settled){settled=true;reject(new Error('IndexedDB bloqueado por outra conexão; usando a base local do APK.'));}};});}
async function getCatalog(){
 let stored=null;
 try{const db=await openDB();stored=await new Promise((resolve,reject)=>{let done=false;const finish=(fn,value)=>{if(done)return;done=true;clearTimeout(timer);try{db.close();}catch(e){}fn(value);};const timer=setTimeout(()=>finish(reject,new Error('Leitura do catálogo salvo excedeu 4 segundos.')),4000);let tx;try{tx=db.transaction('catalog','readonly');const req=tx.objectStore('catalog').get('catalogo_lab');req.onsuccess=()=>finish(resolve,req.result||null);req.onerror=()=>finish(reject,req.error||new Error('Falha ao ler catálogo salvo'));tx.onabort=()=>finish(reject,tx.error||new Error('Leitura do catálogo cancelada'));}catch(error){finish(reject,error);}});}
 catch(e){console.warn('Catálogo atualizado do dispositivo indisponível:',e);return null;}
 if(!stored)return null;
 try{validateCatalog(stored.manifesto,stored);}catch(error){console.warn('Catálogo armazenado inválido; usando o catálogo do APK.',error);return null;}
 try{
  // A comparação com o catálogo empacotado nunca pode bloquear a abertura do app.
  // Em WebView Android, requisições de assets podem ficar pendentes em instalações atualizadas.
  const controller=typeof AbortController!=='undefined'?new AbortController():null;
  const timer=controller?setTimeout(()=>controller.abort(),5000):null;
  let response;
  try{response=await fetch('./catalogo_lab.json',{cache:'no-store',...(controller?{signal:controller.signal}:{})});}
  finally{if(timer)clearTimeout(timer);}
  if(!response.ok)return stored;
  const bundled=await response.json(),savedVersion=Number(stored.manifesto?.conteudoVersion)||0,bundledVersion=Number(bundled.manifesto?.conteudoVersion)||0;
  const savedDate=Date.parse(stored.manifesto?.geradoEm||'')||0,bundledDate=Date.parse(bundled.manifesto?.geradoEm||'')||0;
  return savedVersion>bundledVersion||(savedVersion===bundledVersion&&savedDate>bundledDate)?stored:null;
 }catch(e){console.warn('Não foi possível comparar o catálogo armazenado com o pacote; mantendo o catálogo salvo:',e);return stored;}
}
async function saveCatalog(value){const db=await openDB();await new Promise((resolve,reject)=>{const tx=db.transaction('catalog','readwrite');tx.objectStore('catalog').put(value,'catalogo_lab');tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error||new Error('Falha ao gravar catálogo'));tx.onabort=()=>reject(tx.error||new Error('Gravação cancelada'));});db.close();}
async function fetchJson(url,label){let r;const controller=typeof AbortController!=='undefined'?new AbortController():null;const timer=controller?setTimeout(()=>controller.abort(),15000):null;try{r=await fetch(url,{method:'GET',mode:'cors',credentials:'omit',cache:'no-store',headers:{Accept:'application/json'},...(controller?{signal:controller.signal}:{})});}catch(e){if(e?.name==='AbortError')throw new Error('A consulta ao GitHub ('+label+') excedeu 15 segundos. Verifique a conexão e tente novamente.');throw new Error('Falha de conexão com o GitHub ('+label+'). Verifique a internet, DNS ou bloqueio de rede do Android.');}finally{if(timer)clearTimeout(timer);}if(!r.ok){if(r.status===404&&label==='GitHub Releases')throw new Error('Conexão com o GitHub funcionando, mas ainda não existe uma Release publicada com APK. A atualização do catálogo continua disponível na aba de conteúdo.');if(r.status===403||r.status===429)throw new Error('GitHub limitou temporariamente as consultas (HTTP '+r.status+'). Tente novamente mais tarde.');throw new Error(label+' — HTTP '+r.status);}try{return await r.json();}catch(e){throw new Error(label+' respondeu em formato inválido.');}}
function validateCatalog(manifest,all){
 if(!manifest||!all||!all.manifesto)throw new Error('Manifesto ou catálogo ausente.');
 const m=all.manifesto;
 if(String(m.rev)!==String(manifest.rev)||Number(m.conteudoVersion)!==Number(manifest.conteudoVersion)||String(m.geradoEm)!==String(manifest.geradoEm))throw new Error('O manifesto e o catálogo não pertencem à mesma revisão.');
 const required={itens:'itens',skills:'skills',classes:'classes',monstros:'monstros',mapas:'mapas',builds:'builds',montagens:'montagens'};
 for(const [key,field] of Object.entries(required)){if(!Array.isArray(all[key]?.[field]))throw new Error('Estrutura inválida em '+key+'.');const expected=Number(manifest.contagens?.[key]);if(Number.isFinite(expected)&&expected!==all[key][field].length)throw new Error('Contagem divergente em '+key+': esperado '+expected+', recebido '+all[key][field].length+'.');}
 if(all.itens.itens.length<100||all.skills.skills.length<50||all.classes.classes.length<10)throw new Error('Catálogo incompleto; a versão anterior foi preservada.');
 return true;
}
async function syncCatalog(){
 if(!sync||!catalogStatus)return;
 sync.disabled=true;catalogStatus.textContent='Consultando manifesto e catálogo mais recente no GitHub…';catalogDetails.innerHTML='';
 try{
  const stamp=Date.now();
  const manifest=await fetchJson(RAW+'manifesto.json?check='+stamp,'Manifesto');
  const local=window.MYN_CATALOG_META||{};
  catalogDetails.innerHTML='<div class="listitem"><b>GitHub · conteúdo v'+esc(manifest.conteudoVersion)+'</b><div class="tiny">Revisão: '+esc(manifest.rev)+' · Gerado em: '+esc(dateBR(manifest.geradoEm))+'</div></div><div class="listitem"><b>Instalado neste dispositivo</b><div class="tiny">Conteúdo v'+esc(local.conteudoVersion??'—')+' · Revisão: '+esc(local.rev||'pacote original')+' · Gerado em: '+esc(dateBR(local.geradoEm))+'</div></div>';
  const same=String(local.rev||'')===String(manifest.rev||'')&&Number(local.conteudoVersion)===Number(manifest.conteudoVersion);
  if(same){catalogStatus.textContent='A base já está atualizada. Nenhum arquivo precisou ser substituído.';return;}
  if(Number(manifest.conteudoVersion)<Number(local.conteudoVersion||0)){catalogStatus.textContent='O GitHub apresentou uma versão de conteúdo mais antiga. Atualização bloqueada para evitar regressão.';return;}
  catalogStatus.textContent='Baixando catálogo completo (aproximadamente 7 MB)…';
  const all=await fetchJson(RAW+'catalogo_lab.json?check='+stamp,'Catálogo');
  validateCatalog(manifest,all);
  await saveCatalog(all);
  catalogStatus.textContent='Base atualizada e validada com sucesso. Recarregando os dados do aplicativo…';
  window.MYN_CATALOG_META=all.manifesto;
  if(typeof window.loadData==='function')await window.loadData();
  catalogDetails.innerHTML+='<div class="okbox">Atualizado para conteúdo v'+esc(manifest.conteudoVersion)+' · revisão '+esc(manifest.rev)+' · '+esc(dateBR(manifest.geradoEm))+'.</div>';
  catalogStatus.textContent='Tudo certo! A nova base está ativa neste dispositivo.';
 }catch(e){catalogStatus.textContent='Não foi possível atualizar a base: '+(e.message||'erro inesperado')+'. A versão anterior foi preservada.';}
 finally{sync.disabled=false;}
}
if(sync)sync.addEventListener('click',syncCatalog);
if(check&&status){
 check.addEventListener('click',async()=>{
  check.disabled=true;download?.classList.add('hidden');apk={url:'',digest:''};status.textContent='Conectando ao GitHub e consultando as versões publicadas…';details.innerHTML='';
  try{
   const release=await fetchJson(API,'GitHub Releases');
   const tag=String(release.tag_name||'').replace(/^v/i,''),asset=(release.assets||[]).find(a=>/\.apk$/i.test(a.name||''));
   details.innerHTML='<div class="listitem"><b>Versão publicada: '+esc(tag||'não identificada')+'</b><div class="tiny">Data: '+esc(dateBR(release.published_at||release.created_at))+'</div><div class="tiny">Release: '+esc(release.name||release.tag_name||'MyN Build Lab')+'</div></div><div class="listitem"><b>Novidades</b><div class="tiny" style="white-space:pre-wrap">'+esc(release.body||'Sem descrição publicada.')+'</div></div>';
   if(newer(tag,CURRENT_VERSION)){
    if(!asset)throw new Error('Há uma versão nova, mas a publicação não contém APK.');
    if(!asset.digest||!/^sha256:[a-f0-9]{64}$/i.test(asset.digest))throw new Error('O APK publicado ainda não tem SHA-256 verificável. Download bloqueado por segurança.');
    apk={url:asset.browser_download_url,digest:asset.digest.substring(7)};
    status.textContent='Nova versão disponível: '+tag+'. O arquivo será validado antes de abrir o instalador.';
    download?.classList.remove('hidden');
   }else status.textContent='Seu aplicativo está atualizado. Versão instalada: '+CURRENT_VERSION+'.';
  }catch(error){status.textContent=error.message||'Não foi possível consultar o GitHub. Verifique sua conexão.';}
  finally{check.disabled=false;}
 });
}
if(download)download.addEventListener('click',()=>{
 if(!apk.url||!apk.digest)return;
 if(window.AndroidUpdater&&typeof window.AndroidUpdater.startUpdateDownload==='function'){
  status.textContent='Solicitando download seguro ao Android…';
  window.AndroidUpdater.startUpdateDownload(apk.url,apk.digest);
 }else status.textContent='Para validar o SHA-256 e preparar a instalação, use a versão APK do MyN. Nenhum download externo foi iniciado.';
});
window.MyNCatalogUpdater={getCatalog,syncCatalog,repository:REPO,dataBranch:DATA_BRANCH};
window.checkMyNUpdates=()=>{if(check)check.click();};
})();