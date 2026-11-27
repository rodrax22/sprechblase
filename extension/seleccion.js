(() => {
  // Si ya hay una selección activa, no crear otra
  if (document.getElementById("wh-capa")) return;

  // Capa semitransparente que cubre toda la pantalla
  const capa = document.createElement("div");
  capa.id = "wh-capa";
  Object.assign(capa.style, {
    position: "fixed", inset: "0", zIndex: "2147483647",
    cursor: "crosshair", background: "rgba(0, 0, 0, 0.25)"
  });

  // El rectángulo que se dibuja
  const caja = document.createElement("div");
  Object.assign(caja.style, {
    position: "fixed", display: "none",
    border: "2px dashed #ff4081", background: "rgba(255, 64, 129, 0.15)"
  });

  capa.appendChild(caja);
  document.body.appendChild(capa);

  let inicioX = 0, inicioY = 0, arrastrando = false;
  let seleccion = { x: 0, y: 0, ancho: 0, alto: 0 };

  function actualizar(e) {
    seleccion = {
      x: Math.min(inicioX, e.clientX),
      y: Math.min(inicioY, e.clientY),
      ancho: Math.abs(e.clientX - inicioX),
      alto: Math.abs(e.clientY - inicioY)
    };
    caja.style.left = seleccion.x + "px";
    caja.style.top = seleccion.y + "px";
    caja.style.width = seleccion.ancho + "px";
    caja.style.height = seleccion.alto + "px";
  }

  capa.addEventListener("mousedown", (e) => {
    arrastrando = true;
    inicioX = e.clientX;
    inicioY = e.clientY;
    caja.style.display = "block";
    actualizar(e);
  });

  capa.addEventListener("mousemove", (e) => {
    if (arrastrando) actualizar(e);
  });

  capa.addEventListener("mouseup", () => {
    arrastrando = false;
    capa.remove();
    browser.runtime.sendMessage({
      tipo: "seleccion",
      ...seleccion,
      escala: window.devicePixelRatio
    });
  });

  // Tecla Escape para cancelar
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") capa.remove();
  }, { once: true });
})();