const canvas = document.querySelector("#smoke-canvas");
const ctx = canvas.getContext("2d");
const quoteForm = document.querySelector(".quote-form");
const successMessage = document.querySelector("#briefing-enviado");
const particles = [];
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let width = 0;
let height = 0;
let pointer = { x: 0, y: 0, active: false };
let lastSmokeTime = 0;

function resizeCanvas() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.floor(width * ratio);
  canvas.height = Math.floor(height * ratio);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}

function isBlackSurface(x, y) {
  const element = document.elementFromPoint(x, y);
  if (!element) return true;

  const section = element.closest(".product-card, .main-nav, .button");
  return !section;
}

function addSmoke(x, y) {
  if (!isBlackSurface(x, y)) return;

  for (let index = 0; index < 4; index += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 0.45 + Math.random() * 1.45;

    particles.push({
      x: x + (Math.random() - 0.5) * 12,
      y: y + (Math.random() - 0.5) * 12,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 0.35,
      radius: 5 + Math.random() * 16,
      life: 0,
      maxLife: 44 + Math.random() * 42,
      hue: 265 + Math.random() * 24,
    });
  }
}

function drawSmoke() {
  ctx.clearRect(0, 0, width, height);

  for (let index = particles.length - 1; index >= 0; index -= 1) {
    const particle = particles[index];
    particle.life += 1;
    particle.x += particle.vx;
    particle.y += particle.vy;
    particle.vx *= 0.985;
    particle.vy *= 0.985;

    const progress = particle.life / particle.maxLife;
    const alpha = Math.max(0, (1 - progress) * 0.34);
    const radius = particle.radius * (1 + progress * 2.7);

    const gradient = ctx.createRadialGradient(
      particle.x,
      particle.y,
      0,
      particle.x,
      particle.y,
      radius
    );
    gradient.addColorStop(0, `hsla(${particle.hue}, 95%, 72%, ${alpha})`);
    gradient.addColorStop(0.42, `hsla(${particle.hue}, 92%, 56%, ${alpha * 0.54})`);
    gradient.addColorStop(1, "hsla(270, 90%, 36%, 0)");

    ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, radius, 0, Math.PI * 2);
    ctx.fill();

    if (particle.life >= particle.maxLife) {
      particles.splice(index, 1);
    }
  }

  requestAnimationFrame(drawSmoke);
}

function handlePointerMove(event) {
  const now = Date.now();
  if (now - lastSmokeTime < 12) return;

  lastSmokeTime = now;
  pointer = { x: event.clientX, y: event.clientY, active: true };
  addSmoke(pointer.x, pointer.y);
}

if (!prefersReducedMotion) {
  resizeCanvas();
  drawSmoke();
  window.addEventListener("resize", resizeCanvas);
  window.addEventListener("pointermove", handlePointerMove);
  window.addEventListener("mousemove", handlePointerMove);
  window.addEventListener("pointerleave", () => {
    pointer.active = false;
  });
}

if (quoteForm) {
  quoteForm.addEventListener("submit", (event) => {
    if (quoteForm.action.includes("trocar-em-breve")) {
      event.preventDefault();
      alert("Troque o e-mail temporário pelo e-mail real da YMIR antes de publicar o formulário.");
    }
  });
}

if (successMessage) {
  const params = new URLSearchParams(window.location.search);
  if (params.get("enviado") === "1") {
    successMessage.hidden = false;
  }
}
