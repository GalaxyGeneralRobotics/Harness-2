# Harness² supplementary project page

Open `index.html` in a browser (double-click works; no server needed). The page is self-contained:
fonts, figures and videos are under `assets/` and it makes no network requests.

- `assets/js/data.js` — all numbers, video lists and captions (edit here).
- `assets/js/site.js` — galleries, players, charts, animations (vanilla JS).
- `assets/css/site.css` — styles (scroll-story hero, alternating dark / light sections; Inter, Inter Tight, Source Serif 4 for equations, JetBrains Mono; OFL fonts bundled).
- The hero is a pinned scroll story: each `.layer` / `.beat` in `index.html` is shown for the scroll progress range in its `data-a` / `data-b` attributes. The headline cards (`#hl`) and the right-hand rail jump to a beat; the beat visuals (success bars, `insert_key` build curve, real-robot time race) are driven by scroll progress in `site.js`.
- `tools/encode.sh` — re-encodes the videos in `../video` into `assets/video` (real trials at 4x, 1280x320).
  Already-encoded files are skipped; delete a file to re-encode it.

Real-robot videos are shown at 4x speed and simulation videos at 1x (insert_key / insert_tubes at 0.5x),
as marked on each player.

Real-robot trials (Harness², 30) are also available at real speed in `assets/video/real_1x/`
(re-encoded 2026-11-28 from `real_videos_30_20261121.zip`, 3cams.mp4 → 1280x320, every 30 fps frame kept,
x264 crf 30); the real-robot player has a "Playback: 4× / 1× real time" switch (data.js `src1x`).
