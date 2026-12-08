// Mejora progresiva: los <img data-parallax> se sirven como imágenes normales.
// Si hay JS y el usuario no pidió reducir el movimiento, se cambian por
// <img-auto-parallax> con un mapa de profundidad precalculado (`pnpm depth`),
// así no se descarga ningún modelo y basta con WebGL.
const imgs = document.querySelectorAll<HTMLImageElement>("img[data-parallax]");
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const idle = () =>
  new Promise<void>((r) =>
    "requestIdleCallback" in window ? requestIdleCallback(() => r(), { timeout: 2500 }) : setTimeout(r, 1200),
  );

// Espera a que la primera imagen esté cerca de la pantalla (~1 pantalla antes):
// así la librería (~290 KB) no se descarga si el visitante no llega a esa sección.
const near = (el: Element) =>
  new Promise<void>((r) => {
    const o = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { o.disconnect(); r(); }
    }, { rootMargin: "100% 0px" });
    o.observe(el.closest("section") ?? el);
  });

if (imgs.length && !reduce && window.isSecureContext) {
  await near(imgs[0]);
  await idle();
  const { defineImgAutoParallax } = await import("img-auto-parallax");
  defineImgAutoParallax();
  imgs.forEach((img) => {
    const el = document.createElement("img-auto-parallax");
    for (const a of ["src", "alt", "width", "height", "class", "style"]) {
      const v = img.getAttribute(a);
      if (v !== null) el.setAttribute(a, v);
    }
    el.setAttribute("src-depth", img.dataset.parallax!);
    el.setAttribute("strength", img.dataset.strength ?? "1");
    el.setAttribute("trigger", "auto");
    el.style.display = "block";
    img.replaceWith(el);
  });
}

export {};
