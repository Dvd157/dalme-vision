# DALME VISION — versão REAL (WebAR com rastreamento de verdade)

Fluxo exato do vídeo de referência: cliente escaneia o QR → abre o site direto →
toca uma vez em **“Abrir câmera”** → aponta para a âncora impressa → a animação
aparece **DENTRO da bolha transparente**, automaticamente. Sem app, sem painel,
sem foto, sem moldura da Muse.

## Arquivos

| Arquivo | O que é |
|---|---|
| `index.html` | Página WebAR standalone (MindAR 1.2.5 + A-Frame 1.5.0 via CDN). Só câmera em tela cheia + mira de escaneamento. |
| `ancora-dalme-vision.mind` | Alvo MindAR compilado a partir da âncora (678 KB, 1 alvo, 1024×1024). |
| `ancora-dalme-vision.png` | Âncora neutra do ano todo para imprimir (1024×1024, preto/dourado, sem FIFA, sem tema). |
| `qr-dalme-vision.png` | QR Code (1024×1024) que codifica `https://vision.dalme.com.br/?tema=natal`. |
| `make_anchor.py` | Script que gera a âncora (para recriar/ajustar). |

## Temas (a mesma bolha, muda só o que vai dentro)

- Natal (padrão): `https://vision.dalme.com.br/?tema=natal` — globo de neve dentro
  da bolha: Papai Noel, pinheirinho com luzinhas, casinha com janela acesa,
  presentes, postes, neve caindo **só dentro da bolha**.
- Dia dos Namorados: `https://vision.dalme.com.br/?tema=namorados` — coração
  vermelho pulsando dentro da bolha + texto grande **“Eu te amo”**.
- Para trocar o tema do QR, basta trocar o parâmetro `?tema=` no link e gerar
  o QR de novo. A âncora impressa é a mesma o ano todo.

## Impressão da âncora

- Imprimir com **3 cm de largura** e colar **vertical no copo**. A bolha
  aparece **3 cm acima do centro da âncora** e, com escala 4x, mantém
  **~8 cm de diâmetro** (raio 0,34 × 4 × 3 cm ≈ 4 cm).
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
