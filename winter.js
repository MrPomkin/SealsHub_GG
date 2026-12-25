// Зимний вид: небо и лес в шапке, гирлянда, снег, шапки на кнопках и тюленях. Без этого файла сайт обычный.
(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let seed = 20261231;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const mk = (w, h, cls) => { const c = document.createElement("canvas"); c.width = w; c.height = h; c.className = cls; c.setAttribute("aria-hidden", "true"); return c; };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (x, y, k) => k * 16 > BAYER[(y & 3) * 4 + (x & 3)] + .5;

  // ===== шапка и шарф тюленя =====
  const RED = "#c8323a", DARK = "#8f1f2a", FUR = "#eef5fb", FUR2 = "#b9cfe1";
  const HAT = ["........rrrr........", "......rrrrrrrdd.....", ".....rrrrrrrrrddd...", "....rrrrrrrrrr.ddff.", "...rrrrrrrrrrrr.ffff", "..ffffffffffffffsff.", "..fffffffffffffffs..", "...ssssssssssssss..."];
  const SCARF = ["..................", "..rrdrrrdrrrdrrr..", "...ddrrddrrddrr...", "...........rrd....", "...........rdd....", "............ff...."];
  const px = (rows, dx, dy) => rows.map((row, y) => [...row].map((ch, x) => ch === "." ? "" : `<rect x="${x + dx}" y="${y + dy}" width="1.03" height="1.03" fill="${{ r: RED, d: DARK, f: FUR, s: FUR2 }[ch]}"/>`).join("")).join("");
  const NS = "http://www.w3.org/2000/svg";
  function dress(svg) {
    if (svg.dataset.w) return; svg.dataset.w = 1;
    const g = document.createElementNS(NS, "g");
    g.innerHTML = px(HAT, 0, -4) + (svg.closest(".w-seal,.mascot") ? px(SCARF, 1, 11) : "");
    svg.append(g);
  }

  // ===== небо, лес и сугробы в шапке =====
  function fir(c, x, base, h, near) {
    const A = near ? ["#0c2b2d", "#134043", "#1c5a58"] : ["#0f2c44", "#13344f", "#183d5b"];
    c.fillStyle = near ? "#3a2a22" : A[0]; c.fillRect(x - 1, base - 3, near ? 3 : 2, 4);
    const tiers = Math.max(3, Math.round(h / 8)), th = (h - 3) / tiers;
    for (let t = 0; t < tiers; t++) {
      const top = Math.round(base - 3 - h + 3 + t * th), hh = Math.ceil(th * 1.45), wmax = 2 + (t + 1) * (near ? 2.5 : 1.9);
      for (let y = 0; y < hh; y++) {
        const half = Math.round(wmax * (y + 1) / hh), yy = top + y;
        for (let i = -half; i <= half; i++) { c.fillStyle = i < -half * .3 ? A[2] : i > half * .35 ? A[0] : A[1]; c.fillRect(x + i, yy, 1, 1); }
        // снег лежит на концах лап, слева светлее — там луна
        if (near && y >= hh - 3) for (let i = -half; i <= half; i++) { const d = half - Math.abs(i); if (d < 3 + (y === hh - 3 ? -1 : 1) && rnd() < .86) { c.fillStyle = y === hh - 1 ? "#7f9fba" : i < 0 ? "#eaf3fa" : "#bfd5e6"; c.fillRect(x + i, yy, 1, 1); } }
        else if (!near && y === hh - 1) for (let i = -half; i <= half; i += 2) { c.fillStyle = "#4b7291"; c.fillRect(x + i, yy, 1, 1); }
      }
    }
    c.fillStyle = near ? "#eaf3fa" : "#5d84a2"; c.fillRect(x, Math.round(base - h) - 1, 1, 2);
  }
  function hill(c, W, H, f, cols) {
    for (let x = 0; x < W; x++) { const top = Math.round(f(x)); for (let y = top; y < H; y++) { const d = Math.max(0, (y - top - 3) / 44); c.fillStyle = y === top ? cols[0] : dith(x, y, Math.min(1, d)) ? cols[2] : cols[1]; c.fillRect(x, y, 1, 1); } }
  }
  function igloo(c, x, y) {
    const R = 15;
    for (let j = 0; j <= R; j++) { const half = Math.round(Math.sqrt(R * R - (R - j) * (R - j)) * 1.15); for (let i = -half; i <= half; i++) { const row = Math.floor(j / 4), seam = j % 4 === 3 || (i + (row % 2 ? 4 : 0) + 64) % 8 === 0; c.fillStyle = seam ? "#86a8c3" : i < -half * .25 ? "#f4f9fd" : i > half * .5 ? "#a9c5da" : "#d5e5f1"; c.fillRect(x + i, y - R + j, 1, 1); } }
    c.fillStyle = "#6f92af"; c.fillRect(x - 6, y - 9, 12, 10); c.fillStyle = "#e3eef7"; c.fillRect(x - 6, y - 10, 12, 2); c.fillRect(x - 7, y - 8, 2, 9); c.fillRect(x + 5, y - 8, 2, 9);
    c.fillStyle = "#5b2c12"; c.fillRect(x - 5, y - 8, 10, 9); c.fillStyle = "#e08a2c"; c.fillRect(x - 4, y - 6, 8, 7); c.fillStyle = "#ffd36b"; c.fillRect(x - 2, y - 4, 4, 5);
    for (let j = 1; j < 9; j++) for (let i = -5 - j; i <= 4 + j; i++) if (dith(x + i, y + j, .55 - j * .055)) { c.fillStyle = "#f2c47c"; c.fillRect(x + i, y + j, 1, 1); }
  }
  let hero, sky, fall, sealBox, stars = [];
  function scene() {
    const w = hero.clientWidth, h = hero.clientHeight, P = w > 900 ? 4 : 3, W = Math.ceil(w / P), H = Math.ceil(h / P), big = w > 900;
    if (sky.dataset.k === W + "x" + H) return; sky.dataset.k = W + "x" + H;
    seed = 4242; sky.width = W; sky.height = H; sky.style.width = W * P + "px"; sky.style.height = H * P + "px";
    const c = sky.getContext("2d"), B = ["#0b1a2b", "#0f2439", "#143049", "#1b405d", "#265573"], g0 = H * .52, gr = H - 34;
    for (let y = 0; y < H; y++) { const k = Math.max(0, Math.min(3.999, (y - g0) / (gr - g0) * 4)), n = Math.floor(k); for (let x = 0; x < W; x++) { c.fillStyle = B[dith(x, y, k - n) ? n + 1 : n]; c.fillRect(x, y, 1, 1); } }
    stars = []; for (let i = 0; i < W * H / 420; i++) { const x = rnd() * W | 0, y = 9 + rnd() * (gr - 40) | 0, b = rnd(); c.fillStyle = b > .8 ? "#dcebf7" : b > .4 ? "#7d9cb6" : "#3d5b76"; c.fillRect(x, y, 1, 1); if (b > .93) { c.fillStyle = "#5d7d98"; c.fillRect(x - 1, y, 1, 1); c.fillRect(x + 1, y, 1, 1); c.fillRect(x, y - 1, 1, 1); c.fillRect(x, y + 1, 1, 1); } }
    // луна
    const mx = Math.round(W * (big ? .13 : .9)), my = big ? Math.round(H * .3) : gr - 62, mr = big ? 10 : 8;
    if (sealBox) for (let y = -mr; y <= mr; y++) for (let x = -mr; x <= mr; x++) { const d = Math.hypot(x, y); if (d > mr + .2) continue; c.fillStyle = d > mr - 1.6 && x + y > 3 ? "#c9bd93" : "#f3e9c4"; c.fillRect(mx + x, my + y, 1, 1); }
    c.fillStyle = "#d5c99e"; if (sealBox) for (const [x, y, a, b] of [[-4, -3, 3, 2], [2, -5, 2, 2], [1, 2, 4, 3], [-5, 3, 2, 1], [6, -1, 1, 2]]) c.fillRect(mx + x, my + y, a, b);
    // дальние горы
    const ridge = (x) => gr - 9 - Math.abs(((x + 30) % 74) - 37) * -.42 - 16 - Math.abs(((x + 11) % 31) - 15) * -.3 - Math.sin(x * .9) * .8;
    for (let x = 0; x < W; x++) { const t = Math.round(ridge(x)); for (let y = t; y < H; y++) { const s = y - t; c.fillStyle = s < 4 + ((x * 7) % 5) ? (x % 74 < 44 ? "#8fb0c9" : "#5f86a3") : dith(x, y, .35) ? "#23506f" : "#1d4562"; c.fillRect(x, y, 1, 1); } }
    for (let x = -2; x < W + 4; x += 4 + (rnd() * 4 | 0)) fir(c, x, gr + 1 + (rnd() * 2 | 0), 12 + (rnd() * 9 | 0), false);
    hill(c, W, H, (x) => gr - 1 + Math.sin(x * .031 + 1) * 3 + Math.sin(x * .09) * 1.2, ["#c4d9e9", "#9dbcd4", "#7fa3c0"]);
    const base = (x) => gr + 14 + Math.sin(x * .024 + 2.4) * 4 + Math.sin(x * .11) * .9;
    const N = big ? [.035, .085, .125, .215, .79, .9, .95, .985] : [.02, .11, .9, .99];
    for (const k of N) { const x = Math.round(W * k); fir(c, x, Math.round(base(x)) + 1, (big ? 30 : 25) + (rnd() * 17 | 0), true); }
    const ix = Math.round(W * (big ? .7 : .73)); igloo(c, ix, Math.round(base(ix)) + 1);
    hill(c, W, H, (x) => base(x) + 1 - (Math.abs(x - ix) < 24 ? 1 : 0), ["#ffffff", "#e4eff8", "#c3d8e8"]);
    igloo(c, ix, Math.round(base(ix)) + 2);
    // следы от иглу к тюленю и крупинки на снегу
    const sx = Math.round(W * (big ? .3 : .3)); c.fillStyle = "#93b3cc"; for (let x = sx + 16, k = 0; x < ix - 12; x += 5, k++) c.fillRect(x, Math.round(base(x)) + 7 + (k % 2) * 2, 2, 1);
    for (let i = 0; i < W / 3; i++) { const x = rnd() * W | 0, y = base(x) + 5 + rnd() * 18 | 0; c.fillStyle = rnd() > .5 ? "#fff" : "#a9c6db"; c.fillRect(x, y, 1, 1); }
    if (sealBox) { const sw = big ? 104 : 72; sealBox.style.width = sw + "px"; sealBox.style.left = sx * P - sw / 2 + "px"; sealBox.style.top = (base(sx) + 5) * P - sw * .85 + "px"; }
  }

  // ===== снег: квадратные точки трёх размеров, ближние крупнее и быстрее =====
  function snow(cv, dens, light) {
    const c = cv.getContext("2d"); let F = [], w = 0, h = 0, on = false, vis = true, last = 0;
    const add = (y) => { const z = rnd() ** 1.6; return { x: rnd() * w, y, s: z > .78 ? 4 : z > .4 ? 3 : 2, v: 22 + z * 46, a: .45 + z * .5, p: rnd() * 6.3, q: .5 + rnd() * .9, d: 5 + z * 13, star: z > .9 }; };
    function size() { const W = cv.clientWidth, H = cv.clientHeight; if (W === w && Math.abs(H - h) < 90) return; w = W; h = H; cv.width = w; cv.height = h; F = Array.from({ length: Math.min(120, Math.round(w * h / dens)) }, () => add(rnd() * h)); }
    const col = () => light && !matchMedia("(prefers-color-scheme: dark)").matches && document.documentElement.dataset.theme !== "dark" ? "#fff" : "#dfecf7";
    let color = col(); matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => { color = col(); });
    function draw(now) {
      const dt = last ? Math.min(.05, (now - last) / 1000) : 0; last = now; c.clearRect(0, 0, w, h); c.fillStyle = color; const wind = Math.sin(now / 9000) * 9;
      for (const f of F) {
        f.y += f.v * dt; f.p += f.q * dt; f.x += wind * dt * f.s / 3; if (f.y > h + 6) { f.y = -6; f.x = rnd() * w; } if (f.x < -8) f.x = w + 6; else if (f.x > w + 8) f.x = -6;
        const x = Math.round(f.x + Math.sin(f.p) * f.d), y = Math.round(f.y); c.globalAlpha = f.a;
        if (f.star) { c.fillRect(x, y - 3, 2, 8); c.fillRect(x - 3, y, 8, 2); } else c.fillRect(x, y, f.s, f.s);
      }
      if (vis && !still && !document.hidden) requestAnimationFrame(draw); else { on = false; last = 0; }
    }
    const go = () => { if (!on) { on = true; requestAnimationFrame(draw); } };
    size(); go(); new IntersectionObserver((e) => { vis = e[0].isIntersecting; if (vis) go(); }).observe(cv);
    addEventListener("resize", () => { size(); go(); }); document.addEventListener("visibilitychange", () => { if (!document.hidden) go(); });
  }

  // ===== гирлянда: провод и лампочки, три кадра =====
  function garland() {
    const P = 3, W = 64, H = 10, c = mk(W, H * 3, ""), g = c.getContext("2d"), L = [["#ff5a52", "#7c2323"], ["#facc15", "#7a6410"], ["#5fd16b", "#24592c"], ["#4cc3ff", "#1f5674"]];
    for (let f = 0; f < 3; f++) {
      const wire = (x) => Math.round(3.4 * Math.sin((x % 32) / 32 * Math.PI)); g.fillStyle = "#2f4a3a";
      for (let x = 0; x < W; x++) g.fillRect(x, f * H + wire(x), 1, 1);
      for (let i = 0; i < 8; i++) { const x = i * 8 + 3, y = f * H + wire(x) + 1, lit = (i + f) % 3 !== 0, k = L[i % 4]; g.fillStyle = "#1d2b22"; g.fillRect(x, y, 2, 1); g.fillStyle = k[lit ? 0 : 1]; g.fillRect(x - 1, y + 1, 4, 2); g.fillRect(x, y + 3, 2, 1); if (lit) { g.fillStyle = "#fff"; g.fillRect(x, y + 1, 1, 1); } }
    }
    const d = document.createElement("div"); d.className = "w-garland"; d.setAttribute("aria-hidden", "true"); d.style.backgroundImage = `url(${c.toDataURL()})`; d.style.backgroundSize = W * P + "px " + H * 3 * P + "px"; return d;
  }

  // ===== снег на кнопках и карточках =====
  const SIZES = [[".rb.big", 3, 3, 3], [".device", 4, 6, 3], [".win,.demo,.chat", 4, 6, 1], [".user,.counter", 3, 4, 1], [".skill", 3, 5, 3], [".fab", 3, 3, 1], [".scene-wrap>.scene", 4, 6, 3]];
  function cap(el, P, top, drip) {
    const box = el.classList.contains("scene") ? el.parentElement : el, st = getComputedStyle(box), w = el.offsetWidth; if (!w) return;
    let c = el._cap; if (c && c._w === w) return; if (!c) { c = el._cap = mk(1, 1, "w-cap"); box.append(c); } c._w = w;
    const W = Math.floor(w / P), H = top + 6, g = (c.width = W, c.height = H, c.getContext("2d")); seed = 77 + w * 13 + (el.textContent.length % 97) * 31;
    let hgt = 1, dr = 0; const hs = [], ds = [];
    for (let x = 0; x < W; x++) { const e = Math.min(x, W - 1 - x), lim = Math.min(top, 1 + Math.floor(e * .8)); if (rnd() < .3) hgt += rnd() < .5 ? -1 : 1; hgt = Math.max(Math.min(2, lim), Math.min(lim, hgt || 1)); hs.push(hgt); if (rnd() < .34) dr = Math.max(0, Math.min(drip, dr + (rnd() < .5 ? -1 : 1))); ds.push(e < 1 ? 0 : dr); }
    for (let x = 0; x < W; x++) { const a = top - hs[x], b = top + ds[x]; for (let y = a; y <= b; y++) { g.fillStyle = y === a ? "#ffffff" : y === b ? "#8fb0c9" : y >= top ? "#bcd3e5" : dith(x, y, (y - a) / 7) ? "#cfe0ee" : "#e9f2f9"; g.fillRect(x, y, 1, 1); } }
    const bl = parseFloat(st.borderLeftWidth) || 0, bt = parseFloat(st.borderTopWidth) || 0, ox = box === el ? 0 : el.offsetLeft, oy = box === el ? 0 : el.offsetTop;
    c.style.cssText = `width:${W * P}px;height:${H * P}px;left:${ox - bl + (w - W * P) / 2}px;top:${oy - bt - top * P}px`;
  }
  const caps = () => { for (const [q, P, top, drip] of SIZES) document.querySelectorAll(q).forEach((e) => cap(e, P, top, drip)); };

  function top() {
    hero = document.querySelector(".hero"); const inn = hero.querySelector(".hero-in"), main = !document.getElementById("mascot");
    inn.style.paddingBottom = innerWidth > 900 ? "236px" : "186px";
    hero.prepend(sky = mk(1, 1, "w-sky")); hero.insertBefore(fall = mk(1, 1, "w-fall"), inn); hero.append(garland());
    if (main) { sealBox = document.createElement("button"); sealBox.type = "button"; sealBox.className = "w-seal"; sealBox.setAttribute("aria-label", "Тюлень в новогодней шапке"); sealBox.dataset.seal = ""; hero.append(sealBox); sealBox.addEventListener("click", (e) => { sealBox.classList.remove("hop"); void sealBox.offsetWidth; sealBox.classList.add("hop"); const r = sealBox.getBoundingClientRect(); if (window.SealsBurst) window.SealsBurst(r.left + r.width / 2, r.bottom - 8, "#ffffff"); }); }
    scene(); snow(fall, 7800);
  }
  // шапку собираем, как только она появилась: до скриптов страницы, чтобы тюлень успел ожить
  const mo = new MutationObserver(() => { if (document.querySelector(".ticker")) { mo.disconnect(); top(); } }); mo.observe(document.documentElement, { childList: true, subtree: true });

  document.addEventListener("DOMContentLoaded", () => {
    const page = mk(1, 1, "w-page"); document.body.prepend(page); snow(page, 15000, true);
    const all = () => { document.querySelectorAll("svg.seal").forEach(dress); caps(); }; all();
    let t = 0; const later = () => { clearTimeout(t); t = setTimeout(() => { scene(); all(); }, 60); };
    for (const id of ["users", "msgs"]) { const e = document.getElementById(id); if (e) new MutationObserver(() => { document.querySelectorAll("svg.seal:not([data-w])").forEach(dress); later(); }).observe(e, { childList: true }); }
    new ResizeObserver(later).observe(hero); addEventListener("resize", later); document.fonts.ready.then(later);
  });
})();
