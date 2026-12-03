# 100 Receitas Saúde Canina

Página de vendas mobile-first, centralizada, com a copy fornecida pelo cliente em `content/pagina-original.txt`. As marcações de produção não são exibidas. Referências visuais: capturas de Tigela Cheia e Petnutri; nenhum testemunho ou imagem dessas marcas foi reutilizado.

## Executar

Node.js 18 ou superior, sem dependências de build.

```sh
npm run build
npm run check
npm start
```

Abra http://127.0.0.1:4173. O build gera a landing page, `design-system.html` e `ficha-template.html` em `dist/`.

## Publicação

O projeto da Vercel deve usar a raiz deste repositório. `vercel.json` define o build e o diretório `dist`. Cada push em `main` pode disparar o deploy automático da integração Git.

## Compra

Os botões de compra estão habilitados visualmente e não navegam enquanto os links não estiverem cadastrados, conforme pedido do cliente. Insira os dois links em `CHECKOUTS` no arquivo `assets/app.js`. Não há pop-up, aviso ou checkout fictício. Os CTAs intermediários levam ao comparativo de planos.

## Identidade

Tokens em `assets/tokens.css`; componentes em `assets/style.css`. Nunito e Inter via Google Fonts, com fallbacks locais. Ícones SVG em traço de 1,75 px. Capas modulares criadas em HTML/CSS. Template A5 disponível para impressão pelo navegador. O conteúdo da ficha-template usa campos editoriais, e não constitui receita validada.

## Imagens

Imagens ilustrativas originais geradas com a ferramenta integrada Imagegen; não representam clientes nem comprovação de resultado. Arquivos em `assets/hero.png` e `assets/final.png`. Prompts registrados em `content/direcao-imagens.txt`.

## Conteúdo editorial

A copy comercial foi preservada conforme solicitação. Sua implementação não certifica alegações nutricionais, tempo total de preparo, validade, segurança de porções por porte ou termos comerciais. O guia visual de marca distingue apresentação ilustrativa de prova real. A fonte original permanece intacta para revisão pelo responsável pelo produto.

## Refinamento visual v2

Identidade baseada na capa e na página 005 de GUIA-PRINCIPAL, consultadas no chat CRIAÇÃO DE ENTREGÁVEIS. Capa real copiada para assets/capa-guia.png. Ajustes em assets/refinement.css: fontes arredondadas, vidro translúcido, negritos destacados e remoção do CTA fixo. A fonte original da copy permanece intacta; a renderização troca travessões e reticências por pontuação comum conforme solicitado.
