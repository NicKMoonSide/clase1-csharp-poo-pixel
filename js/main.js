(() => {
  "use strict";

  /* ---------- Sprites pixel art ---------- */
  const SPR = {
    car: [
      "......RRRRRRRRRR......",
      ".....RRLLLRRLLLRR.....",
      ".....RRLLLRRLLLRR.....",
      "..RRRRRRRRRRRRRRRRRR..",
      ".RRRRRRRRRRRRRRRRRRRRY",
      ".DDDDDDDDDDDDDDDDDDDD.",
      "..WWWW........WWWW...",
      "..WWWW........WWWW..."
    ],
    arrow: [
      "......YY......",
      "......YYY.....",
      "......YYYY....",
      "YYYYYYYYYYY...",
      "YYYYYYYYYYYYY.",
      "YYYYYYYYYYY...",
      "......YYYY....",
      "......YYY.....",
      "......YY......"
    ],
    trophy: [
      "YYYYYYYYYYY",
      "YLYYYYYYYYY",
      "YLYYYYYYYYY",
      ".YLYYYYYYY.",
      "..YYYYYYY..",
      "...YYYYY...",
      "....YYY....",
      "....YYY....",
      "...YYYYY...",
      "..OOOOOOO.."
    ],
    coin: [
      "..OOOO..",
      ".OYYYYO.",
      "OYYLYYYO",
      "OYYLYYYO",
      "OYYLYYYO",
      "OYYYYYYO",
      ".OYYYYO.",
      "..OOOO.."
    ],
    heart: [
      ".RR.RR.",
      "RRRRRRR",
      "RRRRRRR",
      ".RRRRR.",
      "..RRR..",
      "...R..."
    ]
  };

  function shade(hex, f) {
    const n = parseInt(hex.slice(1), 16);
    const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => Math.round(v * f));
    return "#" + c.map(v => v.toString(16).padStart(2, "0")).join("");
  }

  function sprite(name, color, px) {
    const map = SPR[name];
    const w = Math.max(...map.map(r => r.length));
    const pal = {
      R: color || "#ff3b1f", D: shade(color || "#ff3b1f", .6), L: name === "car" ? "#9fe3ff" : "#fff3a0",
      Y: "#ffc400", W: "#c9c9d6", O: "#d98e04"
    };
    if (name === "arrow" || name === "trophy" || name === "coin") pal.Y = name === "arrow" ? color : "#ffd800";
    if (name === "heart") pal.R = "#ff2d55";
    let rects = "";
    map.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        if (ch !== "." && pal[ch]) rects += `<rect x="${x}" y="${y}" width="1" height="1" fill="${pal[ch]}"/>`;
      }
    });
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w * px}" height="${map.length * px}" viewBox="0 0 ${w} ${map.length}">${rects}</svg>`;
  }

  document.querySelectorAll(".spr[data-s]").forEach(el => {
    el.innerHTML = sprite(el.dataset.s, el.dataset.c, +el.dataset.px || 6);
  });

  /* ---------- Resaltado C# ---------- */
  const TOKEN = /(\/\/.*)|("(?:[^"\\]|\\.)*")|\b(\d+)\b|\b(class|public|void|int|string|new)\b|\b(Vehiculo|Console)\b|\b([A-Za-z_]\w*)(?=\()/g;
  const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  function highlight(line) {
    let out = "", last = 0, m;
    TOKEN.lastIndex = 0;
    while ((m = TOKEN.exec(line))) {
      out += esc(line.slice(last, m.index));
      const cls = m[1] ? "cm" : m[2] ? "s" : m[3] ? "n" : m[4] ? "k" : m[5] ? "t" : "m";
      out += `<span class="${cls}">${esc(m[0])}</span>`;
      last = TOKEN.lastIndex;
    }
    return out + esc(line.slice(last));
  }

  document.querySelectorAll("pre.code").forEach(pre => {
    pre.innerHTML = pre.textContent.split("\n")
      .map((l, i) => `<span class="l" style="--i:${i}">${highlight(l) || " "}</span>`).join("");
  });

  /* ---------- Slides ---------- */
  const slides = [...document.querySelectorAll(".slide")];
  const total = slides.length;
  const pad = n => String(n).padStart(2, "0");
  const countEl = document.getElementById("count");
  let cur = -1, timers = [];

  // HUD por slide
  slides.forEach((s, i) => {
    const lvl = s.dataset.level;
    const hud = s.dataset.hud;
    let html = "";
    if (hud === "1up") html += `<span class="hud-l">1UP</span>`;
    else if (lvl) html += `<span class="hud-l">NIVEL ${lvl}/6</span>`;
    if (lvl && !hud) {
      html += `<div class="hud-r">${[1, 2, 3, 4, 5, 6].map(n => `<span class="seg ${n < lvl ? "on" : n == lvl ? "cur" : ""}"></span>`).join("")}</div>`;
    } else if (hud === "hearts") {
      html = `<span class="hud-l">NIVEL 6/6</span><div class="hud-r">${[0, 1, 2].map(() => `<i class="spr">${sprite("heart", null, 5)}</i>`).join("")}</div>`;
    }
    html += `<span class="pg">${pad(i + 1)}/${pad(total)}</span>`;
    s.insertAdjacentHTML("afterbegin", html);
  });

  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Guarda texto final de los elementos con mecanografía
  document.querySelectorAll("[data-type]").forEach(el => { el.dataset.full = el.textContent; });
  document.querySelectorAll("[data-seq]").forEach(el => { el.dataset.final = el.textContent; });

  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }

  function runTyping(slide) {
    slide.querySelectorAll("[data-type]").forEach(el => {
      const full = el.dataset.full;
      const tl = el.closest(".tl");
      const isTitle = el.classList.contains("title");
      if (reduced) { el.textContent = full; tl && tl.classList.add("show"); return; }
      el.textContent = "";
      tl && tl.classList.remove("show");
      const speed = +el.dataset.speed || (isTitle ? 38 : 55);
      const delay = isTitle ? 450 : +el.dataset.delay || 0;
      later(() => {
        tl && tl.classList.add("show");
        el.classList.add("typing");
        let i = 0;
        const iv = setInterval(() => {
          el.textContent = full.slice(0, ++i);
          if (i >= full.length) { clearInterval(iv); el.classList.remove("typing"); }
        }, speed);
        timers.push(iv);
      }, delay);
    });
  }

  function runSeq(slide) {
    slide.querySelectorAll("[data-seq]").forEach(el => {
      if (reduced) { el.textContent = el.dataset.final; return; }
      el.dataset.seq.split(",").forEach(step => {
        const [val, ms] = step.split("@");
        later(() => {
          el.textContent = val;
          el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash");
        }, +ms);
      });
    });
  }

  function go(n) {
    n = Math.max(0, Math.min(total - 1, n));
    if (n === cur) return;
    timers.forEach(t => { clearTimeout(t); clearInterval(t); });
    timers = [];
    if (cur >= 0) {
      slides[cur].classList.remove("active");
      slides[cur].querySelectorAll(".typing").forEach(e => e.classList.remove("typing"));
    }
    cur = n;
    const s = slides[cur];
    s.classList.add("active");
    runTyping(s);
    runSeq(s);
    countEl.textContent = `${pad(cur + 1)}/${pad(total)}`;
    history.replaceState(null, "", "#" + (cur + 1));
  }

  const next = () => go(cur + 1);
  const prev = () => go(cur - 1);

  document.getElementById("next").onclick = e => { e.stopPropagation(); next(); };
  document.getElementById("prev").onclick = e => { e.stopPropagation(); prev(); };
  document.getElementById("fs").onclick = e => { e.stopPropagation(); toggleFs(); };

  function toggleFs() {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.();
  }

  document.addEventListener("keydown", e => {
    switch (e.key) {
      case "ArrowRight": case "PageDown": case " ": case "Enter": case "ArrowDown": e.preventDefault(); next(); break;
      case "ArrowLeft": case "PageUp": case "ArrowUp": case "Backspace": e.preventDefault(); prev(); break;
      case "Home": go(0); break;
      case "End": go(total - 1); break;
      case "f": case "F": toggleFs(); break;
    }
  });

  // Clic: mitad derecha avanza, izquierda retrocede (sin interferir con el enlace)
  document.addEventListener("click", e => {
    if (e.target.closest("a,button")) return;
    e.clientX > innerWidth * 0.3 ? next() : prev();
  });

  // Gestos táctiles
  let tx = null;
  document.addEventListener("touchstart", e => { tx = e.touches[0].clientX; }, { passive: true });
  document.addEventListener("touchend", e => {
    if (tx === null) return;
    const dx = e.changedTouches[0].clientX - tx;
    if (Math.abs(dx) > 50) dx < 0 ? next() : prev();
    tx = null;
  });

  /* ---------- Escalado 16:9 ---------- */
  const stage = document.getElementById("stage");
  function fit() {
    const k = Math.min(innerWidth / 1440, innerHeight / 810);
    stage.style.transform = `translate(-50%,-50%) scale(${k})`;
  }
  addEventListener("resize", fit);
  fit();

  /* ---------- Fondo de estrellas pixel ---------- */
  const cv = document.getElementById("stars");
  const ctx = cv.getContext("2d");
  const COLORS = ["#ffffff", "#00e5ff", "#ff2d95", "#ffd800", "#39ff14", "#6d28d9", "#9a9ab8"];
  let stars = [];
  function resizeStars() {
    cv.width = innerWidth; cv.height = innerHeight;
    const count = Math.round(innerWidth * innerHeight / 9000);
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * cv.width, y: Math.random() * cv.height,
      s: Math.random() < .2 ? 6 : Math.random() < .5 ? 4 : 3,
      v: .1 + Math.random() * .5, c: COLORS[(Math.random() * COLORS.length) | 0],
      t: Math.random() * 6.28, f: .01 + Math.random() * .04
    }));
  }
  function drawStars() {
    ctx.clearRect(0, 0, cv.width, cv.height);
    for (const st of stars) {
      st.t += st.f;
      st.y += st.v;
      if (st.y > cv.height) { st.y = -6; st.x = Math.random() * cv.width; }
      ctx.globalAlpha = .35 + .65 * Math.abs(Math.sin(st.t));
      ctx.fillStyle = st.c;
      ctx.fillRect(Math.round(st.x), Math.round(st.y), st.s, st.s);
    }
    ctx.globalAlpha = 1;
    if (!reduced) requestAnimationFrame(drawStars);
  }
  addEventListener("resize", resizeStars);
  resizeStars();
  drawStars();

  /* ---------- Inicio ---------- */
  const start = parseInt(location.hash.slice(1), 10);
  go(Number.isFinite(start) ? start - 1 : 0);
})();
