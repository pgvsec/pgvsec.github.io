// Phase portrait of a genetic toggle switch, computed from its ODE:
//   dx/dt = a / (1 + y^n) - x,   dy/dt = a / (1 + x^n) - y,   a = 3, n = 2.
// Two stable states (gene A on / gene B on), one saddle on the diagonal,
// which is also the separatrix between the two basins.
(function () {
  const svg = document.getElementById("portrait");
  if (!svg) return;
  const NS = "http://www.w3.org/2000/svg";
  const a = 3, n = 2, lo = 0, hi = 3.3;
  const W = 480, H = 440, L = 54, R = 16, T = 14, B = 50;
  const px = x => L + (x - lo) / (hi - lo) * (W - L - R);
  const py = y => H - B - (y - lo) / (hi - lo) * (H - T - B);
  const f = (x, y) => [a / (1 + Math.pow(y, n)) - x, a / (1 + Math.pow(x, n)) - y];

  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    (parent || svg).appendChild(e);
    return e;
  }

  function rk4(x, y, h) {
    const k1 = f(x, y);
    const k2 = f(x + h / 2 * k1[0], y + h / 2 * k1[1]);
    const k3 = f(x + h / 2 * k2[0], y + h / 2 * k2[1]);
    const k4 = f(x + h * k3[0], y + h * k3[1]);
    return [x + h / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]),
            y + h / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])];
  }

  // axes
  const axes = el("g", { stroke: "var(--rule)", "stroke-width": 1 });
  el("line", { x1: px(lo), y1: py(lo), x2: px(hi), y2: py(lo) }, axes);
  el("line", { x1: px(lo), y1: py(lo), x2: px(lo), y2: py(hi) }, axes);
  const t1 = el("text", { x: (px(lo) + px(hi)) / 2, y: H - 14, "text-anchor": "middle", class: "lbl" });
  t1.textContent = "gene A expression";
  const t2 = el("text", { x: 0, y: 0, "text-anchor": "middle", class: "lbl",
    transform: `translate(18 ${(py(lo) + py(hi)) / 2}) rotate(-90)` });
  t2.textContent = "gene B expression";

  // keep everything inside the plot box
  const defs = el("defs", {});
  const clip = el("clipPath", { id: "plotclip" }, defs);
  el("rect", { x: px(lo), y: py(hi), width: px(hi) - px(lo), height: py(lo) - py(hi) }, clip);

  // streamlines, coloured by the basin they end in
  const flows = el("g", { fill: "none", "stroke-width": 1.3, "stroke-linecap": "round", "clip-path": "url(#plotclip)" });
  const paths = [];
  const seeds = [];
  for (let i = 0; i <= 9; i++) for (let j = 0; j <= 9; j++) {
    const sx = lo + 0.06 + i * (hi - lo - 0.12) / 9, sy = lo + 0.06 + j * (hi - lo - 0.12) / 9;
    if (Math.abs(sx - sy) < 0.05) continue;
    seeds.push([sx, sy]);
  }
  for (const [sx, sy] of seeds) {
    let x = sx, y = sy, d = `M${px(x).toFixed(1)},${py(y).toFixed(1)}`, len = 0;
    for (let s = 0; s < 70; s++) {
      const [nx, ny] = rk4(x, y, 0.06);
      len += Math.hypot(nx - x, ny - y);
      x = nx; y = ny;
      d += ` L${px(x).toFixed(1)},${py(y).toFixed(1)}`;
      if (len > 1.15) break;
    }
    // follow to the end to find the basin
    let ex = x, ey = y;
    for (let s = 0; s < 400; s++) [ex, ey] = rk4(ex, ey, 0.05);
    const colour = ex > ey ? "var(--blue)" : "var(--green)";
    paths.push(el("path", { d, stroke: colour, "stroke-opacity": 0.55 }, flows));
  }

  // nullclines
  const nc = el("g", { fill: "none", stroke: "var(--ink)", "stroke-width": 1, "stroke-opacity": 0.45, "clip-path": "url(#plotclip)" });
  let dx = "", dy = "";
  for (let k = 0; k <= 120; k++) {
    const s = lo + k * (hi - lo) / 120;
    const xn = a / (1 + s * s), yn = a / (1 + s * s);
    dx += (k ? " L" : "M") + px(xn).toFixed(1) + "," + py(s).toFixed(1);
    dy += (k ? " L" : "M") + px(s).toFixed(1) + "," + py(yn).toFixed(1);
  }
  el("path", { d: dx }, nc);
  el("path", { d: dy }, nc);

  // separatrix (the diagonal is the saddle's stable manifold, by symmetry)
  el("line", { x1: px(lo), y1: py(lo), x2: px(hi), y2: py(hi), stroke: "var(--ink)",
    "stroke-width": 1.2, "stroke-dasharray": "5 5", "stroke-opacity": 0.7 });

  // fixed points
  const sA = [2.618, 0.382], sB = [0.382, 2.618], sad = [1.2134, 1.2134];
  el("circle", { cx: px(sA[0]), cy: py(sA[1]), r: 7, fill: "var(--blue)" });
  el("circle", { cx: px(sB[0]), cy: py(sB[1]), r: 7, fill: "var(--green)" });
  el("circle", { cx: px(sad[0]), cy: py(sad[1]), r: 6, fill: "var(--paper)", stroke: "var(--ink)", "stroke-width": 1.6 });
  const la = el("text", { x: px(sA[0]) - 4, y: py(sA[1]) - 14, "text-anchor": "middle", class: "small" });
  la.textContent = "A on, B off";
  const lb = el("text", { x: px(sB[0]) + 12, y: py(sB[1]) + 4, class: "small" });
  lb.textContent = "B on, A off";
  const ls = el("text", { x: px(sad[0]) + 11, y: py(sad[1]) + 17, class: "small" });
  ls.textContent = "saddle";

  // one draw-in on load, unless the reader prefers reduced motion
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    paths.forEach((p, i) => {
      const L0 = p.getTotalLength();
      p.style.strokeDasharray = L0;
      p.style.strokeDashoffset = L0;
      p.style.transition = `stroke-dashoffset 1.6s ease-out ${(i % 17) * 0.04}s`;
    });
    requestAnimationFrame(() => requestAnimationFrame(() => paths.forEach(p => { p.style.strokeDashoffset = 0; })));
  }
})();
