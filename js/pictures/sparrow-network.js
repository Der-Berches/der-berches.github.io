import { $, animateWhileVisible, reducedMotion } from '../dom.js';
import { onLanguageChange, t } from '../i18n.js';

const YOU = [44, 215];
const FRIEND = [596, 215];
const NODES = [
  [150, 90],
  [140, 320],
  [285, 190],
  [300, 60],
  [310, 350],
  [430, 130],
  [440, 290],
  [505, 60],
  [510, 365],
];
const POINTS = [YOU, ...NODES, FRIEND];
const LAST = POINTS.length - 1;
const LINKS = [
  [0, 1],
  [0, 2],
  [1, 3],
  [2, 3],
  [1, 4],
  [2, 5],
  [3, 6],
  [3, 7],
  [4, 6],
  [5, 7],
  [4, 8],
  [6, 8],
  [7, 9],
  [5, 9],
  [6, 7],
  [6, 10],
  [7, 10],
  [8, 10],
  [9, 10],
];
const HOP_MS = 800;

const svg = $('#net');

function draw(tag, attributes, parent = svg) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  parent.append(node);
  return node;
}

function drawPhone([x, y]) {
  draw('rect', { x: x - 17, y: y - 30, width: 34, height: 60, rx: 6, fill: '#f1eee6' });
  draw('rect', { x: x - 12, y: y - 23, width: 24, height: 42, fill: '#141413' });
  return draw('text', { x, y: y + 52, 'text-anchor': 'middle' });
}

function drawMessage() {
  const message = draw('g', { 'pointer-events': 'none' });
  draw('rect', { x: -13, y: -9, width: 26, height: 18, fill: '#faf9f6', stroke: '#141413', 'stroke-width': 2 }, message);
  draw('path', { d: 'M-13-9L0 3L13-9', fill: 'none', stroke: '#141413', 'stroke-width': 2 }, message);
  return message;
}

// Shortest way from you to your friend through the nodes that are up.
function findRoute(down) {
  const cameFrom = { 0: -1 };
  const queue = [0];
  while (queue.length) {
    const current = queue.shift();
    for (const [a, b] of LINKS) {
      const next = a === current ? b : b === current ? a : null;
      if (next === null || next in cameFrom || down.has(next)) continue;
      cameFrom[next] = current;
      queue.push(next);
    }
  }
  const route = [];
  if (LAST in cameFrom) for (let point = LAST; point >= 0; point = cameFrom[point]) route.unshift(point);
  return route;
}

export function initSparrowNetwork() {
  const status = $('#say');
  const down = new Set();
  let route = [];
  let progress = 0;
  let touched = false;

  const lines = LINKS.map(([a, b]) => draw('line', { x1: POINTS[a][0], y1: POINTS[a][1], x2: POINTS[b][0], y2: POINTS[b][1] }));
  const nodes = NODES.map(([cx, cy]) => {
    const node = draw('g', { tabindex: 0, role: 'button' });
    draw('circle', { cx, cy, r: 15 }, node);
    draw('circle', { cx, cy, r: 34, class: 'hit' }, node);
    return node;
  });
  const youLabel = drawPhone(YOU);
  const friendLabel = drawPhone(FRIEND);
  const message = drawMessage();

  const placeMessage = () => {
    const hop = Math.min(route.length - 2, Math.floor(progress));
    const part = Math.min(1, progress - hop);
    const eased = part * part * (3 - 2 * part);
    const [fromX, fromY] = POINTS[route[hop]];
    const [toX, toY] = POINTS[route[hop + 1]];
    message.setAttribute('transform', `translate(${fromX + (toX - fromX) * eased}, ${fromY + (toY - fromY) * eased})`);
  };

  const showStatus = () => {
    if (!touched) status.textContent = t('sparrow.start');
    else if (!route.length) status.textContent = t('sparrow.blocked');
    else if (down.size) status.textContent = t('sparrow.rerouted', { down: down.size, nodes: route.length - 2 });
    else status.textContent = t('sparrow.allUp');
  };

  const update = () => {
    route = findRoute(down);
    progress = reducedMotion ? 1 : 0;
    nodes.forEach((node, index) => {
      const isDown = down.has(index + 1);
      node.setAttribute('class', `n${isDown ? ' off' : route.includes(index + 1) ? ' on' : ''}`);
      node.setAttribute('aria-pressed', isDown);
    });
    lines.forEach((line, index) => {
      const [a, b] = LINKS[index];
      const onRoute = route.includes(a) && route.includes(b) && Math.abs(route.indexOf(a) - route.indexOf(b)) === 1;
      line.setAttribute('class', down.has(a) || down.has(b) ? 'off' : onRoute ? 'on' : '');
    });
    message.style.display = route.length ? '' : 'none';
    if (route.length) placeMessage();
    showStatus();
  };

  nodes.forEach((node, index) => {
    const toggle = () => {
      if (!down.delete(index + 1)) down.add(index + 1);
      touched = true;
      update();
    };
    node.addEventListener('click', toggle);
    node.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      toggle();
    });
  });
  $('#reset').addEventListener('click', () => {
    down.clear();
    touched = true;
    update();
  });

  update();
  onLanguageChange(() => {
    youLabel.textContent = t('sparrow.you');
    friendLabel.textContent = t('sparrow.friend');
    nodes.forEach((node, index) => node.setAttribute('aria-label', t('sparrow.node', { number: index + 1 })));
    showStatus();
  });
  if (reducedMotion) return;
  animateWhileVisible(svg, (ms) => {
    if (!route.length) return;
    progress += ms / HOP_MS;
    if (progress > route.length - 0.4) progress = 0;
    placeMessage();
  });
}
