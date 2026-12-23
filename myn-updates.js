(function(){
'use strict';
const CURRENT_VERSION='1.4.3';
const REPO='maylonmyn/-MyN-RO-Classic-Idle-Build-Lab';
const API='https://api.github.com/repos/'+REPO+'/releases/latest';
const $=id=>document.getElementById(id);
const status=$('updateStatus'),details=$('updateDetails'),download=$('downloadUpdateBtn'),check=$('checkUpdatesBtn');
if(!status||!check)return;
let apk={url:'',digest:''};
function dateBR(value){const d=new Date(value);return Number.isNaN(d.getTime())?'Data não informada':d.toLocaleString('pt-BR',{dateStyle:'medium',timeStyle:'short'});}
function versionParts(value){return String(value||'').replace(/^v/i,'').split(/[.+-]/).map(x=>parseInt(x,10)||0);}
function newer(remote,local){const a=versionParts(remote),b=versionParts(local);for(let i=0;i<Math.max(a.length,b.length);i++){if((a[i]||0)>(b[i]||0))return true;if((a[i]||0)<(b[i]||0))return false;}return false;}
function esc(s){return String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
async function checkUpdates(){
 check.disabled=true;download.classList.add('hidden');apk={url:'',digest:''};status.textContent='Consultando a versão mais recente no GitHub…';details.innerHTML='';
 try{
  const response=await fetch(API,{headers:{Accept:'application/vnd.github+json'},cache:'no-store'});
  if(response.status===404)throw new Error('Ainda não há uma versão publicada na área Releases do GitHub.');
  if(!response.ok)throw new Error('GitHub respondeu com HTTP '+response.status+'. Tente novamente.');
  const release=await response.json(),tag=String(release.tag_name||'').replace(/^v/i,'');
  const asset=(release.assets||[]).find(a=>/\.apk$/i.test(a.name||''));
  const published=release.published_at||release.created_at;
  details.innerHTML='<div class="listitem"><b>Versão publicada: '+esc(tag||'não identificada')+'</b><div class="tiny">Data: '+esc(dateBR(published))+'</div><div class="tiny">Release: '+esc(release.name||release.tag_name||'MyN Build Lab')+'</div></div><div class="listitem"><b>Novidades</b><div class="tiny" style="white-space:pre-wrap">'+esc(release.body||'Sem descrição publicada.')+'</div></div>';
  if(newer(tag,CURRENT_VERSION)){
   if(!asset)throw new Error('Há uma versão nova, mas a publicação não contém APK.');
   if(!asset.digest||!/^sha256:[a-f0-9]{64}$/i.test(asset.digest))throw new Error('O APK publicado ainda não tem SHA-256 verificável. Download bloqueado por segurança.');
   apk={url:asset.browser_download_url,digest:asset.digest.substring(7)};
   status.textContent='Nova versão disponível: '+tag+'. O arquivo será validado antes de abrir o instalador.';
   download.classList.remove('hidden');
  }else status.textContent='Seu aplicativo está atualizado. Versão instalada: '+CURRENT_VERSION+'.';
 }catch(error){status.textContent=error.message||'Não foi possível consultar o GitHub. Verifique sua conexão.';}
 finally{check.disabled=false;}
}
check.addEventListener('click',checkUpdates);
download.addEventListener('click',()=>{
 if(!apk.url||!apk.digest)return;
 if(window.AndroidUpdater&&typeof window.AndroidUpdater.startUpdateDownload==='function'){
  status.textContent='Solicitando download seguro ao Android…';
  window.AndroidUpdater.startUpdateDownload(apk.url,apk.digest);
 }else{
  status.textContent='Instalação integrada disponível somente no APK Android. Abrindo o arquivo no navegador.';
  window.open(apk.url,'_blank','noopener');
 }
});
window.checkMyNUpdates=checkUpdates;
})();