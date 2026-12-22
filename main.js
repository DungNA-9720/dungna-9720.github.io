// Simulated EEG for the hero. Each state gives, per channel, the amplitude of
// slow (delta), alpha/mu and beta activity.
const channels = ['Fp1', 'Fp2', 'C3', 'C4', 'O1', 'O2'];
const states = [
  { name: 'Eyes closed', slow: .1, alpha: [.2, .2, .4, .4, 1, 1], beta: .1,
    note: 'Relaxed with eyes closed: a rhythm near 10 Hz, strongest at the back of the head (O1, O2).' },
  { name: 'Focused', slow: .1, alpha: [.08, .08, .12, .12, .15, .15], beta: .32,
    note: 'Focused with eyes open: the 10 Hz rhythm fades and small, fast beta activity remains.' },
  { name: 'Deep sleep', slow: 1.1, alpha: [.05, .05, .05, .05, .05, .05], beta: .06,
    note: 'Deep sleep: large, slow waves, about one per second, across the whole head.' },
  { name: 'Imagine moving right hand', slow: .1, alpha: [.1, .1, .12, .85, .3, .3], beta: .14,
    note: 'Imagining a right-hand movement: the rhythm drops over the left motor area (C3) and stays over the right (C4).' },
];

const canvas = document.getElementById('eeg');
const ctx = canvas.getContext('2d');
const group = document.getElementById('states');
const note = document.getElementById('note');
const still = matchMedia('(prefers-reduced-motion: reduce)');
let current = 3, time = 0, last = 0, visible = true, frame = 0;
let level = states[current].alpha.map((a, i) => mix(states[current], i));

function mix(s, i) { return { slow: s.slow, alpha: s.alpha[i], beta: s.beta }; }

function wave(t, i, l) {
  const T = Math.PI * 2, p = i * 1.7;
  const swell = .65 + .35 * Math.sin(t * 1.9 + p) * Math.sin(t * .7 + p * 2);
  return l.slow * (Math.sin(T * .9 * t + i * .25) + .35 * Math.sin(T * 1.6 * t + p)) * .8
    + l.alpha * swell * Math.sin(T * 10 * t + p * .3)
    + l.beta * (Math.sin(T * 19 * t + p) + .7 * Math.sin(T * 27.3 * t + p * 3)) * .6
    + .07 * Math.sin(T * 5.3 * t + p * 5);
}

function draw() {
  const w = canvas.clientWidth, h = canvas.clientHeight, d = Math.min(devicePixelRatio || 1, 2);
  if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d)) {
    canvas.width = Math.round(w * d); canvas.height = Math.round(h * d);
  }
  ctx.setTransform(d, 0, 0, d, 0, 0);
  ctx.clearRect(0, 0, w, h);
  const ink = getComputedStyle(canvas).color;
  const row = h / channels.length, left = Math.max(w * .05, 18, (w - 1200) / 2), start = left + 48;
  ctx.fillStyle = ctx.strokeStyle = ink;
  ctx.lineWidth = 1.6; ctx.lineJoin = 'round';
  ctx.font = '500 14px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  channels.forEach((name, i) => {
    const y = row * (i + .5);
    ctx.fillText(name, left, y);
    ctx.beginPath();
    for (let x = start; x <= w; x++) ctx.lineTo(x, y - wave(time + x / 230, i, level[i]) * row * .42);
    ctx.stroke();
  });
}

function tick(now) {
  const dt = Math.min((now - last) / 1000, .05); last = now;
  time += dt * .35;
  const k = 1 - Math.exp(-dt * 4);
  level.forEach((l, i) => {
    const target = mix(states[current], i);
    for (const key in l) l[key] += (target[key] - l[key]) * k;
  });
  draw();
  frame = visible && !still.matches ? requestAnimationFrame(tick) : 0;
}

function run() {
  if (still.matches) { level = channels.map((_, i) => mix(states[current], i)); draw(); }
  else if (visible && !frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
}

function select(i) {
  current = i;
  [...group.children].forEach((b, j) => b.setAttribute('aria-pressed', j === i));
  note.textContent = states[i].note + ' Simulated signal.';
  run();
}

states.forEach((s, i) => {
  const b = document.createElement('button');
  b.type = 'button'; b.textContent = s.name;
  b.addEventListener('click', () => select(i));
  group.append(b);
});
select(current);
draw();
new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }).observe(canvas);
new ResizeObserver(draw).observe(canvas);
still.addEventListener('change', run);
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', draw);
