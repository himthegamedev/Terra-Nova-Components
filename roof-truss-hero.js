// Geometry and web-pair interpolation adapted from the supplied truss-morph.html.
// Page-local renderer: no global click handler or viewport-sized canvas.
(() => {
  'use strict';
  const canvas = document.getElementById('hero-truss-morph');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const figure = canvas.closest('.rt-hero-morph');
  const stage = figure.querySelector('.rt-hero-stage');
  const drawingZone = figure.querySelector('[data-truss-drawing-zone]');
  // Sibling page themes can change drawing colors without changing its geometry.
  const appearance = getComputedStyle(stage);
  const themeColor = (name, fallback) => appearance.getPropertyValue(name).trim() || fallback;
  const palette = {
    surface: themeColor('--rt-morph-surface', '#112f45'),
    stroke: themeColor('--rt-morph-stroke', '#c6e9ed'),
    grid: themeColor('--rt-morph-grid', 'rgba(139, 201, 211, .10)'),
    guide: themeColor('--rt-morph-guide', 'rgba(112, 190, 203, 0.22)'),
    projection: themeColor('--rt-morph-projection', 'rgba(112, 190, 203, 0.14)'),
    registration: themeColor('--rt-morph-registration', 'rgba(112, 190, 203, .4)')
  };
  const fallback = figure.querySelector('.rt-hero-fallback');
  const toggle = figure.querySelector('.rt-hero-toggle');
  const label = figure.querySelector('.rt-hero-name');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const background = document.createElement('canvas');
  const backgroundCtx = background.getContext('2d');
  if (!backgroundCtx) return;
    // 9 roof truss geometries mapped to a 900x520 logical blueprint stage
    // P: 5 top-chord vertices (left to right)
    // B: 5 bottom-chord vertices (left to right)
    // webs: interior structural web segments [[x1,y1], [x2,y2]]
    // tails: optional eave overhangs & bearing stubs
    const TRUSSES = [
      // 1. Common
      {
        P: [[150, 335], [300, 265], [450, 195], [600, 265], [750, 335]],
        B: [[150, 335], [350, 335], [450, 335], [550, 335], [750, 335]],
        webs: [
          [[300, 265], [350, 335]],
          [[350, 335], [450, 195]],
          [[450, 195], [550, 335]],
          [[550, 335], [600, 265]],
        ],
        leftTail:  [[150, 335], [126, 346]],
        rightTail: [[750, 335], [774, 346]],
        leftStub:  [[150, 335], [150, 347]],
        rightStub: [[750, 335], [750, 347]],
      },
      // 2. Dual Pitch
      {
        P: [[150, 335], [283, 288], [417, 242], [550, 195], [750, 335]],
        B: [[150, 335], [350, 335], [450, 335], [540, 335], [750, 335]],
        webs: [
          [[283, 288], [350, 335]],
          [[350, 335], [417, 242]],
          [[417, 242], [540, 335]],
          [[540, 335], [550, 195]],
          [[540, 335], [650, 265]],
        ],
        leftTail:  [[150, 335], [150, 335]],
        rightTail: [[750, 335], [750, 335]],
        leftStub:  [[150, 335], [150, 335]],
        rightStub: [[750, 335], [750, 335]],
      },
      // 3. Mono
      {
        P: [[150, 335], [300, 290], [450, 245], [600, 200], [750, 155]],
        B: [[150, 335], [325, 335], [450, 335], [505, 335], [750, 335]],
        webs: [
          [[270, 299], [325, 335]],
          [[325, 335], [420, 254]],
          [[420, 254], [505, 335]],
          [[505, 335], [590, 203]],
          [[590, 203], [750, 335]],
        ],
        leftTail:  [[150, 335], [130, 341]],
        rightTail: [[750, 155], [750, 155]],
        leftStub:  [[150, 335], [150, 347]],
        rightStub: [[750, 335], [750, 347]],
      },
      // 4. Flat
      {
        P: [[150, 235], [300, 235], [450, 235], [600, 235], [750, 235]],
        B: [[150, 315], [300, 315], [450, 315], [600, 315], [750, 315]],
        webs: [
          [[150, 235], [300, 315]],
          [[300, 235], [300, 315]],
          [[300, 235], [450, 315]],
          [[450, 235], [450, 315]],
          [[450, 315], [600, 235]],
          [[600, 235], [600, 315]],
          [[600, 315], [750, 235]],
        ],
        leftTail:  [[150, 235], [150, 235]],
        rightTail: [[750, 235], [750, 235]],
        leftStub:  [[150, 315], [150, 335]],
        rightStub: [[750, 315], [750, 335]],
      },
      // 5. Girder
      {
        P: [[150, 295], [300, 247.5], [450, 200], [600, 247.5], [750, 295]],
        B: [[150, 335], [275, 335], [450, 335], [625, 335], [750, 335]],
        webs: [
          [[150, 295], [275, 335]],
          [[275, 335], [325, 240]],
          [[325, 240], [450, 335]],
          [[450, 335], [450, 200]],
          [[450, 335], [575, 240]],
          [[575, 240], [625, 335]],
          [[625, 335], [750, 295]],
        ],
        leftTail:  [[150, 295], [150, 295]],
        rightTail: [[750, 295], [750, 295]],
        leftStub:  [[150, 335], [150, 349]],
        rightStub: [[750, 335], [750, 349]],
      },
      // 6. Hip
      {
        P: [[150, 335], [280, 255], [450, 255], [620, 255], [750, 335]],
        B: [[150, 335], [230, 335], [450, 335], [670, 335], [750, 335]],
        webs: [
          [[215, 295], [230, 335]],
          [[230, 335], [280, 255]],
          [[280, 255], [365, 335]],
          [[365, 335], [450, 255]],
          [[450, 255], [535, 335]],
          [[535, 335], [620, 255]],
          [[620, 255], [670, 335]],
          [[670, 335], [685, 295]],
        ],
        leftTail:  [[150, 335], [126, 345]],
        rightTail: [[750, 335], [774, 345]],
        leftStub:  [[150, 335], [150, 347]],
        rightStub: [[750, 335], [750, 347]],
      },
      // 7. Gambrel
      {
        P: [[150, 335], [295, 200], [450, 150], [605, 200], [750, 335]],
        B: [[150, 335], [295, 335], [450, 335], [605, 335], [750, 335]],
        webs: [
          [[222, 268], [295, 335]],
          [[295, 335], [295, 200]],
          [[295, 200], [605, 200]],
          [[450, 200], [450, 150]],
          [[605, 200], [605, 335]],
          [[605, 335], [678, 268]],
        ],
        leftTail:  [[150, 335], [132, 349]],
        rightTail: [[750, 335], [768, 349]],
        leftStub:  [[150, 335], [150, 335]],
        rightStub: [[750, 335], [750, 335]],
      },
      // 8. Attic
      {
        P: [[150, 335], [285, 247], [450, 140], [615, 247], [750, 335]],
        B: [[150, 335], [285, 335], [450, 335], [615, 335], [750, 335]],
        webs: [
          [[228, 284], [285, 322]],
          [[285, 335], [285, 247]],
          [[285, 247], [615, 247]],
          [[450, 247], [450, 140]],
          [[615, 247], [615, 335]],
          [[615, 322], [672, 284]],
        ],
        leftTail:  [[150, 335], [128, 349]],
        rightTail: [[750, 335], [772, 349]],
        leftStub:  [[150, 335], [150, 349]],
        rightStub: [[750, 335], [750, 349]],
      },
      // 9. Cathedral
      {
        P: [[150, 335], [300, 265], [450, 195], [600, 265], [750, 335]],
        B: [[150, 335], [300, 305], [450, 275], [600, 305], [750, 335]],
        webs: [
          [[255, 286], [290, 307]],
          [[290, 307], [360, 237]],
          [[360, 237], [450, 275]],
          [[450, 275], [450, 195]],
          [[450, 275], [540, 237]],
          [[540, 237], [610, 307]],
          [[610, 307], [645, 286]],
        ],
        leftTail:  [[150, 335], [126, 346]],
        rightTail: [[750, 335], [774, 346]],
        leftStub:  [[150, 335], [150, 347]],
        rightStub: [[750, 335], [750, 347]],
      },
    ];

    const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    const mid = (seg) => [(seg[0][0] + seg[1][0]) * 0.5, (seg[0][1] + seg[1][1]) * 0.5];
    const lerp = (a, b, t) => a + (b - a) * t;
    const lerpPt = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
    const lerpSeg = (s1, s2, t) => [lerpPt(s1[0], s2[0], t), lerpPt(s1[1], s2[1], t)];
    const easeInOutCubic = (t) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    function closestChordVertex(truss, pt) {
      const verts = [...truss.P, ...truss.B];
      let best = verts[0];
      let bestD = Infinity;
      for (const v of verts) {
        const d = dist(v, pt);
        if (d < bestD) {
          bestD = d;
          best = v;
        }
      }
      return best;
    }

    // Build smooth 1-to-1 web pairs (matching orientation, collapsing extras cleanly into chord nodes)
    function pairWebs(A, B) {
      const pairs = [];
      const usedA = new Set();
      const usedB = new Set();
      const candidates = [];

      for (let i = 0; i < A.webs.length; i++) {
        for (let j = 0; j < B.webs.length; j++) {
          const sa = A.webs[i];
          const sb = B.webs[j];
          const dDirect = dist(sa[0], sb[0]) + dist(sa[1], sb[1]);
          const dFlip = dist(sa[0], sb[1]) + dist(sa[1], sb[0]);
          const flip = dFlip < dDirect;
          const cost = dist(mid(sa), mid(sb)) + 0.35 * Math.min(dDirect, dFlip);
          candidates.push({ i, j, flip, cost });
        }
      }

      candidates.sort((x, y) => x.cost - y.cost);

      for (const c of candidates) {
        if (usedA.has(c.i) || usedB.has(c.j)) continue;
        usedA.add(c.i);
        usedB.add(c.j);
        const sa = A.webs[c.i];
        const sb = c.flip ? [B.webs[c.j][1], B.webs[c.j][0]] : B.webs[c.j];
        pairs.push([sa, sb]);
      }

      for (let i = 0; i < A.webs.length; i++) {
        if (!usedA.has(i)) {
          const v = closestChordVertex(B, mid(A.webs[i]));
          pairs.push([A.webs[i], [v, v]]);
        }
      }

      for (let j = 0; j < B.webs.length; j++) {
        if (!usedB.has(j)) {
          const v = closestChordVertex(A, mid(B.webs[j]));
          pairs.push([[v, v], B.webs[j]]);
        }
      }

      return pairs;
    }

    const TRANSITION_WEBS = TRUSSES.map((_, idx) =>
      pairWebs(TRUSSES[idx], TRUSSES[(idx + 1) % TRUSSES.length])
    );

    function strokeSegmentList(segments, color, width, alphaBoost = 1) {
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = width;
      for (const s of segments) {
        const len = dist(s[0], s[1]);
        if (len < 0.5) continue;
        const fade = Math.min(1, len / 10);
        ctx.globalAlpha = fade * alphaBoost;
        ctx.strokeStyle = color;
        ctx.beginPath();
        ctx.moveTo(s[0][0], s[0][1]);
        ctx.lineTo(s[1][0], s[1][1]);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    function drawTruss(A, B, webPairs, t) {
      const P = A.P.map((p, i) => lerpPt(p, B.P[i], t));
      const Bot = A.B.map((b, i) => lerpPt(b, B.B[i], t));
      const webs = webPairs.map(([sa, sb]) => lerpSeg(sa, sb, t));
      const leftTail = lerpSeg(A.leftTail, B.leftTail, t);
      const rightTail = lerpSeg(A.rightTail, B.rightTail, t);
      const leftStub = lerpSeg(A.leftStub, B.leftStub, t);
      const rightStub = lerpSeg(A.rightStub, B.rightStub, t);

      const chordSegs = [];
      for (let i = 0; i < 4; i++) {
        chordSegs.push([P[i], P[i + 1]]);
        chordSegs.push([Bot[i], Bot[i + 1]]);
      }
      // Left & right vertical heels (when P0 != B0 or P4 != B4)
      chordSegs.push([P[0], Bot[0]]);
      chordSegs.push([P[4], Bot[4]]);

      const allMain = [...chordSegs, ...webs, leftTail, rightTail, leftStub, rightStub];

      // Faint CAD construction / projection guidelines
      ctx.save();
      ctx.setLineDash([6, 6]);
      ctx.lineWidth = 1;
      ctx.strokeStyle = palette.guide;
      ctx.beginPath();
      // Baseline extension
      ctx.moveTo(50, 335);
      ctx.lineTo(850, 335);
      // Left & right bearing vertical lines
      ctx.moveTo(150, 105);
      ctx.lineTo(150, 405);
      ctx.moveTo(750, 105);
      ctx.lineTo(750, 405);
      // Dynamic apex vertical guideline
      const highestP = P.reduce((best, pt) => (pt[1] < best[1] ? pt : best), P[0]);
      ctx.moveTo(highestP[0], 95);
      ctx.lineTo(highestP[0], 405);
      ctx.stroke();

      // Faint slope projection rays from outer top chord segments
      ctx.strokeStyle = palette.projection;
      ctx.beginPath();
      for (const [pStart, pEnd] of [[P[0], P[1]], [P[4], P[3]]]) {
        const dx = pEnd[0] - pStart[0];
        const dy = pEnd[1] - pStart[1];
        const len = Math.hypot(dx, dy);
        if (len > 1) {
          const ux = dx / len;
          const uy = dy / len;
          ctx.moveTo(pStart[0] - ux * 65, pStart[1] - uy * 65);
          ctx.lineTo(pEnd[0] + ux * 65, pEnd[1] + uy * 65);
        }
      }
      ctx.stroke();
      ctx.restore();

      // Bright blueprint outline.
      strokeSegmentList(allMain, palette.stroke, 4.8, 1);

      // Navy core for seamless double-line CAD beam joints.
      strokeSegmentList(allMain, palette.surface, 2.2, 1);

      // Crisp CAD joint nodes.
      const nodes = [...P, ...Bot];
      for (const n of nodes) {
        ctx.fillStyle = palette.stroke;
        ctx.beginPath();
        ctx.arc(n[0], n[1], 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }


  const names = ['Common', 'Dual pitch', 'Mono', 'Flat', 'Girder', 'Hip', 'Gambrel', 'Attic', 'Cathedral'];
  const HOLD_MS = 2400;
  const MORPH_MS = 1500;
  const CYCLE_MS = HOLD_MS + MORPH_MS;
  let elapsed = 0;
  let lastTime = null;
  let frame = null;
  let playing = true;
  let inView = !('IntersectionObserver' in window);
  let width = 0;
  let height = 0;
  let pixelRatio = 1;

  function paintBackground() {
    background.width = canvas.width;
    background.height = canvas.height;
    backgroundCtx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    backgroundCtx.fillStyle = palette.surface;
    backgroundCtx.fillRect(0, 0, width, height);
    // One coherent drafting grid, cached until the figure changes size.
    const grid = drawingZone ? 32 : Math.max(16, width / 30);
    backgroundCtx.lineWidth = .7;
    backgroundCtx.strokeStyle = palette.grid;
    backgroundCtx.beginPath();
    for (let x = grid; x < width; x += grid) {
      backgroundCtx.moveTo(x, 12); backgroundCtx.lineTo(x, height - 12);
    }
    for (let y = grid; y < height; y += grid) {
      backgroundCtx.moveTo(12, y); backgroundCtx.lineTo(width - 12, y);
    }
    backgroundCtx.stroke();
    const inset = 14;
    const tick = 18;
    backgroundCtx.strokeStyle = palette.registration;
    backgroundCtx.lineWidth = 1;
    backgroundCtx.beginPath();
    for (const [x, y, dx, dy] of [[inset, inset, 1, 1], [width - inset, inset, -1, 1], [inset, height - inset, 1, -1], [width - inset, height - inset, -1, -1]]) {
      backgroundCtx.moveTo(x + dx * tick, y);
      backgroundCtx.lineTo(x, y);
      backgroundCtx.lineTo(x, y + dy * tick);
    }
    backgroundCtx.stroke();
  }

  function draw() {
    if (!width || !height) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(background, 0, 0);
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    const cyclePos = elapsed % (TRUSSES.length * CYCLE_MS);
    const index = Math.floor(cyclePos / CYCLE_MS);
    const next = (index + 1) % TRUSSES.length;
    const progress = Math.max(0, Math.min(1, (cyclePos % CYCLE_MS - HOLD_MS) / MORPH_MS));
    // The responsive hero uses a full-bleed canvas with an art-directed drawing area.
    // Legacy pages keep the original centred 760 × 450 composition.
    const box = drawingZone?.getBoundingClientRect();
    const stageBox = drawingZone ? stage.getBoundingClientRect() : null;
    const elevation = drawingZone ? 1.35 : 1;
    const scale = drawingZone
      ? Math.min(box.width / 720, box.height / (300 * elevation))
      : Math.min(width / 760, height / 450);
    const centreX = drawingZone ? box.left - stageBox.left + box.width / 2 : width / 2;
    const centreY = drawingZone ? box.top - stageBox.top + box.height / 2 : height / 2;
    ctx.save();
    ctx.translate(centreX - 450 * scale, centreY - 250 * scale * elevation);
    ctx.scale(scale, scale * elevation);
    drawTruss(TRUSSES[index], TRUSSES[next], TRANSITION_WEBS[index], easeInOutCubic(progress));
    ctx.restore();
    const name = names[index] + ' truss';
    if (label.textContent !== name) label.textContent = name;
  }

  function resize() {
    const box = stage.getBoundingClientRect();
    width = box.width;
    height = box.height;
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    // Bound the full-bleed backing store on very wide / high-DPI displays.
    if (drawingZone && width * height > 0) {
      pixelRatio = Math.min(pixelRatio, Math.sqrt(4000000 / (width * height)));
    }
    canvas.width = Math.max(1, Math.round(width * pixelRatio));
    canvas.height = Math.max(1, Math.round(height * pixelRatio));
    paintBackground();
    draw();
  }

  function animate(now) {
    frame = null;
    if (lastTime !== null) elapsed += now - lastTime;
    lastTime = now;
    draw();
    frame = window.requestAnimationFrame(animate);
  }

  function sync() {
    const reduced = motion.matches;
    const running = playing && inView && !document.hidden && !reduced;
    stage.dataset.morphState = reduced ? 'reduced' : !playing ? 'paused' : running ? 'playing' : 'suspended';
    canvas.hidden = reduced;
    fallback.hidden = !reduced;
    toggle.hidden = reduced;
    toggle.textContent = playing ? 'Pause animation' : 'Play animation';
    if (reduced) {
      elapsed = 0;
      label.textContent = 'Common truss';
    }
    if (!running && frame !== null) {
      window.cancelAnimationFrame(frame);
      frame = null;
    }
    if (running && frame === null) {
      lastTime = null;
      frame = window.requestAnimationFrame(animate);
    }
  }

  toggle.addEventListener('click', () => { playing = !playing; sync(); });
  document.addEventListener('visibilitychange', sync);
  motion.addEventListener('change', () => { draw(); sync(); });
  window.addEventListener('pagehide', () => {
    if (frame !== null) window.cancelAnimationFrame(frame);
    frame = null;
  });
  window.addEventListener('pageshow', sync);
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(resize);
    observer.observe(stage);
    if (drawingZone) observer.observe(drawingZone);
  } else {
    window.addEventListener('resize', resize, { passive: true });
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      inView = entries[0].isIntersecting;
      sync();
    }).observe(stage);
  }
  resize();
  sync();
})();
