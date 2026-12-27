# MyN Builds 0.2.12 — notas da versão

Esta versão recompila o código validado no workflow #147, com identificação Android incrementada e numeração distinta do artefato de teste anterior.

## Incluído
- Janela de detalhes dos itens pesquisados, com descrição, atributos publicados, monstros, mapas, lojas, forja, missões e caixas quando esses dados existem no catálogo.
- Correção dos caminhos locais dos 447 ícones de habilidades incluídos no pacote.
- Fallback MyN para ícones de habilidade ausentes; nenhuma imagem externa foi importada.
- Ausência de sprites de monstros explicitamente informada, sem usar imagens genéricas ou logo como substitutos.
- Inventário de imagens e pendências em `docs/ASSET_AUDIT.md`.
- Metadados de versão Android gerados no workflow, com versionCode exclusivo por execução.
- Publicação automática em GitHub Releases para preservar as versões.

## Validação
- Workflow #147: 50 testes aprovados, 0 falhas.
- Compilação web: aprovada.
- Preparação Android e compilação APK: aprovadas.
- Publicação GitHub Release: aprovada.

## Pendências conhecidas
- 92 habilidades sem ícone oficial no pacote atual.
- Sprites de itens/equipamentos/cartas, monstros e mapas ainda não estão disponíveis no pacote.
- Testes de câmera, galeria, navegação tátil, exportação e backup/restauração precisam ser feitos em aparelho Android físico.
- A assinatura persistente ainda não está configurada; o APK desta etapa é debug. Não desinstale a instalação anterior até confirmar a compatibilidade da assinatura e o backup/restauração.
