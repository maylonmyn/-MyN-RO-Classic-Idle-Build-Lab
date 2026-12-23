# MyN · RO Classic Idle Build Lab — Histórico de versões

## 1.4.1 — melhorias de usabilidade

### OCR e captura
- Pré-processamento da imagem com ampliação e ajuste de contraste.
- Idioma configurável e indicador de confiança da leitura.
- Sugestões de classe e itens reconhecidos por correspondência com o catálogo local.
- A leitura continua sendo uma sugestão: o usuário deve confirmar antes de salvar.

### Personagem e builds
- Planejador de habilidades por classe com herança da árvore da classe anterior, níveis máximos e pré-requisitos.
- Orçamento de pontos informado pelo usuário e salvo por classe.
- Importação de habilidades e atributos de uma montagem catalogada.
- Controles de incremento/decremento dos atributos e resumo de base/bônus.
- Biblioteca visual mostra todos os arquétipos e etapas disponíveis.

### Equipamentos
- Autocomplete a partir do catálogo local.
- Filtros por slot, classe, nível e armas de uma ou duas mãos.
- Inclusão do item selecionado na ficha, preservando acessórios e cartas adicionais.

### Dados e segurança
- Backup local inclui ficha, distribuições de habilidades e orçamentos.
- Cache offline atualizado para os novos scripts.
- A versão estável da branch `main` permanece separada até a validação desta atualização.

### Limites conhecidos
- Os dados atuais contêm 33 arquétipos em 20 classes e 99 montagens.
- Somente Caçador e Justiceiro têm três builds catalogadas.
- Não são inventadas builds, bônus, cartas ou compatibilidades ausentes da fonte.
- O custo total de pontos de atributos permanece manual enquanto a fórmula completa não estiver documentada.
- A pontuação do comparador de equipamentos é uma triagem heurística, não um simulador exato de dano.
