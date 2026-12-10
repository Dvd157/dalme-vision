# Dalme Vision v2 — Own Platform (prototype)

**Status: v2.1, 2026-12-10** (v2.0 failed on the real iPhone — see §11 for the
fix). A minimal WebAR page built on Dalme's own tracking core — not a MindAR
patch, not rented MyWebAR/8th Wall, not a fixed-screen filter. Live at
`https://dvd157.github.io/dalme-vision/platform-v2/v2.html` (black anchor)
and `https://dvd157.github.io/dalme-vision/platform-v2/v2-white.html`
(white anchor, for dark restaurants — see §12).

The prototype shows ONE static image (the v6 Christmas final frame) 4.8 cm
above the current premium 3 cm anchor, as if inside the customer's real
bubble. No video, no effects, no extra layers. The main site (`index.html`,
MindAR) is untouched.

## 1. Why MindAR failed (what this replaces)

MindAR 1.2.5's image-tracking model is the bottleneck, not our scene code:

- Test 1 (static image, no filter at all): still shaking every frame.
- Test 2 (jump rejection): turned fast small jitter into slow wide swings.
- Test 3 (smoothing inside the anchor hierarchy): detection fired, image
  never appeared.
- MindAR issue #556 confirms jitter persists despite `filterMinCF` /
  `filterBeta` tuning; the tracking models have not been significantly
  updated since the initial release ~3 years ago (last update Jan 2024).

## 2. Tracking cores compared

| Core | Stability evidence (3 cm anchor, iPhone/Safari) | Licence for a commercial platform | Size / weight | Verdict |
|---|---|---|---|---|
| **MindAR 1.2.5** (status quo) | Jitter is in the model itself (issue #556; our Tests 1–3) | MIT — fine | ~1 MB TF.js + models | **Rejected** — the model is the problem |
| **WebXR** | — | — | — | **Rejected outright** — iPhone Safari does not support the WebXR Device API (through Safari 27.2; only Vision Pro). All iPhone browsers use WebKit. |
| **8th Wall engine** (self-hosted, 8thwall.org) | Best tracker technically (SLAM + image targets, tuned models) | **Binary licence §1.2 prohibits** use in a product/service offered for a fee whose value derives substantially from the tracker, and prohibits building a competing product. Dalme Vision as a paid B2B platform is exactly the prohibited use. Maintenance only committed through Mar 2026. | ~1 MB binary | **Rejected on licence** |
| **ARnft / jsartoolkitNFT** (WebARKit, C++ Emscripten) | Proven AR2 tracking in the pinball demo; different algorithm family (KPM + AR2 template tracking) | LGPL-3.0 — usable in a proprietary product when linked dynamically/unmodified, with attribution | ~750 KB JS + WASM | **Backup core** — blocked for now: its worker fetches binary `.iset`/`.fset`/`.fset3` by URL, and our GitHub push route only accepts UTF-8 text (no binary files) |
| **WebARKitLib-rs WASM** (`@webarkit/webarkitlib-wasm` 0.8.1, pure-Rust port of WebARKitLib) | KPM detection: **proven headless** — detects the real Dalme anchor 10/10, error 0.11–0.25, blank frame correctly rejected; raw pose repeatability 0.48 mm stddev. AR2 tracking: **proven broken in 0.8.1** (see §3) | LGPL-3.0-or-later — same terms as ARnft: usable in a proprietary platform as a dynamically-loaded, unmodified library, with attribution and licence notice | 445 KB WASM + 25 KB glue | **CHOSEN (KPM part only)** |
| **encantar.js** | GPU/WASM, no evidence of better stability at 3 cm; single maintainer | LGPL, but Professional terms say it is not for wrapping into a similar product | — | Rejected |
| **OpenCV.js ArUco / js-aruco2** | Needs a square fiducial anchor (loses the premium natural-image anchor); POSIT depth is jittery | BSD/MIT — fine | Custom OpenCV build | Rejected as primary core; kept as a fallback note. One insight kept: smoothing 2D corners before pose estimation is more stable than smoothing a 6DoF pose. |
| **AR.js (jsartoolkit5 NFT)** | Older, also shaky; AR.js itself recommends MindAR | MIT/LGPL | — | Rejected |

## 3. The choice — and the AR2 finding

**Chosen core: WebARKitLib-rs WASM 0.8.1, KPM detection only.**

Why KPM beats MindAR here: MindAR re-runs a TensorFlow.js feature matcher
every frame and its pose is noisy at 3 cm. KPM (FREAK keypoint matching +
Hough voting + robust homography over hundreds of features — the headless log
shows 360 query features, Hough bins with 100+ votes) computes the pose from
scratch each frame from a large, stable feature set. Headless, on a static
noisy anchor, the plane centre repeats to **0.48 mm stddev** (x 0.07, y 0.02,
z 0.48 mm). That is the raw pose — no filter. Whether it holds on a real
iPhone in a hand is exactly what the user test must answer.

**AR2 is disabled, with evidence.** The pure-Rust AR2 tracker in 0.8.1 never
locks: 0/15 successful tracks over a 30-frame sequence with motion and noise,
after a good KPM pose — and the same failure on the known-good pinball marker
from the ARnft examples (KPM error 0.196, AR2 0/3). The library's own
`simple_nft` example concedes single-frame AR2 failure as "expected" and
says it "typically needs multi-frame continuity". We read the Rust source
(`ar2/tracking.rs`): the first call fails with <3 matched features
(`num < 3 → cont_num = 0`), and there is no recovery path. The marker files
were verified correct (`.fset` coordinates use the C++ convention,
`my = (H−y)/dpi·25.4`; DPI ranges cover the test sizes), so this is a
library defect, not our data. If a later 0.8.x/0.9 release fixes AR2, it can
be re-enabled behind the same `set_initial_pose` → `track()` loop; the page
is structured for that. Until then, KPM-every-frame is the tracker.

**Smoothing is OFF by default, with evidence.** Headless, the OneEuro +
slerp pose smoother made the static jitter *worse* (0.48 → 0.91 mm) while
not drifting the mean (0.03 mm) — because the raw pose is already
sub-millimetre repeatable, the filter only adds transient noise. The smoother
stays in the code behind `?smooth=1` for an A/B test on the real phone. It
smooths only the 12 pose numbers; the scene stays a direct child of the
marker root — never the Test 3 failure mode (separating the scene from the
target) and never the world lock (pinning the scene to the phone).

## 4. How tracking works in v2

1. QR → `platform-v2/v2.html`. Gate: camera opens only after the tap.
2. Camera frame (640×480 requested) is downscaled to a 320×240 processing
   canvas. KPM `detect()` runs on every frame (~29 ms/call headless at
   320×240, vs ~72 ms at 640×480; 10/10 detections).
3. On a match, the 12-float pose `[R|t]` (row-major, mm, marker origin =
   bottom-left corner of the anchor — verified from the pose itself: a
   centred anchor reports `t = (−15.5, +15.3, +91.3)` mm) is converted to a
   Three.js matrix with ARnft's exact conversion (`transMatToGLMat` then
   `arglCameraViewRHf`, mm → m), and applied to the marker root.
4. The static image plane (2.4 × 4.2 cm, same as MindAR v6) is a direct child
   of the marker root at local (15, 63, 1.5) mm — centre 48 mm above the
   anchor centre, on the image-up side. Projection uses the real calibration
   from `camera_para.dat` (640×480, fx≈609, vertical FOV 43.18°).
5. If detection is lost, the scene stays visible for 1 s (hysteresis), then
   hides. No lock, no overlay, no filter mode.
6. All assets are text in the repo (binary stored as `.b64`, decoded in the
   page to `Uint8Array`/`Blob` — the same pattern as the MindAR `.mind.b64`,
   because the GitHub push route accepts UTF-8 text only). The WASM module
   is initialised from decoded bytes (`init(wasmBytes)`), the marker files
   from decoded bytes (`load_ref_data(fset3)` — no URL fetching anywhere).

Files in `platform-v2/`:

| File | What it is |
|---|---|
| `v2.html` | The prototype page (Three.js r160 from CDN, own code) — v2.1 |
| `v2-white.html` | Same v2.1 page, but tracking the **white** anchor (§12) |
| `v2-raw-backup.html` | v2.0 page as shipped (pre-fix backup, for rollback) |
| `webarkitlib_wasm.js` | WASM glue (25 KB, from `@webarkit/webarkitlib-wasm` 0.8.1) |
| `ancora-dalme-vision-white.iset.b64` / `.fset.b64` / `.fset3.b64` | NFT marker files for the white anchor (§12) |
| `webarkitlib_wasm_bg.wasm.b64` | WASM engine, base64 (445 KB → 607 KB) |
| `ancora-dalme-vision.iset.b64` / `.fset.b64` / `.fset3.b64` | NFT marker files for the premium anchor (1024 px, 867 DPI = 30 mm), base64. `.fset3` is the KPM reference data used by v2. |
| `camera_para.dat.b64` | Camera calibration (640×480, fx≈609.4, fy≈606.5) |
| (reused) `../test1-image.png.b64` | Static v6 final frame (540×960) used as the plane texture |

## 5. How the platform swaps animations without changing the QR

Design (not yet built — the prototype is one hardcoded experience):

- Every experience has a **stable slug** (`/e/natal`, `/e/namorados`, …) and
  the printed QR encodes the slug URL, never the asset.
- `v2.html` reads `?tema=` (or the slug path) and fetches a small JSON
  manifest for that experience: `{ type: "image" | "video" | "glb",
  src, widthMm, heightMm, aboveMm, loop, freezeFinal }`.
- Changing the animation = uploading a new asset + updating the manifest.
  The QR stays printed and valid.
- Assets are versioned files in the repo (or object storage later); the
  manifest is the only indirection. The video path reuses the packed
  RGB+alpha MP4 format from the MindAR v6 build (true alpha, no luma-key).

## 6. Admin panel design (to build)

- **Experiences:** list, create (name, slug, theme), upload image / video /
  GLB, preview on the anchor, activate / deactivate, replace animation
  without changing the QR, delete.
- **QR per experience:** generate + download the QR PNG for the slug URL.
- **Clients / projects:** a restaurant/bar/brand owns one or more
  experiences; per-client anchor branding (the anchor PNG is generated from
  a template with the client's monogram/colours, then compiled to NFT marker
  files by the marker creator).
- **Themes:** Christmas, New Year, Valentine's Day, World Cup, birthday,
  wedding, events — same anchor, different inner scene (the concept the
  user set on 2026-12-05).
- **Analytics (later):** scans, anchor-found events, view time, per
  experience and per client. (Needs a tiny backend or a privacy-friendly
  analytics endpoint; the static page alone cannot count reliably.)
- **Stack sketch:** static hosting (GitHub Pages now, CDN later) + the
  manifest as JSON; admin as a small web app with auth, writing the manifest
  and uploading assets; no server needed for the AR experience itself.

## 7. What was proved (headless) and what was NOT

Proved — `proof.mjs` (Node, real WASM, synthetic frames with the real anchor
art), 7/7 checks, plus a headless-Chromium smoke test (page loads, zero JS
errors, gate reaches "Ready — tap Open camera"):

- KPM detects the real premium anchor 10/10 at 320×240 (error 0.11), and
  correctly rejects a blank frame.
- The plane is exactly 48.0 mm above the anchor centre, on the image-up
  side, and follows the anchor when it moves (4.7 mm for a 20 px shift).
- Raw KPM pose repeatability on a static noisy anchor: 0.48 mm stddev.
- The pose smoother does not drift the mean (0.03 mm) but worsens static
  jitter (0.91 mm) — hence off by default.
- AR2 track: 0/15 locks over 30 frames (Dalme anchor and pinball alike).

NOT proved — needs a real iPhone:

- Whether the raw KPM pose is visibly steadier than MindAR Tests 1–3 in a
  hand, in low light, with the anchor printed at 3 cm on a cup.
- KPM detect speed on iPhone Safari (29 ms/call was measured on this VM's
  CPU, not a phone).
- Camera permission / `getUserMedia` behaviour in Safari and in the
  Instagram in-app browser (test in Safari first).
- Whether 320×240 is enough resolution in dim light, or 640×480 is needed
  (slower, steadier features).

## 8. How to test (user)

1. Print the current premium anchor at **3 cm** wide, matte paper, flat on
   the cup at the mouth (same anchor as the MindAR version). For a dark
   restaurant, print the **white** anchor instead (§12) and use the white URL.
2. On the iPhone, open Safari (not the Instagram browser) and go to
   `https://dvd157.github.io/dalme-vision/platform-v2/v2.html`
   (black anchor) or `.../platform-v2/v2-white.html` (white anchor).
   Close the tab and reopen the link first — Safari caches the old version.
3. Tap **Open camera**, point at the anchor from ~25–30 cm, phone still.
4. Watch: does the Christmas image appear above the anchor, follow it, and
   shake materially less than the MindAR version?
5. A/B: add `?smooth=1` to the URL and compare with the default (raw);
   `?fast=1` uses the smaller 320×240 tracking frame.
6. Report: appears? follows? shakes? (a lot / a little / not at all?)
   And the debug line's `found=` rate (e.g. `found=120/300`).

## 11. v2.1 — the portrait fix (2026-12-10)

### What the real iPhone test showed (v2.0, 2026-12-10 00:57)

- Detection rate only **~9%** (`found 19/738` → `138/1490` in the debug line).
- The Santa image flickered: visible for a moment, gone for seconds.
- When visible it was tilted back like a flat sheet, too far above the
  anchor, sometimes out of the top of the frame.
- Conditions: anchor on another phone's screen, low light, both phones
  hand-held, in-app browser. Hard, but real — the fix must be robust to it.

### Root cause 1 — aspect squash (the killer, proven headless)

v2.0 did `procCtx.drawImage(video, 0, 0, 320, 240)`. The iPhone delivers a
**portrait** video frame (~720×1280, 9:16); squashing it into 320×240
landscape stretches the anchor ~2.4× horizontally. KPM matches a square
template against a stretched anchor, so it almost never matches — and when it
does, the homography/pose is wrong (hence the tilt).

Headless reproduction (real WASM, synthetic portrait frames with the real
anchor art, low light + noise, `/tmp/v2-proof/exp21.mjs`):

| Pipeline | Detection | Mean KPM error |
|---|---|---|
| A. squash 320×240 (v2.0) | **0/10** | — |
| B. rotate 90° CW + cover-crop 320×240 | 10/10 | 0.239 |
| C. rotate 90° CCW + cover-crop 320×240 | 10/10 | 0.239 |
| D. portrait-native 240×320 (original para) | 10/10 | **5.289** (pose garbage — wrong calibration) |
| E. rotate CW + cover 480×360 | 10/10 | **0.078** |
| F. rotate CW + cover 384×288 | 10/10 | 0.163 |

### Root cause 2 — render projection mismatch

v2.0 rendered with the landscape calibration FOV (43.18° vertical) and the
portrait screen aspect, while the displayed video is a portrait frame
(vertical FOV ≈ 70° for the full frame) cover-cropped. That magnifies and
exaggerates the plane's size and height — the "too big / too far above" look.

### What v2.1 changes (all in `v2.html` / `v2-white.html` only)

1. **Rotate, never squash.** Portrait video is rotated 90° CW into a true
   4:3 landscape tracking frame (aspect-preserving centre crop). The pose is
   rotated back with Rz(+90°) before rendering — verified headless: the plane
   lands at (363,250) px in the portrait frame vs (360,260) expected,
   upright, 334×586 px vs ~320×560 expected (`/tmp/v2-proof/proof21.mjs`,
   15/15 checks). The CCW variant also works; CW was marginally closer.
2. **Tracking at 480×360** (default; `?fast=1` → 320×240). Error 0.078 vs
   0.239 at 320×240 in low light; headless detect ~103 ms/call (16–17 ms in
   the browser smoke test with a fake camera).
3. **Render camera derived from the real video frame.** Vertical FOV is
   computed from the `camera_para.dat` intrinsics, the tracking band and the
   video size: portrait 720×1280 → 70.0°, landscape 1280×720 → 43.2°,
   640×480 → 43.18°. The WebGL canvas is cover-fit over the screen with the
   video aspect, exactly like the background canvas, so the plane aligns
   with the video pixels.
4. **Hold-last-pose 2 s** (was 1 s): when detection drops briefly, the image
   stays frozen at the last anchor pose instead of vanishing. This is
   hysteresis on the last *anchor* pose, not a world lock or screen overlay.
5. **Smoothing stays OFF by default** — re-evaluated, not assumed: under
   1-in-3 dropout on a drifting anchor, smoothed-hold RMS plane error was
   **17.4 px vs 13.8 px raw-hold** (OneEuro lags real movement). `?smooth=1`
   still available for A/B.
6. **Smoke-test bug fixed:** the first v2.1 build called `resize()` before
   the `let video` declaration (temporal dead zone) and the page never left
   "Loading…". Caught by the headless-Chromium smoke test; state
   declarations moved above the first `resize()` call.

### v2.1 headless proof (2026-12-10)

- `proof21.mjs` (real WASM, synthetic portrait low-light frames): **15/15
  checks** — blank rejected, black and white anchors both 10/10 at 480×360
  (mean err 0.084 black / 0.106 white), plane centre within 10 px of
  expected, upright, correct size.
- Headless-Chromium smoke test (real browser, fake camera, local three.js
  stand-in because the sandbox proxy blocks the CDN in Chrome): both pages
  reach "Ready — tap Open camera", camera opens, loop runs at 16–17 ms
  detect, **zero JS errors**. Fake camera has no anchor, so `found=0/300`
  there is expected — detection itself is proven by the Node/WASM proof.
- **NOT yet proven on a real iPhone** — that is the next test (§8).

## 12. White anchor (for dark restaurants, 2026-12-10)

Approved by the user 2026-12-10 01:00. Black matte absorbs light and gold
on black has little contrast in a dark restaurant; white matte reflects
ambient light and black on white is high contrast for the tracker.

- **Art:** `~/workspace/dalme-vision-real/ancora-dalme-vision-white.png`
  (1024×1024) — same premium layout re-rendered from the same generator
  (`make_anchor_white.py`, same seed), palette swapped, not a naive invert
  (that would turn the gold blue). White background, title / 'D' monogram /
  glass / bands / texts in solid black, champagne gold only as thin accents
  (inner medallion ring, thin rules). Same tracking elements kept.
- **Marker files:** `ancora-dalme-vision-white.{iset,fset,fset3}.b64` in
  `platform-v2/` (NFT creator, DPI 867). Features in `.fset3`: **4,748 vs
  4,660 black (+1.9%)**.
- **Headless proof:** white detects 10/10 in normal and in low light
  (~30% brightness), mean KPM error ~25% lower than black in normal light
  and ~22% lower in low light — a small consistent edge, **not** a
  breakthrough on detection rate (both 10/10 synthetic). The real difference,
  if any, is the white card staying visible against a dark table where a
  black card can vanish — needs the real phone test.
- **Page:** `v2-white.html` — identical v2.1 code, only the marker file
  differs. Print the white PNG at **3 cm**, same as the black one.
- **Caveats:** the thin gold ring/rules are faint at small size under warm
  dim light (decoration only — tracking does not depend on them); the white
  card's edge can be hard to see on a white tablecloth (the black frame
  helps).

## 9. What is missing to become a B2B product

- Real-iPhone confirmation of the tracker (this test).
- Christmas video (v6 art) ported onto the new core, then the Valentine
  theme; video alpha packing already exists from the MindAR build.
- The manifest + admin panel (§5–6), client/anchor generation, QR
  generation per experience.
- Analytics, custom domain (user currently prefers the GitHub QR), terms /
  pricing, and the LGPL attribution notice for the tracker library.
- A decision on AR2: re-test on each new `@webarkit/webarkitlib-wasm`
  release; if it locks, it gives per-frame continuity cheaper than
  KPM-every-frame. If it stays broken, the fallback is the C++ ARnft build
  (needs a binary-file push route or a Service Worker serving the marker
  files from base64).

## 10. Licence notes

- Tracker: `@webarkit/webarkitlib-wasm` 0.8.1, **LGPL-3.0-or-later**. Dalme
  Vision loads it unmodified, dynamically, at runtime; it stays
  replaceable. Include the licence + attribution in the product's legal
  notice. Dalme's own page code, art and anchor are proprietary.
- Three.js: MIT. Marker files were generated from Dalme's own anchor art
  with `nft-marker-creator` (50 s, 867 DPI).
- Nothing in this prototype uses the 8th Wall engine binary (licence §1.2
  blocker — see §2) or any rented platform.
