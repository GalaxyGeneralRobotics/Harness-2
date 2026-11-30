/* Harness² supplementary page — vanilla JS, no dependencies, works from file://. */
(function () {
  "use strict";
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const el = (tag, attrs, html) => {
    const e = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      if (k === "class") e.className = attrs[k];
      else if (k === "style") e.style.cssText = attrs[k];
      else e.setAttribute(k, attrs[k]);
    }
    if (html != null) e.innerHTML = html;
    return e;
  };
  const fmtT = (s) => {
    if (!isFinite(s)) s = 0;
    const m = Math.floor(s / 60), r = Math.floor(s % 60);
    return m + ":" + String(r).padStart(2, "0");
  };
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const clamp01 = (x) => Math.min(1, Math.max(0, x));

  /* ------------------------------------------- hero: pinned scroll story */
  const hero = $("#hero");
  const heroBg = $("#hero-bg");
  const hTitle = $("#h-title"), cue = $("#cue"), realchip = $("#realchip");
  const beats = $$(".beat"), rail = $$("#rail a"), layers = $$(".layer[data-a]");
  const srBars = $$("#sr .srb-t i"), ebRows = [];
  const raceRows = $$("#race .rc").map((r) => ({ el: r, o: +r.dataset.o, d: +r.dataset.d, io: $("i.o", r), id: $("i.d", r) }));
  const raceClock = $("#race-clock"), RACE_MAX = 3225;
  let autoPath = null, autoLen = 0, autoDots = [], autoLabs = [], autoX = [], autoH = [], autoMark = null;
  const autoClock = $("#auto-clock");

  /* two-level diagram: what builds what (click a block; otherwise the story steps through the outer loop) */
  const BD = {
    decompose: [["router", "cards"], "<b>Decompose</b> splits the task into stages, each with a success predicate, a failure predicate and a step budget: the stages the router serves."],
    allocate: [["vla", "loc"], "<b>Allocate</b> runs the takeover probe: a stage learnable from images gets a <b>VLA skill</b>; a stage the student cannot align within tolerance gets a <b>visual localizer</b>."],
    rollout: [["astra", "router", "vla", "loc", "scripts", "cards"], "<b>Roll out</b> runs the whole inner harness on training layouts in simulation; the transcripts record every tool call, reading and VLM decision."],
    localize: [["router"], "<b>Localize</b> finds the first stage whose success is below the gate; only that stage is revised next."],
    revise: [["vla", "loc", "scripts", "cards"], "<b>Revise</b> changes the failing stage in code (<b>scripts</b>, <b>skill cards</b>) or in weights (<b>VLA skills</b>, <b>localizers</b>)."],
    library: [["decompose", "revise"], "The <b>experience library</b> holds recipes, failure–fix pairs and checkpoints keyed by stage type; it is empty at the start of a build from scratch."],
    tools: [["vla", "loc"], "<b>Build tools</b> (simulator replica, RL and distillation trainers, GPU scheduler) produce the skills in weights."],
    astra: [["rollout"], "<b>Astra</b> is never trained. The outer agent only rolls it out with the skills and reads its transcripts."],
    router: [["decompose", "localize"], "The <b>router</b> serves the stages found by <b>Decompose</b>; <b>Localize</b> points at the stage that fails first."],
    vla: [["allocate", "tools", "revise"], "<b>VLA skills</b>: chosen by <b>Allocate</b>, trained with the <b>build tools</b> (privileged teacher → π0.5 student), retrained by <b>Revise</b> when states are missing."],
    loc: [["allocate", "tools", "revise"], "<b>Visual localizers</b>: chosen by <b>Allocate</b> when the student cannot reach the tolerance, trained on simulator labels with the <b>build tools</b>, added or replaced by <b>Revise</b>."],
    scripts: [["revise", "library"], "<b>Scripts</b>: rules the VLM applied identically in every episode, compiled by <b>Revise</b>; program bugs are fixed in code."],
    cards: [["revise", "decompose"], "<b>Skill cards</b>: function, precondition, cost and measured reliability. When the VLM misuses a working skill, <b>Revise</b> changes the card."],
  };
  const bdBlocks = $$("#bd .bd-x"), bdCap = $("#bd-cap"), BD_AUTO = ["decompose", "allocate", "rollout", "localize", "revise"];
  let bdManual = false, bdCur = null;
  const bdSelect = (id) => {
    if (id === bdCur) return; bdCur = id;
    const links = id ? BD[id][0] : [];
    bdBlocks.forEach((b) => {
      b.classList.toggle("sel", b.dataset.id === id);
      b.classList.toggle("lnk", links.includes(b.dataset.id));
    });
    $("#bd").classList.toggle("has-sel", !!id);
    if (bdCap) bdCap.innerHTML = id ? BD[id][1] : "";
  };
  bdBlocks.forEach((b) => b.addEventListener("click", () => { bdManual = true; bdSelect(b.dataset.id); }));

  if (hero) {
    const v = $("video", heroBg);
    const reveal = () => hero.classList.add("is-revealed");
    const ready = () => { hero.classList.add("is-ready"); setTimeout(reveal, 300); };
    if (v.readyState >= 3) ready(); else v.addEventListener("canplay", ready, { once: true });
    setTimeout(() => { hero.classList.add("is-ready"); reveal(); }, 2000); // fallback
    v.play && v.play().catch(() => {});
    // per-task bars (Tab. 2: ours vs. leaderboard best), behind the "Per task" toggle
    const host = $("#endbars-rows");
    if (host && window.H2) {
      const ours = H2.mainSeries.find((s) => s.ours), best = H2.mainSeries[1];
      host.appendChild(el("div", { class: "endbars-h" }, '<span><i style="background:var(--c-ours)"></i>Harness²</span><span><i style="background:rgba(238,241,245,.38)"></i>Leaderboard best per task</span>'));
      H2.tasks.forEach((t, i) => {
        const r = el("div", { class: "eb" + (t.key === "all" ? " eb--all" : "") },
          '<span class="eb-n">' + (t.key === "all" ? "Mean of 8" : t.label) + '</span><span class="eb-bars"><i class="o"></i><i class="b"></i></span><span class="eb-v">' + ours.v[i].toFixed(1) + "<small>" + best.v[i].toFixed(1) + "</small></span>");
        host.appendChild(r);
        ebRows.push({ o: $("i.o", r), b: $("i.b", r), vo: ours.v[i], vb: best.v[i], k: i });
      });
    }
    const seg = $("#sr .seg");
    if (seg && host) seg.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      $$("button", seg).forEach((x) => x.setAttribute("aria-pressed", x === b ? "true" : "false"));
      $("#sr .sr-mean").hidden = b.dataset.v !== "mean";
      host.hidden = b.dataset.v === "mean";
    });
    // insert_key build from scratch (supplementary table: wall clock, seed-1 success)
    const svg = $("#auto-svg");
    if (svg) {
      const V = [[2.1, 50.9], [2.8, 69.1], [3.6, 67.3], [4.5, 90.9], [7.3, 92.7], [7.7, 92.7], [8.0, 94.5], [8.4, 90.9], [9.5, 94.5]];
      const X = (h) => 56 + h * 56, Y = (s) => 250 - (s - 40) * 3.6;
      let g = "";
      [40, 60, 80, 100].forEach((s) => { g += '<line class="ax" x1="56" x2="' + X(10) + '" y1="' + Y(s) + '" y2="' + Y(s) + '"/><text x="48" y="' + (Y(s) + 4) + '" text-anchor="end">' + s + "%</text>"; });
      [0, 2, 6, 8, 10].forEach((h) => { g += '<text x="' + X(h) + '" y="272" text-anchor="middle">' + h + " h</text>"; });
      g += '<g class="mark" opacity="0"><line x1="' + X(4.5) + '" x2="' + X(4.5) + '" y1="' + Y(100) + '" y2="258"/><rect x="' + (X(4.5) - 26) + '" y="260" width="52" height="20" rx="10"/><text x="' + X(4.5) + '" y="274" text-anchor="middle">4.5 h</text></g>';
      const d = V.map((p, i) => (i ? "L" : "M") + X(p[0]) + " " + Y(p[1])).join(" ");
      g += '<path class="ln" d="' + d + '"/>';
      V.forEach((p) => { g += '<circle r="4.5" cx="' + X(p[0]) + '" cy="' + Y(p[1]) + '" opacity="0"/>'; });
      const lab = (i, cls, dx, dy, anchor, txt) => '<text class="' + cls + '" x="' + (X(V[i][0]) + dx) + '" y="' + (Y(V[i][1]) + dy) + '" text-anchor="' + anchor + '" data-at="' + i + '" opacity="0">' + txt + "</text>";
      g += lab(0, "lab", 0, 26, "middle", "50.9%") + lab(0, "vt", 0, 42, "middle", "first version");
      g += lab(3, "lab big", -10, -14, "end", "90.9%");
      g += lab(8, "lab", 0, -16, "end", "94.5%");
      svg.innerHTML = g;
      autoPath = $(".ln", svg); autoLen = autoPath.getTotalLength();
      autoPath.style.strokeDasharray = autoLen; autoPath.style.strokeDashoffset = autoLen;
      autoDots = $$("circle", svg); autoLabs = $$("[data-at]", svg); autoMark = $(".mark", svg);
      autoX = V.map((p) => X(p[0])); autoH = V.map((p) => p[0]);
    }
    // story navigation: rail labels jump to their beat
    const goTo = (p) => window.scrollTo({ top: hero.offsetTop + p * (hero.offsetHeight - innerHeight) + 2, behavior: reduce ? "auto" : "smooth" });
    rail.forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); const A = +a.dataset.a, B = Math.min(1, +a.dataset.b); goTo(A === 0 ? 0 : A + (B - A) * 0.5); }));
  }
  const heroProgress = () => { const r = hero.getBoundingClientRect(); return clamp01(-r.top / (r.height - innerHeight)); };
  const fade = (p, a, b, w) => Math.min(clamp01((p - a) / w), clamp01((b - p) / w));
  const loadVid = (vd) => { if (!vd.getAttribute("src") && vd.dataset.src) { vd.muted = true; vd.preload = "metadata"; vd.src = vd.dataset.src; } };
  const mmss = (s) => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
  function story() {
    if (!hero) return;
    const p = heroProgress();
    const tf = clamp01(1 - p / 0.045);
    hTitle.style.opacity = tf;
    hTitle.style.transform = "translateY(calc(-52% - " + ((1 - tf) * 50) + "px))";
    hTitle.style.visibility = tf <= 0 ? "hidden" : "";
    cue.style.opacity = clamp01(1 - p / 0.02);
    if (realchip) realchip.style.opacity = clamp01(1 - p / 0.04);
    const dim = clamp01((p - 0.025) / 0.04);
    hero.style.setProperty("--dim", (dim * 0.72).toFixed(3));
    heroBg.style.filter = dim > 0.01 ? "blur(" + (dim * 7).toFixed(1) + "px) saturate(" + (1 - dim * 0.4).toFixed(2) + ")" : "";
    beats.forEach((bt) => bt.classList.toggle("on", p >= +bt.dataset.a && p < +bt.dataset.b));
    rail.forEach((d) => d.classList.toggle("on", p >= +d.dataset.a && p < +d.dataset.b));
    layers.forEach((L) => {
      const a = +L.dataset.a, b = +L.dataset.b;
      const f = fade(p, a, b, 0.02);
      L.style.opacity = f.toFixed(3);
      L.style.visibility = f > 0 ? "visible" : "hidden";
      L.classList.toggle("on", f > 0.5);
      L.style.transform = "translateY(" + ((1 - f) * (p < (a + b) / 2 ? 28 : -28)).toFixed(1) + "px)";
      const vids = $$("video", L);
      if (p > a - 0.08 && p < b) vids.forEach(loadVid);   // fetch a little before the layer appears
      vids.forEach((vd) => {
        if (f > 0.05) { loadVid(vd); if (vd.paused) vd.play().catch(() => {}); }
        else if (!vd.paused) vd.pause();
      });
      const loc = clamp01((p - a) / (b - a));
      const k = L.dataset.k;
      if (k === "build") {
        if (f <= 0) bdManual = false;
        if (!bdManual) bdSelect(loc < 0.08 ? null : BD_AUTO[Math.min(4, Math.floor((loc - 0.08) / 0.17))]);
      } else if (k === "sr") {
        const g = clamp01((loc - 0.05) / 0.35);
        srBars.forEach((i) => { i.style.width = (+i.dataset.v * g) + "%"; });
        ebRows.forEach((r) => {
          const h = clamp01((loc - 0.05 - r.k * 0.02) / 0.3);
          r.o.style.width = (r.vo * h) + "%"; r.b.style.width = (r.vb * h) + "%";
        });
      } else if (k === "auto" && autoPath) {
        const g = clamp01((loc - 0.06) / 0.6);
        autoPath.style.strokeDashoffset = (autoLen * (1 - g)).toFixed(1);
        const xr = autoX[0] + g * (autoX[autoX.length - 1] - autoX[0]);
        const reached = (i) => g > 0.005 && autoX[i] <= xr + 0.5;
        autoDots.forEach((c, i) => c.setAttribute("opacity", reached(i) ? 1 : 0));
        autoLabs.forEach((t) => t.setAttribute("opacity", reached(+t.dataset.at) ? 1 : 0));
        autoMark.setAttribute("opacity", reached(3) ? 1 : 0);
        if (autoClock) autoClock.textContent = (g > 0.005 ? autoH[0] + g * (autoH[autoH.length - 1] - autoH[0]) : 0).toFixed(1) + " h";
      } else if (k === "speed") {
        const T = clamp01((loc - 0.05) / 0.62) * RACE_MAX;
        raceRows.forEach((r) => {
          r.io.style.width = (Math.min(T, r.o) / RACE_MAX * 100) + "%";
          r.id.style.width = (Math.min(T, r.d) / RACE_MAX * 100) + "%";
          r.io.classList.toggle("done", T >= r.o); r.id.classList.toggle("done", T >= r.d); r.el.classList.toggle("fin", T >= r.d);
        });
        if (raceClock) raceClock.textContent = mmss(T);
      }
    });
    // pause the background clip once the story has scrolled away
    const bv = $("video", heroBg);
    if (p > 0.995) { if (!bv.paused) bv.pause(); }
    else if (bv.paused && hero.classList.contains("is-ready")) bv.play().catch(() => {});
  }

  /* --------------------------------------------- floating nav + outline */
  const nav = $("#nav"), outline = $("#outline");
  const navLinks = $$(".nav-links a");
  const navTargets = navLinks.map((a) => document.getElementById(a.getAttribute("href").slice(1)));
  const themed = $$("[data-nav]");
  function chrome() {
    const y = window.scrollY;
    const heroEnd = hero ? hero.offsetTop + hero.offsetHeight - innerHeight : 0;
    nav.classList.toggle("hide", y > innerHeight * 0.12 && y < heroEnd - innerHeight * 0.05);
    let light = false;
    themed.forEach((s) => { const r = s.getBoundingClientRect(); if (r.top < 60 && r.bottom > 60) light = s.dataset.nav === "light"; });
    nav.classList.toggle("light", light);
    let cur = -1;
    navTargets.forEach((t, i) => { if (t && t.getBoundingClientRect().top < innerHeight * 0.35) cur = i; });
    navLinks.forEach((a, i) => a.classList.toggle("on", i === cur));
    if (outline) {
      outline.classList.toggle("is-shown", y > heroEnd + innerHeight * 0.3);
      let dark = true;
      themed.forEach((s) => { const r = s.getBoundingClientRect(); if (r.top < innerHeight / 2 && r.bottom > innerHeight / 2) dark = s.dataset.nav !== "light"; });
      outline.classList.toggle("dark", dark);
      outline.classList.toggle("light", !dark);
    }
  }
  let ticking = false;
  const onScroll = () => { if (ticking) return; ticking = true; requestAnimationFrame(() => { ticking = false; story(); chrome(); }); };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  story(); chrome();

  /* ------------------------------- links into closed <details> open them */
  const openFor = (id) => {
    const t = id && document.getElementById(id);
    if (!t) return;
    if (t.tagName === "DETAILS") t.open = true;
    let d = t.parentElement && t.parentElement.closest("details");
    while (d) { d.open = true; d = d.parentElement && d.parentElement.closest("details"); }
  };
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest('a[href^="#"]');
    if (a) openFor(a.getAttribute("href").slice(1));
  });
  if (location.hash) { openFor(location.hash.slice(1)); setTimeout(() => { const t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }, 50); }
  window.addEventListener("hashchange", () => openFor(location.hash.slice(1)));

  /* ----------------------------------------------- film: play + chapters */
  const film = $("#film-video"), chEl = $("#chapters"), filmPlay = $("#film-play");
  if (film && chEl) {
    const CH = JSON.parse(chEl.getAttribute("data-ch"));
    CH.forEach(([t, n], i) => {
      const b = el("button", { type: "button", class: i === 0 ? "on" : "" }, `<span class="t">${fmtT(t)}</span><span class="n">${n}</span>`);
      b.addEventListener("click", () => { film.currentTime = t + 0.05; film.play().catch(() => {}); });
      chEl.appendChild(b);
    });
    film.addEventListener("timeupdate", () => {
      let k = 0;
      CH.forEach(([t], i) => { if (film.currentTime >= t) k = i; });
      $$("button", chEl).forEach((b, i) => b.classList.toggle("on", i === k));
    });
    filmPlay.addEventListener("click", () => { if (film.paused) film.play().catch(() => {}); else film.pause(); });
    film.addEventListener("play", () => filmPlay.classList.add("playing"));
    film.addEventListener("pause", () => filmPlay.classList.remove("playing"));
    new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) film.pause(); }), { threshold: 0.1 }).observe(film);
  }

  /* ---------------------------------------------------- reveal on scroll */
  const revealIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("is-in");
        e.target.dispatchEvent(new CustomEvent("inview"));
        revealIO.unobserve(e.target);
      }
    });
  }, { threshold: 0.18, rootMargin: "0px 0px -6% 0px" });
  const watch = (node) => { if (reduce) { node.classList.add("is-in"); setTimeout(() => node.dispatchEvent(new CustomEvent("inview")), 0); } else revealIO.observe(node); };

  /* --------------------------------------------------------- count-up */
  $$("[data-count]").forEach((n) => {
    const target = parseFloat(n.getAttribute("data-count"));
    const dec = (n.getAttribute("data-count").split(".")[1] || "").length;
    const suffix = n.getAttribute("data-suffix") || "";
    n.textContent = (0).toFixed(dec) + suffix;
    const host = n.closest(".reveal") || n;
    host.addEventListener("inview", () => {
      const t0 = performance.now(), dur = 1300;
      const step = (t) => {
        const p = Math.min(1, (t - t0) / dur), k = 1 - Math.pow(1 - p, 3);
        n.textContent = (target * k).toFixed(dec) + suffix;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, { once: true });
  });

  /* ------------------------------------------------------ outline/TOC */
  const links = $$(".outline a");
  const targets = links.map((a) => document.getElementById(a.getAttribute("href").slice(1))).filter(Boolean);
  const setActive = () => {
    const y = window.scrollY + window.innerHeight * 0.28;
    let cur = null;
    targets.forEach((t) => { if (t.getBoundingClientRect().top + window.scrollY <= y) cur = t; });
    links.forEach((a) => a.classList.toggle("is-active", cur && a.getAttribute("href") === "#" + cur.id));
  };
  window.addEventListener("scroll", setActive, { passive: true });
  setActive();

  /* --------------------------------------------------------- lightbox */
  const lb = el("div", { class: "lightbox", role: "dialog", "aria-label": "Enlarged figure" });
  const lbImg = el("img", { alt: "" });
  lb.appendChild(lbImg);
  document.body.appendChild(lb);
  lb.addEventListener("click", () => lb.classList.remove("is-open"));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") lb.classList.remove("is-open"); });
  $$(".figure-frame").forEach((f) => f.addEventListener("click", () => {
    const img = $("img", f);
    lbImg.src = img.getAttribute("data-full") || img.src;
    lbImg.alt = img.alt;
    lb.classList.add("is-open");
  }));

  /* ---------------------------------------------------------- tooltip */
  const tip = el("div", { class: "tooltip" });
  document.body.appendChild(tip);
  const showTip = (x, y, html) => { tip.innerHTML = html; tip.style.left = x + "px"; tip.style.top = y + "px"; tip.classList.add("is-on"); };
  const hideTip = () => tip.classList.remove("is-on");

  /* ----------------------------------------------------------- player */
  const ICON = {
    play: '<svg viewBox="0 0 16 16" fill="currentColor"><path d="M4 2.5v11l9-5.5z"/></svg>',
    pause: '<svg viewBox="0 0 16 16" fill="currentColor"><rect x="3.5" y="2.5" width="3" height="11" rx="0.6"/><rect x="9.5" y="2.5" width="3" height="11" rx="0.6"/></svg>',
    full: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4"/></svg>',
  };
  const visibleIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      const p = e.target.__player;
      if (!p) return;
      p.visible = e.isIntersecting;
      if (e.isIntersecting && !p.userPaused) p.video.play().catch(() => {});
      else if (!e.isIntersecting) p.video.pause();
    });
  }, { threshold: 0.25 });

  function Player(host) {
    const box = el("div", { class: "player" });
    const video = el("video", { muted: "", playsinline: "", loop: "", preload: "metadata" });
    video.muted = true;
    const top = el("div", { class: "player__top" });
    const titleWrap = el("div");
    const title = el("div", { class: "player__title" });
    const note = el("div", { class: "player__note" });
    titleWrap.append(title, note);
    const badges = el("div", { class: "player__badges" });
    top.append(titleWrap, badges);
    const bar = el("div", { class: "player__bar" });
    const btn = el("button", { class: "player__btn", type: "button", "aria-label": "Play or pause" }, ICON.pause);
    const track = el("div", { class: "player__track", role: "slider", "aria-label": "Seek", tabindex: "0" });
    const fill = el("div", { class: "player__fill" });
    const marks = el("div", { class: "player__marks" });
    track.append(fill, marks);
    const time = el("div", { class: "player__time" }, "0:00 / 0:00");
    const fs = el("button", { class: "player__btn", type: "button", "aria-label": "Full screen" }, ICON.full);
    bar.append(btn, track, time, fs);
    box.append(top, video, bar);
    host.appendChild(box);

    const api = { video, box, userPaused: false, visible: false, onTime: null };
    box.__player = api;
    visibleIO.observe(box);

    const sync = () => {
      const d = video.duration || 0;
      fill.style.width = d ? (100 * video.currentTime / d) + "%" : "0";
      time.textContent = fmtT(video.currentTime) + " / " + fmtT(d);
      if (api.onTime) api.onTime(video.currentTime, d);
    };
    video.addEventListener("timeupdate", sync);
    video.addEventListener("loadedmetadata", () => { sync(); if (api.onMeta) api.onMeta(video.duration); });
    video.addEventListener("play", () => { btn.innerHTML = ICON.pause; });
    video.addEventListener("pause", () => { btn.innerHTML = ICON.play; });
    btn.addEventListener("click", () => {
      if (video.paused) { api.userPaused = false; video.play().catch(() => {}); }
      else { api.userPaused = true; video.pause(); }
    });
    video.addEventListener("click", () => btn.click());
    const seek = (clientX) => {
      const r = track.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
      if (video.duration) video.currentTime = p * video.duration;
      sync();
    };
    let dragging = false;
    track.addEventListener("pointerdown", (e) => { dragging = true; track.setPointerCapture(e.pointerId); seek(e.clientX); });
    track.addEventListener("pointermove", (e) => { if (dragging) seek(e.clientX); });
    track.addEventListener("pointerup", () => { dragging = false; });
    track.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") video.currentTime = Math.min(video.duration, video.currentTime + 2);
      if (e.key === "ArrowLeft") video.currentTime = Math.max(0, video.currentTime - 2);
    });
    fs.addEventListener("click", () => {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (box.requestFullscreen) box.requestFullscreen();
      else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
    });

    api.load = (o) => {
      title.textContent = o.title || "";
      note.textContent = o.note || "";
      badges.innerHTML = "";
      (o.badges || []).forEach((b) => badges.appendChild(el("span", { class: "badge " + (b.cls || "") }, b.text)));
      marks.innerHTML = "";
      video.poster = o.poster || "";
      video.src = o.src;
      video.load();
      if (api.visible && !api.userPaused) video.play().catch(() => {});
    };
    api.setMarks = (list, duration) => {
      marks.innerHTML = "";
      list.forEach((m) => {
        const d = el("div", { class: "player__mark " + (m.cls || ""), style: `left:${(100 * m.t / duration).toFixed(2)}%` });
        marks.appendChild(d);
      });
    };
    return api;
  }

  /* -------------------------------------------------- generic gallery */
  function pillButton(label, pressed, extra) {
    const b = el("button", { class: "pill" + (extra ? " " + extra : ""), type: "button", "aria-pressed": pressed ? "true" : "false" }, label);
    return b;
  }
  function press(group, btn) { $$("button", group).forEach((b) => b.setAttribute("aria-pressed", b === btn ? "true" : "false")); }

  /* ------------------------------------------- simulation gallery (#sim) */
  const simHost = $("#sim-gallery");
  if (simHost) {
    const pillsWrap = el("div", { class: "pills" });
    simHost.appendChild(el("div", { class: "pill-group" })).append(el("div", { class: "pill-group__label" }, "Task"), pillsWrap);
    const playerHost = el("div");
    simHost.appendChild(playerHost);
    const player = Player(playerHost);
    const thumbs = el("div", { class: "thumbs" });
    const desc = el("div", { class: "gallery__desc" });
    simHost.append(thumbs, desc);

    const showClip = (task, clip, btn) => {
      press(thumbs, btn);
      player.load({
        src: clip.src, poster: clip.poster,
        title: `${task.name} · ${clip.label}`,
        note: clip.note,
        badges: [{ text: task.speed, cls: "badge--speed" }, { text: "native success", cls: "badge--ok" }],
      });
    };
    const showTask = (task) => {
      thumbs.innerHTML = "";
      task.clips.forEach((c, i) => {
        const b = el("button", { class: "thumb", type: "button", "aria-pressed": i === 0 ? "true" : "false", title: c.note },
          `<img loading="lazy" src="${c.poster}" alt=""><span>${c.label}</span>`);
        b.addEventListener("click", () => showClip(task, c, b));
        thumbs.appendChild(b);
      });
      desc.innerHTML = `<b>${task.task}</b> — “${task.instruction}” &nbsp;·&nbsp; Tab. 2: <b>${task.result}</b><br>${task.desc}`;
      showClip(task, task.clips[0], thumbs.firstChild);
    };
    H2.simTasks.forEach((t, i) => {
      const b = pillButton(`${t.name} <span class="count">${t.clips.length}</span>`, i === 0);
      b.addEventListener("click", () => { press(pillsWrap, b); showTask(t); });
      pillsWrap.appendChild(b);
    });
    showTask(H2.simTasks[0]);
  }

  /* ------------------------------------------------ real-robot gallery */
  const realHost = $("#real-gallery");
  if (realHost) {
    const METHODS = {
      ours: { label: "Harness² (ours) · 0 real demos", speed: "4× speed", tasks: H2.realTasks, ours: true },
      pi05: { label: "π0.5 · 100 teleoperated demos", speed: "8× speed", tasks: H2.pi05Tasks, ours: false },
    };
    let method = "ours", taskIdx = 0, speed = "4x", cur = null;
    const mWrap = el("div", { class: "pills" });
    const tWrap = el("div", { class: "pills" });
    const sWrap = el("div", { class: "pills" });
    const g1 = el("div", { class: "pill-group" }); g1.append(el("div", { class: "pill-group__label" }, "Method · real ARX X5 pair"), mWrap);
    const g2 = el("div", { class: "pill-group" }); g2.append(el("div", { class: "pill-group__label" }, "Task"), tWrap);
    const g3 = el("div", { class: "pill-group" }); g3.append(el("div", { class: "pill-group__label" }, "Playback"), sWrap);
    realHost.append(g1, g2, g3);
    const playerHost = el("div");
    realHost.appendChild(playerHost);
    const player = Player(playerHost);
    const thumbs = el("div", { class: "thumbs" });
    const desc = el("div", { class: "gallery__desc" });
    realHost.append(thumbs, desc);
    const showTrial = (task, tr, btn) => {
      const M = METHODS[method];
      const rt = M.ours && speed === "1x" && tr.src1x;
      cur = { task, tr, btn };
      press(thumbs, btn);
      player.load({
        src: rt ? tr.src1x : tr.src, poster: tr.poster,
        title: `${M.ours ? "Harness²" : "π0.5 (teleop)"} · ${task.name} · ${tr.ok == null ? "trial" : tr.ok ? "success" : "failure"} ${tr.n}`,
        note: `${tr.layout ? "layout " + tr.layout + " · " : ""}uncut trial · head | left wrist | right wrist`,
        badges: [{ text: rt ? "1× real time" : M.speed, cls: "badge--speed" }].concat(tr.ok == null ? [] : [{ text: tr.ok ? "success" : "failure", cls: tr.ok ? "badge--ok" : "badge--fail" }]),
      });
      const head = M.ours
        ? `<b>Harness², ${task.name}</b>: ${task.result} successes, ${task.time} per trial (Tab. 7); VLA skills and keypoint localizers trained only in simulation. ${task.rule}`
        : `<b>π0.5 post-trained on 100 teleoperated demonstrations, ${task.name}</b>: ${task.result} successes (supplementary real-robot table). All 10 trials on the same setup, in recording order.`;
      desc.innerHTML = head + (tr.note ? `<br><b>This trial:</b> ${tr.note}` : "");
    };
    const showTask = () => {
      g3.hidden = !METHODS[method].ours;
      const task = METHODS[method].tasks[taskIdx];
      thumbs.innerHTML = "";
      task.trials.forEach((tr, i) => {
        const b = el("button", { class: "thumb", type: "button", "aria-pressed": i === 0 ? "true" : "false" },
          `<img loading="lazy" src="${tr.poster}" alt=""><span>${tr.ok == null ? "" : `<i class="dot ${tr.ok ? "dot--ok" : "dot--fail"}"></i>`}${tr.ok == null ? "trial" : tr.ok ? "success" : "failure"} ${tr.n}</span>`);
        b.addEventListener("click", () => showTrial(task, tr, b));
        thumbs.appendChild(b);
      });
      showTrial(task, task.trials[0], thumbs.firstChild);
    };
    Object.keys(METHODS).forEach((k, i) => {
      const b = pillButton(METHODS[k].label, i === 0);
      b.addEventListener("click", () => { press(mWrap, b); method = k; showTask(); });
      mWrap.appendChild(b);
    });
    H2.realTasks.forEach((t, i) => {
      const b = pillButton(t.name, i === 0);
      b.addEventListener("click", () => { press(tWrap, b); taskIdx = i; showTask(); });
      tWrap.appendChild(b);
    });
    [["4x", "4× · all three cameras"], ["1x", "1× real time · all three cameras"]].forEach(([k, lab], i) => {
      const b = pillButton(lab, i === 0);
      b.addEventListener("click", () => {
        press(sWrap, b); speed = k;
        if (cur) showTrial(cur.task, cur.tr, cur.btn);
      });
      sWrap.appendChild(b);
    });
    showTask();
  }

  /* ------------------------------------------ KPNet tool player + readout */
  const toolHost = $("#tool-gallery");
  if (toolHost) {
    const pillsWrap = el("div", { class: "pills" });
    toolHost.appendChild(el("div", { class: "pill-group" })).append(el("div", { class: "pill-group__label" }, "Episode · plug_in_charger · real speed (25 fps = 25 Hz control)"), pillsWrap);
    const playerHost = el("div");
    toolHost.appendChild(playerHost);
    const player = Player(playerHost);
    const stagebar = el("div", { class: "stagebar" });
    const readout = el("div", { class: "readout" });
    const cells = {};
    [["stage", "Stage / last call"], ["dx", "dx (mm)"], ["dy", "dy (mm)"], ["dz", "dz (mm)"], ["dyaw", "dyaw (°)"]].forEach(([k, lab]) => {
      const c = el("div", null, `<div class="readout__k">${lab}</div><div class="readout__v">—</div>`);
      readout.appendChild(c);
      cells[k] = $(".readout__v", c);
    });
    const legend = el("div", { class: "gallery__desc" }, "Cyan: plug keypoints · orange: strip keypoints · magenta: PnP plug pose · green +: target outlet · arrow: remaining offset. Yellow frame and bar marks: calls of <code>measure_plug_offset</code> (<span style=\"color:#3f8a63\">■</span> valid, <span style=\"color:#c4453a\">■</span> invalid).");
    toolHost.append(stagebar, readout, legend);

    const STAGE_COL = { grasp_charger: "var(--inner)", carry_to_handover: "#7a6fc0", handover_charger: "#9187cf", relocate_charger: "#a59bd8", astra: "var(--outer)" };
    let cur = null;
    const show = (clip, btn) => {
      press(pillsWrap, btn);
      const log = H2.toolLogs[clip.json];
      cur = { clip, log, last: -1 };
      const F = log.frames;
      const segs = log.stages.map((s) => ({ a: s[0], b: s[1], name: s[2].replace(/_/g, " "), col: STAGE_COL[s[2]] || "var(--inner)", who: "π0.5" }));
      const endS = segs[segs.length - 1].b;
      segs.push({ a: endS, b: F, name: "align · insert — Astra + KPNet", col: STAGE_COL.astra, who: "Astra" });
      stagebar.innerHTML = "";
      segs.forEach((s) => {
        const d = el("div", { style: `flex:${s.b - s.a};background:${s.col}`, title: `${s.name} (${s.who}), steps ${s.a}–${s.b}` }, (s.b - s.a) / F > 0.09 ? s.name : "");
        d.__seg = s;
        stagebar.appendChild(d);
      });
      const head = el("div", { class: "stagebar__head" });
      stagebar.appendChild(head);
      cur.head = head;
      Object.values(cells).forEach((c) => (c.textContent = "—"));
      player.load({
        src: clip.src, poster: clip.poster,
        title: `KPNet + PnP offset tool · ${clip.label}`,
        note: "π0.5 grasps, carries and hands over; Astra aligns and inserts with the offset tool",
        badges: [{ text: "1× real time", cls: "badge--speed" }],
      });
      player.onMeta = (dur) => player.setMarks(log.calls.map((c) => ({ t: c[0] / log.fps, cls: c[1] === "ok" ? "player__mark--ok" : "player__mark--fail" })), dur);
    };
    player.onTime = (t) => {
      if (!cur) return;
      const log = cur.log, step = Math.round(t * log.fps);
      cur.head.style.left = (100 * Math.min(step, log.frames) / log.frames) + "%";
      $$("div", stagebar).forEach((d) => { if (d.__seg) d.classList.toggle("is-on", step >= d.__seg.a && step < d.__seg.b); });
      let idx = -1;
      log.calls.forEach((c, i) => { if (c[0] <= step) idx = i; });
      if (idx === cur.last) return;
      cur.last = idx;
      if (idx < 0) {
        const seg = log.stages.find((s) => step >= s[0] && step < s[1]);
        cells.stage.textContent = seg ? seg[2] + " (π0.5)" : "—";
        ["dx", "dy", "dz", "dyaw"].forEach((k) => (cells[k].textContent = "—"));
        return;
      }
      const c = log.calls[idx];
      cells.stage.textContent = `call @ step ${c[0]}: ${c[1] === "ok" ? "valid" : "invalid (" + c[7] + " strip kps)"}`;
      const vals = { dx: c[2], dy: c[3], dz: c[4], dyaw: c[5] };
      Object.keys(vals).forEach((k) => {
        cells[k].textContent = vals[k] == null ? "—" : vals[k].toFixed(2);
        cells[k].classList.remove("flash"); void cells[k].offsetWidth; cells[k].classList.add("flash");
        setTimeout(() => cells[k].classList.remove("flash"), 500);
      });
    };
    H2.toolClips.forEach((c, i) => {
      const b = pillButton(c.label, i === 0, "pill--sm");
      b.addEventListener("click", () => show(c, b));
      pillsWrap.appendChild(b);
    });
    show(H2.toolClips[0], pillsWrap.firstChild);
  }

  const tbHost = $("#toolbox-gallery");
  if (tbHost) {
    const pillsWrap = el("div", { class: "pills" });
    tbHost.appendChild(el("div", { class: "pill-group" })).append(el("div", { class: "pill-group__label" }, "Episode · store_tools_in_toolbox · real speed"), pillsWrap);
    const playerHost = el("div");
    tbHost.appendChild(playerHost);
    const player = Player(playerHost);
    const show = (c, b) => {
      press(pillsWrap, b);
      player.load({ src: c.src, poster: c.poster, title: `SegNet + in-hand KPNet · ${c.label}`, note: "filled masks: tools · outlines: their empty slots · dots: in-hand keypoints (visibility > 0.5)", badges: [{ text: "1× real time", cls: "badge--speed" }] });
    };
    H2.toolboxClips.forEach((c, i) => {
      const b = pillButton(c.label, i === 0, "pill--sm");
      b.addEventListener("click", () => show(c, b));
      pillsWrap.appendChild(b);
    });
    show(H2.toolboxClips[0], pillsWrap.firstChild);
  }

  /* --------------------------------------------- grouped bar chart (Tab 2) */
  const chartHost = $("#main-chart");
  if (chartHost) {
    const series = H2.mainSeries.map((s) => Object.assign({ on: !s.off }, s));
    const legend = el("div", { class: "legend" });
    chartHost.appendChild(legend);
    const W = 1000, H = 330, L = 52, R = 8, T = 30, B = 48;
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    chartHost.appendChild(svg);
    const mk = (tag, attrs, text) => { const e = document.createElementNS(svgNS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (text != null) e.textContent = text; return e; };
    const y = (v) => T + (H - T - B) * (1 - v / 100);
    const axis = mk("g", { class: "axis" });
    [0, 25, 50, 75, 100].forEach((v) => {
      axis.appendChild(mk("line", { x1: L, x2: W - R, y1: y(v), y2: y(v) }));
      axis.appendChild(mk("text", { x: L - 8, y: y(v) + 4, "text-anchor": "end", "font-size": 11 }, v));
    });
    svg.appendChild(axis);
    svg.appendChild(mk("text", { x: 12, y: (T + H - B) / 2, "font-size": 11.5, "text-anchor": "middle", transform: `rotate(-90 12 ${(T + H - B) / 2})` }, "first-attempt success (%)"));
    const nT = H2.tasks.length;
    const gap = 16;
    const gW = (W - L - R - gap * (nT - 1) - 22) / nT; // group width; extra space before "All"
    const gx = (i) => L + 6 + i * (gW + gap) + (i === nT - 1 ? 22 : 0);
    // group headers
    const hdr = (a, b, label) => {
      const x1 = gx(a), x2 = gx(b) + gW;
      svg.appendChild(mk("line", { x1, x2, y1: T - 14, y2: T - 14, stroke: "var(--c-best)", "stroke-width": 2 }));
      svg.appendChild(mk("text", { x: (x1 + x2) / 2, y: T - 20, "text-anchor": "middle", "font-size": 10.5, "letter-spacing": "0.08em" }, label));
    };
    hdr(0, 4, "HARDEST FIVE ON THE LEADERBOARD");
    hdr(5, 7, "INSERTION");
    H2.tasks.forEach((t, i) => {
      svg.appendChild(mk("text", { x: gx(i) + gW / 2, y: H - B + 18, "text-anchor": "middle", "font-size": 12.5, fill: "var(--ink-2)", "font-weight": t.key === "all" ? 650 : 400 }, t.label));
      svg.appendChild(mk("text", { x: gx(i) + gW / 2, y: H - B + 33, "text-anchor": "middle", "font-size": 9.5, "font-family": "var(--mono)" }, t.key === "all" ? "mean" : t.full.length > 16 ? t.full.slice(0, 15) + "…" : t.full));
    });
    const bars = [];
    const layout = (animate) => {
      const act = series.filter((s) => s.on);
      const n = act.length || 1;
      const bw = Math.min(26, (gW - 4) / n);
      series.forEach((s) => {
        const k = act.indexOf(s);
        s.v.forEach((v, i) => {
          const b = bars.find((q) => q.s === s && q.i === i);
          const x = gx(i) + (gW - bw * n) / 2 + Math.max(k, 0) * bw;
          const h = s.on && animate ? (H - T - B) * v / 100 : 0;
          b.rect.setAttribute("x", x + 1);
          b.rect.setAttribute("width", Math.max(bw - 2, 1));
          b.rect.setAttribute("y", y(0) - h);
          b.rect.setAttribute("height", h);
          b.rect.style.opacity = s.on ? 1 : 0;
          b.label.setAttribute("x", x + bw / 2);
          b.label.setAttribute("y", y(v) - 4);
          b.label.style.display = s.on && (s.ours || n <= 3) ? "" : "none";
        });
      });
    };
    series.forEach((s) => {
      s.v.forEach((v, i) => {
        const rect = mk("rect", { class: "bar", fill: s.color, rx: 2 });
        const label = mk("text", { class: "val", "text-anchor": "middle" }, v.toFixed(1));
        rect.addEventListener("mousemove", (e) => showTip(e.clientX, e.clientY, `<b>${s.name}</b><br>${H2.tasks[i].full}: ${v.toFixed(1)}%`));
        rect.addEventListener("mouseleave", hideTip);
        svg.append(rect, label);
        bars.push({ s, i, rect, label });
      });
      const b = el("button", { type: "button", "aria-pressed": s.on ? "true" : "false" }, `<i style="background:${s.color}"></i>${s.name}`);
      b.addEventListener("click", () => { s.on = !s.on; b.setAttribute("aria-pressed", s.on ? "true" : "false"); layout(chartHost.classList.contains("is-in")); });
      legend.appendChild(b);
    });
    layout(false);
    chartHost.classList.add("reveal");
    chartHost.addEventListener("inview", () => requestAnimationFrame(() => layout(true)));
    watch(chartHost);
  }

  /* ------------------------------------------------- horizontal bar sets */
  $$(".hbars").forEach((hb) => {
    hb.classList.add("reveal");
    hb.addEventListener("inview", () => $$(".hbar__fill", hb).forEach((f) => (f.style.width = f.getAttribute("data-w") + "%")));
    watch(hb);
  });
  $$(".realbars, .probe").forEach((hb) => {
    hb.addEventListener("inview", () => $$(".hbar__fill", hb).forEach((f) => (f.style.width = f.getAttribute("data-w") + "%")));
  });
  $$(".steps").forEach((st) => {
    st.classList.add("reveal");
    st.addEventListener("inview", () => $$(".steps__bar", st).forEach((b) => (b.style.height = b.getAttribute("data-h") + "px")));
    watch(st);
  });

  /* --------------------------------------------------- stage chain widget */
  const chainHost = $("#chain");
  if (chainHost) {
    const pills = el("div", { class: "pills" });
    const row = el("div", { class: "chain__row" });
    const detail = el("div", { class: "chain__detail" });
    const note = el("div", { class: "gallery__desc" });
    chainHost.append(el("div", { class: "pill-group" }), row, detail, note);
    $(".pill-group", chainHost).append(el("div", { class: "pill-group__label" }, "Inner harness of"), pills);
    const TAGC = { vla: "tag--vla", loc: "tag--loc", code: "tag--code", vlm: "tag--vlm" };
    const showChain = (key) => {
      const c = H2.chains[key];
      row.innerHTML = "";
      row.style.gridTemplateColumns = `repeat(${c.stages.length}, minmax(0, 1fr))`;
      c.stages.forEach((s, i) => {
        const d = el("div", { class: "stage" + (i === 0 ? " is-on" : ""), tabindex: "0" },
          `<div class="stage__id">${s.id}</div><div class="stage__name">${s.name}</div>${s.tags.map((t) => `<span class="tag ${TAGC[t[0]]}">${t[1]}</span>`).join("")}`);
        const act = () => { $$(".stage", row).forEach((x) => x.classList.toggle("is-on", x === d)); detail.innerHTML = `<b>${s.id} · ${s.name}.</b> ${s.text}`; };
        d.addEventListener("mouseenter", act);
        d.addEventListener("click", act);
        d.addEventListener("focus", act);
        row.appendChild(d);
      });
      detail.innerHTML = `<b>${c.stages[0].id} · ${c.stages[0].name}.</b> ${c.stages[0].text}`;
      note.innerHTML = c.note;
    };
    Object.keys(H2.chains).forEach((k, i) => {
      const b = pillButton(`<code style="background:none;padding:0">${H2.chains[k].name}</code>`, i === 0, "pill--sm");
      b.addEventListener("click", () => { press(pills, b); showChain(k); });
      pills.appendChild(b);
    });
    showChain("plug");
  }

  /* ---------------------------------------------------- outer loop widget */
  const loop = $("#loop");
  if (loop) {
    const nodes = $$(".loop__node", loop);
    const panes = $$("[data-pane]", loop);
    let i = 0, timer = null;
    const set = (k) => {
      i = k;
      nodes.forEach((n, j) => n.classList.toggle("is-on", j === k));
      panes.forEach((p) => (p.hidden = p.getAttribute("data-pane") !== String(k)));
    };
    nodes.forEach((n, k) => n.addEventListener("click", () => { set(k); clearInterval(timer); }));
    set(0);
    loop.classList.add("reveal");
    loop.addEventListener("inview", () => { if (!reduce) timer = setInterval(() => set((i + 1) % nodes.length), 4200); });
    watch(loop);
  }

  /* ------------------------------------------------------ generic reveal */
  $$(".reveal").forEach((n) => { if (!n.classList.contains("is-in")) watch(n); });
})();
