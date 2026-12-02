// Wall framing geometry drawn from the six supplied conceptual elevations.
// Like the truss hero, interpolate members, hold each layout, and suspend offscreen.
(() => {
  'use strict';
  const canvas = document.getElementById('hero-wall-morph');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const figure = canvas.closest('.wp-hero-morph');
  const stage = figure.querySelector('.wp-morph-stage');
  const fallback = figure.querySelector('.wp-morph-fallback');
  const toggle = figure.querySelector('.wp-morph-toggle');
  const label = figure.querySelector('.wp-morph-name');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  // Coordinates trace the elevation portion of each supplied drawing, in its
  // original pixel space. Plan views and dimension annotations are not framing.
  // Normalize uniformly so source member spacing and aspect ratios survive.
  const layouts = [
    { name: 'Interior Bearing Wall', bounds: [71, 88, 676, 541], studs: [71, 77, 135, 202, 269, 336, 403, 471, 538, 605, 663, 669], top: 95, base: 534,
      members: [['top',71,88,676,95], ['bottom',71,534,676,541]], guide: [71,82,676,82] },
    { name: 'Interior Non-Bearing Wall', bounds: [63, 54, 670, 507], studs: [69,127,194,262,329,390,397,464,531,598,663], top: 67, base: 501,
      members: [['top',63,60,670,67], ['cap-left',63,54,367,60], ['cap-right',389,54,670,60], ['bottom',63,501,670,507], ['backing',360,67,390,501]], guide: [63,513,670,513] },
    { name: 'Interior Wall with Door', bounds: [53,42,585,426], studs: [73,130,186,243,389,431,537,578], top: 54, base: 420,
      members: [['top',73,48,585,54], ['cap-left',53,42,479,48], ['cap-right',499,42,585,48], ['bottom',73,420,585,426], ['backing',474,54,505,420], ['header',249,131,389,138,1], ['cripple-0',249,54,255,131], ['cripple-1',249+140/3,54,255+140/3,131], ['cripple-2',249+280/3,54,255+280/3,131]], guide: [73,430,585,430] },
    { name: 'Window & Door (Merged Header)', bounds: [49,42,548,415], studs: [49,102,157,200,205,360,369,492,497,538], top: 49, base: 410,
      members: [['top',49,42,548,49], ['bottom',49,410,360,415], ['bottom-right',497,410,548,415], ['header',215,49,488,81,1], ['header-bottom',215,81,488,86,1], ['window-jack-left',210,86,216,410,1], ['window-jack-right',355,86,361,410,1], ['door-jack-left',376,86,382,410,1], ['door-jack-right',488,49,493,410,1], ['sill',216,251,355,257,1], ['lower-0',268,257,274,410], ['lower-1',322,257,328,410]],
      sheets: [[49,49,205,410],[216,257,355,410],[215,49,360,81],[382,49,488,81]], seams: [205,360,497] },
    { name: 'Wall with Window', bounds: [58,40,557,414], studs: [58,110,166,214,391,444,498,549], top: 47, base: 408,
      members: [['top',58,40,557,47], ['bottom',58,408,557,414], ['header',222,47,391,77,1], ['header-bottom',222,77,391,83,1], ['window-jack-left',220,83,226,408,1], ['window-jack-right',385,83,391,408,1], ['sill',226,249,385,255,1], ['lower-0',276,255,282,408], ['lower-1',332,255,338,408]],
      sheets: [[58,47,220,408],[226,255,385,408],[397,47,557,408],[222,47,391,77]], seams: [220,397] },
    { name: 'Exterior Wall with Sheathing', bounds: [56,72,814,638], studs: [56,136,220,304,389,473,557,641,726,807], top: 80, base: 631,
      members: [['top',56,72,814,80], ['bottom',56,631,814,638]],
      sheets: [[56,80,308,631],[308,80,560,631],[560,80,814,631]], seams: [308,560] }
  ];
  const HOLD_MS = 2400;
  const MORPH_MS = 1500;
  const CYCLE_MS = HOLD_MS + MORPH_MS;
  const palette = { surface: '#1c4b63', stroke: '#e3f5fa', accent: '#eac16b' };
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
  function project(layout, x, y) {
    const [left, top, right, bottom] = layout.bounds;
    const scale = Math.min(720 / (right - left), 448 / (bottom - top));
    return [450 + (x - (left + right) / 2) * scale, 300 + (y - (top + bottom) / 2) * scale];
  }
  function geometry(layout) {
    const members = new Map();
    const rectangles = [...layout.members, ...layout.studs.map((x, i) => [`stud-${i}`, x, layout.top, x + (layout.name === 'Exterior Wall with Sheathing' ? 7 : 6), layout.base])];
    for (const [key, x1, y1, x2, y2, accent = 0] of rectangles) {
      const [x, y] = project(layout, x1, y1);
      const [right, bottom] = project(layout, x2, y2);
      members.set(key, { x, y, w: right - x, h: bottom - y, accent, alpha: 1 });
    }
    return members;
  }
  const shapes = layouts.map(geometry);
  const collapsed = member => ({ ...member, y: member.y + member.h / 2, h: 0, alpha: 0 });
  const pairs = shapes.map((shape, i) => {
    const next = shapes[(i + 1) % shapes.length];
    return [...new Set([...shape.keys(), ...next.keys()])].map(key => {
      const a = shape.get(key), b = next.get(key);
      return [a || collapsed(b), b || collapsed(a)];
    });
  });

  // The supplied exterior elevations show sheet edges, diagonal sheet marks
  // and perimeter fasteners. Keep these faint so the framing stays legible.
  function details(layout, alpha) {
    if (alpha <= 0) return;
    ctx.save(); ctx.globalAlpha = alpha;
    const line = (x1, y1, x2, y2) => {
      const a = project(layout, x1, y1), b = project(layout, x2, y2);
      ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke();
    };
    ctx.strokeStyle = 'rgba(167, 217, 230, .45)'; ctx.lineWidth = .8;
    for (const [left, top, right, bottom] of layout.sheets || []) {
      line(left, top, right, bottom); line(right, top, left, bottom);
    }
    ctx.strokeStyle = '#a7d9e6'; ctx.lineWidth = .9;
    const [left, top, right, bottom] = layout.bounds;
    for (const x of layout.seams || []) line(x, top, x, bottom);
    if (layout.sheets) {
      ctx.fillStyle = '#a7d9e6';
      // Fasteners follow the framing and sheet edges, not the open apertures.
      const nail = (x,y) => { const point = project(layout,x,y); ctx.beginPath(); ctx.arc(...point, .9, 0, Math.PI*2); ctx.fill(); };
      for (let x=left+4; x<right; x+=18) nail(x,top+3);
      for (const [key, x1, y1, x2] of layout.members) {
        if (key.startsWith('bottom')) for (let x=x1+4; x<x2; x+=18) nail(x,y1+2);
      }
      for (const x of [left+3, ...(layout.seams || []), right-3]) {
        for (let y=top+14; y<bottom; y+=22) nail(x,y);
      }
    }
    if (layout.guide) { ctx.setLineDash([2,4]); line(...layout.guide); }
    ctx.restore();
  }

  let elapsed = 0, lastTime = null, frame = null;
  let playing = true, inView = !('IntersectionObserver' in window);
  let width = 0, height = 0, pixelRatio = 1;
  const background = document.createElement('canvas');
  const bg = background.getContext('2d');
  if (!bg) return;

  function paintBackground() {
    background.width = canvas.width; background.height = canvas.height;
    bg.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    bg.fillStyle = palette.surface; bg.fillRect(0, 0, width, height);
    bg.strokeStyle = 'rgba(176, 220, 235, .12)'; bg.lineWidth = .7;
    const grid = Math.max(16, width / 30);
    bg.beginPath();
    for (let x = grid; x < width; x += grid) { bg.moveTo(x, 12); bg.lineTo(x, height - 12); }
    for (let y = grid; y < height; y += grid) { bg.moveTo(12, y); bg.lineTo(width - 12, y); }
    bg.stroke();
    bg.strokeStyle = 'rgba(172, 218, 233, .5)'; bg.lineWidth = 1;
    bg.beginPath();
    for (const [x, y, dx, dy] of [[14, 14, 1, 1], [width - 14, 14, -1, 1], [14, height - 14, 1, -1], [width - 14, height - 14, -1, -1]]) {
      bg.moveTo(x + dx * 18, y); bg.lineTo(x, y); bg.lineTo(x, y + dy * 18);
    }
    bg.stroke();
  }

  function draw() {
    if (!width || !height) return;
    const index = Math.floor(elapsed / CYCLE_MS) % layouts.length;
    const next = (index + 1) % layouts.length;
    const t = ease(Math.max(0, Math.min(1, (elapsed % CYCLE_MS - HOLD_MS) / MORPH_MS)));
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(background, 0, 0);
    ctx.setTransform(pixelRatio * width / 900, 0, 0, pixelRatio * height / 600, 0, 0);
    for (const [a, b] of pairs[index]) {
      const m = {};
      for (const key of ['x', 'y', 'w', 'h', 'alpha', 'accent']) m[key] = lerp(a[key], b[key], t);
      if (m.alpha < .001 || m.h < .01 || m.w < .01) continue;
      ctx.globalAlpha = m.alpha;
      ctx.fillStyle = palette.surface;
      ctx.fillRect(m.x, m.y, m.w, m.h);
      // Interpolating color avoids a flash when a member becomes opening framing.
      const blue = [227, 245, 250], gold = [234, 193, 107];
      ctx.strokeStyle = `rgb(${blue.map((v, i) => Math.round(lerp(v, gold[i], m.accent))).join(',')})`;
      ctx.lineWidth = 1.8; ctx.strokeRect(m.x, m.y, m.w, m.h);
    }
    ctx.globalAlpha = 1;
    details(layouts[index], 1 - t);
    details(layouts[next], t);
    // Switch the visible label at the transition midpoint to match the drawing.
    const name = layouts[t < .5 ? index : next].name;
    if (label.textContent !== name) label.textContent = name;
    stage.dataset.layout = name;
  }

  function resize() {
    const box = stage.getBoundingClientRect(); width = box.width; height = box.height;
    pixelRatio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(width * pixelRatio));
    canvas.height = Math.max(1, Math.round(height * pixelRatio));
    paintBackground(); draw();
  }
  function animate(now) {
    frame = null;
    if (lastTime !== null) elapsed += now - lastTime;
    lastTime = now; draw(); frame = requestAnimationFrame(animate);
  }
  function sync() {
    const reduced = motion.matches;
    const running = playing && inView && !document.hidden && !reduced;
    stage.dataset.morphState = reduced ? 'reduced' : !playing ? 'paused' : running ? 'playing' : 'suspended';
    canvas.hidden = reduced; fallback.hidden = !reduced; toggle.hidden = reduced;
    toggle.textContent = playing ? 'Pause animation' : 'Play animation';
    if (reduced) { elapsed = 0; label.textContent = layouts[0].name; stage.dataset.layout = layouts[0].name; }
    if (!running && frame !== null) { cancelAnimationFrame(frame); frame = null; }
    if (running && frame === null) { lastTime = null; frame = requestAnimationFrame(animate); }
  }
  toggle.addEventListener('click', () => { playing = !playing; sync(); });
  document.addEventListener('visibilitychange', sync);
  motion.addEventListener('change', () => { sync(); draw(); });
  addEventListener('pagehide', () => { if (frame !== null) cancelAnimationFrame(frame); frame = null; });
  addEventListener('pageshow', sync);
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(stage);
  else addEventListener('resize', resize, { passive: true });
  if ('IntersectionObserver' in window) new IntersectionObserver(entries => { inView = entries[0].isIntersecting; sync(); }).observe(stage);
  resize(); sync();
})();
