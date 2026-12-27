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
- Tema escuro padrão: fundo #211F28, superfícies #2B2934, texto claro suave #E5E1E8 e acentos roxo acinzentado #817A96/lilás fosco #AAA1BA.
- Ícones e imagens oficiais somente quando presentes no catálogo.
- Sem elementos que pareçam clicáveis quando não são.


## Acessibilidade visual e tema escuro

O tema padrão do aplicativo deve ser escuro, fosco e confortável para pessoas com fotossensibilidade:
- Fundo geral escuro e pouco refletivo, com superfícies em grafite/ameixa muito escuro.
- Texto em tom claro suave, claramente legível sobre o fundo; contraste suficiente para leitura sem branco puro excessivamente brilhante.
- Roxo acinzentado e lilás fosco apenas como acentos discretos; sem neon, brilho intenso ou cores saturadas.
- Evitar flashes, cintilação, transições bruscas, parallax, animações intensas e mudanças repentinas de luminosidade.
- Respeitar a preferência do sistema por redução de movimento quando disponível; não usar animações como única forma de comunicar estado.
- Foco, campos, botões, estados selecionados e avisos devem permanecer distinguíveis no tema escuro, sem depender apenas da cor.
- Não usar preto absoluto nem texto cinza com contraste insuficiente; validar legibilidade em telas móveis com brilho baixo e alto.
- O tema escuro é a aparência padrão, não uma tela opcional escondida.
- A paleta anterior clara deixa de ser a base do fundo; preservar a identidade calma e dessaturada, adaptada para superfícies escuras.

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


## Captura automática por print ou foto (OCR)

A captura visual é uma funcionalidade obrigatória do produto, não apenas um campo de importação genérico.

### Entradas aceitas
- Selecionar print ou imagem já existente na galeria do aparelho.
- Tirar foto/captura usando a câmera do aparelho.
- Permitir selecionar outra imagem sem limitar o fluxo ao último personagem editado.
- Associar a captura a um personagem existente ou iniciar o cadastro de um novo personagem.

### Extração automática
Tentar reconhecer, quando visíveis e legíveis na imagem:
- Nick/nome do personagem.
- Classe.
- Nível base e nível de classe.
- Atributos STR, AGI, VIT, INT, DEX e LUK, distinguindo valor-base e bônus quando a tela permitir.
- Habilidades e respectivos níveis.
- Equipamentos, cartas e slots, somente quando identificáveis com confiança suficiente.

### Revisão e segurança dos dados
- Exibir uma prévia editável antes de gravar qualquer informação.
- Mostrar a imagem original junto dos campos extraídos para facilitar a conferência.
- Indicar campos não encontrados, ambíguos ou com baixa confiança; nunca completar por suposição.
- Permitir corrigir individualmente cada campo e descartar a captura.
- Não sobrescrever dados existentes sem confirmação explícita.
- Ao aplicar a captura a personagem existente, oferecer revisão das diferenças antes de atualizar a ficha.
- Suportar múltiplos personagens e múltiplas capturas, sem depender do personagem mais recentemente aberto.

### Critérios de aceite
- Testar prints com diferentes resoluções, cortes, escalas, temas e qualidade de imagem.
- Testar imagens com mais de um personagem/telas e impedir associação automática incorreta.
- Validar que valores extraídos preservam nomes, números, bônus e níveis; itens ilegíveis ficam pendentes.
- Testar câmera, galeria, cancelamento, nova tentativa, edição manual e confirmação.
- Nenhuma captura pode salvar silenciosamente valores não confirmados.

A implementação deve usar apenas o catálogo oficial auditado para validar classes, habilidades, itens e relações do jogo. O OCR pode ler texto visível na imagem, mas não pode usar fontes externas para inventar ou completar dados ausentes.


## Identificação e agrupamento por conta

No cadastro de personagem, incluir o campo **ID da conta** para identificar a conta à qual aquele personagem pertence.

- O ID da conta é um identificador textual informado pelo usuário; nunca solicitar nem armazenar senha da conta do jogo.
- O campo pode ficar vazio para quem não quiser informar o identificador.
- Vários personagens podem compartilhar o mesmo ID de conta.
- A lista inicial deve exibir a conta associada ao personagem e permitir agrupar/filtrar personagens por conta.
- Ao criar outro personagem, permitir selecionar um ID de conta já usado ou informar um novo.
- A edição do ID de conta deve atualizar o vínculo do personagem sem apagar atributos, habilidades, equipamentos ou outros dados.
- IDs iguais devem ser tratados como a mesma conta dentro do armazenamento local do aplicativo; não mesclar personagens.
- O backup e a restauração devem preservar os vínculos entre personagens e contas.
- Não presumir que o ID da conta seja único globalmente entre servidores; é apenas uma etiqueta local de organização.


## Correção obrigatória: habilidades filtradas pela classe selecionada

O personagem deve usar seu identificador oficial de classe como filtro obrigatório da árvore de habilidades. Exemplo: ao escolher **Bruxo** (classe `Wizard`), a tela não pode exibir a lista geral de 539 habilidades.

- Filtrar a lista pela relação oficial habilidade-classe, incluindo evoluções/linhas de classe apenas quando a Wiki confirmar a relação.
- Validar novamente no momento de adicionar/importar uma habilidade; esconder uma opção na interface não basta.
- Skills incompatíveis devem ser rejeitadas com explicação, inclusive as extraídas por OCR.
- Se os dados de vínculo ou pré-requisitos ainda não estiverem carregados/validados, mostrar estado explícito de indisponibilidade para a classe selecionada; não mostrar lista geral como se estivesse filtrada.
- Testes obrigatórios para Bruxo (`Wizard`) e para outras classes, incluindo tentativa de inserir uma habilidade incompatível.
- Critério de aceite: nenhuma habilidade fora da classe pode aparecer como opção selecionável ou ser salva na ficha.


## Edição de níveis na ficha

- Remover a edição de níveis por janelas prompt do navegador.
- Os níveis Base e Classe devem ser editáveis somente na primeira aba da ficha (Atributos).
- Posicionar o controle centralizado no topo da primeira aba, acima da lista de atributos/status.
- Usar dois campos numéricos compactos, claramente identificados, com aparência integrada ao tema escuro e botão discreto para salvar.
- Validar números inteiros positivos antes de salvar e atualizar a ficha/lista de personagens.
- Não exibir controles de edição de níveis nas abas Habilidades ou Equipamentos.


## Melhorias solicitadas — próxima etapa de produto

### Atributos e pesquisa rápida
- Os seis status devem iniciar vazios; campo vazio permanece vazio e não recebe o valor padrão 1.
- Busca de itens deve ignorar maiúsculas/minúsculas e acentos e aceitar correspondências parciais.

### Seleção semiautomática de equipamentos
- Oferecer sugestões compatíveis com classe e nível atual, sem aplicar automaticamente.
- O jogador pode aceitar item por item ou cancelar as sugestões sem alterar a ficha.
- Mostrar requisitos, encaixes, origem/drop e justificativa apenas quando houver dados no catálogo oficial.
- Refinamento (+N) e encantamentos devem ser registrados separadamente do item-base; bônus totais só podem ser calculados quando os efeitos estiverem documentados.

### Recomendações de build
- Exibir duas propostas por personagem: (1) opção avançada com equipamentos slotados, cartas e locais de drop; (2) opção de farm equilibrada entre dano e defesa para sustentar o combate.
- Apresentar quatro conjuntos de progressão, incluindo os conjuntos Éden quando presentes na Wiki, e indicar os níveis/classes/requisitos para cada peça.
- Avaliar cada equipamento e carta individualmente, explicar sinergias, finalidade, limitações e alternativas. Não copiar a Wiki como se fosse análise.
- Se o catálogo não tiver dados suficientes para justificar ou comparar, marcar a análise como pendente em vez de inventar.

### Aba BOT / assistente de farm
- Exibir mapas e monstros da região/rota compatível com classe e nível atual, com faixa de nível, alvos, habilidades e dicas quando catalogados.
- O BOT nesta etapa é assistivo: recomenda alvos e configurações; não automatiza nem controla o cliente do jogo.
- Evoluir depois para modos de caça a MVP e composição/funcionamento de classes em PT, sempre condicionados a dados oficiais disponíveis.


## Aba principal — Build sugerida e avaliação do personagem

A ficha deve oferecer uma aba própria **Build sugerida**, que funciona como o foco central do aplicativo. Ao abri-la, o MyN Builds avalia novamente os dados salvos do personagem e cruza:

- Classe atual, linha de evolução e classe exigida em cada fase da build.
- Nível base e nível de classe, respeitando as faixas publicadas para cada etapa.
- Atributos atuais (base + bônus, quando preenchidos) contra os marcos de atributos da build catalogada.
- Habilidades atuais contra níveis recomendados e pré-requisitos oficiais da árvore da classe.
- Equipamentos e cartas da etapa, slots, classe compatível, nível mínimo, alternativas e origem/drop quando presentes no catálogo.
- Itens já planejados/equipados para identificar o que falta e o que já foi atendido.

### Resultado da avaliação
- Selecionar a build catalogada mais adequada à classe e permitir alternar entre outras builds existentes para a mesma classe.
- Mostrar a fase de progressão correspondente ao nível atual; quando não houver faixa exata, identificar claramente a fase de referência mais próxima.
- Exibir aderência como checklist de requisitos publicados atendidos, nunca como nota de dano, DPS ou poder de combate.
- Produzir melhorias acionáveis: atributos a revisar, habilidades abaixo do nível sugerido, pré-requisitos pendentes, equipamentos que já podem ser buscados e itens de fases futuras.
- Exibir cartas/slots e a justificativa individual de cada peça, com origem/drop somente quando publicada.
- Permitir adicionar um equipamento recomendado à lista de planejamento, sem equipá-lo automaticamente.
- Não alterar atributos, habilidades, classe ou equipamentos automaticamente; o jogador mantém a decisão.
- Se classe, nível, pré-requisito, efeito ou compatibilidade não estiver confirmado, exibir pendência/alerta em vez de inferir.
- Não calcular DPS, dano final, sobrevivência, acerto ou bônus de refino/encantamento sem fórmulas e efeitos oficiais suficientes.
- Quando não houver build catalogada para a classe, explicar a ausência e não usar build de outra classe como substituta.

A avaliação deve ser recalculada sempre que o usuário salvar alterações na ficha e abrir a aba novamente. A porcentagem de aderência representa somente os requisitos da etapa que estão registrados na ficha; não é uma medida de força ou eficiência real do personagem.

## Persistência fora da instalação e recuperação
- Em Android, manter a cópia automática dos personagens em `Documents/MyN Builds/characters.json`, além do armazenamento local de execução.
- Ao iniciar, recuperar o arquivo compartilhado quando o armazenamento local estiver vazio.
- Ao salvar qualquer alteração, atualizar a cópia compartilhada; indicar claramente quando a permissão não foi concedida ou a gravação falhou.
- Manter exportação/importação manual JSON como segunda camada de segurança.
- Nunca declarar que a desinstalação é segura sem teste real de instalação, gravação, desinstalação e restauração em aparelho Android.

## OCR por câmera e galeria
- Entradas distintas para câmera e galeria.
- Reconhecimento em português e inglês; primeira execução pode exigir conexão para baixar os modelos de idioma.
- Exibir imagem original e campos reconhecidos em tela editável.
- Detectar candidatos de classe, atributos, habilidades e itens; habilidades e itens só entram na ficha quando o usuário marcar explicitamente.
- Nunca sobrescrever personagem existente sem confirmação.

## Comparador de equipamentos
- Permitir escolher o equipamento atualmente usado por slot e comparar com o item planejado.
- Mostrar apenas diferenças de campos publicados no catálogo (ATQ, DEF, ATQM, peso, encaixes e bônus numéricos).
- Não converter diferenças em dano final ou sobrevivência estimada sem fórmula oficial validada.

## Estratégias de MVP e grupo
- Preparar áreas próprias para caça a MVP e funções em PT.
- Até existir dado estruturado e auditado na Wiki, exibir como pendente e não recomendar chefe, composição ou estratégia por suposição.

## Imagens de armas, equipamentos e habilidades

A interface deve usar imagens/ícones oficiais do próprio jogo, extraídos do material já catalogado da Wiki oficial e armazenados no projeto, sempre que esses arquivos estiverem disponíveis.

### Armas e equipamentos
- Exibir a imagem oficial junto ao nome do item nas listas, pesquisa/autocomplete, ficha do personagem, equipamentos planejados, sugestões de build e comparador.
- Manter proporção e transparência originais do sprite/ícone; não esticar nem substituir por imagem genérica.
- Nas telas de comparação, mostrar lado a lado os ícones do item atual e do item futuro.
- Se o item não tiver imagem oficial disponível no catálogo, exibir automaticamente o logo MyN no espaço do sprite e manter o nome/texto acessível.

### Habilidades organizadas por classe
- Exibir o ícone oficial da habilidade junto ao nome, nível e descrição; se o ícone estiver ausente ou falhar ao carregar, exibir automaticamente o logo MyN.
- Organizar a árvore/lista de habilidades por classe selecionada e por sua linha de evolução: classe-base, primeira evolução, segunda evolução e ramificações/expansões apenas quando a relação oficial estiver catalogada.
- Mostrar somente habilidades válidas para a classe/personagem selecionado, incluindo habilidades herdadas de classes anteriores somente quando a Wiki confirmar essa relação.
- Separar visualmente grupos de habilidades por classe/evolução, mantendo a árvore, pré-requisitos e pontos disponíveis coerentes com a classe selecionada.
- Ao trocar a classe ou a evolução, atualizar a lista e impedir que habilidades incompatíveis sejam selecionadas ou salvas.
- Permitir consultar a descrição e os requisitos da habilidade sem perder a organização por classe.

### Integridade dos recursos visuais
- Não buscar imagens em sites externos, fóruns, wikis alternativas ou bancos não auditados.
- Não gerar nem desenhar sprites para fingir que são imagens oficiais.
- Não associar um ícone a item ou habilidade apenas por semelhança do nome; validar a correspondência pelo identificador/dado catalogado.
- Manter um inventário de recursos visuais: recurso encontrado, item/habilidade relacionado, classe aplicável, caminho do arquivo e estado de validação.
- Listar em uma seção de auditoria os itens e habilidades cujas imagens oficiais ainda não foram localizadas.
- A ausência de imagem não deve ocultar o item ou habilidade nem impedir o uso dos dados textuais já confirmados.
- **Regra lógica obrigatória de fallback visual:** `se (imagemOficialExiste && imagemCarregou) { exibirImagemOficial } senão { exibirLogoMyN }`. Aplicar a regra a armas, equipamentos, cartas e habilidades. O fallback deve usar o arquivo local `public/myn-logo.svg` (`/myn-logo.svg` no app), sem criar imagens genéricas ou buscar recursos externos. O logo MyN é a imagem substituta visual para qualquer recurso oficial ausente ou que falhe ao carregar; o nome e os dados do item/habilidade continuam visíveis e funcionais.

### Critérios de aceite
- Conferir que os sprites de armas/equipamentos exibidos correspondem exatamente aos registros do catálogo.
- Conferir que cada habilidade aparece sob a classe/evolução correta e com o respectivo ícone oficial quando disponível.
- Testar filtros e pesquisa para garantir que não misturam habilidades de classes diferentes.
- Validar imagens ausentes sem quebrar layout, pesquisa, seleção, build sugerida ou comparador.
- Garantir que os ícones permaneçam nítidos, proporcionais e legíveis no tema escuro e em telas móveis.

## Assinatura Android
- Permitir assinatura com keystore persistente por GitHub Actions Secrets.
- Segredos: `MYN_ANDROID_KEYSTORE_BASE64`, `MYN_ANDROID_KEYSTORE_PASSWORD`, `MYN_ANDROID_KEY_ALIAS` e `MYN_ANDROID_KEY_PASSWORD`.
- Sem os segredos, o workflow publica APK debug e identifica isso nas notas.
- Uma chave nova garante consistência apenas para builds futuras; não substitui a chave original do APK 0.2.0.


### Fallback lógico de imagem
- Centralizar a decisão de imagem em uma função reutilizável, sem condições duplicadas por tela.
- A imagem oficial só é considerada disponível quando existe um caminho local válido no registro e o arquivo carrega com sucesso.
- Ausência, caminho inválido ou erro de carregamento acionam o logo MyN local.
- O fallback vale para sprites de armas/equipamentos/cartas e ícones de habilidades; não altera a identidade textual nem o ID do registro.
- Testar ausência de campo de imagem, arquivo inexistente e imagem oficial válida.


## Ajustes de ficha, habilidades e exportação visual
- Navegação principal em grade responsiva de quatro abas por linha, sem rolagem horizontal nem corte dos botões.
- Na aba Habilidades, criar subabas separadas para cada classe da linhagem oficial até a classe atual. Cada subaba usa exclusivamente a árvore catalogada daquela classe.
- Mostrar o nível atual e o máximo permitido junto ao nome da habilidade (ex.: Ira de Thor (0/10)); campos sem pontos permanecem vazios e não abrem prompts.
- Exibir ícone oficial da habilidade; quando ausente, aplicar o logo MyN como fallback.
- O cabeçalho da ficha centraliza o Nick, exibe o ícone da classe ao lado e usa movimento/cor suaves, respeitando redução de movimento do sistema.
- Exportação de ficha em PNG deve incluir Nick, ID do personagem, ID/identificação da conta, classe, níveis e atributos-base/bônus separados.
- A avaliação da build sugerida compara somente atributos-base com marcos de atributos; bônus de equipamentos/buffs permanecem informativos e não entram na soma.

\n## Atualização da jornada do personagem\n- A aba “Melhorei!” registra níveis, evolução de classe, renascimento, total de pontos de habilidade, build de referência e atributos.\n- Mudanças de classe seguem exclusivamente as transições publicadas em `classes.json`.\n- Cada mudança de classe arquiva uma fotografia da etapa anterior; renascimento para Aprendiz T. preserva o histórico e reinicia a distribuição de habilidades da nova etapa.\n- O total de pontos de habilidade é informado pelo jogador. O nível de classe permanece como contexto e não é usado para inventar uma quantidade de pontos.\n- A distribuição de habilidades valida o orçamento total. Ao selecionar uma habilidade com pré-requisitos ausentes, o app pergunta se deve distribuir automaticamente os níveis anteriores necessários. A distribuição só ocorre após confirmação e se houver pontos suficientes.\n- Atributos e build de referência podem ser atualizados sem sobrescrever a etapa histórica.\n