import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {CLASSES,CATALOG_META,CLASS_DATA,CLASS_EVOLUTION,SKILLS,ITEMS,BUILDS} from '../src/catalog.js';

test('catálogo oficial contém 46 classes',()=>{
  assert.equal(CLASSES.length,46);
  assert.equal(CATALOG_META.contentVersion,289);
  assert.ok(CLASSES.some(x=>x.nome==='Atirador de Elite'));
});
test('aplicativo pt-BR e telas principais',async()=>{
  const h=await readFile(new URL('../index.html',import.meta.url),'utf8');
  const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  assert.match(h,/lang="pt-BR"/);
  for(const s of ['function home','function create','function detail']) assert.ok(m.includes(s));
});
test('paleta aprovada',async()=>{
  const c=await readFile(new URL('../src/styles.css',import.meta.url),'utf8');
  for(const x of ['#211F28','#2B2934','#E5E1E8','#817A96','#AAA1BA']) assert.ok(c.includes(x));
});
test('não inventa cálculo de jogo',async()=>{
  const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  assert.match(m,/cálculos de pontos serão ativados com as regras oficiais/);
});

test('edição de níveis fica na primeira aba, acima dos atributos',async()=>{
  const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  assert.match(m,/id="level-base"/);
  assert.match(m,/id="level-job"/);
  assert.match(m,/id="save-levels"/);
  assert.doesNotMatch(m,/prompt\(/);
  assert.match(m,/if\(tab==='attrs'\)/);
});

test('cadastro oferece ID de conta opcional sem senha',async()=>{
  const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  assert.match(m,/name="accountId"/);
  assert.ok(m.includes("accountId:String(f.get('accountId')||'').trim()"));
});

test('seleção começa por conta e depois mostra personagens vinculados',async()=>{
  const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  assert.match(m,/function accountKey/);
  assert.match(m,/data-account/);
  assert.match(m,/data-id/);
  assert.match(m,/selectedAccount/);
});
test('cadastro de classe possui busca incremental',async()=>{
  const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  assert.match(m,/id="class-search"/);
  assert.match(m,/id="class-select"/);
  assert.match(m,/search\.oninput/);
  assert.match(m,/normalize\('NFD'\)/);
});


test('grafo de evolução e árvores usam registros oficiais',()=>{
  assert.ok(CLASS_EVOLUTION.Novice.includes('Swordman'));
  assert.ok(CLASS_EVOLUTION.Archer.includes('Hunter'));
  assert.ok(CLASS_DATA.Wizard.arvore.some(x=>x.skill==='WZ_FIREPILLAR'));
  assert.ok(SKILLS.some(x=>x.id==='WZ_FIREPILLAR'));
  assert.ok(ITEMS.some(x=>x.nome==='Espada'));
});
test('ficha oferece planejamento de evolução sem trocar a classe atual',async()=>{
  const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  assert.match(m,/data-tab="evolution"/);
  assert.match(m,/data-plan-class/);
  assert.match(m,/plannedClass/);
});

test('árvore filtra pela classe e valida pré-requisitos',async()=>{
  const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  assert.match(m,/CLASS_DATA\[c\.className\]/);
  assert.match(m,/skill-class-tabs/);
  assert.match(m,/skill-tree-title/);
  assert.match(m,/addAncestors/);
  assert.match(m,/Deseja distribuir automaticamente os pontos/);
  assert.match(m,/data-skill-level/);
});
test('catálogo de itens filtra classe e permite planejar itens',async()=>{
  const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  assert.match(m,/CATÁLOGO OFICIAL DE ITENS/);
  assert.match(m,/classesChave/);
  assert.match(m,/plannedItems/);
  assert.match(m,/data-add-item/);
});

test('todas as 46 árvores apontam para habilidades existentes',()=>{
  for(const cls of Object.values(CLASS_DATA)){
    assert.ok(Array.isArray(cls.arvore),cls.id+' sem árvore');
    for(const node of cls.arvore) assert.ok(SKILLS.some(skill=>skill.id===node.skill),cls.id+' referencia habilidade ausente: '+node.skill);
  }
});
test('compatibilidade de classes dos itens usa somente IDs oficiais',()=>{
  const classIds=new Set(CLASSES.map(x=>x.id));
  for(const item of ITEMS) for(const id of item.classesChave||[]) assert.ok(classIds.has(id),item.nome+' referencia classe desconhecida: '+id);
});

test('builds oficiais alimentam recomendações por classe',()=>{
  assert.ok(BUILDS.length>=30);
  assert.ok(BUILDS.some(b=>b.classe==='Wizard'));
  assert.ok(BUILDS.some(b=>b.classe==='Sniper'));
});
test('recomendações podem ser planejadas sem sobrescrever atributos',async()=>{
  const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  assert.match(m,/builds=BUILDS\.filter/);
  assert.match(m,/data-plan-build/);
  assert.match(m,/plannedBuild/);
});

test('avisa ao cadastrar a quinta conta sem bloquear a decisão do jogador',async()=>{
  const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  assert.match(m,/existing\.length>=4/);
  assert.match(m,/Você está cadastrando a 5ª conta ou mais/);
  assert.match(m,/O servidor permite <b>no máximo 4 contas por jogador<\/b>/);
  assert.match(m,/account-warning-confirm/);
  assert.match(m,/account-warning-cancel/);
  assert.match(m,/new Set\(all\.map\(accountKey\)\)/);
});
test('seleção de personagem mostra o retrato oficial da classe após os níveis',async()=>{
  const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  assert.match(m,/class-icon-wrap/);
  assert.match(m,/CLASS_DATA\[c\.className\].*job/);
  assert.match(m,/\/assets\/classes\//);
  assert.match(m,/Base \$\{c\.baseLevel\} \/ Classe \$\{c\.jobLevel\}/);
});
test('alerta de conta e retrato de classe têm estilo visível e responsivo',async()=>{
  const c=await readFile(new URL('../src/styles.css',import.meta.url),'utf8');
  assert.match(c,/\.account-warning-backdrop/);
  assert.match(c,/\.warning-continue/);
  assert.match(c,/\.class-icon-wrap/);
});

test('usa o logo MyN como reserva quando não existe ícone oficial e lista as classes',async()=>{
  const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  assert.match(m,/myn-logo\.svg/);
  assert.match(m,/function auditClassIcons\(\)/);
  assert.match(m,/Logo MyN aplicado como ícone reserva/);
  assert.match(m,/\/assets\/classes\//);
  assert.match(m,/class-icon-fallback/);
  const c=await readFile(new URL('../src/styles.css',import.meta.url),'utf8');
  assert.match(c,/\.missing-class-icons/);
  assert.match(c,/\.class-icon-fallback/);
});


test('atributos começam vazios e aceitam entrada numérica direta',async()=>{
  const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  assert.match(m,/base:null,bonus:null/);
  assert.match(m,/value="\$\{c\.attributes\?\.\[a\]\?\.base\?\?''\}"/);
  assert.match(m,/inp\.value\.trim\(\)===''\?null:Number\(inp\.value\)/);
});
test('busca de itens ignora maiúsculas, minúsculas e acentos',async()=>{
  const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  assert.match(m,/function normalizeText\(v\).*toLowerCase\(\)/);
  assert.match(m,/normalizeText\(x\.nome\+' '\+x\.subtipo/);
});
test('aba BOT usa rotas, monstros, níveis e dicas do catálogo oficial',async()=>{
  const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  assert.match(m,/data-tab="bot"/);
  assert.match(m,/function buildContext/);
  assert.match(m,/alvosNomes/);
  assert.match(m,/Configurações e cuidados do BOT/);
  assert.match(m,/O aplicativo não executa ações no jogo/);
});
test('equipamentos sugeridos são opcionais e podem ser cancelados',async()=>{
  const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  assert.match(m,/Ver \$\{suggestedItems\.length\} sugestão/);
  assert.match(m,/cancel-suggestions/);
  assert.match(m,/data-suggest-item/);
});

test('personagens podem ser exportados e restaurados por backup JSON',async()=>{
  const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  assert.match(m,/format:'myn-builds-backup'/);
  assert.match(m,/function exportBackup\(\)/);
  assert.match(m,/async function restoreBackup\(file\)/);
  assert.match(m,/Restaurar backup/);
  assert.match(m,/O backup contém personagem incompleto ou inválido/);
  assert.match(m,/Os dados atuais deste aparelho serão substituídos/);
});

test('builds exibem progressão por fase, equipamentos e cartas do catálogo',async()=>{
  const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  assert.match(m,/RECOMENDAÇÕES POR ETAPA/);
  assert.match(m,/recommended-build/);
  assert.match(m,/activeBuild/);
  assert.match(m,/p\.equipamento/);
  assert.match(m,/p\.cartas/);
  assert.match(m,/current-phase/);
  assert.match(m,/resumoFonte/);
});
test('recomendações de cartas e equipamentos usam IDs existentes quando disponíveis',()=>{
  for(const build of BUILDS) for(const phase of build.fases||[]){
    for(const entry of [...(phase.equipamento||[]),...(phase.cartas||[])]){
      assert.ok(Number.isFinite(Number(entry.item)),build.nome+' possui item sem ID numérico');
    }
  }
});

test('refino e encantamentos ficam registrados separadamente sem somar bônus não confirmados',async()=>{
  const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  assert.match(m,/equipmentDetails/);
  assert.match(m,/data-refine/);
  assert.match(m,/data-enchants/);
  assert.match(m,/data-save-item-detail/);
  assert.match(m,/Bônus de refino\/encantamento não são somados/);
  assert.match(m,/refinavel/);
});

test('BOT considera a build escolhida, níveis, atributos e habilidades registradas',async()=>{
  const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  assert.match(m,/id="bot-build"/);
  assert.match(m,/currentAttrs/);
  assert.match(m,/currentSkills\[x\.skill\]/);
  assert.match(m,/plannedGear/);
  assert.match(m,/c\.activeBuild/);
});

test('armazenamento compartilhado fica fora do localStorage e usa Documentos',async()=>{
  const s=await readFile(new URL('../src/storage.js',import.meta.url),'utf8');
  assert.match(s,/Directory\.Documents/);
  assert.match(s,/const folder = 'MyN Builds'/);
  assert.ok(s.includes("const file = folder + '/characters.json'"));
  assert.match(s,/Filesystem\.writeFile/);
  assert.match(s,/Filesystem\.readFile/);
  assert.match(s,/requestPermissions/);
});
test('OCR permite câmera, galeria e revisão antes de aplicar dados',async()=>{
  const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  assert.match(m,/capture="environment"/);
  assert.match(m,/id="ocr-gallery"/);
  assert.match(m,/createWorker\('por\+eng'/);
  assert.match(m,/showOcrReview/);
  assert.match(m,/ocr-reparse/);
  assert.match(m,/ocr-apply/);
  assert.match(m,/Aplicar os dados revisados/);
});
test('comparador apresenta diferenças somente dos atributos publicados',async()=>{
  const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  assert.match(m,/function compareEquipment/);
  assert.match(m,/data-current-slot/);
  assert.match(m,/Comparação publicada · atual × planejado/);
  assert.match(m,/não estima dano final/);
});

test('workflow oferece assinatura persistente condicional sem expor a chave',async()=>{
  const w=await readFile(new URL('../.github/workflows/android-apk.yml',import.meta.url),'utf8');
  assert.match(w,/MYN_ANDROID_KEYSTORE_BASE64/);
  assert.match(w,/MYN_ANDROID_KEYSTORE_PASSWORD/);
  assert.match(w,/MYN_ANDROID_KEY_ALIAS/);
  assert.match(w,/MYN_ANDROID_KEY_PASSWORD/);
  assert.match(w,/apksigner\" sign/);
  assert.match(w,/apksigner\" verify/);
  assert.match(w,/steps\.sign\.outputs\.signed/);
});
test('OCR registra habilidades e itens apenas após marcação explícita',async()=>{
  const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  assert.match(m,/data-ocr-skill=/);
  assert.match(m,/data-ocr-item=/);
  assert.match(m,/data-ocr-skill\]:checked/);
  assert.match(m,/data-ocr-item\]:checked/);
});
test('comparador salva equipamento atual separado do planejado',async()=>{
  const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  assert.match(m,/equippedItems/);
  assert.match(m,/plannedItems/);
  assert.match(m,/data-current-slot/);
});

test('BOT apresenta áreas de MVP e PT como pendentes enquanto não houver dados auditados',async()=>{
  const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  assert.match(m,/Caça a MVP/);
  assert.match(m,/Estratégia de grupo \(PT\)/);
  assert.match(m,/Pendente de catalogação/);
  assert.match(m,/Nenhum chefe será recomendado por suposição/);
});

test('release usa token nativo do workflow e artefato permanece independente',async()=>{
  const w=await readFile(new URL('../.github/workflows/android-apk.yml',import.meta.url),'utf8');
  assert.match(w,/contents: write/);
  assert.match(w,/GH_TOKEN: \$\{\{ github\.token \}\}/);
  assert.match(w,/gh release create/);
  assert.match(w,/actions\/upload-artifact@v4/);
});

test('aba Build sugerida avalia ficha, requisitos e melhorias com dados oficiais',async()=>{
  const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  assert.match(m,/data-tab="builds"/);
  assert.match(m,/function renderSuggestedBuild/);
  assert.match(m,/const evaluateBuild=/);
  assert.match(m,/rankedBuilds=classBuilds\.map\(evaluateBuild\)/);
  assert.match(m,/node\?\.preReq\|\|\[\]\)\.every/);
  assert.match(m,/done:current>=target&&prerequisites\.every/);
  assert.match(m,/Maior aderência à ficha/);
  assert.match(m,/AVALIAÇÃO COMPLETA DO PERSONAGEM/);
  assert.match(m,/aderência à etapa publicada/i);
  assert.match(m,/Pré-requisitos oficiais/);
  assert.match(m,/Origem catalogada/);
  assert.match(m,/data-recommend-add/);
  assert.match(m,/isPhaseClassValid/);
  assert.match(m,/MELHORIAS DE ATRIBUTOS/);
  assert.match(m,/CARTAS E ENCAIXES/);
  assert.match(m,/não estima DPS/);
});
test('avaliação não aplica atributos ou habilidades automaticamente',async()=>{
  const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  assert.match(m,/Não alteramos seus atributos automaticamente/);
  assert.match(m,/Pré-requisitos oficiais/);
  assert.match(m,/all\[i\]\.plannedItems\.push\(id\)/);
});

test('ícones oficiais de habilidades usam assets locais; ausência não recebe logo substituto',async()=>{
  const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  const css=await readFile(new URL('../src/styles.css',import.meta.url),'utf8');
  assert.ok(m.includes("/assets/skills/"));
  assert.ok(m.includes("if(typeof raw!=='string'||!raw)return ''"));
  assert.ok(m.includes('onerror="this.remove()"'));
  assert.ok(m.includes("class-icon-fallback"));
  assert.ok(m.includes("visualImage(skill,node.nome)"));
  assert.ok(m.includes("visualImage(x,x.nome)"));
  assert.ok(css.includes(".catalog-icon"));
  assert.ok(!m.includes("visualImage({imagem:'/myn-logo.svg'}"));
});

test('detalhes de drop exibem chance e informações completas de mapa',async()=>{
  const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  assert.ok(m.includes("Chance registrada:"));
  assert.ok(m.includes("map.nivelQueAbre"));
  assert.ok(m.includes("map.quantidade"));
  assert.ok(m.includes("Imagem oficial do monstro não disponível"));
  assert.ok(ITEMS.some(item=>item.fontes?.drops?.some(drop=>drop.chance!==undefined&&drop.mapas?.some(map=>map.nivelQueAbre))));
});


test('exportação de ficha em imagem identifica conta e ID do personagem',async()=>{const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');assert.ok(m.includes('function exportCharacterImage'));assert.ok(m.includes('ID do personagem:'));assert.ok(m.includes('const account=accountKey(c)'));assert.ok(m.includes('export-character-image'));});
test('ficha centraliza nick, mostra retrato da classe e mantém animação suave',async()=>{const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');const c=await readFile(new URL('../src/styles.css',import.meta.url),'utf8');assert.ok(m.includes('nick-marquee'));assert.ok(m.includes('character-class-icon'));assert.ok(c.includes('grid-template-columns:repeat(4,minmax(0,1fr))'));assert.ok(c.includes('nick-color-cycle'));assert.ok(c.includes('prefers-reduced-motion'));});
test('habilidades possuem subabas por linha de classe e contador inline vazio quando zero',async()=>{const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');assert.ok(m.includes('skill-class-tabs'));assert.ok(m.includes('addAncestors'));assert.ok(m.includes('skill-counter'));assert.ok(m.includes("(lvl||'')"));});
test('comparação de atributos da build sugerida ignora bônus',async()=>{const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');assert.ok(m.includes('Number(c.attributes[key].base),target=Number(milestone[k])'));});


test('lupa acompanha entrada numérica manual em tempo real',async()=>{
  const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  const c=await readFile(new URL('../src/styles.css',import.meta.url),'utf8');
  assert.match(m,/const numericLoupe=/);
  assert.match(m,/focusin/);
  assert.match(m,/input\[type="number"\]/);
  assert.match(m,/numeric-loupe-label/);
  assert.match(c,/\.numeric-loupe/);
  assert.match(c,/pointer-events:none/);
});

test('pesquisa de itens abre detalhes com monstros e mapas de drop catalogados',async()=>{const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');const c=await readFile(new URL('../src/styles.css',import.meta.url),'utf8');assert.ok(m.includes('function openItemInfo'));assert.ok(m.includes('data-item-info'));assert.ok(m.includes('fontes.drops'));assert.ok(m.includes('drop-maps'));assert.ok(c.includes('.item-modal-backdrop'));});
test('ícones oficiais de habilidades usam o diretório local empacotado',async()=>{const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');assert.ok(m.includes("replace(/^\\/ragidle\\/skills\\//,'/assets/skills/')"));});

test('imagem oficial de monstro ausente é informada sem sprite ou logo inventado',async()=>{const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');assert.ok(m.includes('Imagem oficial do monstro não disponível'));assert.ok(m.includes('Nenhuma imagem genérica ou logo será usada como substituto'));assert.ok(!m.includes('drop-monster-placeholder'));});


test('workflow define metadados Android antes da compilação e publica versão distinta',async()=>{
  const w=await readFile(new URL('../.github/workflows/android-apk.yml',import.meta.url),'utf8');
  assert.ok(w.includes('Definir versão do APK e do Android'));
  assert.ok(w.indexOf('Definir versão do APK e do Android')<w.indexOf('Build debug APK'));
  assert.ok(w.includes('versionCode'));
  assert.ok(w.includes('versionName'));
  assert.ok(w.includes('steps.apk.outputs.apk'));
});

test('edição do personagem fica no cabeçalho e aba Melhorei é removida',async()=>{const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');assert.ok(m.includes('data-edit-field="name"'));assert.ok(m.includes('data-edit-field="className"'));assert.ok(m.includes('data-edit-field="accountId"'));assert.ok(m.includes('header-skill-points'));assert.ok(m.includes('data-tab="skills"'));assert.ok(!m.includes('data-tab="update"'));assert.ok(m.includes('progressHistory'));assert.ok(m.includes("function isRebirthTransition(from,to)"));});
test('distribuição automática de pré-requisitos pergunta e respeita orçamento total',async()=>{const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');assert.ok(m.includes('Deseja distribuir automaticamente os pontos'));assert.ok(m.includes('skillSpent(current)+addCost>total'));assert.ok(m.includes('skillPointsTotal'));});
test('mudança de classe só segue caminhos oficiais catalogados',async()=>{const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');assert.ok(m.includes('CLASS_EVOLUTION[oldClass]||[]).includes(target)'));});

test('pré-requisitos automáticos são persistidos na ficha',async()=>{const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');assert.ok(m.includes('Object.assign(updated,autoAssigned)'));assert.ok(m.includes('Nenhum ponto foi distribuído'));});
test('caminho de evolução usa histórico real do personagem',async()=>{const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');assert.ok(m.includes('history.map(h=>h.className)'));});

test('renascimento de classe 2 não trans também reinicia a distribuição',async()=>{const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');assert.ok(m.includes("function isRebirthTransition(from,to){return to==='Novice_High'&&Number(CLASS_DATA[from]?.grau)===2}"));assert.ok(m.includes('isRebirthTransition(oldClass,target)'));assert.equal(CLASS_DATA.Wizard.grau,2);assert.equal(CLASS_DATA.Novice_High.transclasse,true);});

test('importação por print permite informar ID da conta e preserva vínculo ao aplicar',async()=>{const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');assert.ok(m.includes('id="ocr-account"'));assert.ok(m.includes("accountId=root.querySelector('#ocr-account').value.trim()"));assert.ok(m.includes("if(accountId)c.accountId=accountId"));assert.ok(m.includes("accountId,className,baseLevel"));assert.ok(m.includes("root.querySelector('#ocr-target').onchange"));});
