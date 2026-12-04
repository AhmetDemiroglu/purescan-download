/* Cosmetics indirme sayfası sahnesi: Damla içerik listesinde kelimeden kelimeye zıplar. Damla: marketing/rig/damla.js */
(function () {
  "use strict";
  var D = window.Damla, g = document.getElementById("dlDamla"), hop = document.getElementById("hop"), panel = document.getElementById("panel"), bubble = document.getElementById("bubble");
  if (!D || !g || !hop || !panel) return;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var spans = Array.prototype.slice.call(document.querySelectorAll("#inci .w"));
  var HOPS = [
    { i: 1, face: { eyes: "open", mouth: "smile", blush: 0.5 } },
    { i: 2, face: { eyes: "happy", mouth: "grin", blush: 0.9 } },
    { i: 3, mid: true, face: { eyes: "wide", brows: "up", mouth: "small", mouthOpen: 0.8 } },
  ];
  var last = "", bubbleTimer = null, nextBlink = 0, blinkUntil = 0, helloAt = -1, pts = [];
  function measure() {
    var pr = panel.getBoundingClientRect();
    pts = spans.map(function (s) { var r = s.getBoundingClientRect(); return { x: r.left - pr.left + Math.min(r.width, 130) / 2, y: r.top - pr.top + 4 }; });
  }
  measure();
  window.addEventListener("resize", measure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  function place(x, y) {
    var w = hop.offsetWidth, h = w * 140 / 120;
    hop.style.transform = "translate3d(" + (x - w / 2).toFixed(1) + "px," + (y - h * 129 / 140).toFixed(1) + "px,0)";
  }
  function draw(now, over) {
    var s = Object.assign({}, D.staticPose("calm"), over || {});
    if (helloAt >= 0) { var tt = now - helloAt; if (tt < D.poseDuration("hello")) Object.assign(s, D.poseAt("hello", tt)); else helloAt = -1; }
    if (!reduce && now > nextBlink) { blinkUntil = now + 130; nextBlink = now + 2400 + Math.random() * 3000; }
    if (!reduce && now < blinkUntil && s.eyes !== "happy") s.blink = 1;
    delete s.star;
    ["air", "sq", "tilt", "mouthOpen"].forEach(function (k) { if (s[k] != null) s[k] = Math.round(s[k] * 100) / 100; });
    s.x = 50; s.y = 89; s.s = 1;
    var key = JSON.stringify(s);
    if (key === last) return;
    last = key; g.innerHTML = D.svg(s, "dl");
  }
  function say(msg) {
    if (!bubble) return;
    bubble.textContent = msg; bubble.classList.add("show");
    helloAt = performance.now();
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(function () { bubble.classList.remove("show"); }, 4200);
  }
  var q = (window.__scene && window.__scene.q) || [];
  window.__scene = { say: say, q: [] };
  q.forEach(say);

  if (reduce) { var b = pts[HOPS[1].i]; if (b) place(b.x, b.y); spans[HOPS[1].i].classList.add("lit"); draw(0, HOPS[1].face); return; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(t) { return t * t * (3 - 2 * t); }
  var STEP = 1500, FLY = 520, lit = -1;
  function frame(now) {
    if (!document.hidden && pts.length) {
      var n = HOPS.length, cyc = (now % (STEP * n)) / STEP, k = Math.floor(cyc), u = cyc - k;
      var from = HOPS[(k + n - 1) % n], to = HOPS[k], a = pts[from.i], b = pts[to.i];
      var f = Math.min(1, u * STEP / FLY), flying = f < 1;
      var arc = Math.sin(Math.PI * f) * (34 + Math.abs(b.y - a.y) * 0.4);
      place(lerp(a.x, b.x, smooth(f)), lerp(a.y, b.y, f) - arc);
      if (!flying && lit !== to.i) {
        spans.forEach(function (s) { s.classList.remove("lit", "lit-mid"); });
        spans[to.i].classList.add("lit"); if (to.mid) spans[to.i].classList.add("lit-mid");
        lit = to.i;
      }
      var land = Math.min(1, Math.max(0, (u * STEP - FLY) / 260));
      var sq = flying ? lerp(1.06, 1, f) : 1 - Math.sin(Math.PI * land) * 0.12;
      draw(now, flying ? { eyes: "wide", mouth: "wow", sq: sq, tilt: b.x > a.x ? 8 : -8 } : Object.assign({ sq: sq, look: [0, 0.6] }, to.face));
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
