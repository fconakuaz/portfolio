// Escenas de scroll al estilo Apple: Lenis suaviza el desplazamiento y
// anime.js (onScroll + sync) liga cada animación al progreso del scroll.
import Lenis from "lenis";
import { animate, onScroll } from "animejs";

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

  // --- Escena 2: la captura crece hasta llenar la pantalla ---
  const zoomScene = document.querySelector<HTMLElement>('[data-scene="zoom"]');
  const frame = document.querySelector<HTMLElement>("[data-zoom-frame]");
  const copy = document.querySelector<HTMLElement>("[data-zoom-copy]");
  if (zoomScene && frame && copy) {
    const scroll = () => onScroll({ target: zoomScene, enter: "top top", leave: "bottom bottom", sync: 0.25 });
    animate(frame, {
      scale: [0.55, 1.12],
      rotateX: [18, 0],
      borderRadius: ["2rem", "0.5rem"],
      ease: "inOutSine",
      autoplay: scroll(),
    });
    animate(copy, {
      opacity: [1, 0],
      translateY: [0, -60],
      scale: [1, 0.9],
      ease: "outQuad",
      autoplay: onScroll({ target: zoomScene, enter: "top top", leave: "center center", sync: 0.25 }),
    });
  }
}
