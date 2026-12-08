import { animate, stagger, splitText, createTimeline, svg } from "animejs";

const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// --- Sección activa en el menú (funciona incluso con movimiento reducido) ---
const links = document.querySelectorAll<HTMLAnchorElement>("[data-nav]");
const sections = [...links]
  .map((l) => document.querySelector<HTMLElement>(l.hash))
  .filter((s): s is HTMLElement => !!s);
const spy = new IntersectionObserver(
  (entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      links.forEach((l) =>
        l.toggleAttribute("aria-current", l.hash === `#${e.target.id}`),
      );
    }
  },
  { rootMargin: "-40% 0px -55% 0px" },
);
sections.forEach((s) => spy.observe(s));

if (!reduce) {
  document.documentElement.classList.add("anim");

  // --- Hero ---
  const name = document.querySelector<HTMLElement>("[data-split]");
  const intro = createTimeline({ defaults: { ease: "outExpo" } });
  intro.add("[data-hero]", { opacity: [0, 1], translateY: [24, 0], duration: 900, delay: stagger(110) });
  if (name) {
    const { chars } = splitText(name, { chars: { wrap: "clip" } });
    intro.add(
      chars,
      { translateY: ["110%", "0%"], duration: 800, delay: stagger(35) },
      "-=700",
    );
  }

  // --- Retícula de puntos en onda ---
  animate("[data-dot]", {
    scale: [1, 2.2, 1],
    opacity: [0.3, 1, 0.3],
    duration: 1800,
    delay: stagger(60, { grid: [24, 12], from: "center" }),
    loop: true,
    loopDelay: 1500,
    ease: "inOutSine",
  });

  // --- Ventana de código: escribe línea por línea ---
  intro.add(
    "[data-code-line]",
    { opacity: [0, 1], translateX: [-12, 0], duration: 350, delay: stagger(140) },
    "-=600",
  );
  animate("[data-caret]", { opacity: [1, 0], duration: 550, loop: true, alternate: true, ease: "steps(1)" });

  // --- Marquesina de tecnologías ---
  document.querySelectorAll<HTMLElement>("[data-marquee]").forEach((row) => {
    const right = row.dataset.marquee === "right";
    animate(row, {
      translateX: right ? ["-50%", "0%"] : ["0%", "-50%"],
      duration: row.children.length * 1400,
      ease: "linear",
      loop: true,
    });
  });

  // --- Ilustraciones de proyectos ---
  const onView = (el: Element, fn: () => void) => {
    const o = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      o.disconnect();
      fn();
    }, { threshold: 0.3 });
    o.observe(el);
  };
  document.querySelectorAll<HTMLElement>("[data-art]").forEach((art) => {
    const $ = (q: string) => art.querySelectorAll(q);
    // Cada ilustración tiene solo algunas piezas: anima únicamente las que existen.
    const run = (q: string, params: Parameters<typeof animate>[1]) => {
      const els = $(q);
      if (els.length) animate(els, params);
    };
    for (const el of $("[data-hand-m], [data-hand-h]")) (el as SVGElement).style.transformOrigin = "92px 100px";
    run("[data-hand-m]", { rotate: 360, duration: 6000, ease: "linear", loop: true });
    run("[data-hand-h]", { rotate: 360, duration: 72000, ease: "linear", loop: true });
    for (const el of $("[data-bar]")) (el as SVGElement).style.transformBox = "fill-box";
    for (const el of $("[data-bar]")) (el as SVGElement).style.transformOrigin = "bottom";
    run("[data-twinkle]", { opacity: [0.2, 1], scale: [0.6, 1.1], duration: 1200, delay: stagger(220), loop: true, alternate: true, ease: "inOutSine" });
    run("[data-medal]", { translateY: [-4, 4], duration: 2400, loop: true, alternate: true, ease: "inOutSine" });
    run("[data-pulse]", { opacity: [1, 0.3], duration: 900, delay: stagger(300), loop: true, alternate: true });
    onView(art, () => {
      run("[data-bar]", { scaleY: [0, 1], duration: 900, delay: stagger(90), ease: "outBack" });
      run("[data-progress]", { width: [0, 70], duration: 1400, ease: "outExpo" });
      const line = $("[data-chart]");
      if (line.length) animate(svg.createDrawable(line), { draw: ["0 0", "0 1"], duration: 1600, ease: "inOutQuad", loop: true, loopDelay: 1800 });
    });
  });

  // --- Reveal al hacer scroll ---
  const reveal = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        reveal.unobserve(e.target);
        animate(e.target, { opacity: [0, 1], translateY: [32, 0], duration: 800, ease: "outExpo" });
      }
    },
    { threshold: 0.15 },
  );
  document.querySelectorAll("[data-reveal]").forEach((el) => reveal.observe(el));

  // --- Línea de la timeline ---
  const line = document.querySelector<HTMLElement>("[data-tline]");
  if (line) {
    line.style.transformOrigin = "top";
    const lineObs = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      lineObs.disconnect();
      animate(line, { scaleY: [0, 1], duration: 1600, ease: "inOutQuad" });
    });
    lineObs.observe(line);
  }

  // --- Contadores ---
  document.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
    const end = Number(el.dataset.count);
    const obs = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      obs.disconnect();
      const o = { v: 0 };
      animate(o, {
        v: end,
        duration: 1600,
        ease: "outExpo",
        onUpdate: () => (el.textContent = String(Math.round(o.v))),
      });
    });
    obs.observe(el);
  });

  // --- Chips de habilidades ---
  document.querySelectorAll<HTMLElement>("[data-chips]").forEach((group) => {
    const obs = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      obs.disconnect();
      animate(group.querySelectorAll("li"), {
        opacity: [0, 1],
        scale: [0.7, 1],
        duration: 600,
        ease: "outBack",
        delay: stagger(60),
      });
    });
    obs.observe(group);
  });

  // --- Inclinación de tarjetas con el cursor ---
  if (window.matchMedia("(hover: hover)").matches) {
    document.querySelectorAll<HTMLElement>("[data-tilt]").forEach((card) => {
      card.addEventListener("pointermove", (ev) => {
        const r = card.getBoundingClientRect();
        const x = (ev.clientX - r.left) / r.width - 0.5;
        const y = (ev.clientY - r.top) / r.height - 0.5;
        animate(card, { rotateY: x * 8, rotateX: -y * 8, duration: 300, ease: "outQuad" });
      });
      card.addEventListener("pointerleave", () =>
        animate(card, { rotateX: 0, rotateY: 0, duration: 500, ease: "outQuad" }),
      );
    });
  }
}

// --- Brillo de tarjetas (solo CSS vars, no es animación) ---
document.querySelectorAll<HTMLElement>(".spot").forEach((el) => {
  el.addEventListener("pointermove", (ev) => {
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${ev.clientX - r.left}px`);
    el.style.setProperty("--my", `${ev.clientY - r.top}px`);
  });
});

// --- Email ofuscado: se ensambla en el cliente para evitar scrapers ---
document.querySelectorAll<HTMLAnchorElement>("[data-email]").forEach((a) => {
  const addr = `${a.dataset.user}@${a.dataset.domain}`;
  a.href = `mailto:${addr}`;
  const label = a.querySelector("span");
  if (label) label.textContent = addr;
});
