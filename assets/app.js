// Checkouts das ofertas Básico e Premium.
const CHECKOUTS = { essencial: 'https://checkout.wiven.com.br/checkout/cmxb685zr0aa801pr147wf859?offer=1PKRW0H', completo: 'https://checkout.wiven.com.br/checkout/cmx9qt0qt0c6t01ptdl2pxr41?offer=KQKGXLB' };
document.querySelectorAll('[data-checkout]').forEach(button => {
  const destination = CHECKOUTS[button.dataset.checkout];
  if (destination) button.addEventListener('click', () => { window.location.assign(destination); });
});

const imageObserver = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    const img = entry.target;
    if (img.dataset.srcset) img.srcset = img.dataset.srcset;
    img.src = img.dataset.src;
    delete img.dataset.src; delete img.dataset.srcset;
    imageObserver.unobserve(img);
  }
}, { rootMargin: '300px' });
const observeImages = root => root.querySelectorAll('img[data-src]').forEach(img => imageObserver.observe(img));
observeImages(document);

// Carrosséis contínuos: toque nativo, arraste, teclado e pausa explícita.
function initializeCarousel(carousel) {
  const track = carousel.querySelector('.problem-track');
  const originals = [...track.children];
  const pause = carousel.querySelector('[data-carousel-pause]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reduced.matches, hover = false, dragging = false, focus = false;
  let cycle = 0, position = 0, last = 0, holdUntil = 0, startX = 0, startScroll = 0;
  const cloneGroup = () => originals.map(card => {
    const clone = card.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    return clone;
  });
  track.prepend(...cloneGroup());
  track.append(...cloneGroup());
  observeImages(track);
  const measure = () => {
    const nextCycle = track.children[originals.length].offsetLeft - track.children[0].offsetLeft;
    position = nextCycle + (cycle ? ((track.scrollLeft % cycle) + cycle) % cycle : 0);
    cycle = nextCycle;
    track.scrollLeft = position;
  };
  new ResizeObserver(measure).observe(track);
  measure();
  const normalize = () => {
    if (!cycle) return;
    if (track.scrollLeft < cycle / 2) track.scrollLeft += cycle;
    else if (track.scrollLeft >= cycle * 2) track.scrollLeft -= cycle;
    position = track.scrollLeft;
  };
  track.addEventListener('scroll', normalize, { passive: true });
  const updatePause = () => {
    pause.textContent = paused ? 'Reproduzir' : 'Pausar';
    pause.setAttribute('aria-pressed', String(paused));
  };
  pause.addEventListener('click', () => { paused = !paused; updatePause(); });
  reduced.addEventListener('change', () => { paused = reduced.matches; updatePause(); });
  updatePause();
  track.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hover = true; });
  track.addEventListener('pointerleave', () => { hover = false; });
  track.addEventListener('focus', () => { focus = true; });
  track.addEventListener('blur', () => { focus = false; });
  track.addEventListener('pointerdown', e => {
    dragging = true; holdUntil = performance.now() + 5000;
    if (e.pointerType === 'mouse') {
      startX = e.clientX; startScroll = track.scrollLeft;
      track.setPointerCapture(e.pointerId); e.preventDefault();
    }
  });
  track.addEventListener('pointermove', e => {
    if (dragging && e.pointerType === 'mouse') track.scrollLeft = startScroll - (e.clientX - startX);
  });
  const release = () => { dragging = false; holdUntil = performance.now() + 5000; };
  track.addEventListener('pointerup', release);
  track.addEventListener('pointercancel', release);
  track.addEventListener('wheel', () => { holdUntil = performance.now() + 5000; }, { passive: true });
  const move = direction => {
    paused = true; updatePause(); normalize();
    track.scrollBy({ left: direction * (originals[0].getBoundingClientRect().width + 18), behavior: reduced.matches ? 'instant' : 'smooth' });
  };
  carousel.querySelector('[data-carousel-prev]').addEventListener('click', () => move(-1));
  carousel.querySelector('[data-carousel-next]').addEventListener('click', () => move(1));
  track.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); move(e.key === 'ArrowLeft' ? -1 : 1); }
  });
  let visible = false, animationFrame = 0;
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !animationFrame) { last = 0; animationFrame = requestAnimationFrame(animate); }
    else if (!visible) { cancelAnimationFrame(animationFrame); animationFrame = 0; }
  }).observe(carousel);
  const animate = now => {
    const delta = Math.min(now - (last || now), 50); last = now;
    if (visible && !document.hidden && !paused && !hover && !dragging && !focus && now > holdUntil && cycle) {
      position += delta * 0.025;
      if (position >= cycle * 2) position -= cycle;
      track.scrollLeft = position;
    }
    animationFrame = visible ? requestAnimationFrame(animate) : 0;
  };
}
// Mount clones and measure only when the carousel approaches the viewport.
const carouselObserver = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    initializeCarousel(entry.target);
    carouselObserver.unobserve(entry.target);
  }
}, { rootMargin: '500px' });
document.querySelectorAll('.problem-carousel').forEach(carousel => carouselObserver.observe(carousel));

const testimonialObserver = new IntersectionObserver(entries => {
  for (const entry of entries) entry.target.classList.toggle('is-visible', entry.isIntersecting);
});
document.querySelectorAll('.testimonials').forEach(section => testimonialObserver.observe(section));

// The offer date follows Brazil time, regardless of the visitor's timezone.
function updateOfferDate(now = new Date()) {
 const date = new Intl.DateTimeFormat('pt-BR', { day:'2-digit', month:'2-digit', timeZone:'America/Sao_Paulo' }).format(now);
 document.querySelectorAll('[data-offer-date]').forEach(el => { el.textContent = ', ' + date; });
}
updateOfferDate();
window.addEventListener('pageshow', () => updateOfferDate());
document.addEventListener('visibilitychange', () => { if (!document.hidden) updateOfferDate(); });
setInterval(() => { if (!document.hidden) updateOfferDate(); }, 60000);
