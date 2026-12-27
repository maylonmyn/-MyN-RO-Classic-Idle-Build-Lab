# MyN Builds Renew

Aplicativo novo, construído do zero, em português e mobile-first. A primeira versão inclui cadastro e seleção de múltiplos personagens, níveis, edição de atributos e armazenamento local.

## Fonte de dados
A lista de 46 classes veio do catálogo auditado da Wiki oficial RO Classic Idle: contentVersion 289, revisão 9d7ae0d4ca (25/12/2026). Habilidades, itens, builds, monstros e imagens aguardam integração validada. Não inventamos dados ausentes.

## Executar
Node.js 22: npm install, npm test, npm run dev.

## APK Android e Releases
Toda atualização enviada à branch `myn-builds-renew` executa automaticamente:
1. Instalação das dependências.
2. Testes automatizados (`npm test`).
3. Build web (`npm run build`).
4. Compilação do APK Android debug.
5. Publicação do APK como artifact do Actions (retenção de 90 dias).
6. Criação de uma GitHub Release versionada (`v0.2.N`) com o APK anexado e marcada como a Release mais recente.

A versão mais recente fica em **Releases → Latest** no GitHub. Cada atualização aprovada pelos testes gera uma nova versão; uma falha nos testes/build interrompe a publicação. Os APKs atuais são debug para testes, não releases assinadas para Play Store.

## Persistência
Personagens ficam localmente em myn-builds.characters.v1. Atualizações normais do app preservam dados; reinstalações ou limpeza dos dados do aplicativo podem removê-los.

## Limites desta primeira versão
Motor de cálculos, árvore de skills, equipamentos, comparador, OCR, backup e sincronização ainda não estão implementados.
