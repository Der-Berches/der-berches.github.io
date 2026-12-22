import { $, animateWhileVisible, reducedMotion } from '../dom.js';
import { onLanguageChange, t } from '../i18n.js';

const WIDTH = 640;
const HEIGHT = 400;
const CAR_Y = 318;
const MIN_X = 60;
const MAX_X = 580;
const LANE_TOLERANCE = 30;
const MANUAL_MS = 5000;

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export function initDriving() {
  const picture = $('#drive');
  const slider = $('#steer');
  const status = $('#drivesay');
  let distance = 0;
  let speedX = 0;
  let targetX = WIDTH / 2;
  let manualMs = 0;
  let score = 100;
  let statusKey = 'huk.start';

  const roadCentre = (y) => {
    const along = (distance + HEIGHT - y) / 1000;
    return WIDTH / 2 + 118 * Math.sin(along * 3.1) + 52 * Math.sin(along * 7.3 + 1);
  };
  let carX = roadCentre(CAR_Y);

  const draw = () => {
    const points = [];
    for (let y = -20; y <= HEIGHT + 20; y += 20) points.push(`${roadCentre(y).toFixed(1)} ${y}`);
    const path = `M${points.join('L')}`;
    for (const layer of ['#road', '#edge', '#mid']) $(layer).setAttribute('d', path);
    $('#mid').setAttribute('stroke-dashoffset', (-distance % 44).toFixed(1));
    $('#mycar').setAttribute('transform', `translate(${carX}, ${CAR_Y}) rotate(${clamp(speedX * 95, -32, 32)})`);
    $('#score').textContent = Math.round(score);
  };
  const steerTo = (x) => {
    targetX = clamp(x, MIN_X, MAX_X);
    manualMs = MANUAL_MS;
  };

  picture.addEventListener('pointermove', (event) => {
    const { left, width } = picture.getBoundingClientRect();
    steerTo(((event.clientX - left) / width) * WIDTH);
    slider.value = targetX;
  });
  slider.addEventListener('input', () => steerTo(Number(slider.value)));

  draw();
  onLanguageChange(() => {
    status.textContent = t(statusKey);
  });
  animateWhileVisible(picture, (ms) => {
    if (!ms || (reducedMotion && manualMs <= 0)) return;
    distance += ms * 0.17;
    manualMs -= ms;
    const manual = manualMs > 0;
    if (!manual) {
      targetX = roadCentre(CAR_Y - 34);
      slider.value = targetX;
    }

    const nextSpeed = (targetX - carX) * 0.007;
    const jerk = Math.abs(nextSpeed - speedX);
    speedX = nextSpeed;
    carX += speedX * ms;

    // Leaving the lane and abrupt steering cost points. The score drops faster than it recovers.
    const offLane = Math.max(0, Math.abs(carX - roadCentre(CAR_Y)) - LANE_TOLERANCE);
    const goal = Math.max(0, 100 - offLane * 1.1 - Math.min(60, jerk * 260));
    score += (goal - score) * Math.min(1, ms * (goal < score ? 0.0022 : 0.0009));

    const nextKey = !manual ? 'huk.start' : offLane > LANE_TOLERANCE ? 'huk.offRoad' : score > 88 ? 'huk.smooth' : 'huk.calmer';
    if (nextKey !== statusKey) {
      statusKey = nextKey;
      status.textContent = t(statusKey);
    }
    draw();
  });
}
