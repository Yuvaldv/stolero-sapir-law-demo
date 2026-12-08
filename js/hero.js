/* Separating without a war: two lines start knotted in a tangle. On scroll the knot loosens (from the right, the
   reading direction) until the lines run side by side as two calm paths, and a third, thinner line, the children,
   is drawn between them. Geometry is rebuilt per frame in screen pixels, so it stays crisp at any size. */
(() => {
  const hero = document.querySelector("[data-hero]");
  const svg = hero && hero.querySelector("[data-knot]");
  if (!svg) return;
  const [pa, pb, pc] = svg.querySelectorAll("path");
  const dot = svg.querySelector(".dot");
  const phases = [...hero.querySelectorAll(".phases li")];
  const clamp = (x) => Math.min(1, Math.max(0, x));
  const ramp = (p, a, b) => clamp((p - a) / (b - a));
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const TAU = Math.PI * 2, N = 360;
  let W, H, yc, gap, amp, ampx, mob;

  function size() {
    const r = svg.getBoundingClientRect();
    W = r.width; H = r.height; mob = W / H < 1;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    yc = H * (mob ? 0.68 : 0.7);
    gap = Math.min(H * 0.07, 60);
    amp = H * (mob ? 0.1 : 0.15);
    ampx = W * (mob ? 0.07 : 0.045);
  }

  // one partner's line: sign +1 / -1, phase offset; u = how untangled (0 knot .. 1 calm)
  function line(sign, ph, u, loops) {
    let d = "";
    for (let i = 0; i <= N; i++) {
      const s = i / N;
      const env = Math.exp(-Math.pow((s - 0.5) / 0.2, 2));
      // untangle sweeps from the right (s = 1) to the left
      const k = ease(clamp(u * 1.7 - (1 - s) * 0.7));
      // curls: a circular motion on top of the forward motion draws loops where the knot is
      const th = TAU * s * loops + ph;
      const R = env * Math.min(W * 0.05, 74) * (mob ? 0.75 : 1);
      const tx = s * W * 1.1 - W * 0.05 + R * Math.sin(th) * 1.25;
      const ty = yc + sign * gap * (1 - env) + R * Math.cos(th) +
        env * amp * (0.55 * Math.sin(TAU * s * 2.1 + ph) + 0.25 * sign * Math.sin(TAU * s * 4.7 + ph * 1.3));
      const cx = s * W * 1.1 - W * 0.05;
      const cy = yc + sign * gap + H * 0.012 * Math.sin(TAU * s * 1.3 + ph);
      const x = tx + (cx - tx) * k, y = ty + (cy - ty) * k;
      d += (i ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
    }
    return d;
  }

  function child() {
    let d = "";
    const s0 = 0.4, M = 120;
    for (let i = 0; i <= M; i++) {
      const s = s0 + (1.02 - s0) * (i / M);
      const x = s * W * 1.1 - W * 0.05, y = yc + H * 0.006 * Math.sin(TAU * s * 2.1);
      d += (i ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
    }
    return d;
  }

  function update(p) {
    if (!W) size();
    const u = ramp(p, 0.06, 0.66);
    pa.setAttribute("d", line(1, 0.0, u, 9));
    pb.setAttribute("d", line(-1, 2.1, u, 7));
    const k = ease(ramp(p, 0.66, 0.9));
    pc.setAttribute("d", child());
    pc.style.strokeDashoffset = (1 - k).toFixed(3);
    pc.style.opacity = k > 0 ? 1 : 0;
    const s0 = 0.4;
    dot.setAttribute("cx", (s0 * W * 1.1 - W * 0.05).toFixed(1));
    dot.setAttribute("cy", (yc + H * 0.006 * Math.sin(TAU * s0 * 2.1)).toFixed(1));
    dot.style.opacity = k > 0.01 ? 1 : 0;
    const ph = p < 0.3 ? 0 : p < 0.64 ? 1 : 2;
    phases.forEach((li, i) => li.classList.toggle("is-on", i === ph));
    hero.style.setProperty("--p", p.toFixed(4));
    hero.style.setProperty("--end", ramp(p, 0.8, 0.92).toFixed(3));
    hero.classList.toggle("is-done", p >= 0.9);
  }

  let last = 0;
  addEventListener("resize", () => { W = 0; update(last); });
  window.HERO = { update(p) { last = p; update(p); } };
  update(matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 0);
})();
