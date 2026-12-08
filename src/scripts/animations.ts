import { animate, createTimeline, onScroll, splitText, stagger, svg } from "animejs";

const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const root = document.documentElement;
const $$ = <T extends Element = HTMLElement>(q: string, el: ParentNode = document) =>
  [...el.querySelectorAll<T>(q)];

/** Ejecuta fn una sola vez cuando el elemento entra en pantalla. */
const onView = (el: Element, fn: () => void, threshold = 0.1) => {
  const o = new IntersectionObserver(
    ([e]) => {
      if (!e.isIntersecting) return;
      o.disconnect();
      fn();
    },
    { threshold, rootMargin: "0px 0px -5% 0px" },
  );
  o.observe(el);
};

/** Pausa animaciones en bucle mientras su contenedor está fuera de pantalla (ahorra CPU/GPU). */
type Playable = { play: () => unknown; pause: () => unknown };
const whileVisible = (el: Element | null, anims: Playable[]) => {
  if (!el || !anims.length) return;
  new IntersectionObserver(([e]) => anims.forEach((a) => (e.isIntersecting ? a.play() : a.pause()))).observe(el);
};

/* =========================================================================
   Funciones que no dependen del movimiento (siempre activas)
   ========================================================================= */

// --- Tema claro / oscuro ---
const prefersLight = window.matchMedia("(prefers-color-scheme: light)");
const currentTheme = () =>
  (root.dataset.theme as "light" | "dark" | undefined) ?? (prefersLight.matches ? "light" : "dark");
document.querySelector("[data-theme-toggle]")?.addEventListener("click", () => {
  const next = currentTheme() === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  try {
    localStorage.setItem("theme", next);
  } catch {}
  if (!reduce) animate("[data-theme-icon]", { rotate: [-90, 0], scale: [0.5, 1], duration: 500, ease: "outBack" });
});

// --- Sección activa en el menú ---
const links = $$<HTMLAnchorElement>("[data-nav]");
const spy = new IntersectionObserver(
  (entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      links.forEach((l) => l.toggleAttribute("aria-current", l.hash === `#${e.target.id}`));
    }
  },
  { rootMargin: "-40% 0px -55% 0px" },
);
links.forEach((l) => {
  const s = document.querySelector(l.hash);
  if (s) spy.observe(s);
});

// --- Brillo de tarjetas que sigue al cursor ---
$$(".spot").forEach((el) => {
  el.addEventListener("pointermove", (ev) => {
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${ev.clientX - r.left}px`);
    el.style.setProperty("--my", `${ev.clientY - r.top}px`);
  });
});

// --- Email ofuscado: se arma en el cliente para evitar scrapers ---
$$<HTMLAnchorElement>("[data-email]").forEach((a) => {
  const addr = `${a.dataset.user}@${a.dataset.domain}`;
  a.href = `mailto:${addr}`;
  const label = a.querySelector("span");
  if (label) label.textContent = addr;
});

// --- Habilidades: pestañas por categoría (solo en escritorio) ---
const tabs = document.querySelector<HTMLElement>("[data-tabs]");
if (tabs) {
  tabs.hidden = false;
  const desktop = window.matchMedia("(min-width: 1024px)");
  const buttons = $$<HTMLButtonElement>("[data-tab]", tabs);
  const panels = $$("[data-panel]");
  const indicator = tabs.querySelector<HTMLElement>("[data-tab-indicator]");
  const progress = tabs.querySelector<HTMLElement>("[data-tab-progress]");
  const AUTO_MS = 5000;
  let auto = !reduce; // el avance automático se apaga al interactuar
  let timer: Playable | null = null;
  let visible = false;
  const current = () => buttons.findIndex((b) => b.getAttribute("aria-selected") === "true");

  const moveIndicator = (btn: HTMLElement, instant = false) => {
    if (!indicator) return;
    const params = { translateY: btn.offsetTop, height: btn.offsetHeight };
    if (instant || reduce) {
      indicator.style.transform = `translateY(${params.translateY}px)`;
      indicator.style.height = `${params.height}px`;
    } else animate(indicator, { ...params, duration: 500, ease: "outElastic(1, .7)" });
  };

  const startTimer = () => {
    timer?.pause();
    if (!auto || !visible || !desktop.matches || !progress) return;
    timer = animate(progress, {
      scaleX: [0, 1],
      duration: AUTO_MS,
      ease: "linear",
      onComplete: () => select(buttons[(current() + 1) % buttons.length].dataset.tab!),
    });
  };
  const stopAuto = () => {
    auto = false;
    timer?.pause();
    if (progress) progress.style.transform = "scaleX(0)";
  };

  const animatePanel = (panel: HTMLElement) => {
    const icon = panel.querySelector("[data-panel-icon]");
    const strokes = svg.createDrawable($$<SVGGeometryElement>("[data-panel-icon] svg > *", panel));
    const tl = createTimeline({ defaults: { ease: "outExpo" } });
    tl.add(panel, { opacity: [0, 1], translateY: [12, 0], duration: 400 })
      .add(icon!, { scale: [0.5, 1], rotate: [-20, 0], duration: 700, ease: "outBack(2)" }, 0)
      .add(strokes, { draw: ["0 0", "0 1"], duration: 700, ease: "inOutQuad" }, 100)
      .add($$("[data-panel-title], [data-panel-blurb]", panel), { opacity: [0, 1], translateY: ["100%", "0%"], duration: 600, delay: stagger(80) }, 80)
      .add($$("[data-skill-line]", panel), { scaleX: [0, 1], duration: 700, delay: stagger(35), ease: "outQuart" }, 150)
      .add($$("[data-skill-dot]", panel), { scale: [0, 1], duration: 500, delay: stagger(35), ease: "outBack(3)" }, 200)
      .add($$("[data-skill-item] > span:nth-child(2)", panel), { opacity: [0, 1], translateX: [-10, 0], duration: 500, delay: stagger(35) }, 200);
    const glow = panel.querySelector("[data-panel-glow]");
    if (glow) animate(glow, { translateX: [0, -80 + Math.random() * 60], translateY: [0, 40 + Math.random() * 80], scale: [0.8, 1.2], duration: 1400, ease: "outQuad" });
  };

  const select = (id: string, focus = false) => {
    buttons.forEach((b) => {
      const on = b.dataset.tab === id;
      b.setAttribute("aria-selected", String(on));
      b.tabIndex = on ? 0 : -1;
      if (on) moveIndicator(b);
      if (on && focus) b.focus();
    });
    panels.forEach((p) => (p.hidden = desktop.matches && p.dataset.panel !== id));
    const panel = panels.find((p) => p.dataset.panel === id);
    if (panel && desktop.matches && !reduce) animatePanel(panel);
    startTimer();
  };

  tabs.addEventListener("click", (ev) => {
    const b = (ev.target as HTMLElement).closest<HTMLButtonElement>("[data-tab]");
    if (!b) return;
    stopAuto();
    select(b.dataset.tab!);
  });
  // Teclado: flechas arriba/abajo entre pestañas (patrón ARIA tabs).
  tabs.addEventListener("keydown", (ev) => {
    const next = ev.key === "ArrowDown" ? current() + 1 : ev.key === "ArrowUp" ? current() - 1 : null;
    if (next === null) return;
    ev.preventDefault();
    stopAuto();
    select(buttons[(next + buttons.length) % buttons.length].dataset.tab!, true);
  });
  // Si el usuario explora la sección, no le cambiamos la pestaña.
  document.querySelector("[data-skills]")?.addEventListener("pointerenter", stopAuto);

  // El avance automático solo corre mientras la sección está en pantalla.
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) startTimer();
    else timer?.pause();
  }, { threshold: 0.4 }).observe(tabs);

  // En móvil se muestran todas las categorías apiladas.
  desktop.addEventListener("change", () => select(buttons[Math.max(0, current())].dataset.tab!));
  panels.forEach((p) => (p.hidden = desktop.matches && p.dataset.panel !== buttons[0].dataset.tab));
  requestAnimationFrame(() => moveIndicator(buttons[0], true));
  window.addEventListener("resize", () => moveIndicator(buttons[Math.max(0, current())], true));
}

/* =========================================================================
   Animaciones (solo si el usuario no pidió reducir el movimiento)
   ========================================================================= */
if (!reduce) {
  root.classList.add("anim");

  // --- Barra de progreso de lectura, sincronizada con el scroll ---
  const bar = document.querySelector<HTMLElement>("[data-progress-bar]");
  if (bar) {
    animate(bar, {
      scaleX: [0, 1],
      ease: "linear",
      autoplay: onScroll({ target: document.body, enter: "top top", leave: "bottom bottom", sync: true }),
    });
  }

  // --- Hero ---
  const intro = createTimeline({ defaults: { ease: "outExpo" } });
  intro.add("[data-hero]", { opacity: [0, 1], translateY: [24, 0], duration: 900, delay: stagger(110) });
  const name = document.querySelector<HTMLElement>("[data-split]");
  if (name) {
    const { chars } = splitText(name, { chars: { wrap: "clip" } });
    intro.add(chars, { translateY: ["110%", "0%"], duration: 800, delay: stagger(35) }, "-=700");
  }

  // --- Instrumento circular del hero (inspirado en animejs.com) ---
  const orb = document.querySelector<HTMLElement>("[data-orb]");
  if (orb) {
    const q = <T extends Element>(sel: string) => $$<T>(sel, orb);
    const segs = svg.createDrawable(q<SVGPathElement>("[data-orb-seg]"));
    const bars = q<SVGRectElement>("[data-orb-bar]");
    const dots = q<SVGCircleElement>("[data-orb-dot]");
    const n = bars.length;
    const mid = (n - 1) / 2;
    // Forma de rombo: las barras del centro son las más anchas.
    const diamond = (_?: unknown, i = 0) => 0.06 + 0.94 * (1 - Math.abs(i - mid) / mid);
    // Forma de bloque redondeado.
    const block = (_?: unknown, i = 0) => 0.25 + 0.75 * Math.sqrt(Math.max(0, 1 - ((i - mid) / mid) ** 2));

    animate(segs, { draw: "0 0", duration: 0 });
    animate(bars, { scaleX: 0, duration: 0 });
    animate(dots, { scale: 0, duration: 0 });

    intro
      .add(segs, { draw: ["0 0", "0 1"], duration: 1200, delay: stagger(90), ease: "inOutQuart" }, 200)
      .add(q("[data-orb-ticks] line"), { opacity: [0, 1], duration: 400, delay: stagger(4) }, 300)
      .add(bars, { scaleX: diamond, duration: 900, delay: stagger(18, { from: "center" }), ease: "outExpo" }, 600)
      .add(dots, { scale: [0, 1], duration: 500, delay: stagger(25), ease: "outBack(3)" }, 900);

    // Bucles: giran los anillos, las barras alternan entre rombo y bloque, y los puntos ondulan.
    const loops: Playable[] = [
      animate("[data-orb-ring]", { rotate: 360, duration: 60000, ease: "linear", loop: true }),
      animate("[data-orb-ticks]", { rotate: -360, duration: 90000, ease: "linear", loop: true }),
      animate("[data-orb-bezel]", { rotate: 360, duration: 14000, ease: "inOutSine", loop: true }),
      animate("[data-orb-text]", { rotate: -360, duration: 120000, ease: "linear", loop: true }),
      animate(q("[data-orb-seg]"), { opacity: [1, 0.45], duration: 1400, delay: stagger(180), loop: true, alternate: true, ease: "inOutSine" }),
      animate(bars, { scaleX: { from: diamond, to: block }, duration: 2200, delay: stagger(30, { from: "center" }), loop: true, alternate: true, ease: "inOutQuad", loopDelay: 400 }),
      animate(dots, { translateY: [-55, 55], duration: 1100, delay: stagger(70), loop: true, alternate: true, ease: "inOutSine" }),
    ];
    // Arrancan cuando termina la entrada, y se pausan fuera de pantalla.
    loops.forEach((l) => l.pause());
    intro.then(() => whileVisible(orb, loops));

    // Inclinación 3D suave siguiendo el cursor.
    if (window.matchMedia("(hover: hover)").matches) {
      const hero = document.querySelector<HTMLElement>("[data-hero-scene]");
      orb.style.transformStyle = "preserve-3d";
      hero?.addEventListener("pointermove", (ev) => {
        const r = orb.getBoundingClientRect();
        const x = (ev.clientX - (r.left + r.width / 2)) / r.width;
        const y = (ev.clientY - (r.top + r.height / 2)) / r.height;
        animate(orb, { rotateY: x * 14, rotateX: -y * 14, duration: 600, ease: "outQuad" });
      });
      hero?.addEventListener("pointerleave", () => animate(orb, { rotateX: 0, rotateY: 0, duration: 900, ease: "outElastic(1, .6)" }));
    }
  }

  // --- Franja de logros ---
  const hl = document.querySelector<HTMLElement>("[data-highlights]");
  if (hl) {
    const cells = $$("[data-hl]", hl);
    const nums = $$("[data-hl-num]", hl);
    const icons = $$("[data-hl-icon]", hl);
    // Trazos de los iconos Lucide, para dibujarlos.
    const strokes = svg.createDrawable($$<SVGGeometryElement>("[data-hl-icon] svg > *", hl));
    animate(cells, { opacity: 0, duration: 0 });
    animate(strokes, { draw: "0 0", duration: 0 });
    const beam = hl.querySelector<HTMLElement>("[data-beam]");
    onView(hl, () => {
      const tl = createTimeline({ defaults: { ease: "outExpo" } });
      tl.add(cells, { opacity: [0, 1], translateY: [30, 0], duration: 700, delay: stagger(110) })
        .add(strokes, { draw: ["0 0", "0 1"], duration: 900, ease: "inOutQuad", delay: stagger(40) }, "-=650")
        .add(nums, { scale: [0.6, 1], opacity: [0, 1], duration: 800, ease: "outBack(1.6)", delay: stagger(110) }, "<<+=150")
        .call(() => {
          // Bucles suaves: el haz recorre el borde y los iconos flotan (se pausan fuera de pantalla).
          const loops: Playable[] = [
            animate(icons, { translateY: [-2, 2], duration: 1600, delay: stagger(200), loop: true, alternate: true, ease: "inOutSine" }),
          ];
          if (beam) loops.push(animate(beam, { opacity: [0, 1, 0], translateX: ["-100%", "300%"], duration: 3200, ease: "inOutSine", loop: true, loopDelay: 900 }));
          whileVisible(hl, loops);
        });
    }, 0.3);
    // Al pasar el cursor, el número late.
    cells.forEach((cell, i) =>
      cell.addEventListener("pointerenter", () => animate(nums[i], { scale: [1, 1.08, 1], duration: 500, ease: "outQuad" })),
    );
  }

  // --- Frase principal de "Sobre mí": las palabras se encienden en secuencia ---
  const lead = document.querySelector<HTMLElement>("[data-lead]");
  if (lead) {
    const { words } = splitText(lead, { words: true });
    animate(words, { opacity: 0.15, duration: 0 });
    onView(lead, () => animate(words, { opacity: [0.15, 1], duration: 500, delay: stagger(70), ease: "outQuad" }), 0.5);
  }

  // --- Títulos de sección: palabra por palabra ---
  $$("[data-title]").forEach((h) => {
    const { words } = splitText(h, { words: { wrap: "clip" } });
    animate(words, { translateY: "110%", duration: 0 });
    onView(h, () => animate(words, { translateY: ["110%", "0%"], duration: 650, delay: stagger(50), ease: "outExpo" }));
  });

  // --- Revelado al hacer scroll (variantes por data-reveal) ---
  const REVEALS: Record<string, Parameters<typeof animate>[1]> = {
    "": { opacity: [0, 1], translateY: [32, 0] },
    left: { opacity: [0, 1], translateX: [-40, 0] },
    right: { opacity: [0, 1], translateX: [40, 0] },
    pop: { opacity: [0, 1], scale: [0.85, 1] },
    flip: { opacity: [0, 1], rotateX: [-70, 0], translateY: [20, 0] },
    clip: { opacity: [0, 1], clipPath: ["inset(0 100% 0 0)", "inset(0 0% 0 0)"] },
  };
  $$("[data-reveal]").forEach((el) => {
    const kind = el.dataset.reveal ?? "";
    if (kind === "flip" && el.parentElement) el.parentElement.style.perspective = "1000px";
    onView(el, () =>
      animate(el, { ...REVEALS[kind], duration: kind === "clip" ? 1100 : 650, ease: kind === "pop" ? "outBack" : "outExpo" }),
    );
  });

  // --- Grupos que aparecen escalonados (data-stagger) ---
  $$("[data-stagger]").forEach((group) => {
    const kind = group.dataset.stagger;
    const items = [...group.children] as HTMLElement[];
    animate(items, { opacity: 0, duration: 0 });
    const params: Record<string, Parameters<typeof animate>[1]> = {
      pop: { opacity: [0, 1], scale: [0.6, 1], ease: "outBack", delay: stagger(80) },
      left: { opacity: [0, 1], translateX: [-24, 0], ease: "outExpo", delay: stagger(70) },
      up: { opacity: [0, 1], translateY: [20, 0], ease: "outExpo", delay: stagger(120) },
      center: { opacity: [0, 1], scale: [0.4, 1], ease: "outBack", delay: stagger(45, { from: "center" }) },
      grid: { opacity: [0, 1], translateY: [30, 0], rotate: [-4, 0], ease: "outExpo", delay: stagger(60) },
    };
    onView(group, () => animate(items, { duration: 600, ...params[kind ?? "up"] }));
  });

  // --- Chips dentro de tarjetas ---
  $$("[data-chips]").forEach((group) => {
    const items = $$("li", group);
    animate(items, { opacity: 0, duration: 0 });
    onView(group, () => animate(items, { opacity: [0, 1], scale: [0.7, 1], duration: 600, ease: "outBack", delay: stagger(40) }));
  });

  // --- Línea de la timeline ---
  const line = document.querySelector<HTMLElement>("[data-tline]");
  if (line) {
    line.style.transformOrigin = "top";
    animate(line, {
      scaleY: [0, 1],
      ease: "linear",
      autoplay: onScroll({ target: line, enter: "bottom-=200 top", leave: "top+=200 bottom", sync: 0.5 }),
    });
  }

  // --- Contadores ---
  $$("[data-count]").forEach((el) => {
    const end = Number(el.dataset.count);
    onView(el, () => {
      const o = { v: 0 };
      animate(o, { v: end, duration: 1600, ease: "outExpo", onUpdate: () => (el.textContent = String(Math.round(o.v))) });
    });
  });

  // --- Números grandes de la sección de IA ---
  $$("[data-num]").forEach((n) => onView(n, () => animate(n, { opacity: [0, 1], translateY: [-30, 0], duration: 1000, ease: "outExpo", delay: 200 })));

  // --- Ilustraciones de proyectos ---
  $$("[data-art]").forEach((art) => {
    const loops: Playable[] = [];
    const run = (q: string, params: Parameters<typeof animate>[1]) => {
      const els = $$<SVGElement>(q, art);
      if (els.length) loops.push(animate(els, params));
    };
    $$<SVGElement>("[data-hand-m], [data-hand-h]", art).forEach((el) => (el.style.transformOrigin = "92px 100px"));
    $$<SVGElement>("[data-bar]", art).forEach((el) => {
      el.style.transformBox = "fill-box";
      el.style.transformOrigin = "bottom";
    });
    run("[data-hand-m]", { rotate: 360, duration: 6000, ease: "linear", loop: true });
    run("[data-hand-h]", { rotate: 360, duration: 72000, ease: "linear", loop: true });
    run("[data-twinkle]", { opacity: [0.2, 1], scale: [0.6, 1.1], duration: 1200, delay: stagger(220), loop: true, alternate: true, ease: "inOutSine" });
    run("[data-medal]", { translateY: [-4, 4], duration: 2400, loop: true, alternate: true, ease: "inOutSine" });
    run("[data-pulse]", { opacity: [1, 0.3], duration: 900, delay: stagger(300), loop: true, alternate: true });
    onView(art, () => {
      run("[data-bar]", { scaleY: [0, 1], duration: 900, delay: stagger(90), ease: "outBack" });
      run("[data-progress]", { width: [0, 70], duration: 1400, ease: "outExpo" });
      const chart = $$<SVGPathElement>("[data-chart]", art);
      if (chart.length) loops.push(animate(svg.createDrawable(chart), { draw: ["0 0", "0 1"], duration: 1600, ease: "inOutQuad", loop: true, loopDelay: 1800 }));
    });
    whileVisible(art, loops);
  });

  // --- Chat: indicador "escribiendo…" y luego el mensaje ---
  $$("[data-chat]").forEach((li) => {
    const typing = li.querySelector<HTMLElement>("[data-typing]");
    const bubble = li.querySelector<HTMLElement>("figure");
    if (!typing || !bubble) return;
    const right = li.dataset.chat === "right";
    bubble.style.display = "none";
    animate(li, { opacity: 0, duration: 0 });
    onView(li, () => {
      typing.hidden = false;
      typing.style.display = "inline-flex";
      const tl = createTimeline();
      tl.add(li, { opacity: [0, 1], duration: 300 })
        .add(typing.children, { translateY: [0, -5, 0], duration: 500, delay: stagger(120), loop: 1 })
        .call(() => {
          typing.style.display = "none";
          bubble.style.display = "";
          bubble.style.transformOrigin = right ? "bottom right" : "bottom left";
        })
        .add(bubble, { opacity: [0, 1], scale: [0.6, 1], duration: 600, ease: "outBack" });
    }, 0.6);
  });

  // --- Contacto: brillo giratorio y botón magnético ---
  const glow = document.querySelector("[data-glow]");
  if (glow) whileVisible(glow, [animate(glow, { rotate: 360, duration: 8000, ease: "linear", loop: true })]);
  $$("[data-magnetic]").forEach((btn) => {
    btn.addEventListener("pointermove", (ev) => {
      const r = btn.getBoundingClientRect();
      animate(btn, { x: (ev.clientX - r.left - r.width / 2) * 0.3, y: (ev.clientY - r.top - r.height / 2) * 0.4, duration: 300, ease: "outQuad" });
    });
    btn.addEventListener("pointerleave", () => animate(btn, { x: 0, y: 0, duration: 800, ease: "outElastic(1, .4)" }));
  });

  // --- Inclinación 3D de tarjetas con el cursor ---
  if (window.matchMedia("(hover: hover)").matches) {
    $$("[data-tilt]").forEach((card) => {
      card.addEventListener("pointermove", (ev) => {
        const r = card.getBoundingClientRect();
        const x = (ev.clientX - r.left) / r.width - 0.5;
        const y = (ev.clientY - r.top) / r.height - 0.5;
        animate(card, { rotateY: x * 8, rotateX: -y * 8, duration: 300, ease: "outQuad" });
      });
      card.addEventListener("pointerleave", () => animate(card, { rotateX: 0, rotateY: 0, duration: 500, ease: "outQuad" }));
    });
  }
}
