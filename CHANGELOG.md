# MyN · RO Classic Idle Build Lab — Histórico de versões

## 1.4.6 — revisão do catálogo e ficha de builds

- Catálogo local revisão 284: 1.821 itens, 539 habilidades, 46 classes, 457 monstros e 287 mapas.
- 34 builds e 100 montagens catalogadas, incluindo a build de teste do Lorde com lança.
- Comparação das lanças do Lorde e notas de pré-requisitos e interação de habilidades, respeitando os dados cadastrados.
- Seletor de equipamento por slot, busca, compatibilidade de classe/nível e filtros de armas de uma ou duas mãos.
- Detalhes das builds em janela modal, com rolagem interna e sem o antigo painel de detalhes no fim da lista.
- Validação automática da estrutura do catálogo, recursos locais, sintaxe JavaScript e renderização das builds.

### Limites e pendências conhecidos
- Há 28 classes finais; 11 ainda não possuem build cadastrada. Não são inventadas builds para preencher lacunas.
- Os ícones/sprites individuais dos itens ainda não estão associados ao catálogo; a pasta de ícones contém apenas o ícone geral do aplicativo.
- O OCR atual é focado na ficha do personagem (Nick, classe, níveis, HP/SP, Zeny e atributos). Não faz identificação visual confiável de equipamentos.
- O OCR carrega Tesseract e o modelo de português pela internet; a leitura não é totalmente offline.
- A câmera/seletor de arquivos, importação/exportação de backup e fluxos de atualização ainda precisam de testes funcionais dedicados em aparelho.
- O comparador de equipamentos é uma triagem heurística, não uma simulação exata de dano.
- As fórmulas do servidor não documentadas não são estimadas como se fossem oficiais.
- A branch de desenvolvimento permanece separada da branch `main` até autorização explícita para integração.

## 1.4.1 — melhorias de usabilidade

- Planejador de habilidades por classe, pré-requisitos e pontos informados pelo usuário.
- Importação de habilidades e atributos de montagens catalogadas.
- Autocomplete de equipamentos e filtros por slot, classe, nível e mãos.
- Backup local de ficha, distribuições de habilidades e saldos.
- Cache offline dos recursos locais.
