export const $ = (selector) => document.querySelector(selector);
export const $$ = (selector) => [...document.querySelectorAll(selector)];

export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Runs the callback once now and then at most once per frame while scrolling or resizing.
export function onScroll(callback) {
  let frame = 0;
  const run = () => {
    frame = 0;
    callback();
  };
  const request = () => {
    if (!frame) frame = requestAnimationFrame(run);
  };
  addEventListener('scroll', request, { passive: true });
  addEventListener('resize', request);
  run();
  return request;
}

// Animation loop that only runs while the element is on screen. The callback gets milliseconds.
export function animateWhileVisible(element, callback) {
  let visible = false;
  let last = 0;
  const step = (time) => {
    if (!visible) return;
    callback(Math.max(0, Math.min(50, time - last)));
    last = time;
    requestAnimationFrame(step);
  };
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && !visible) {
      visible = true;
      last = performance.now();
      requestAnimationFrame(step);
    } else if (!entry.isIntersecting) {
      visible = false;
    }
  }).observe(element);
}
