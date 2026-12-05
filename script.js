(() => {
  const STORAGE_KEYS = {
    theme: "primeDec_theme",
    bucket: "primeDec_bucketList",
    adventOpened: "primeDec_adventOpened",
    wishes: "primeDec_wishes",
    treeOrnaments: "primeDec_treeOrnaments",
    dareDone: "primeDec_dareDone",
    gameBest: "primeDec_gameBest"
  };

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors in private browsing
    }
  }

  // --- Theme Switcher ---
  const THEMES = [
    { id: "evergreen", label: "Evergreen" },
    { id: "midnight", label: "Midnight" },
    { id: "hearth", label: "Hearth" }
  ];
  const themeToggle = document.getElementById("theme-toggle");
  const themeLabel = document.getElementById("theme-toggle-label");
  let currentThemeIndex = Math.max(
    0,
    THEMES.findIndex((t) => t.id === (loadJSON(STORAGE_KEYS.theme, "evergreen") || "evergreen"))
  );

  function applyTheme(index) {
    const theme = THEMES[index % THEMES.length];
    document.documentElement.setAttribute("data-theme", theme.id);
    themeLabel.textContent = theme.label;
    saveJSON(STORAGE_KEYS.theme, theme.id);
  }

  applyTheme(currentThemeIndex);
  themeToggle.addEventListener("click", () => {
    currentThemeIndex = (currentThemeIndex + 1) % THEMES.length;
    applyTheme(currentThemeIndex);
  });

  // --- Shared Web Audio & Holiday Chimes ---
  const chimeToggle = document.getElementById("chime-toggle");
  const chimeLabel = document.getElementById("chime-toggle-label");
  let chimesEnabled = false;
  let audioCtx = null;

  function ensureAudioContext() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    return audioCtx;
  }

  function playHolidayChime(notes = [523.25, 659.25, 783.99, 1046.5]) {
    if (!chimesEnabled) return;
    const ctxAudio = ensureAudioContext();
    if (!ctxAudio) return;

    const now = ctxAudio.currentTime;
    notes.forEach((freq, idx) => {
      const osc = ctxAudio.createOscillator();
      const gain = ctxAudio.createGain();
      const start = now + idx * 0.11;

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.08, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.75);

      osc.connect(gain);
      gain.connect(ctxAudio.destination);
      osc.start(start);
      osc.stop(start + 0.8);
    });
  }

  chimeToggle.addEventListener("click", () => {
    chimesEnabled = !chimesEnabled;
    chimeToggle.setAttribute("aria-pressed", String(chimesEnabled));
    chimeLabel.textContent = chimesEnabled ? "Chimes: On" : "Chimes: Off";
    if (chimesEnabled) {
      playHolidayChime([523.25, 659.25, 783.99]);
    }
  });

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
    playHolidayChime([523.25, 659.25, 783.99, 1046.5]);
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

  // --- Share & Personalized Greeting Card Studio ---
  const shareBtn = document.getElementById("share-btn");
  const openCardStudioBtn = document.getElementById("open-card-studio-btn");
  const cardStudioModal = document.getElementById("card-studio-modal");
  const cardStudioClose = document.getElementById("card-studio-close");
  const cardRecipientInput = document.getElementById("card-recipient-input");
  const cardMessageInput = document.getElementById("card-message-input");
  const cardBgSelect = document.getElementById("card-bg-select");
  const downloadCustomCardBtn = document.getElementById("download-custom-card-btn");
  const cardPreviewCanvas = document.getElementById("card-preview-canvas");
  const cardStudioStatus = document.getElementById("card-studio-status");
  const cardImageCache = new Map();

  shareBtn.addEventListener("click", async () => {
    const shareData = {
      title: "I'm Back — Welcome to My Prime December",
      text: "Happy Christmas 2026! Come check out my Prime December page.",
      url: window.location.href
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
        cheerMessage.textContent = "Shared your Prime December greeting!";
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(window.location.href);
        cheerMessage.textContent = "Greeting link copied to clipboard!";
      } else {
        cheerMessage.textContent = "Copy the page URL from your browser bar to share.";
      }
    } catch {
      cheerMessage.textContent = "Ready whenever you want to share!";
    }
  });

  function loadBackdropImage(src) {
    if (cardImageCache.has(src)) {
      return Promise.resolve(cardImageCache.get(src));
    }
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        cardImageCache.set(src, img);
        resolve(img);
      };
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  async function renderGreetingCard() {
    const c = cardPreviewCanvas.getContext("2d");
    const width = cardPreviewCanvas.width;
    const height = cardPreviewCanvas.height;
    const img = await loadBackdropImage(cardBgSelect.value);

    c.fillStyle = "#0b1612";
    c.fillRect(0, 0, width, height);

    if (img && img.naturalWidth > 0) {
      const scale = Math.max(width / img.naturalWidth, height / img.naturalHeight);
      const w = img.naturalWidth * scale;
      const h = img.naturalHeight * scale;
      c.drawImage(img, (width - w) / 2, (height - h) / 2, w, h);
    }

    const grad = c.createLinearGradient(0, 0, width, 0);
    grad.addColorStop(0, "rgba(11, 22, 18, 0.96)");
    grad.addColorStop(0.58, "rgba(11, 22, 18, 0.78)");
    grad.addColorStop(1, "rgba(11, 22, 18, 0.28)");
    c.fillStyle = grad;
    c.fillRect(0, 0, width, height);

    c.strokeStyle = "#e4be73";
    c.lineWidth = 3;
    c.strokeRect(24, 24, width - 48, height - 48);

    const recipient = cardRecipientInput.value.trim();
    const note = cardMessageInput.value.trim() || "Happy Christmas! Wishing you warmth, peace, and joy.";

    c.fillStyle = "#e4be73";
    c.font = "600 22px 'Plus Jakarta Sans', sans-serif";
    c.fillText(
      recipient ? `${recipient.toUpperCase()}  ·  SEASON'S GREETINGS 2026` : "I'M BACK  ·  SEASON'S GREETINGS 2026",
      72,
      140
    );

    c.fillStyle = "#f7f3eb";
    c.font = "700 70px 'Cormorant Garamond', Georgia, serif";
    c.fillText("Welcome to My", 72, 238);
    c.fillStyle = "#e4be73";
    c.font = "italic 700 76px 'Cormorant Garamond', Georgia, serif";
    c.fillText("Prime December", 72, 322);

    c.fillStyle = "#f5dfb0";
    c.font = "600 28px 'Plus Jakarta Sans', sans-serif";
    c.fillText(note.slice(0, 56), 72, 412);
    if (note.length > 56) {
      c.fillText(note.slice(56), 72, 452);
    }

    c.fillStyle = "#c2cbc5";
    c.font = "500 20px 'Plus Jakarta Sans', sans-serif";
    c.fillText("Prime December · Chapter 12 · Happy Christmas", 72, 582);
  }

  function openCardStudio() {
    cardStudioModal.hidden = false;
    cardStudioStatus.textContent = "";
    renderGreetingCard();
    cardRecipientInput.focus();
  }

  function closeCardStudio() {
    cardStudioModal.hidden = true;
  }

  openCardStudioBtn.addEventListener("click", openCardStudio);
  cardStudioClose.addEventListener("click", closeCardStudio);
  cardStudioModal.querySelector("[data-close-card-studio]").addEventListener("click", closeCardStudio);
  cardRecipientInput.addEventListener("input", renderGreetingCard);
  cardMessageInput.addEventListener("input", renderGreetingCard);
  cardBgSelect.addEventListener("change", renderGreetingCard);

  downloadCustomCardBtn.addEventListener("click", async () => {
    await renderGreetingCard();
    try {
      const link = document.createElement("a");
      link.download = "prime-december-christmas-card.png";
      link.href = cardPreviewCanvas.toDataURL("image/png");
      link.click();
      cardStudioStatus.textContent = "Downloaded prime-december-christmas-card.png!";
    } catch {
      cardStudioStatus.textContent = "Serve this folder over HTTP (e.g. npx serve .) to export the PNG.";
    }
  });

  // --- Prime December Bucket List ---
  const DEFAULT_BUCKET = [
    { id: "b1", text: "Decorate the Christmas tree with warm lights", done: true, custom: false },
    { id: "b2", text: "Sip hot cocoa during a snowy evening", done: true, custom: false },
    { id: "b3", text: "Walk through a glowing winter market", done: false, custom: false },
    { id: "b4", text: "Finish year-end Prime December goals", done: false, custom: false },
    { id: "b5", text: "Wrap gifts with evergreen ribbons", done: false, custom: false },
    { id: "b6", text: "Share a candlelit Christmas dinner", done: false, custom: false }
  ];

  let bucketItems = loadJSON(STORAGE_KEYS.bucket, DEFAULT_BUCKET);
  const bucketListEl = document.getElementById("bucket-list");
  const bucketCountEl = document.getElementById("bucket-count");
  const bucketBarFill = document.getElementById("bucket-bar-fill");
  const bucketForm = document.getElementById("bucket-form");
  const bucketInput = document.getElementById("bucket-input");

  function renderBucketList() {
    bucketListEl.innerHTML = "";
    const doneCount = bucketItems.filter((item) => item.done).length;
    const total = bucketItems.length;
    const pct = total === 0 ? 0 : Math.round((doneCount / total) * 100);

    bucketCountEl.textContent = `${doneCount} / ${total} Done`;
    bucketBarFill.style.width = `${pct}%`;

    bucketItems.forEach((item) => {
      const li = document.createElement("li");
      li.className = `bucket-item${item.done ? " is-done" : ""}`;

      const label = document.createElement("label");
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = item.done;
      checkbox.addEventListener("change", () => {
        item.done = checkbox.checked;
        saveJSON(STORAGE_KEYS.bucket, bucketItems);
        renderBucketList();
      });

      const span = document.createElement("span");
      span.textContent = item.text;

      label.append(checkbox, span);
      li.appendChild(label);

      if (item.custom) {
        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.className = "bucket-remove";
        removeBtn.setAttribute("aria-label", `Remove ${item.text}`);
        removeBtn.textContent = "×";
        removeBtn.addEventListener("click", () => {
          bucketItems = bucketItems.filter((b) => b.id !== item.id);
          saveJSON(STORAGE_KEYS.bucket, bucketItems);
          renderBucketList();
        });
        li.appendChild(removeBtn);
      }

      bucketListEl.appendChild(li);
    });
  }

  bucketForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = bucketInput.value.trim();
    if (!text) return;
    bucketItems.push({
      id: `custom-${Date.now()}`,
      text,
      done: false,
      custom: true
    });
    saveJSON(STORAGE_KEYS.bucket, bucketItems);
    bucketInput.value = "";
    renderBucketList();
  });

  renderBucketList();

  // --- 25-Day Advent Calendar ---
  const ADVENT_NOTES = [
    "Day 1: Welcome back! Set your intention for a calm, joyful, and focused Prime December.",
    "Day 2: Put on your favorite winter playlist and clear one lingering task off your list.",
    "Day 3: Make something warm to drink and enjoy five quiet minutes away from screens.",
    "Day 4: Reach out to someone you haven't talked to in a while with an early holiday hello.",
    "Day 5: Celebrate how far you've come in 2026—you're back and hitting your stride!",
    "Day 6: Tidy your favorite corner at home and add a touch of warm fairy light.",
    "Day 7: Take an evening walk to spot the best Christmas lights in your neighborhood.",
    "Day 8: Write down three wins from this year you are genuinely proud of.",
    "Day 9: Treat yourself to a cozy seasonal pastry or spiced cider.",
    "Day 10: Pick out a thoughtful small gift or handwritten card for a friend.",
    "Day 11: Watch a classic holiday movie under a warm blanket.",
    "Day 12: Halfway to Christmas Eve—pause, breathe, and savor the winter atmosphere.",
    "Day 13: Share an encouraging note with a teammate or family member.",
    "Day 14: Try a new festive recipe or bake something fragrant with cinnamon.",
    "Day 15: Review your Prime December goals and double down on what matters most.",
    "Day 16: Wrap presents early so the final week feels effortless and unhurried.",
    "Day 17: Light a candle at dusk and read a favorite chapter or poem.",
    "Day 18: Donate or pass forward something useful to brighten someone else's winter.",
    "Day 19: Capture a photo of your favorite December moment so far.",
    "Day 20: Disconnect an hour earlier tonight and enjoy deep winter rest.",
    "Day 21: Winter Solstice—longest night, brightest lights, and fresh warmth indoors.",
    "Day 22: Double-check your holiday plans and prep for joyful company.",
    "Day 23: Queue up festive music and soak in the anticipation of Christmas.",
    "Day 24: Christmas Eve—peaceful lights, quiet gratitude, and warm anticipation.",
    "Day 25: Happy Christmas! May today overflow with love, laughter, and prime joy."
  ];

  const adventGrid = document.getElementById("advent-grid");
  const adventPanelTag = document.getElementById("advent-panel-tag");
  const adventPanelTitle = document.getElementById("advent-panel-title");
  const adventPanelBody = document.getElementById("advent-panel-body");
  const adventPanelStatus = document.getElementById("advent-panel-status");

  const today = new Date();
  const maxUnlockedDay = today.getMonth() === 11 ? Math.min(25, today.getDate()) : 25;
  let openedDays = loadJSON(STORAGE_KEYS.adventOpened, [1]);
  let activeDay = Math.min(maxUnlockedDay, openedDays[openedDays.length - 1] || 1);

  function showAdventDay(day) {
    activeDay = day;
    if (!openedDays.includes(day)) {
      openedDays.push(day);
      saveJSON(STORAGE_KEYS.adventOpened, openedDays);
    }
    adventPanelTag.textContent = `December ${day} · Unlocked`;
    adventPanelTitle.textContent = `Door #${day}`;
    adventPanelBody.textContent = ADVENT_NOTES[day - 1];
    adventPanelStatus.textContent = `${openedDays.length} of ${maxUnlockedDay} available doors opened.`;
    renderAdventGrid();
  }

  function renderAdventGrid() {
    adventGrid.innerHTML = "";
    for (let day = 1; day <= 25; day++) {
      const unlocked = day <= maxUnlockedDay;
      const opened = openedDays.includes(day);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.setAttribute("role", "listitem");
      btn.className = [
        "advent-door",
        unlocked ? "is-unlocked" : "is-locked",
        opened ? "is-opened" : "",
        activeDay === day ? "is-active" : ""
      ]
        .filter(Boolean)
        .join(" ");

      const numSpan = document.createElement("span");
      numSpan.className = "door-num";
      numSpan.textContent = String(day);

      const stateSpan = document.createElement("span");
      stateSpan.className = "door-state";
      stateSpan.textContent = unlocked ? (opened ? "Opened" : "Open") : "Locked";

      btn.append(numSpan, stateSpan);

      btn.addEventListener("click", () => {
        if (!unlocked) {
          adventPanelTag.textContent = "Locked Door";
          adventPanelTitle.textContent = `December ${day}`;
          adventPanelBody.textContent = `Patience! Door #${day} unlocks on December ${day}.`;
          adventPanelStatus.textContent = `Doors 1–${maxUnlockedDay} are ready to open today.`;
          return;
        }
        playHolidayChime([659.25, 783.99, 987.77]);
        showAdventDay(day);
      });

      adventGrid.appendChild(btn);
    }
  }

  showAdventDay(activeDay);

  // --- Christmas Wish Board ---
  const DEFAULT_WISHES = [
    {
      id: "w1",
      name: "Host",
      text: "I'm back and wishing everyone visiting this page a peaceful, joyful Prime December and Happy Christmas!",
      date: "Dec 5",
      custom: false
    },
    {
      id: "w2",
      name: "Winter Spirit",
      text: "Warm mugs, glowing trees, crisp snow, and great momentum all the way into the new year.",
      date: "Dec 5",
      custom: false
    }
  ];

  let wishes = loadJSON(STORAGE_KEYS.wishes, DEFAULT_WISHES);
  const wishForm = document.getElementById("wish-form");
  const wishNameInput = document.getElementById("wish-name");
  const wishTextInput = document.getElementById("wish-text");
  const wishBoard = document.getElementById("wish-board");

  function renderWishes() {
    wishBoard.innerHTML = "";
    wishes.forEach((wish) => {
      const card = document.createElement("article");
      card.className = "wish-note";

      const p = document.createElement("p");
      p.textContent = `"${wish.text}"`;

      const meta = document.createElement("div");
      meta.className = "wish-meta";

      const author = document.createElement("span");
      author.textContent = `— ${wish.name} · ${wish.date}`;
      meta.appendChild(author);

      if (wish.custom) {
        const del = document.createElement("button");
        del.type = "button";
        del.className = "bucket-remove";
        del.setAttribute("aria-label", `Remove wish from ${wish.name}`);
        del.textContent = "×";
        del.addEventListener("click", () => {
          wishes = wishes.filter((w) => w.id !== wish.id);
          saveJSON(STORAGE_KEYS.wishes, wishes);
          renderWishes();
        });
        meta.appendChild(del);
      }

      card.append(p, meta);
      wishBoard.appendChild(card);
    });
  }

  wishForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = wishNameInput.value.trim();
    const text = wishTextInput.value.trim();
    if (!name || !text) return;

    const now = new Date();
    const dateLabel = now.toLocaleDateString("en-US", { month: "short", day: "numeric" });

    wishes.unshift({
      id: `wish-${Date.now()}`,
      name,
      text,
      date: dateLabel,
      custom: true
    });
    saveJSON(STORAGE_KEYS.wishes, wishes);
    wishNameInput.value = "";
    wishTextInput.value = "";
    playHolidayChime([587.33, 739.99, 880]);
    renderWishes();
  });

  renderWishes();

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

  // --- Royalty-Free Public Domain Holiday Music Player ---
  const musicToggle = document.getElementById("music-toggle");
  const musicToggleLabel = document.getElementById("music-toggle-label");
  const musicPlayBtn = document.getElementById("music-play-btn");
  const musicTrackTitle = document.getElementById("music-track-title");
  const musicPrevBtn = document.getElementById("music-prev-btn");
  const musicNextBtn = document.getElementById("music-next-btn");
  const musicVolumeInput = document.getElementById("music-volume");

  const CHORD_C = [48, 52, 55];
  const CHORD_F = [45, 48, 53];
  const CHORD_G7 = [47, 53, 55];
  const CHORD_G = [43, 47, 50];
  const CHORD_AM = [45, 48, 52];
  const CHORD_D7 = [50, 54, 57];

  const HOLIDAY_TRACKS = [
    {
      title: "Silent Night",
      bpm: 84,
      notes: [
        [79, 1.5, CHORD_C], [81, 0.5], [79, 1], [76, 3, CHORD_C],
        [79, 1.5, CHORD_C], [81, 0.5], [79, 1], [76, 3, CHORD_C],
        [86, 2, CHORD_G7], [86, 1], [83, 3, CHORD_G7],
        [84, 2, CHORD_C], [84, 1], [79, 3, CHORD_C],
        [81, 2, CHORD_F], [81, 1], [84, 1.5, CHORD_F], [83, 0.5], [81, 1],
        [79, 1.5, CHORD_C], [81, 0.5], [79, 1], [76, 3, CHORD_C],
        [81, 2, CHORD_F], [81, 1], [84, 1.5, CHORD_F], [83, 0.5], [81, 1],
        [79, 1.5, CHORD_C], [81, 0.5], [79, 1], [76, 3, CHORD_C],
        [86, 2, CHORD_G7], [86, 1], [89, 1.5, CHORD_G7], [86, 0.5], [83, 1],
        [84, 3, CHORD_C], [88, 3, CHORD_C],
        [84, 1.5, CHORD_G7], [79, 0.5], [76, 1], [79, 1.5, CHORD_G7], [77, 0.5], [74, 1],
        [72, 4, CHORD_C]
      ]
    },
    {
      title: "We Wish You a Merry Christmas",
      bpm: 122,
      notes: [
        [67, 1, CHORD_G],
        [72, 1, CHORD_C], [72, 0.5], [74, 0.5], [72, 0.5], [71, 0.5],
        [69, 1, CHORD_AM], [69, 1], [69, 1],
        [74, 1, CHORD_D7], [74, 0.5], [76, 0.5], [74, 0.5], [72, 0.5],
        [71, 1, CHORD_G], [67, 1], [67, 1],
        [76, 1, CHORD_C], [76, 0.5], [77, 0.5], [76, 0.5], [74, 0.5],
        [72, 1, CHORD_F], [69, 1], [67, 0.5], [67, 0.5],
        [69, 1, CHORD_G7], [74, 1], [71, 1],
        [72, 2, CHORD_C], [67, 1],
        [72, 1, CHORD_C], [72, 1], [72, 1],
        [71, 2, CHORD_G], [71, 1],
        [72, 1, CHORD_F], [71, 1], [69, 1],
        [67, 2, CHORD_G], [74, 1],
        [76, 1, CHORD_C], [74, 1], [72, 1],
        [79, 1, CHORD_G7], [67, 1], [67, 0.5], [67, 0.5],
        [69, 1, CHORD_F], [74, 1], [71, 1],
        [72, 3, CHORD_C]
      ]
    },
    {
      title: "Jingle Bells",
      bpm: 128,
      notes: [
        [76, 1, CHORD_C], [76, 1], [76, 2],
        [76, 1, CHORD_C], [76, 1], [76, 2],
        [76, 1, CHORD_C], [79, 1], [72, 1.5], [74, 0.5],
        [76, 4, CHORD_C],
        [77, 1, CHORD_F], [77, 1], [77, 1.5], [77, 0.5],
        [77, 1, CHORD_C], [76, 1], [76, 1], [76, 0.5], [76, 0.5],
        [76, 1, CHORD_D7], [74, 1], [74, 1], [76, 1],
        [74, 2, CHORD_G7], [79, 2],
        [76, 1, CHORD_C], [76, 1], [76, 2],
        [76, 1, CHORD_C], [76, 1], [76, 2],
        [76, 1, CHORD_C], [79, 1], [72, 1.5], [74, 0.5],
        [76, 4, CHORD_C],
        [77, 1, CHORD_F], [77, 1], [77, 1.5], [77, 0.5],
        [77, 1, CHORD_C], [76, 1], [76, 1], [76, 0.5], [76, 0.5],
        [79, 1, CHORD_G7], [79, 1], [77, 1], [74, 1],
        [72, 4, CHORD_C]
      ]
    }
  ];

  let currentTrackIndex = 0;
  let isMusicPlaying = false;
  let musicTimer = null;
  let musicMasterGain = null;
  let musicFilter = null;
  let musicAnalyser = null;
  let musicFreqData = null;
  let noteStepIndex = 0;
  let nextNoteTime = 0;

  // Procedural Fireplace Crackle
  const crackleToggleBtn = document.getElementById("crackle-toggle-btn");
  let isCrackleOn = false;
  let crackleSource = null;
  let crackleGain = null;
  let cracklePopTimer = null;

  function midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  function ensureMusicBus() {
    const ctxAudio = ensureAudioContext();
    if (!ctxAudio) return null;
    if (!musicMasterGain) {
      musicMasterGain = ctxAudio.createGain();
      musicFilter = ctxAudio.createBiquadFilter();
      musicAnalyser = ctxAudio.createAnalyser();
      musicAnalyser.fftSize = 64;
      musicFreqData = new Uint8Array(musicAnalyser.frequencyBinCount);

      musicFilter.type = "lowpass";
      musicFilter.frequency.value = 2300;
      musicMasterGain.gain.value = (Number(musicVolumeInput.value) / 100) * 0.45;
      musicFilter.connect(musicAnalyser);
      musicAnalyser.connect(musicMasterGain);
      musicMasterGain.connect(ctxAudio.destination);
    }
    return ctxAudio;
  }

  function updateMusicPulse() {
    if (isMusicPlaying && musicAnalyser && musicFreqData) {
      musicAnalyser.getByteFrequencyData(musicFreqData);
      let sum = 0;
      for (let i = 0; i < 12; i++) sum += musicFreqData[i];
      const normalized = Math.min(1, sum / (12 * 140));
      document.documentElement.style.setProperty("--music-pulse", normalized.toFixed(3));
    } else {
      document.documentElement.style.setProperty("--music-pulse", "0");
    }
    requestAnimationFrame(updateMusicPulse);
  }
  requestAnimationFrame(updateMusicPulse);

  function startFireplaceCrackle() {
    const ctxAudio = ensureAudioContext();
    if (!ctxAudio) return;

    const bufferSize = ctxAudio.sampleRate * 2;
    const buffer = ctxAudio.createBuffer(1, bufferSize, ctxAudio.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.03 * white) / 1.03;
      data[i] = lastOut * 2.4;
    }

    crackleSource = ctxAudio.createBufferSource();
    crackleSource.buffer = buffer;
    crackleSource.loop = true;

    const bandpass = ctxAudio.createBiquadFilter();
    bandpass.type = "lowpass";
    bandpass.frequency.value = 420;

    crackleGain = ctxAudio.createGain();
    crackleGain.gain.value = 0.22;

    crackleSource.connect(bandpass);
    bandpass.connect(crackleGain);
    crackleGain.connect(ctxAudio.destination);
    crackleSource.start();

    cracklePopTimer = setInterval(() => {
      if (!isCrackleOn || !audioCtx) return;
      if (Math.random() > 0.45) {
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        const t = audioCtx.currentTime;
        osc.type = "triangle";
        osc.frequency.setValueAtTime(900 + Math.random() * 1800, t);
        g.gain.setValueAtTime(0.025, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.035);
        osc.connect(g);
        g.connect(audioCtx.destination);
        osc.start(t);
        osc.stop(t + 0.04);
      }
    }, 180);
  }

  function stopFireplaceCrackle() {
    clearInterval(cracklePopTimer);
    cracklePopTimer = null;
    if (crackleSource) {
      try {
        crackleSource.stop();
      } catch {
        // Ignore already stopped source
      }
      crackleSource = null;
    }
  }

  crackleToggleBtn.addEventListener("click", () => {
    isCrackleOn = !isCrackleOn;
    crackleToggleBtn.setAttribute("aria-pressed", String(isCrackleOn));
    if (isCrackleOn) {
      startFireplaceCrackle();
    } else {
      stopFireplaceCrackle();
    }
  });

  function triggerMusicBoxNote(ctxAudio, midi, startTime, durationSec, chord) {
    const freq = midiToFreq(midi);

    // Primary celesta / music-box tone
    const osc1 = ctxAudio.createOscillator();
    const osc2 = ctxAudio.createOscillator();
    const noteGain = ctxAudio.createGain();

    osc1.type = "sine";
    osc1.frequency.setValueAtTime(freq, startTime);
    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(freq * 2, startTime);

    const harmonicGain = ctxAudio.createGain();
    harmonicGain.gain.setValueAtTime(0.14, startTime);
    osc2.connect(harmonicGain);
    harmonicGain.connect(noteGain);
    osc1.connect(noteGain);

    noteGain.gain.setValueAtTime(0.0001, startTime);
    noteGain.gain.linearRampToValueAtTime(0.28, startTime + 0.015);
    noteGain.gain.exponentialRampToValueAtTime(0.0008, startTime + Math.max(0.45, durationSec * 1.15));

    noteGain.connect(musicFilter);
    osc1.start(startTime);
    osc2.start(startTime);
    const stopAt = startTime + Math.max(0.5, durationSec * 1.2);
    osc1.stop(stopAt);
    osc2.stop(stopAt);

    // Warm accompanying chord pad when marked
    if (chord) {
      chord.forEach((chordMidi) => {
        const padOsc = ctxAudio.createOscillator();
        const padGain = ctxAudio.createGain();
        padOsc.type = "sine";
        padOsc.frequency.setValueAtTime(midiToFreq(chordMidi), startTime);

        padGain.gain.setValueAtTime(0.0001, startTime);
        padGain.gain.linearRampToValueAtTime(0.065, startTime + 0.08);
        padGain.gain.exponentialRampToValueAtTime(0.0008, startTime + Math.max(1.2, durationSec * 1.8));

        padOsc.connect(padGain);
        padGain.connect(musicFilter);
        padOsc.start(startTime);
        padOsc.stop(startTime + Math.max(1.25, durationSec * 1.85));
      });
    }
  }

  function scheduleMusic() {
    if (!isMusicPlaying || !audioCtx) return;
    const track = HOLIDAY_TRACKS[currentTrackIndex];
    const secPerBeat = 60 / track.bpm;

    while (nextNoteTime < audioCtx.currentTime + 0.35) {
      const [midi, beats, chord] = track.notes[noteStepIndex];
      const durSec = beats * secPerBeat;
      triggerMusicBoxNote(audioCtx, midi, nextNoteTime, durSec, chord);
      nextNoteTime += durSec;
      noteStepIndex = (noteStepIndex + 1) % track.notes.length;
    }
  }

  function syncMusicUI() {
    const track = HOLIDAY_TRACKS[currentTrackIndex];
    musicTrackTitle.textContent = track.title;
    musicToggle.setAttribute("aria-pressed", String(isMusicPlaying));
    musicToggleLabel.textContent = isMusicPlaying ? "Music: On" : "Music: Off";
    musicPlayBtn.innerHTML = isMusicPlaying ? "&#10074;&#10074;" : "&#9654;";
    musicPlayBtn.setAttribute("aria-label", isMusicPlaying ? "Pause music" : "Play music");
  }

  function startMusic() {
    const ctxAudio = ensureMusicBus();
    if (!ctxAudio) return;
    musicMasterGain.gain.setTargetAtTime(
      (Number(musicVolumeInput.value) / 100) * 0.45,
      ctxAudio.currentTime,
      0.04
    );
    isMusicPlaying = true;
    noteStepIndex = 0;
    nextNoteTime = ctxAudio.currentTime + 0.06;
    clearInterval(musicTimer);
    scheduleMusic();
    musicTimer = setInterval(scheduleMusic, 90);
    syncMusicUI();
  }

  function stopMusic() {
    isMusicPlaying = false;
    clearInterval(musicTimer);
    musicTimer = null;
    if (musicMasterGain && audioCtx) {
      musicMasterGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.05);
    }
    syncMusicUI();
  }

  function toggleMusic() {
    if (isMusicPlaying) {
      stopMusic();
    } else {
      startMusic();
    }
  }

  function switchTrack(delta) {
    currentTrackIndex = (currentTrackIndex + delta + HOLIDAY_TRACKS.length) % HOLIDAY_TRACKS.length;
    if (isMusicPlaying) {
      startMusic();
    } else {
      syncMusicUI();
    }
  }

  musicToggle.addEventListener("click", toggleMusic);
  musicPlayBtn.addEventListener("click", toggleMusic);
  musicPrevBtn.addEventListener("click", () => switchTrack(-1));
  musicNextBtn.addEventListener("click", () => switchTrack(1));
  musicVolumeInput.addEventListener("input", () => {
    if (musicMasterGain && audioCtx && isMusicPlaying) {
      musicMasterGain.gain.setTargetAtTime(
        (Number(musicVolumeInput.value) / 100) * 0.45,
        audioCtx.currentTime,
        0.03
      );
    }
  });

  syncMusicUI();

  // --- Interactive Christmas Tree Decorator ---
  const treeStage = document.getElementById("tree-stage");
  const treeOrnamentsLayer = document.getElementById("tree-ornaments-layer");
  const lightModeBtn = document.getElementById("light-mode-btn");
  const treeUndoBtn = document.getElementById("tree-undo-btn");
  const treeClearBtn = document.getElementById("tree-clear-btn");
  const treeStatus = document.getElementById("tree-status");
  const ornamentBtns = document.querySelectorAll(".ornament-btn");

  const LIGHT_MODES = [
    { cls: "lights-twinkle", label: "Lights: Twinkle" },
    { cls: "lights-steady", label: "Lights: Steady" },
    { cls: "lights-pulse", label: "Lights: Music Pulse" }
  ];
  let lightModeIndex = 0;
  let selectedOrnament = "⭐";
  let placedOrnaments = loadJSON(STORAGE_KEYS.treeOrnaments, [
    { x: 50, y: 31, icon: "⭐" },
    { x: 41, y: 50, icon: "🔴" },
    { x: 59, y: 53, icon: "❄️" },
    { x: 34, y: 72, icon: "🔔" },
    { x: 64, y: 74, icon: "🍬" }
  ]);

  function renderTreeOrnaments() {
    treeOrnamentsLayer.innerHTML = "";
    placedOrnaments.forEach((orn) => {
      const el = document.createElement("span");
      el.className = "tree-ornament";
      el.style.left = `${orn.x}%`;
      el.style.top = `${orn.y}%`;
      el.textContent = orn.icon;
      treeOrnamentsLayer.appendChild(el);
    });
    treeStatus.textContent = `${placedOrnaments.length} ornament${placedOrnaments.length === 1 ? "" : "s"} on the tree. Click anywhere on the canopy to add more!`;
  }

  ornamentBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      ornamentBtns.forEach((b) => b.classList.remove("is-selected"));
      btn.classList.add("is-selected");
      selectedOrnament = btn.dataset.ornament;
    });
  });

  treeStage.addEventListener("click", (e) => {
    const rect = treeStage.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    if (y < 10 || y > 86) return;

    placedOrnaments.push({ x, y, icon: selectedOrnament });
    saveJSON(STORAGE_KEYS.treeOrnaments, placedOrnaments);
    playHolidayChime([880, 1174.66]);
    renderTreeOrnaments();
  });

  lightModeBtn.addEventListener("click", () => {
    treeStage.classList.remove(LIGHT_MODES[lightModeIndex].cls);
    lightModeIndex = (lightModeIndex + 1) % LIGHT_MODES.length;
    treeStage.classList.add(LIGHT_MODES[lightModeIndex].cls);
    lightModeBtn.textContent = LIGHT_MODES[lightModeIndex].label;
  });

  treeUndoBtn.addEventListener("click", () => {
    if (placedOrnaments.length === 0) return;
    placedOrnaments.pop();
    saveJSON(STORAGE_KEYS.treeOrnaments, placedOrnaments);
    renderTreeOrnaments();
  });

  treeClearBtn.addEventListener("click", () => {
    placedOrnaments = [];
    saveJSON(STORAGE_KEYS.treeOrnaments, placedOrnaments);
    renderTreeOrnaments();
  });

  renderTreeOrnaments();

  // --- Secret December Dare / Kindness Card ---
  const DECEMBER_DARES = [
    { tag: "Kindness", text: "Send a genuine voice note or message telling an old friend why you appreciate them." },
    { tag: "Cozy Ritual", text: "Make hot cocoa or spiced tea tonight and enjoy 15 minutes with zero notifications." },
    { tag: "Prime Focus", text: "Write down the single project or habit you want to finish strong before Dec 31." },
    { tag: "Festive Treat", text: "Try a seasonal winter pastry, peppermint treat, or warm cider you haven't had this year." },
    { tag: "Winter Walk", text: "Bundle up for a 20-minute evening walk and count the best decorated houses you pass." },
    { tag: "Gratitude", text: "List three quiet wins from 2026 that you almost forgot to celebrate." },
    { tag: "Holiday Cheer", text: "Put on a classic Christmas song and surprise someone at home with an extra chore done." }
  ];

  const dareDisplay = document.getElementById("dare-display");
  const dareBadge = document.getElementById("dare-badge");
  const dareText = document.getElementById("dare-text");
  const drawDareBtn = document.getElementById("draw-dare-btn");
  const completeDareBtn = document.getElementById("complete-dare-btn");
  const dareDoneCountEl = document.getElementById("dare-done-count");
  let dareDoneCount = Number(loadJSON(STORAGE_KEYS.dareDone, 0)) || 0;
  let lastDareIdx = -1;

  dareDoneCountEl.textContent = String(dareDoneCount);

  drawDareBtn.addEventListener("click", () => {
    let idx = Math.floor(Math.random() * DECEMBER_DARES.length);
    if (idx === lastDareIdx) idx = (idx + 1) % DECEMBER_DARES.length;
    lastDareIdx = idx;

    const card = DECEMBER_DARES[idx];
    dareDisplay.classList.add("is-flipping");
    setTimeout(() => {
      dareBadge.textContent = card.tag;
      dareText.textContent = card.text;
      dareDisplay.classList.remove("is-flipping");
    }, 150);
    playHolidayChime([587.33, 783.99, 987.77]);
  });

  completeDareBtn.addEventListener("click", () => {
    dareDoneCount += 1;
    saveJSON(STORAGE_KEYS.dareDone, dareDoneCount);
    dareDoneCountEl.textContent = String(dareDoneCount);
    playHolidayChime([523.25, 659.25, 783.99, 1046.5]);
  });

  // --- 30-Second Holiday Mini-Game (Catch the Falling Gifts) ---
  const openGameBtn = document.getElementById("open-game-btn");
  const openGameBtn2 = document.getElementById("open-game-btn-2");
  const gameModal = document.getElementById("game-modal");
  const gameCloseBtn = document.getElementById("game-close-btn");
  const gameCanvas = document.getElementById("game-canvas");
  const gCtx = gameCanvas.getContext("2d");
  const gameScoreEl = document.getElementById("game-score");
  const gameTimeEl = document.getElementById("game-time");
  const gameBestEl = document.getElementById("game-best");
  const gameBestInline = document.getElementById("game-best-inline");
  const gameStartBtn = document.getElementById("game-start-btn");

  let gameBest = Number(loadJSON(STORAGE_KEYS.gameBest, 0)) || 0;
  let gameRunning = false;
  let gameScore = 0;
  let gameTimeLeft = 30;
  let sleighX = gameCanvas.width / 2;
  let fallingItems = [];
  let gameCountdownTimer = null;
  let gameSpawnTimer = null;
  let gameAnimId = null;
  const keysHeld = { left: false, right: false };

  function syncBestScores() {
    gameBestEl.textContent = String(gameBest);
    gameBestInline.textContent = String(gameBest);
  }
  syncBestScores();

  function drawIdleGameScreen(message = "Press 'Start 30s Round' to catch falling gifts!") {
    gCtx.clearRect(0, 0, gameCanvas.width, gameCanvas.height);
    gCtx.fillStyle = "#f7f3eb";
    gCtx.font = "600 22px 'Plus Jakarta Sans', sans-serif";
    gCtx.textAlign = "center";
    gCtx.fillText(message, gameCanvas.width / 2, gameCanvas.height / 2);
  }

  function spawnFallingItem() {
    const roll = Math.random();
    const type = roll < 0.22 ? "coal" : roll < 0.42 ? "star" : "gift";
    fallingItems.push({
      x: 34 + Math.random() * (gameCanvas.width - 68),
      y: -24,
      speed: 2.3 + Math.random() * 2.4,
      type,
      emoji: type === "coal" ? "🪨" : type === "star" ? "⭐" : "🎁",
      points: type === "coal" ? -15 : type === "star" ? 25 : 10
    });
  }

  function stopMiniGame(showSummary = false) {
    gameRunning = false;
    clearInterval(gameCountdownTimer);
    clearInterval(gameSpawnTimer);
    cancelAnimationFrame(gameAnimId);
    if (gameScore > gameBest) {
      gameBest = gameScore;
      saveJSON(STORAGE_KEYS.gameBest, gameBest);
      syncBestScores();
    }
    if (showSummary) {
      drawIdleGameScreen(`Time's up! Final Score: ${gameScore} (Best: ${gameBest})`);
    }
  }

  function stepMiniGame() {
    if (!gameRunning) return;

    if (keysHeld.left) sleighX -= 7;
    if (keysHeld.right) sleighX += 7;
    sleighX = Math.max(46, Math.min(gameCanvas.width - 46, sleighX));

    gCtx.clearRect(0, 0, gameCanvas.width, gameCanvas.height);

    // Snow floor
    gCtx.fillStyle = "rgba(248, 245, 239, 0.14)";
    gCtx.fillRect(0, gameCanvas.height - 22, gameCanvas.width, 22);

    // Sleigh
    gCtx.font = "42px sans-serif";
    gCtx.textAlign = "center";
    gCtx.fillText("🛷", sleighX, gameCanvas.height - 26);

    const catchY = gameCanvas.height - 54;
    fallingItems = fallingItems.filter((item) => {
      item.y += item.speed;
      gCtx.font = "30px sans-serif";
      gCtx.fillText(item.emoji, item.x, item.y);

      if (Math.abs(item.x - sleighX) < 42 && item.y >= catchY && item.y <= gameCanvas.height - 16) {
        gameScore = Math.max(0, gameScore + item.points);
        gameScoreEl.textContent = String(gameScore);
        if (item.points > 0) {
          playHolidayChime(item.type === "star" ? [880, 1174.66] : [659.25]);
        }
        return false;
      }
      return item.y < gameCanvas.height + 24;
    });

    gameAnimId = requestAnimationFrame(stepMiniGame);
  }

  function startMiniGame() {
    stopMiniGame(false);
    gameScore = 0;
    gameTimeLeft = 30;
    fallingItems = [];
    gameScoreEl.textContent = "0";
    gameTimeEl.textContent = "30";
    gameRunning = true;

    spawnFallingItem();
    gameSpawnTimer = setInterval(spawnFallingItem, 520);
    gameCountdownTimer = setInterval(() => {
      gameTimeLeft -= 1;
      gameTimeEl.textContent = String(gameTimeLeft);
      if (gameTimeLeft <= 0) {
        stopMiniGame(true);
      }
    }, 1000);

    stepMiniGame();
  }

  function openGameModal() {
    gameModal.hidden = false;
    drawIdleGameScreen();
    gameStartBtn.focus();
  }

  function closeGameModal() {
    stopMiniGame(false);
    gameModal.hidden = true;
  }

  openGameBtn.addEventListener("click", openGameModal);
  openGameBtn2.addEventListener("click", openGameModal);
  gameCloseBtn.addEventListener("click", closeGameModal);
  gameModal.querySelector("[data-close-game]").addEventListener("click", closeGameModal);
  gameStartBtn.addEventListener("click", startMiniGame);

  gameCanvas.addEventListener("pointermove", (e) => {
    if (!gameRunning) return;
    const rect = gameCanvas.getBoundingClientRect();
    sleighX = ((e.clientX - rect.left) / rect.width) * gameCanvas.width;
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") keysHeld.left = true;
    if (e.key === "ArrowRight") keysHeld.right = true;
    if (e.key === "Escape") {
      if (!cardStudioModal.hidden) closeCardStudio();
      if (!gameModal.hidden) closeGameModal();
    }
  });

  document.addEventListener("keyup", (e) => {
    if (e.key === "ArrowLeft") keysHeld.left = false;
    if (e.key === "ArrowRight") keysHeld.right = false;
  });
})();
