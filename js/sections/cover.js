import { $, $$, onScroll, reducedMotion } from '../dom.js';

const COUNT_MS = 900;

// The name and the portrait move in separate layers.
function initLayers() {
  const cover = $('#cover');
  const name = $('#mast');
  const portrait = $('#me');
  let pointer = 0;

  const request = onScroll(() => {
    if (scrollY >= cover.offsetHeight) return;
    name.style.transform = `translate(${-pointer * 10}px, ${scrollY * 0.22}px)`;
    portrait.style.transform = `translateX(${pointer * 12}px) scale(${1.012 + scrollY * 0.00012})`;
  });
  cover.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    pointer = event.clientX / innerWidth - 0.5;
    request();
  });
  portrait.addEventListener('animationend', () => {
    portrait.style.animation = 'none';
  });
}

function countUp(element) {
  const target = Number(element.dataset.n);
  const suffix = element.textContent.endsWith('+') ? '+' : '';
  const start = performance.now();
  const step = (time) => {
    const progress = Math.max(0, Math.min(1, (time - start) / COUNT_MS));
    element.textContent = Math.round(target * (1 - (1 - progress) ** 3)) + suffix;
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function initNumbers() {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        countUp(target);
      }
    },
    { threshold: 0.6 },
  );
  $$('.num').forEach((number) => observer.observe(number));
}

export function initCover() {
  if (reducedMotion) return;
  initLayers();
  initNumbers();
}
