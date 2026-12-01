const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
const yearLabel = document.querySelector("#current-year");

if (yearLabel) {
  yearLabel.textContent = new Date().getFullYear();
}

if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Abrir menu" : "Fechar menu");
    navLinks.classList.toggle("is-open", !isOpen);
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Abrir menu");
      navLinks.classList.remove("is-open");
    });
  });
}

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

function createGalleryPlaceholder(gallery, title, description) {
  const placeholder = makeElement("div", "gallery-placeholder");
  placeholder.setAttribute("role", "img");
  placeholder.setAttribute("aria-label", `${title}. ${description} Adicione imagens à pasta assets/projects/${gallery.dataset.gallery}.`);

  const eyebrow = makeElement("span", "gallery-placeholder__eyebrow", "ESTUDO DE CASO");
  const heading = makeElement("span", "gallery-placeholder__title", title);
  const note = makeElement(
    "span",
    "gallery-placeholder__note",
    `Adicione imagens em assets/projects/${gallery.dataset.gallery}/ e execute npm run build.`
  );
  placeholder.append(eyebrow, heading, note);
  gallery.append(placeholder);

  const toolbar = makeElement("div", "case-gallery__toolbar");
  toolbar.append(makeElement("span", "gallery-caption", "GALERIA DO PROJETO"));
  toolbar.append(makeElement("span", "gallery-counter", "Imagens em breve"));
  gallery.append(toolbar);
}

function renderGallery(gallery, files) {
  const title = gallery.dataset.title || gallery.dataset.gallery;
  const description = gallery.dataset.description || `Imagens do projeto ${title}.`;

  if (!Array.isArray(files) || files.length === 0) {
    createGalleryPlaceholder(gallery, title, description);
    return;
  }

  const safeFiles = files.filter((file) => typeof file === "string" && !file.startsWith("/") && !file.includes(".."));
  if (safeFiles.length === 0) {
    createGalleryPlaceholder(gallery, title, description);
    return;
  }

  const main = makeElement("figure", "case-gallery__main");
  const mainImage = makeElement("img");
  mainImage.src = safeFiles[0];
  mainImage.alt = `${title} — ${description}`;
  mainImage.loading = "lazy";
  mainImage.decoding = "async";
  mainImage.addEventListener("error", () => {
    gallery.replaceChildren();
    createGalleryPlaceholder(gallery, title, description);
  }, { once: true });
  main.append(mainImage);
  gallery.append(main);

  const toolbar = makeElement("div", "case-gallery__toolbar");
  toolbar.append(makeElement("span", "gallery-caption", "GALERIA DO PROJETO"));
  const counter = makeElement("span", "gallery-counter", `1 / ${safeFiles.length}`);
  toolbar.append(counter);
  gallery.append(toolbar);

  if (safeFiles.length < 2) return;

  const thumbnails = makeElement("div", "case-gallery__thumbs");
  thumbnails.setAttribute("role", "group");
  thumbnails.setAttribute("aria-label", `Imagens do projeto ${title}`);

  safeFiles.forEach((src, index) => {
    const thumbnail = makeElement("button", "gallery-thumb");
    thumbnail.type = "button";
    thumbnail.setAttribute("aria-label", `Exibir imagem ${index + 1} de ${safeFiles.length} do projeto ${title}`);
    thumbnail.setAttribute("aria-pressed", String(index === 0));

    const image = makeElement("img");
    image.src = src;
    image.alt = "";
    image.loading = "lazy";
    image.decoding = "async";
    thumbnail.append(image);

    thumbnail.addEventListener("click", () => {
      mainImage.src = src;
      mainImage.alt = `${title} — imagem ${index + 1} de ${safeFiles.length}`;
      counter.textContent = `${index + 1} / ${safeFiles.length}`;
      thumbnails.querySelectorAll("button").forEach((button, buttonIndex) => {
        button.setAttribute("aria-pressed", String(buttonIndex === index));
      });
    });
    thumbnails.append(thumbnail);
  });

  gallery.append(thumbnails);
}

const galleries = document.querySelectorAll("[data-gallery]");
galleries.forEach((gallery) => {
  const files = window.PROJECT_GALLERIES?.[gallery.dataset.gallery];
  renderGallery(gallery, files);
});

const projectCases = document.querySelectorAll(".case-list .case-study");
projectCases.forEach((project) => {
  project.addEventListener("toggle", () => {
    if (!project.open) return;
    projectCases.forEach((otherProject) => {
      if (otherProject !== project && otherProject.open) otherProject.open = false;
    });
  });
});

const revealElements = document.querySelectorAll(".recognition-card, .technology-group, .journey-timeline li");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if ("IntersectionObserver" in window && !prefersReducedMotion) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 }
  );
  revealElements.forEach((element) => {
    element.classList.add("reveal");
    revealObserver.observe(element);
  });
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
}

/* ==========================================================
   Interações: progresso, nav ativa, texto animado, contadores,
   filtro, lightbox, copiar e-mail, voltar ao topo
   ========================================================== */
(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const header = document.querySelector(".site-header");
  const progress = document.getElementById("scroll-progress");
  const toTop = document.getElementById("to-top");

  // Progresso de leitura, sombra do cabeçalho e botão de topo
  let ticking = false;
  const onScroll = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
    header?.classList.toggle("is-scrolled", y > 8);
    toTop?.classList.toggle("is-visible", y > 700);
    ticking = false;
  };
  window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
  toTop?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }));

  // Link ativo no menu conforme a seção visível
  const links = [...document.querySelectorAll(".nav-links a[href^='#']")];
  const sections = links.map((l) => document.querySelector(l.getAttribute("href"))).filter(Boolean);
  if ("IntersectionObserver" in window && sections.length) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((l) => l.classList.toggle("is-active", l.getAttribute("href") === `#${e.target.id}`));
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach((s) => spy.observe(s));
  }

  // Texto digitado no hero
  const typed = document.getElementById("typed-text");
  if (typed && !reduceMotion) {
    let words = [];
    try { words = JSON.parse(typed.dataset.words || "[]"); } catch (_) {}
    if (words.length > 1) {
      let w = 0, c = words[0].length, deleting = true;
      const tick = () => {
        const word = words[w];
        typed.textContent = word.slice(0, c);
        let delay = deleting ? 38 : 70;
        if (!deleting && c === word.length) { deleting = true; delay = 1800; }
        else if (deleting && c === 0) { deleting = false; w = (w + 1) % words.length; delay = 350; }
        c += deleting ? -1 : 1;
        if (deleting && c < 0) c = 0;
        setTimeout(tick, delay);
      };
      setTimeout(tick, 2200);
    }
  }

  // Contadores animados
  const counters = document.querySelectorAll("[data-count]");
  const runCounter = (el) => {
    const target = Number(el.dataset.count);
    if (reduceMotion || !target) return;
    const start = performance.now(), dur = 1100;
    const step = (now) => {
      const t = Math.min((now - start) / dur, 1);
      el.textContent = String(Math.round(target * (1 - Math.pow(1 - t, 3))));
      if (t < 1) requestAnimationFrame(step);
    };
    el.textContent = "0";
    requestAnimationFrame(step);
  };
  if ("IntersectionObserver" in window) {
    const co = new IntersectionObserver((entries, o) => entries.forEach((e) => { if (e.isIntersecting) { runCounter(e.target); o.unobserve(e.target); } }), { threshold: 0.6 });
    counters.forEach((el) => co.observe(el));
  }

  // Escalonamento da revelação e linha do tempo
  document.querySelectorAll(".technology-groups .technology-group, .journey-timeline li, .recognition-inner .recognition-card").forEach((el, i) => {
    el.style.transitionDelay = `${(i % 6) * 90}ms`;
  });
  const timeline = document.querySelector(".journey-timeline");
  if (timeline) {
    if ("IntersectionObserver" in window && !reduceMotion) {
      const to = new IntersectionObserver((entries, o) => entries.forEach((e) => { if (e.isIntersecting) { timeline.classList.add("is-drawn"); o.unobserve(timeline); } }), { threshold: 0.2 });
      to.observe(timeline);
    } else timeline.classList.add("is-drawn");
  }

  // Filtro de projetos
  const chips = [...document.querySelectorAll(".chip[data-filter]")];
  const cases = [...document.querySelectorAll(".case-study[data-categories]")];
  const status = document.getElementById("filter-status");
  const totalLabel = document.querySelector(".chip-count");
  if (totalLabel) totalLabel.textContent = `(${cases.length})`;
  const applyFilter = (key) => {
    let visible = 0;
    cases.forEach((c) => {
      const match = key === "todos" || c.dataset.categories.split(" ").includes(key);
      c.hidden = !match;
      if (!match) c.open = false; else visible++;
    });
    chips.forEach((chip) => {
      const on = chip.dataset.filter === key;
      chip.classList.toggle("is-active", on);
      chip.setAttribute("aria-pressed", String(on));
    });
    if (status) status.textContent = key === "todos" ? "" : `${visible} ${visible === 1 ? "projeto" : "projetos"} neste tema.`;
  };
  chips.forEach((chip) => chip.addEventListener("click", () => applyFilter(chip.dataset.filter)));

  // Abrir o projeto indicado no hash (#orion, #laia, ...)
  const openFromHash = () => {
    const target = cases.find((c) => `#${c.id}` === location.hash);
    if (target) { applyFilter("todos"); target.open = true; }
  };
  window.addEventListener("hashchange", openFromHash);
  openFromHash();

  // Lightbox
  const lb = document.getElementById("lightbox");
  if (lb) {
    const img = lb.querySelector("img"), cap = lb.querySelector("figcaption");
    const prev = lb.querySelector(".lightbox__nav--prev"), next = lb.querySelector(".lightbox__nav--next");
    let list = [], index = 0, title = "", opener = null;
    const show = () => {
      img.src = list[index];
      img.alt = `${title} — imagem ${index + 1} de ${list.length}`;
      cap.textContent = `${title} · ${index + 1} / ${list.length}`;
      prev.hidden = next.hidden = list.length < 2;
    };
    const close = () => { lb.hidden = true; document.body.style.overflow = ""; opener?.focus(); };
    const step = (d) => { index = (index + d + list.length) % list.length; show(); };
    document.addEventListener("click", (e) => {
      const target = e.target.closest(".case-gallery__main img");
      if (!target) return;
      const gallery = target.closest("[data-gallery]");
      list = (window.PROJECT_GALLERIES?.[gallery.dataset.gallery] || []).filter((f) => typeof f === "string");
      if (!list.length) return;
      const found = list.indexOf(target.getAttribute("src"));
      index = found >= 0 ? found : 0;
      title = gallery.dataset.title || gallery.dataset.gallery;
      opener = target;
      show();
      lb.hidden = false;
      document.body.style.overflow = "hidden";
      lb.querySelector(".lightbox__close").focus();
    });
    lb.querySelector(".lightbox__close").addEventListener("click", close);
    prev.addEventListener("click", () => step(-1));
    next.addEventListener("click", () => step(1));
    lb.addEventListener("click", (e) => { if (e.target === lb) close(); });
    document.addEventListener("keydown", (e) => {
      if (lb.hidden) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft" && list.length > 1) step(-1);
      if (e.key === "ArrowRight" && list.length > 1) step(1);
    });
  }

  // Copiar e-mail
  const toast = document.getElementById("toast");
  let toastTimer;
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      let ok = false;
      try { await navigator.clipboard.writeText(btn.dataset.copy); ok = true; } catch (_) {}
      if (!toast) return;
      toast.textContent = ok ? "E-mail copiado" : "Não foi possível copiar";
      toast.classList.add("is-visible");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2000);
    });
  });
})();

/* Spotlight que segue o ponteiro */
(() => {
  if (window.matchMedia("(hover: none)").matches) return;
  document.addEventListener("pointermove", (e) => {
    const el = e.target.closest?.(".case-study, .recognition-card");
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  }, { passive: true });
})();
