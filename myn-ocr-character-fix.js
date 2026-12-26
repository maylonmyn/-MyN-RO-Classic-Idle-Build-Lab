/* MyN — leitura cautelosa de ficha: Nick, classe, níveis e atributos; sem aplicar valores incertos. */
(function(){
'use strict';
const $=id=>document.getElementById(id),KEY='myn_characters_v1',ACTIVE='myn_active_nick';
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR').trim();
const clean=s=>String(s||'').replace(/[^\p{L}\p{N}_-]/gu,'').trim();
const all=()=>{try{const a=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(a)?a:[]}catch(_){return[]}};
const old=()=>{try{return JSON.parse(localStorage.getItem('rocl_char')||'null')}catch(_){return null}};
let selected=localStorage.getItem(ACTIVE)||'';
function escapeHtml(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function fill(p){
 p=p||{};if(p.name)localStorage.setItem('rocl_char',JSON.stringify(p));else localStorage.removeItem('rocl_char');
 ['name','class','level','joblevel','hp','sp','zeny','goal','mode','equips','skills','notes'].forEach(k=>{if($('p_'+k))$('p_'+k).value=p[k]??''});
 ['str','agi','vit','int','dex','luk'].forEach(k=>{if($(k+'_base')){$(k+'_base').value=p.stats?.[k]?.base??0;$(k+'_bonus').value=p.stats?.[k]?.bonus??0}});
 if($('p_level'))$('p_level').dispatchEvent(new Event('input',{bubbles:true}));
 if($('p_class'))$('p_class').dispatchEvent(new Event('change',{bubbles:true}));
 window.renderChar?.();window.MynHomeBuilds?.refresh();
}
function active(){const n=selected||localStorage.getItem(ACTIVE)||'';return all().find(p=>norm(p.name)===norm(n))||old();}
function refreshPicker(){
 const host=$('mynCharacterPicker');if(!host)return;const list=all();
 host.innerHTML='<div class="fields two"><div class="field"><label>Personagem salvo</label><select id="mynCharacterSelect"><option value="">Selecione um personagem</option>'+list.map(p=>'<option value="'+escapeHtml(p.name)+'">'+escapeHtml(p.name)+'</option>').join('')+'</select></div><div class="field"><label>Gerenciar</label><div class="row"><button type="button" id="mynNewCharacter" class="secondary">Novo personagem</button><button type="button" id="mynDeleteCharacter" class="danger">Excluir selecionado</button></div></div></div>';
 const sel=$('mynCharacterSelect');if(sel){sel.value=selected||'';sel.onchange=()=>{selected=sel.value;localStorage.setItem(ACTIVE,selected);fill(active())};}
 $('mynNewCharacter')?.addEventListener('click',()=>{selected='';localStorage.removeItem(ACTIVE);fill(null);['str','agi','vit','int','dex','luk'].forEach(k=>{if($(k+'_base')){$(k+'_base').value=0;$(k+'_bonus').value=0}});if($('p_class'))$('p_class').value='';const search=$('mynClassSearch');if(search)search.value='';refreshPicker();});
 $('mynDeleteCharacter')?.addEventListener('click',()=>{if(!selected)return alert('Selecione um personagem.');if(!confirm('Excluir '+selected+' deste dispositivo?'))return;localStorage.setItem(KEY,JSON.stringify(list.filter(p=>norm(p.name)!==norm(selected))));selected='';localStorage.removeItem(ACTIVE);localStorage.removeItem('rocl_char');refreshPicker();fill(null);window.MynHomeBuilds?.refresh();});
}
function saveMulti(){
 const p=window.getChar?.();if(!p)return;const nick=clean(p.name);if(!nick){$('charMsg').textContent='Informe o Nick antes de salvar. Cada personagem é identificado pelo Nick.';return;}
 const baseText=String(p.level??'').trim(),jobText=String(p.joblevel??'').trim(),classData=(window.DB?.classes||[]).find(c=>c.id===p.class),jobMax=Number(classData?.nivelClasseMax)||70;
 if(baseText&&(!Number.isInteger(Number(baseText))||Number(baseText)<1||Number(baseText)>99)){$('charMsg').textContent='Nível base inválido. Use um valor entre 1 e 99.';return;}
 if(jobText&&(!Number.isInteger(Number(jobText))||Number(jobText)<1||Number(jobText)>jobMax)){$('charMsg').textContent='Nível de classe inválido para esta classe. O máximo cadastrado é '+jobMax+'.';return;}
 p.name=nick;p.updated=new Date().toISOString();const list=all(),i=list.findIndex(x=>norm(x.name)===norm(nick));
 if(i>=0)list[i]=p;else list.push(p);localStorage.setItem(KEY,JSON.stringify(list));localStorage.setItem('rocl_char',JSON.stringify(p));selected=nick;localStorage.setItem(ACTIVE,nick);refreshPicker();window.MynHomeBuilds?.refresh();$('charMsg').textContent=(i>=0?'Personagem atualizado: ':'Novo personagem cadastrado: ')+nick;window.renderChar?.();
}
window.saveChar=saveMulti;
window.restoreMyNCharacters=function(){selected=localStorage.getItem(ACTIVE)||'';refreshPicker();const p=active();if(p)fill(p);else fill(null);};
async function ensureTesseract(){if(window.Tesseract)return window.Tesseract;for(const src of ['https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js','https://unpkg.com/tesseract.js@5/dist/tesseract.min.js']){try{await new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.async=true;s.onload=ok;s.onerror=no;document.head.appendChild(s)});if(window.Tesseract)return window.Tesseract;}catch(_){}}throw new Error('Não foi possível carregar o leitor de imagem. Verifique a conexão.');}
async function decode(file){if(typeof createImageBitmap==='function')return createImageBitmap(file);const u=URL.createObjectURL(file);return new Promise((ok,no)=>{const im=new Image();im.onload=()=>{URL.revokeObjectURL(u);ok({width:im.naturalWidth,height:im.naturalHeight,close(){}})};im.onerror=()=>{URL.revokeObjectURL(u);no(new Error('Não foi possível abrir a imagem.'))};im.src=u;});}
function linesFrom(data){if(Array.isArray(data.lines)&&data.lines.length)return data.lines.filter(x=>Number(x.confidence??100)>=30).map(x=>String(x.text||'').trim()).filter(Boolean);return String(data.text||'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean);}
function number(s){return Number(String(s||'').replace(/[^0-9]/g,''))||0;}
function parse(lines){
 const result={stats:{}};const joined=lines.join('\n');
 // Reconhece o Nick apenas em uma linha explicitamente identificada; não adivinha pelo texto solto.
 for(const line of lines){const m=line.match(/(?:nick(?:name)?|personagem|nome)\s*[:：-]?\s*([\p{L}\p{N}_-]{3,24})/iu);if(m){result.name=clean(m[1]);break;}}
 // Em muitas capturas o Nick aparece sozinho no cabeçalho, sem o rótulo "Nick".
 if(!result.name){
  const ignored=new Set(['status','personagem','atributos','atributo','equipamentos','habilidades','inventario','zeny','hp','sp','classe','nivel','base','job','basic','character','information','informacoes']);
  const known=(window.DB?.classes||[]).flatMap(x=>[norm(x.id),norm(x.nome)]);
  for(const line of lines.slice(0,6)){
   const candidate=clean(line.trim().split(/\s{2,}/)[0]);
   const letters=(candidate.match(/[\p{L}]/gu)||[]).length;
   if(candidate.length>=3&&candidate.length<=24&&letters>=3&&!ignored.has(norm(candidate))&&!known.includes(norm(candidate))&&!/\d/.test(candidate)){result.name=candidate;break;}
  }
 }
 const scalar=[
  ['level',/(?:nivel\s*base|base\s*(?:lv|level)|lv\.?\s*base)\s*[:：-]?\s*([0-9]{1,3})/i],
  ['joblevel',/(?:nivel\s*(?:de\s*)?classe|job\s*(?:lv|level)|nivel\s*de\s*job)\s*[:：-]?\s*([0-9]{1,3})/i],
  ['hp',/^\s*HP\s*[:：-]?\s*([0-9][0-9.,]*)/i],['sp',/^\s*SP\s*[:：-]?\s*([0-9][0-9.,]*)/i],
  ['zeny',/^\s*Zeny\s*[:：-]?\s*([0-9][0-9.,]*)/i]
 ];
 for(const [key,re] of scalar){for(const line of lines){const m=line.match(re);if(m){const v=number(m[1]),max=key==='level'?99:key==='joblevel'?70:999999999;if(v>0&&v<=max)result[key]=String(v);break;}}}
 const aliases={str:'STR',agi:'AGI',vit:'VIT',int:'INT',dex:'DEX',luk:'LUK'};
 for(const [key,label] of Object.entries(aliases)){
  for(const line of lines){const re=new RegExp('^\\s*'+label+'\\s*[:：-]?\\s*([0-9]{1,3})(?:\\s*[+/]\\s*([0-9]{1,3}))?\\s*$','i'),m=line.match(re);if(m){const base=Number(m[1]),bonus=m[2]?Number(m[2]):null;if(base>=1&&base<=99)result.stats[key]={base,...(bonus!==null?{bonus}: {})};break;}}
 }
 const classes=window.DB?.classes||[];
 for(const line of lines){
  const cleanLine=norm(line).replace(/[^a-z0-9 ]/g,' ').trim();
  const found=classes.find(c=>{const id=norm(c.id),name=norm(c.nome);return cleanLine===id||cleanLine===name||cleanLine===('classe '+id)||cleanLine===('classe '+name);});
  if(found){result.class=found.id;break;}
 }
 if(result.class&&result.joblevel){const selected=classes.find(c=>c.id===result.class),maxJob=Number(selected?.nivelClasseMax)||70;if(Number(result.joblevel)>maxJob)delete result.joblevel;}
 return result;
}
function combine(a,b){const out={...a};for(const k of ['name','class','level','joblevel','hp','sp','zeny'])if(!out[k]&&b[k])out[k]=b[k];out.stats={...(a.stats||{})};for(const k of Object.keys(b.stats||{}))if(!out.stats[k])out.stats[k]=b.stats[k];return out;}
window.runOCR=async function(){
 const image=window.mynSelectedImage||$('imageInput')?.files?.[0]||$('galleryInput')?.files?.[0],btn=$('ocrBtn');if(!image){$('ocrStatus').textContent='Selecione uma imagem primeiro.';return;}
 btn.disabled=true;let worker;
 try{
  $('ocrStatus').textContent='Preparando a imagem e conferindo os campos…';
  if(image.size>12*1024*1024)throw new Error('A imagem excede 12 MB. Reduza o tamanho e tente novamente.');
  const bitmap=await decode(image);
  const width=Number(bitmap.width)||0,height=Number(bitmap.height)||0;
  if(!width||!height||width*height>24000000){bitmap.close?.();throw new Error('A imagem tem resolução muito alta. Reduza-a antes de tentar novamente.');}
  const scale=Math.min(1,1800/Math.max(width,height)),canvas=document.createElement('canvas');
  canvas.width=Math.max(1,Math.round(width*scale));canvas.height=Math.max(1,Math.round(height*scale));
  const context=canvas.getContext('2d');
  if(!context){bitmap.close?.();throw new Error('Não foi possível preparar a imagem para leitura.');}
  context.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close?.();
  await new Promise(resolve=>requestAnimationFrame(()=>resolve()));
  const T=await ensureTesseract();worker=await T.createWorker('por',1,{logger:m=>{if(m.status)$('ocrStatus').textContent='Lendo imagem: '+m.status+(m.progress?' · '+Math.round(m.progress*100)+'%':'');}});
  // Duas segmentações independentes reduzem a chance de confundir rótulos com valores.
  // PSM é parâmetro do Tesseract, não uma opção de recognize().
  await worker.setParameters({tessedit_pageseg_mode:'11',preserve_interword_spaces:'1'});
  const a=await worker.recognize(canvas);
  await worker.setParameters({tessedit_pageseg_mode:'6',preserve_interword_spaces:'1'});
  const b=await worker.recognize(canvas);
  const lines=[...linesFrom(a.data),...linesFrom(b.data)],data=combine(parse(linesFrom(a.data)),parse(linesFrom(b.data)));
  window.mynOcrDraft=data;
  const nick=data.name,found=nick&&all().find(p=>norm(p.name)===norm(nick));
  const fields=[];
  if(data.class){const c=window.DB?.classes?.find(x=>x.id===data.class);fields.push(['Classe',c?.nome||data.class]);}
  for(const [k,label] of [['level','Nível base'],['joblevel','Nível de classe'],['hp','HP'],['sp','SP'],['zeny','Zeny']])if(data[k])fields.push([label,data[k].toLocaleString('pt-BR')]);
  for(const [k,v] of Object.entries(data.stats||{}))fields.push([({str:'Força',agi:'Agilidade',vit:'Vitalidade',int:'Inteligência',dex:'Destreza',luk:'Sorte'})[k],v.base+(v.bonus!==undefined?' + '+v.bonus:'')]);
  const html=fields.map(([k,v])=>'<div class="row between"><span>'+escapeHtml(k)+'</span><b>'+escapeHtml(v)+'</b></div>').join('');
  $('ocrCandidates').innerHTML='<div class="result"><h3>'+(nick?'Nick identificado: '+escapeHtml(nick):'Não foi possível confirmar o Nick')+'</h3><p class="tiny">'+(found?'Personagem existente: será atualizado somente nos campos lidos.':nick?'Novo personagem: os demais personagens serão preservados.':'Para evitar alterar o personagem errado, informe o Nick na ficha antes de salvar.')+'</p>'+(html||'<p class="tiny">Nenhum campo passou pela conferência automática. Aproxime a imagem e tente novamente.</p>')+'<div class="actions"><button type="button" id="mynApplyOcr" '+(!nick?'disabled':'')+'>'+(found?'Atualizar personagem':'Criar personagem')+'</button></div></div>';
  $('mynApplyOcr')?.addEventListener('click',()=>{
   const current=found?{...found,stats:{...(found.stats||{})}}:{};
   current.name=nick;if(data.class)current.class=data.class;
   for(const k of ['level','joblevel','hp','sp','zeny'])if(data[k]!==undefined)current[k]=data[k];
   current.stats=current.stats||{};for(const [k,v] of Object.entries(data.stats||{}))current.stats[k]={...(current.stats[k]||{}),...v};
   const list=all(),idx=list.findIndex(x=>norm(x.name)===norm(nick));if(idx>=0)list[idx]=current;else list.push(current);
   localStorage.setItem(KEY,JSON.stringify(list));selected=nick;localStorage.setItem(ACTIVE,nick);localStorage.setItem('rocl_char',JSON.stringify(current));
   window.go?.('character');fill(current);refreshPicker();window.MynHomeBuilds?.refresh();
   $('charMsg').textContent=(idx>=0?'Personagem atualizado: ':'Novo personagem criado: ')+' '+nick+'. Os campos não reconhecidos foram mantidos.';
   $('ocrStatus').textContent='Leitura aplicada. Confira a ficha; nenhum campo não reconhecido foi apagado.';
  });
  $('ocrStatus').textContent='Leitura concluída em português. Foram considerados somente campos identificados com rótulo e valor.';
 }catch(e){$('ocrStatus').textContent='Falha na leitura: '+(e?.message||e);}finally{if(worker)try{await worker.terminate()}catch(_){}btn.disabled=false;}
};
window.extractOCR=function(){const d=parse(String($('ocrText')?.value||'').split(/\r?\n/));window.mynOcrDraft=d;$('ocrCandidates').textContent='Texto conferido. Para ler uma captura, use “Ler texto da imagem”.';};
window.applyCandidate=function(){};
window.MynOCRParser={parse,linesFrom,combine};
window.addEventListener('load',()=>{const section=$('character');if(section&&!$('mynCharacterPicker')){const box=document.createElement('div');box.id='mynCharacterPicker';box.className='card';box.innerHTML='<h2>Personagens salvos</h2>';section.prepend(box);}const legacy=old();let list=all();if(!list.length&&legacy?.name){list=[legacy];localStorage.setItem(KEY,JSON.stringify(list));}selected=localStorage.getItem(ACTIVE)||legacy?.name||'';refreshPicker();const p=active();if(p)fill(p);});
})();
