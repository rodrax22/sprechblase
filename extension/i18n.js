// Devuelve el texto traducido de una clave (o la clave misma si no existe)
function t(clave, ...valores) {
  return browser.i18n.getMessage(clave, valores) || clave;
}

// Traducir los elementos marcados en el HTML
document.querySelectorAll("[data-i18n]").forEach((elemento) => {
  elemento.textContent = t(elemento.dataset.i18n);
});
document.querySelectorAll("[data-i18n-placeholder]").forEach((elemento) => {
  elemento.placeholder = t(elemento.dataset.i18nPlaceholder);
});

document.documentElement.lang = browser.i18n.getUILanguage();