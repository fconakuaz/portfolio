// Aplica el tema guardado antes de pintar (evita el parpadeo). Script externo por la CSP.
try {
  var t = localStorage.getItem("theme");
  if (t === "light" || t === "dark") document.documentElement.dataset.theme = t;
} catch (e) {}
