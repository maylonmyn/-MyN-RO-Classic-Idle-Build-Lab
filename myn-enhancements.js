/* MyN 1.4.7 — melhorias de usabilidade, OCR e seleção de equipamentos. */
(function(){
'use strict';
const $=id=>document.getElementById(id), arr=v=>Array.isArray(v)?v:[], num=v=>{const n=Number(v);return Number.isFinite(n)?n:0;};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const getChar=()=>{try{return JSON.parse(localStorage.getItem('rocl_char')||'null')}catch(_){return null}};
function prepare(image){
 const c=document.createElement('canvas'),scale=Math.max(0.3,Math.min(2,1600/Math.max(image.width,image.height)));
 c.width=Math.round(image.width*scale);c.height=Math.round(image.height*scale);
 const x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(image,0,0,c.width,c.height);
 const f=x.getImageData(0,0,c.width,c.height),d=f.data;
 for(let i=0;i<d.length;i+=4){const g=(d[i]*.299+d[i+1]*.587+d[i+2]*.114),v=Math.max(0,Math.min(255,(g-128)*1.45+128));d[i]=d[i+1]=d[i+2]=v;}
 x.putImageData(f,0,0);return c;
}
let mynEnhancementTesseractLoad=null;
async function ensureEnhancementTesseract(){
 if(window.Tesseract)return window.Tesseract;
 if(!mynEnhancementTesseractLoad)mynEnhancementTesseractLoad=new Promise((resolve,reject)=>{
  const script=document.createElement('script');
  script.src='https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
  script.onload=()=>window.Tesseract?resolve(window.Tesseract):reject(Error('Biblioteca OCR não inicializou'));
  script.onerror=()=>reject(Error('Não foi possível carregar a biblioteca OCR'));
  document.head.appendChild(script);
 });
 return mynEnhancementTesseractLoad;
}
window.runOCR=async function(){
 const image=window.mynSelectedImage||$('galleryInput')?.files?.[0]||$('imageInput')?.files?.[0],btn=$('ocrBtn');
 if(!image){$('ocrStatus').textContent='Selecione uma imagem primeiro.';return;}
 btn.disabled=true;let worker=null;
 try{
  $('ocrStatus').textContent='Melhorando a imagem para leitura…';
  const bitmap=await createImageBitmap(image),canvas=prepare(bitmap);bitmap.close?.();
  $('ocrStatus').textContent='Carregando reconhecedor…';
  const T=await ensureEnhancementTesseract();
  worker=await T.createWorker('por',1,{logger:m=>{if(m.status)$('ocrStatus').textContent=m.status+(m.progress?' · '+Math.round(m.progress*100)+'%':'');}});
  const result=await worker.recognize(canvas,{tessedit_pageseg_mode:6});
  $('ocrText').value=result.data.text||'';
  const confidence=Math.round(result.data.confidence||0);
  $('ocrStatus').textContent='Leitura concluída · confiança média '+confidence+'%. '+(confidence<65?'Revise cuidadosamente os campos.':'Confira os campos antes de aplicar.');
  if(window.extractOCR)window.extractOCR();
 }catch(e){$('ocrStatus').textContent='Falha no OCR: '+(e?.message||e)+'. Tente uma imagem mais nítida.';}
 finally{if(worker){try{await worker.terminate()}catch(_){}}btn.disabled=false;}
};
const originalRank=window.rankGear;
window.rankGear=function(){
 if(!window.DB||!DB.itens?.length){if(originalRank)originalRank();return;}
 const slot=$('gearSlot')?.value||'arma',cardSlot=$('gearCardSlot')?.value||'',q=($('gearQuery')?.value||'').trim().toLocaleLowerCase('pt-BR'),mode=$('gearMode')?.value||'damage',compat=$('gearCompat')?.value||'compatible';
 const ch=getChar(),classId=$('p_class')?.value||$('calcClass')?.value||ch?.class||'',cl=DB.classes.find(c=>c.id===classId),className=cl?.nome||'',levelCandidates=[num($('gearLevel')?.value),num($('p_level')?.value),num(ch?.level)],level=levelCandidates.find(v=>Number.isInteger(v)&&v>=1&&v<=99)||0;
 const results=[];
 for(const x of DB.itens){
  const slots=arr(x.slot).join(' ').toLocaleLowerCase('pt-BR'),key=String(x.slotChave||'').toLocaleLowerCase('pt-BR'),type=String(x.tipo||'').toLocaleLowerCase('pt-BR');
  const card=type.includes('carta')||key.includes('carta')||slots.includes('carta');
  const slotOk=slot==='carta'?card:(key.includes(slot)||slots.includes(slot)||(slot==='arma'&&/arma|espada|lança|adaga|machado|cajado|arco/i.test(type)));
  if(!slotOk)continue;
  if(slot==='carta'&&cardSlot&&!arr(x.encaixaEmChaves).includes(cardSlot))continue;
  if(q&&!JSON.stringify([x.nome,x.id,x.tipo,x.bonus,x.descricao,x.etiquetas]).toLocaleLowerCase('pt-BR').includes(q))continue;
  const cs=arr(x.classes),ck=arr(x.classesChave),classOk=(!cs.length&&!ck.length)||cs.includes(className)||cs.includes(classId)||ck.includes(classId);
  const min=num(x.nivelMin),max=num(x.nivelMax),levelOk=!!level&&level>=min&&(!max||level<=max),hands=$('gearHands')?.value||'all',handOk=slot!=='arma'||hands==='all'||(hands==='two'?!!x.duasMaos:!x.duasMaos),ok=classOk&&levelOk&&handOk;
  if(compat==='compatible'&&!ok)continue;if(!handOk)continue;
  let score=mode==='tank'?num(x.def)*4+num(x.atk)*.12+num(x.matk)*.08:num(x.atk)+num(x.matk)*.8+num(x.def)*.18;
  for(const [k,v] of Object.entries(x.bonus||{})){const rx=mode==='tank'?/(hp|vit|def|resist|reduz|dano.recebido|cura|bloqueio|esquiva)/i:/(atk|matk|dano|crit|skill|for|str|agi|dex|precis|element)/i;const val=typeof v==='number'?v:Number(String(v).match(/[+-]?\d+(?:\.\d+)?/)?.[0]||0);if(rx.test(k))score+=val*(mode==='tank'?4:3);}
  results.push({x,score,ok,classOk,levelOk,min,max});
 }
 results.sort((a,b)=>Number(b.ok)-Number(a.ok)||b.score-a.score||String(a.x.nome).localeCompare(String(b.x.nome),'pt-BR'));
 $('gearResults').innerHTML='<div class="tiny">'+results.length+' item(ns) correspondem aos filtros. A ordem considera atributos e bônus catalogados; não é simulação de dano.</div>'+results.map(({x,score,ok,classOk,levelOk,min,max})=>{
  const warnings=[!classOk?'Classe não confirmada':null,!levelOk?(!level?'Informe o nível atual':'Nível exigido: '+min+(max?'–'+max:'')):null].filter(Boolean);
  return '<div class="listitem"><div class="row between"><b>'+esc(x.nome)+'</b><span class="pill">ID '+esc(x.id)+'</span></div><div class="tiny">'+esc(x.tipo)+' · '+esc(x.slotChave||arr(x.slot).join(', '))+' · ATQ '+num(x.atk)+' · DEF '+num(x.def)+' · MATQ '+num(x.matk)+' · encaixes '+num(x.encaixes)+(x.duasMaos?' · duas mãos':' · uma mão')+(x.encaixaEm?' · carta para '+x.encaixaEm:'')+'</div><div class="tiny">Nível: '+(min||'sem mínimo')+(max?'–'+max:'')+' · '+(ok?'<span class="green">Compatibilidade verificada</span>':'<span class="gold">Verifique restrições</span>')+'</div>'+(warnings.length?'<div class="tiny">'+esc(warnings.join(' · '))+'</div>':'')+'<div class="tiny">Bônus catalogados: '+esc(JSON.stringify(x.bonus||{}))+'</div><div class="actions"><button type="button" data-item-id="'+Number(x.id)+'" data-item-name="'+esc(x.nome)+'" data-item-slot="'+esc(slot==='carta'&&cardSlot?('carta ('+cardSlot+')'):(x.slotChave||slot))+'">Adicionar à ficha</button></div></div>';
 }).join('')||'<div class="empty">'+(!level&&compat==='compatible'?'Informe o nível base atual para verificar quais itens podem ser usados.':'Nenhum item corresponde aos filtros. Tente mostrar todos ou remova parte da busca.')+'</div>';
 $('gearResults').querySelectorAll('button[data-item-id]').forEach(btn=>btn.addEventListener('click',()=>window.mynAddGear(Number(btn.dataset.itemId),btn.dataset.itemName,btn.dataset.itemSlot)));
};
const originalExtractOCR=window.extractOCR;
window.extractOCR=function(){
 if(originalExtractOCR)originalExtractOCR();
 const raw=$('ocrText')?.value||'';
 const norm=v=>String(v||'').toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
 const text=norm(raw);
 if(!text)return;
 const classes=arr(DB.classes).filter(c=>{const nm=norm(c.nome),id=norm(c.id);return (nm.length>=5&&text.includes(nm))||(id.length>=6&&text.includes(id));}).slice(0,4);
 const equip=arr(DB.itens).filter(x=>{
  if(x.efeito==='nao-equipavel'||!x.slotChave||x.slotChave==='outro'||x.slotChave==='consumivel')return false;
  const name=norm(x.nome);return name.length>=5&&text.includes(name);
 }).sort((a,b)=>norm(b.nome).length-norm(a.nome).length).slice(0,8);
 const host=$('ocrCandidates');if(!host)return;
 if(classes.length){
  host.insertAdjacentHTML('beforeend','<div class="result"><b>Possível classe identificada</b><div class="tiny">Confirme antes de aplicar.</div>'+classes.map(c=>'<button type="button" class="secondary" data-ocr-class="'+esc(c.id)+'">'+esc(c.nome)+'</button>').join(' ')+'</div>');
  host.querySelectorAll('button[data-ocr-class]').forEach(btn=>btn.addEventListener('click',()=>window.applyCandidate('p_class',btn.dataset.ocrClass)));
 }
 if(equip.length){
  host.insertAdjacentHTML('beforeend','<div class="result"><b>Itens possivelmente reconhecidos no catálogo</b><div class="tiny">Correspondência pelo nome encontrado no texto OCR; confira visualmente o item e o ID.</div>'+equip.map(x=>'<div class="row between"><span>'+esc(x.nome)+' · ID '+esc(x.id)+'</span><button type="button" class="secondary" data-ocr-item-id="'+esc(x.id)+'" data-ocr-item-name="'+esc(x.nome)+'" data-ocr-item-slot="'+esc(x.slotChave)+'">Adicionar</button></div>').join('')+'</div>');
  host.querySelectorAll('button[data-ocr-item-id]').forEach(btn=>btn.addEventListener('click',()=>window.mynAddGear(Number(btn.dataset.ocrItemId),btn.dataset.ocrItemName,btn.dataset.ocrItemSlot)));
 }
};
window.mynAddGear=function(id,name,slot){
 const area=$('p_equips');if(!area)return;const key=slot||'equipamento',line=key+': '+name+' (ID '+id+')';
 const lines=area.value.split(/\r?\n/).filter(Boolean);
 if(lines.some(v=>v.includes('(ID '+id+')'))){$('charMsg').textContent=name+' já está na ficha.';return;}
 const multi=['acessorio','carta','municao'];
 const idx=(multi.includes(key)||key.startsWith('carta'))?-1:lines.findIndex(v=>v.toLocaleLowerCase('pt-BR').startsWith(key.toLocaleLowerCase('pt-BR')+':'));
 if(idx>=0)lines[idx]=line;else lines.push(line);area.value=lines.join('\n');
 if(typeof window.saveChar==='function')window.saveChar();
 $('charMsg').textContent=name+' adicionado à ficha. Confira a compatibilidade antes de equipar.';
};
['gearCompat','gearCardSlot'].forEach(id=>$(id)?.addEventListener('change',()=>window.rankGear()));
$('gearLevel')?.addEventListener('focus',()=>{if(!$('gearLevel').value){const c=getChar(),level=num($('p_level')?.value)||num(c?.level);if(level){$('gearLevel').value=level;$('gearLevel').dataset.auto='1';window.rankGear();$('gearLevel').dispatchEvent(new Event('change',{bubbles:true}));}}});
$('gearLevel')?.addEventListener('input',()=>{$('gearLevel').dataset.auto='0';window.rankGear();});
function syncAutoGearLevel(){const gear=$('gearLevel'),base=$('p_level');if(gear&&base&&(!gear.value||gear.dataset.auto==='1')){gear.value=base.value;gear.dataset.auto='1';}}
$('p_level')?.addEventListener('input',()=>{syncAutoGearLevel();window.rankGear();});
$('p_level')?.addEventListener('change',()=>{syncAutoGearLevel();window.rankGear();});
$('calcClass')?.addEventListener('change',()=>setTimeout(()=>window.rankGear(),0));
$('gearSlot')?.addEventListener('change',()=>{if($('gearCardSlotWrap'))$('gearCardSlotWrap').style.display=$('gearSlot').value==='carta'?'block':'none';});
$('p_class')?.addEventListener('change',()=>{if($('calcClass')&&$('calcClass').value!==$('p_class').value){$('calcClass').value=$('p_class').value;$('calcClass').dispatchEvent(new Event('change'));}setTimeout(()=>window.rankGear(),0);});

function installStatControls(){
 const host=$('statsFields');if(!host)return;
 host.querySelectorAll('.field input[type="number"]').forEach(input=>{
  if(input.dataset.mynControls)return;input.dataset.mynControls='1';
  const controls=document.createElement('div');controls.className='row';controls.style.gap='5px';controls.style.marginTop='4px';
  controls.innerHTML='<button type="button" class="secondary" style="padding:3px 10px" aria-label="Diminuir">−</button><button type="button" class="secondary" style="padding:3px 10px" aria-label="Aumentar">+</button>';
  const [minus,plus]=controls.querySelectorAll('button');
  const change=delta=>{input.value=Math.max(0,num(input.value)+delta);input.dispatchEvent(new Event('input',{bubbles:true}));if(typeof window.saveChar==='function')window.saveChar();};
  minus.addEventListener('click',()=>change(-1));plus.addEventListener('click',()=>change(1));input.insertAdjacentElement('afterend',controls);
 });
}
const statHost=$('statsFields');
if(statHost&&window.MutationObserver){new MutationObserver(installStatControls).observe(statHost,{childList:true,subtree:true});installStatControls();}
const dbStatus=$('dbstatus');if(dbStatus&&window.MutationObserver)new MutationObserver(()=>{if(DB.classes?.length){const saved=getChar();if(saved?.class&&$('calcClass')){$('calcClass').value=saved.class;$('calcClass').dispatchEvent(new Event('change'));}window.rankGear();}}).observe(dbStatus,{childList:true,characterData:true,subtree:true});
window.addEventListener('load',()=>{
 const saved=getChar();
 if(saved?.class&&$('calcClass')){$('calcClass').value=saved.class;$('calcClass').dispatchEvent(new Event('change'));}
 installStatControls();setTimeout(()=>window.rankGear(),300);
});
$('p_class')?.addEventListener('change',()=>{
 const value=$('p_class').value;
 if(value&&$('calcClass')){$('calcClass').value=value;$('calcClass').dispatchEvent(new Event('change'));}
 setTimeout(()=>window.rankGear(),0);
});

})();