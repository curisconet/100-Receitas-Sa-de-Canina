// Insira os destinos quando os produtos estiverem cadastrados.
const CHECKOUTS = { essencial: '', completo: '' };
document.querySelectorAll('[data-checkout]').forEach(button => {
  const destination = CHECKOUTS[button.dataset.checkout];
  if (destination) button.addEventListener('click', () => { window.location.assign(destination); });
});
