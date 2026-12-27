// Dados carregados exclusivamente do catálogo oficial da Wiki, extraído e auditado.
import classesData from '../data/catalog/classes.json' with { type: 'json' };
import skillsData from '../data/catalog/skills.json' with { type: 'json' };
import itemsData from '../data/catalog/itens.json' with { type: 'json' };
import buildsData from '../data/catalog/builds.json' with { type: 'json' };

export const CLASSES = classesData.classes.map(({id,nome})=>({id,nome}));
export const CLASS_DATA = Object.fromEntries(classesData.classes.map(c=>[c.id,c]));
export const CLASS_EVOLUTION = Object.fromEntries(classesData.classes.map(c=>[c.id,c.para||[]]));
export const SKILLS = skillsData.skills;
export const ITEMS = itemsData.itens;
export const BUILDS = buildsData.builds;
export const CATALOG_META = {
  source:'Wiki oficial RO Classic Idle',
  contentVersion:classesData.conteudoVersion,
  revision:classesData.rev,
  classes:classesData.classes.length,
  skills:skillsData.skills.length,
  items:itemsData.itens.length,
  builds:buildsData.builds.length,
  otherDataStatus:'Catálogo oficial auditado e integrado'
};
