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

cargar();