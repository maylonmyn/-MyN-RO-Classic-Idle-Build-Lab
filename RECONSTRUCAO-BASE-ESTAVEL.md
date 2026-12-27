# Reconstrução MyN RO Classic Idle Build Manager

## Objetivo
Reconstruir o APK a partir da base estável identificada no commit `339e8449e7d4ccef0d3c3c991cbb9f451a632aef`, reaplicando em etapas as melhorias posteriores que forem compatíveis e comprovadamente funcionais.

## Isolamento Git
- Base de referência: `myn/rebuild-stable-baseline` (não desenvolver diretamente nela).
- Linha de trabalho: `myn/rebuild-from-stable-baseline`.
- Linha atual de desenvolvimento permanece separada: `myn/fix-webview-touch-startup`.
- Não fazer merge nem substituir a linha atual durante a reconstrução.

## Escopo obrigatório
Somente o APK MyN · RO Classic Idle Build Manager e seu conteúdo local: interface, navegação, personagens, atributos, habilidades, builds, equipamentos, OCR, enciclopédia, dados locais, backup e atualização do aplicativo.
Fora do escopo: servidor Ragnarok, cliente do jogo, hospedagem e infraestrutura de MMORPG.

## Restrições de dados
- Usar exclusivamente os arquivos já existentes no projeto/APK como fonte dos dados do jogo.
- Não consultar sites externos para completar classes, itens, habilidades, fórmulas, compatibilidades ou mecânicas.
- Não inventar fórmulas, compatibilidades ou valores ausentes.
- É permitido apagar personagens de teste; personagens reais do usuário não devem ser perdidos em atualização.

## Inventário observado na base
A base contém, entre outros, `MainActivity.java`, `index.html`, JSON locais e arquivos de configuração Android.
O manifesto informa: 457 monstros, 1.821 itens, 287 mapas, 539 skills, 46 classes, 18 guias, 33 builds, 99 montagens, 26 sistemas e 6 notas de atualização. Contagens devem ser validadas contra os arquivos reais antes de serem tratadas como garantidas.

## Requisitos funcionais recuperados das conversas
### Personagens
- Cadastro e gerenciamento de mais de um personagem.
- Seletor de personagem ao iniciar/entrar na área de personagem.
- Salvar, carregar e limpar ficha sem apagar outros personagens.
- Edição de nível base, nível de classe, classe, atributos e habilidades.
- Fluxo de evolução e troca/evolução de classe, com níveis e classe de destino.
- Importação por print/foto não pode ficar limitada ao último personagem editado.

### Builds e planejamento
- Builds organizadas por classe, nível e etapas de progressão.
- Exibir atributos, skills, equipamentos, cartas e rota de farm por etapa, em layout legível.
- Opções de build adequadas ao nível atual e build final.
- Comparação de item equipado/atual com item futuro ou drop.
- Recomendações de equipamento por slot, classe e nível, sem sugerir incompatibilidades não comprovadas.
- Planejador visual de habilidades com níveis, limites e pré-requisitos.
- Exibir claramente pontos de atributos/habilidades disponíveis e distribuídos.

### Enciclopédia e catálogo
- Organizar classes, itens, monstros, mapas e habilidades em categorias navegáveis.
- Separar armas, armaduras e demais equipamentos.
- Busca/autocomplete para classe, habilidade e item.
- Apresentar dados estruturados e legíveis; nunca despejar JSON bruto na interface.
- Usar ícones/imagens locais quando disponíveis; não depender de imagens externas para completar o catálogo.

### OCR / leitura de print e foto
- Importar por câmera/galeria/arquivo.
- Extrair nick, classe, níveis, atributos e habilidades, incluindo múltiplos personagens.
- Melhorar pré-processamento e leitura; tolerar variações de idioma/abreviações quando suportado.
- Mostrar resultado para conferência e correção antes de salvar.
- Não inserir valores incertos silenciosamente.

### Interface e experiência
- Português do Brasil.
- Mobile-first, responsiva e simples de usar.
- Hierarquia visual, alinhamento, tipografia e espaçamento consistentes.
- Navegação e botões precisam responder a toque real; sem sobreposição bloqueando interação.
- Tela inicial deve abrir na visão geral, não diretamente numa build.
- Conteúdo não deve ficar empurrado para o rodapé nem exigir zoom para operar.

### Atualização e preservação
- Atualização do app deve manter fichas/personagens locais.
- Validar atualização sobre instalação anterior e instalação limpa.
- Manter assinatura compatível entre versões distribuídas.
- A atualização automática deve ser verificada sem comprometer os dados do usuário.

## Defeitos relatados a reproduzir e corrigir
- Botões/ícones sem resposta ao toque; zoom/double-tap também falharam em teste reportado.
- OCR adicionava informação indevida, perdia caracteres e retornava idioma inadequado.
- Tela de builds com conteúdo mal organizado/JSON bruto.
- Falta de filtros e seleção adequada de equipamentos.
- Pontos de skills apareciam travados/zerados em teste anterior.
- Navegação inicial incorreta e fluxo de atualização GitHub sem conexão confiável.
- Testes no emulador falharam em diferentes tentativas; não mascarar falhas removendo asserts.

## Portões de qualidade antes de liberar APK
1. Build e validação estática.
2. Instalação limpa no emulador e abertura sem crash.
3. Toques reais em cada item de navegação e confirmação da página ativa após o evento.
4. Teste de cada botão/controle visível, inclusive câmera/galeria quando possível.
5. Criar/editar/salvar/alternar múltiplos personagens.
6. Atualizar sobre instalação anterior e confirmar preservação dos personagens.
7. Validar dados e renderização de builds, habilidades, itens e enciclopédia.
8. Só então gerar APK candidato para instalação pelo usuário; não chamar de estável antes de todos os portões.

## Método de trabalho
- Uma mudança por vez, em commits pequenos.
- Comparar a base com cada melhoria posterior antes de portar.
- Reutilizar código posterior apenas após inspeção e teste isolado.
- Registrar para cada item: conversa/origem, arquivo afetado, commit, teste e resultado.
- Manter este documento atualizado até o inventário de conversas e requisitos estar completo.

## Estado inicial desta reconstrução
- Branch de trabalho criada a partir do commit estável.
- Nenhuma alteração funcional portada ainda.
- A primeira tarefa é auditar o código e o histórico posterior, depois implementar o primeiro incremento de baixo risco.
