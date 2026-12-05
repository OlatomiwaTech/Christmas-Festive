(() => {
  // --- Christmas Countdown ---
  const daysEl = document.getElementById("cd-days");
  const hoursEl = document.getElementById("cd-hours");
  const minsEl = document.getElementById("cd-mins");
  const secsEl = document.getElementById("cd-secs");

  function getNextChristmas() {
    const now = new Date();
    let target = new Date(now.getFullYear(), 11, 25, 0, 0, 0);
    if (now > target) {
      target = new Date(now.getFullYear() + 1, 11, 25, 0, 0, 0);
    }
    return target;
  }

  function updateCountdown() {
    const now = new Date();
    const isChristmasDay = now.getMonth() === 11 && now.getDate() === 25;

    if (isChristmasDay) {
      daysEl.textContent = "00";
      hoursEl.textContent = "00";
      minsEl.textContent = "00";
      secsEl.textContent = "00";
      return;
    }

    const diff = Math.max(0, getNextChristmas().getTime() - now.getTime());
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);

    daysEl.textContent = String(days).padStart(2, "0");
    hoursEl.textContent = String(hours).padStart(2, "0");
    minsEl.textContent = String(mins).padStart(2, "0");
    secsEl.textContent = String(secs).padStart(2, "0");
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  // --- Snowfall & Festive Cheer ---
  const canvas = document.getElementById("snow-canvas");
  const ctx = canvas.getContext("2d");
  const snowToggle = document.getElementById("snow-toggle");
  const snowLabel = document.getElementById("snow-toggle-label");
  const celebrateBtn = document.getElementById("celebrate-btn");
  const cheerMessage = document.getElementById("cheer-message");

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let snowEnabled = !prefersReducedMotion;
  let snowflakes = [];
  let sparkles = [];

  const cheers = [
    "Happy Christmas! Wishing you warmth, laughter, and a sparkling Prime December.",
    "I'm back and raising a mug of hot cocoa to a joyful holiday season!",
    "May your days be merry, bright, and filled with cozy December magic."
  ];
  let cheerIndex = 0;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function createSnowflakes() {
    const count = Math.min(85, Math.floor(window.innerWidth / 16));
    snowflakes = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 2.4 + 0.9,
      speedY: Math.random() * 0.8 + 0.35,
      drift: Math.random() * 0.5 - 0.25,
      alpha: Math.random() * 0.55 + 0.25
    }));
  }

  function spawnSparkles() {
    const colors = ["#e4be73", "#f5dfb0", "#b83a3a", "#ffffff"];
    for (let i = 0; i < 42; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 5 + 2;
      sparkles.push({
        x: canvas.width * 0.35 + (Math.random() - 0.5) * 160,
        y: canvas.height * 0.48 + (Math.random() - 0.5) * 80,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2,
        size: Math.random() * 3.5 + 2,
        color: colors[i % colors.length],
        life: 1
      });
    }
  }

  function syncSnowUI() {
    snowToggle.setAttribute("aria-pressed", String(snowEnabled));
    snowLabel.textContent = snowEnabled ? "Snow: On" : "Snow: Off";
  }

  snowToggle.addEventListener("click", () => {
    snowEnabled = !snowEnabled;
    syncSnowUI();
    if (!snowEnabled && sparkles.length === 0) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  });

  celebrateBtn.addEventListener("click", () => {
    cheerMessage.textContent = cheers[cheerIndex % cheers.length];
    cheerIndex += 1;
    if (!prefersReducedMotion) {
      spawnSparkles();
    }
  });

  function tick() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (snowEnabled) {
      for (const flake of snowflakes) {
        flake.y += flake.speedY;
        flake.x += flake.drift + Math.sin(flake.y * 0.012) * 0.25;

        if (flake.y > canvas.height + 6) {
          flake.y = -6;
          flake.x = Math.random() * canvas.width;
        }
        if (flake.x > canvas.width + 6) flake.x = -6;
        if (flake.x < -6) flake.x = canvas.width + 6;

        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(248, 245, 239, ${flake.alpha})`;
        ctx.fill();
      }
    }

    if (sparkles.length > 0) {
      sparkles = sparkles.filter((p) => p.life > 0.02);
      for (const p of sparkles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.11;
        p.life *= 0.96;

        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    requestAnimationFrame(tick);
  }

  resizeCanvas();
  createSnowflakes();
  syncSnowUI();
  window.addEventListener("resize", () => {
    resizeCanvas();
    createSnowflakes();
  });
  requestAnimationFrame(tick);

  // --- Lightbox ---
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxTitle = document.getElementById("lightbox-title");
  const lightboxDesc = document.getElementById("lightbox-desc");
  const lightboxClose = document.getElementById("lightbox-close");

  function openLightbox(src, title, desc, alt) {
    lightboxImg.src = src;
    lightboxImg.alt = alt;
    lightboxTitle.textContent = title;
    lightboxDesc.textContent = desc;
    lightbox.hidden = false;
    lightboxClose.focus();
  }

  function closeLightbox() {
    lightbox.hidden = true;
    lightboxImg.src = "";
  }

  document.querySelectorAll("[data-lightbox-src]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const img = btn.querySelector("img");
      openLightbox(
        btn.dataset.lightboxSrc,
        btn.dataset.lightboxTitle,
        btn.dataset.lightboxDesc,
        img ? img.alt : btn.dataset.lightboxTitle
      );
    });
  });

  lightboxClose.addEventListener("click", closeLightbox);
  lightbox.querySelector("[data-close-lightbox]").addEventListener("click", closeLightbox);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !lightbox.hidden) {
      closeLightbox();
    }
  });
})();
