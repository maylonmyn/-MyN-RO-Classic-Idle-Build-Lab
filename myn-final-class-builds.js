/* MyN final class presets: merge into the APK's bundled catalog without touching character storage. */
(function(){
'use strict';
let payloadPromise=null;
async function mergeFinalClassBuilds(){
 const db=window.DB;
 if(!db||!Array.isArray(db.builds)||!Array.isArray(db.montagens)||!db.builds.length)return;
 try{
  if(!payloadPromise)payloadPromise=fetch('./myn-final-class-builds.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw new Error('Não foi possível carregar as builds finais.');return r.json();});
  const pack=await payloadPromise;
  let changed=false;
  for(const build of (Array.isArray(pack.builds)?pack.builds:[])){
   const i=db.builds.findIndex(x=>x.id===build.id);
   if(i<0){db.builds.push(build);changed=true;}else if(db.builds[i].rev!==pack.rev){db.builds[i]=build;changed=true;}
  }
  for(const phase of (Array.isArray(pack.montagens)?pack.montagens:[])){
   const i=db.montagens.findIndex(x=>x.build===phase.build&&x.fase===phase.fase);
   if(i<0){db.montagens.push(phase);changed=true;}else if(db.montagens[i].rev!==pack.rev){db.montagens[i]=phase;changed=true;}
  }
  if(changed){
   if(typeof window.renderClassPresets==='function')window.renderClassPresets();
   const buildClass=document.getElementById('buildClass');if(buildClass&&typeof buildClass.onchange==='function')buildClass.onchange();
   const calcClass=document.getElementById('calcClass');if(calcClass&&typeof calcClass.onchange==='function')calcClass.onchange();
   const status=document.getElementById('dbstatus');if(status)status.textContent+=' · builds finais por classe carregadas';
  }
 }catch(error){console.warn('MyN builds finais:',error);}
}
const status=document.getElementById('dbstatus');
if(status&&window.MutationObserver)new MutationObserver(mergeFinalClassBuilds).observe(status,{childList:true,characterData:true,subtree:true});
mergeFinalClassBuilds();
})();
