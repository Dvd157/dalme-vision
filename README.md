# DALME VISION — versão REAL (WebAR com rastreamento de verdade)

Fluxo exato do vídeo de referência: cliente escaneia o QR → abre o site direto →
toca uma vez em **“Abrir câmera”** → aponta para a âncora impressa → a animação
aparece **DENTRO da bolha REAL que o cliente fez no copo**, automaticamente.
**Sem bolha virtual**: a casca transparente foi removida — só aparece a cena
(Papai Noel, árvore, casinha etc.) dentro da bolha de verdade. Sem app, sem
painel, sem foto, sem moldura da Muse.

## DALME VISION v2 — plataforma própria (protótipo, 2026-12-10)

O MindAR falhou (tremor no modelo de rastreamento, issue #556; Testes 1–3).
A v2 é a plataforma própria, do zero, com núcleo **WebARKitLib-rs WASM
(KPM)** — ver `platform-v2/README.md` (comparação dos núcleos, escolha,
arquitetura, o que foi provado e o que falta para virar produto B2B).
Protótipo live: `https://dvd157.github.io/dalme-vision/platform-v2/v2.html`
(imagem estática v6, 4,8 cm acima da âncora; AR2 desabilitado — comprovado
quebrado no webarkitlib-wasm 0.8.1; suavização desligada por padrão).
O `index.html` principal (MindAR) não foi tocado.

## Arquivos

| Arquivo | O que é |
|---|---|
| `index.html` | Página WebAR standalone (MindAR 1.2.5 + A-Frame 1.5.0 via CDN). Só câmera em tela cheia + mira de escaneamento. |
| `test1.html` | TESTE 1 do estabilizador (2026-12-09): página mínima, MindAR + imagem estática, sem filtro — ver seção "TESTE 1" abaixo. Não toca no `index.html`. |
| `test2.html` | TESTE 2 do estabilizador (2026-12-10): Test 1 + SOMENTE rejeição de saltos dentro da hierarquia da âncora (componente `dalme-jump-reject` na filha direta do alvo) — ver seção "TESTE 2" abaixo. Não toca no `test1.html` nem no `index.html`. Reusa `test1-image.png.b64`. |
| `test1-image.png.b64` | Imagem estática do Teste 1 em base64 (quadro final da arte v6, 540×960). |
| `test3.html` | TESTE 3 do estabilizador (2026-12-10): Teste 2 + SOMENTE suavização de posição/rotação dentro da hierarquia da âncora (componente `dalme-stabilizer`) + rebase GRADUAL — ver seção "TESTE 3" abaixo. Não toca no `test1.html`, no `test2.html` nem no `index.html`. Reusa `test1-image.png.b64`. |
| `christmas-video-alpha.mp4.b64` | Vídeo de Natal em base64 (texto) — empacotado RGB+alpha (ver "VÍDEO TRANSPARENTE + WORLD LOCK (v5)" abaixo). **Atual: v6** (arte bonita de IA, reenquadrada a 75%); SHA256 do MP4 v6: `75eaeae0bb1c542d304837a5f71d673ae4c6da31953e5d8e84b3964efb100b5a`. A v7 (render 3D GLB, SHA `c830086d…`) foi REVERTIDA em 2026-12-09 porque a arte era horrível — preservada localmente como `christmas-video-alpha-v7-glb.mp4`. O `christmas-video.mp4.b64` (v4, luma-key) é só o fallback se o alpha falhar. |
| `christmas-video.mp4` | Vídeo de Natal v4 (2026-12-08): arte nova do zero, feita com o prompt exato do usuário — Papai Noel sai da chaminé, cai, levanta, abre o presente com partículas douradas, textos "MERRY CHRISTMAS" (topo) e "FELIZ NATAL" (embaixo) compostos em pós-produção. H.264 720x1280, 10 s, 2,4 MB, sem áudio. Versões anteriores em `christmas-video-v3.mp4` (v3) e `christmas-video-v1-original.mp4` (vídeo original do usuário, só local). Vai ao repo o .b64. |
| `models/santa-claus.glb.b64` | Papai Noel 3D em base64 — NÃO é mais usado na cena (substituído pelo vídeo); arquivo mantido no repo. |
| `ancora-dalme-vision.mind` | Alvo MindAR compilado a partir da âncora PREMIUM (597.599 bytes, 1 alvo, 1024×1024). |
| `ancora-dalme-vision.png` | Âncora PREMIUM do ano todo para imprimir (1024×1024): preto fosco, dourado champagne, serifada elegante, monograma "D" + taça em traço fino, faixas gregas, selos dourados. Tudo em inglês. Backup da antiga em `ancora-dalme-vision_old.png`. |
| `qr-dalme-vision.png` | QR Code (1024×1024) que codifica `https://vision.dalme.com.br/?tema=natal`. |
| `make_anchor_premium.py` | Script que gera a âncora premium (para recriar/ajustar). A antiga está em `make_anchor.py`. |

## Temas (a mesma bolha real, muda só o que vai dentro)

- Natal (padrão): `https://dvd157.github.io/dalme-vision/?tema=natal` — o
  **vídeo de referência em VÍDEO** (ver "Cena de Natal em VÍDEO"): Papai Noel
  realista saindo da chaminé, abrindo o presente, "Merry Christmas" em
  caligrafia dourada, com fundo transparente de verdade (alpha
  empacotado, sem luma-key — botas e cinto pretos ficam sólidos) — só a
  cena aparece, flutuando dentro da bolha real do cliente. **Sem bolha
  virtual, sem GLB, sem cena procedural.** O vídeo toca 1 vez e congela
  no quadro final ("Merry Christmas") para o cliente tirar print. A cena
  é filha direta da âncora e fica 3 cm acima dela, seguindo a âncora
  (o world lock foi REMOVIDO em v5.2 — ver abaixo). Plano de vídeo
  2,4 × 4,2 cm (v6), com estrelinhas douradas cintilando
  ao redor e uma estrela cadente a cada ~6 s (brilho natalino em AR, fora
  do vídeo).
- Dia dos Namorados: `https://dvd157.github.io/dalme-vision/?tema=namorados` —
  coração vermelho pulsando dentro da bolha real + texto grande **"I love you"**.
- Para trocar o tema do QR, basta trocar o parâmetro `?tema=` no link e gerar
  o QR de novo. A âncora impressa é a mesma o ano todo.

## TESTE 1 — estabilizador, uma camada por vez (2026-12-09)

O usuário (e a outra IA) concordaram: estabilizar o rastreamento DENTRO
da hierarquia da âncora do MindAR, uma camada por vez, sem segunda cena,
sem separar o objeto da âncora, sem sistema de coordenadas independente.
Ordem obrigatória: (1) cena original + imagem estática, sem filtro;
(2) só rejeição de saltos; (3) só suavização de posição/rotação;
(4) movimento real do copo; (5) só depois de 1–4 aprovados, voltar o
vídeo. Após cada teste o resultado é apresentado ANTES da próxima
camada; em regressão, volta-se à última versão funcional.

**TESTE 1 (esta etapa, SÓ ele):** `test1.html` — página mínima separada,
`https://dvd157.github.io/dalme-vision/test1.html`. MindAR 1.2.5 +
A-Frame 1.5.0, mesmo `.mind` da âncora premium, UMA imagem estática
(quadro final da arte v6, `test1-image.png.b64`, 540×960) como filha
direta do alvo, plano 2,4 × 4,2 cm, centro 4,8 cm acima da âncora —
mesmo tamanho/posição do vídeo atual. **Sem filtro** (MindAR nos
defaults: filterMinCF 0,001 / filterBeta 1000, OneEuro efetivamente
desligado), sem vídeo, sem alpha, sem sparkles, sem histerese (some na
hora ao perder o alvo, para o piscar aparecer na referência), sem lock,
sem smoother, sem overlay. Objetivo: registrar a referência — quanto
treme a imagem estática pura. **O `index.html` principal (v6) NÃO foi
tocado.** Provado em headless com as bibliotecas reais: ALL TESTS
PASSED, zero erros de JS — carrega (mind/imagem/cena), textura 540×960
anexada, found → escala 4 + status "Found — TEST 1", a bolha SEGUE o
alvo ao movê-lo (delta 0,3/0,2/0,3, não presa à câmera), lost esconde
na hora. Dois bugs do gancho de teste foram achados e corrigidos no
caminho (documentados em `test1.html`): o A-Frame aceita o `material
src` mas não cria o `map` para blob URL — textura via TextureLoader
direto, como no `index.html`; e o MindAR põe `matrixAutoUpdate=false`
no alvo, então `moveTarget` precisa de `updateMatrix()` antes do
`updateMatrixWorld()`. O screenshot headless ficou preto até se
descobrir que o grupo do alvo fica `visible=false` até o MindAR
detectar de verdade — com `visible=true` (o que o MindAR faz na
detecção real) a imagem aparece centrada. **Teste no iPhone real
pendente — é o teste que decide.** Não avançar para o Teste 2 sem o
resultado do Teste 1 no dispositivo.

**TESTE 1 — RESULTADO (usuário, 2026-12-10 00:08): "Continua tremendo."**
Mesmo a imagem estática, sem filtro nenhum, balança esquerda/direita,
cima/baixo, gira e muda de tamanho a cada quadro, mesmo com o celular
relativamente parado — e com a âncora na tela do outro celular (não
impressa), luz baixa. Conclusão: o tremor é ruído bruto do rastreador,
não do vídeo/alpha/sparkles. Próximo passo: Teste 2.

## TESTE 2 — só rejeição de saltos, dentro da hierarquia (2026-12-10)

`test2.html` — `https://dvd157.github.io/dalme-vision/test2.html`.
Cópia do Teste 1 + UMA camada só: o componente `dalme-jump-reject`,
registrado na `#bubbleGroup`, **filha direta do `#target`**. A cada
quadro ele compara a pose mundial atual do alvo com a última pose
ACEITA: se a pose saltou uma quantidade impossível num só quadro, o
quadro é tratado como erro de tracking e a bolha fica parada na última
pose boa, por um contra-deslocamento na sua matriz LOCAL
(`T_atual⁻¹ · T_últimoAceito · B0`) — sem segunda cena, sem separar o
objeto da âncora, sem coordenadas independentes. Se o salto persistir
por 6 quadros seguidos (~100 ms) é movimento real e a nova pose é
aceita (rebase). Limiares (1 unidade MindAR = largura da âncora =
3 cm): posição **0,20** (0,6 cm num quadro = >36 cm/s instantâneos,
impossível para um copo segurado na mão; movimento real lento é
0,03–0,06 por quadro) e rotação **0,26 rad (15°)** num quadro
(>900°/s). O tremor PEQUENO, abaixo do limiar, NÃO é tocado aqui —
isso é o Teste 3 (suavização). O flag de tracking vem dos eventos
`targetFound`/`targetLost` do MindAR (não de `target.visible`, que o
MindAR reescreve a cada quadro). Sem vídeo, sem alpha, sem sparkles,
sem histerese (igual ao Teste 1), sem lock, sem smoother, sem overlay.
O `index.html` principal (v6) e o `test1.html` **NÃO foram tocados**.
Provado em headless com as bibliotecas reais: ALL TESTS PASSED, zero
erros de JS — carrega, textura 540×960, found → escala 4, movimento
pequeno (0,05/eixo) é seguido sem rejeição, salto grande (+0,8 num
quadro) é SEGURADO na pose anterior (delta 0,000 enquanto
`held=true`, `rejectedTotal` sobe), movimento grande sustentado é
aceito após o rebase e a bolha volta à pose anterior ao retornar,
lost esconde na hora. Limite honesto: o salto aparece por 1 quadro
antes da rejeição agir (a rejeição corre no tick seguinte à chegada
da pose), e o Teste 2 não tira o tremor pequeno — só os teletransportes.
**Teste no iPhone real pendente — é o teste que decide.** Não avançar
para o Teste 3 sem o resultado do Teste 2 no dispositivo.

**TESTE 2 — RESULTADO (usuário, 2026-12-10 00:16): "Continua tremendo só
que com tremor mais largos."** A imagem estática continua tremendo, mas
agora com balanços MAIORES e mais lentos: cresce/encolhe, sobe/desce e
gira em arcos largos, em vez do tremor miúdo e rápido do Teste 1. No
vídeo dele a âncora está na tela do outro celular (Instagram in-app
browser, não Safari), com um QR acima dela, luz baixa — e o retângulo
branco/cinza atrás do Papai Noel É a própria imagem de teste (cantos
medidos RGB 200,200,200, sem canal alpha), não um bug de plano/material.
Posição/tamanho re-conferidos: plano 0,2 × 0,35 local × escala 4 =
2,4 × 4,2 cm, centro Y 1,6 = 4,8 cm acima da âncora. Diagnóstico: a
rejeição de saltos segurava a pose por 6 quadros e depois fazia REBASE
direto para a pose nova (ruidosa) — segurar-e-soltar criou saltos
maiores, não menores. Próximo passo: Teste 3.

## TESTE 3 — só suavização de posição/rotação + rebase gradual, dentro da hierarquia (2026-12-10)

`test3.html` — `https://dvd157.github.io/dalme-vision/test3.html`.
Cópia do Teste 2 + UMA camada só: o componente `dalme-stabilizer`,
registrado na `#bubbleGroup`, **filha direta do `#target`**. Duas
mudanças em relação ao Teste 2, ambas dentro da hierarquia da âncora:
(a) a pose exibida é uma pose SUAVIZADA (filtro OneEuro por eixo na
posição — minCutoff 1,2 Hz, beta 0,08, dCutoff 1,0 — e slerp fixo 0,15
na rotação), atualizada a cada quadro a partir da pose crua do alvo —
o tremor miúdo é filtrado antes de chegar na imagem, incluindo a
profundidade (então os balanços de escala, o plano crescendo/encolhendo
do vídeo do Teste 2, também são suavizados); (b) o REBASE É GRADUAL:
depois de 6 quadros segurados a pose suavizada move-se em direção à
pose crua com fator 0,30 por quadro (~10 quadros para convergir) em
vez de teleportar para ela — o pior caso é um catch-up suave de ~270 ms,
nunca um teleporte. A rejeição de saltos do Teste 2 foi mantida, mas
agora compara a pose crua com a pose SUAVIZADA (não com a última pose
crua). Mesma imagem estática, mesmo tamanho/posição, sem vídeo, sem
alpha, sem sparkles, sem histerese (igual ao Teste 1/2), sem lock, sem
smoother, sem overlay. O `index.html` principal (v6), o `test1.html` e
o `test2.html` **NÃO foram tocados**.
Provado em headless com as bibliotecas reais (cópias locais
byte-idênticas ao CDN — o Chrome deste ambiente não alcança a
internet, e a primeira tentativa falhou justamente por isso: a cópia
de teste apontava para o CDN): ALL TESTS PASSED, zero erros de JS —
carrega (mind/imagem/cena), textura 540×960 anexada, found → escala 4,
movimento pequeno (0,05/eixo) é seguido sem rejeição; simulação de
jitter (30 poses aleatórias ±0,05): desvio-padrão da bolha 0,0096
contra 0,0259 do alvo (**razão 0,37 — o tremor cai ~63%**), maior passo
entre amostras 0,025; salto grande (+0,8 num quadro) é segurado e o
rebase é gradual (maior passo por quadro 0,235, espalhado por 4
quadros, sem teleporte — medido por amostragem a cada quadro DENTRO
da página, porque os polls via CDP são lentos demais e um ciclo
inteiro de segurar+rebasar cabia entre dois polls, parecendo um salto
de 0,79); após o rebase a bolha volta exatamente à pose anterior
(delta 0,000) e `held` volta a false ao assentar; lost esconde na hora.
Limites honestos: a suavização tem atraso de ~100 ms para movimentos
reais (é o Teste 4 que vai medir isso no copo), e o teste no iPhone
real continua pendente — é o teste que decide. **Não avançar para o
Teste 4 sem o resultado do Teste 3 no dispositivo.**

## REVERT v7 → v6 — arte bonita de volta (2026-12-09)

O usuário testou a v7 e disse (2026-12-09 01:12): "A arte está horrível,
volte como era e ainda treme." Ele tinha razão: o Papai Noel GLB do
render v7 é pequeno, escuro, rígido, braços estendidos, texto minúsculo
— o mesmo modelo que ele já tinha rejeitado em 2026-12-07. O render 3D
tinha alpha perfeito, mas a arte era feia. Perfeição técnica não vale
nada se a arte é horrível.

**Revertido:** o vídeo de Natal voltou a ser a **v6** — o Papai Noel
expressivo de IA (arte nova do prompt exato do usuário), com o presente,
as partículas douradas, "MERRY CHRISTMAS" + "FELIZ NATAL" com margem.
SHA256 do MP4 v6: `75eaeae0bb1c542d304837a5f71d673ae4c6da31953e5d8e84b3964efb100b5a`
(1,4 MB, 810×960 empacotado RGB+alpha, mesmo formato e mesmo shader da
v5/v7 — nenhum código mudou). A v6 é a mesma arte que estava no ar no
teste de 2026-12-09 00:25, quando o usuário disse "Agora está normal"
(só cortava e tremia) — e com o reenquadramento a 75% + plano pequeno da
v6 o corte já estava corrigido. As botas pretas ficam sólidas pelo alpha
segmentado (não pelo luma-key): quadro final conferido em render sobre
cinza (`dalme-vision-render-v6-revert-final-grey.png`) — Papai Noel
inteiro, botas pretas sólidas com fivela dourada, textos inteiros com
margem, nada cortado. O vídeo v7 (GLB) foi preservado localmente como
`christmas-video-alpha-v7-glb.mp4` e NÃO está mais no ar.

**Código mantido da v6/v5.2 (tudo o que funcionou):** plano pequeno
2,4 × 4,2 cm, filtro OneEuro 0,25/0,03, missTolerance 20, histerese 2 s,
correção de piscar (sem reiniciar escala, sem pausar o vídeo em perda
breve), correção v5.1 de carregamento (botão só habilita com vídeo
pronto, play retentado, fallback para o v4, erro honesto), cena filha
direta do alvo, sem lock, sem smoother, sem overlay. Nenhum vídeo novo
foi gerado, nada foi re-segmentado — só o revert.

**Tremor (honesto):** o usuário disse que ainda treme. O tremor leve
com âncora de 3 cm, luz baixa e âncora na tela do outro celular é o
limite do rastreamento por imagem do MindAR — o filtro OneEuro já está
apertado e a cena segue a âncora (não está presa ao celular). Nenhuma
técnica nova foi tentada neste revert; o próximo passo, se ele quiser,
é repensar o programa de outra forma, como ele mesmo sugeriu.

## v7 — RENDER 3D COM ALPHA NATIVO, SEM SEGMENTAÇÃO (2026-12-09)

O usuário disse (2026-12-09 00:29): "E ainda tem muitas falhas no
vídeo pelo fato de você tirar o fundo do vídeo" + "Eu quero
perfeição". Ele tinha razão: a segmentação quadro a quadro do vídeo
v4 (u2net + luma) criava buracos, bordas e partes sumindo — remendo,
não perfeição. E reforçou (00:30): "E o vídeo tem que rodar sem
ficar falhando" — tocar do início ao fim sem engasgar, piscar ou
travar no meio.

**Mudança de abordagem — transparência nativa, sem tirar fundo de
nada:** o vídeo v7 foi RENDERIZADO em 3D (Three.js, headless, 240
quadros a 24 fps, 540×960) com o Papai Noel GLB, chaminé de tijolos,
presente com tampa articulada, partículas douradas e textos em 3D —
e o renderizador limpa o fundo com alpha 0. O PNG de cada quadro
carrega um canal alpha VERDADEIRO (nada segmentado, nada com key).
O MP4 empacotado é o mesmo formato da v5 (RGB 540 + máscara de alpha
270, shader inalterado): SHA256 `c830086d…`, 631 KB, 10 s, sem áudio.
WebM VP9 com alpha foi testado de novo e NÃO funciona: o ffmpeg
anuncia `yuva420p` mas o arquivo sai `yuv420p` (alpha descartado) —
confirmado pela 2ª vez. O MP4 empacotado é o formato que vai ao ar
porque toca liso em tudo, incluindo Safari.

**A história (prompt exato do usuário):** 0–1 s só a chaminé;
1–2 s o Papai Noel sai da chaminé; 2–3 s ele cai para frente de
forma cômica; 3–4 s ele se levanta; 4–5,5 s o presente sobe até as
mãos dele; 5,5–7 s a tampa abre e as partículas douradas explodem;
7–7,5 s "MERRY CHRISTMAS" e "FELIZ NATAL" aparecem em dourado;
7,5–10 s quadro final parado para o print. Câmera fixa, sem cortes,
sem zoom, sem tapete (base é o drink), sem bolha virtual. Textos
compostos no render (caligrafia dourada, ortografia exata, com
margem — nunca cortados).

**Limite honesto do v7:** o Papai Noel é o modelo GLB gratuito (o
mesmo rejeitado em AR em 2026-12-07 por ser rígido, braços
estendidos) — no render, com luz cinematográfica e enquadramento
controlado, ele fica bem melhor que no AR, mas continua sendo um
boneco 3D, não o Papai Noel expressivo de IA do vídeo v4. A troca
consciente é: perfeição técnica (alpha verdadeiro, zero falhas,
quadro exato) em vez da expressividade da IA com fundo removido por
segmentação (que falhava). Se o usuário preferir o Papai Noel de IA,
a alternativa é voltar ao vídeo original COM o fundo preto,
apresentado como um quadro limpo, sem key — sem falhas, mas com
fundo visível.

**Reprodução sem falhar (v7):** a textura é anexada UMA vez
(`videoAttached`) e o `play()` só é chamado quando o vídeo está
pausado — o `checkVideoVisible` chamava `play()` a cada 200 ms num
vídeo já tocando, o que no iOS pode interromper o decode e fazer o
vídeo engasgar/piscar. O vídeo toca uma vez, contínuo, e congela no
quadro final. Prova headless: 12 amostras de `currentTime` a cada
250 ms avançando ~0,252 s por amostra, sem voltar a 0 e sem pausas.

**Prova headless (bibliotecas reais, teste v7):** ALL TESTS PASSED,
zero erros de JS — plano 0,2 × 0,35 (2,4 × 4,2 cm), filtro
0,25/0,03, `#bubbleGroup` filho direto do `#target`, vídeo toca após
`targetFound`, ao mover o alvo a cena segue o alvo, perda breve não
esconde nem pausa, vídeo congela no final (t=10, `ended`). Quadro
final conferido em render sobre cinza e escuro
(`dalme-vision-render-v7-final-grey.png` /
`-dark.png`): textos inteiros com margem, Papai Noel inteiro, botas
pretas sólidas, cantos transparentes (alpha ~0,01), centro sólido
(~0,91).

**Não testado:** câmera ao vivo + detecção da âncora de 3 cm no copo
no iPhone real — não há câmera neste ambiente. Teste do usuário
decide: fechar a aba, escanear o QR de novo, âncora impressa em papel
fosco, luz boa, celular parado a 25–30 cm.

## v6 — PLANO MENOR + MARGEM NO VÍDEO + FIM DO PISCAR (2026-12-09)

O usuário testou a v5.2 e disse (2026-12-09 00:25): "Agora está normal,
apenas o vídeo que continua cortando isso estraga a arte, e ainda
treme." E reforçou (00:27): "E o vídeo ainda fica tremendo (piscado)
muito" — tremendo E piscando.

**1. Corte — plano menor + margem dentro do vídeo (duas camadas de
proteção):** no vídeo dele o plano de 3,4 × 6,0 cm estourava a tela em
cima e embaixo a ~15 cm, e o conteúdo do vídeo alpha encostava nas
bordas do próprio vídeo (medido: no quadro final a máscara de alpha
tocava as 4 bordas, x 0–269 e y 25–959). Correção: (a) plano reduzido
para **2,4 × 4,2 cm** (local 0,2 × 0,35, escala 4×, centro continua
4,8 cm acima da âncora, topo 6,9 cm, base 2,7 cm — sem cobrir a
âncora; a 3 cm de âncora enchendo a mira de 62vmin a largura visível é
4,84 cm, então o plano ocupa 50% com margem); estrelinhas e estrela
cadente reescaladas ×0,71 para acompanhar o plano menor; (b) conteúdo
do vídeo alpha reenquadrado a **75%**, centralizado, com padding
transparente em volta (RGB 405×720 em 540×960, máscara 202×720 em
270×960) — medido no quadro final novo: máscara x 34–235, y 138–839,
ou seja ~13% de margem em todos os lados. Quadro final conferido em
render (`dalme-vision-render-v6-final-grey.png`): "MERRY CHRISTMAS"
e "FELIZ NATAL" inteiros com margem, Papai Noel inteiro, botas pretas
sólidas, nada encostando na borda. SHA256 do MP4 v6:
`75eaeae0bb1c542d304837a5f71d673ae4c6da31953e5d8e84b3964efb100b5a`
(1,4 MB; original v5 preservado localmente em
`christmas-video-alpha-v5.mp4`).

**2. Tremor — só o filtro OneEuro, mais apertado:** `filterMinCF:
0.25; filterBeta: 0.03` (era 0.35/0.05), sem camada nova, sem lock,
sem smoother, sem overlay. Limite honesto: com âncora de 3 cm em luz
baixa um tremor leve pode restar.

**3. Piscar — três causas encontradas no código e corrigidas:**
(a) cada `targetFound` reiniciava a animação de escala do zero
(`easeOutBack` para 4×4×4); com o alvo oscilando em luz baixa, a cena
pulsava/encolhia a cada reencontro. Agora a animação só roda se a
escala estiver pequena (< 0,5). (b) o `onLost` pausava o vídeo NA
HORA, mesmo dentro da histerese — o vídeo congelava e retomava a cada
perda breve. Agora o vídeo só pausa quando a cena realmente some
(ao fim da histerese). (c) as estrelinhas pulavam de opacidade
0,35–1,0 a cada 450 ms; agora 0,55–1,0 a cada 900 ms. Histerese
aumentada de 1 s para **2 s** e `missTolerance` de 10 para **20**, para
o alvo não ser dado como perdido a cada quadro.

**Prova headless (bibliotecas reais, teste v6):** ALL TESTS PASSED,
zero erros de JS — plano 0,2 × 0,35, filtro 0,25/0,03, `#bubbleGroup`
filho direto do `#target`, vídeo toca após `targetFound` (t=0,8 s,
"Merry Christmas!"), ao mover o alvo a cena **segue o alvo** (delta
0,3/0,2/0,3), perda breve de 0,8 s NÃO esconde a cena nem pausa o
vídeo (escala fica em 4, sem pulsar), reencontro na histerese não
reinicia nada, perda longa esconde após 2 s, vídeo congela no quadro
final (t=10, `ended`).

**Não testado:** câmera ao vivo + detecção da âncora de 3 cm no copo
no iPhone real — não há câmera neste ambiente. Teste do usuário
decide: fechar a aba, escanear o QR de novo, âncora impressa em papel
fosco, luz boa, celular parado a 25–30 cm (não a 15 cm — a essa
distância qualquer plano cresce na tela).

## WORLD LOCK REMOVIDO — v5.2 (2026-12-09, FINAL FIX)

O usuário testou a v5.1 e disse (2026-12-09 00:10): "Agora a animação
está presa no celular, não fica 3 cm em cima da ancora." Ele tinha
razão, e o world lock era o culpado — admitido aqui, sem rodeio:

- O MindAR **não tem tracking de mundo (sem SLAM)**. A "raiz da cena"
  do A-Frame/MindAR é relativa **à câmera**. Ao desanexar o grupo da
  cena do alvo e dar `attach` na raiz, a cena ficou presa **à câmera /
  ao celular**: ao afastar o celular da âncora, o Papai Noel continuava
  grudado na tela. O world lock "resolveu" o tremor criando um problema
  pior — a cena não ficava mais 3 cm acima da âncora.
- **Removido completamente:** `doLock`, `doUnlock`, `lockTimer`,
  `locked`, botão "Scan again" como botão de lock. O botão só aparece
  agora como "Try again" depois de uma falha de carregamento do vídeo.
  A cena (`#bubbleGroup`) volta a ser **filha direta do `#target`**,
  para sempre — como na v4, a versão que funcionava.
- **Tremor:** fica só o filtro OneEuro do próprio MindAR, apertado
  para `filterMinCF: 0.35; filterBeta: 0.05` (era 0.5/0.1). Um
  amortecedor local por contra-deslocamento foi avaliado e NÃO foi
  enviado: qualquer amortecedor que lê a matriz do alvo a cada quadro
  é o mesmo modo de falha do smoother de 2026-12-08, que deixou a cena
  invisível. Limite honesto: com âncora de 3 cm e luz baixa, um tremor
  leve pode restar — mas a cena fica ancorada, visível e tocando.
- **Mantido:** vídeo alpha v5 (botas pretas sólidas), correção v5.1 de
  carregamento (botão só habilita com vídeo pronto, play retentado,
  fallback para v4, erro honesto), enquadramento 3,4 × 6,0 cm sem
  corte, textos com margem, sem tapete (base é o drink), sem bolha
  virtual, âncora premium intocada. (Em v6 o plano passou a 2,4 × 4,2 cm — ver abaixo.)
- **Prova headless (bibliotecas reais, teste v5.2):** ALL TESTS PASSED,
  zero erros de JS — página carrega (mind/video/scene prontos), vídeo
  alpha toca após `targetFound` (t=0,8 s, status "Merry Christmas!"),
  `#bubbleGroup` tem como pai o `#target` (mesmo UUID), ao mover o
  alvo a cena **segue o alvo** (delta 0,3/0,2/0,3 — prova de que NÃO
  está presa à câmera), após `targetLost` a cena some em ~1 s, o
  vídeo congela no quadro final (t=10, `ended`).
- **Não testado:** câmera ao vivo + detecção da âncora de 3 cm no copo
  no iPhone real — não há câmera neste ambiente. Teste do usuário
  decide: fechar a aba, escanear o QR de novo, âncora impressa em
  papel fosco, luz boa, celular parado a 25–30 cm.

## RECONSTRUÇÃO TOTAL (2026-12-08) — versão limpa, a partir do zero

O usuário disse "Piorou" no teste de 2026-12-08 21:23 e tinha razão. Cada
"correção" depois da versão que funcionava (2026-12-07 23:41: plano de
vídeo filho direto do alvo — tremia e cortava, mas APARECIA e tocava)
empilhou uma camada nova e um modo de falha novo, sem nunca testar o
fluxo completo num iPhone real:
- `dalme-smoother` / `#smoothAnchor` (cena irmã do alvo): targetFound
  disparava, status "Merry Christmas!", nada visível por 17 s.
- Lock + `#lockOverlay` DOM (vídeo 2D fixo na tela, mix-blend screen):
  status "Locked — move your phone to see it", botão "Scan again", e
  NENHUM vídeo visível por 4 s — o vídeo do overlay nunca tocava
  (play() fora de um gesto + primeiro quadro preto + screen blend =
  invisível), e a cena AR estava escondida atrás dele.
- Poster, warmup (Controller/dummyRun), wrapper de getUserMedia,
  deviceorientation, Google Fonts: camadas que ninguém provou.

Tudo isso foi REMOVIDO. O `index.html` atual foi reescrito do zero no
padrão mínimo oficial MindAR 1.2.5 + A-Frame 1.5.0: uma cena, um alvo,
o plano de vídeo FILHO DIRETO do alvo, filtro OneEuro do MindAR,
histerese de 1 s, status honesto, vídeo destravado no toque do botão.
Nada mais move a cena. O que ficou e por quê está comentado no topo do
`index.html`.

**Vídeo novo (v2), criado a partir do vídeo do usuário** (autorização
dele, 2026-12-08 21:25): no quadro final do vídeo original o
"Merry Christmas" encosta nas bordas — o M é cortado à esquerda e o S
à direita (medido em render: 28 px claros na borda direita, 4 na
esquerda, numa faixa de 960 px). O v2 reenquadra o conteúdo a 88%
(634x1126) centralizado num quadro 720x1280 preto: no quadro final do
v2, 0 px claros nas bordas. Mesmo Papai Noel, mesma sequência, mesmo
texto — só com margem. MP4 H.264 720x1280, 10 s, 2,0 MB, mudo no AR,
trava no quadro final "Merry Christmas" para o print. Uma versão
gerada por IA foi considerada e descartada: o texto em caligrafia
("Merry Christmas") é o elemento crítico e vídeo de IA distorce texto;
o reenquadramento preserva o texto, o Papai Noel e o timing exatos.

**Verificado de verdade (headless, com as bibliotecas reais):**
- Página carrega sem nenhum erro de JS; `.mind` e vídeo carregam;
  cena carrega; textura de vídeo anexada (ShaderMaterial com mapa).
- `targetFound` simulado (o mesmo handler que o MindAR chama): vídeo
  toca (1,50 s em 1,5 s), cena escala para 4, status "Merry Christmas!".
- Vídeo chega aos 10 s, pausa e congela no quadro final.
- `targetLost` simulado: cena some após 1 s, status volta.
- Tema Namorados carrega sem erros.
- Render do quadro final conferido visualmente: Papai Noel inteiro,
  "Merry Christmas" inteiro com margem dos dois lados, chaminé,
  lanterna, presentes, estrelinhas douradas em 3D na frente, fundo
  preto removido. (`dalme-vision-render-rebuild-final.png`)
- Limite do teste headless: o Chrome deste ambiente não alcança a
  internet (ERR_TUNNEL_CONNECTION_FAILED no CDN), então o teste usou
  cópias locais byte-idênticas do aframe.min.js e do
  mindar-image-aframe.prod.js; sem câmera, o `targetFound` foi
  simulado pelo gancho `window.DALME_TEST`. Câmera ao vivo + detecção
  da âncora de 3 cm no copo no iPhone real CONTINUAM sem teste — é o
  teste do usuário que decide.

**Tremor e corte, honestamente:** com âncora de 3 cm, o filtro OneEuro
suaviza, mas não elimina o tremor; e a 10 cm qualquer plano cresce e
corta — é perspectiva. O que a reconstrução garante é que nada mais
esconde a cena: se o alvo for detectado, o vídeo aparece e toca.
Instrução de teste: âncora IMPRESSA em papel fosco, luz boa, celular
parado a 25-30 cm, âncora na metade inferior da tela.

## ARTE NOVA v4 (2026-12-08) — prompt exato do usuário, do zero

O usuário mandou o prompt EXATO do vídeo que ele quer (chaminé, Papai Noel
sai, cai, levanta, pega o presente, abre, partículas douradas,
"MERRY CHRISTMAS" grande em dourado 3D + "FELIZ NATAL" menor abaixo) e
mandou fazer uma arte nova do zero no lugar do vídeo dele. Antes disso ele
já tinha corrigido: "Sem tapete, a base dele é o drink" — nada de tapete
branco, base de neve ou plataforma embaixo do Papai Noel.

Como foi feita (6 vídeos gerados no total, limite por mensagem):
- v4 (texto-para-vídeo com o prompt dele): a cena ficou presa DENTRO de
  uma esfera de vidro virtual (o gerador leu "inside a small transparent
  sphere" ao pé da letra) e a câmera dava zoom no final — rejeitada.
  Bolha virtual é proibida desde 2026-12-06: a bolha é a real do cliente.
- v5 (texto-para-vídeo, sem a palavra "sphere"): sem bolha, chaminé linda,
  queda cômica perfeita — mas corte de cena aos ~6 s (a chaminé some) e
  zoom forte no final, sem espaço para o texto — rejeitada.
- v6 (imagem-para-vídeo a partir do quadro da chaminé do v5): SEM zoom,
  SEM bolha, SEM base, Papai Noel de corpo inteiro do começo ao fim —
  sai da chaminé, cai, levanta, pega o presente, abre com partículas
  douradas, corações e estrelas. APROVADA como base.
- Textos compostos em pós-produção (o texto gerado por IA distorce):
  "MERRY CHRISTMAS" em Noto Serif Display Black dourado com gradiente e
  brilho no topo (margem 111 px de cada lado) e "FELIZ NATAL" menor,
  espaçado, em dourado na parte de baixo — os dois com ortografia exata,
  aparecendo em fade a partir de 7,5 s e fixos no quadro final para o
  print. O vídeo toca 1 vez e congela no quadro final.
- Quadro final conferido visualmente
  (`dalme-vision-render-v4-final.jpg`): Papai Noel inteiro (cabeça às
  botas), sorrindo com os presentes abertos, textos legíveis com margem,
  nada cortado, sem tapete, sem bolha virtual.
- Luma-key: o terno vermelho do v6 é bem mais claro que o do v3, então
  fica sólido no shader atual (simulação sobre fundo cinza conferida).
  As botas pretas continuam sumindo sobre fundos muito claros — limite
  do luma-key com fundo preto; sobre o drink escuro (uso real) não
  aparece. `index.html`, âncora premium e `.mind` NÃO mudaram.
  (Esse limite foi o que o teste real de 2026-12-08 22:12 expôs: as
  botas ficaram transparentes também no uso real — ver "VÍDEO
  TRANSPARENTE + WORLD LOCK (v5)" abaixo. O luma-key foi removido.)

## CORREÇÃO v5.1 (2026-12-08 23:00) — v5 NÃO CARREGAVA no iPhone real

Teste real do usuário (2026-12-08 22:58, foto): câmera aberta, âncora
detectada, estrelinhas visíveis, botão "Scan again" visível — e o
status travado em "Loading animation…" para sempre. O vídeo nunca
apareceu. **Causa raiz (provada em headless, não palpite):** o botão
"Open camera" era habilitado assim que o alvo `.mind` carregava, ANTES
do vídeo existir. Com o arquivo base64 do vídeo alpha (2,9 MB) lento
numa conexão de celular, a âncora podia ser encontrada antes de o
elemento `<video>` existir — aí o `onFound` rodava com
`xmasVideoEl === null`, o `play()` nunca era tentado, nada nunca o
tentava de novo, e o world lock disparava mesmo assim após 1 s,
congelando uma cena vazia. Reproduzido com o arquivo alpha servido
com 6 s de atraso: botão habilitado com o vídeo ainda baixando;
`found=true, locked=true, videoTime=null, status="Loading animation…"`
para sempre, mesmo depois de o vídeo finalmente chegar (`videoReady`
e `videoAttached` verdadeiros, `videoPaused=true`, `currentTime=0`).
Os arquivos live estavam corretos (SHA256 idênticos aos locais) —
o bug era de código, não de deploy ou cache.
**Correção:** (a) o botão fica desabilitado ("Loading animation…")
até o vídeo estar pronto — nunca mais se abre a câmera antes de o
vídeo existir; (b) `play()` é tentado de novo enquanto o alvo está
encontrado (loop de `checkVideoVisible`), nunca uma única vez;
(c) o world lock só dispara depois que o vídeo está realmente
tocando/congelado no final — nunca trava uma cena vazia;
(d) se o vídeo alpha não chegar a `canplay` em 15 s, fallback
automático para o vídeo v4 (`christmas-video.mp4`, que TOCOU no
teste real de 22:12) como textura simples — fundo preto visível
como retângulo, mas Papai Noel, textos e botas sólidos e visíveis;
(e) após ~10 s sem o vídeo aparecer, o status diz honestamente
"Animation did not load — tap to retry" e o botão vira "Try again".
**Prova:** mesmo teste de corrida com o código corrigido — botão
desabilitado com o vídeo baixando; após a chegada do vídeo, o vídeo
toca (`t=3,88 s`, `paused=false`), status "Merry Christmas!",
lock engatado; teste de fallback (alpha ausente) — `fallbackMode=true`,
v4 toca, congela no quadro final (`t=10`, `ended`), status
"Merry Christmas!"; teste completo de fluxo (CDP) — ALL TESTS PASSED,
zero erros de JS. iPhone real com câmera ao vivo continua pendente.

## VÍDEO TRANSPARENTE + WORLD LOCK (v5, 2026-12-08) — botas sólidas e fim do tremor

Teste real do usuário (2026-12-08 22:12, foto): o vídeo v4 NÃO cortou
nada — enquadramento certo, não mexer. Mas dois problemas: (1) a cena
tremia o tempo inteiro; (2) as botas pretas (e o cinto) ficaram
transparentes/falhadas. O usuário diagnosticou certo: o luma-key
confundiu as partes pretas com o fundo preto. Medido: botas ~5/255 de
luma, fundo ~0-8/255 — luminância NÃO consegue separar os dois.

**1. Fundo transparente de verdade (sem key por cor):** o luma-key foi
removido. O vídeo v4 foi segmentado quadro a quadro (240 quadros):
máscara = `u2net_human_seg` (segmentação de pessoa — foi o único modelo
que enxergou as botas pretas sobre fundo preto: 92,6% opacas, contra
0% no u2net e no isnet) UNIÃO com uma máscara de luma (pega o texto
dourado e as partículas, que o modelo de pessoa ignora). O vídeo
entregue é um MP4 H.264 810×960 empacotado: metade esquerda RGB
(540 px) e metade direita a máscara de alpha (270 px — a máscara é
suave, então meia largura basta; o shader lê o RGB dos 2/3 da
esquerda e o alpha do 1/3 da direita). Nenhuma cor é removida:
botas, cinto e sombras ficam 100% sólidos e o fundo some por
completo. O empacotamento a 810 px também foi necessário para o
push: o MP4 a 1440 px (4,6 MB → b64 6,2 MB) estourou o limite da
API do GitHub (HTTP 413) e nem sozinho subiu; a 810 px são 2,2 MB
→ b64 2,9 MB. Num plano de 3,4 cm no celular a diferença de
resolução não é visível (verificado no render do quadro final).
Prova: quadro final recomposto com a matemática exata do shader
sobre cinza claro e sobre escuro (`dalme-vision-render-v5-final-grey.png` /
`-dark.png`) — botas pretas sólidas com fivela dourada, cinto sólido,
texto sólido, cantos transparentes (alpha 0,045). SHA256 do MP4 v5:
`f314b80d66b709ca98a6a0ddf81b0a6929063e90adaa05082e8c68f612e9728b`.
WebM VP9 com alpha de verdade (yuva420p) foi tentado e NÃO pôde ser
produzido: neste ffmpeg o codificador anuncia yuva420p mas o arquivo
sai yuv420p (alpha descartado) — verificado em 3 tentativas. Por isso
o formato empacotado (H.264, toca em todo lugar incluindo Safari) é
o que vai ao ar, e não o WebM.

**2. Tremor — WORLD LOCK (não o lock de overlay DOM de 2026-12-08,
que falhou):** depois de ~1 s de detecção contínua, UM
`THREE.Object3D.attach()` move o grupo da cena do alvo para a raiz
da cena, congelando a pose no mundo. O vídeo continua tocando até o
quadro final; mexer o celular depois disso não treme, não cresce e
não encolhe a imagem. Se o alvo se perder depois do lock, a cena
continua visível. Botão "Scan again" destrava e volta a apontar.
Técnicas comparadas antes de escolher (o usuário pediu outra técnica,
não só o lock): (a) world lock — escolhida, provada; (b) suavização
EMA mais forte da matriz do alvo — simulação headless (240 quadros,
jitter sigma 0,02): EMA 0,2 deixa resíduo de 0,067 contra 0,073 do
bruto (só 8% a menos) e custa 4 quadros de atraso — e reintroduz o
modo de falha do smoother; descartada; (c) fusão com giroscópio
(deviceorientation) — precisa de permissão no iOS, sofre drift e
não pode ser provada headless; descartada; (d) âncora maior — reduz
o tremor, mas o usuário exige impressão de 3 cm; só diagnóstico;
(e) trocar de biblioteca (AR.js etc.) — rastreamento pior que o
MindAR; descartada.
Prova headless (bibliotecas reais, pose válida do alvo): posição
mundial da cena `[0.1349, 1.6832, -0.2726]` antes do lock, idêntica
depois do lock, idêntica depois de mover o alvo 3 vezes
(delta `[0,0,0]`), escala `[4,4,4]`, vídeo toca e congela no quadro
final (t=10, ended), zero erros de JS. O tema Namorados também foi
testado: carrega sem erros e o lock congela a cena do coração.
Limite honesto: o teste no iPhone real com âncora impressa ainda
é o que decide — câmera ao vivo e detecção da âncora de 3 cm no
copo não existem neste ambiente.
- Limite honesto do gerador de vídeo: ele não segura "câmera travada" nem
  "sem cortes" em texto-para-vídeo — o v6 só ficou estável porque partiu
  de uma imagem. A chaminé some depois da saída do Papai Noel (o modelo
  não mantém o cenário); a história continua legível (chaminé → queda →
  presente → abertura).

## Impressão da âncora

- Imprimir com **3 cm de largura** e colar **vertical no copo, na boca do
  copo**. A cena aparece **ACIMA da âncora** — centro 4,8 cm acima do centro
  da âncora (`bubbleGroup` em `position="0 1.6 0.05"`, escala 4x, plano de
  vídeo 3,4 × 6,0 cm) — para parecer dentro da bolha REAL que o cliente fez
  no copo. **Não há bolha virtual**: a casca transparente foi removida, só
  a cena aparece. Conta: quando a âncora de 3 cm enche a mira de 62vmin, a
  largura visível na profundidade da âncora é 3/0,62 = 4,84 cm; o plano de
  3,4 cm ocupa 70% dessa largura (15% de margem de cada lado), por isso o
  "Merry Christmas" — que no vídeo original encosta nas bordas do quadro —
  não corta mais as laterais. Topo do plano a 7,8 cm e base a 1,8 cm acima
  do centro da âncora. Z = 0,05 afasta a cena só ~0,15 cm da superfície do copo.
  Dica: segure o celular a ~25–30 cm e com a âncora na metade inferior da
  tela, para o plano inteiro caber na tela.
- Papel fosco, sem brilho/laminação (reflexo atrapalha o rastreamento).
- Imprimir plana, sem dobrar. Colar o mais plana possível no copo.

⚠️ **Aviso honesto — âncora de 3 cm é bem pequena para rastreamento:**
precisa de luz boa, papel fosco, o mais plana possível no copo (a curvatura
do copo atrapalha — cole num trecho o mais reto possível, sem bolha de ar
nem dobra), e o celular a **~15–20 cm da âncora** para ela encher a mira.
Se a detecção falhar, tente mais luz, mais perto, ou uma âncora maior.

## Âncora PREMIUM (2026-12-08)

A âncora antiga parecia infantil (estrelas, coração, triângulo, copo,
cantos verde neon, texto gigante em português) — o público são donos de
restaurantes, bares e marcas. A nova âncora (`make_anchor_premium.py`) é
um cartão de luxo: preto fosco profundo, dourado champagne fosco (nada de
amarelo vivo ou neon), tipografia serifada elegante (Noto Serif Display),
"D" em monograma dentro de medalhão duplo com sunburst e guilloché, taça
de coquetel em traço fino dourado, faixas gregas (meandro), fileira
harlequin de losangos, selos dourados nas diagonais e pontilhado fino
com densidade diferente por quadrante. Textos curtos, tudo em inglês:
"DALME VISION", "AUGMENTED REALITY", "SCAN TO EXPERIENCE". Sem estrelas,
coração, triângulo, ícone de copo, verde neon ou emojis.

**Rastreamento:** 41 pontos (24 no nível 0 + 17 no nível 1), 278 máximas +
118 mínimas no nível 0 — igual à âncora antiga em pontos totais. A
assimetria (cantos diferentes, bandas laterais diferentes, densidades
diferentes de pontilhado, sunburst irregular) existe para o rastreador
não confundir a orientação. O backup da âncora antiga está em
`ancora-dalme-vision_old.png` / `ancora-dalme-vision_old.mind`.

**Compilação:** o `node-canvas` não compila no Node 24 deste ambiente, então
`compiler/node_modules/canvas` é um shim que delega `createCanvas` para o
`@napi-rs/canvas` (a única função que o `OfflineCompiler` usa dele). Para
recompilar: `cd compiler && npm install --ignore-scripts && node
compile.mjs` (o shim já está no lugar; `node count_points.mjs
../ancora-dalme-vision.mind` mostra os pontos por nível).

## Deploy via GitHub Pages (Dvd157/dalme-vision)

O repositório `Dvd157/dalme-vision` (branch `main`, público) contém:
- `index.html` — página WebAR adaptada (veja abaixo)
- `ancora-dalme-vision.mind.b64` — alvo MindAR em base64 (texto)
- `christmas-video.mp4.b64` — vídeo de Natal em base64 (texto)
- `models/santa-claus.glb.b64` — mantido no repo, mas NÃO é mais carregado na cena
- `README.md`

**Por que base64:** o upload pelo conector GitHub só aceita conteúdo UTF-8,
não binário. O `.mind` (binário, 597.599 bytes, SHA256
`0b9b37e16de55a4b94a0642d7b60ac1ac58553a35522d022889c7539d053f22d`) foi
codificado em base64 (796.800 caracteres) e o `index.html` busca o arquivo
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
  mind-ar 1.2.5): msgpack válido, versão 2, 1 alvo 1024×1024. Âncora antiga:
  41 pontos de rastreamento, 387 pontos máximos + 107 mínimos de
  correspondência no nível 0. **Âncora PREMIUM (2026-12-08): 41 pontos de
  rastreamento (24 no nível 0 + 17 no nível 1), 278 máximas + 118 mínimas
  no nível 0** — igual à antiga em pontos totais. A primeira versão premium
  (só linhas finas) deu só 15 pontos: o extrator do MindAR analisa janelas
  de 13 px em 256 px (~52 px na imagem original), então traços de 1–2 px
  somem no downscale; a versão final engrossou os elementos (faixas gregas,
  fileira harlequin, selos dourados, monograma em SemiBold) sem perder o
  visual de luxo.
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
- ✅ Cena de Natal em VÍDEO 2026-12-08: vídeo convertido HEVC → H.264
  720x1280, 10 s, 2,0 MB (v2 reenquadrado, SHA256 `e7d56289…`), sem áudio, base64 com
  roundtrip conferido; GLB e cena procedural removidos da cena de Natal;
  luma-key (`smoothstep(0.035, 0.13, luma)`) validado em Python e no
  navegador (Chromium headless, quadro a 9,5 s sobre fundo claro):
  preto some, Papai Noel sólido, texto inteiro — additive descartado
  (fantasma sobre fundo claro). Página real carregada sem erros de JS
  (botão "Open camera", cena e plano presentes). Sintaxe dos 2 scripts
  inline conferida (`node --check` OK).

## Cena de Natal em VÍDEO (a partir de 2026-12-08)

O usuário pediu explicitamente: a cena de Natal agora é o **vídeo de
referência**, não um GLB. É a forma certa de chegar na qualidade do vídeo,
porque o vídeo É a referência.

- Fonte: vídeo enviado pelo usuário (`workspace/user/media_library/video/
  9d/9db4c77e...mp4`, MOV HEVC 720x1280, 10 s, 2,6 MB, com trilha AAC
  estéreo de música natalina — sem fala). Convertido para **H.264
  720x1280, 10 s, 2,0 MB (v2 reenquadrado, ver "RECONSTRUÇÃO TOTAL"),
  CRF 23, `yuv420p`, `faststart`, SEM áudio**:
  o AR fica **mudo** (a trilha é só música; o iOS bloqueia som sem gesto
  e o som não é essencial). Arquivo: `christmas-video.mp4` (local) e
  `christmas-video.mp4.b64` (no repo, base64 — o conector GitHub não
  aceita binário; o `index.html` decodifica para blob URL, igual ao
  `.mind`). SHA256 do MP4: `0142f1c132c7520f274368a6d6ff979ae596be89f
  297c37559c1b371586cf7f5`.
- Conteúdo do vídeo: Papai Noel realista (ator real) saindo da chaminé,
  caindo, levantando, abrindo o presente com brilho dourado, texto
  "Merry Christmas" em caligrafia dourada, fundo preto. Quadro 1 é
  quase todo preto (fade-in); quadro final é o "Merry Christmas".
- Integração: plano vertical de frente para a câmera, 0,28125 x 0,5
  local → ~3,4 x 6,0 cm no mundo real (escala 4x, âncora de 3 cm),
  centro 4,8 cm acima da âncora (antes 4,5 x 8 cm a 6 cm — o plano
  grande cortava as laterais do "Merry Christmas" quando a âncora
  enchia a mira). O Papai Noel GLB, a chaminé, a lanterna, os presentes
  e o texto procedurais foram **removidos** da cena de Natal. O tema
  Namorados continua 3D (coração pulsando) — não é vídeo.
- **Margem dentro do quadro:** o shader aplica inset de UV (`uv * 0.90
  + 0.05`), encolhendo o conteúdo do vídeo para 90% do plano — o texto
  "Merry Christmas", que no vídeo original encosta nas bordas do quadro,
  ganha 5% de margem de cada lado e não toca mais a borda do plano.
- **Tremor — suavização em 2 camadas (correção 2026-12-07):** (1) filtro
  OneEuro do MindAR `filterMinCF: 0.5; filterBeta: 0.1; missTolerance: 10`
  no `mindar-image` — o padrão do MindAR (minCF 0.001, beta 1000)
  praticamente desliga a suavização, porque qualquer movimento eleva o
  cutoff para ~1000 Hz; com beta 0.1 o cutoff fica em ~0,5–1 Hz, o que
  corta o jitter de alta frequência e segue movimentos intencionais com
  ~0,3 s de atraso. (2) componente `dalme-smoother` em `#smoothAnchor`:
  a cena não é mais filha do alvo — a pose do alvo é lida da matriz
  (`matrix.decompose()`, o MindAR escreve a pose direto na matriz com
  `matrixAutoUpdate=false`) e interpolada (lerp 0,18 na posição, slerp
  0,18 na rotação, por quadro) antes de aplicar na âncora suavizada;
  no primeiro encontro a pose é copiada sem interpolar. Simulação em
  Node: lerp 0,18 reduz o jitter de alta frequência ~3x. A histerese de
  1 s no `targetLost` continua valendo.
- **Brilho natalino em AR (fora do vídeo):** 10 estrelinhas douradas
  pequenas (octaedros, blending aditivo) cintilando ao redor do plano
  (opacidade aleatória 0,35–1,0 a cada 450 ms) + uma estrela cadente que
  cruza o topo do plano da esquerda para a direita em ~1,2 s, a cada
  ~6 s. Pequeno, lento e dourado, sem cobrir o Papai Noel nem o texto.
  Sem bolha virtual, sem bolas amarelas grandes.
- **Fundo preto removido por luma-key** (shader customizado em
  `THREE.ShaderMaterial` sobre `VideoTexture`): `alpha =
  smoothstep(0.035, 0.13, luma)`. Preto some, Papai Noel/presentes/
  texto ficam opacos. Validado em Python e no navegador (Chromium
  headless, quadro a 9,5 s composto sobre fundo claro `#d9d9d9`): o
  Papai Noel fica sólido, o preto some, o texto fica inteiro e legível.
  **AdditiveBlending foi testado e descartado**: sobre fundo claro ele
  deixa o Papai Noel fantasma (soma ~0 sobre branco) — verificado na
  comparação lado a lado. Ressalvas honestas: (1) o vídeo tem um halo
  cinza suave ao redor do Papai Noel (luz do estúdio, não preto puro),
  que aparece levemente sobre fundos muito claros; (2) o chão de neve
  branco do vídeo (trapézio na base do quadro) faz parte do vídeo e
  aparece como uma base branca — é o chão da cena do vídeo, não um
  disco adicionado; (3) botas e sombras muito escuras do Papai Noel
  ficam levemente translúcidas no limite do keying.
- **Reprodução:** o vídeo toca **1 vez** quando a âncora é encontrada
  (`targetFound`); ao terminar, o evento `ended` pausa no **último
  quadro ("Merry Christmas")** e fica congelado para o cliente tirar
  print — não volta ao começo, não some, não fica tela preta. Se a
  âncora for perdida no meio, o vídeo pausa e retoma ao reencontrar;
  se reencontrar depois do fim, já fica direto no quadro final. O
  vídeo é pré-carregado por blob URL no load (em paralelo com o alvo),
  para não atrasar a abertura da câmera. Se o vídeo falhar ao carregar,
  a página segue (o tema Natal fica sem imagem, mas a câmera e o tema
  Namorados funcionam).
- O GLB do Papai Noel (Grab3D, CC0, 1,4 MB) **não é mais carregado**:
  o arquivo `models/santa-claus.glb.b64` continua no repo, mas o
  `index.html` não o busca mais — isso também economiza ~1,9 MB de
  download no load.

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

## Revert urgente 2026-12-08 — a cena ficou invisível no iPhone (HISTÓRICO — superseded pela RECONSTRUÇÃO TOTAL acima; o poster e o warmup citados aqui já não existem no index.html atual)

No teste real do usuário (2026-12-08 21:00), o `targetFound` disparava
(status "Merry Christmas!"), a âncora ficava 17 s centralizada na mira e
**nada aparecia** — nem o vídeo, nem as estrelinhas. Causa: a correção do
tremor de 2026-12-07 tinha separado a cena do alvo (`#smoothAnchor`, irmã
do `#target`, com o componente `dalme-smoother` lendo a matriz do alvo e
interpolando). Com a cena filha direta do alvo, o vídeo aparecia (tremendo
e cortado, mas aparecia). Correção aplicada:
- Cena (`bubbleGroup` com o plano do vídeo, estrelinhas, estrela cadente e
  tema Namorados) voltou a ser **filha direta do `#target`**
  (`mindar-image-target`). `#smoothAnchor` e `dalme-smoother` removidos.
  Suavização do tremor fica SÓ no filtro OneEuro do MindAR
  (`filterMinCF: 0.5; filterBeta: 0.1; missTolerance: 10`).
- **Desbloqueio do vídeo no iOS:** `video.play()` no `targetFound` não é
  um gesto do usuário e o Safari pode bloquear. Agora, no toque do botão
  "Open camera" (que É um gesto), o vídeo toca e pausa em 0 para destravar;
  no `targetFound` o play é de verdade.
- **Fallback para a cena nunca ficar vazia:** `christmas-poster.jpg`
  (quadro final do vídeo, 9,6 s, "Merry Christmas") é carregado em paralelo
  como `christmas-poster.jpg.b64`. Se a textura de vídeo falhar, o poster
  aparece no plano com o mesmo luma-key. `attachVideoTexture()` agora tem
  retry (até 12 tentativas) em vez de retornar silenciosamente uma vez só.
- **Status honesto:** no `targetFound` o status fica "Loading animation…"
  e só muda para "Merry Christmas!" quando o vídeo está realmente tocando
  (ou congelado no quadro final) ou o poster está no ar.
- Plano do vídeo (3,4x6 cm, Y 1,6), luma-key, estrelinhas + estrela cadente,
  tudo em inglês, histerese de 1 s, pré-aquecimento, âncora premium e
  `.mind.b64` intocados.
