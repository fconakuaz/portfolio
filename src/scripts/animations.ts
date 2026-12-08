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

  // --- Diagramas: cajas y flechas se dibujan al aparecer ---
  document.querySelectorAll<SVGSVGElement>("[data-diagram]").forEach((d) => {
    const nodes = d.querySelectorAll("[data-node] rect, [data-node] text");
    const edges = svg.createDrawable(d.querySelectorAll("[data-edge]"));
    animate(nodes, { opacity: 0, duration: 0 });
    animate(edges, { draw: "0 0", duration: 0 });
    const obs = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      obs.disconnect();
      const tl = createTimeline({ defaults: { ease: "outQuad" } });
      tl.add(nodes, { opacity: [0, 1], scale: [0.9, 1], duration: 400, delay: stagger(90) });
      tl.add(edges, { draw: ["0 0", "0 1"], duration: 500, delay: stagger(150) }, "-=500");
    }, { threshold: 0.4 });
    obs.observe(d);
  });

  // --- Portadas: elementos flotando suavemente ---
  animate("[data-float]", {
    translateY: [-4, 4],
    duration: 3000,
    delay: stagger(400),
    alternate: true,
    loop: true,
    ease: "inOutSine",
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
