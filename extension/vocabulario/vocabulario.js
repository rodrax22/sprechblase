const lista = document.getElementById("lista");
const resumen = document.getElementById("resumen");

// Leer el vocabulario y dibujar la lista
async function cargar() {
  const { vocabulario = [] } = await browser.storage.local.get("vocabulario");

  lista.replaceChildren(); // vaciar la lista antes de volver a dibujarla

  if (vocabulario.length === 0) {
    resumen.textContent = "Todavía no has guardado nada. ¡Usa ⭐ Guardar mientras lees!";
    return;
  }

  resumen.textContent = `${vocabulario.length} frases guardadas`;

  // De la más nueva a la más vieja
  [...vocabulario].reverse().forEach((item) => {
    lista.appendChild(crearTarjeta(item));
  });
}

// Crear un elemento con una clase y un texto
function crear(etiqueta, clase, texto) {
  const elemento = document.createElement(etiqueta);
  if (clase) elemento.className = clase;
  if (texto) elemento.textContent = texto;
  return elemento;
}

// Construir la tarjeta de una frase
function crearTarjeta(item) {
  const tarjeta = crear("div", "tarjeta");

  const imagen = document.createElement("img");
  imagen.src = item.imagen;

  const texto = crear("div", "texto");
  texto.appendChild(crear("p", "aleman", item.aleman));
  texto.appendChild(crear("p", "ingles", item.ingles));
  texto.appendChild(crear("p", "tip", "💡 " + item.tip));

  const pie = crear("div", "pie");
  const fecha = new Date(item.fecha).toLocaleDateString("es-CO", {
    day: "numeric", month: "short", year: "numeric"
  });
  pie.appendChild(crear("span", "fecha", fecha));

  const botonBorrar = crear("button", "borrar", "🗑️ Borrar");
  botonBorrar.addEventListener("click", () => borrar(item.fecha));
  pie.appendChild(botonBorrar);

  texto.appendChild(pie);
  tarjeta.appendChild(imagen);
  tarjeta.appendChild(texto);
  return tarjeta;
}

// Borrar una frase (usamos la fecha como identificador)
async function borrar(fecha) {
  if (!confirm("¿Borrar esta frase de tu vocabulario?")) return;

  const { vocabulario = [] } = await browser.storage.local.get("vocabulario");
  const nuevo = vocabulario.filter((item) => item.fecha !== fecha);
  await browser.storage.local.set({ vocabulario: nuevo });
}

// Si el vocabulario cambia (por ejemplo, guardas algo desde el panel), redibujar
browser.storage.onChanged.addListener((cambios, area) => {
  if (area === "local" && cambios.vocabulario) cargar();
});

// --- Exportar ---
document.getElementById("exportar").addEventListener("click", async () => {
  const { vocabulario = [] } = await browser.storage.local.get("vocabulario");

  const contenido = {
    formato: "webtoon-helper",
    version: 1,
    exportado: new Date().toISOString(),
    vocabulario: vocabulario
  };

  const blob = new Blob([JSON.stringify(contenido, null, 2)], { type: "application/json" });
  const enlace = document.createElement("a");
  enlace.href = URL.createObjectURL(blob);
  enlace.download = `vocabulario-${new Date().toISOString().slice(0, 10)}.json`;
  enlace.click();
  URL.revokeObjectURL(enlace.href);
});

// --- Importar ---
const campoArchivo = document.getElementById("archivo");

document.getElementById("importar").addEventListener("click", () => {
  campoArchivo.click();
});

campoArchivo.addEventListener("change", async () => {
  const archivo = campoArchivo.files[0];
  if (!archivo) return;

  try {
    const datos = JSON.parse(await archivo.text());

    if (datos.formato !== "webtoon-helper" || !Array.isArray(datos.vocabulario)) {
      alert("Este archivo no es un vocabulario de Webtoon Helper.");
      return;
    }

    const { vocabulario = [] } = await browser.storage.local.get("vocabulario");
    const fechasExistentes = new Set(vocabulario.map((item) => item.fecha));

    // Solo agregar las frases que no estén ya (comparando por fecha)
    const nuevas = datos.vocabulario.filter(
      (item) => item.aleman && item.fecha && !fechasExistentes.has(item.fecha)
    );

    await browser.storage.local.set({ vocabulario: [...vocabulario, ...nuevas] });
    alert(`Importadas ${nuevas.length} frases nuevas (${datos.vocabulario.length - nuevas.length} ya estaban).`);
  } catch (error) {
    alert("No se pudo leer el archivo: " + error.message);
  } finally {
    campoArchivo.value = ""; // permite volver a elegir el mismo archivo
  }
});

cargar();