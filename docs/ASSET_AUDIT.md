# Auditoria visual e de dados — MyN Builds

Auditoria realizada sobre os arquivos já presentes nesta branch. Nenhuma imagem ou dado de jogo foi buscado fora do catálogo oficial extraído da Wiki.

## Cobertura de imagens locais

| Categoria | Encontrados | Total | Situação |
|---|---:|---:|---|
| Ícones de classe | 46 | 46 | Completo; todos os arquivos numéricos de classe existem em `public/assets/classes/` |
| Ícones de habilidade | 447 | 539 | 92 sem imagem oficial no pacote |
| Ícones de itens/equipamentos/cartas | 0 | 1.825 | Nenhum sprite de item foi incluído no pacote atual |
| Sprites de monstros | 0 | 457 | Nenhuma imagem de monstro no pacote |
| Imagens de mapas | 0 | 287 | Nenhuma imagem de mapa no pacote |

Os 447 ícones de habilidades catalogados estão em `public/assets/skills/`. A Wiki referencia esses arquivos como `/ragidle/skills/`; o app agora converte esse caminho para o diretório local `/assets/skills/`. Habilidades sem ícone permanecem sem imagem; o logo MyN é fallback exclusivo dos ícones de classe.

Não foram criados sprites artificiais. Na janela de detalhes de item, monstros sem imagem aparecem com o aviso **Imagem oficial não localizada**. Itens sem sprite permanecem sem imagem e mantêm nome e dados.

## Habilidades sem ícone oficial localizado

- Ataque Perfurante
- Destruir Espírito
- Ataque a Distância
- Trocar de Elemento
- Virar Fogo
- Virar Sagrado
- Virar Sombrio
- Virar Fantasma
- Golpe que Ignora Defesa
- Ataque em Sequência
- Ataque Guiado
- Autodestruição
- Ataque em Área
- Autodestruição
- Golpe Envenenado
- Ataque Cegante
- Ataque Silenciador
- Ataque Atordoante
- Ataque Petrificante
- Ataque Amaldiçoado
- Ataque do Sono
- Ataque Aleatório
- Ataque de Água
- Ataque de Terra
- Ataque de Fogo
- Ataque de Vento
- Ataque de Veneno
- Ataque Sagrado
- Ataque Sombrio
- Ataque Fantasma
- Ataque Mágico
- Metamorfose
- Provocação
- Fumaça
- Chamar Servos
- Emoção
- Sugar Sangue
- Drenar Energia
- Defesa Total
- Bafo Sombrio
- Bênção Sombria
- Barreira
- Aura Sagrada
- Lambida
- Alucinação
- Renascer
- Invocar Monstros
- Transformação Orc
- Cruz Sombria
- Cruz Sombria Grandiosa
- Ataque Espiritual Sombrio
- Trovão Sombrio
- Paralisar
- Quebrar Arma
- Quebrar Armadura
- Quebrar Elmo
- Quebrar Escudo
- Ataque Maldito
- Virar Maldito
- Fortalecer
- Aumento de Agilidade
- Reunir Servos
- Ficar Invisível
- Fugir
- Adrenalina Concentrada
- Emoção
- Rapidez com Uma Mão
- Terremoto
- Bafo de Fogo
- Sopro das Trevas
- Terror Draconiano
- Sangramento
- Golpe Avassalador
- Julgamento Infernal
- Som do Silêncio
- Beijo do Inverno
- Sangria
- Olhar da Medusa
- Sussurro de Morfeu
- Terra Amaldiçoada
- Reflexão Mágica
- Conjuração Lenta
- Ferimento Mortal
- Expulsão
- Pele Rochosa
- Espírito dos Amaldiçoados
- Atordoamento Titânico
- Beijo do Vampiro
- Drenar SP
- Talk
- Poder Infernal
- Hell Dignity

## Cobertura de origem/drop

- Itens catalogados: **1.825**.
- Itens com pelo menos um registro de drop: **1.516**.
- Registros de drop: **3.890**.
- Relações item → mapa dentro dos registros de drop: **7.670**.
- A janela de detalhes apresenta monstros e mapas somente quando os dados existem no item da Wiki.
- Informações ausentes permanecem ausentes; não são inferidas.

## Integridade do catálogo

O relatório de auditoria existente registra **63 verificações aprovadas e 0 reprovadas**, conteúdo versão **289**, com 46 classes, 539 habilidades, 1.825 itens, 457 monstros, 287 mapas e 33 builds catalogadas. Os avisos de contagem editorial e cobertura interna do motor permanecem documentados no próprio relatório; não foram mesclados silenciosamente ao catálogo de interface.

## Próximas pendências para fechamento

1. Obter do pacote oficial os 92 ícones de habilidade ausentes, se existirem.
2. Incluir sprites oficiais de itens, monstros e mapas quando o extrator os disponibilizar.
3. Validar navegação, câmera, galeria, lupa, exportação e backup/restauração em aparelho Android físico.
4. Configurar/recuperar a chave persistente de assinatura para confirmar atualização sobre instalações anteriores.


O fallback com logo MyN é reservado às classes que não tenham retrato oficial. Não é aplicado a habilidades, itens ou monstros.
