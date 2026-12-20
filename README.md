# Portfólio — Jhonnathan Rufini Pereira

Site estático (HTML, CSS e JavaScript, sem framework) com estudos de caso de transformação digital na operação: ORION, SHECard, LAIA, Matriz PTW, Programa de Ideias e o projeto pessoal EngCivil.

## Estrutura
- `index.html`: conteúdo. Cada projeto tem um card na seção Projetos e um estudo de caso completo (abas Contexto, Solução, Resultado e Imagens) dentro do painel `#case-dialog`.
- `styles.css`: visual. Cores e fontes estão nas variáveis no topo (`--ink`, `--signal`, `--she`...).
- `script.js`: menu, comparador antes/depois, filtros, abas, galeria e copiar e-mail.
- `assets/img/`: imagens otimizadas (webp) usadas nos cards e no topo.
- `assets/projects/<projeto>/`: imagens da galeria de cada projeto.
- `assets/fonts/`: fonte Archivo (licença OFL), hospedada no próprio site.

## Adicionar imagens a um projeto
1. Coloque as imagens em `assets/projects/<projeto>/`.
2. Rode `npm run build` para atualizar `assets/projects/project-galleries.js`.

## Link direto para um estudo de caso
Use o id do projeto no endereço, por exemplo `.../Portifolio/#shecard`.
