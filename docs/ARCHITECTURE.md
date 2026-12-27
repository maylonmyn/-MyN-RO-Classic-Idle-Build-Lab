# Arquitetura inicial

## Camadas
- Interface: componentes e telas em português.
- Domínio: personagens, atributos, habilidades, equipamentos e builds.
- Dados: catálogo oficial normalizado, com proveniência e versão.
- Persistência: armazenamento local versionado; migrações explícitas.
- Importação: OCR assistido e importação/exportação de backup.

## Catálogo
O catálogo será colocado em `data/catalog/` somente após validação do pacote auditado. O importador deve:
- registrar revisão e versão do conteúdo;
- validar estrutura e referências;
- preservar arquivos originais e hashes de origem;
- separar dados públicos de dados complementares do motor;
- nunca transformar ausência de dados em valor padrão fictício.

## Persistência de personagens
Chave inicial: `myn-builds.characters.v1`.
Próximas versões devem usar migrações testadas e não apagar dados em atualizações.
