# DALME VISION — versão REAL (WebAR com rastreamento de verdade)

Fluxo exato do vídeo de referência: cliente escaneia o QR → abre o site direto →
toca uma vez em **“Abrir câmera”** → aponta para a âncora impressa → a animação
aparece **DENTRO da bolha REAL que o cliente fez no copo**, automaticamente.
**Sem bolha virtual**: a casca transparente foi removida — só aparece a cena
(Papai Noel, árvore, casinha etc.) dentro da bolha de verdade. Sem app, sem
painel, sem foto, sem moldura da Muse.

## Arquivos

| Arquivo | O que é |
|---|---|
| `index.html` | Página WebAR standalone (MindAR 1.2.5 + A-Frame 1.5.0 via CDN). Só câmera em tela cheia + mira de escaneamento. |
| `models/santa-claus.glb.b64` | Papai Noel 3D real em base64 (texto) — ver "Papai Noel 3D (GLB)" abaixo. |
| `ancora-dalme-vision.mind` | Alvo MindAR compilado a partir da âncora (678 KB, 1 alvo, 1024×1024). |
| `ancora-dalme-vision.png` | Âncora neutra do ano todo para imprimir (1024×1024, preto/dourado, sem FIFA, sem tema). |
| `qr-dalme-vision.png` | QR Code (1024×1024) que codifica `https://vision.dalme.com.br/?tema=natal`. |
| `make_anchor.py` | Script que gera a âncora (para recriar/ajustar). |

## Temas (a mesma bolha real, muda só o que vai dentro)

- Natal (padrão): `https://dvd157.github.io/dalme-vision/?tema=natal` — Papai
  Noel 3D real (GLB) dentro da bolha real do cliente: chaminé de tijolo com
  neve e guirlanda, lanterna quente, presentes, faíscas douradas pequenas e
  neve caindo em flocos pequenos **só na região da bolha real**. **Sem
  pinheirinho, sem anel/halo, sem disco de neve gigante, sem bolha
  virtual.** Sequência com fim definido (ver "Papai Noel 3D (GLB)").
- Dia dos Namorados: `https://dvd157.github.io/dalme-vision/?tema=namorados` —
  coração vermelho pulsando dentro da bolha real + texto grande **"I love you"**.
- Para trocar o tema do QR, basta trocar o parâmetro `?tema=` no link e gerar
  o QR de novo. A âncora impressa é a mesma o ano todo.

## Impressão da âncora

- Imprimir com **3 cm de largura** e colar **vertical no copo, na boca do
  copo**. A cena aparece **ACIMA da âncora** — centro 6 cm acima do centro
  da âncora (`bubbleGroup` em `position="0 2.0 0.05"`, escala 4x, cena com
  ~8 cm de largura) — para parecer dentro da bolha REAL que o cliente fez
  no copo. **Não há bolha virtual**: a casca transparente foi removida, só
  a cena aparece. Conta: base de neve a ~2,9 cm acima do centro da
  âncora, Papai Noel a ~4,1 cm acima, e a parte de baixo da cena a ~1,9 cm
  acima do centro da âncora, ou seja, ~0,4 cm acima da borda superior da
  âncora (3 cm de altura): a cena inteira fica visivelmente ACIMA, sem
  cobrir a âncora. Z = 0,05 afasta a cena só ~0,15 cm da superfície do copo.
- Papel fosco, sem brilho/laminação (reflexo atrapalha o rastreamento).
- Imprimir plana, sem dobrar. Colar o mais plana possível no copo.

⚠️ **Aviso honesto — âncora de 3 cm é bem pequena para rastreamento:**
precisa de luz boa, papel fosco, o mais plana possível no copo (a curvatura
do copo atrapalha — cole num trecho o mais reto possível, sem bolha de ar
nem dobra), e o celular a **~15–20 cm da âncora** para ela encher a mira.
Se a detecção falhar, tente mais luz, mais perto, ou uma âncora maior.

## Deploy via GitHub Pages (Dvd157/dalme-vision)

O repositório `Dvd157/dalme-vision` (branch `main`, público) contém:
- `index.html` — página WebAR adaptada (veja abaixo)
- `ancora-dalme-vision.mind.b64` — alvo MindAR em base64 (texto)
- `models/santa-claus.glb.b64` — Papai Noel 3D em base64 (texto)
- `README.md`

**Por que base64:** o upload pelo conector GitHub só aceita conteúdo UTF-8,
não binário. O `.mind` original (binário, 678 KB, SHA256
`bd92dc873c858768e82275c361149c31206d0362471e9b4eadf33e5a80fd8d54`) foi
codificado em base64 (904.660 caracteres) e o `index.html` busca o arquivo
`.mind.b64`, decodifica para `Blob` e cria um blob URL. O MindAR (A-Frame)
lê o `imageTargetSrc` no `setup()` — na inicialização da cena — e faz
`fetch()` dele no `start()`; por isso a `<a-scene>` só é criada **depois**
de o blob URL existir. A câmera continua sendo iniciada só no toque do
botão, nunca no load.

**Ativar o site:** no GitHub, em Settings > Pages, escolha Branch `main` e
pasta `/ (root)`, e salve. O site final será
`https://dvd157.github.io/dalme-vision/` (com `?tema=natal` ou
`?tema=namorados`).

**QR:** o QR em uso (`qr-github-dalme-vision.png`) aponta para
`https://dvd157.github.io/dalme-vision/?tema=natal`. O QR antigo
(`qr-dalme-vision.png`) apontava para `https://vision.dalme.com.br/?tema=natal`
— só vale se o domínio `vision.dalme.com.br` for apontado para o Pages em
Settings > Pages > Custom domain.

## Deploy em 3 passos (a página precisa de HTTPS direto, sem iframe)

1. **Hospedagem:** suba os arquivos num host estático com HTTPS — ex.:
   Netlify Drop (arraste a pasta), Cloudflare Pages, Vercel ou o próprio
   servidor do `lojadalme.com.br`. Aponte o domínio `vision.dalme.com.br`
   para essa hospedagem.
2. **Arquivos:** coloque `index.html` e `ancora-dalme-vision.mind` na raiz do
   site (o `index.html` referencia o `.mind` por caminho relativo `./`).
   Os outros arquivos (âncora PNG e QR) são para impressão, não precisam
   estar no servidor.
3. **Teste no celular:** com o site no ar, escaneie o QR com a câmera do
   iPhone/Android → toque em **“Abrir câmera”** → permita → aponte para a
   âncora impressa. A animação aparece dentro da bolha.

## ⚠️ Cache do Safari — feche a aba e abra de novo pelo QR

O print do teste de 2026-12-06 23:32 foi tirado 1 minuto depois do deploy
anterior, e mostrava a bolha NA FRENTE da âncora — ou seja, o Safari
estava servindo a versão antiga em cache. **Sempre que o site for
atualizado: feche a aba do Safari e escaneie o QR de novo** (ou segure o
botão de recarregar e toque em "Solicitar site para computador" não —
o certo é fechar a aba; recarregar simples pode manter o cache). O HTML
agora tem meta tags `no-cache/no-store` para as próximas atualizações
não ficarem presas no cache, mas a cópia já guardada no aparelho só sai
fechando a aba.

## Por que UM toque (e não câmera automática)

O iOS bloqueia e **grava a recusa** quando a página pede a câmera sozinha ao
carregar — depois nem o botão funciona. Por isso a página só chama a câmera
depois do toque no botão. É a mesma regra do MyWebAR.

## O que foi verificado aqui (neste computador)

- ✅ `.mind` compilado com o compilador oficial do MindAR (`OfflineCompiler`,
  mind-ar 1.2.5): msgpack válido, versão 2, 1 alvo 1024×1024, 41 pontos de
  rastreamento, 387 pontos máximos + 107 mínimos de correspondência no nível 0.
- ✅ `index.html`: tags balanceadas, JavaScript com sintaxe válida
  (`node --check`), busca `./ancora-dalme-vision.mind.b64` e decodifica para
  blob URL, sem nenhum link `muse.ai` (nada de moldura).
- ✅ Ajuste 2026-12-06 (âncora de 3 cm no copo): `bubbleGroup` em
  `position="0 1.0 0.1"` (bolha 3 cm acima do centro da âncora) e escala
  final `4 4 4` no `targetFound`, para a bolha manter ~8 cm de diâmetro.
- ✅ Correção 2026-12-07 (print do usuário: bolha na frente da âncora, e
  ~15 s para a câmera abrir): `bubbleGroup` em `position="0 2.0 0.05"`
  (centro 6 cm acima do centro da âncora; base de neve ~2,9 cm acima,
  Papai Noel ~4,1 cm acima, parte de baixo da bolha ~0,4 cm acima da
  borda superior da âncora — cena inteira ACIMA, sem cobrir a âncora).
  A demora foi atacada em 3 frentes, medidas na fonte do MindAR 1.2.5:
  (1) **pré-aquecimento antes do toque** — `window.MINDAR.IMAGE.Controller`
  + `addImageTargetsFromBuffer` + `dummyRun` num canvas preto 1280x720,
  1,5 s após o load, para compilar os kernels WebGL/TF.js e montar o
  Matcher no worker antes do clique; (2) **câmera em 720p** — o wrapper
  de `getUserMedia` injeta `width/height ideal 1280x720` só na chamada
  do MindAR (com fallback sem tamanho se recusar), o que deixa o
  `dummyRun` e o rastreamento bem mais rápidos; (3) **feedback por
  etapas** — a tela inicial só some quando o vídeo está tocando, e o
  status mostra "Abrindo câmera…" → "Ligando rastreamento…" →
  "Aponte para a âncora" (evento `arReady` do MindAR). A câmera continua
  sendo pedida só no toque, nunca no load. Meta tags `no-cache` no HTML
  para o Safari não servir versão antiga (ver abaixo).
- ✅ Sintaxe dos 2 scripts inline conferida (`node --check` OK); posição
  `0 2.0 0.05`, warmup, listener de `arReady` e `ideal: 1280` conferidos
  no HTML; posição antiga `0 1.0 0.1` removida.
- ✅ Correção 2026-12-07 (pedido do usuário após o teste com vídeo): **sem
  bolha virtual** — as 2 esferas da casca transparente foram removidas do
  `bubbleGroup`; só a cena aparece, dentro da bolha REAL do cliente. Base
  de neve, Papai Noel, árvore, casinha, presentes, postes, neve, coração e
  textos foram mantidos. **Histerese no `targetLost`**: a cena só some 1 s
  depois de perder o alvo; se o `targetFound` voltar nesse intervalo, o
  timer é cancelado e a cena fica visível sem piscar. `filterMinCF` /
  `filterBeta` do MindAR foram mantidos nos padrões (valores maiores
  deixariam a cena lenta/atrasada).
- ✅ Correção 2026-12-07 (23:48, junto com a anterior): **tudo em inglês** —
  tela inicial ("Augmented reality on your drink", botão "Open camera"),
  status ("Point at the Dalme Vision anchor", "Merry Christmas!"), erros e
  avisos; tema Namorados com "I love you" e "Happy Valentine's Day!".
  **Texto final 3D "MERRY CHRISTMAS"** dourado dentro da cena de Natal,
  acima do Papai Noel, para o cliente tirar print.

## Papai Noel 3D (GLB) — sequência com fim definido, congela no quadro final

- Modelo: **Grab3D "Santa Claus" (CC0 1.0, domínio público, uso comercial
  liberado, sem atribuição)** — Papai Noel realista de corpo inteiro, terno
  de veludo vermelho com textura, pele branca, barba longa, cinto dourado,
  luvas brancas, botas pretas. Versão "light" original: 12,1 MB, 396.055
  triângulos, 1 mesh, texturas 4K. Otimizado com `gltf-transform optimize`
  (simplify 15% + texturas WebP 1024px + quantização): **1,4 MB**,
  ~59.000 triângulos, texturas embutidas, sem dependências externas.
  Arquivo: `models/santa-claus.glb` (local) e `models/santa-claus.glb.b64`
  (no repo, base64 — o conector GitHub não aceita binário; o `index.html`
  decodifica para blob URL, igual ao `.mind`). Renderizado e conferido em
  three.js headless: veludo vermelho com brilho, pele, barba e cinto
  dourado preservados após a otimização. Modelos avaliados e descartados:
  Mint "Santa Claus Figure" (CC0, 1,6 MB, estilizado, estático, mãos na
  cintura — bom, mas cara de boneco); Polyfork "santa-base" (1,8 MB,
  rigado com Idle/Walk/Run, mas low-poly flat sem texturas); Grab3D
  versão completa (26,7 MB, 792.112 triângulos — pesado demais).
- Cena de Natal (inspirada no vídeo de referência, sem replicar os
  defeitos): chaminé de tijolo (tijolos individuais com argamassa, neve
  grossa e guirlanda com frutinhas), lanterna quente com vidro visível,
  presentes, faíscas douradas pequenas em espiral, flocos de neve pequenos
  e "Merry Christmas" em caligrafia dourada (fonte Great Vibes, textura de
  canvas) que cabe inteiro na tela. Sem bolha virtual, sem pinheirinho,
  sem anel/halo, sem disco de neve gigante.
- **Sequência (roda 1 vez por sessão, ~6,5 s):** (1) Papai Noel emerge da
  chaminé e desce até o centro da cena; (2) ele "cai"/senta e levanta;
  (3) ele se apruma, balança de leve e o presente sobe do chão até o peito
  dele; (4) o presente abre (tampa vira para trás), brilho dourado acende
  e a espiral de faíscas gira; (5) "Merry Christmas" em caligrafia dourada
  aparece na frente dele, com o rosto livre; (6) **CONGELA no quadro
  final**: neve e faíscas param, Papai Noel para — a cena fica parada no
  quadro final para o cliente tirar print. Não volta ao começo, não
  escurece, não some. Se o alvo for perdido e reencontrado depois, a cena
  já aparece direto no quadro final. (O tema Namorados continua com o
  coração pulsando em loop — o congelamento vale para o Natal.)
- Luz cinematográfica quente: ambiente quente, chave vinda da câmera,
  preenchimento frontal e rim dourado por trás, mais um leve emissivo
  quente no GLB — o Papai Noel fica bem iluminado de frente, mesmo no
  quarto escuro.
- **Reconstrução 2026-12-08 (print do usuário 2026-12-07 23:12):** a
  versão anterior ficou ruim e foi reconstruída — texto "MERRY CHRISTMAS"
  gigante e cortado (fonte sans, width 1.4) trocado por caligrafia dourada
  em canvas (plano 0.52 x 0.26, ~6,2 cm no mundo real, cabe inteiro);
  pinheirinho cartoon removido (não existe no vídeo de referência);
  anel/halo dourado removido; disco de neve gigante e branco chapado
  trocado por laje baixa texturizada com montinhos de neve; bolas amarelas
  grandes trocadas por estrelinhas douradas pequenas em espiral; neve com
  bolas grandes trocada por flocos pequenos; chaminé de caixa vermelha
  plana trocada por tijolos individuais com fundo de argamassa; lanterna
  escura (vidro escondido numa caixa) refeita com armação em postes e
  vidro quente visível; Papai Noel maior (escala 0.22, ~4,8 cm) e mais
  iluminado. Validado em render headless (Chromium + A-Frame local, com
  a fonte Great Vibes local): quadro final conferido de perto (câmera a
  ~10 cm) e de longe (~18 cm) — Papai Noel central e legível, rosto livre
  do texto, texto inteiro, nada cortado, estilos consistentes. O vídeo de
  referência é um render de estúdio com um Papai Noel de ator real — o AR
  ao vivo usa o GLB gratuito mais próximo disso; não é idêntico, e sim o
  melhor que dá para chegar com um modelo CC0 leve para celular.
- Se o GLB falhar ao carregar, a página mostra o Papai Noel procedural
  antigo (fallback) e segue funcionando.
- ✅ QR decodificado de volta e confere byte a byte:
  `https://vision.dalme.com.br/?tema=natal`.

## O que NÃO foi testado aqui (precisa do celular do Dalme, após o deploy)

- ❌ Câmera real em iPhone/Android e detecção ao vivo da âncora impressa —
  não há câmera neste ambiente. É o teste que falta: escanear o QR, abrir a
  câmera no **Safari** (iPhone) e apontar para a âncora.
- ❌ Âncora de **3 cm colada no copo** — não testada aqui. É o ponto mais
  arriscado: âncora pequena + superfície curva. Se não detectar, tente mais
  luz, celular a 15–20 cm, âncora o mais plana possível — ou volte a testar
  com uma âncora maior para confirmar que o rastreamento funciona.
- ❌ Tempo de abertura da câmera no iPhone real — **não medido aqui**
  (não há iPhone neste ambiente). O que foi medido: download do
  `.mind.b64` 0,73 s / 904 KB, decode base64 ~1 ms (desprezível),
  A-Frame 1,39 MB em 1,16 s e MindAR 1,76 MB em 0,89 s — tudo isso
  acontece no load, antes do toque. A demora de ~15 s relatada vem do
  que acontece DEPOIS do toque: inicialização da câmera no iOS +
  `addImageTargets` + `dummyRun` (aquecimento de GPU). O pré-aquecimento,
  o 720p e o feedback por etapas atacam essa demora, mas **não dá para
  prometer que ficou instantâneo**: parte do tempo é do Safari/MindAR e
  só o teste no iPhone vai dizer quanto ficou.
- ⚠️ Chrome no iPhone: a Apple limita a câmera ao vivo nesse navegador em
  algumas versões do iOS — se não abrir, use o Safari.
- ⚠️ A página precisa de internet no celular (as bibliotecas MindAR/A-Frame
  vêm de CDN) e de HTTPS.

## Limite de hospedagem neste ambiente (honesto)

Nenhum host direto estava conectado aqui (Cloudflare, Vercel e GitHub: todos
desconectados). O link de arquivo da Muse serve o arquivo como download
(`application/octet-stream`, expira em 48h) e **não** serve como página ao
vivo com câmera — por isso ele não foi usado como link final. O pacote acima
é o deploy real: basta subir os 2 arquivos no `vision.dalme.com.br`.
