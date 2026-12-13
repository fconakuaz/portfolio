import { animate, createLayout, createTimeline, onScroll, scrambleText, splitText, stagger, svg } from "animejs";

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

// --- Trayectoria como editor de animación: cabezal que recorre los años ---
const career = document.querySelector<HTMLElement>("[data-career]");
if (career) {
  const START = Number(career.dataset.start);
  const SPAN = Number(career.dataset.span);
  const head = career.querySelector<HTMLElement>("[data-playhead]")!;
  const yearEl = career.querySelector<HTMLElement>("[data-career-year]")!;
  const bars = $$("[data-track]", career);
  const names = $$("[data-track-name]", career);
  // Cada parámetro puede aparecer dos veces (panel de escritorio y bloque móvil).
  const paramEls = $$("[data-param]", career);
  const setParam = (k: string, v: string) => paramEls.filter((el) => el.dataset.param === k).forEach((el) => (el.textContent = v));
  const playBtn = career.querySelector<HTMLButtonElement>("[data-career-play]")!;
  const state = { m: SPAN };
  let lastActive = -2;

  const render = () => {
    const m = Math.min(SPAN, Math.max(0, state.m));
    head.style.left = `${(m / SPAN) * 100}%`;
    const abs = START + m;
    yearEl.textContent = String(Math.min(new Date().getFullYear(), Math.floor(abs / 12)));
    // Empresa activa: la que contiene el mes; si hay dos, la más reciente.
    let active = -1;
    bars.forEach((b, i) => {
      if (abs >= Number(b.dataset.s) && abs < Number(b.dataset.e)) active = i;
    });
    if (active === lastActive) return;
    lastActive = active;
    bars.forEach((b, i) => {
      b.style.filter = active === -1 || i === active ? "none" : "saturate(.35) brightness(.7)";
      b.style.boxShadow = i === active ? "0 0 0 2px rgba(255,255,255,.85), 0 0 22px rgba(255,255,255,.25)" : "none";
    });
    names.forEach((n, i) => (n.style.opacity = i === active ? "1" : "0.6"));
    const bar = bars[active];
    if (bar) {
      setParam("company", bar.dataset.company!);
      setParam("role", bar.dataset.role!);
      setParam("period", bar.dataset.period!);
      setParam("dur", bar.dataset.dur!);
      setParam("stack", bar.dataset.stack || "—");
      if (!reduce) animate(paramEls, { opacity: [0.2, 1], translateX: [-6, 0], duration: 350, delay: stagger(30) });
    }
  };

  if (reduce) {
    render();
  } else {
    const DURATION = 8000;
    let userPaused = false;
    const sweep = animate(state, { m: [0, SPAN], duration: DURATION, ease: "linear", loop: true, loopDelay: 1800, autoplay: false, onUpdate: render });
    const setPlaying = (on: boolean) => {
      on ? sweep.play() : sweep.pause();
      playBtn.querySelector<HTMLElement>("[data-icon-pause]")!.hidden = !on;
      playBtn.querySelector<HTMLElement>("[data-icon-play]")!.hidden = on;
    };
    // Entrada: la ventana aparece y las pistas crecen de izquierda a derecha.
    animate(career, { opacity: 0, duration: 0 });
    animate(bars, { scaleX: 0, duration: 0 });
    onView(career, () => {
      const tl = createTimeline({ defaults: { ease: "outExpo" } });
      tl.add(career, { opacity: [0, 1], translateY: [40, 0], scale: [0.97, 1], duration: 900 })
        .add(bars, { scaleX: [0, 1], duration: 900, delay: stagger(120) }, "-=500")
        .call(() => {
          state.m = 0;
          setPlaying(true);
          new IntersectionObserver(([e]) => {
            if (userPaused) return;
            e.isIntersecting ? sweep.play() : sweep.pause();
          }).observe(career);
        });
    }, 0.25);

    playBtn.addEventListener("click", () => {
      userPaused = !sweep.paused;
      setPlaying(sweep.paused);
    });
    career.querySelector("[data-career-restart]")?.addEventListener("click", () => {
      userPaused = false;
      sweep.restart();
      setPlaying(true);
    });
    // Clic en la línea de tiempo: mueve el cabezal a ese punto.
    const lanes = career.querySelector<HTMLElement>("[data-career-lanes]")!;
    const seek = (ev: MouseEvent) => {
      const r = lanes.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width));
      sweep.seek(p * DURATION);
      state.m = p * SPAN;
      render();
    };
    lanes.addEventListener("click", seek);
    career.querySelector<HTMLElement>("[data-career-ruler]")?.addEventListener("click", seek);
  }
}

// --- Certificaciones: filtro por emisor y vista cuadrícula/lista (createLayout) ---
const certList = document.querySelector<HTMLElement>("[data-certs]");
const certControls = document.querySelector<HTMLElement>("[data-cert-controls]");
if (certList && certControls) {
  certControls.hidden = false;
  const cards = $$("[data-cert]", certList);
  const filters = $$<HTMLButtonElement>("[data-cert-filter]", certControls);
  const viewBtn = certControls.querySelector<HTMLButtonElement>("[data-cert-view]")!;
  const layout = reduce ? null : createLayout(certList, { duration: 600, ease: "outExpo" });
  const run = (change: () => void) =>
    layout ? layout.update(change, { enterFrom: { opacity: 0, scale: 0.7 }, leaveTo: { opacity: 0, scale: 0.7 }, delay: stagger(25) }) : change();
  filters.forEach((b) =>
    b.addEventListener("click", () => {
      const f = b.dataset.certFilter!;
      filters.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      run(() => cards.forEach((card) => (card.style.display = f === "all" || card.dataset.issuer === f ? "" : "none")));
    }),
  );
  viewBtn.addEventListener("click", () => {
    const list = !certList.classList.contains("is-list");
    viewBtn.setAttribute("aria-pressed", String(list));
    viewBtn.querySelector<HTMLElement>("[data-view-grid]")!.hidden = list;
    viewBtn.querySelector<HTMLElement>("[data-view-list]")!.hidden = !list;
    run(() => certList.classList.toggle("is-list", list));
  });
}

// --- Liderazgo: tablero split-flap + cuadrícula con onda de stagger ---
const board = document.querySelector<HTMLElement>("[data-board]");
if (board) {
  const textEl = board.querySelector<HTMLElement>("[data-board-text]")!;
  const countEl = board.querySelector<HTMLElement>("[data-board-count]")!;
  const progress = board.querySelector<HTMLElement>("[data-board-progress]")!;
  const items = $$<HTMLButtonElement>("[data-board-item]");
  const labels = items.map((b) => b.querySelector(":scope > span:last-child")!.textContent!.trim());
  const total = String(labels.length).padStart(2, "0");
  const STEP = 3200;
  let current = 0;
  let auto = !reduce;
  let visible = false;
  let bar: { pause: () => unknown } | null = null;
  let swapTimer: number | undefined;

  // Convierte el texto en paletas (una por letra; los espacios se respetan).
  const flaps = (text: string) => {
    textEl.textContent = "";
    // Cada palabra va en un contenedor sin saltos, para no partirla entre líneas.
    text.split(" ").forEach((w, k) => {
      if (k) textEl.append(" ");
      const word = document.createElement("span");
      word.style.display = "inline-block";
      word.style.whiteSpace = "nowrap";
      for (const ch of w) {
        const sp = document.createElement("span");
        sp.className = "flap";
        sp.textContent = ch;
        word.append(sp);
      }
      textEl.append(word);
    });
    return [...textEl.querySelectorAll<HTMLElement>(".flap")];
  };
  flaps(labels[0]);

  const startBar = () => {
    bar?.pause();
    progress.style.scale = "0 1";
    if (!auto || !visible) return;
    bar = animate(progress, { scaleX: [0, 1], duration: STEP, ease: "linear", onComplete: () => show((current + 1) % labels.length) });
  };


  // --- Escenas animadas, una por práctica de liderazgo ---
  const svgBoard = board.querySelector<SVGSVGElement>("[data-board-svg]");
  const sceneEls = svgBoard ? $$<SVGGElement>("[data-scene]", svgBoard) : [];
  const fillBox = (els: Element[]) => els.forEach((e) => { (e as SVGElement).style.transformBox = "fill-box"; (e as SVGElement).style.transformOrigin = "center"; });
  type TL = ReturnType<typeof createTimeline>;
  const builders: ((g: SVGGElement) => TL)[] = [
    // 01 · Decisiones técnicas
    (g) => {
      const q = (x: string) => $$(x, g);
      fillBox(q("[data-result]"));
      const lines = svg.createDrawable(q("[data-l]"));
      const win = svg.createDrawable(q("[data-win]"));
      return createTimeline({ loop: true, loopDelay: 700, defaults: { ease: "outExpo" } })
        .add(lines, { draw: ["0 0", "0 1"], duration: 500, delay: stagger(120) })
        .add(q("[data-bar]"), { scaleX: { from: 0, to: (_?: unknown, i = 0) => [0.5, 1, 0.35][i] }, duration: 700, delay: stagger(150) })
        .add(q("[data-opt]"), { opacity: (_?: unknown, i = 0) => (i === 1 ? 1 : 0.3), duration: 400 })
        .add(win, { draw: ["0 0", "0 1"], duration: 500, ease: "inOutQuad" })
        .add(q("[data-result]"), { scale: [0, 1], duration: 500, ease: "outBack(2)" })
        .add(q("[data-opt]"), { opacity: 1, duration: 300 }, "+=1100");
    },
    // 02 · Coordinación de equipo
    (g) => {
      const q = (x: string) => $$(x, g);
      return createTimeline({ loop: true, loopDelay: 300 })
        .add(q("[data-ring]"), { scale: [1, 5], opacity: [0.9, 0], duration: 1100, ease: "outQuad" }, 0)
        .add(q("[data-l]"), { strokeOpacity: [0.35, 1, 0.35], duration: 700, delay: stagger(60) }, 150)
        .add(q("[data-node]"), { scale: [1, 1.4, 1], duration: 600, delay: stagger(60), ease: "outBack(2)" }, 350);
    },
    // 03 · Priorización: se ordenan de P1 a P5
    (g) => {
      const tasks = $$("[data-task]", g);
      const to = (el?: unknown, i = 0) => (Number((el as SVGElement).dataset.prio) - 1 - i) * 32;
      return createTimeline({ loop: true, loopDelay: 600 })
        .add(tasks, { translateY: to, duration: 800, delay: stagger(90), ease: "inOutQuart" }, 400)
        .add(tasks.filter((t) => t.dataset.prio === "1"), { scale: [1, 1.05, 1], duration: 500 }, "+=100")
        .add(tasks, { translateY: 0, duration: 700, delay: stagger(60), ease: "inOutQuart" }, "+=1400");
    },
    // 04 · Revisiones de código
    (g) => {
      const q = (x: string) => $$(x, g);
      const line = q("[data-code='2']");
      fillBox(q("[data-check]"));
      return createTimeline({ loop: true, loopDelay: 500 })
        .add(q("[data-scan]"), { translateY: [0, 130], duration: 2200, ease: "linear" }, 0)
        .add(line, { fill: "#fb7185", fillOpacity: 0.9, duration: 200 }, 750)
        .add(q("[data-comment]"), { opacity: [0, 1], translateX: [12, 0], duration: 350, ease: "outBack(2)" }, 800)
        .add(line, { fill: "#34d399", duration: 300 }, 1700)
        .add(q("[data-comment]"), { opacity: 0, duration: 250 }, 1800)
        .add(q("[data-check]"), { opacity: [0, 1], scale: [0.4, 1], duration: 450, ease: "outBack(3)" }, 2200)
        .add(line, { fill: "#ffffff", fillOpacity: 0.25, duration: 300 }, "+=900")
        .add(q("[data-check]"), { opacity: 0, duration: 300 }, "<<");
    },
    // 05 · Arquitectura: de disperso a capas conectadas
    (g) => {
      const boxes = $$("[data-box]", g);
      const lines = svg.createDrawable($$<SVGLineElement>("[data-arch-l]", g));
      const scatter = [[70, 40], [-80, 40], [90, -50], [-60, -70], [50, 30]];
      return createTimeline({ loop: true, loopDelay: 400 })
        .add(boxes, { translateX: (_?: unknown, i = 0) => scatter[i][0], translateY: (_?: unknown, i = 0) => scatter[i][1], rotate: (_?: unknown, i = 0) => (i % 2 ? -8 : 8), duration: 0 }, 0)
        .add(lines, { draw: "0 0", duration: 0 }, 0)
        .add(boxes, { translateX: 0, translateY: 0, rotate: 0, duration: 900, delay: stagger(100), ease: "inOutQuart" }, 200)
        .add(lines, { draw: ["0 0", "0 1"], duration: 500, delay: stagger(80), ease: "inOutQuad" })
        .add(lines, { draw: ["0 1", "1 1"], duration: 400 }, "+=1300");
    },
    // 06 · Resolución de problemas
    (g) => {
      const tangle = g.querySelector<SVGPathElement>("[data-tangle]")!;
      const straight = g.querySelector<SVGPathElement>("[data-straight]")!;
      const back = g.querySelector<SVGPathElement>("[data-tangle-back]")!;
      const dot = g.querySelector<SVGCircleElement>("[data-solve-dot]")!;
      const route = svg.createMotionPath("#solve-route");
      return createTimeline({ loop: true, loopDelay: 500 })
        .add(tangle, { d: svg.morphTo(straight), stroke: "#34d399", duration: 1100, ease: "inOutQuart" }, 500)
        .add(dot, { ...route, opacity: [{ to: 1, duration: 100 }, { to: 1, duration: 1000 }, { to: 0, duration: 150 }], duration: 1250, ease: "inOutSine" })
        .add(tangle, { d: svg.morphTo(back), stroke: "#fb7185", duration: 900, ease: "inOutQuart" }, "+=500");
    },
    // 07 · Documentación
    (g) => {
      const q = (x: string) => $$(x, g);
      fillBox(q("[data-doc-ok]"));
      return createTimeline({ loop: true, loopDelay: 500 })
        .add(q("[data-doc]"), { scaleX: [0, 1], duration: 450, delay: stagger(180), ease: "outQuad" }, 200)
        .add(q("[data-doc-ok]"), { opacity: [0, 1], scale: [0.3, 1], duration: 500, ease: "outBack(3)" })
        .add([...q("[data-doc]"), ...q("[data-doc-ok]")], { opacity: [1, 0], duration: 400 }, "+=1300")
        .add(q("[data-doc]"), { opacity: 1, scaleX: 0, duration: 0 });
    },
    // 08 · Colaboración ágil: el sprint gira y cada etapa se enciende
    (g) => {
      const q = (x: string) => $$(x, g);
      return createTimeline({ loop: true })
        .add(q("[data-sprint-arrow]"), { rotate: [0, 360], duration: 3200, ease: "linear" }, 0)
        .add(q("[data-stage]"), { opacity: [0.35, 1, 0.35], duration: 800, delay: stagger(800) }, 0);
    },
    // 09 · Requisitos cambiantes: el plan se reajusta (v2)
    (g) => {
      const q = (x: string) => $$(x, g);
      const X = [60, 150, 110, 230], W = [120, 90, 140, 80];
      const dX = [30, -60, 70, -130], dW = [-40, 60, -50, 40];
      fillBox(q("[data-v2]"));
      return createTimeline({ loop: true, loopDelay: 400 })
        .add(q("[data-gantt]"), { x: (_?: unknown, i = 0) => X[i] + dX[i], width: (_?: unknown, i = 0) => W[i] + dW[i], duration: 900, delay: stagger(110), ease: "inOutQuart" }, 500)
        .add(q("[data-v2]"), { opacity: [0, 1], scale: [0.5, 1], duration: 400, ease: "outBack(3)" }, "-=500")
        .add(q("[data-gantt]"), { x: (_?: unknown, i = 0) => X[i], width: (_?: unknown, i = 0) => W[i], duration: 800, delay: stagger(90), ease: "inOutQuart" }, "+=1300")
        .add(q("[data-v2]"), { opacity: 0, duration: 300 }, "<<");
    },
    // 10 · Stakeholders: diálogo con indicador de escritura
    (g) => {
      const q = (x: string) => $$(x, g);
      return createTimeline({ loop: true, loopDelay: 400 })
        .add(q("[data-typing]"), { opacity: [0, 1], duration: 200 }, 200)
        .add(q("[data-dot]"), { translateY: [0, -6, 0], duration: 450, delay: stagger(120), loop: 1 }, 250)
        .add(q("[data-typing]"), { opacity: 0, duration: 150 })
        .add(q("[data-bubble='0']"), { opacity: [0, 1], translateY: [10, 0], duration: 400, ease: "outBack(2)" })
        .add(q("[data-bubble='1']"), { opacity: [0, 1], translateY: [10, 0], duration: 400, ease: "outBack(2)" }, "+=700")
        .add(q("[data-bubble]"), { opacity: 0, duration: 300 }, "+=1400");
    },
    // 11 · Mentoría: chispas de conocimiento y el equipo crece
    (g) => {
      const q = (x: string) => $$(x, g);
      const sparks = q("[data-spark]");
      return createTimeline({ loop: true, loopDelay: 400 })
        .add(sparks, { cx: [112, 300], cy: (el?: unknown) => [100, Number((el as SVGElement).dataset.ty)], opacity: [{ to: 1, duration: 100 }, { to: 1, duration: 600 }, { to: 0, duration: 150 }], duration: 850, delay: stagger(220), ease: "inOutSine" }, 200)
        .add(q("[data-mentee]"), { scale: [1, 1.7], duration: 600, delay: stagger(150), ease: "outBack(2)" }, 700)
        .add(q("[data-mentee]"), { scale: 1, duration: 500 }, "+=1000");
    },
  ];
  const timelines: (TL | undefined)[] = [];
  let activeScene = -1;
  let boardVisible = false;
  const playScene = (i: number) => {
    if (!sceneEls.length) return;
    if (activeScene >= 0) { timelines[activeScene]?.pause(); sceneEls[activeScene].removeAttribute("data-on"); }
    activeScene = i;
    sceneEls[i].setAttribute("data-on", "");
    if (reduce) return;
    timelines[i] ??= builders[i](sceneEls[i]);
    timelines[i]!.restart();
    if (!boardVisible) timelines[i]!.pause();
  };
  new IntersectionObserver(([e]) => {
    boardVisible = e.isIntersecting;
    const tl = timelines[activeScene];
    if (tl) boardVisible ? tl.play() : tl.pause();
  }).observe(board);
  playScene(0);

  const show = (i: number) => {
    current = i;
    items.forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
    playScene(i);
    countEl.textContent = `${String(i + 1).padStart(2, "0")} / ${total}`;
    window.clearTimeout(swapTimer);
    if (reduce) { flaps(labels[i]); return; }
    // Onda de stagger que sale del mosaico activo.
    animate(items, { scale: [1, 0.94, 1], duration: 420, delay: stagger(45, { from: i }), ease: "outQuad" });
    // Salen las letras actuales…
    animate(textEl.querySelectorAll(".flap"), { translateY: ["0%", "-60%"], opacity: [1, 0], duration: 160, delay: stagger(6), ease: "inQuad" });
    // …y entran las nuevas (el texto se pone por tiempo, así nunca queda vacío).
    swapTimer = window.setTimeout(() => {
      const next = flaps(labels[i]);
      animate(next, { translateY: ["70%", "0%"], opacity: [0, 1], duration: 380, delay: stagger(14), ease: "outBack(2)" });
      animate(next.filter((_, k) => k % 3 === 0), { innerHTML: scrambleText({ chars: "uppercase", duration: 320 }), delay: stagger(14) });
    }, 200);
    startBar();
  };

  items.forEach((b, i) => b.addEventListener("click", () => { auto = false; bar?.pause(); progress.style.scale = "0 1"; show(i); }));
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? startBar() : bar?.pause(); }, { threshold: 0.4 }).observe(board);
}

// --- Habilidades: instrumento circular + rodillo de una tecnología a la vez ---
const reel = document.querySelector<HTMLElement>("[data-reel]");
if (reel) {
  const seq: { name: string; g: number }[] = JSON.parse(reel.dataset.sequence!);
  const colors: string[] = JSON.parse(reel.dataset.colors!);
  const titles: string[] = JSON.parse(reel.dataset.titles!);
  const N = seq.length;
  const word = reel.querySelector<HTMLElement>("[data-reel-word]")!;
  const cat = reel.querySelector<HTMLElement>("[data-reel-cat]")!;
  const count = reel.querySelector<SVGTSpanElement>("[data-reel-count]")!;
  const marker = reel.querySelector<SVGCircleElement>("[data-reel-marker]")!;
  const ticks = $$<SVGLineElement>("[data-reel-tick]", reel);
  const arcs = $$<SVGPathElement>("[data-reel-arc]", reel);
  const logos = $$("[data-reel-logo]", reel);
  const firstOf = (g: number) => seq.findIndex((x) => x.g === g);
  let shownLogo = 0;
  const showLogo = (k: number) => {
    if (k === shownLogo) return;
    const prev = logos[shownLogo], next = logos[k];
    shownLogo = k;
    if (reduce) { prev.style.opacity = "0"; next.style.opacity = "1"; return; }
    animate(prev, { opacity: [1, 0], scale: [1, 0.5], rotate: [0, -20], duration: 260, ease: "inQuad" });
    animate(next, { opacity: [0, 1], scale: [1.5, 1], rotate: [20, 0], duration: 600, delay: 120, ease: "outBack(1.8)" });
  };
  const pos = { k: 0.5 }; // posición del marcador, en "tecnologías"
  let i = 0;
  let timer: number | undefined;
  let visible = false;

  const placeMarker = () => {
    const a = ((pos.k / N) * 360 - 90) * (Math.PI / 180);
    marker.setAttribute("cx", String(150 + 132 * Math.cos(a)));
    marker.setAttribute("cy", String(150 + 132 * Math.sin(a)));
  };
  const paint = () => {
    const { g } = seq[i];
    showLogo(i);
    count.textContent = String(i + 1).padStart(2, "0");
    cat.textContent = `${String(g + 1).padStart(2, "0")} · ${titles[g]}`;
    cat.style.color = colors[g];
    marker.setAttribute("fill", colors[g]);
    ticks.forEach((t, k) => t.setAttribute("opacity", k < i ? "0.6" : k === i ? "1" : "0.18"));
    arcs.forEach((a, k) => a.setAttribute("stroke-opacity", k === g ? "1" : "0.35"));
  };
  const roll = (next: number) => {
    const prevG = seq[i].g;
    i = next;
    const { name, g } = seq[i];
    // Con movimiento reducido el contenido cambia igual, pero sin animación.
    if (reduce) { word.textContent = name; word.style.color = colors[g]; pos.k = i + 0.5; placeMarker(); paint(); return; }
    // Marcador: avanza por el anillo (al dar la vuelta, completa el círculo).
    const target = i + 0.5 < pos.k ? i + 0.5 + N : i + 0.5;
    animate(pos, { k: target, duration: 650, ease: "inOutQuart", onUpdate: placeMarker, onComplete: () => { pos.k = i + 0.5; } });
    animate(ticks[i], { opacity: [0.18, 1], duration: 300 });
    // Rodillo: la palabra sube y sale; la nueva entra desde abajo.
    animate(word, {
      translateY: ["0%", "-110%"], duration: 220, ease: "inQuad",
      onComplete: () => {
        word.textContent = name;
        word.style.color = colors[g];
        animate(word, { translateY: ["110%", "0%"], duration: 420, ease: "outBack(1.6)" });
      },
    });
    if (g !== prevG) {
      animate(cat, { opacity: [0, 1], translateY: [8, 0], duration: 400, ease: "outExpo" });
      animate(arcs[g], { strokeWidth: [7, 12, 7], duration: 600, ease: "outQuad" });
    }
    paint();
  };
  const tick = () => {
    window.clearTimeout(timer);
    if (!visible) return;
    timer = window.setTimeout(() => { roll((i + 1) % N); tick(); }, reduce ? 2200 : 1300);
  };
  placeMarker();
  paint();
  if (!reduce) {
    const arcDraw = svg.createDrawable(arcs);
    animate(arcDraw, { draw: "0 0", duration: 0 });
    new IntersectionObserver(([e], o) => {
      if (!e.isIntersecting) return;
      o.disconnect();
      animate(arcDraw, { draw: ["0 0", "0 1"], duration: 900, delay: stagger(120), ease: "inOutQuart" });
    }, { threshold: 0.3 }).observe(reel);
  }
  // Solo avanza mientras está en pantalla (umbral bajo: en móvil el bloque es alto).
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? tick() : window.clearTimeout(timer); }, { threshold: 0.25 }).observe(reel);
  // Clic en un arco: salta al inicio de esa categoría.
  arcs.forEach((a, g) => a.addEventListener("click", () => { roll(firstOf(g)); tick(); }));

  // Lista plegada: al abrirse, las columnas aparecen escalonadas.
  const all = document.querySelector<HTMLDetailsElement>("[data-reel-all]");
  all?.addEventListener("toggle", () => {
    if (all.open && !reduce) animate($$("[data-reel-col]", all), { opacity: [0, 1], translateY: [10, 0], duration: 450, delay: stagger(60), ease: "outExpo" });
  });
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
    const linesG = orb.querySelector<SVGGElement>("[data-orb-lines]")!;
    const lines = q<SVGRectElement>("[data-orb-line]");
    const CHARS: string[] = JSON.parse(linesG.dataset.chars!);
    const ROWS = Number(linesG.dataset.rows), SEGS = Number(linesG.dataset.segs);
    const LINE_COLORS = ["#fbbf24", "#7dd3fc"];
    const CX = 300, BOX_W = 330, BOX_H = ROWS * Number(linesG.dataset.gap);

    // Rasteriza cada carácter en franjas horizontales: por fila, hasta 3 segmentos [x, ancho].
    const raster = (text: string) => {
      const cv = document.createElement("canvas");
      cv.width = BOX_W; cv.height = BOX_H;
      const ctx = cv.getContext("2d", { willReadFrequently: true })!;
      let size = 230;
      ctx.font = `800 ${size}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      const w = ctx.measureText(text).width;
      if (w > BOX_W * 0.92) { size = Math.floor((size * BOX_W * 0.92) / w); ctx.font = `800 ${size}px ui-monospace, SFMono-Regular, Menlo, monospace`; }
      ctx.textAlign = "center"; ctx.textBaseline = "alphabetic"; ctx.fillStyle = "#000";
      // Estira en vertical para que el carácter llene ~86 % de la altura del núcleo.
      const m = ctx.measureText(text);
      const asc = m.actualBoundingBoxAscent, desc = m.actualBoundingBoxDescent;
      const sy = Math.min(2.2, (BOX_H * 0.86) / Math.max(1, asc + desc));
      ctx.setTransform(1, 0, 0, sy, 0, BOX_H / 2 + ((asc - desc) / 2) * sy);
      ctx.fillText(text, BOX_W / 2, 0);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      const data = ctx.getImageData(0, 0, BOX_W, BOX_H).data;
      const out: [number, number][] = [];
      for (let r = 0; r < ROWS; r++) {
        const y = Math.min(BOX_H - 1, r * (BOX_H / ROWS) + 3);
        const runs: [number, number][] = [];
        let start = -1;
        for (let x = 0; x <= BOX_W; x++) {
          const on = x < BOX_W && data[(Math.floor(y) * BOX_W + x) * 4 + 3] > 110;
          if (on && start < 0) start = x;
          if (!on && start >= 0) { runs.push([start, x - start]); start = -1; }
        }
        runs.sort((p, q) => q[1] - p[1]);
        const keep = runs.slice(0, SEGS).sort((p, q) => p[0] - q[0]);
        for (let k = 0; k < SEGS; k++) {
          const run = keep[k];
          // Segmento vacío: ancho 0 en el centro de la fila (así se "abre" desde ahí).
          out.push(run ? [CX - BOX_W / 2 + run[0], run[1]] : [CX, 0]);
        }
      }
      return out;
    };
    const shapes = CHARS.map(raster);
    let si = -1;
    const morphTo = (i: number, duration = 750) => {
      si = i;
      const target = shapes[i];
      animate(lines, {
        x: (_?: unknown, k = 0) => target[k][0],
        width: (_?: unknown, k = 0) => target[k][1],
        fill: LINE_COLORS[i % 2],
        duration,
        delay: stagger(5, { from: "center" }),
        ease: "inOutQuart",
      });
    };

    animate(segs, { draw: "0 0", duration: 0 });
    animate(lines, { scaleX: 0, duration: 0 });
    lines.forEach((l) => { l.style.transformBox = "fill-box"; l.style.transformOrigin = "center"; });

    intro
      .add(segs, { draw: ["0 0", "0 1"], duration: 1200, delay: stagger(90), ease: "inOutQuart" }, 200)
      .add(q("[data-orb-ticks] line"), { opacity: [0, 1], duration: 400, delay: stagger(4) }, 300)
      .add(lines, { scaleX: [0, 1], duration: 800, delay: stagger(6, { from: "center" }), ease: "outExpo" }, 600)
      .call(() => morphTo(0, 900), 1300);

    // Un carácter a la vez: las líneas se reacomodan para dibujar el siguiente.
    let lineTimer: number | undefined;
    const chars = {
      play() { window.clearInterval(lineTimer); lineTimer = window.setInterval(() => morphTo((si + 1) % shapes.length), 2000); },
      pause() { window.clearInterval(lineTimer); },
    };

    // Bucles: giran los anillos y los caracteres del centro cambian de uno en uno.
    const loops: Playable[] = [
      animate("[data-orb-ring]", { rotate: 360, duration: 60000, ease: "linear", loop: true }),
      animate("[data-orb-ticks]", { rotate: -360, duration: 90000, ease: "linear", loop: true }),
      animate("[data-orb-bezel]", { rotate: 360, duration: 14000, ease: "inOutSine", loop: true }),
      animate("[data-orb-text]", { rotate: -360, duration: 120000, ease: "linear", loop: true }),
      animate(q("[data-orb-seg]"), { opacity: [1, 0.45], duration: 1400, delay: stagger(180), loop: true, alternate: true, ease: "inOutSine" }),
      chars,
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

  // --- En cifras: retículas con stagger desde el centro y números que se descifran ---
  $$("[data-stat]").forEach((tile, t) => {
    const GRID = 13;
    const dots = $$("[data-stat-dot]", tile);
    const value = tile.querySelector<HTMLElement>("[data-stat-value]")!;
    const label = tile.querySelector<HTMLElement>("[data-stat-label]")!;
    const finalValue = value.dataset.statValue!;
    const finalLabel = label.textContent ?? "";
    animate(dots, { scale: 0, opacity: 0.15, duration: 0 });
    value.textContent = "";

    // Onda: los puntos crecen y se encienden desde un índice de la retícula.
    let busy = false;
    const wave = (from: number | "center") => {
      if (busy) return;
      busy = true;
      createTimeline({ onComplete: () => (busy = false) })
        .add(dots, { scale: [{ to: 1.9, duration: 260, ease: "outQuad" }, { to: 1, duration: 520, ease: "inOutQuad" }], opacity: [{ to: 1, duration: 260 }, { to: 0.35, duration: 700 }], delay: stagger(26, { grid: [GRID, GRID], from }) });
    };

    onView(tile, () => {
      createTimeline({ defaults: { ease: "outExpo" } })
        .add(dots, { scale: [0, 1], opacity: [0, 0.35], duration: 700, delay: stagger(22, { grid: [GRID, GRID], from: "center" }) }, t * 120)
        .add(value, { innerHTML: scrambleText({ text: finalValue, chars: "░▒▓█", duration: 900 }) }, t * 120 + 250)
        .call(() => {
          // Pulso periódico, desfasado por mosaico; se pausa fuera de pantalla.
          const pulse = createTimeline({ loop: true, loopDelay: 2600 + t * 500 })
            .add(dots, { scale: [{ to: 1.35, duration: 300 }, { to: 1, duration: 600 }], ease: "inOutQuad", delay: stagger([0, 900], { grid: [GRID, GRID], from: "center" }) });
          whileVisible(tile, [pulse]);
        });
    }, 0.3);

    // Desde el cursor: el punto más cercano es el origen de la onda.
    const fromPointer = (ev: PointerEvent) => {
      const r = tile.getBoundingClientRect();
      const col = Math.min(GRID - 1, Math.max(0, Math.floor(((ev.clientX - r.left) / r.width) * GRID)));
      const row = Math.min(GRID - 1, Math.max(0, Math.floor(((ev.clientY - r.top) / r.height) * GRID)));
      return row * GRID + col;
    };
    tile.addEventListener("pointerenter", (ev) => {
      wave(fromPointer(ev));
      animate(label, { innerHTML: scrambleText({ text: finalLabel, chars: "lowercase", duration: 500 }) });
    });
    tile.addEventListener("pointerdown", (ev) => {
      busy = false;
      wave(fromPointer(ev));
      animate(value, { innerHTML: scrambleText({ text: finalValue, chars: "░▒▓█", duration: 600 }) });
    });
  });

  // --- "Sobre mí": mini demos SVG (dibujo + ruta, formación, morph) ---
  const demoStack = document.querySelector<HTMLElement>('[data-demo="stack"]');
  if (demoStack) {
    const draws = svg.createDrawable($$<SVGGeometryElement>("[data-draw]", demoStack));
    const labels = $$("[data-layer-label]", demoStack);
    const packet = demoStack.querySelector<SVGCircleElement>("[data-packet]")!;
    animate(draws, { draw: "0 0", duration: 0 });
    animate([...labels, packet], { opacity: 0, duration: 0 });
    onView(demoStack, () => {
      createTimeline({ defaults: { ease: "inOutQuad" } })
        .add(draws, { draw: ["0 0", "0 1"], duration: 900, delay: stagger(180) })
        .add(labels, { opacity: [0, 1], translateY: [6, 0], duration: 500, delay: stagger(120) }, "-=500")
        .add(packet, { opacity: [0, 1], duration: 300 })
        .call(() => {
          // El dato baja de la UI a la base de datos y regresa; cada capa se enciende al pasar.
          const route = svg.createMotionPath("#stack-route");
          const travel = animate(packet, { ...route, duration: 1800, ease: "inOutSine", loop: true, alternate: true });
          const glow = animate($$("[data-layer] rect", demoStack), { strokeWidth: [1.5, 3.5, 1.5], duration: 600, delay: stagger(600), loop: true, loopDelay: 1200, ease: "inOutSine" });
          whileVisible(demoStack, [travel, glow]);
        });
    }, 0.3);
  }

  const demoTeam = document.querySelector<HTMLElement>('[data-demo="team"]');
  if (demoTeam) {
    const members = $$<SVGCircleElement>("[data-member]", demoTeam);
    const lines = demoTeam.querySelector("[data-team-lines]")!;
    // Empiezan dispersos.
    members.forEach((m) => { m.setAttribute("cx", m.dataset.fx!); m.setAttribute("cy", m.dataset.fy!); });
    animate(lines, { opacity: 0, duration: 0 });
    // Valor por elemento leído de data-* (firma compatible con FunctionValue de anime.js).
    const fromData = (k: string) => (el?: unknown) => Number((el as HTMLElement).dataset[k]);
    onView(demoTeam, () => {
      const tl = createTimeline({ loop: true, loopDelay: 900, defaults: { ease: "inOutQuart" } })
        // El líder va primero; el equipo lo sigue escalonado.
        .add(members, { cx: fromData("tx"), cy: fromData("ty"), duration: 1100, delay: stagger(90) })
        .add(lines, { opacity: [0, 1], duration: 500 }, "-=300")
        .add(members, { r: (_?: unknown, i = 0) => (i === 0 ? [11, 14, 11] : [7, 9, 7]), duration: 700, delay: stagger(40, { from: "first" }) }, "+=200")
        .add(lines, { opacity: 0, duration: 400 }, "+=1300")
        .add(members, { cx: fromData("fx"), cy: fromData("fy"), duration: 1000, delay: stagger(60, { from: "last" }) }, "<<");
      whileVisible(demoTeam, [tl]);
    }, 0.3);
  }

  const demoAi = document.querySelector<HTMLElement>('[data-demo="ai"]');
  if (demoAi) {
    const cloud = demoAi.querySelector<SVGPathElement>("[data-morph-cloud]")!;
    const spark = demoAi.querySelector<SVGPathElement>("[data-morph-spark]")!;
    const back = demoAi.querySelector<SVGPathElement>("[data-morph-cloud-target]")!;
    const dots = $$("[data-ai-dot]", demoAi);
    cloud.style.transformOrigin = "150px 120px";
    animate([cloud, ...dots], { opacity: 0, duration: 0 });
    onView(demoAi, () => {
      animate(cloud, { opacity: [0, 1], scale: [0.8, 1], duration: 700, ease: "outBack(2)" });
      // Nube → destello de IA → nube, en bucle.
      const morph = createTimeline({ loop: true, loopDelay: 700, defaults: { duration: 1100, ease: "inOutQuart" } })
        .add(cloud, { d: svg.morphTo(spark, 1), fillOpacity: [0.18, 0.4], scale: [1, 1.08] }, 900)
        .add(cloud, { d: svg.morphTo(back, 1), fillOpacity: 0.18, scale: 1 }, "+=1000");
      const twinkle = animate(dots, { opacity: [0, 1, 0], scale: [0.5, 1.6, 0.5], duration: 1600, delay: stagger(260), loop: true, ease: "inOutSine" });
      whileVisible(demoAi, [morph, twinkle]);
    }, 0.3);
  }

  // --- Desarrollo móvil: cada línea de código construye su pieza en dos teléfonos ---
  const mobile = document.querySelector<HTMLElement>("[data-mobile]");
  if (mobile) {
    const tabs = $$<HTMLButtonElement>("[data-mobile-tab]", mobile);
    const panels = $$("[data-mobile-panel]", mobile);
    const devices = $$("[data-device]", mobile);
    const reload = mobile.querySelector<HTMLElement>("[data-reload]")!;
    const targets = mobile.querySelector<HTMLElement>("[data-targets]")!;
    const LINE = 260;
    let current = 0;
    let auto = true;
    let tl: ReturnType<typeof createTimeline> | undefined;
    let timer: number | undefined;
    const on = () => devices.filter((d) => !d.hasAttribute("data-off"));
    /** Piezas con esos nombres en los teléfonos encendidos (o en todos). */
    const parts = (names: string[], all = false) =>
      (all ? devices : on()).flatMap((d) => names.flatMap((n) => $$(`[data-part="${n}"]`, d)));
    const allParts = () => $$("[data-part]", mobile);
    const lit = (names: string[], state: boolean) => parts(names, true).forEach((p) => p.classList.toggle("is-lit", state));

    const show = (i: number) => {
      current = i;
      tl?.pause();
      const tab = tabs[i];
      const platforms = tab.dataset.platforms!.split(",");
      tabs.forEach((t, k) => t.setAttribute("aria-selected", String(k === i)));
      panels.forEach((p, k) => (k === i ? p.setAttribute("data-active", "") : p.removeAttribute("data-active")));
      mobile.style.setProperty("--mc", tab.dataset.color!);
      devices.forEach((d) => d.toggleAttribute("data-off", !platforms.includes(d.dataset.device === "ios" ? "iOS" : "Android")));
      targets.replaceChildren(...platforms.map((name) => {
        const el = document.createElement("span");
        el.className = "rounded-md border border-white/10 px-2 py-1 text-white";
        el.textContent = name;
        return el;
      }));
      // Quita los elementos agregados con "+" y deja la pantalla en blanco.
      $$("[data-added]", mobile).forEach((el) => el.remove());
      allParts().forEach((p) => p.classList.remove("is-lit"));
      animate(allParts(), { opacity: 0, duration: 200 });

      const lines = $$("[data-code-line]", panels[i]);
      animate(lines, { opacity: 0, duration: 0 });
      const timeline = createTimeline();
      tl = timeline;
      lines.forEach((line, k) => {
        const at = 250 + k * LINE;
        timeline.add(line, { opacity: [0, 1], translateX: [-8, 0], duration: 260, ease: "outQuad" }, at)
          .call(() => { lines.forEach((l) => l.removeAttribute("data-current")); line.setAttribute("data-current", ""); }, at);
        const names = line.dataset.builds?.split(" ");
        if (!names) return;
        const ps = parts(names);
        timeline.add(ps, { opacity: [0, 1], translateY: [14, 0], scale: [0.85, 1], duration: 650, delay: stagger(60), ease: "outBack(1.8)" }, at + 120)
          .call(() => ps.forEach((p) => p.classList.add("is-lit")), at + 120)
          .call(() => ps.forEach((p) => p.classList.remove("is-lit")), at + 900);
      });
      // El teléfono apagado muestra su pantalla tenue, sin construirse.
      const off = devices.filter((d) => d.hasAttribute("data-off")).flatMap((d) => $$("[data-part]", d));
      const flashes = on().flatMap((d) => $$("[data-flash]", d));
      const end = 250 + lines.length * LINE;
      if (off.length) timeline.add(off, { opacity: 1, duration: 400 }, 0);
      timeline
        .call(() => lines.forEach((l) => l.removeAttribute("data-current")), end)
        .add(reload, { scale: [1, 1.15, 1], duration: 450, ease: "outBack(3)" }, end)
        .add(flashes, { opacity: [0, 0.45, 0], duration: 700, ease: "outQuad" }, end)
        .add(parts(["fab"]), { rotate: [0, 180], duration: 600, ease: "outBack(2)" }, end + 100)
        .add(targets.children, { opacity: [0, 1], translateY: [6, 0], duration: 300, delay: stagger(80) }, end);
    };
    const loop = () => {
      window.clearTimeout(timer);
      if (!auto) return;
      timer = window.setTimeout(() => { show((current + 1) % tabs.length); loop(); }, 7500);
    };
    const stop = () => { auto = false; window.clearTimeout(timer); };

    animate($$("[data-code-line]", mobile), { opacity: 0, duration: 0 });
    animate(allParts(), { opacity: 0, duration: 0 });
    onView(mobile, () => {
      show(0);
      new IntersectionObserver(([e]) => (e.isIntersecting ? loop() : window.clearTimeout(timer))).observe(mobile);
    }, 0.3);
    tabs.forEach((t, i) => t.addEventListener("click", () => { stop(); show(i); }));

    // Pasar el cursor por una línea ilumina la pieza que construye.
    $$("[data-code-line][data-builds]", mobile).forEach((line) => {
      const names = line.dataset.builds!.split(" ");
      line.addEventListener("pointerenter", () => lit(names, true));
      line.addEventListener("pointerleave", () => lit(names, false));
    });

    // "+": agrega un elemento arriba de la lista de ese teléfono, con resorte.
    $$<HTMLButtonElement>("[data-fab]", mobile).forEach((fab) => fab.addEventListener("click", () => {
      const device = fab.closest<HTMLElement>("[data-device]")!;
      if (device.hasAttribute("data-off")) return;
      stop();
      const list = device.querySelector<HTMLElement>("[data-rows]")!;
      const row = list.querySelector<HTMLElement>("[data-part='rows']")!.cloneNode(true) as HTMLElement;
      row.removeAttribute("data-part");
      row.setAttribute("data-added", "");
      row.style.outline = "1.5px solid var(--mc)";
      row.style.outlineOffset = "2px";
      list.prepend(row);
      // Mantiene la lista corta: sale el último elemento.
      const rows = [...list.children] as HTMLElement[];
      if (rows.length > 5) rows.at(-1)!.remove();
      animate(row, { opacity: [0, 1], translateX: [-30, 0], scale: [0.6, 1], duration: 700, ease: "outElastic(1, .55)" });
      animate(rows.slice(1, 5), { translateY: [-12, 0], duration: 500, ease: "outBack(2)" });
      animate(fab, { scale: [0.8, 1], rotate: "+=90", duration: 500, ease: "outBack(3)" });
      window.setTimeout(() => (row.style.outlineColor = "transparent"), 700);
    }));
  }

  // --- Nube y DevOps: pipeline de despliegue ---
  const pipe = document.querySelector<HTMLElement>("[data-pipeline]");
  if (pipe) {
    const stages = $$<SVGGElement>("[data-stage]", pipe);
    const boxes = $$<SVGRectElement>("[data-stage-box]", pipe);
    const packet = pipe.querySelector<SVGCircleElement>("[data-pipe-packet]")!;
    const progress = svg.createDrawable(pipe.querySelector<SVGPathElement>("[data-pipe-progress]")!);
    const tiles = $$("[data-aws-tile]", pipe);
    const status = pipe.querySelector<HTMLElement>("[data-pipeline-status]")!;
    const statusText = pipe.querySelector<HTMLElement>("[data-status-text]")!;
    const lang = document.documentElement.lang === "en" ? "en" : "es";
    const TXT = lang === "en" ? { run: "deploying…", ok: "deployed" } : { run: "desplegando…", ok: "desplegado" };
    const route = svg.createMotionPath("#pipe-route");
    const TRAVEL = 4200;
    const n = stages.length;
    const setStatus = (running: boolean) => {
      statusText.textContent = running ? TXT.run : TXT.ok;
      status.style.color = running ? "#fbbf24" : "#6ee7b7";
      status.style.background = running ? "rgba(251,191,36,.12)" : "rgba(52,211,153,.1)";
    };
    onView(pipe, () => {
      const tl = createTimeline({ loop: true, loopDelay: 1600 })
        .call(() => setStatus(true), 0)
        .add(boxes, { strokeOpacity: 0.35, duration: 300 }, 0)
        .add(tiles, { opacity: 0.45, scale: 1, duration: 300 }, 0)
        .add(progress, { draw: ["0 0", "0 1"], duration: TRAVEL, ease: "linear" }, 0)
        .add(packet, { ...route, duration: TRAVEL, ease: "linear" }, 0);
      // Cada etapa se enciende cuando el paquete llega a ella.
      stages.forEach((st, i) => {
        const at = (TRAVEL * i) / (n - 1);
        tl.add(st, { scale: [1, 1.08, 1], duration: 500, ease: "outQuad" }, at);
        tl.add(boxes[i], { strokeOpacity: 1, strokeWidth: [1.5, 2.5], duration: 300 }, at);
      });
      // Al llegar a la nube: los servicios se encienden en onda y el estado cambia.
      tl.add(tiles, { opacity: [0.45, 1], scale: [0.92, 1], duration: 500, delay: stagger(45, { from: "first" }), ease: "outBack(2)" }, TRAVEL)
        .call(() => setStatus(false), TRAVEL + 300);
      whileVisible(pipe, [tl]);
    }, 0.25);
  }

  // --- IA y agentes: el agente recorre el ciclo de 6 etapas ---
  const agent = document.querySelector<HTMLElement>("[data-agent]");
  if (agent) {
    const N = 6, C = 200, R = 150;
    const dot = agent.querySelector<SVGCircleElement>("[data-agent-dot]")!;
    const trail = agent.querySelector<SVGCircleElement>("[data-agent-trail]")!;
    const stepEl = agent.querySelector<SVGTextElement>("[data-agent-step]")!;
    const rings = $$<SVGCircleElement>("[data-station-ring]", agent);
    const panels = $$("[data-agent-panel]", agent);
    const tabs = $$<HTMLButtonElement>("[data-agent-tab]", agent);
    const state = { a: 0 }; // ángulo recorrido en "estaciones" (0..N)
    let current = -1;
    let auto = true;
    let tween: { pause: () => unknown } | null = null;

    const place = () => {
      const ang = (state.a / N) * Math.PI * 2 - Math.PI / 2;
      dot.setAttribute("cx", String(C + R * Math.cos(ang)));
      dot.setAttribute("cy", String(C + R * Math.sin(ang)));
      trail.setAttribute("stroke-dasharray", `${(state.a % N) / N} 1`);
    };
    // Mini escenas por etapa (se crean al primer uso y se pausan al cambiar).
    const sceneSvgs = $$<SVGSVGElement>("[data-agent-scene]", agent);
    type ATL = ReturnType<typeof createTimeline>;
    const fb = (els: Element[]) => els.forEach((e) => { (e as SVGElement).style.transformBox = "fill-box"; (e as SVGElement).style.transformOrigin = "center"; });
    const agentScenes: ((g: SVGSVGElement) => ATL)[] = [
      // 01 · Frameworks: los bloques caen y se apilan
      (g) => createTimeline({ loop: true, loopDelay: 900 })
        .add($$("[data-block]", g), { translateY: [-160, 0], opacity: [0, 1], duration: 700, delay: stagger(220), ease: "outBounce" })
        .add($$("[data-block]", g), { opacity: 0, duration: 300, delay: stagger(60, { from: "last" }) }, "+=1400"),
      // 02 · Arquitectura: llamadas a herramientas y memoria
      (g) => {
        const msgs = $$<SVGCircleElement>("[data-msg]", g);
        return createTimeline({ loop: true, loopDelay: 300 })
          .add($$("[data-call]", g), { strokeOpacity: [0.4, 1, 0.4], duration: 600, delay: stagger(350) }, 0)
          .add(msgs, { cx: (el?: unknown) => [200, Number((el as SVGElement).dataset.tx), 200], cy: (el?: unknown) => [80, Number((el as SVGElement).dataset.ty), 80], opacity: [{ to: 1, duration: 100 }, { to: 1, duration: 1000 }, { to: 0, duration: 100 }], duration: 1200, delay: stagger(350), ease: "inOutSine" }, 0)
          .add($$("[data-memory]", g), { scaleX: [0.1, 1], duration: 2400, ease: "linear" }, 0);
      },
      // 03 · Ejecución segura: el bot choca con el sandbox y el presupuesto se agota
      (g) => {
        const bot = g.querySelector("[data-bot]")!;
        fb($$("[data-shield]", g));
        return createTimeline({ loop: true, loopDelay: 400 })
          .add($$("[data-budget]", g), { scaleX: [1, 0], duration: 3000, ease: "linear" }, 0)
          .add(bot, { cx: [200, 140, 250, 284], cy: [74, 50, 100, 74], duration: 1600, ease: "inOutSine" }, 0)
          .add($$("[data-sandbox]", g), { strokeWidth: [1.5, 4, 1.5], duration: 400 }, 1550)
          .add($$("[data-shield]", g), { opacity: [0, 1, 0], scale: [0.5, 1.2, 1], duration: 700 }, 1550)
          .add(bot, { cx: 220, cy: 74, duration: 500, ease: "outBack(2)" }, 1700)
          .add(bot, { fillOpacity: [1, 0.3, 1], duration: 400 }, 2700);
      },
      // 04 · Evaluación: casos del golden set y métricas
      (g) => {
        const cases = $$("[data-case]", g);
        const score = g.querySelector<SVGTextElement>("[data-score]")!;
        const val = { v: 0 };
        return createTimeline({ loop: true, loopDelay: 1000 })
          .add(cases, { fill: (_?: unknown, i = 0) => (i % 7 === 3 ? "#f87171" : "#34d399"), fillOpacity: [0.12, 0.9], duration: 250, delay: stagger(45, { from: "random" }) }, 0)
          .add($$("[data-metric]", g), { scaleX: { from: 0, to: (el?: unknown) => Number((el as SVGElement).dataset.v) }, duration: 900, delay: stagger(200), ease: "outExpo" }, 800)
          .add(val, { v: [0, 0.88], duration: 1000, ease: "outExpo", onUpdate: () => (score.textContent = val.v.toFixed(2)) }, 800)
          .add(cases, { fillOpacity: 0.12, fill: "#ffffff", duration: 300 }, "+=1500");
      },
      // 05 · Observabilidad: métrica en vivo, pico y alerta
      (g) => {
        const chart = svg.createDrawable($$<SVGPathElement>("[data-chart]", g));
        fb($$("[data-alert]", g));
        return createTimeline({ loop: true, loopDelay: 600 })
          .add(chart, { draw: ["0 0", "0 1"], duration: 2200, ease: "linear" }, 0)
          .add($$("[data-alert]", g), { opacity: [0, 1], scale: [0.6, 1], duration: 400, ease: "outBack(3)" }, 1150)
          .add($$("[data-log]", g), { opacity: [0, 0.6], translateX: [-8, 0], duration: 300, delay: stagger(350) }, 300)
          .add($$("[data-alert]", g), { opacity: 0, duration: 300 }, "+=900");
      },
      // 06 · Infraestructura: terraform apply crea los recursos
      (g) => createTimeline({ loop: true, loopDelay: 800 })
        .add($$("[data-res]", g), { opacity: [0, 1], translateY: [10, 0], duration: 400, delay: stagger(220), ease: "outBack(2)" }, 200)
        .add($$("[data-applied]", g), { opacity: [0, 1], duration: 400 })
        .add([...$$("[data-res]", g), ...$$("[data-applied]", g)], { opacity: 0, duration: 300 }, "+=1500"),
    ];
    const agentTls: (ATL | undefined)[] = [];
    let agentScene = -1;
    const playAgentScene = (i: number) => {
      if (agentScene >= 0) agentTls[agentScene]?.pause();
      agentScene = i;
      const g = sceneSvgs.find((x) => x.dataset.agentScene === String(i));
      if (!g) return;
      agentTls[i] ??= agentScenes[i](g);
      agentTls[i]!.restart();
    };
    // Al entrar en pantalla la escena activa arranca desde el inicio; al salir, se pausa.
    new IntersectionObserver(([e]) => {
      const tl = agentTls[agentScene];
      if (tl) e.isIntersecting ? tl.restart() : tl.pause();
    }, { threshold: 0.2 }).observe(agent);
    const show = (i: number) => {
      if (i === current) return;
      current = i;
      stepEl.textContent = String(i + 1).padStart(2, "0");
      playAgentScene(i);
      rings.forEach((r, k) => animate(r, { scale: k === i ? 1.3 : 1, strokeWidth: k === i ? 4 : 2, duration: 500, ease: "outBack(2)" }));
      tabs.forEach((t, k) => t.setAttribute("aria-selected", String(k === i)));
      panels.forEach((p, k) => (k === i ? p.setAttribute("data-active", "") : p.removeAttribute("data-active")));
      const panel = panels[i];
      animate(panel, { opacity: [0, 1], translateX: [20, 0], duration: 500, ease: "outExpo" });
      animate($$("[data-agent-chip]", panel), { opacity: [0, 1], scale: [0.8, 1], duration: 400, delay: stagger(45), ease: "outBack(2)" });
    };
    // Avanza a la siguiente estación con un tramo animado del agente.
    const goTo = (i: number, dur = 1100) => {
      tween?.pause();
      const target = i <= Math.floor(state.a % N) && state.a > 0 ? Math.ceil(state.a / N) * N + i : Math.floor(state.a / N) * N + i;
      tween = animate(state, { a: target, duration: dur, ease: "inOutQuart", onUpdate: place, onComplete: () => show(i % N) });
    };
    let timer: number | undefined;
    const loop = () => {
      window.clearTimeout(timer);
      if (!auto) return;
      timer = window.setTimeout(() => { goTo((current + 1) % N); loop(); }, 3000);
    };
    place();
    show(0);
    onView(agent, () => {
      animate(rings, { scale: [0, 1], duration: 600, delay: stagger(90), ease: "outBack(2)" });
      new IntersectionObserver(([e]) => (e.isIntersecting ? loop() : window.clearTimeout(timer))).observe(agent);
    }, 0.3);
    const pick = (i: number) => { auto = false; window.clearTimeout(timer); if (i === current) { playAgentScene(i); return; } goTo(i, 700); };
    $$("[data-station]", agent).forEach((st, i) => st.addEventListener("click", () => pick(i)));
    tabs.forEach((t, i) => t.addEventListener("click", () => pick(i)));
  }

  // --- Educación: los birretes se dibujan y las tarjetas entran escalonadas ---
  const caps = $$<SVGGeometryElement>("[data-degree-cap] svg > *");
  if (caps.length) {
    const capStrokes = svg.createDrawable(caps);
    animate(capStrokes, { draw: "0 0", duration: 0 });
    onView(caps[0].closest("ul")!, () => {
      animate(capStrokes, { draw: ["0 0", "0 1"], duration: 1200, delay: stagger(60), ease: "inOutQuad" });
      animate($$("[data-degree-abbr]"), { innerHTML: scrambleText({ chars: "░▒▓█", duration: 900 }) });
    }, 0.3);
  }
  if (certList) {
    const cards = $$("[data-cert]", certList);
    animate(cards, { opacity: 0, duration: 0 });
    onView(certList, () => animate(cards, { opacity: [0, 1], translateY: [20, 0], scale: [0.95, 1], duration: 600, delay: stagger(70), ease: "outExpo" }), 0.15);
  }

  // --- Contacto: titular que reacciona al cursor, radar y correo que se descifra ---
  const contact = document.querySelector<HTMLElement>("[data-contact]");
  if (contact) {
    const title = contact.querySelector<HTMLElement>("[data-contact-title]")!;
    const { chars } = splitText(title, { chars: true });
    animate(chars, { opacity: 0, duration: 0 });
    onView(contact, () => {
      animate(chars, { opacity: [0, 1], translateY: ["-80%", "0%"], rotate: () => [Math.random() * 30 - 15, 0], duration: 900, delay: stagger(35, { from: "center" }), ease: "outElastic(1, .6)" });
      const radar = animate($$("[data-radar]", contact), { scale: [0.15, 1.15], opacity: [0.55, 0], duration: 4000, delay: stagger(1000), loop: true, ease: "outQuad" });
      whileVisible(contact, [radar]);
    }, 0.25);

    // Las letras cercanas al cursor se levantan en ola.
    if (window.matchMedia("(hover: hover)").matches) {
      let raf = 0;
      contact.addEventListener("pointermove", (ev) => {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          const base = getComputedStyle(title).color;
          chars.forEach((ch) => {
            const r = ch.getBoundingClientRect();
            const d = Math.hypot(ev.clientX - (r.left + r.width / 2), (ev.clientY - (r.top + r.height / 2)) * 1.6);
            const lift = Math.max(0, 1 - d / 220);
            animate(ch, { translateY: -lift * 22, color: lift > 0.45 ? "#fde68a" : base, duration: 350, ease: "outQuad" });
          });
        });
      });
      contact.addEventListener("pointerleave", () => animate(chars, { translateY: 0, color: getComputedStyle(title).color, duration: 700, delay: stagger(15), ease: "outElastic(1, .5)" }));
    }

    // Correo: se descifra al pasar el cursor.
    const email = contact.querySelector<HTMLElement>("[data-contact-email] span");
    contact.querySelector("[data-contact-email]")?.addEventListener("pointerenter", () => {
      if (email) animate(email, { innerHTML: scrambleText({ text: email.textContent ?? "", chars: "a-z0-9@.", duration: 500 }) });
    });
  }

  // --- Recomendación: palabras que se encienden, comilla que se dibuja ---
  const quote = document.querySelector<HTMLElement>("[data-quote]");
  if (quote) {
    const text = quote.querySelector<HTMLElement>("[data-quote-text]")!;
    const { words } = splitText(text, { words: true });
    const marks = svg.createDrawable($$<SVGPathElement>("[data-quote-mark]", quote));
    const line = quote.querySelector("[data-quote-line]");
    animate(words, { opacity: 0.12, duration: 0 });
    animate(marks, { draw: "0 0", duration: 0 });
    onView(quote, () => {
      animate(marks, { draw: ["0 0", "0 1"], duration: 1000, delay: stagger(200), ease: "inOutQuad" });
      if (line) animate(line, { scaleY: [0, 1], duration: 1400, ease: "outExpo", delay: 400 });
      animate(words, { opacity: [0.12, 1], duration: 400, delay: stagger(35, { start: 300 }), ease: "outQuad" });
      // Las frases clave brillan al final.
      animate($$("[data-quote-hi]", quote), { textShadow: ["0 0 0 rgba(253,230,138,0)", "0 0 24px rgba(253,230,138,.55)", "0 0 0 rgba(253,230,138,0)"], duration: 1600, delay: stagger(250, { start: 300 + words.length * 35 }), ease: "inOutSine" });
    }, 0.3);
  }

  // --- ADR: el documento se escribe y el diagrama muestra la decisión en acción ---
  const adr = document.querySelector<HTMLElement>("[data-adr]");
  if (adr) {
    const lines = $$("[data-adr-line]", adr);
    const nodes = $$<SVGGElement>("[data-adr-node]", adr);
    const packets = $$<SVGCircleElement>("[data-adr-packet]", adr);
    const msgs = $$<SVGRectElement>("[data-adr-msg]", adr);
    const ok = adr.querySelector<SVGTextElement>("[data-adr-ok]")!;
    animate(lines, { opacity: 0, duration: 0 });
    onView(adr, () => {
      animate(lines, { opacity: [0, 1], translateX: [-10, 0], duration: 400, delay: stagger(110), ease: "outQuad" });
      animate(nodes, { scale: [0.6, 1], opacity: [0, 1], duration: 600, delay: stagger(120, { start: 200 }), ease: "outBack(2)" });
      const route = svg.createMotionPath("#adr-route");
      const flow = createTimeline({ loop: true, loopDelay: 800 })
        // Llegan peticiones y se encolan.
        .add(msgs, { opacity: [0.25, 1], scale: [0.6, 1], duration: 250, delay: stagger(180) }, 0)
        // Los mensajes viajan de la API al correo, pasando por cola y worker.
        .add(packets, { ...route, opacity: [{ to: 1, duration: 100 }, { to: 1, duration: 1500 }, { to: 0, duration: 100 }], duration: 1700, ease: "inOutSine", delay: stagger(300) }, 300)
        .add(nodes, { scale: [1, 1.1, 1], duration: 400, delay: stagger(380, { start: 0 }) }, 400)
        .add(msgs, { opacity: 0.25, duration: 300, delay: stagger(200) }, 900)
        .add(ok, { opacity: [0, 1, 0], translateY: [4, 0, 0], duration: 1200 }, 2000);
      whileVisible(adr, [flow]);
    }, 0.25);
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
