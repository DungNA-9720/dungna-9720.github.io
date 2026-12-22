// Hero: how an agent routes a request. Positions are [wide x, y, narrow x, y].
{
  const nodes = {
    request: ['Request', 80, 210, 180, 28], agent: ['Agent', 310, 210, 180, 122],
    sql: ['SQL tools', 580, 40, 62, 240], db: ['Store database', 830, 40, 62, 320], chat: ['Live chat reply', 1080, 40, 62, 400],
    mcp: ['MCP server', 580, 210, 180, 240], queue: ['Job queue', 830, 210, 180, 320], ocr: ['OCR model', 1080, 210, 180, 400],
    embed: ['Embeddings', 580, 380, 298, 240], boost: ['CatBoost', 830, 380, 298, 320], label: ['Category', 1080, 380, 298, 400],
  };
  const tasks = [
    { name: 'Answer a shopper', path: ['sql', 'db', 'chat'], note: 'The agent queries the store through SQL tools and replies in the chat.' },
    { name: 'Read a scan', path: ['mcp', 'queue', 'ocr'], note: 'The agent reaches the OCR service through MCP. A queue holds the job until the model is free.' },
    { name: 'Sort a product', path: ['embed', 'boost', 'label'], note: 'The product name becomes an embedding, and a tuned classifier picks the category.' },
  ];
  const svg = document.getElementById('flow');
  const box = document.getElementById('tasks');
  const note = document.getElementById('flow-note');
  const narrow = matchMedia('(max-width: 720px)');
  let current = 1;

  const render = () => {
    const n = narrow.matches, at = id => nodes[id].slice(n ? 3 : 1, n ? 5 : 3);
    const wire = (a, b, on) => {
      const [x, y] = at(a), [u, v] = at(b), mx = (x + u) / 2, my = (y + v) / 2;
      const curve = n ? `${x} ${my} ${u} ${my}` : `${mx} ${y} ${mx} ${v}`;
      return `<path class="${on ? 'on' : ''}" d="M${x} ${y}C${curve} ${u} ${v}"/>`;
    };
    const links = tasks.flatMap((t, i) => ['agent', ...t.path].slice(0, -1).map((id, k) => [id, t.path[k], i === current]));
    links.push(['request', 'agent', true]);
    links.sort((a, b) => a[2] - b[2]);
    const active = ['request', 'agent', ...tasks[current].path];
    svg.setAttribute('viewBox', n ? '0 0 360 432' : '-9 6 1178 408');
    svg.innerHTML = links.map(l => wire(...l)).join('') + Object.keys(nodes).map(id => {
      const [x, y] = at(id), big = id === 'agent';
      const w = n ? (big ? 130 : 112) : (big ? 190 : 176), h = n ? (big ? 64 : 42) : (big ? 120 : 60);
      return `<g class="${active.includes(id) ? 'on' : ''}"><rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${big ? h / 3 : h / 2}"/>`
        + `<text x="${x}" y="${y}" font-size="${n ? (big ? 22 : 13) : (big ? 34 : 19)}">${nodes[id][0]}</text></g>`;
    }).join('');
  };

  const select = i => {
    current = i;
    [...box.children].forEach((b, j) => b.setAttribute('aria-pressed', j === i));
    note.textContent = tasks[i].note + ' Illustration based on three separate projects.';
    render();
  };

  tasks.forEach((t, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = t.name;
    b.addEventListener('click', () => select(i));
    box.append(b);
  });
  select(current);
  narrow.addEventListener('change', render);
}

// Simulated EEG for the brain signals section. Each state gives, per channel, the amplitude of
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
const note = document.getElementById('eeg-note');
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
