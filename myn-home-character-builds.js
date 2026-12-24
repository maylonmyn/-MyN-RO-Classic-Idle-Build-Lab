/* MyN home character dashboard: active character selector + class-specific build fit. */
(function(){
'use strict';
const $=id=>document.getElementById(id),KEY='myn_characters_v1',ACTIVE='myn_active_nick';
const A=v=>Array.isArray(v)?v:[],N=v=>Number.isFinite(Number(v))?Number(v):0;
const E=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
function chars(){
 let list=[];try{list=JSON.parse(localStorage.getItem(KEY)||'[]')}catch(_){}
 if(!Array.isArray(list))list=[];
 let legacy=null;try{legacy=JSON.parse(localStorage.getItem('rocl_char')||'null')}catch(_){}
 if(!list.length&&legacy?.name){list=[legacy];localStorage.setItem(KEY,JSON.stringify(list));}
 return list;
}
function activeChar(){
 const nick=localStorage.getItem(ACTIVE)||'';
 const list=chars();return list.find(p=>norm(p.name)===norm(nick))||list[0]||null;
}
function activate(p){
 if(!p)return;
 localStorage.setItem(ACTIVE,p.name);localStorage.setItem('rocl_char',JSON.stringify(p));
 window.restoreMyNCharacters?.();
 if(typeof window.renderChar==='function')window.renderChar();
 render();
}
function ensure(){
 const host=$('homeChar');if(!host)return;
 let panel=$('mynHomeBuildPanel');
 if(!panel){panel=document.createElement('div');panel.id='mynHomeBuildPanel';panel.style.marginTop='14px';host.insertAdjacentElement('afterend',panel);}
 const p=activeChar(),list=chars();
 const options=list.map(x=>'<option value="'+E(x.name)+'">'+E(x.name)+' · '+E(DB.classes?.find(c=>c.id===x.class)?.nome||x.class||'Classe não informada')+'</option>').join('');
 panel.innerHTML='<div class="field" style="margin-bottom:12px"><label for="mynHomeCharacterSelect">Selecionar personagem cadastrado</label><select id="mynHomeCharacterSelect"><option value="">'+(list.length?'Selecione um personagem':'Nenhum personagem cadastrado')+'</option>'+options+'</select></div><div id="mynHomeBuilds"></div>';
 const sel=$('mynHomeCharacterSelect');if(sel){sel.value=p?.name||'';sel.onchange=()=>{const chosen=chars().find(x=>norm(x.name)===norm(sel.value));if(chosen)activate(chosen);};}
 renderCharacter(p);
}
function getPhase(build,p){
 const phases=A(DB.montagens).filter(x=>x.build===build.id);
 if(!phases.length)return null;
 const rawLevel=N(p?.level),level=Number.isInteger(rawLevel)&&rawLevel>=1&&rawLevel<=99?rawLevel:1;
 return phases.slice().sort((a,b)=>{
  const insideA=level>=N(a.niveis?.[0])&&level<=N(a.niveis?.[1]),insideB=level>=N(b.niveis?.[0])&&level<=N(b.niveis?.[1]);
  if(insideA!==insideB)return insideA?-1:1;
  const da=Math.min(Math.abs(level-N(a.niveis?.[0])),Math.abs(level-N(a.niveis?.[1])));
  const db=Math.min(Math.abs(level-N(b.niveis?.[0])),Math.abs(level-N(b.niveis?.[1])));
  return da-db;
 })[0];
}
function attrsTarget(phase,build){
 const a=phase?.atributos||build?.atributos?.final||{};
 return {str:N(a.str??a.for),agi:N(a.agi),vit:N(a.vit),int:N(a.int),dex:N(a.dex??a.des),luk:N(a.luk??a.sor)};
}
function scoreBuild(build,p){
 const phase=getPhase(build,p),target=attrsTarget(phase,build),stats=p?.stats||{};
 let distance=0,provided=0;
 for(const k of Object.keys(target)){if(target[k]>0){distance+=Math.abs(N(stats[k]?.base)-target[k]);provided++;}}
 const rawLevel=N(p?.level),level=Number.isInteger(rawLevel)&&rawLevel>=1&&rawLevel<=99?rawLevel:1,range=phase?.niveis||[];
 const inRange=!!phase&&level>=N(range[0])&&level<=N(range[1]);
 const equipment=A(phase?.equipamento),current=String(p?.equips||'').toLowerCase(),job=phase?.job||phase?.classe||'';
 const locked=equipment.filter(g=>{
  const it=A(DB.itens).find(x=>String(x.id)===String(g.id));if(!it)return true;
  const min=Math.max(N(g.nivelMin),N(it.nivelMin)),maxs=[N(g.nivelMax),N(it.nivelMax)].filter(v=>v>0),max=maxs.length?Math.min(...maxs):0;
  return !job||!A(it.classesChave).includes(job)||level<min||(max&&level>max);
 });
 const usable=equipment.filter(g=>!locked.includes(g));
 const missing=usable.filter(g=>{const it=A(DB.itens).find(x=>String(x.id)===String(g.id));return !current.includes('(id '+g.id+')')&&!current.includes(String(it?.nome||g.nome||'').toLowerCase());});
 const currentSkills=String(p?.skills||'').toLowerCase();
 const savedSkillLevels=(()=>{try{return JSON.parse(localStorage.getItem('myn_skill_levels_'+p.class)||'{}')}catch(_){return {}}})();const skills=A(phase?.skills),skillGaps=skills.filter(x=>{const sk=A(DB.skills).find(y=>y.id===x.name);const label=(sk?.nome||x.name).toLowerCase();const line=currentSkills.split(/\r?\n/).find(l=>l.includes(label)||l.includes(String(x.name).toLowerCase()));const m=line?.match(/(\d+)\s*$/);return Math.max(N(savedSkillLevels[x.name]),N(m?.[1]))<N(x.level);});
 const objective=String(p?.goal||'').toLowerCase(),role=A(build.papel).join(' ').toLowerCase();
 let objectiveFit=0;
 if(objective.includes('mvp')&&/mvp|boss|chefe/.test((build.nome+' '+build.resumo+' '+role).toLowerCase()))objectiveFit=8;
 if(objective.includes('sobreviv')&&/tank|defesa|suporte|sobreviv/.test(role))objectiveFit=8;
 if(objective.includes('zeny')&&/farm|zeny|economia/.test((build.nome+' '+build.resumo+' '+role).toLowerCase()))objectiveFit=8;
 if(objective.includes('nível')&&/exp|nivel|progress/.test((build.nome+' '+build.resumo+' '+role).toLowerCase()))objectiveFit=8;
 const score=(build.recomendada?12:0)+(inRange?12:0)+objectiveFit-distance*.12-missing.length*.25-skillGaps.length*.15;
 return {build,phase,score,distance,provided,inRange,missing,locked,skillGaps,target};
}
function renderCharacter(p){
 const out=$('mynHomeBuilds');if(!out)return;
 if(!p){out.innerHTML='<div class="notice">Cadastre ou importe um personagem para ver as builds compatíveis com a classe.</div>';return;}
 const cl=A(DB.classes).find(c=>c.id===p.class),builds=A(DB.builds).filter(b=>b.classe===p.class).map(b=>scoreBuild(b,p)).sort((a,b)=>b.score-a.score);
 const className=cl?.nome||p.class||'Classe não informada';
 if(!builds.length){out.innerHTML='<div class="result"><b>'+E(p.name)+' · '+E(className)+'</b><p class="tiny">Não há builds catalogadas para esta classe na base atual. Não vou sugerir builds de outra classe nem inventar uma configuração.</p><button type="button" class="secondary" onclick="go(\'builds\')">Consultar catálogo de builds</button></div>';return;}
 const top=builds.slice(0,3);
 out.innerHTML='<div class="row between"><h3 style="margin:0">Builds para '+E(className)+'</h3><span class="pill">'+builds.length+' catalogada(s)</span></div><p class="tiny">Análise de aderência usando classe, nível, atributos, objetivo, habilidades e equipamentos salvos. A pontuação ordena a compatibilidade com os dados disponíveis; não é simulação de DPS.</p>'+top.map((r,i)=>{
  const b=r.build,ph=r.phase,attrs=Object.entries(r.target).filter(([k,v])=>v>0).map(([k,v])=>'<span class="pill">'+k.toUpperCase()+': '+v+' (ficha '+N(p.stats?.[k]?.base)+')</span>').join('');
  const eq=r.missing.slice(0,4).map(g=>{const it=A(DB.itens).find(x=>String(x.id)===String(g.id));return (g.slot||'Equipamento')+': '+(it?.nome||g.nome||'ID '+g.id)}).join(' · ');
  const future=r.locked.slice(0,4).map(g=>{const it=A(DB.itens).find(x=>String(x.id)===String(g.id));return (g.slot||'Equipamento')+': '+(it?.nome||g.nome||'ID '+g.id)}).join(' · ');
  const skills=r.skillGaps.slice(0,4).map(x=>{const sk=A(DB.skills).find(y=>y.id===x.name);return (sk?.nome||x.name)+' Nv. '+x.level}).join(' · ');
  return '<div class="result" style="margin-top:9px"><div class="row between"><b>'+(i===0?'Mais compatível: ':'')+E(b.nome)+'</b><span class="pill">'+(r.inRange?'Etapa do nível atual':'Etapa mais próxima')+'</span></div><div class="tiny">'+E(b.resumo||'')+'</div><div class="tiny">Etapa: '+E(ph?.faseNome||ph?.fase||'sem montagem detalhada')+' · níveis '+E(A(ph?.niveis).join('–')||'não definidos')+'</div><div class="row" style="flex-wrap:wrap;margin-top:6px">'+attrs+'</div>'+(eq?'<div class="tiny" style="margin-top:6px"><b>Equipamentos utilizáveis ainda não identificados na ficha:</b> '+E(eq)+(r.missing.length>4?' · e mais '+(r.missing.length-4):'')+'</div>':'<div class="tiny">Nenhum equipamento utilizável desta etapa está faltando na ficha.</div>')+(future?'<div class="tiny"><b>Futuros ou não confirmados — não equipar agora:</b> '+E(future)+(r.locked.length>4?' · e mais '+(r.locked.length-4):'')+'</div>':'')+(skills?'<div class="tiny"><b>Habilidades a conferir:</b> '+E(skills)+(r.skillGaps.length>4?' · e mais '+(r.skillGaps.length-4):'')+'</div>':'')+'<div class="actions"><button type="button" data-build-id="'+E(b.id)+'">Ver build completa e melhorias</button></div></div>';
 }).join('');
 out.querySelectorAll('button[data-build-id]').forEach(btn=>btn.addEventListener('click',()=>window.showBuild?.(btn.dataset.buildId)));
}
function render(){if(!DB.classes?.length||!DB.builds?.length)return;ensure();}
const status=$('dbstatus');
if(status&&window.MutationObserver)new MutationObserver(()=>render()).observe(status,{childList:true,characterData:true,subtree:true});
window.addEventListener('load',()=>setTimeout(render,0));
window.MynHomeBuilds={refresh:render,activate};
})();
