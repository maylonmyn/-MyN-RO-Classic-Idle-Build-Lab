# MyN Builds Renew

Aplicativo novo, construído do zero, em português e mobile-first. A primeira versão inclui cadastro e seleção de múltiplos personagens, níveis, edição de atributos e armazenamento local.

## Fonte de dados
A lista de 46 classes veio do catálogo auditado da Wiki oficial RO Classic Idle: contentVersion 289, revisão 9d7ae0d4ca (25/12/2026). Habilidades, itens, builds, monstros e imagens aguardam integração validada. Não inventamos dados ausentes.

## Executar
Node.js 22: npm install, npm test, npm run dev.

## APK Android
O workflow Build Android APK gera um APK debug no GitHub Actions a cada atualização relevante da branch myn-builds-renew ou por execução manual. O arquivo fica no artifact myn-builds-debug-apk.

## Persistência
Personagens ficam localmente em myn-builds.characters.v1. Atualizações normais do app preservam dados; reinstalações ou limpeza dos dados do aplicativo podem removê-los.

## Limites desta primeira versão
Motor de cálculos, árvore de skills, equipamentos, comparador, OCR, backup e sincronização ainda não estão implementados.
