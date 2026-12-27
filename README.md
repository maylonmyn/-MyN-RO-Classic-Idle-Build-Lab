# MyN Builds Renew

Gerenciador de builds para Ragnarok Online Classic Idle. Projeto reiniciado do zero nesta branch: nenhum código, tela ou estrutura do aplicativo anterior é reaproveitado.

## Princípios
- Interface em português, mobile-first, leve e acessível.
- Dados de jogo exclusivamente do catálogo extraído e auditado da Wiki oficial.
- Nunca completar lacunas com fontes externas ou dados inventados.
- Conteúdo ausente deve aparecer como **Pendente de cadastro** ou **Não publicado**.
- Personagens e configurações ficam em armazenamento local e sobrevivem às atualizações do aplicativo.
- Toda ação visível deve funcionar; controles sem implementação não devem ser apresentados como ativos.

## Identidade visual
- Roxo acinzentado: `#77718A`
- Lilás fosco: `#A69DB5`
- Lavanda pálida: `#D5CFD9`
- Grafite suave: `#34323D`
- Off-white quente: `#E9E6E2`

Tema noturno, calmo e discreto. Sem neon, brilho ou contrastes agressivos.

## Estrutura
- `src/`: aplicação.
- `public/`: manifesto, ícones e recursos estáticos.
- `docs/`: requisitos, arquitetura e critérios de validação.
- `tests/`: testes automatizados.
- `data/catalog/`: catálogo oficial normalizado (a importar após validação do pacote auditado).

## Desenvolvimento
Requer Node.js 20 ou superior.

```bash
npm install
npm run dev
npm test
```

## Estado inicial
A fundação limpa do aplicativo está sendo criada. O catálogo de jogo será incorporado como etapa separada, com validação de integridade e proveniência antes de ser usado pela interface.
