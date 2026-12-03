// Insira os destinos quando os produtos estiverem cadastrados.
const CHECKOUTS = { essencial: '', completo: '' };
document.querySelectorAll('[data-checkout]').forEach(button => {
  const destination = CHECKOUTS[button.dataset.checkout];
  if (destination) button.addEventListener('click', () => { window.location.assign(destination); });
});
const bar = document.querySelector('.floating');
const hero = document.querySelector('.hero');
const plans = document.querySelector('#planos');
if (bar && hero && plans && 'IntersectionObserver' in window) {
  let pastHero = false, plansVisible = false;
  const refresh = () => bar.classList.toggle('visible', pastHero && !plansVisible);
  new IntersectionObserver(([entry]) => {pastHero = !entry.isIntersecting && entry.boundingClientRect.bottom < 0;refresh();}).observe(hero);
  new IntersectionObserver(([entry]) => {plansVisible = entry.isIntersecting;refresh();}).observe(plans);
}
