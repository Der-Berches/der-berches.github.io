import { $, $$, onScroll, reducedMotion } from '../dom.js';
import { onLanguageChange } from '../i18n.js';

const UNREAD_COLOR = '#5a564b';

// The quote darkens word by word while it is scrolled into view.
function initQuote() {
  const quote = $('#quote');
  let words = [];

  const update = () => {
    const progress = (innerHeight * 0.95 - quote.getBoundingClientRect().top) / (innerHeight * 0.6);
    words.forEach((word, index) => {
      word.style.color = progress * words.length > index ? '' : UNREAD_COLOR;
    });
  };
  onLanguageChange(() => {
    words = quote.textContent.split(' ').map((text) => {
      const word = document.createElement('span');
      word.textContent = text;
      return word;
    });
    quote.replaceChildren(...words.flatMap((word, index) => (index ? [' ', word] : [word])));
    update();
  });
  onScroll(update);
}

export function initContact() {
  // The address is put together here, so it is not written out on the page.
  const address = ['christian.bergmann', 'kunstadt.de'].join('@');
  for (const link of $$('.mail')) link.href = `mailto:${address}`;
  if (!reducedMotion) initQuote();
}
