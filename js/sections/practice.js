import { $, $$, reducedMotion } from '../dom.js';
import { onLanguageChange, t } from '../i18n.js';
import { jobs, skillGroups, timeline } from '../data/career.js';

const position = (year) => ((year - timeline.from) / (timeline.to - timeline.from)) * 100;
const skillName = (skill) => (skill.startsWith('skill.') ? t(skill) : skill);
const jobsWith = (skill) => jobs.filter((job) => job.skills.includes(skill));

function element(tag, className, ...children) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.append(...children);
  return node;
}

function timelineRow({ company, role, from, to }) {
  const bar = element('i');
  bar.style.left = `${position(from)}%`;
  bar.style.width = `${position(to) - position(from)}%`;
  return element('div', 'row', element('div', '', element('b', '', company), element('small', '', role)), element('div', 'bar', bar));
}

function axisRow() {
  const axis = element('div', 'axis');
  for (const year of timeline.ticks) {
    const label = element('span', '', String(year));
    label.style.left = `${position(year)}%`;
    axis.append(label);
  }
  return element('div', 'row hit', element('div'), axis);
}

export function initPractice() {
  const chart = $('#tl');
  const result = $('#tell');
  const skills = $('#sk');
  const rows = jobs.map(timelineRow);
  let selected = null;
  chart.append(...rows, axisRow());

  const showSelection = () => {
    for (const button of $$('#sk button')) button.setAttribute('aria-pressed', button.dataset.skill === selected);
    chart.classList.toggle('f', selected !== null);
    rows.forEach((row, index) => row.classList.toggle('hit', jobs[index].skills.includes(selected)));
    const companies = [...new Set(jobsWith(selected).map((job) => job.company))];
    result.textContent = selected ? `${skillName(selected)}: ${companies.join(', ')}` : t('practice.summary');
  };

  const skillItem = (skill) => {
    if (!jobsWith(skill).length) return element('span', '', skillName(skill));
    const button = element('button', '', skillName(skill));
    button.type = 'button';
    button.dataset.skill = skill;
    return button;
  };

  onLanguageChange(() => {
    const groups = Object.entries(skillGroups).map(([title, items]) =>
      element('div', '', element('h3', '', t(title)), element('div', 'ch', ...items.map(skillItem))),
    );
    skills.replaceChildren(...groups);
    showSelection();
  });

  skills.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    selected = button.dataset.skill === selected ? null : button.dataset.skill;
    showSelection();
  });

  if (reducedMotion) return;
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      $$('.bar i').forEach((bar, index) => {
        bar.animate([{ transform: 'scaleX(0)' }, { transform: 'none' }], {
          duration: 800,
          delay: (jobs.length - 1 - index) * 70,
          easing: 'cubic-bezier(.16, 1, .3, 1)',
          fill: 'backwards',
        });
      });
    },
    { threshold: 0.15 },
  );
  observer.observe(chart);
}
