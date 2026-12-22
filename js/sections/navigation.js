import { $, onScroll } from '../dom.js';
import { onLanguageChange, t } from '../i18n.js';

export function initNavigation() {
  const nav = $('nav');
  const folio = $('#folio');
  const work = $('#work');
  const practice = $('#practice');
  const isReached = (section) => section.getBoundingClientRect().top < innerHeight / 2;

  const update = () => {
    nav.classList.toggle('on', scrollY > 24);
    folio.textContent = t('nav.plate', { number: isReached(practice) ? 'III' : isReached(work) ? 'II' : 'I' });
  };
  onScroll(update);
  onLanguageChange(update);
}
