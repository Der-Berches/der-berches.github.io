import { $, animateWhileVisible, reducedMotion } from '../dom.js';
import { onLanguageChange, t } from '../i18n.js';

const IN_SECONDS = 4;
const CYCLE_SECONDS = 10;

export function initBreathing() {
  const cue = $('#breath');
  const button = $('#calmgo');
  let running = !reducedMotion;
  let elapsed = 0;
  let shownCue = '';

  const draw = () => {
    const seconds = (elapsed / 1000) % CYCLE_SECONDS;
    const breathingIn = seconds < IN_SECONDS;
    const fullness = breathingIn ? seconds / IN_SECONDS : 1 - (seconds - IN_SECONDS) / (CYCLE_SECONDS - IN_SECONDS);
    const eased = fullness * fullness * (3 - 2 * fullness);
    $('#air').setAttribute('r', 40 + eased * 58);
    $('#halo').setAttribute('r', 52 + eased * 56);
    $('#ring').setAttribute('stroke-dasharray', `${(seconds / CYCLE_SECONDS) * 100} 100`);
    $('#count').textContent = Math.ceil((breathingIn ? IN_SECONDS : CYCLE_SECONDS) - seconds) || 1;
    const text = t(breathingIn ? 'audi.in' : 'audi.out');
    if (text !== shownCue) cue.textContent = shownCue = text;
  };
  const showButton = () => {
    button.textContent = t(running ? 'audi.pause' : 'audi.start');
  };

  button.addEventListener('click', () => {
    running = !running;
    showButton();
  });
  onLanguageChange(() => {
    showButton();
    draw();
  });
  animateWhileVisible($('#calm'), (ms) => {
    if (!running) return;
    elapsed += ms;
    draw();
  });
}
