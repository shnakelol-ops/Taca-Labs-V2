import './styles.css';

const PATH = {
  start: { x: 10, y: 78 },
  control: { x: 52, y: 14 },
  end: { x: 90, y: 62 }
};

const root = document.querySelector('#app');
if (!root) throw new Error('App root #app not found');

root.innerHTML = `
  <main class="layout">
    <header><h1>Vision Labs Experiment 001 — Curved Movement Prototype</h1></header>
    <section class="controls" aria-label="controls">
      <button id="playBtn">Play</button>
      <button id="resetBtn">Reset</button>
      <label for="speedSelect">Speed</label>
      <select id="speedSelect">
        <option value="0.75">0.75x</option>
        <option value="1" selected>1x</option>
        <option value="1.5">1.5x</option>
        <option value="2">2x</option>
      </select>
    </section>
    <section id="sandbox" class="sandbox" aria-label="movement sandbox"></section>
  </main>
`;

const script = document.createElement('script');
script.src = 'https://cdn.jsdelivr.net/npm/pixi.js@8.10.1/dist/pixi.min.js';
script.onload = () => boot();
document.head.appendChild(script);

function boot() {
  const { Application, Container, Graphics, Text } = window.PIXI;
  const sandbox = document.querySelector('#sandbox');

  const app = new Application();
  app.init({ background: '#0f172a', antialias: true, resizeTo: sandbox }).then(() => {
    sandbox.appendChild(app.canvas);

    const stageRoot = new Container();
    const pathGraphic = new Graphics();
    const token = new Graphics();
    const startMarker = new Graphics();
    const endMarker = new Graphics();

    const caption = new Text({
      text: 'Token follows normalized quadratic curve (0..100)',
      style: { fill: '#cbd5e1', fontFamily: 'Inter, sans-serif', fontSize: 12 }
    });
    caption.x = 12;
    caption.y = 12;

    stageRoot.addChild(pathGraphic, startMarker, endMarker, token, caption);
    app.stage.addChild(stageRoot);

    let playbackState = 'idle';
    let progress = 0;
    let speedMultiplier = 1;
    const baseDurationMs = 2400;
    let startTimeMs = 0;

    const playBtn = document.querySelector('#playBtn');
    const resetBtn = document.querySelector('#resetBtn');
    const speedSelect = document.querySelector('#speedSelect');

    const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
    const toPixels = (point) => ({
      x: (point.x / 100) * app.renderer.width,
      y: (point.y / 100) * app.renderer.height
    });

    const sampleQuadratic = (path, t) => {
      const oneMinusT = 1 - t;
      const x = (oneMinusT * oneMinusT * path.start.x) + (2 * oneMinusT * t * path.control.x) + (t * t * path.end.x);
      const y = (oneMinusT * oneMinusT * path.start.y) + (2 * oneMinusT * t * path.control.y) + (t * t * path.end.y);
      return { x, y };
    };

    const drawPath = () => {
      const start = toPixels(PATH.start);
      const control = toPixels(PATH.control);
      const end = toPixels(PATH.end);
      pathGraphic.clear().moveTo(start.x, start.y).quadraticCurveTo(control.x, control.y, end.x, end.y).stroke({ color: 0x38bdf8, width: 3, alpha: 0.9 });
      startMarker.clear().circle(start.x, start.y, 6).fill({ color: 0x22c55e });
      endMarker.clear().circle(end.x, end.y, 6).fill({ color: 0xef4444 });
    };

    const drawToken = (p) => {
      const sample = sampleQuadratic(PATH, p);
      const pos = toPixels(sample);
      token.clear().circle(0, 0, 12).fill({ color: 0xf8fafc });
      token.position.set(pos.x, pos.y);
    };

    const syncButtons = () => {
      playBtn.disabled = playbackState === 'playing';
    };

    const reset = () => {
      playbackState = 'idle';
      progress = 0;
      drawToken(progress);
      syncButtons();
    };

    playBtn.addEventListener('click', () => {
      if (playbackState === 'playing') return;
      playbackState = 'playing';
      progress = 0;
      startTimeMs = performance.now();
      syncButtons();
    });

    resetBtn.addEventListener('click', reset);
    speedSelect.addEventListener('change', () => {
      speedMultiplier = Number(speedSelect.value) || 1;
    });

    app.ticker.add(() => {
      if (playbackState !== 'playing') return;
      const elapsed = (performance.now() - startTimeMs) * speedMultiplier;
      progress = clamp(elapsed / baseDurationMs, 0, 1);
      drawToken(progress);
      if (progress >= 1) {
        playbackState = 'completed';
        syncButtons();
      }
    });

    const redrawAll = () => {
      drawPath();
      drawToken(progress);
    };

    app.renderer.on('resize', redrawAll);
    redrawAll();
    syncButtons();
  });
}
