/* Portfólio — interações: menu, comparador antes/depois, filtros, estudo de caso com abas,
   galeria com visualizador, copiar e-mail e seção ativa no menu. Sem dependências. */
(() => {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- menu móvel ---------- */
  const menu = $(".menu"), nav = $("#nav");
  const closeMenu = () => { nav.classList.remove("is-open"); menu.setAttribute("aria-expanded", "false"); };
  menu?.addEventListener("click", () => {
    const open = !nav.classList.contains("is-open");
    nav.classList.toggle("is-open", open);
    menu.setAttribute("aria-expanded", String(open));
  });
  $$("#nav a").forEach((a) => a.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && nav.classList.contains("is-open")) { closeMenu(); menu.focus(); } });

  /* ---------- seção ativa no menu ---------- */
  const links = $$("#nav a[href^='#']");
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      links.forEach((a) => a.toggleAttribute("aria-current", a.getAttribute("href") === "#" + en.target.id));
      links.forEach((a) => a.hasAttribute("aria-current") && a.setAttribute("aria-current", "true"));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  ["inicio", "projetos", "reconhecimento", "metodo", "trajetoria", "contato"].forEach((id) => { const s = document.getElementById(id); if (s) spy.observe(s); });

  /* ---------- comparador antes/depois ---------- */
  const cmp = $("#compare"), range = $("#compare-range");
  if (cmp && range) {
    const set = (v) => cmp.style.setProperty("--pos", v + "%");
    range.addEventListener("input", () => set(range.value));
    // um leve aceno inicial mostra que dá para arrastar (desligado com movimento reduzido)
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      let t0, touched = false;
      range.addEventListener("pointerdown", () => { touched = true; }, { once: true });
      const io = new IntersectionObserver(([en]) => {
        if (!en.isIntersecting) return; io.disconnect();
        const tick = (t) => {
          if (touched) return;
          t0 ??= t; const k = Math.min((t - t0) / 1600, 1);
          const v = 52 + Math.sin(k * Math.PI * 2) * 16 * (1 - k);
          set(v.toFixed(1)); range.value = Math.round(v);
          if (k < 1) requestAnimationFrame(tick);
        };
        setTimeout(() => requestAnimationFrame(tick), 600);
      }, { threshold: .6 });
      io.observe(cmp);
    }
  }

  /* ---------- filtros ---------- */
  const filterBtns = $$(".filters button"), cards = $$(".project"), status = $("#filter-status");
  const applyFilter = (f) => {
    let n = 0;
    cards.forEach((c) => { const show = f === "todos" || c.dataset.categories.split(" ").includes(f); c.hidden = !show; if (show) n++; });
    filterBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filter === f)));
    status.textContent = f === "todos" ? "" : `${n} ${n === 1 ? "projeto" : "projetos"} em ${$(`.filters [data-filter="${f}"]`).textContent.toLowerCase()}.`;
  };
  filterBtns.forEach((b) => b.addEventListener("click", () => applyFilter(b.dataset.filter)));

  /* ---------- estudo de caso ---------- */
  const dlg = $("#case-dialog"), body = $(".sheet-dialog__body", dlg);
  const order = $$(".case", dlg).map((a) => a.dataset.case);
  let current = null, opener = null;

  const selectTab = (art, btn, focus) => {
    $$("[role=tab]", art).forEach((b) => {
      const on = b === btn;
      b.setAttribute("aria-selected", String(on)); b.tabIndex = on ? 0 : -1;
      $("#" + b.getAttribute("aria-controls"), art).hidden = !on;
    });
    if (focus) btn.focus();
    const tabs = $(".tabs", art);
    if (tabs.getBoundingClientRect().top <= body.getBoundingClientRect().top + 2) body.scrollTop = tabs.offsetTop - 4;
    if (btn.id.endsWith("-imagens")) renderGallery(art);
  };
  $$(".case", dlg).forEach((art) => {
    const tabs = $$("[role=tab]", art);
    tabs.forEach((b, i) => {
      b.addEventListener("click", () => selectTab(art, b));
      b.addEventListener("keydown", (e) => {
        const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (k) { e.preventDefault(); selectTab(art, tabs[(i + k + tabs.length) % tabs.length], true); }
        if (e.key === "Home") { e.preventDefault(); selectTab(art, tabs[0], true); }
        if (e.key === "End") { e.preventDefault(); selectTab(art, tabs[tabs.length - 1], true); }
      });
    });
  });

  const show = (id, pushHash = true) => {
    const art = $(`.case[data-case="${id}"]`, dlg); if (!art) return;
    $$(".case", dlg).forEach((a) => { a.hidden = a !== art; });
    selectTab(art, $("[role=tab]", art));
    current = id; body.scrollTop = 0;
    if (!dlg.open) { dlg.showModal(); document.body.classList.add("is-locked"); }
    $("h2", art).setAttribute("tabindex", "-1"); $("h2", art).focus({ preventScroll: true });
    if (pushHash && location.hash !== "#" + id) history.pushState(null, "", "#" + id);
  };
  const close = () => { if (dlg.open) dlg.close(); };
  dlg.addEventListener("close", () => {
    document.body.classList.remove("is-locked");
    if (order.includes(location.hash.slice(1))) history.pushState(null, "", location.pathname + location.search + "#projetos");
    (opener || $(`[data-open="${current}"]`))?.focus({ preventScroll: true });
    opener = null;
  });
  dlg.addEventListener("click", (e) => { if (e.target === dlg) close(); });
  $("[data-close]", dlg).addEventListener("click", close);
  $$("[data-step]", dlg).forEach((b) => b.addEventListener("click", () => {
    const i = order.indexOf(current), j = (i + +b.dataset.step + order.length) % order.length; show(order[j]);
  }));
  $$("[data-open]").forEach((b) => b.addEventListener("click", () => { opener = b; show(b.dataset.open); }));

  const fromHash = () => { const id = location.hash.slice(1); if (order.includes(id)) show(id, false); else close(); };
  window.addEventListener("popstate", fromHash);
  if (order.includes(location.hash.slice(1))) fromHash();

  /* ---------- galeria + visualizador ---------- */
  const viewer = $("#viewer"), vImg = $("img", viewer), vCap = $("figcaption", viewer);
  let vList = [], vIdx = 0, vTitle = "";
  const vShow = (i) => { vIdx = (i + vList.length) % vList.length; vImg.src = vList[vIdx]; vImg.alt = `${vTitle}, imagem ${vIdx + 1} de ${vList.length}`; vCap.textContent = `${vTitle} · ${vIdx + 1} de ${vList.length}`; };
  function renderGallery(art) {
    const g = $(".gallery", art); if (!g || g.dataset.ready) return;
    const files = (window.PROJECT_GALLERIES || {})[g.dataset.gallery] || [];
    g.dataset.ready = "1";
    if (!files.length) { g.innerHTML = '<p class="gallery__empty">As imagens deste projeto ainda não foram publicadas.</p>'; return; }
    files.forEach((src, i) => {
      const b = document.createElement("button"); b.type = "button";
      b.setAttribute("aria-label", `Ampliar imagem ${i + 1} de ${files.length} de ${g.dataset.title}`);
      const im = document.createElement("img"); im.src = src; im.alt = ""; im.loading = "lazy"; im.decoding = "async";
      b.append(im); g.append(b);
      b.addEventListener("click", () => { vList = files; vTitle = g.dataset.title; vShow(i); viewer.showModal(); });
    });
  }
  $$("[data-vstep]", viewer).forEach((b) => b.addEventListener("click", () => vShow(vIdx + +b.dataset.vstep)));
  $("[data-vclose]", viewer).addEventListener("click", () => viewer.close());
  viewer.addEventListener("click", (e) => { if (e.target === viewer) viewer.close(); });
  viewer.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") vShow(vIdx + 1); if (e.key === "ArrowLeft") vShow(vIdx - 1); });

  /* ---------- copiar e-mail ---------- */
  const toast = $("#toast"); let tt;
  const say = (msg) => { toast.textContent = msg; toast.classList.add("is-on"); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove("is-on"), 2200); };
  $$("[data-copy]").forEach((b) => b.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); say("E-mail copiado."); }
    catch { say("Não foi possível copiar. Selecione o e-mail e copie manualmente."); }
  }));
})();
