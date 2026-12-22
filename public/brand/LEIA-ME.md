Marca SUBIDO AI: os arquivos de `subido/` são a fonte.

- `logo.svg`: cópia de `subido/subido-ai-reduzido-positivo.svg`, para fundos claros.
- `logo-white.svg`: cópia de `subido/subido-ai-reduzido-negativo.svg`, para fundos navy.
- `icon.svg`: o VIA antigo. Ainda é a fonte dos ícones em PNG (favicon.ico,
  apple-touch-icon.png, pwa-*.png e previa-flow-crm.png), gerados por
  `node scripts/gerar-icones.cjs` (precisa do Chromium do Playwright).

No app, a marca é desenhada no código, sem arquivo: o componente `Marca`
(src/components/Marca.tsx) usa a `SubidoLogo` (src/components/brand/subido-logo.tsx), e o
símbolo da assistente (src/components/via/simbolo/Simbolo.tsx) usa o AI da mesma logo.
`public/pwa-icon.svg` é a logo negativa sobre o navy.

Para trocar a versão, substitua o arquivo mantendo o nome. Os PNG só mudam rodando o
script de novo; depois, troque a versão do cache em `public/sw.js` e o `?v=` dos ícones
no `index.html`.
