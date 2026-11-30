/* Sheets: a service or a project opens as a card over the page, which blurs behind it.
   Without dialog support or scripting, each sheet sits inline under its card instead (see html:not(.sheets) in styles.css). */
(() => {
  if (!window.HTMLDialogElement) return;
  document.querySelectorAll('[data-sheet]').forEach((button) => {
    const sheet = document.getElementById(button.dataset.sheet);
    if (sheet) button.addEventListener('click', () => sheet.showModal());
  });
  document.querySelectorAll('dialog.sheet').forEach((sheet) => {
    // A click on the blurred page around the card closes it, unless the visitor was selecting text.
    sheet.addEventListener('click', (event) => {
      if (event.target === sheet && !String(window.getSelection())) sheet.close();
    });
    sheet.querySelectorAll('[data-close], a[href^="#"]').forEach((el) => el.addEventListener('click', () => sheet.close()));
  });
})();
