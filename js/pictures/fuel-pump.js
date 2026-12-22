import { $, animateWhileVisible, reducedMotion } from '../dom.js';
import { currentLanguage, onLanguageChange, t } from '../i18n.js';

const FULL_AMOUNT = 48.6;
const PRICE_PER_LITRE = 1.8;
const DRIVEN_OFF = 460;

// Each step: its text, its button and the step a click leads to.
const STEPS = {
  idle: { text: 'ryd.idleText', button: 'ryd.idleButton', next: 'filling' },
  filling: { text: 'ryd.fillingText', button: 'ryd.fillingButton' },
  full: { text: 'ryd.fullText', button: 'ryd.fullButton', next: 'paid' },
  paid: { text: 'ryd.paidText', button: 'ryd.paidButton' },
  done: { text: 'ryd.paidText', button: 'ryd.doneButton', next: 'idle' },
};

export function initFuelPump() {
  const button = $('#fuelgo');
  const car = $('#car');
  const flow = $('#flow');
  let step = 'idle';
  let amount = 0;
  let driven = 0;
  let flowOffset = 0;

  const showAmount = () => {
    const number = (value, digits) =>
      value.toLocaleString(currentLanguage(), { minimumFractionDigits: digits, maximumFractionDigits: digits });
    $('#eur').textContent = $('#due').textContent = `${number(amount, 2)} €`;
    $('#lit').textContent = `${number(amount / PRICE_PER_LITRE, 1)} l`;
  };
  const showStep = () => {
    const isPaid = step === 'paid' || step === 'done';
    button.textContent = t(STEPS[step].button);
    button.disabled = !STEPS[step].next;
    $('#fuelsay').textContent = t(STEPS[step].text);
    flow.setAttribute('opacity', step === 'filling' ? 1 : 0);
    $('#hose').style.opacity = isPaid ? 0 : 1;
    $('#ok').setAttribute('opacity', isPaid ? 1 : 0);
    $('#payb').setAttribute('fill', step === 'full' ? '#141413' : '#b9b3a5');
    $('#payt').style.fill = step === 'full' ? '#faf9f6' : '#141413';
    $('#payt').textContent = t(isPaid ? 'ryd.paidButton' : 'ryd.pay');
  };
  const goTo = (next) => {
    step = next;
    if (step === 'idle') {
      amount = driven = 0;
      car.removeAttribute('transform');
    }
    if (reducedMotion && step === 'filling') {
      amount = FULL_AMOUNT;
      step = 'full';
    }
    if (reducedMotion && step === 'paid') step = 'done';
    showAmount();
    showStep();
  };

  button.addEventListener('click', () => goTo(STEPS[step].next));
  onLanguageChange(() => {
    showAmount();
    showStep();
  });
  animateWhileVisible($('#fuel'), (ms) => {
    if (step === 'filling') {
      amount = Math.min(FULL_AMOUNT, amount + ms * 0.019);
      flowOffset -= ms * 0.06;
      flow.setAttribute('stroke-dashoffset', flowOffset);
      showAmount();
      if (amount >= FULL_AMOUNT) goTo('full');
    } else if (step === 'paid') {
      driven += ms * (0.03 + driven * 0.0024);
      car.setAttribute('transform', `translate(${-driven}, 0)`);
      if (driven > DRIVEN_OFF) goTo('done');
    }
  });
}
