/* MyN — OCR enxuto em português e cadastro de múltiplos personagens por Nick. */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const KEY='myn_characters_v1', ACTIVE='myn_active_nick';
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLocaleLowerCase('pt-BR');
const clean=s=>String(s||'').replace(/[^\p{L}\p{N}_-]/gu,'').trim();
const readAll=()=>{try{const a=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(a)?a:[]}catch(_){return[]}};
const getNick=()=>clean($('p_name')?.value);
const old=()=>{try{return JSON.parse(localStorage.getItem('rocl_char')||'null')}catch(_){return null}};
let selected=localStorage.getItem(ACTIVE)||'';
function fill(p){
 p=p||{};if(p.name)localStorage.setItem('rocl_char',JSON.stringify(p));else localStorage.removeItem('rocl_char');
 ['name','class','level','joblevel','hp','sp','zeny','goal','mode','equips','skills','notes'].forEach(k=>{if($('p_'+k))$('p_'+k).value=p[k]??''});
 ['str','agi','vit','int','dex','luk'].forEach(k=>{if($(k+'_base')){$(k+'_base').value=p.stats?.[k]?.base??0;$(k+'_bonus').value=p.stats?.[k]?.bonus??0}});
 if($('p_class'))$('p_class').dispatchEvent(new Event('change'));
 if(typeof window.renderChar==='function')window.renderChar();window.MynHomeBuilds?.refresh();
}
function active(){const n=selected||localStorage.getItem(ACTIVE)||'';return readAll().find(p=>norm(p.name)===norm(n))||old()}
function refreshPicker(){
 let host=$('mynCharacterPicker');if(!host)return;
 const list=readAll();
 host.innerHTML='<div class="fields two"><div class="field"><label>Personagem salvo</label><select id="mynCharacterSelect"><option value="">Selecione um personagem</option>'+list.map(p=>'<option value="'+String(p.name).replace(/&/g,'&amp;').replace(/"/g,'&quot;')+'">'+String(p.name).replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</option>').join('')+'</select></div><div class="field"><label>Gerenciar</label><div class="row"><button type="button" id="mynNewCharacter" class="secondary">Novo personagem</button><button type="button" id="mynDeleteCharacter" class="danger">Excluir selecionado</button></div></div></div>';
 const sel=$('mynCharacterSelect');if(sel){sel.value=selected||'';sel.onchange=()=>{selected=sel.value;localStorage.setItem(ACTIVE,selected);fill(active())}}
 $('mynNewCharacter')?.addEventListener('click',()=>{selected='';localStorage.removeItem(ACTIVE);fill(null);['str','agi','vit','int','dex','luk'].forEach(k=>{if($(k+'_base')){$(k+'_base').value=0;$(k+'_bonus').value=0}});if($('p_class'))$('p_class').value='';refreshPicker();});
 $('mynDeleteCharacter')?.addEventListener('click',()=>{if(!selected)return alert('Selecione um personagem.');if(!confirm('Excluir '+selected+' deste dispositivo?'))return;localStorage.setItem(KEY,JSON.stringify(list.filter(p=>norm(p.name)!==norm(selected))));selected='';localStorage.removeItem(ACTIVE);localStorage.removeItem('rocl_char');refreshPicker();fill(null);window.MynHomeBuilds?.refresh();});
}
function saveMulti(){
 const p=window.getChar?window.getChar():null;if(!p)return;
 const nick=clean(p.name);if(!nick){$('charMsg').textContent='Informe o Nick antes de salvar. Cada personagem é identificado pelo Nick.';return}
 p.name=nick;p.updated=new Date().toISOString();
 const list=readAll(),i=list.findIndex(x=>norm(x.name)===norm(nick));
 if(i>=0)list[i]=p;else list.push(p);
 localStorage.setItem(KEY,JSON.stringify(list));localStorage.setItem('rocl_char',JSON.stringify(p));
 selected=nick;localStorage.setItem(ACTIVE,nick);refreshPicker();window.MynHomeBuilds?.refresh();
 $('charMsg').textContent=(i>=0?'Personagem atualizado: ':'Novo personagem cadastrado: ')+nick;
 if(typeof window.renderChar==='function')window.renderChar();
}
window.saveChar=saveMulti;
window.restoreMyNCharacters=function(){selected=localStorage.getItem(ACTIVE)||'';refreshPicker();const p=active();if(p)fill(p);else fill(null);};
async function ensureTesseract(){if(window.Tesseract)return window.Tesseract;const urls=['https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js','https://unpkg.com/tesseract.js@5/dist/tesseract.min.js'];for(const src of urls){try{await new Promise((resolve,reject)=>{const sc=document.createElement('script');sc.src=src;sc.async=true;sc.onload=resolve;sc.onerror=reject;document.head.appendChild(sc)});if(window.Tesseract)return window.Tesseract;}catch(_){}}throw new Error('Não foi possível carregar o mecanismo OCR. Verifique a conexão e tente novamente.');}
async function decodeImage(file){if(typeof createImageBitmap==='function')return createImageBitmap(file);const url=URL.createObjectURL(file);return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>{URL.revokeObjectURL(url);resolve({width:img.naturalWidth,height:img.naturalHeight,close(){}});};img.onerror=()=>{URL.revokeObjectURL(url);reject(new Error('Não foi possível abrir esta imagem.'));};img.src=url;});}
function extractFields(raw){
 const t=String(raw||'').replace(/\r/g,'\n'), lines=t.split('\n').map(x=>x.trim()).filter(Boolean);
 const find=(labels,re)=>{for(const line of lines){if(labels.test(line)){const m=line.match(re);if(m)return m[1].replace(/[,.]/g,'')}}return''};
 const nick=find(/\b(nick|nickname|personagem|nome)\b/i,/(?:nick(?:name)?|personagem|nome)\s*[:：-]?\s*([\p{L}\p{N}_-]{3,24})/iu);
 const data={name:nick};
 const specs=[
 ['level',/(?:nivel\s*base|base\s*lv|base\s*level|lv\.?\s*base)\s*[:：-]?\s*([0-9]{1,3})/i],
 ['joblevel',/(?:nivel\s*(?:de\s*)?classe|job\s*lv|job\s*level)\s*[:：-]?\s*([0-9]{1,3})/i],
 ['hp',/\bHP\s*[:：-]?\s*([0-9][0-9,.]*)/i],['sp',/\bSP\s*[:：-]?\s*([0-9][0-9,.]*)/i],
 ['zeny',/\bZeny\s*[:：-]?\s*([0-9][0-9,.]*)/i],
 ['str',/\bSTR\s*[:：-]?\s*([0-9]{1,3})/i],['agi',/\bAGI\s*[:：-]?\s*([0-9]{1,3})/i],
 ['vit',/\bVIT\s*[:：-]?\s*([0-9]{1,3})/i],['int',/\bINT\s*[:：-]?\s*([0-9]{1,3})/i],
 ['dex',/\bDEX\s*[:：-]?\s*([0-9]{1,3})/i],['luk',/\bLUK\s*[:：-]?\s*([0-9]{1,3})/i]
 ];
 for(const [k,re] of specs){const m=t.match(re);if(m)data[k]=m[1].replace(/[,.]/g,'')}
 const classMatch=window.DB?.classes?.find(c=>{const n=norm(c.nome);return n.length>3&&norm(t).includes(n)});if(classMatch)data.class=classMatch.id;
 return data;
}
window.runOCR=async function(){
 const image=window.mynSelectedImage||$('imageInput')?.files?.[0]||$('galleryInput')?.files?.[0],btn=$('ocrBtn');if(!image){$('ocrStatus').textContent='Selecione uma imagem primeiro.';return}
 btn.disabled=true;let worker;
 try{
 $('ocrStatus').textContent='Preparando imagem para leitura…';
 const bitmap=await decodeImage(image),canvas=document.createElement('canvas');
 const scale=Math.max(0.3,Math.min(2,1600/Math.max(bitmap.width,bitmap.height)));
 canvas.width=Math.round(bitmap.width*scale);canvas.height=Math.round(bitmap.height*scale);
 const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close?.();
 const img=ctx.getImageData(0,0,canvas.width,canvas.height),d=img.data;
 for(let i=0;i<d.length;i+=4){const g=.299*d[i]+.587*d[i+1]+.114*d[i+2],v=Math.max(0,Math.min(255,(g-128)*1.55+128));d[i]=d[i+1]=d[i+2]=v}ctx.putImageData(img,0,0);
 const T=await ensureTesseract();const options={logger:m=>{if(m.status)$('ocrStatus').textContent='OCR: '+m.status+(m.progress?' · '+Math.round(m.progress*100)+'%':'')},workerPath:'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/worker.min.js',langPath:'https://tessdata.projectnaptha.com/4.0.0'};try{worker=await T.createWorker('por',1,options);}catch(first){$('ocrStatus').textContent='Modelo português indisponível; tentando reconhecimento em inglês…';worker=await T.createWorker('eng',1,options);}
 const result=await worker.recognize(canvas,{tessedit_pageseg_mode:6});
 const data=extractFields(result.data.text||'');window.mynOcrDraft=data;
 const nick=data.name;const found=nick&&readAll().find(p=>norm(p.name)===norm(nick));
 const fields=Object.entries(data).filter(([k,v])=>v&&k!=='name').map(([k,v])=>'<div class="row between"><span>'+k.toUpperCase()+'</span><b>'+String(v).replace(/</g,'&lt;')+'</b></div>').join('');
 $('ocrCandidates').innerHTML='<div class="result"><h3>'+(nick?'Nick identificado: '+nick:'Não consegui identificar o Nick')+'</h3><p class="tiny">'+(found?'Personagem existente — a leitura será uma atualização.':nick?'Novo personagem — será criado sem alterar os demais.':'Informe o Nick na ficha antes de aplicar.')+'</p>'+(fields||'<p class="tiny">Nenhum outro campo foi reconhecido com segurança.</p>')+'<div class="actions"><button type="button" id="mynApplyOcr" '+(!nick?'disabled':'')+'>'+(found?'Atualizar personagem':'Criar personagem')+'</button></div></div>';
 $('mynApplyOcr')?.addEventListener('click',()=>{
   const p=found?{...found}:{};p.name=nick;
   if(data.class)p.class=data.class;
   for(const k of ['level','joblevel','hp','sp','zeny'])if(data[k])p[k]=data[k];
   p.stats=p.stats||{};for(const k of ['str','agi','vit','int','dex','luk'])if(data[k])p.stats[k]={...(p.stats[k]||{}),base:Number(data[k])};
   const list=readAll(),idx=list.findIndex(x=>norm(x.name)===norm(nick));if(idx>=0)list[idx]=p;else list.push(p);
   localStorage.setItem(KEY,JSON.stringify(list));selected=nick;localStorage.setItem(ACTIVE,nick);localStorage.setItem('rocl_char',JSON.stringify(p));
   if(typeof window.go==='function')window.go('character');fill(p);refreshPicker();window.MynHomeBuilds?.refresh();
   $('charMsg').textContent=(idx>=0?'Atualizado':'Novo personagem criado')+' pelo Nick '+nick+'.';
   $('ocrStatus').textContent='Leitura aplicada. Confira os campos antes de continuar.';
 });
 $('ocrStatus').textContent='Leitura concluída em português. Exibindo somente os campos úteis.';
 }catch(e){$('ocrStatus').textContent='Falha na leitura: '+(e?.message||e)}finally{if(worker)try{await worker.terminate()}catch(_){}btn.disabled=false}
};
window.extractOCR=function(){const d=extractFields($('ocrText')?.value||'');window.mynOcrDraft=d;$('ocrCandidates').textContent='Texto analisado. Para usar a leitura por imagem, toque em “Ler texto da imagem”.'};
window.applyCandidate=function(){};
window.addEventListener('load',()=>{const section=$('character');if(section&&!$('mynCharacterPicker')){const box=document.createElement('div');box.id='mynCharacterPicker';box.className='card';box.innerHTML='<h2>Personagens salvos</h2>';section.prepend(box)}const oldChar=old();let list=readAll();if(!list.length&&oldChar?.name){list=[oldChar];localStorage.setItem(KEY,JSON.stringify(list))}selected=localStorage.getItem(ACTIVE)||oldChar?.name||'';refreshPicker();const p=active();if(p)fill(p);});
})();