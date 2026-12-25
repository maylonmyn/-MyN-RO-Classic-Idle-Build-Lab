'use strict';
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const catalog=JSON.parse(fs.readFileSync('catalogo_lab.json','utf8'));
const DB={classes:catalog.classes.classes,skills:catalog.skills.skills,builds:catalog.builds.builds,montagens:catalog.montagens.montagens,itens:catalog.itens.itens};
function store(seed={}){const m=new Map(Object.entries(seed));return {getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),key:i=>Array.from(m.keys())[i]||null,get length(){return m.size;}};}
function element(id){return {id,innerHTML:'',textContent:'',value:'',style:{},dataset:{},files:[],handlers:{},addEventListener(n,f){this.handlers[n]=f;},querySelectorAll(){return[];},insertAdjacentElement(_,x){elements.set(x.id,x);}};}
const elements=new Map();
const home=element('homeChar');elements.set('homeChar',home);elements.set('dbstatus',element('dbstatus'));
const chars=[{name:'LordeTeste',class:'Lord_Knight',level:65,joblevel:42,goal:'Preparação para MVP',mode:'Solo',equips:'Arma: Lança de Caça (ID 1422)',skills:'Perfurar em Espiral: 5',stats:{str:{base:79},agi:{base:9},vit:{base:42},int:{base:1},dex:{base:32},luk:{base:1}}},{name:'MagoTeste',class:'Mage',level:30,joblevel:25,goal:'Subir de nível',stats:{}},{name:'SniperTeste',class:'Sniper',level:80,joblevel:45,goal:'Build de arco',stats:{}}];
const ls=store({myn_characters_v1:JSON.stringify(chars),myn_active_nick:'LordeTeste',rocl_char:JSON.stringify(chars[0])});
const loadCallbacks=[];
const ctx={DB,console,localStorage:ls,document:{getElementById:id=>elements.get(id)||null,createElement:()=>{const p=element('');let html='';Object.defineProperty(p,'innerHTML',{get(){return html},set(v){html=v;elements.set('mynHomeBuilds',element('mynHomeBuilds'));elements.set('mynCharacterSelect',element('mynCharacterSelect'));}});return p;}},MutationObserver:class{observe(){}},setTimeout:f=>f(),window:null};
ctx.window=ctx;ctx.addEventListener=(n,f)=>{if(n==='load')loadCallbacks.push(f);};ctx.restoreMyNCharacters=()=>{const nick=ls.getItem('myn_active_nick'),p=chars.find(x=>x.name===nick);if(p)ls.setItem('rocl_char',JSON.stringify(p));};ctx.renderChar=()=>{};
vm.runInNewContext(fs.readFileSync('myn-home-character-builds.js','utf8'),ctx,{filename:'myn-home-character-builds.js'});
loadCallbacks.forEach(f=>f());
assert.match(elements.get('mynHomeBuildPanel').innerHTML,/Selecionar personagem cadastrado/);
assert.match(elements.get('mynHomeBuilds').innerHTML,/Lorde MVP/);
assert.match(elements.get('mynHomeBuilds').innerHTML,/Etapa do nível atual/);
ctx.MynHomeBuilds.activate(chars[1]);
assert.equal(ls.getItem('myn_active_nick'),'MagoTeste');
assert.equal(JSON.parse(ls.getItem('rocl_char')).name,'MagoTeste');
ctx.MynHomeBuilds.activate(chars[2]);
assert.match(elements.get('mynHomeBuilds').innerHTML,/Futuros ou não confirmados — não equipar agora/);
assert.match(elements.get('mynHomeBuilds').innerHTML,/Luvas de Orleans/);
assert.equal(JSON.parse(ls.getItem('rocl_char')).name,'SniperTeste');
console.log('Dashboard: seleção de personagem, builds por classe, etapa por nível e persistência OK.');
const skillElements=new Map();
function skillEl(id){if(!skillElements.has(id))skillElements.set(id,element(id));return skillElements.get(id);}
['dbstatus','p_class','calcClass','mynSkillPoints','mynSkillSummary','mynSkillList','mynSkillSearch','mynSkillReset','mynSkillApplyBuild'].forEach(skillEl);
skillEl('p_class').value='Swordman';skillEl('mynSkillPoints').value='0';
const skillDB={classes:[{id:'Swordman',nome:'Espadachim',familia:'Swordman',de:['Novice'],arvore:[{skill:'SM_BASH',nome:'Golpe Fulminante',nivelMax:10,preReq:[],deMissao:false}]}],skills:[{id:'SM_BASH',nome:'Golpe Fulminante',descricao:['Teste'],classes:[]}],montagens:[],builds:[]};
const skillCtx={DB:skillDB,console,localStorage:store(),alert:()=>{},confirm:()=>true,Event:class{},MutationObserver:class{observe(){}},window:null,document:{getElementById:id=>skillElements.get(id)||null},setTimeout:f=>f()};
skillCtx.window=skillCtx;skillCtx.$=id=>skillElements.get(id)||null;
const plusButton=element('plus');plusButton.dataset={skill:'SM_BASH',delta:'1'};skillEl('mynSkillList').querySelectorAll=function(){return this.innerHTML.includes('data-skill="SM_BASH"')?[plusButton]:[];};
vm.runInNewContext(fs.readFileSync('myn-skill-planner.js','utf8'),skillCtx,{filename:'myn-skill-planner.js'});
const plus=skillEl('mynSkillList').querySelectorAll()[0];
assert.ok(plus,'Botão de adicionar habilidade deveria existir com saldo zero.');
plus.handlers.click();
assert.match(skillEl('mynSkillList').innerHTML,/1\/10/);
assert.match(skillEl('mynSkillSummary').innerHTML,/Saldo de pontos não informado/);
console.log('Skills: ponto adiciona corretamente com saldo não informado e atualiza nível OK.');

async function testOCR(){
const ocrElements=new Map();
function ocrEl(id){if(!ocrElements.has(id))ocrElements.set(id,element(id));return ocrElements.get(id);}
['imageInput','ocrBtn','ocrStatus','ocrCandidates'].forEach(ocrEl);
ocrEl('imageInput').files=[{name:'captura.png'}];
const canvas={width:0,height:0,getContext(){return {fillStyle:'',fillRect(){},drawImage(){},getImageData:()=>({data:new Uint8ClampedArray(canvas.width*canvas.height*4)}),putImageData(){}};}};
const ocrCtx={DB:{classes:[{id:'Lord_Knight',nome:'Lorde'}]},console,localStorage:store(),document:{getElementById:id=>ocrElements.get(id)||null,createElement:()=>canvas},MutationObserver:class{observe(){}},createImageBitmap:async()=>({width:320,height:180,close(){}}),window:null,Tesseract:{createWorker:async lang=>({setParameters:async()=>{},recognize:async()=>({data:{text:'Nick: LordeTeste\nBase Level: 65\nJob Level: 42\nHP: 12000\nSP: 800\nZeny: 15000\nSTR: 79',confidence:95}}),terminate:async()=>{}})}};
ocrCtx.window=ocrCtx;ocrCtx.window.mynSelectedImage={name:'captura.png'};ocrCtx.addEventListener=()=>{};
vm.runInNewContext(fs.readFileSync('myn-ocr-character-fix.js','utf8'),ocrCtx,{filename:'myn-ocr-character-fix.js'});
await ocrCtx.runOCR();
assert.equal(ocrCtx.mynOcrDraft.name,'LordeTeste');
assert.equal(ocrCtx.mynOcrDraft.level,'65');
assert.match(ocrEl('ocrStatus').textContent,/concluída/);
assert.match(ocrEl('ocrCandidates').innerHTML,/LordeTeste/);
console.log('OCR: arquivo de imagem processado, Nick e nível extraídos e candidatos renderizados OK.');
}
testOCR().catch(error=>{console.error(error);process.exitCode=1;});
