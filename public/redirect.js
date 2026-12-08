// Redirige "/" según el idioma del navegador (respaldo para entornos sin Vercel).
var l = (navigator.language || "es").toLowerCase();
location.replace(l.indexOf("es") === 0 ? "/es/" : "/en/");
