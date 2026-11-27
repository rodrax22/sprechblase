// Dirección de tu servidor
const SERVIDOR = "http://192.168.0.200:8765";

const botonSeleccionar = document.getElementById("seleccionar");
const mensaje = document.getElementById("mensaje");
const captura = document.getElementById("captura");
const resultado = document.getElementById("resultado");
const aleman = document.getElementById("aleman");
const ingles = document.getElementById("ingles");
const tip = document.getElementById("tip");
const tiempo = document.getElementById("tiempo");
const botonGuardar = document.getElementById("guardar");



// Aquí guardamos la última traducción, para poder guardarla con el botón
let ultimoResultado = null;



// 1. Al tocar "Seleccionar", inyectar el script en la página
botonSeleccionar.addEventListener("click", async () => {
  const permitido = await browser.permissions.request({ origins: ["<all_urls>"] });
  if (!permitido) {
    mensaje.textContent = "⚠️ Necesito permiso para ver la página.";
    return;
  }

  try {
    const [pestana] = await browser.tabs.query({ active: true, currentWindow: true });
    await browser.scripting.executeScript({
      target: { tabId: pestana.id },
      files: ["/seleccion.js"]
    });
    mensaje.textContent = "Dibuja un rectángulo sobre el texto (Esc para cancelar).";
  } catch (error) {
    mensaje.textContent = "❌ Error: " + error.message;
  }
});



// 2. Cuando llega la selección: recortar y traducir
browser.runtime.onMessage.addListener(async (msg) => {
  if (msg.tipo !== "seleccion") return;

  if (msg.ancho < 5 || msg.alto < 5) {
    mensaje.textContent = "La selección es muy pequeña, intenta de nuevo.";
    return;
  }

  try {
    resultado.hidden = true;
    mensaje.textContent = "Recortando...";
    await esperar(100);
    const imagen = await browser.tabs.captureVisibleTab();
    const recorte = await recortar(imagen, msg);
    captura.src = recorte;

    mensaje.textContent = "Traduciendo... 🧠";
    const datos = await traducir(recorte);

    if (datos.error) {
      mensaje.textContent = "⚠️ " + datos.error;
      return;
    }

    mostrarResultado(datos);
  } catch (error) {
    mensaje.textContent = "❌ Error: " + error.message;
  }
});



// Mandar la imagen al servidor y recibir la traducción
async function traducir(imagen) {
  const respuesta = await fetch(`${SERVIDOR}/traducir`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ imagen: imagen })
  });

  if (!respuesta.ok) {
    throw new Error(`El servidor respondió con el código ${respuesta.status}`);
  }
  return await respuesta.json();
}



// Mostrar la respuesta en las tarjetas
function mostrarResultado(datos) {
  aleman.textContent = datos.aleman;
  ingles.textContent = datos.ingles;
  tip.textContent = datos.tip;
  tiempo.textContent = `⏱️ ${datos.segundos_total} s`;
  resultado.hidden = false;
  mensaje.textContent = "";

  ultimoResultado = {
    aleman: datos.aleman,
    ingles: datos.ingles,
    tip: datos.tip,
    imagen: captura.src,
    fecha: new Date().toISOString()
  };
  botonGuardar.disabled = false;
  botonGuardar.textContent = "⭐ Guardar";
}



// Espera unos milisegundos
function esperar(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}



// Recorta una parte de la imagen usando un canvas
function recortar(imagenUrl, sel) {
  return new Promise((resolve, reject) => {
    const img = new Image();

    img.onload = () => {
      const e = sel.escala;
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(sel.ancho * e);
      canvas.height = Math.round(sel.alto * e);

      const ctx = canvas.getContext("2d");
      ctx.drawImage(
        img,
        sel.x * e, sel.y * e, sel.ancho * e, sel.alto * e,
        0, 0, canvas.width, canvas.height
      );

      resolve(canvas.toDataURL("image/png"));
    };

    img.onerror = () => reject(new Error("No se pudo cargar la captura"));
    img.src = imagenUrl;
  });
}



// Guardar la última traducción en el vocabulario
botonGuardar.addEventListener("click", async () => {
  if (!ultimoResultado) return;

  const { vocabulario = [] } = await browser.storage.local.get("vocabulario");
  vocabulario.push(ultimoResultado);
  await browser.storage.local.set({ vocabulario });

  botonGuardar.disabled = true;
  botonGuardar.textContent = `✅ Guardado (${vocabulario.length} en total)`;
});



// Abrir la página de vocabulario en una pestaña nueva
document.getElementById("ver-vocabulario").addEventListener("click", () => {
  browser.tabs.create({ url: "/vocabulario/vocabulario.html" });
});