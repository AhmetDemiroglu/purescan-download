/* Damla rig'i: PureScan Cosmetics uygulamasındaki src/components/brand/damla.js ve damlaPoses.js'nin
   tarayıcı sürümü (ES modül anahtar sözcükleri çıkarıldı, kod değişmedi). window.Damla üzerinden açılır. */
(function (G) {
"use strict";
// Maskot: PureScan damlası. Saf fonksiyon: durum -> SVG işaretleme. Tarayıcıda ve Node'da aynı çalışır.
// Koordinatlar logo kutusunda (0-100): damla ucu (50,10), taban (50,89). Zemin teması tabandadır.
// Dış hat 96 noktalı çokgen: damla ve birikinti aynı nokta sayısıyla üretilir, nokta nokta geçilir.
// Kaynak rig: video işlerindeki damla.js. Geometri ve renkler birebir aynıdır.
// Farklar: ES modülü, modül sayacı yok. Kimlik öneki parametreyle gelir, ağız kırpması da bu öneki kullanır.

/** Kimlik önekini SVG kimliğinde güvenli karakterlere indirir. Boş kalırsa "dm". */
function safeId(raw) {
    const s = String(raw ?? "").replace(/[^A-Za-z0-9_-]/g, "");
    return s || "dm";
}

const N = 96;
const GROUND = 89;
const C = {
    champFrom: "#F8EDCF",
    champTo: "#DFC58A",
    gold: "#C9A868",
    goldDeep: "#B8955A",
    ink: "#14201B",
    green: "#1E6B52",
    greenFrom: "#2B7C61",
    greenTo: "#0E3A2C",
    cream: "#FAF7F1",
    tongue: "#C9675A",
};

// --- geometri yardımcıları
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const cubic = (p0, p1, p2, p3, t) => {
    const u = 1 - t;
    return [u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]];
};
function resample(pts, n, closed) {
    const seg = [];
    let total = 0;
    const m = closed ? pts.length : pts.length - 1;
    for (let i = 0; i < m; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
        seg.push(d);
        total += d;
    }
    const out = [];
    const step = total / (closed ? n : n - 1);
    let i = 0, acc = 0;
    for (let k = 0; k < n; k++) {
        const target = k * step;
        while (i < seg.length - 1 && acc + seg[i] < target) acc += seg[i++];
        const a = pts[i], b = pts[(i + 1) % pts.length];
        const t = seg[i] ? clamp((target - acc) / seg[i]) : 0;
        out.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t)]);
    }
    return out;
}

// Logo damlası (marka.mjs DROP): uç -> sol kenar -> taban yayı -> sağ kenar -> uç.
const DROP_PTS = (() => {
    const d = [];
    for (let i = 0; i < 200; i++) d.push(cubic([50, 10], [44, 26], [22, 44], [22, 61], i / 200));
    for (let i = 0; i < 200; i++) {
        const th = Math.PI - (Math.PI * i) / 200;
        d.push([50 + 28 * Math.cos(th), 61 + 28 * Math.sin(th)]);
    }
    for (let i = 0; i < 200; i++) d.push(cubic([78, 61], [78, 44], [56, 26], [50, 10], i / 200));
    return resample(d, N, true);
})();

// Birikinti: aynı sırayla (üst orta -> sol -> alt -> sağ). Üstü kubbe, altı düz.
const PUDDLE_W = 60, PUDDLE_H = 21;
const PUDDLE_PTS = DROP_PTS.map((_, k) => {
    const u = k / N;
    const ph = -Math.PI / 2 - 2 * Math.PI * u;
    const c = Math.cos(ph), s = Math.sin(ph);
    const x = 50 + PUDDLE_W * Math.sign(c) * Math.pow(Math.abs(c), 0.8);
    const y = s < 0 ? GROUND - PUDDLE_H * Math.pow(-s, 0.9) : GROUND + 1.5 * Math.pow(s, 0.5);
    return [x, y];
});

// S kıvrımı (marka.mjs CURVE), sağ (altın) bölgenin sol kenarı.
const CURVE_PTS = (() => {
    const d = [];
    for (let i = 0; i <= 40; i++) d.push(cubic([50, 10], [40, 22], [30, 44], [50, 55], i / 40));
    for (let i = 1; i <= 40; i++) d.push(cubic([50, 55], [70, 66], [60, 82], [50, 89], i / 40));
    return d;
})();

const f1 = (n) => Math.round(n * 100) / 100;
const poly = (pts) => "M" + pts.map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L") + "Z";
const line = (pts) => "M" + pts.map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L");

// İçerik dönüşümü: damla kutusu -> birikinti kutusu (zemine göre afin).
const contentXf = (p) => ({ sx: lerp(1, PUDDLE_W / 28, p), sy: lerp(1, (PUDDLE_H + 2) / 79, p) });
const applyXf = (pt, xf) => [50 + (pt[0] - 50) * xf.sx, GROUND + (pt[1] - GROUND) * xf.sy];

// --- yüz parçaları (yüz merkezine göre)
function eye(kind, cx, cy, o) {
    const { blink = 0, look = [0, 0], size = 1 } = o;
    const lx = look[0] * 1.6, ly = look[1] * 1.4;
    const rx = 3.6 * size, ry = 5 * size;
    switch (kind) {
        case "happy":
            return `<path d="M${cx - 4} ${cy + 1.5}Q${cx} ${cy - 4.5} ${cx + 4} ${cy + 1.5}" fill="none" stroke="${C.ink}" stroke-width="2.4" stroke-linecap="round"/>`;
        case "closed":
            return `<path d="M${cx - 4} ${cy - 0.5}Q${cx} ${cy + 3.5} ${cx + 4} ${cy - 0.5}" fill="none" stroke="${C.ink}" stroke-width="2.2" stroke-linecap="round"/>`;
        case "strainL":
            return `<path d="M${cx - 3.5} ${cy - 3.5}L${cx + 3} ${cy}L${cx - 3.5} ${cy + 3.5}" fill="none" stroke="${C.ink}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>`;
        case "strainR":
            return `<path d="M${cx + 3.5} ${cy - 3.5}L${cx - 3} ${cy}L${cx + 3.5} ${cy + 3.5}" fill="none" stroke="${C.ink}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>`;
        case "dizzy": {
            const sp = [];
            for (let i = 0; i <= 28; i++) {
                const a = i * 0.62, r = 0.25 + i * 0.13;
                sp.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
            }
            return `<path d="${line(sp)}" fill="none" stroke="${C.ink}" stroke-width="1.5" stroke-linecap="round"/>`;
        }
        default: {
            const k = kind === "wide" ? 1.2 : kind === "tiny" ? 0.62 : 1;
            const ryb = Math.max(0.45, ry * k * (1 - clamp(blink)));
            const hl = ryb > 2 ? `<circle cx="${f1(cx + lx - 1.2 * k)}" cy="${f1(cy + ly - 1.9 * k)}" r="${f1(1.35 * k)}" fill="#fff"/>` : "";
            return `<ellipse cx="${f1(cx + lx)}" cy="${f1(cy + ly)}" rx="${f1(rx * k)}" ry="${f1(ryb)}" fill="${C.ink}"/>${hl}`;
        }
    }
}
function brow(kind, cx, cy, side) {
    if (!kind || kind === "none") return "";
    const s = side; // -1 sol, +1 sağ
    const map = {
        up: [[-3.5, -1], [3.5, -1.8]],
        worry: [[-3.5, s < 0 ? 1.2 : -1.6], [3.5, s < 0 ? -1.6 : 1.2]],
        focus: [[-3.5, s < 0 ? -1.4 : 1.2], [3.5, s < 0 ? 1.2 : -1.4]],
    };
    const m = map[kind];
    if (!m) return "";
    const y0 = cy - 9;
    return `<path d="M${f1(cx + m[0][0])} ${f1(y0 + m[0][1])}L${f1(cx + m[1][0])} ${f1(y0 + m[1][1])}" stroke="${C.ink}" stroke-width="1.9" stroke-linecap="round"/>`;
}
function mouth(kind, cx, cy, open = 1, id = "dm") {
    const ink = C.ink;
    switch (kind) {
        case "closed":
            return `<path d="M${cx - 3.5} ${cy}L${cx + 3.5} ${cy}" stroke="${ink}" stroke-width="2" stroke-linecap="round"/>`;
        case "smile":
            return `<path d="M${cx - 6} ${cy - 1}Q${cx} ${cy + 5} ${cx + 6} ${cy - 1}" fill="none" stroke="${ink}" stroke-width="2.1" stroke-linecap="round"/>`;
        case "grin":
            return `<path d="M${cx - 7} ${cy - 2}Q${cx} ${cy + 9} ${cx + 7} ${cy - 2}Z" fill="${ink}"/><path d="M${cx - 3.5} ${cy + 3.2}Q${cx} ${cy + 1.6} ${cx + 3.5} ${cy + 3.2}Q${cx} ${cy + 5.6} ${cx - 3.5} ${cy + 3.2}Z" fill="${C.tongue}"/>`;
        case "flat":
            return `<path d="M${cx - 5} ${cy + 1}Q${cx - 2.5} ${cy - 1.2} ${cx} ${cy + 0.6}Q${cx + 2.5} ${cy + 2.4} ${cx + 5} ${cy + 0.2}" fill="none" stroke="${ink}" stroke-width="1.9" stroke-linecap="round"/>`;
        case "frown":
            return `<path d="M${cx - 5} ${cy + 2}Q${cx} ${cy - 2.6} ${cx + 5} ${cy + 2}" fill="none" stroke="${ink}" stroke-width="2" stroke-linecap="round"/>`;
        case "rest":
            return `<path d="M${cx - 4} ${cy}Q${cx} ${cy + 2.8} ${cx + 4} ${cy}" fill="none" stroke="${ink}" stroke-width="2" stroke-linecap="round"/>`;
        default: {
            // açık ağızlar: genişlik, yükseklik
            const dims = { open: [5, 4.4], wide: [6.4, 2.6], small: [3, 2], round: [3, 3.6], wow: [3.8, 5.8] }[kind] || [4, 3];
            const rx = dims[0], ry = Math.max(0.8, dims[1] * clamp(open, 0.2, 1.2));
            const tg = ry > 2.6 ? `<ellipse cx="${cx}" cy="${f1(cy + ry * 0.48)}" rx="${f1(rx * 0.62)}" ry="${f1(ry * 0.42)}" fill="${C.tongue}"/>` : "";
            return `<g><clipPath id="${id}mc"><ellipse cx="${cx}" cy="${cy}" rx="${f1(rx)}" ry="${f1(ry)}"/></clipPath><ellipse cx="${cx}" cy="${cy}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${ink}"/><g clip-path="url(#${id}mc)">${tg}</g></g>`;
        }
    }
}

// Logo ışıltısı: dört köşeli yıldız.
function star(x, y, r, a = 1, rot = 0, fill = "#FFF7E2") {
    if (a <= 0 || r <= 0) return "";
    const k = 0.28;
    const pts = [];
    for (let i = 0; i < 8; i++) {
        const ang = (Math.PI / 4) * i - Math.PI / 2 + (rot * Math.PI) / 180;
        const rr = i % 2 ? r * k : r;
        pts.push([x + rr * Math.cos(ang), y + rr * Math.sin(ang)]);
    }
    // kenarları içe kavisli yıldız
    let d = `M${f1(pts[0][0])} ${f1(pts[0][1])}`;
    for (let i = 0; i < 8; i += 2) {
        const p1 = pts[(i + 1) % 8], p2 = pts[(i + 2) % 8];
        d += `Q${f1(p1[0])} ${f1(p1[1])} ${f1(p2[0])} ${f1(p2[1])}`;
    }
    return `<path d="${d}Z" fill="${fill}" opacity="${f1(a)}"/>`;
}

/**
 * @param {object} s durum
 * @param {string} idRaw bu örneğin kimlik öneki: gradyan, kırpma ve maske kimlikleri bundan türetilir.
 *  Aynı sayfadaki her örnek ayrı önek almalıdır. Harf, rakam, alt çizgi ve tire dışındaki karakterler atılır.
 *  x,y: zemin temas noktası (px), s: px/birim, air: zeminden yükseklik (birim),
 *  sq: ezilme (1 normal, <1 ezik, >1 uzamış), tilt: derece, puddle: 0..1, wobble: 0..1, t: saniye (titreşim için)
 *  eyes, look:[dx,dy], blink, brows, mouth, mouthOpen, sweat: 0..1, blush: 0..1, style: "A"|"B"|"C", shadow: 0..1
 */
function damlaSvg(s, idRaw) {
    const id = safeId(idRaw);
    const p = clamp(s.puddle || 0);
    const sq = s.sq ?? 1;
    const style = s.style || "A";
    const t = s.t || 0;
    const wob = s.wobble || 0;
    // dış hat: damla <-> birikinti, ezilme ve sıvı titreşimi
    const kx = Math.pow(1 / sq, 0.62), ky = sq;
    const out = DROP_PTS.map((d, i) => {
        const q = PUDDLE_PTS[i];
        let x = lerp(d[0], q[0], p), y = lerp(d[1], q[1], p);
        x = 50 + (x - 50) * kx;
        y = GROUND + (y - GROUND) * ky;
        if (wob) {
            const nAng = (i / N) * Math.PI * 2;
            const amp = wob * 1.6 * Math.sin(nAng * 3 + t * 9) * (y < GROUND - 1 ? 1 : 0);
            const cx = x - 50, cy = y - 60;
            const L = Math.hypot(cx, cy) || 1;
            x += (cx / L) * amp;
            y += (cy / L) * amp;
        }
        return [x, y];
    });
    const xf0 = contentXf(p);
    const xf = { sx: xf0.sx * kx, sy: xf0.sy * ky };
    const curve = CURVE_PTS.map((c) => applyXf(c, xf));
    const goldRegion = line(curve) + `L130 ${GROUND + 6}L130 -40L50 -40Z`;
    const outline = poly(out);
    const shift = poly(out.map(([x, y]) => [x - 4.2 * (1 - p * 0.6), y - 3.6 * (1 - p * 0.5)]));

    // yüz: damlada sol lobda, birikintide yüzeye yakın
    const fsx = lerp(1, 1.12, p) * Math.pow(kx, 0.5), fsy = lerp(1, 0.6, p) * Math.pow(ky, 0.6);
    const fty = lerp(0, 4.5, p);
    const faceXf = `translate(50 ${GROUND + fty}) scale(${f1(fsx)} ${f1(fsy)}) translate(-50 ${-GROUND})`;
    const L = [33, 60], R = [46.5, 60], M = [39.5, 71];
    const eyeL = s.eyes === "strain" ? "strainL" : s.eyes || "open";
    const eyeR = s.eyes === "strain" ? "strainR" : s.eyes || "open";
    const eo = { blink: s.blink || 0, look: s.look || [0, 0], size: s.eyeSize || 1 };
    const eoR = s.wink ? { ...eo, blink: Math.max(eo.blink, s.wink) } : eo;
    const blush = s.blush ? `<ellipse cx="27.5" cy="68" rx="3.4" ry="2" fill="#E8A68C" opacity="${f1(0.55 * s.blush)}"/><ellipse cx="52" cy="68" rx="3.4" ry="2" fill="#D9936F" opacity="${f1(0.5 * s.blush)}"/>` : "";
    const face = s.face === false ? "" : `<g transform="${faceXf}" opacity="${f1(s.faceA ?? 1)}">${blush}${eye(eyeL, L[0], L[1], eo)}${eye(s.wink > 0.85 ? "closed" : eyeR, R[0], R[1], eoR)}${brow(s.brows, L[0], L[1], -1)}${brow(s.brows, R[0], R[1], 1)}${mouth(s.mouth || "rest", M[0], M[1], s.mouthOpen ?? 1, id)}</g>`;

    const sweat = s.sweat
        ? `<g opacity="${f1(clamp(s.sweat * 1.4))}" transform="translate(${f1(63 * kx - 13 * kx + 13)} ${f1(30 + s.sweat * 9)})"><path d="M0 0C-1.6 3 -3 5 -3 6.6A3 3 0 0 0 3 6.6C3 5 1.6 3 0 0Z" fill="#E9F4FF" stroke="${C.ink}" stroke-width="0.9"/></g>`
        : "";

    // stil katmanları
    let body;
    const highlight = p < 0.85 ? `<path d="${line([applyXf([31, 40], xf), applyXf([27.5, 47], xf), applyXf([25.8, 53], xf)])}" fill="none" stroke="#fff" stroke-opacity="${f1(0.55 * (1 - p))}" stroke-width="2.6" stroke-linecap="round"/>` : "";
    const fills = `<rect x="-60" y="-60" width="220" height="220" fill="url(#${id}c)"/><path d="${goldRegion}" fill="url(#${id}g)"/>`;
    if (style === "A") {
        body = `<g clip-path="url(#${id}k)">${fills}<path d="${outline}" fill="#0E3A2C" fill-opacity=".22" mask="url(#${id}m)"/>${highlight}</g>`;
    } else if (style === "B") {
        body = `<g clip-path="url(#${id}k)">${fills}${highlight}</g><path d="${outline}" fill="none" stroke="#F8EDCF" stroke-width="1.8" stroke-linejoin="round"/><path d="${line(curve)}" fill="none" stroke="#F8EDCF" stroke-width="1.2" opacity=".7" clip-path="url(#${id}k)"/>`;
    } else {
        body = `<g clip-path="url(#${id}k)">${fills}${highlight}</g><path d="${outline}" fill="none" stroke="${C.green}" stroke-width="2.6" stroke-linejoin="round"/><path d="${line(curve)}" fill="none" stroke="${C.green}" stroke-width="1.6" clip-path="url(#${id}k)"/>`;
    }

    const air = s.air || 0;
    const shA = (s.shadow ?? 1) * clamp(1 - air / 70) * (style === "C" ? 0.16 : 0.32);
    const shW = (30 * lerp(1, 2.25, p) * kx) * lerp(1, 0.6, clamp(air / 70));
    const shadow = shA > 0.01 ? `<ellipse cx="50" cy="${GROUND + 1.5}" rx="${f1(shW)}" ry="${f1(3.4 * lerp(1, 0.6, clamp(air / 70)))}" fill="${style === "C" ? "#0E3A2C" : "#06231A"}" opacity="${f1(shA)}"/>` : "";

    const defs = `<defs>
<linearGradient id="${id}c" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.champFrom}"/><stop offset="1" stop-color="${C.champTo}"/></linearGradient>
<linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#D4B47A"/><stop offset="1" stop-color="${C.goldDeep}"/></linearGradient>
<clipPath id="${id}k"><path d="${outline}"/></clipPath>
<mask id="${id}m" maskUnits="userSpaceOnUse" x="-60" y="-60" width="220" height="220"><rect x="-60" y="-60" width="220" height="220" fill="#fff"/><path d="${shift}" fill="#000"/></mask>
</defs>`;
    const tilt = s.tilt || 0;
    const sc = s.s || 3;
    const tr = `translate(${f1(s.x || 0)} ${f1(s.y || 0)}) scale(${sc}) translate(-50 ${-GROUND})`;
    const lift = `translate(0 ${f1(-air)}) rotate(${f1(tilt)} 50 ${GROUND})`;
    const st = s.star ? star(s.star.x, s.star.y, s.star.r, s.star.a ?? 1, s.star.rot || 0, style === "C" ? "#C9A868" : "#FFF7E2") : "";
    return `<g transform="${tr}">${defs}${shadow}<g transform="${lift}">${body}${face}${sweat}</g>${st}</g>`;
}

// Maskot pozları ve kısa zaman çizelgeleri. Saf veri ve fonksiyonlar: DOM ve React yok.
// Çıktı, damlaSvg'nin durum nesnesidir. Yerleşim (x, y, s) ve stil sarmalayıcıdan gelir.
// Süreli pozlar son karede durur. Döngülü pozlar (spin, invite) çağrıldıkça sürer.



/** t, [a, b] aralığında 0'dan 1'e ilerler. */
const span = (t, a, b) => clamp((t - a) / (b - a));
const easeOut = (u) => 1 - Math.pow(1 - u, 3);
const easeIn = (u) => u * u;
/** İki ondalığa yuvarlar. Sondaki + 0, eksi sıfırı sıfıra çevirir. */
const r2 = (n) => Math.round(n * 100) / 100 + 0;

/** Pozların son (durağan) hali. */
const POSES = {
    calm: { eyes: "open", mouth: "smile", blush: 0.4 },
    hello: { eyes: "open", mouth: "smile", blush: 0.4 },
    invite: { eyes: "wide", brows: "up", mouth: "smile", look: [0, 0.6] },
    spin: { eyes: "wide", mouth: "wow", look: [0, 0] },
    hold: { eyes: "wide", brows: "up", mouth: "small", mouthOpen: 0.8 },
    win: { eyes: "happy", mouth: "grin", blush: 1, star: { x: 79, y: 24, r: 11, a: 1, rot: 0 } },
    gift: { eyes: "happy", mouth: "smile", blush: 0.8, star: { x: 79, y: 24, r: 9, a: 1, rot: 0 } },
    none: { eyes: "open", mouth: "rest" },
    rest: { eyes: "closed", mouth: "rest" },
};

/** Süreli pozların uzunluğu (ms). Listede olmayan poz ya durağandır ya döngülüdür. */
const POSE_DURATION = { hello: 900, win: 1100, gift: 1000, none: 1200 };

/** Kare kare sürmesi gereken, bitişi olmayan pozlar. */
const LOOPING = { spin: true, invite: true };

/** @returns {number} ms. Durağan poz 0, döngülü poz Infinity. */
function poseDuration(name) {
    if (LOOPING[name]) return Infinity;
    return POSE_DURATION[name] || 0;
}

const base = (name) => {
    const p = POSES[name] || POSES.calm;
    const s = { ...p };
    if (p.look) s.look = [...p.look];
    if (p.star) s.star = { ...p.star };
    return s;
};

/** Yere iniş: düşme, ezilme, hafif uzama, oturma. u = 0..1. */
function landing(t, fallEnd, squashEnd, stretchEnd, end, airFrom) {
    const air = t < fallEnd ? airFrom * (1 - easeIn(span(t, 0, fallEnd))) : 0;
    let sq = 1;
    if (t < fallEnd) sq = lerp(1.05, 1, span(t, 0, fallEnd));
    else if (t < squashEnd) sq = lerp(1, 0.86, easeOut(span(t, fallEnd, squashEnd)));
    else if (t < stretchEnd) sq = lerp(0.86, 1.06, easeOut(span(t, squashEnd, stretchEnd)));
    else sq = lerp(1.06, 1, easeOut(span(t, stretchEnd, end)));
    return { air: r2(air), sq: r2(sq) };
}

/** Zıplama: yukarı çıkış, iniş, kısa ezilme. */
function hop(t, upEnd, downEnd, settleEnd, peak) {
    if (t <= 0) return { air: 0, sq: 1 };
    if (t < downEnd) {
        const u = span(t, 0, downEnd);
        const air = peak * 4 * u * (1 - u);
        const sq = t < upEnd ? lerp(0.94, 1.08, easeOut(span(t, 0, upEnd))) : lerp(1.08, 1, span(t, upEnd, downEnd));
        return { air: r2(air), sq: r2(sq) };
    }
    const u = span(t, downEnd, settleEnd);
    const sq = u < 0.4 ? lerp(1, 0.9, u / 0.4) : lerp(0.9, 1, easeOut((u - 0.4) / 0.6));
    return { air: 0, sq: r2(sq) };
}

/**
 * Pozun tMs anındaki rig durumu.
 * @param {string} name POSES anahtarı. Tanınmayan ad "calm" sayılır.
 * @param {number} tMs pozun başlangıcından beri geçen süre
 */
function poseAt(name, tMs = 0) {
    const t = Number.isFinite(tMs) ? Math.max(0, tMs) : 0;
    const s = base(name);
    switch (name) {
        case "hello": {
            // Yukarıdan iner, ezilir, toparlanır. Sonda göz kırpar ve sakin haline oturur.
            Object.assign(s, landing(Math.min(t, 900), 360, 500, 680, 900, 14));
            const wink = t < 560 ? 0 : t < 640 ? span(t, 560, 640) : t < 800 ? 1 : 1 - span(t, 800, 900);
            if (wink > 0) s.wink = r2(wink);
            if (t >= 560 && t < 860) s.mouth = "grin";
            if (t < 360) s.eyes = "wide";
            return s;
        }
        case "invite": {
            // Sakin bekleyiş: ara sıra göz kırpar, hafifçe solur.
            const cycle = t % 3600;
            const blink = cycle > 3400 ? 1 - Math.abs(span(cycle, 3400, 3600) * 2 - 1) : 0;
            if (blink > 0) s.blink = r2(blink);
            s.sq = r2(1 + 0.015 * Math.sin((t / 1800) * Math.PI * 2));
            return s;
        }
        case "spin": {
            // Çarkı gözüyle izler, gövdesi hafif titreşir.
            const a = (t / 600) * Math.PI * 2;
            s.look = [r2(0.8 * Math.cos(a)), r2(0.8 * Math.sin(a))];
            s.wobble = 0.3;
            s.t = r2(t / 1000);
            return s;
        }
        case "win": {
            Object.assign(s, hop(Math.min(t, 1100), 260, 620, 900, 16));
            const grow = easeOut(span(t, 120, 620));
            s.star = { x: 79, y: 24, r: r2(11 * grow), a: 1, rot: r2(30 * (1 - grow)) };
            return s;
        }
        case "gift": {
            Object.assign(s, hop(Math.min(t, 1000), 220, 520, 780, 9));
            const wink = t < 300 ? 0 : t < 380 ? span(t, 300, 380) : t < 820 ? 1 : 1 - span(t, 820, 1000);
            if (wink > 0) s.wink = r2(wink);
            const grow = easeOut(span(t, 100, 560));
            s.star = { x: 79, y: 24, r: r2(9 * grow), a: 1, rot: r2(24 * (1 - grow)) };
            return s;
        }
        case "none": {
            // Kısa bir hayal kırıklığı, sonra toparlanıp dinlenir.
            if (t < 700) {
                const u = easeOut(span(t, 0, 220));
                s.brows = "worry";
                s.mouth = "flat";
                s.look = [0, 0.6];
                s.tilt = r2(-6 * u);
                s.sq = r2(lerp(1, 0.96, u));
                return s;
            }
            const u = easeOut(span(t, 700, 1200));
            s.tilt = r2(-6 * (1 - u));
            s.sq = r2(lerp(0.96, 1, u));
            if (t < 950) {
                s.brows = "worry";
                s.mouth = "flat";
            }
            return s;
        }
        default:
            return s;
    }
}

/** Azaltılmış hareket: pozun durağan hali. Süreli pozda son kare, döngülü pozda hareketsiz temel hal. */
function staticPose(name) {
    if (LOOPING[name]) return base(name);
    return poseAt(name, poseDuration(name));
}

G.Damla = { svg: damlaSvg, poseAt: poseAt, staticPose: staticPose, poseDuration: poseDuration, POSES: POSES, C: C };
})(typeof globalThis !== "undefined" ? globalThis : window);
