import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {CLASSES,CATALOG_META,CLASS_DATA,CLASS_EVOLUTION,SKILLS,ITEMS} from '../src/catalog.js';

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

test('recomendações MyN não consomem builds prontas da Wiki',async()=>{
  const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  assert.match(m,/function renderSuggestedBuild/);
  assert.match(m,/ANÁLISE INDEPENDENTE MYN/);
  assert.match(m,/const scoreItem=/);
  assert.match(m,/data-myn-plan/);
  assert.doesNotMatch(m,/BUILDS\.filter|buildContext|recommended-build|data-plan-build/);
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
test('BOT é consultivo e não reaproveita estratégias ou builds da Wiki',async()=>{
  const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  assert.match(m,/data-tab="bot"/);
  assert.match(m,/BOT · Painel consultivo/);
  assert.match(m,/O BOT não executa ações no jogo/);
  assert.match(m,/Pendente de validação/);
  assert.doesNotMatch(m,/function buildContext|id="bot-build"|BUILDS\.filter/);
});
test('equipamentos são editáveis diretamente em Atributos e Equipamentos',async()=>{
  const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  const c=await readFile(new URL('../src/styles.css',import.meta.url),'utf8');
  assert.match(m,/data-equipped-slot/);
  assert.match(m,/equippedItems/);
  assert.match(m,/character-silhouette/);
  assert.match(m,/data-equipped-info/);
  assert.doesNotMatch(m,/data-tab="gear"/);
  assert.match(c,/\.equipment-slots-grid/);
  assert.match(c,/\.character-silhouette/);
});
test('catálogo pesquisável continua acessível sem aba antiga de equipamentos',async()=>{
  const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  assert.match(m,/data-tab="catalog"/);
  assert.match(m,/else if\(tab==='catalog'\)/);
  assert.match(m,/id="item-search"/);
  assert.match(m,/data-add-item/);
  assert.match(m,/data-item-info/);
  assert.doesNotMatch(m,/data-tab="gear"/);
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

test('catálogo de itens não exibe fases, cartas ou estratégias de builds da Wiki',async()=>{
  const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  assert.match(m,/CATÁLOGO OFICIAL DE ITENS/);
  assert.match(m,/data-item-info/);
  assert.match(m,/sources\.drops/);
  assert.doesNotMatch(m,/RECOMENDAÇÕES POR ETAPA|recommended-build|BUILDS\.filter|data-plan-build/);
});
test('candidatos de equipamento e cartas usam IDs e atributos do catálogo',()=>{
  const ids=new Set(ITEMS.map(x=>x.id));
  assert.ok(ids.size>1000);
  assert.ok(ITEMS.some(x=>x.tipo==='Arma'&&x.classesChave?.length));
  assert.ok(ITEMS.some(x=>x.tipo==='Carta'&&Object.keys(x.bonus||{}).length));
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

test('painel BOT considera apenas ficha atual e não seleciona build pronta',async()=>{
  const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  assert.match(m,/const currentSkills=skillLevels\(c\)/);
  assert.match(m,/currentAttrs/);
  assert.match(m,/c\.equippedItems/);
  assert.doesNotMatch(m,/id="bot-build"|c\.activeBuild|plannedGear/);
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

test('BOT não inventa alvos sem catálogo independente validado',async()=>{
  const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  assert.match(m,/BOT · Painel consultivo/);
  assert.match(m,/Pendente de validação/);
  assert.match(m,/Nenhum alvo será indicado/);
  assert.doesNotMatch(m,/Caça a MVP|Estratégia de grupo \(PT\)/);
});
test('release usa token nativo do workflow e artefato permanece independente',async()=>{
  const w=await readFile(new URL('../.github/workflows/android-apk.yml',import.meta.url),'utf8');
  assert.match(w,/contents: write/);
  assert.match(w,/GH_TOKEN: \$\{\{ github\.token \}\}/);
  assert.match(w,/gh release create/);
  assert.match(w,/actions\/upload-artifact@v4/);
});

test('análise independente avalia atributos, habilidades e itens do catálogo',async()=>{
  const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  assert.match(m,/data-tab="builds"/);
  assert.match(m,/function renderSuggestedBuild/);
  assert.match(m,/ANÁLISE INDEPENDENTE MYN/);
  assert.match(m,/const rankedStats=/);
  assert.match(m,/const scoreItem=/);
  assert.match(m,/Próximos níveis/);
  assert.match(m,/Cartas para avaliar/);
  assert.match(m,/[Nn]ão é simulação de dano/);
  assert.doesNotMatch(m,/BUILDS\.filter|recommended-build|data-recommend-add/);
});
test('análise não altera atributos ou habilidades e exige ação para planejar item',async()=>{
  const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  assert.match(m,/data-myn-plan/);
  assert.match(m,/all\[i\]\.plannedItems\.push\(id\)/);
  const start=m.indexOf('function renderSuggestedBuild'),end=m.indexOf('function isRebirthTransition',start),renderer=m.slice(start,end);assert.doesNotMatch(renderer,/\.attributes\s*=|\.skills\s*=/);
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
test('análise MYN considera bônus junto aos atributos para perfil estatístico',async()=>{const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');assert.ok(m.includes("total=k=>base(k)+bonus(k)"));assert.ok(m.includes('ANÁLISE INDEPENDENTE MYN'));});


test('ampliação é acionada nas imagens, nunca nos campos de texto',async()=>{
  const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  const c=await readFile(new URL('../src/styles.css',import.meta.url),'utf8');
  assert.match(m,/img\.catalog-icon,img\.character-class-icon/);
  assert.match(m,/image-zoom-backdrop/);
  assert.match(m,/image-zoom-full/);
  assert.doesNotMatch(m,/numericLoupe|input\[type="number"\].*AMPLIAÇÃO/);
  assert.match(c,/\.image-zoom-backdrop/);
  assert.match(c,/\.image-zoom-full/);
});
test('árvore de habilidades não adiciona evoluções futuras',async()=>{
  const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  const tree=m.slice(m.indexOf("}else if(tab==='skills')"),m.indexOf("}else if(tab==='builds')"));
  assert.match(tree,/addAncestors\(c\.className\)/);
  assert.doesNotMatch(tree,/addDescendants|CLASS_EVOLUTION\[id\]/);
});
test('armas sugeridas respeitam a classe e itens visuais ficam fora das seleções',async()=>{
  const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  assert.match(m,/Wizard:\['Cajado','Cajado 2M'\]/);
  assert.match(m,/function isVisualItem/);
  assert.match(m,/recommendedWeaponSubtypes\(classId\)\.includes\(item\.subtipo\)/);
  assert.match(m,/function recommendedEquipmentKeys/);
  assert.match(m,/Object\.entries\(bonus\)\.some\(\(\[key,value\]\)=>keys\.includes\(key\)&&Number\(value\)>0\)/);
  assert.match(m,/!isVisualItem\(x\)/);
});
test('logo exibe MYN por extenso e ícones de classe têm tamanho compacto',async()=>{
  const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  const logo=await readFile(new URL('../public/myn-logo.svg',import.meta.url),'utf8');
  const c=await readFile(new URL('../src/styles.css',import.meta.url),'utf8');
  assert.match(logo,/>MYN<\/text>/);
  assert.match(m,/alt="Logotipo MYN"/);
  assert.match(c,/\.character-class-icon\{width:34px;height:34px/);
});

test('pesquisa de itens abre detalhes com monstros e mapas de drop catalogados',async()=>{const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');const c=await readFile(new URL('../src/styles.css',import.meta.url),'utf8');assert.ok(m.includes('function openItemInfo'));assert.ok(m.includes('data-item-info'));assert.ok(m.includes('sources.drops'));assert.ok(m.includes('drop-maps'));assert.ok(c.includes('.item-modal-backdrop'));});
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
test('edição inline do cabeçalho substitui prompts e mantém classe dentro da evolução oficial',async()=>{
  const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  assert.match(m,/header-inline-editor/);
  assert.match(m,/data-inline-save/);
  assert.match(m,/data-inline-cancel/);
  assert.doesNotMatch(m,/prompt\(/);
  assert.match(m,/CLASS_EVOLUTION\[target.className\]/);
  assert.match(m,/progressHistory\.push/);
});
test('pontos informados no cabeçalho representam saldo disponível e são debitados',async()=>{
  const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  assert.match(m,/header-skill-points/);
  assert.match(m,/if\(addCost>total\)/);assert.match(m,/latest=read\(\)\.find\(x=>x\.id===c\.id\)\|\|c/);
  assert.match(m,/skillPointsAvailable=Math\.max\(0,total-addCost\+Math\.max\(0,old-value\)\)/);
});
test('migra orçamento legado para saldo disponível sem conceder pontos duplicados',async()=>{
  const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  assert.match(m,/function availableSkillPoints\(c\)/);
  assert.match(m,/\(Number\(c\.skillPointsTotal\)\|\|0\)-skillSpent\(skillLevels\(c\)\)/);
  assert.match(m,/skillPointsAvailable=value;delete all\[i\]\.skillPointsTotal/);
});
test('distribuição automática de pré-requisitos pergunta e respeita saldo disponível',async()=>{const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');assert.ok(m.includes('Deseja distribuir automaticamente os pontos'));assert.ok(m.includes('if(addCost>total)'));assert.ok(m.includes('skillPointsAvailable=Math.max(0,total-addCost+Math.max(0,old-value))'));assert.ok(m.includes('skillPointsTotal'));});
test('mudança de classe só segue caminhos oficiais catalogados',async()=>{const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');assert.ok(m.includes('(CLASS_EVOLUTION[target.className]||[]).includes(value)||rebirth'));});

test('pré-requisitos automáticos são persistidos na ficha',async()=>{const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');assert.ok(m.includes('Object.assign(updated,autoAssigned)'));assert.ok(m.includes('Nenhum ponto foi distribuído'));});
test('caminho de evolução mostra histórico real do personagem',async()=>{const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');assert.ok(m.includes('history.slice().reverse().map'));assert.ok(m.includes('Etapas anteriores'));assert.ok(m.includes('history.length'));});

test('renascimento de classe 2 não trans também reinicia a distribuição',async()=>{const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');assert.ok(m.includes("function isRebirthTransition(from,to){return to==='Novice_High'&&Number(CLASS_DATA[from]?.grau)===2}"));assert.ok(m.includes('isRebirthTransition(target.className,value)'));assert.equal(CLASS_DATA.Wizard.grau,2);assert.equal(CLASS_DATA.Novice_High.transclasse,true);});

test('importação por print permite informar ID da conta e preserva vínculo ao aplicar',async()=>{const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');assert.ok(m.includes('id="ocr-account"'));assert.ok(m.includes("accountId=root.querySelector('#ocr-account').value.trim()"));assert.ok(m.includes("if(accountId)c.accountId=accountId"));assert.ok(m.includes("accountId,className,baseLevel"));assert.ok(m.includes("root.querySelector('#ocr-target').onchange"));});
