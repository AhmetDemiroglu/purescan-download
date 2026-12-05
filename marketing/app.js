/* PureScan Cosmetics tanıtım sayfası: dil, menü, SSS, mağaza düğmeleri, belirme. */
(function () {
  "use strict";
  const I18N = window.I18N || {};
  const LANGS = ["tr", "en"];
  const STORE_KEY = "psc_lang";
  // Mağaza tıklamaları kök sayfadaki sayaçtan geçer (kaynak: MARKETING).
  // Sayaç ülke kodu olmayan mağaza bağlantısına yönlendirir, App Store kullanıcının kendi ülkesinde açılır.
  const TRACK = "https://purescan-be234.web.app";
  const STORE = { ios: TRACK + "/go/ios?c=MARKETING", android: TRACK + "/go/android?c=MARKETING" };

  const resolve = (path, obj) => path.split(".").reduce((a, k) => (a == null ? a : a[k]), obj);
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
  };
  function detectLang() {
    const q = new URLSearchParams(location.search).get("lang");
    if (q && LANGS.includes(q)) return q;
    const saved = store.get(STORE_KEY);
    if (saved && LANGS.includes(saved)) return saved;
    const list = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || "en"];
    for (const n of list) { const c = String(n).toLowerCase().slice(0, 2); if (LANGS.includes(c)) return c; }
    return "en";
  }

  const APPLE_SVG = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/></svg>';
  const PLAY_SVG = '<svg viewBox="0 0 512 512" aria-hidden="true"><path fill="#34a853" d="M325.3 234.3 104.6 13l280.8 161.2-60.1 60.1z"/><path fill="#ea4335" d="M104.6 13c-7.4 3.9-12.4 11-12.4 20.3v445.4c0 9.3 5 16.4 12.4 20.3L325.3 277.7 104.6 13z"/><path fill="#fbbc04" d="M453.4 256c0-8.1-4.3-15.6-11.6-19.6l-56.4-32.5-63.3 63.4 63.3 63.4 57-32.9c7-4 10.9-11.2 11.6-19.4z"/><path fill="#4285f4" d="M104.6 499 385.4 337.6l-60.1-60.1L104.6 499z"/></svg>';
  function renderStores(dict) {
    const play = '<a class="store-badge" href="' + STORE.android + '" target="_blank" rel="noopener" aria-label="Google Play">' + PLAY_SVG + '<span lang="en"><small>Get it on</small><strong>Google Play</strong></span></a>';
    const ios = STORE.ios
      ? '<a class="store-badge" href="' + STORE.ios + '" target="_blank" rel="noopener" aria-label="App Store">' + APPLE_SVG + '<span lang="en"><small>Download on the</small><strong>App Store</strong></span></a>'
      : '<span class="store-badge store-badge-soon" aria-disabled="true">' + APPLE_SVG + "<span><small>" + (dict.soon || "Coming soon") + "</small><strong>App Store</strong></span></span>";
    document.querySelectorAll("[data-stores]").forEach((el) => (el.innerHTML = play + ios));
  }

  const PLUS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  function renderFaq(dict) {
    const list = document.getElementById("faqList");
    if (!list) return;
    list.innerHTML = ((dict.faq && dict.faq.items) || []).map((it, i) =>
      '<div class="faq-item reveal"><button class="faq-q" type="button" aria-expanded="false" aria-controls="faq-a-' + i + '"><span>' + it.q + "</span>" + PLUS + "</button>" +
      '<div class="faq-a" id="faq-a-' + i + '" role="region"><div class="faq-a-inner"><p>' + it.a + "</p></div></div></div>").join("");
    list.querySelectorAll(".faq-q").forEach((btn) => btn.addEventListener("click", () => {
      const item = btn.parentElement, open = !item.classList.contains("open");
      list.querySelectorAll(".faq-item").forEach((x) => { x.classList.remove("open"); x.querySelector(".faq-q").setAttribute("aria-expanded", "false"); });
      if (open) { item.classList.add("open"); btn.setAttribute("aria-expanded", "true"); }
    }));
    observeReveals(list);
  }

  function applyLang(lang, user) {
    const dict = I18N[lang];
    if (!dict) return;
    window.__psLang = lang;
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const val = resolve(el.getAttribute("data-i18n"), dict);
      if (typeof val === "string") el.innerHTML = val;
    });
    const m = dict.meta || {};
    const ogImg = "https://purescan.septimuslab.com/assets/og/og-" + lang + ".png";
    const url = "https://purescan.septimuslab.com/marketing/" + (lang === "tr" ? "" : "?lang=" + lang);
    const set = (sel, attr, val) => { const el = document.querySelector(sel); if (el && val != null) el.setAttribute(attr, val); };
    if (m.title) document.title = m.title;
    set('meta[name="description"]', "content", m.desc);
    set('meta[property="og:title"]', "content", m.title);
    set('meta[property="og:description"]', "content", m.desc);
    set('meta[property="og:image"]', "content", ogImg);
    set('meta[property="og:url"]', "content", url);
    set('meta[property="og:locale"]', "content", lang === "tr" ? "tr_TR" : "en_US");
    set('meta[name="twitter:title"]', "content", m.title);
    set('meta[name="twitter:description"]', "content", m.desc);
    set('meta[name="twitter:image"]', "content", ogImg);
    set('link[rel="canonical"]', "href", url);
    document.querySelectorAll("[data-shot]").forEach((img) => { img.src = "../assets/screens/" + lang + "/" + img.getAttribute("data-shot") + ".webp"; });
    const lina = document.getElementById("cornerLina");
    if (lina && dict.mascot) lina.setAttribute("aria-label", dict.mascot.label);
    renderStores(dict);
    renderFaq(dict);
    document.querySelectorAll(".lang-flag").forEach((b) => {
      const on = b.getAttribute("data-lang") === lang;
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    if (user) store.set(STORE_KEY, lang); // yalnız elle seçilen dil kalıcı olur
    document.dispatchEvent(new CustomEvent("ps:lang", { detail: { lang } }));
  }

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let io = null;
  function observeReveals(root) {
    const els = (root || document).querySelectorAll(".reveal:not(.visible)");
    if (reduce || !("IntersectionObserver" in window)) return els.forEach((el) => el.classList.add("visible"));
    if (!io) io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); } }), { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
    els.forEach((el) => io.observe(el));
  }

  const nav = document.getElementById("nav");
  const onScroll = () => nav && nav.classList.toggle("scrolled", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  const burger = document.getElementById("navBurger");
  if (burger && nav) {
    burger.addEventListener("click", () => { const open = nav.classList.toggle("menu-open"); burger.setAttribute("aria-expanded", open ? "true" : "false"); });
    document.querySelectorAll(".nav-mobile a").forEach((a) => a.addEventListener("click", () => { nav.classList.remove("menu-open"); burger.setAttribute("aria-expanded", "false"); }));
  }
  document.querySelectorAll(".lang-flag").forEach((btn) => btn.addEventListener("click", () => applyLang(btn.getAttribute("data-lang"), true)));

  applyLang(detectLang());
  observeReveals(document);
})();
