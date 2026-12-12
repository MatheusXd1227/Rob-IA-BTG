# Fonte dos PDFs de impressão

- `data.js`: elenco, narrações, cenas, falas, bastidores e letras (é aqui que se muda a peça).
- `build.js`: gera os PDFs em `../impressao/` e as fichas individuais em `../impressao/fichas/`.

Para gerar de novo (precisa de Node com Playwright):

    NODE_PATH=/opt/node22/lib/node_modules node build.js
