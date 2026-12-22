import { $$, onScroll, reducedMotion } from '../dom.js';
import { onLanguageChange } from '../i18n.js';

// On large screens each job sticks to the top while the next one slides over it.
export function initWork() {
  const sheets = $$('.sheet');
  // A job taller than the screen sticks at its lower edge, so nothing gets covered unread.
  const fit = () => {
    for (const sheet of sheets) sheet.style.top = `${Math.min(0, innerHeight - sheet.offsetHeight)}px`;
  };
  addEventListener('resize', fit);
  document.fonts.ready.then(fit);
  onLanguageChange(fit);

  if (reducedMotion) return;
  onScroll(() => {
    sheets.forEach((sheet, index) => {
      const content = sheet.firstElementChild;
      const next = sheets[index + 1];
      const covered = next && getComputedStyle(sheet).position === 'sticky' ? 1 - next.getBoundingClientRect().top / innerHeight : 0;
      const amount = Math.max(0, Math.min(1, covered));
      content.style.transform = amount ? `translateY(${-amount * 50}px) scale(${1 - amount * 0.07})` : '';
    });
  });
}
