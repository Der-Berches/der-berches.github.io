import { $, $$ } from './dom.js';
import en from './locales/en.js';
import de from './locales/de.js';

// The English page text lives in index.html. locales/en.js only holds texts the scripts write.
const locales = { en, de };
const STORAGE_KEY = 'language';
const listeners = [];
const texts = $$('[data-i18n]').map((element) => ({
  element,
  key: element.dataset.i18n,
  english: element.textContent.replace(/\s+/g, ' ').trim(),
}));
const attributes = $$('[data-i18n-attr]').map((element) => {
  const [name, key] = element.dataset.i18nAttr.split(':');
  return { element, name, key, english: element.getAttribute(name) };
});

let language = 'en';

export const currentLanguage = () => language;

export const t = (key, values = {}) =>
  Object.entries(values).reduce((text, [name, value]) => text.replace(`{${name}}`, value), locales[language][key] ?? key);

// Calls the listener now and again after every language change.
export function onLanguageChange(listener) {
  listeners.push(listener);
  listener();
}

function setLanguage(next) {
  language = next;
  document.documentElement.lang = language;
  for (const { element, key, english } of texts) element.textContent = locales[language][key] ?? english;
  for (const { element, name, key, english } of attributes) element.setAttribute(name, locales[language][key] ?? english);

  const button = $('#lang');
  const other = language === 'en' ? 'de' : 'en';
  button.textContent = other.toUpperCase();
  button.lang = other;
  button.setAttribute('aria-label', other === 'de' ? 'Auf Deutsch anzeigen' : 'Show in English');
  listeners.forEach((listener) => listener());
}

function preferredLanguage() {
  const requested = new URLSearchParams(location.search).get('lang');
  if (requested in locales) return requested;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved in locales) return saved;
  } catch {}
  return navigator.language.startsWith('de') ? 'de' : 'en';
}

export function initLanguage() {
  setLanguage(preferredLanguage());
  $('#lang').addEventListener('click', () => {
    setLanguage(language === 'en' ? 'de' : 'en');
    try {
      localStorage.setItem(STORAGE_KEY, language);
    } catch {}
  });
}
