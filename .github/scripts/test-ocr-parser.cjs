'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const catalog=JSON.parse(fs.readFileSync('catalogo_lab.json','utf8'));
const store=new Map();
const window={DB:{classes:catalog.classes.classes},addEventListener(){},renderChar(){},MynHomeBuilds:{refresh(){}}};
const document={getElementById(){return null;},addEventListener(){},createElement(){return {style:{},addEventListener(){}};},head:{appendChild(){}}};
const context={window,document,localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},console,URL:{},Event:function(){}};
vm.runInNewContext(fs.readFileSync('myn-ocr-character-fix.js','utf8'),context);
const api=window.MynOCRParser;assert.ok(api,'API de parsing OCR exposta');
const lines=[
 'Maylon',
 'Lorde',
 'Base Level: 85',
 'Job Level: 50',
 'HP: 12,345',
 'SP: 678',
 'Zeny: 1,234,567',
 'STR 80 + 2','AGI 45 + 1','VIT 60','INT 20','DEX 70 + 3','LUK 10'
];
const parsed=api.parse(lines);
assert.equal(parsed.name,'Maylon','Nick sem rótulo reconhecido no cabeçalho');
assert.equal(parsed.class,'Lord_Knight','classe reconhecida por nome local');
assert.equal(parsed.level,'85','nível base');
assert.equal(parsed.joblevel,'50','nível de classe');
assert.equal(parsed.hp,'12345','HP');
assert.equal(parsed.sp,'678','SP');
assert.equal(parsed.zeny,'1234567','Zeny');
const invalidLevels=api.parse(['Nick: Teste','Base Level: 150','Job Level: 99','STR 100']);
assert.equal(invalidLevels.level,undefined,'OCR deve rejeitar nível base acima de 99');
assert.equal(invalidLevels.joblevel,undefined,'OCR deve rejeitar nível de classe acima de 70');
assert.equal(invalidLevels.stats.str,undefined,'OCR deve rejeitar atributo base acima de 99');
const classLimited=api.parse(['Nick: Teste','Cavaleiro','Job Level: 60']);
assert.equal(classLimited.class,'Knight','OCR deve identificar a classe antes de validar nível de classe');
assert.equal(classLimited.joblevel,undefined,'OCR deve respeitar o máximo de nível de classe do registro local');
assert.deepEqual(JSON.parse(JSON.stringify(parsed.stats)),{
 str:{base:80,bonus:2},agi:{base:45,bonus:1},vit:{base:60},int:{base:20},dex:{base:70,bonus:3},luk:{base:10}
});
const fallback=api.linesFrom({text:'Nick: Maylon\nBase Level: 85\nSTR 80 + 2'});
assert.equal(fallback.length,3,'fallback separa texto quando OCR não entrega linhas');
assert.equal(api.linesFrom({lines:[{text:'STR 80',confidence:95},{text:'ruído',confidence:10}]}).length,1,'filtra linhas de baixa confiança');
const merged=api.combine({stats:{str:{base:70}}},{stats:{str:{base:80},agi:{base:30}},level:'99'});
assert.equal(merged.stats.str.base,70,'não sobrescreve dado já priorizado');
assert.equal(merged.stats.agi.base,30,'completa atributo ausente');
const source=fs.readFileSync('myn-ocr-character-fix.js','utf8');
assert.ok(source.includes('worker.setParameters({tessedit_pageseg_mode'), 'configura PSM pela API de parâmetros do worker');
assert.ok(!source.includes('recognize(canvas,{tessedit_pageseg_mode'), 'não passa PSM como opção de recognize');
console.log('OK: OCR parser — Nick, classe, níveis, HP/SP, Zeny, seis atributos, bônus, fallback de linhas, confiança e combinação.');
