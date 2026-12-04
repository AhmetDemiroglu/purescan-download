/* PureScan Cosmetics tanıtım sayfası hareketleri. Damla uygulamadaki rig'le aynıdır (rig/damla.js).
   1) Arka plan: kaydırmayla farklı hızlarda süzülen damlalar, yapraklar ve bileşen adları (canvas).
   2) İçerik listesi: Damla filmdeki gibi kelimeden kelimeye zıplar, kondugu bileşenin rolü görünür.
   3) Tur: dikey kaydırma adımları yatay ilerletir, Damla duraklar arasında zıplar.
   4) Guru sohbeti, haftalık çark, köşede tıklanabilir Damla. Azaltılmış harekette döngüler çalışmaz. */
(function () {
  "use strict";
  const Damla = window.Damla;
  if (!Damla) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (t) => t * t * (3 - 2 * t);
  const T = () => (window.I18N && window.I18N[window.__psLang || "tr"]) || {};

  /* Damla örneği: poz + ek alanlar -> çizim; değişince yeniden çizer, göz kırpar. */
  function makeDamla(g, base, fps) {
    if (!g) return null;
    let last = "", lastAt = 0, nextBlink = performance.now() + 1500 + Math.random() * 2500, blinkUntil = 0;
    const gap = 1000 / (fps || 15), id = g.id;
    let pose = null, poseAt0 = 0;
    return {
      play(name, now) { pose = name; poseAt0 = now; },
      draw(now, over) {
        let s = Object.assign({}, Damla.staticPose("calm"), base);
        if (pose) {
          const dur = Damla.poseDuration(pose);
          const tt = now - poseAt0;
          if (dur !== Infinity && tt > dur) pose = null;
          else s = Object.assign(s, Damla.poseAt(pose, tt));
        }
        Object.assign(s, over || {});
        delete s.star; // ışıltı yok
        if (!reduce && !pose) {
          if (now > nextBlink) { blinkUntil = now + 130; nextBlink = now + 2400 + Math.random() * 3200; }
          if (now < blinkUntil && s.eyes !== "happy" && s.eyes !== "closed") s.blink = 1;
        }
        if (s.look) s.look = [Math.round(s.look[0] * 10) / 10, Math.round(s.look[1] * 10) / 10];
        ["air", "sq", "sweat", "tilt", "mouthOpen"].forEach((k) => { if (s[k] != null) s[k] = Math.round(s[k] * 100) / 100; });
        s.x = 50; s.y = 89; s.s = 1;
        const key = JSON.stringify(s);
        if (key === last) return;
        if (now - lastAt < gap && last) return;
        last = key; lastAt = now;
        g.innerHTML = Damla.svg(s, id);
      },
    };
  }

  const visible = new WeakMap();
  const vio = "IntersectionObserver" in window ? new IntersectionObserver((es) => es.forEach((e) => visible.set(e.target, e.isIntersecting)), { rootMargin: "120px 0px" }) : null;
  const watch = (el) => { if (!el) return; visible.set(el, true); if (vio) vio.observe(el); };
  const isVis = (el) => !!el && visible.get(el) !== false;

  /* =====================================================================
     1) ARKA PLAN
     ===================================================================== */
  const paper = (function () {
    const cv = $("#paper");
    if (!cv) return null;
    const ctx = cv.getContext("2d");
    let W = 0, H = 0, dpr = 1, pieces = [], sprites = [];
    const mobile = () => window.innerWidth < 760;
    function sprite(draw, w, h) {
      const c = document.createElement("canvas"), pad = 14, sc = 2;
      c.width = (w + pad * 2) * sc; c.height = (h + pad * 2) * sc;
      const x = c.getContext("2d"); x.scale(sc, sc); x.translate(pad, pad);
      x.shadowColor = "rgba(20,32,27,.16)"; x.shadowOffsetY = 3; x.shadowBlur = 7;
      draw(x);
      return { c, w: w + pad * 2, h: h + pad * 2 };
    }
    function drop(x, w, h, c1, c2) {
      const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, c1); g.addColorStop(1, c2);
      x.fillStyle = g; x.beginPath();
      x.moveTo(w / 2, 0); x.bezierCurveTo(w * 0.95, h * 0.45, w, h * 0.62, w / 2, h);
      x.bezierCurveTo(0, h * 0.62, w * 0.05, h * 0.45, w / 2, 0); x.fill();
    }
    function build() {
      sprites = [
        sprite((x) => drop(x, 26, 36, "#F8EDCF", "#DFC58A"), 26, 36),
        sprite((x) => drop(x, 18, 25, "#2B7C61", "#0E3A2C"), 18, 25),
        sprite((x) => {
          x.fillStyle = "#2B7C61"; x.beginPath(); x.moveTo(0, 28); x.quadraticCurveTo(4, 2, 40, 0); x.quadraticCurveTo(36, 26, 0, 28); x.fill();
          x.shadowColor = "transparent"; x.strokeStyle = "#7FC3A5"; x.lineWidth = 1.4; x.beginPath(); x.moveTo(3, 26); x.lineTo(36, 3); x.stroke();
        }, 40, 28),
        ...["Aqua", "Glycerin", "Niacinamide", "Squalane"].map((w) => sprite((x) => {
          x.font = "italic 400 17px 'DM Serif Display', Georgia, serif";
          const tw = x.measureText(w).width;
          x.fillStyle = "#FFFFFF"; x.beginPath(); x.roundRect(0, 0, tw + 22, 30, 15); x.fill();
          x.shadowColor = "transparent"; x.fillStyle = "#1E6B52"; x.fillText(w, 11, 20.5);
        }, 120, 30)),
      ];
    }
    function seed() {
      const n = mobile() ? 10 : 20;
      let a = 777;
      const rnd = () => ((a = (a * 16807) % 2147483647) / 2147483647);
      pieces = Array.from({ length: n }, (_, i) => {
        const depth = [0.18, 0.42, 0.75][i % 3];
        let x = rnd();
        if (depth > 0.2) x = x < 0.5 ? x * 0.18 : 0.88 + (x - 0.5) * 0.24;
        return { sp: sprites[Math.floor(rnd() * sprites.length)], x, y: rnd(), depth,
          scale: depth === 0.18 ? 0.6 : depth === 0.42 ? 0.85 : 1.05, alpha: depth === 0.18 ? 0.25 : depth === 0.42 ? 0.55 : 0.85,
          rot: (rnd() - 0.5) * 0.8, spin: (rnd() - 0.5) * 0.18, sway: 5 + rnd() * 12, freq: 0.2 + rnd() * 0.3, ph: rnd() * 10 };
      });
    }
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, mobile() ? 1.5 : 2);
      W = window.innerWidth; H = window.innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      cv.style.width = W + "px"; cv.style.height = H + "px";
      seed();
    }
    function draw(t) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      const sy = window.scrollY, span = H + 240;
      for (const p of pieces) {
        const baseY = p.y * span - sy * p.depth * 0.9 - t * 5 * p.depth;
        const y = ((baseY % span) + span) % span - 120;
        const x = p.x * W + Math.sin(t * p.freq + p.ph) * p.sway;
        const w = p.sp.w * p.scale, h = p.sp.h * p.scale;
        ctx.save(); ctx.globalAlpha = p.alpha; ctx.translate(x, y);
        ctx.rotate(p.rot + t * p.spin * 0.3 + sy * 0.001 * (p.depth - 0.4));
        ctx.drawImage(p.sp.c, -w / 2, -h / 2, w, h); ctx.restore();
      }
    }
    build(); resize();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { build(); seed(); });
    window.addEventListener("resize", resize);
    return { draw };
  })();

  (function grain() {
    const el = $(".grain");
    if (!el) return;
    const c = document.createElement("canvas"); c.width = c.height = 160;
    const x = c.getContext("2d"), img = x.createImageData(160, 160);
    for (let i = 0; i < img.data.length; i += 4) { const v = 120 + Math.random() * 120; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; }
    x.putImageData(img, 0, 0);
    el.style.backgroundImage = "url(" + c.toDataURL("image/png") + ")";
  })();

  /* =====================================================================
     2) İÇERİK LİSTESİ (karaoke)
     ===================================================================== */
  const karaoke = (function () {
    const stage = $("#labelStage"), panel = $("#labelPanel"), inci = $("#inci"), hop = $("#hop"), tag = $("#roleTag");
    if (!stage || !inci || !hop) return null;
    watch(stage);
    const WORDS = ["Aqua", "Glycerin", "Cetearyl Alcohol", "Caprylic/Capric Triglyceride", "Niacinamide", "Parfum", "Phenoxyethanol", "Tocopheryl Acetate", "Citric Acid", "Methylisothiazolinone"];
    const HOPS = [
      { i: 1, role: "hum", kind: "low", face: { eyes: "open", mouth: "smile", blush: 0.5 } },
      { i: 4, role: "act", kind: "low", face: { eyes: "happy", mouth: "grin", blush: 0.9 } },
      { i: 5, role: "fra", kind: "mid", face: { eyes: "wide", brows: "up", mouth: "small", mouthOpen: 0.8 } },
      { i: 9, role: "pre", kind: "high", face: { eyes: "wide", mouth: "small", sweat: 0.9 } },
    ];
    inci.innerHTML = WORDS.map((w, i) => '<span class="w" data-i="' + i + '" lang="en" translate="no">' + w + (i < WORDS.length - 1 ? "," : ".") + "</span> ").join("");
    const spans = $$(".w", inci);
    const damla = makeDamla($("#heroDamlaG"), { style: "A" }, 20);
    const STEP = 1500, FLY = 520;
    let pts = [];
    function measure() {
      const pr = panel.getBoundingClientRect();
      pts = spans.map((s) => { const r = s.getBoundingClientRect(); return { x: r.left - pr.left + Math.min(r.width, 160) / 2, y: r.top - pr.top + 4, r }; });
    }
    measure();
    window.addEventListener("resize", measure);
    document.addEventListener("ps:lang", measure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    const hw = () => hop.offsetWidth, hh = () => hop.offsetWidth * (140 / 120);
    function place(x, y) { hop.style.transform = "translate3d(" + (x - hw() / 2).toFixed(1) + "px," + (y - hh() * (129 / 140)).toFixed(1) + "px,0)"; }
    let lastLit = -1;
    function frame(now) {
      if (!pts.length) return;
      const n = HOPS.length, cyc = (now % (STEP * n)) / STEP;
      const k = Math.floor(cyc), u = cyc - k;
      const from = HOPS[(k + n - 1) % n], to = HOPS[k];
      const a = pts[from.i], b = pts[to.i];
      const f = clamp(u * STEP / FLY);
      const flying = f < 1;
      const x = lerp(a.x, b.x, smooth(f));
      const arc = Math.sin(Math.PI * f) * (40 + Math.abs(b.y - a.y) * 0.4);
      place(x, lerp(a.y, b.y, f) - arc);
      if (!flying && lastLit !== to.i) {
        spans.forEach((s) => s.classList.remove("lit", "lit-mid", "lit-high"));
        spans[to.i].classList.add("lit", to.kind === "mid" ? "lit-mid" : to.kind === "high" ? "lit-high" : "lit");
        const R = T().roles || {};
        if (tag) {
          tag.textContent = R[to.role] || "";
          tag.className = "role-tag show tag-" + to.kind;
          const pr = b;
          tag.style.transform = "translate3d(" + (pr.r.left - panel.getBoundingClientRect().left).toFixed(0) + "px," + (pr.y + pr.r.height + 4).toFixed(0) + "px,0)";
        }
        lastLit = to.i;
      }
      if (flying && tag) tag.classList.remove("show");
      const land = clamp((u * STEP - FLY) / 260);
      const sq = flying ? lerp(1.06, 1, f) : 1 - Math.sin(Math.PI * land) * 0.12;
      damla.draw(now, flying ? { eyes: "wide", mouth: "wow", sq, tilt: (b.x - a.x) > 0 ? 8 : -8, look: [b.x > a.x ? 0.8 : -0.8, 0.4] } : Object.assign({ sq, look: [0, 0.6] }, to.face));
    }
    function still() {
      measure();
      const to = HOPS[1], b = pts[to.i];
      if (b) place(b.x, b.y);
      spans[to.i].classList.add("lit");
      damla.draw(performance.now(), to.face);
    }
    const layers = $$(".layer", stage).map((el) => ({ el, d: parseFloat(el.dataset.depth) || 0 }));
    function parallax() {
      const sy = window.scrollY;
      if (sy > window.innerHeight * 1.4) return;
      layers.forEach(({ el, d }) => (el.style.transform = "translate3d(0," + (sy * -d).toFixed(1) + "px,0)"));
    }
    return { frame, still, parallax, el: stage };
  })();

  /* =====================================================================
     3) TUR
     ===================================================================== */
  const tour = (function () {
    const sec = $("#tur"), track = $("#tourTrack"), world = $("#tourWorld"), ribbon = $("#ribbon"), wall = $("#tourWall");
    if (!sec || !track) return null;
    const stops = $$(".stop", track), dots = $$("#tourDots i"), N = stops.length;
    const damla = makeDamla($("#tourDamlaG"), { style: "A" }, 30);
    const FACES = [
      { eyes: "open", mouth: "smile", blush: 0.5 },
      { eyes: "wide", brows: "up", mouth: "small", mouthOpen: 0.8 },
      { eyes: "happy", mouth: "grin", blush: 0.9 },
      { eyes: "open", mouth: "smile", blush: 0.8 },
      { eyes: "wide", mouth: "small", sweat: 0.9 },
    ];
    const pinned = () => !reduce && window.innerWidth >= 900 && window.innerHeight >= 560;
    let mode = null, vw = 0;
    const RIB = ["Aqua", "Glycerin", "Niacinamide", "Squalane", "Panthenol", "Parfum", "Linalool", "Retinol", "Hyaluronic Acid", "Ceramide NP", "Allantoin", "Tocopherol", "Phenoxyethanol", "Citric Acid"];
    function buildRibbon() {
      if (!ribbon) return;
      let o = "", i = 0;
      const need = vw * N + 400;
      let w = 0;
      while (w < need) { const word = RIB[i % RIB.length]; o += '<span lang="en" translate="no">' + word + "</span>"; w += word.length * 13 + 48; i++; }
      ribbon.innerHTML = o;
    }
    function buildWall() {
      if (!wall) return;
      const need = Math.ceil((vw * (1 + 0.35 * (N - 1)) + 200) / 170);
      let o = "";
      for (let i = 0; i < need; i++) o += '<span class="wall-word" lang="en" translate="no" style="--o:' + (0.35 + ((i * 37) % 50) / 100) + '">' + RIB[(i * 5) % RIB.length] + "</span>";
      wall.innerHTML = o;
    }
    function layout() {
      const p = pinned();
      mode = p ? "pin" : "stack";
      sec.classList.toggle("is-pinned", p);
      vw = world ? world.clientWidth : window.innerWidth;
      if (p) { buildRibbon(); buildWall(); }
      else { track.style.transform = ""; stops.forEach((s) => s.classList.add("active")); }
    }
    layout();
    window.addEventListener("resize", layout);
    function stopPos(p) {
      const s = p * (N - 1), k = Math.min(N - 2, Math.floor(s)), f = s - k;
      return { pos: k + smooth(clamp((f - 0.22) / 0.56)), m: clamp((f - 0.22) / 0.56), k };
    }
    let shown = -1;
    function frame(now) {
      if (mode !== "pin") return;
      const r = sec.getBoundingClientRect();
      const total = sec.offsetHeight - window.innerHeight;
      const p = clamp(-r.top / Math.max(1, total));
      const sp = stopPos(p), pos = sp.pos, x = pos * vw;
      track.style.transform = "translate3d(" + (-x).toFixed(1) + "px,0,0)";
      if (ribbon) ribbon.style.transform = "translate3d(" + (-x).toFixed(1) + "px,0,0)";
      if (wall) wall.style.transform = "translate3d(" + (-x * 0.35).toFixed(1) + "px,0,0)";
      const idx = Math.round(pos), settled = Math.abs(pos - idx) < 0.04;
      if (idx !== shown) {
        stops.forEach((s, i) => s.classList.toggle("active", i === idx));
        dots.forEach((d, i) => d.classList.toggle("on", i === idx));
        shown = idx;
      }
      if (damla && isVis(sec)) {
        const m = sp.m, moving = m > 0 && m < 1;
        const air = moving ? Math.sin(Math.PI * m) * 34 : 0;
        const landing = moving && m > 0.85 ? (m - 0.85) / 0.15 : 0;
        const sq = moving ? (m < 0.12 ? 1 - m * 1.2 : m > 0.85 ? 1 - Math.sin(Math.PI * landing) * 0.14 : 1.06) : 1;
        damla.draw(now, moving ? { air, sq, eyes: "wide", mouth: "wow", tilt: 8, look: [0.8, 0] } : Object.assign({ sq: 1 + Math.sin(now / 600) * 0.015 }, FACES[idx] || FACES[0]));
      }
    }
    return { frame };
  })();

  /* =====================================================================
     4) GURU
     ===================================================================== */
  const guru = (function () {
    const sec = $("#guru"), ans = $("#guruAnswer"), chat = $("#guruChat");
    if (!sec) return null;
    watch(sec);
    const damla = makeDamla($("#guruDamlaG"), { style: "A" }, 15);
    let start = -1;
    if ("IntersectionObserver" in window && chat) {
      new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && start < 0) { start = performance.now(); chat.classList.add("go"); } }), { threshold: 0.4 }).observe(chat);
    }
    document.addEventListener("ps:lang", () => { if (start >= 0) start = performance.now() - 1300; });
    function frame(now) {
      if (!isVis(sec)) return;
      const A = (T().guru && T().guru.a) || "";
      let over = { eyes: "wide", brows: "up", mouth: "smile", look: [0.8, -0.2] };
      if (start >= 0) {
        const t = now - start, n = Math.max(0, Math.floor((t - 1300) / 26));
        if (ans) ans.textContent = A.slice(0, n);
        if (t < 1300) over = { eyes: "open", mouth: "rest", look: [0.6, -0.4] };
        else if (n < A.length) over = { eyes: "open", mouth: "small", mouthOpen: 0.4 + Math.abs(Math.sin(now / 90)) * 0.6, look: [0.8, 0] };
        else over = { eyes: "happy", mouth: "smile", blush: 0.9 };
      }
      damla.draw(now, Object.assign({ air: Math.abs(Math.sin(now / 700)) * 3 }, over));
    }
    function still() { if (ans) ans.textContent = (T().guru && T().guru.a) || ""; if (chat) chat.classList.add("go"); damla.draw(performance.now(), { eyes: "happy", mouth: "smile" }); }
    return { frame, still };
  })();

  /* =====================================================================
     5) ÇARK
     ===================================================================== */
  const wheel = (function () {
    const svg = $("#wheel"), sec = $("#cark"), art = $("#wheelArt");
    if (!svg || !sec) return null;
    watch(sec);
    const COLORS = ["#1E6B52", "#C9A868", "#2F6BB3", "#2B7C61", "#B86E0C", "#D9CFB8"];
    const R = 150;
    function build() {
      const seg = (T().wheel && T().wheel.seg) || [];
      let o = '<circle r="' + (R + 10) + '" fill="#14201B"/>';
      for (let i = 0; i < 6; i++) {
        const a0 = (i / 6) * Math.PI * 2 - Math.PI / 2 - Math.PI / 6, a1 = a0 + Math.PI / 3;
        o += '<path d="M0 0L' + (Math.cos(a0) * R).toFixed(1) + " " + (Math.sin(a0) * R).toFixed(1) + "A" + R + " " + R + " 0 0 1 " + (Math.cos(a1) * R).toFixed(1) + " " + (Math.sin(a1) * R).toFixed(1) + 'Z" fill="' + COLORS[i] + '"/>';
        const mid = (a0 + a1) / 2, tx = Math.cos(mid) * R * 0.63, ty = Math.sin(mid) * R * 0.63;
        o += '<text x="' + tx.toFixed(1) + '" y="' + ty.toFixed(1) + '" transform="rotate(' + ((mid * 180) / Math.PI + 90).toFixed(1) + " " + tx.toFixed(1) + " " + ty.toFixed(1) + ')" class="wheel-label' + (i === 5 || i === 1 ? " dark" : "") + '">' + (seg[i] || "") + "</text>";
      }
      for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; o += '<circle cx="' + (Math.cos(a) * (R + 4)).toFixed(1) + '" cy="' + (Math.sin(a) * (R + 4)).toFixed(1) + '" r="3.2" fill="#DFC58A"/>'; }
      o += '<circle r="30" fill="#FAF7F1"/><circle r="22" fill="none" stroke="#C9A868" stroke-width="2"/>';
      svg.innerHTML = o;
    }
    build();
    document.addEventListener("ps:lang", build);
    const damla = makeDamla($("#wheelDamlaG"), { style: "A" }, 15);
    let angle = 0, entered = false;
    if ("IntersectionObserver" in window && art && damla) {
      new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && !entered) { entered = true; damla.play("hello", performance.now()); } if (!e.isIntersecting) entered = false; }), { threshold: 0.5 }).observe(art);
    }
    function frame(now, dt) {
      if (!isVis(sec)) return;
      const r = sec.getBoundingClientRect();
      const p = clamp(1 - (r.top + r.height) / (window.innerHeight + r.height));
      angle = lerp(angle, p * 720 + now * 0.006, clamp(dt * 0.004));
      svg.style.transform = "rotate(" + angle.toFixed(2) + "deg)";
      if (damla) damla.draw(now, { eyes: "wide", mouth: "wow", look: [-0.8, -0.4] });
    }
    function still() { if (damla) damla.draw(performance.now(), { eyes: "happy", mouth: "smile" }); }
    return { frame, still };
  })();

  /* =====================================================================
     6) SON ÇAĞRI ve KÖŞEDEKİ DAMLA
     ===================================================================== */
  const cta = (function () {
    const card = $(".cta-card");
    const damla = makeDamla($("#ctaDamlaG"), { style: "B" }, 15);
    if (!card || !damla) return null;
    watch(card);
    let next = 0;
    return {
      frame(now) { if (!isVis(card)) return; if (now > next) { damla.play("hello", now); next = now + 3600; } damla.draw(now); },
      still() { damla.draw(performance.now(), { eyes: "happy", mouth: "smile" }); },
    };
  })();

  const corner = (function () {
    const a = $("#cornerLina"), bubble = $("#linaBubble");
    const damla = makeDamla($("#cornerDamlaG"), { style: "A" }, 15);
    if (!a || !damla) return null;
    let hover = false, nextHello = performance.now() + 2600, msg = 0, bubbleUntil = 0, mx = 0, my = 0, hoverPose = false;
    a.addEventListener("mouseenter", () => { hover = true; damla.play("invite", performance.now()); hoverPose = true; });
    a.addEventListener("mouseleave", () => { hover = false; });
    window.addEventListener("pointermove", (e) => { mx = e.clientX; my = e.clientY; }, { passive: true });
    function say(now) {
      const list = (T().mascot && T().mascot.bubbles) || [];
      if (!bubble || !list.length) return;
      bubble.textContent = list[msg % list.length]; msg++;
      bubbleUntil = now + (window.innerWidth < 640 ? 2600 : 3600);
    }
    setTimeout(() => a.classList.add("in"), reduce ? 0 : 1400);
    return {
      frame(now) {
        if (!hover && hoverPose) { damla.play(null, now); hoverPose = false; }
        if (now > nextHello && !hover) {
          damla.play("hello", now);
          const small = window.innerWidth < 640;
          if (!small || msg % 2 === 0) say(now); else msg++;
          nextHello = now + (small ? 12000 : 9000);
        }
        if (bubble) bubble.classList.toggle("show", now < bubbleUntil || hover);
        if (hover && bubble && !bubble.textContent) say(now);
        const r = a.getBoundingClientRect();
        const look = [clamp((mx - (r.left + r.width / 2)) / 260, -1, 1), clamp((my - (r.top + r.height / 2)) / 260, -1, 1)];
        damla.draw(now, hover ? {} : { look, sq: 1 + Math.sin(now / 520) * 0.02 });
      },
      still() { damla.draw(performance.now(), { eyes: "happy", mouth: "smile" }); },
    };
  })();

  /* =====================================================================
     DÖNGÜ
     ===================================================================== */
  if (reduce) {
    if (paper) paper.draw(0);
    window.addEventListener("scroll", () => paper && paper.draw(0), { passive: true });
    [karaoke, guru, wheel, cta, corner].forEach((m) => m && m.still && m.still());
    const tg = $("#tourDamlaG"); if (tg) tg.innerHTML = Damla.svg(Object.assign({}, Damla.staticPose("calm"), { x: 50, y: 89, s: 1 }), "tdr");
    return;
  }
  let last = performance.now();
  function loop(now) {
    const dt = Math.min(64, now - last); last = now;
    if (!document.hidden) {
      if (paper) paper.draw(now / 1000);
      if (karaoke) { karaoke.parallax(); if (isVis(karaoke.el)) karaoke.frame(now); }
      if (tour) tour.frame(now);
      if (guru) guru.frame(now);
      if (wheel) wheel.frame(now, dt);
      if (cta) cta.frame(now);
      if (corner) corner.frame(now);
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
