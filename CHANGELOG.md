# MyN · RO Classic Idle Build Lab — Histórico de versões

## 2.1.3 — Inicialização WebView, cache offline e atualização assinada

- Integra o Service Worker ao WebViewAssetLoader para que o worker leia arquivos locais do APK.
- Versiona URLs locais para evitar reutilização de HTML, scripts ou JSON antigos do cache.
- Registra/atualiza o Service Worker somente depois da leitura inicial dos dados locais.
- Remove o catálogo monolítico de 7 MB do pré-cache; a comparação de catálogo salvo usa somente o manifesto.
- O smoke Android exige boot completo, funções globais essenciais e cinco destinos de navegação.
- O teste de upgrade parte do APK 2.1.2, confere o certificado original e verifica persistência de personagem/marcador local.
- A chave debug de teste é reutilizada entre builds; a chave release permanece privada e separada.
- Versão Android 2.1.3 (versionCode 34).

## 2.0.1 — Auditoria e correções finais

- Recomendações de equipamento agora respeitam classe e nível base válido (1–99), separando itens futuros ou fora da faixa.
- Nível de classe acompanha o limite registrado para a classe; OCR e salvamento rejeitam níveis incompatíveis.
- Busca de classes normaliza acentos e atualiza o limite de nível de classe.
- Catálogo consolidado é validado contra todos os arquivos normalizados; requisitos de itens, classes, habilidades, pré-requisitos, mapas, monstros e builds são conferidos.
- Catálogo salvo no aparelho é validado antes de ser preferido ao pacote do APK; fallback offline não entrega HTML como JSON ou imagem.
- Comparações de equipamento usam apenas dados locais e deixam de apresentar fórmulas de dano não necessárias.
- Referência do Éden permanece identificada como não confirmada para o servidor RO Classic Idle e aceita somente níveis base até 99.
- Auditoria de HTML, IDs, recursos locais, scripts e arquivo de smoke Android adicionada; release assinado prepara os mesmos recursos do APK de teste.
- Cache offline v20; versão Android 2.0.1 (versionCode 30).

## 2.0.0 — Reconstrução da experiência
- Nova identidade visual e navegação principal com foco no consultor de builds.
- Nova central inicial com personagem ativo, próximo passo, métricas do catálogo e estado dos dados.
- Ferramentas secundárias reorganizadas em uma central própria.
- Navegação móvel inferior com suporte à área segura do Android.
- Cache offline atualizado para v19; versão Android 2.0.0 (versionCode 29).
- Enciclopédia reorganizada por categoria, com páginas de detalhes para classes, skills, itens, monstros, mapas e builds.
- Retratos e ícones da Wiki associados aos registros quando disponíveis.
- Consultor separa equipamentos utilizáveis no nível atual dos itens futuros ou incompatíveis por classe.
- Backup passa a incluir o plano do Éden e a limpeza local remove também esse plano.

## 1.4.14 — duas opções de build por função e progressão

- Assistente guiado passa a receber classe, nível atual, nível final e função (Full Dano ou Full Suporte).
- Apresenta até duas builds da mesma classe e função, sem misturar classes.
- Cada opção mostra separadamente a etapa atual e a etapa do nível final, incluindo faixa cadastrada, atributos, habilidades e equipamentos.
- Valida nível final maior ou igual ao nível atual e informa quando o catálogo não possui opções suficientes.
- Mantém as lacunas explícitas: não cria equipamentos, habilidades ou builds que não estejam nos dados locais.

## 1.4.13 — assistente de escolha de builds

- Novo fluxo guiado em três passos: classe, objetivo e nível.
- Resultados limitados à classe selecionada; destaca etapa que cobre o nível e informa quando só existe etapa aproximada.
- Exibe atributos, habilidades e equipamentos registrados na etapa, com atalhos para detalhes/evolução e calculadora.
- Filtros por objetivo e nome; permite carregar classe e nível do personagem salvo sem sobrescrever a ficha.
- Mantém lacunas explícitas: não inventa builds para classes sem cadastro e não trata heurística de objetivo como prova de desempenho.

## 1.4.11 — experiência de builds e recompensas do Éden

- Nova área por classe com abas de builds finais, comparativo do equipamento da ficha e evolução por etapa.
- Comparativo mostra itens já identificados, itens a obter e fontes de drop presentes no catálogo local.
- Evolução mostra balões de troca por etapa e filtros por fase e nome do item.
- Imagens dos equipamentos por ID, com carregamento sob demanda e fallback visual.
- Planejador de recompensas das quests do Éden por nível, com seleção persistente dos itens desejados.
- Recompensas do Éden identificadas como referência iRO externa, pois os itens/quests ainda não existem no catálogo local v284; exige conferência no servidor Classic Idle.
- Preservada a ficha e os dados locais; nova chave de cache offline v15.


## 1.4.7 — popup, comparação completa e validação Android

- Catálogo local revisão 284: 1.821 itens, 539 habilidades, 46 classes, 457 monstros e 287 mapas.
- 34 builds e 100 montagens catalogadas, incluindo a build de teste do Lorde com lança.
- Comparação das lanças do Lorde e notas de pré-requisitos e interação de habilidades, respeitando os dados cadastrados.
- Seletor de equipamento por slot, busca, compatibilidade de classe/nível e filtros de armas de uma ou duas mãos.
- Detalhes das builds em janela modal, com rolagem interna, fechamento pelo botão, toque fora, ESC e botão Voltar do Android.
- Comparador de equipamentos sem limite artificial de 50 resultados e autocomplete sem corte de 250 itens.
- Sugestões de lanças para Perfurar em Espiral priorizam peso (dano) e usam uma mão apenas como desempate, sem privilegiar escudo sobre dano.
- Teste de emulador atualizado para validar o conteúdo e a abertura efetiva do popup.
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

## 1.4.14 — correção de OCR

- Corrigido erro de sintaxe na exportação do parser OCR que bloqueava as validações e a compilação Android.
