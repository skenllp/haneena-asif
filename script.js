/* Haneena Jabin & Muhammed Asif — wedding invitation */
const CONFIG = {
  target: new Date("2027-01-02T11:00:00+05:30"), // Nikah, IST
  revealThreshold: 0.55,
  brush: 30
};

document.addEventListener("DOMContentLoaded", () => {
  initPreloader();
  initReveal();
  initGate();
  initCountdown();
  initScratch();
  initMusic();
});

/* Preloader */
function initPreloader() {
  const el = document.getElementById("preloader");
  if (!el) return;
  const hide = () => el.classList.add("is-hidden");
  window.addEventListener("load", () => setTimeout(hide, 700));
  setTimeout(hide, 3000);
}

/* Scroll reveal ([data-aos]) */
function initReveal() {
  const els = document.querySelectorAll("[data-aos]");
  els.forEach(e => {
    const d = parseInt(e.dataset.aosDelay || "0", 10) / 1000;
    e.style.setProperty("--d", d + "s");
  });
  if (!("IntersectionObserver" in window)) { els.forEach(e => e.classList.add("is-in")); return; }
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
  }, { threshold: 0.12, rootMargin: "0px 0px -5% 0px" });
  els.forEach(e => io.observe(e));
}

/* Arch gate: open invitation (also starts music) */
function initGate() {
  const cta = document.getElementById("archCta");
  const frame = document.getElementById("archFrame");
  const hero = document.getElementById("hero");
  if (!cta || !frame || !hero) return;
  let opened = false;
  const open = () => {
    if (opened) return; opened = true;
    frame.classList.add("is-open"); hero.classList.add("is-open");
    spawnRings();
    window.__startMusic && window.__startMusic();
  };
  cta.addEventListener("click", open);
  hero.addEventListener("wheel", e => { if (!opened && e.deltaY > 0) open(); }, { passive: true });
  let y0 = null;
  hero.addEventListener("touchstart", e => { y0 = e.touches[0].clientY; }, { passive: true });
  hero.addEventListener("touchmove", e => { if (!opened && y0 !== null && y0 - e.touches[0].clientY > 24) open(); }, { passive: true });
}

function spawnRings() {
  const holder = document.getElementById("ringParticles");
  if (!holder || holder.dataset.played) return;
  holder.dataset.played = "1";
  for (let i = 0; i < 16; i++) {
    const p = document.createElement("span");
    p.className = "ring-particle";
    const s = 12 + Math.random() * 20;
    p.innerHTML = `<svg viewBox="0 0 40 40" width="${s}" height="${s}"><circle cx="20" cy="20" r="15" fill="none" stroke="${Math.random() > .5 ? "#D8C79A" : "#B39A58"}" stroke-width="2.2"/></svg>`;
    p.style.left = (50 + Math.random() * 60 - 30) + "%";
    p.style.setProperty("--drift", (Math.random() * 220 - 110) + "px");
    p.style.setProperty("--rise", "-" + (240 + Math.random() * 200) + "px");
    p.style.setProperty("--rotate", (Math.random() * 360 - 180) + "deg");
    p.style.animationDelay = (Math.random() * .35).toFixed(2) + "s";
    p.style.animationDuration = (2.2 + Math.random() * 1.4).toFixed(2) + "s";
    holder.appendChild(p);
  }
  setTimeout(() => holder.innerHTML = "", 5000);
}

/* Countdown */
function initCountdown() {
  const box = document.getElementById("countdown");
  if (!box) return;
  const el = { d: cdDays, h: cdHours, m: cdMins, s: cdSecs };
  const pad = n => String(n).padStart(2, "0");
  const tick = () => {
    const diff = Math.floor((CONFIG.target - Date.now()) / 1000);
    if (diff <= 0) { box.innerHTML = '<p class="countdown__done">Alhamdulillah, the day is here</p>'; return false; }
    el.d.textContent = Math.floor(diff / 86400);
    el.h.textContent = pad(Math.floor(diff % 86400 / 3600));
    el.m.textContent = pad(Math.floor(diff % 3600 / 60));
    el.s.textContent = pad(diff % 60);
    return true;
  };
  if (tick()) { const t = setInterval(() => { if (!tick()) clearInterval(t); }, 1000); }
}

/* Heart scratch-to-reveal */
function initScratch() {
  const box = document.getElementById("scratchBox");
  const canvas = document.getElementById("scratchCanvas");
  const hint = document.getElementById("scratchHint");
  if (!box || !canvas) return;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const HEART = "M50 90 C50 90 4 58 4 30 C4 14 16 4 30 4 C39 4 46 9 50 16 C54 9 61 4 70 4 C84 4 96 14 96 30 C96 58 50 90 50 90 Z";
  let w = 0, h = 0, dpr = 1, drawing = false, done = false, last = null, moves = 0, samples = [];

  const paint = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = box.getBoundingClientRect();
    w = r.width; h = r.height;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, w, h);
    // gold surface clipped to heart
    ctx.save(); ctx.scale(w / 100, h / 92); ctx.clip(new Path2D(HEART)); ctx.scale(100 / w, 92 / h);
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#D8C79A"); g.addColorStop(.3, "#B39A58"); g.addColorStop(.55, "#D9C890");
    g.addColorStop(.8, "#B39A58"); g.addColorStop(1, "#C9B47A");
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 1600; i++) {
      ctx.fillStyle = Math.random() > .5 ? "rgba(255,255,255,.08)" : "rgba(90,70,20,.06)";
      ctx.fillRect(Math.random() * w, Math.random() * h, 1.3, 1.3);
    }
    ctx.fillStyle = "rgba(37,34,31,.6)"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = "italic 500 " + Math.round(w * .085) + "px 'Cormorant Garamond', serif";
    ctx.fillText("Scratch here", w / 2, h * .42);
    ctx.restore();
    // remember which sample points belong to the heart surface
    const sw = 36, sh = 34, data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    samples = [];
    for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) {
      const px = Math.floor((x + .5) / sw * canvas.width), py = Math.floor((y + .5) / sh * canvas.height);
      const idx = (py * canvas.width + px) * 4 + 3;
      if (data[idx] > 200) samples.push(idx);
    }
  };

  const pos = e => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const scratchTo = p => {
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineCap = ctx.lineJoin = "round"; ctx.lineWidth = CONFIG.brush * Math.min(1, w / 340);
    ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(p.x + .01, p.y + .01); ctx.stroke();
    last = p;
  };
  const progress = () => {
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let clear = 0;
    for (const i of samples) if (data[i] < 128) clear++;
    return samples.length ? clear / samples.length : 0;
  };
  const finish = () => {
    if (done) return; done = true;
    canvas.classList.add("is-done"); hint && hint.classList.add("is-done");
  };

  canvas.addEventListener("pointerdown", e => {
    if (done) return; drawing = true; canvas.setPointerCapture(e.pointerId);
    last = pos(e); scratchTo(last); e.preventDefault();
  });
  canvas.addEventListener("pointermove", e => {
    if (!drawing || done) return;
    scratchTo(pos(e));
    if (++moves % 8 === 0 && progress() > CONFIG.revealThreshold) finish();
  });
  const up = () => { if (!drawing) return; drawing = false; if (!done && progress() > CONFIG.revealThreshold) finish(); };
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);

  paint();
  let rw = window.innerWidth;
  window.addEventListener("resize", () => {
    if (done || moves > 0 || window.innerWidth === rw) return;
    rw = window.innerWidth; paint();
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!done && moves === 0) paint(); });
}

/* Music (starts when the invitation is opened; toggle always available) */
function initMusic() {
  const btn = document.getElementById("musicToggle");
  const audio = document.getElementById("bgMusic");
  if (!btn || !audio) return;
  const set = on => {
    btn.classList.toggle("is-playing", on);
    btn.setAttribute("aria-pressed", String(on));
    btn.setAttribute("aria-label", on ? "Pause background music" : "Play background music");
  };
  audio.addEventListener("error", () => { btn.hidden = true; });
  btn.hidden = false;
  audio.volume = 0.55;
  window.__startMusic = () => audio.play().then(() => set(true)).catch(() => set(false));
  btn.addEventListener("click", () => {
    if (audio.paused) audio.play().then(() => set(true)).catch(() => set(false));
    else { audio.pause(); set(false); }
  });
}
