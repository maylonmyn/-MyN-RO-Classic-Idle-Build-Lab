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

## Regras obrigatórias da árvore de habilidades
- Cada habilidade deve estar vinculada explicitamente às classes que podem aprendê-la, conforme o catálogo oficial.
- Exibir apenas habilidades válidas para a classe selecionada; nunca sugerir ou permitir skills exclusivas de outra classe.
- Respeitar pré-requisitos entre habilidades, níveis mínimos, nível máximo por habilidade e pontos disponíveis.
- Ao alterar uma skill, recalcular imediatamente dependências e pontos restantes; impedir combinações inválidas e explicar o motivo do bloqueio.
- Se a Wiki não publicar algum requisito, nível ou vínculo de classe, marcar como pendente e não presumir valores.

## Duas builds sugeridas por personagem
Para cada classe/personagem, gerar duas propostas distintas usando somente dados e regras confirmados:
1. **Build com cartas/slots:** otimizar a combinação de equipamentos com slots e cartas compatíveis, respeitando classe, restrições, efeitos e disponibilidade oficial.
2. **Build de dano sem depender de slots:** priorizar o maior dano possível sem exigir equipamentos com slots ou cartas; usar equipamentos sem slot quando forem válidos e superiores dentro dessa regra.

As duas propostas devem mostrar equipamentos, atributos e habilidades recomendados, dano estimado somente quando houver fórmula oficial suficiente, requisitos atendidos/pendentes e justificativa da escolha. Não inventar dano, efeitos, cartas ou compatibilidade. Quando não houver dados suficientes para calcular ou montar uma opção válida, informar claramente o que está pendente em vez de fabricar uma build.
