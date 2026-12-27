# Especificação do produto — MyN Builds Renew

## Objetivo
Aplicativo mobile-first para cadastrar personagens e montar, comparar e acompanhar builds de Ragnarok Online Classic Idle.

## Regras inegociáveis
1. A fonte dos dados de jogo é exclusivamente a Wiki oficial já extraída e auditada.
2. Não consultar ou mesclar fontes externas para preencher lacunas.
3. Não inventar atributos, habilidades, itens, fórmulas, níveis ou efeitos.
4. Dados ausentes: marcar como "Pendente de cadastro" ou "Não publicado".
5. Manter dados dos personagens em armazenamento local versionado e compatível com futuras atualizações.
6. OCR deve preencher uma prévia editável; nunca salvar silenciosamente dados incertos.
7. Todo botão e controle deve ter comportamento real e teste correspondente.

## Fluxos
- Início: listar personagens salvos, criar personagem e abrir ficha.
- Cadastro: nome, classe, nível base e nível de classe.
- Ficha: atributos-base, bônus, habilidades e equipamentos.
- Builds: opções para o nível atual (incluindo dano e suporte quando aplicáveis) e build final.
- Equipamentos: categorias separadas, comparação entre item equipado e item planejado.
- Importação: OCR por câmera/galeria com revisão campo a campo.
- Dados: exportar e restaurar backup local.
- Atualização: atualizar o aplicativo sem sobrescrever personagens.

## Critérios de UX
- Português brasileiro em toda a interface.
- Mobile-first, alvos de toque confortáveis e hierarquia visual simples.
- Paleta calma: #77718A, #A69DB5, #D5CFD9, #34323D, #E9E6E2.
- Ícones e imagens oficiais somente quando presentes no catálogo.
- Sem elementos que pareçam clicáveis quando não são.

## Etapas
1. Fundação limpa e navegação inicial.
2. Importador e validador do catálogo auditado.
3. Cadastro persistente de personagens.
4. Atributos, bônus e cálculos com fórmulas confirmadas.
5. Árvore de habilidades e presets por classe.
6. Equipamentos, cartas e comparador.
7. Builds atuais e finais.
8. OCR revisável.
9. Backup, atualização e empacotamento Android/PWA.
10. Auditoria funcional e testes em aparelho real.

## Fora do escopo desta primeira fundação
- Reaproveitar código ou telas do aplicativo antigo.
- Importar automaticamente personagens antigos.
- Consultar wikis, fóruns ou bancos de dados externos.
