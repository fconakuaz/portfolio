// Escenas de scroll al estilo Apple: Lenis suaviza el desplazamiento y
// anime.js (onScroll + sync) liga cada animación al progreso del scroll.
import Lenis from "lenis";
import { animate, onScroll, stagger, svg } from "animejs";

const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!reduce) {
  // --- Scroll suave ---
  // lerp más alto = respuesta más inmediata (se siente ligero, no "pesado").
  const lenis = new Lenis({ lerp: 0.14, anchors: { offset: -72 } });
  const raf = (t: number) => {
    lenis.raf(t);
    requestAnimationFrame(raf);
  };
  requestAnimationFrame(raf);

  // --- Hero: se aleja y se desvanece al bajar ---
  const hero = document.querySelector<HTMLElement>("[data-hero-scene]");
  if (hero) {
    animate(hero, {
      opacity: [1, 0],
      scale: [1, 0.92],
      translateY: [0, -80],
      ease: "linear",
      autoplay: onScroll({ target: hero, enter: "top top", leave: "bottom top", sync: 0.25 }),
    });
  }

  // --- Escena: órbita de proyectos ligada al scroll ---
  const scene = document.querySelector<HTMLElement>('[data-scene="orbit"]');
  const orbit = document.querySelector<SVGSVGElement>("[data-orbit]");
  if (scene && orbit) {
    const $ = <T extends Element>(q: string, root: ParentNode = document) => [...root.querySelectorAll<T>(q)];
    const $$ = $;
    const cards = $<HTMLElement>("[data-orbit-card]");
    const nodes = $<SVGGElement>("[data-orbit-node]", orbit);
    const labels = $<SVGGElement>("[data-orbit-label]", orbit);
    const lines = $<SVGLineElement>("[data-orbit-line]", orbit);
    const packets = $<SVGCircleElement>("[data-orbit-packet]", orbit);
    const steps = $<HTMLElement>("[data-orbit-step]");
    const n = cards.length;
    const desktop = window.matchMedia("(min-width: 1024px)");
    let active = -1;
    let packet: { pause: () => unknown } | null = null;

    // Giros continuos de fondo.
    animate("[data-orbit-ticks]", { rotate: 360, duration: 80000, ease: "linear", loop: true });
    animate("[data-orbit-dash]", { rotate: -360, duration: 40000, ease: "linear", loop: true });
    animate("[data-orbit-pulse]", { scale: [0.9, 1.15], opacity: [0.6, 1], duration: 1800, alternate: true, loop: true, ease: "inOutSine" });

    // Entrada: las líneas se dibujan y los nodos aparecen escalonados.
    const drawables = svg.createDrawable(lines);
    animate(drawables, { draw: "0 0", duration: 0 });
    animate(nodes, { scale: 0, duration: 0 });
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      animate(drawables, { draw: ["0 0", "0 1"], duration: 900, delay: stagger(120), ease: "inOutQuad" });
      animate(nodes, { scale: [0, 1], duration: 800, delay: stagger(120, { start: 300 }), ease: "outBack(2)" });
    }, { threshold: 0.3 });
    io.observe(orbit);

    const setActive = (i: number) => {
      if (i === active) return;
      const prev = active;
      active = i;
      // La órbita gira para dejar el nodo activo frente al texto (izquierda en escritorio, abajo en móvil).
      const target = desktop.matches ? 270 : 180;
      const rotate = target - (360 / n) * i;
      animate("[data-orbit-spin]", { rotate, duration: 1100, ease: "inOutQuart" });
      animate(labels, { rotate: -rotate, duration: 1100, ease: "inOutQuart" });
      // Nodo activo: crece y brilla; los demás se atenúan.
      nodes.forEach((node, k) => animate(node, { scale: k === i ? 1.25 : 0.85, opacity: k === i ? 1 : 0.45, duration: 700, ease: "outBack(1.6)" }));
      lines.forEach((l, k) => animate(l, { strokeOpacity: k === i ? 0.9 : 0.15, strokeWidth: k === i ? 3 : 1.5, duration: 600 }));
      // Partícula que viaja del nodo activo al núcleo.
      packet?.pause();
      packets.forEach((pk) => (pk.style.opacity = "0"));
      const pk = packets[i];
      const x = Number(pk.getAttribute("cx")), y = Number(pk.getAttribute("cy"));
      pk.style.opacity = "1";
      packet = animate(pk, { cx: [x, 300], cy: [y, 300], r: [5, 2], duration: 1300, ease: "inQuad", loop: true, loopDelay: 250 });
      // Tarjetas: sale la anterior y entra la nueva.
      if (prev >= 0) {
        const old = cards[prev];
        animate(old, { opacity: [1, 0], translateY: [0, -24], duration: 350, ease: "inQuad", onComplete: () => old.removeAttribute("data-active") });
      }
      const card = cards[i];
      card.setAttribute("data-active", "");
      animate(card, { opacity: [0, 1], translateY: [24, 0], duration: 600, delay: prev >= 0 ? 200 : 0, ease: "outExpo" });
      const media = card.querySelector("[data-orbit-media]");
      if (media) animate(media, { clipPath: ["inset(0 100% 0 0 round 12px)", "inset(0 0% 0 0 round 12px)"], scale: [1.04, 1], duration: 900, delay: prev >= 0 ? 150 : 0, ease: "outExpo" });
      const badge = card.querySelector("[data-highlight]");
      if (badge) animate(badge, { opacity: [0, 1], translateX: [-16, 0], duration: 600, delay: 350, ease: "outBack(2)" });
      animate(card.querySelectorAll("li"), { opacity: [0, 1], scale: [0.8, 1], duration: 400, delay: stagger(40, { start: 350 }), ease: "outBack(2)" });
      // Contador del núcleo.
      const count = orbit.querySelector("[data-orbit-count]");
      if (count) count.textContent = String(i + 1).padStart(2, "0");
    };

    // El progreso del scroll dentro de la escena decide el proyecto activo y llena las barras.
    onScroll({
      target: scene,
      enter: "top top",
      leave: "bottom bottom",
      onUpdate: (self) => {
        const p = Math.min(0.9999, Math.max(0, self.progress));
        const i = Math.floor(p * n);
        steps.forEach((st, k) => (st.style.scale = `${Math.min(1, Math.max(0, p * n - k))} 1`));
        setActive(i);
      },
    });
    // Las tarjetas se apilan en absoluto: el contenedor toma la altura de la más alta.
    const box = document.querySelector<HTMLElement>("[data-orbit-cards]");
    const fit = () => {
      if (!box) return;
      box.style.minHeight = "0px";
      box.style.minHeight = `${Math.max(...cards.map((c) => c.offsetHeight))}px`;
    };
    fit();
    window.addEventListener("resize", fit);
    $$<HTMLImageElement>("[data-orbit-card] img").forEach((img) => img.addEventListener("load", fit, { once: true }));

    // Brillo pulsante de los sellos destacados y de sus etiquetas en la órbita.
    animate("[data-highlight]", { scale: [1, 1.06], duration: 1100, alternate: true, loop: true, ease: "inOutSine" });
    animate($("[data-orbit-tag]", orbit), { translateY: [0, -4], duration: 1200, alternate: true, loop: true, ease: "inOutSine" });

    setActive(0);
    desktop.addEventListener("change", () => { const i = active; active = -1; setActive(i); });
  }
}
