// Clic en el botón de la barra: abrir/cerrar el panel
browser.action.onClicked.addListener(() => {
  browser.sidebarAction.toggle();
});

// Atajo de teclado: abrir el panel y empezar a seleccionar
browser.commands.onCommand.addListener(async (comando) => {
  if (comando !== "seleccionar-texto") return;

  // Tiene que ir primero, antes de cualquier "await"
  browser.sidebarAction.open();

  try {
    const [pestana] = await browser.tabs.query({ active: true, currentWindow: true });
    await browser.scripting.executeScript({
      target: { tabId: pestana.id },
      files: ["/seleccion.js"]
    });
  } catch (error) {
    console.error("No se pudo iniciar la selección:", error);
  }
});