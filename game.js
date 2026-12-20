(() => {
  "use strict";

  // ===== Constants & Game Data =====
  const CANVAS_W = 960;
  const CANVAS_H = 365;
  const SHIFT_DURATION = 90; // seconds
  const BELT_Y = 295;
  const BELT_SPEED = 118; // px per second
  const BELT_ENTRY_X = 78;
  const BELT_MIN_GAP = 94;
  const SEAT_X = [232, 424, 616, 808];
  const BEST_SCORE_KEY = "tiem_sushi_cua_tram_best_v1";

  const INGREDIENTS = {
    rice: { id: "rice", name: "Cơm" },
    seaweed: { id: "seaweed", name: "Rong biển" },
    salmon: { id: "salmon", name: "Cá hồi" },
    shrimp: { id: "shrimp", name: "Tôm" },
  };

  const DISHES = {
    onigiri: {
      id: "onigiri",
      name: "Cơm nắm",
      fullName: "Cơm nắm (Onigiri)",
      price: 25000,
      ingredients: ["rice", "seaweed"],
      plateColor: "#58C9A3",
      plateRim: "#2D8A6B",
    },
    salmon_sushi: {
      id: "salmon_sushi",
      name: "Sushi Cá hồi",
      fullName: "Sushi Cá hồi",
      price: 35000,
      ingredients: ["rice", "salmon"],
      plateColor: "#FF6F61",
      plateRim: "#B83B30",
    },
    shrimp_sushi: {
      id: "shrimp_sushi",
      name: "Sushi Tôm",
      fullName: "Sushi Tôm",
      price: 40000,
      ingredients: ["rice", "shrimp"],
      plateColor: "#F9B949",
      plateRim: "#B87714",
    },
  };

  const DISH_IDS = Object.keys(DISHES);

  const CUSTOMER_TEMPLATES = [
    {
      id: "neko",
      name: "Mochi",
      skin: "#FFE2CC",
      hair: "#F5B971",
      outfit: "#FF8FA3",
      collar: "#FFF5F7",
      type: "neko",
    },
    {
      id: "salaryman",
      name: "Anh Hùng",
      skin: "#FDD9BC",
      hair: "#3B3331",
      outfit: "#5C7EA3",
      collar: "#FFFFFF",
      type: "salaryman",
    },
    {
      id: "grandma",
      name: "Bà Hana",
      skin: "#FCE0CA",
      hair: "#D5D9E0",
      outfit: "#A58AD6",
      collar: "#F3ECFF",
      type: "grandma",
    },
    {
      id: "schoolgirl",
      name: "Bé Na",
      skin: "#FFE4D1",
      hair: "#5C3A2E",
      outfit: "#4B6CB7",
      collar: "#FFFFFF",
      type: "schoolgirl",
    },
    {
      id: "shiba",
      name: "Chú Kuma",
      skin: "#E8A254",
      hair: "#D48436",
      outfit: "#5BB98C",
      collar: "#E85D5D",
      type: "shiba",
    },
    {
      id: "artist",
      name: "Cô Linh",
      skin: "#FFE0C7",
      hair: "#6B3E2E",
      outfit: "#F29E4C",
      collar: "#FFF5E6",
      type: "artist",
    },
  ];

  // Mini inline SVGs for Prep Slots & Result Preview
  const MINI_SVGS = {
    rice: `<svg viewBox="0 0 64 56" width="42" height="36">
      <path d="M12 31 C12 45, 22 50, 32 50 C42 50, 52 45, 52 31 Z" fill="#D94E4E" stroke="#5A3921" stroke-width="2.6"/>
      <path d="M14 31 C15 16, 24 12, 32 13 C40 12, 49 16, 50 31 Z" fill="#FFFFFF" stroke="#5A3921" stroke-width="2.4"/>
      <circle cx="25" cy="23" r="2.2" fill="#EFE7DC"/><circle cx="36" cy="20" r="2.2" fill="#EFE7DC"/>
    </svg>`,
    seaweed: `<svg viewBox="0 0 64 56" width="42" height="36">
      <rect x="16" y="13" width="34" height="34" rx="5" transform="rotate(-7 33 30)" fill="#1F3B2C" stroke="#112118" stroke-width="2.4"/>
      <rect x="13" y="11" width="34" height="34" rx="5" transform="rotate(4 30 28)" fill="#2B523C" stroke="#16291E" stroke-width="2.4"/>
      <path d="M21 20 H39 M20 27 H38 M21 34 H36" stroke="#447A5B" stroke-width="2.2" stroke-linecap="round"/>
    </svg>`,
    salmon: `<svg viewBox="0 0 64 56" width="42" height="36">
      <path d="M9 36 C12 18, 30 12, 55 18 C57 28, 49 43, 27 44 C17 44, 11 41, 9 36 Z" fill="#FF784F" stroke="#5A3921" stroke-width="2.5"/>
      <path d="M18 39 C22 30, 27 23, 32 17 M29 42 C33 32, 38 24, 43 18 M40 39 C44 32, 47 26, 50 21" fill="none" stroke="#FFE3D6" stroke-width="3" stroke-linecap="round"/>
    </svg>`,
    shrimp: `<svg viewBox="0 0 64 56" width="42" height="36">
      <path d="M44 33 L56 26 L54 37 Z M44 35 L55 43 L46 45 Z" fill="#E84A5F" stroke="#5A3921" stroke-width="2.1" stroke-linejoin="round"/>
      <path d="M12 31 C11 16, 26 11, 39 17 C48 21, 50 30, 44 35 C37 39, 30 35, 31 28 C32 24, 24 23, 21 29 C19 34, 14 36, 12 31 Z" fill="#FF9270" stroke="#5A3921" stroke-width="2.5"/>
      <path d="M21 17 L24 24 M30 15 L31 23 M39 19 L36 26" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round"/>
    </svg>`,
    onigiri: `<svg viewBox="0 0 44 40" width="44" height="38">
      <ellipse cx="22" cy="33" rx="18" ry="5.5" fill="#58C9A3" stroke="#2D8A6B" stroke-width="2"/>
      <path d="M22 5 C27 5, 35 19, 34 27 C33 31, 28 32, 22 32 C16 32, 11 31, 10 27 C9 19, 17 5, 22 5 Z" fill="#FFFFFF" stroke="#4A2E22" stroke-width="2.2"/>
      <rect x="15" y="21" width="14" height="11" rx="2.5" fill="#234231"/>
      <circle cx="19" cy="15" r="1.4" fill="#4A2E22"/><circle cx="25" cy="15" r="1.4" fill="#4A2E22"/>
      <path d="M20.5 18 Q22 19.6 23.5 18" fill="none" stroke="#4A2E22" stroke-width="1.5" stroke-linecap="round"/>
    </svg>`,
    salmon_sushi: `<svg viewBox="0 0 44 40" width="44" height="38">
      <ellipse cx="22" cy="33" rx="18" ry="5.5" fill="#FF6F61" stroke="#B83B30" stroke-width="2"/>
      <ellipse cx="22" cy="26" rx="13" ry="7" fill="#FFFFFF" stroke="#4A2E22" stroke-width="2.2"/>
      <path d="M7 23 C9 11, 35 11, 37 23 C29 26, 15 26, 7 23 Z" fill="#FF784F" stroke="#4A2E22" stroke-width="2.2"/>
      <path d="M14 16 L17 22 M21 15 L24 22 M28 16 L31 22" stroke="#FFE3D6" stroke-width="2.1" stroke-linecap="round"/>
    </svg>`,
    shrimp_sushi: `<svg viewBox="0 0 44 40" width="44" height="38">
      <ellipse cx="22" cy="33" rx="18" ry="5.5" fill="#F9B949" stroke="#B87714" stroke-width="2"/>
      <ellipse cx="20" cy="26" rx="12" ry="6.5" fill="#FFFFFF" stroke="#4A2E22" stroke-width="2.2"/>
      <path d="M31 22 L40 15 L38 25 Z" fill="#E84A5F" stroke="#4A2E22" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M7 22 C11 12, 28 12, 33 22 C25 25, 14 25, 7 22 Z" fill="#FF9270" stroke="#4A2E22" stroke-width="2.2"/>
      <path d="M14 16 L16 22 M22 15 L23 22" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/>
    </svg>`,
    invalid: `<svg viewBox="0 0 40 40" width="34" height="34">
      <circle cx="20" cy="20" r="15" fill="#FFD3D3" stroke="#C84B4B" stroke-width="2.5"/>
      <path d="M14 14 L26 26 M26 14 L14 26" stroke="#C84B4B" stroke-width="3.2" stroke-linecap="round"/>
    </svg>`,
  };

  // ===== Web Audio Cute SFX =====
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.enabled = true;
    }

    ensureContext() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    playTone(freq, duration, type = "sine", volume = 0.12, delay = 0, endFreq = null) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
      }
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    pop() {
      this.playTone(520, 0.09, "triangle", 0.13, 0, 740);
    }

    recipeReady() {
      this.playTone(587, 0.08, "triangle", 0.11, 0);
      this.playTone(880, 0.12, "triangle", 0.12, 0.06);
    }

    invalid() {
      this.playTone(230, 0.11, "sawtooth", 0.07, 0, 180);
      this.playTone(170, 0.13, "sawtooth", 0.07, 0.09, 140);
    }

    reset() {
      this.playTone(420, 0.08, "sine", 0.09, 0, 290);
    }

    placeBelt() {
      this.playTone(392, 0.07, "triangle", 0.12, 0);
      this.playTone(523, 0.09, "triangle", 0.12, 0.055);
      this.playTone(659, 0.11, "triangle", 0.1, 0.11);
    }

    serveHappy() {
      this.playTone(659, 0.09, "sine", 0.13, 0);
      this.playTone(784, 0.09, "sine", 0.13, 0.07);
      this.playTone(1046, 0.18, "triangle", 0.14, 0.14);
    }

    customerLeave() {
      this.playTone(340, 0.14, "triangle", 0.1, 0, 250);
      this.playTone(240, 0.2, "triangle", 0.09, 0.12, 165);
    }

    startShift() {
      this.playTone(523, 0.09, "triangle", 0.12, 0);
      this.playTone(659, 0.09, "triangle", 0.12, 0.08);
      this.playTone(784, 0.1, "triangle", 0.13, 0.16);
      this.playTone(1046, 0.2, "triangle", 0.14, 0.25);
    }

    endShift() {
      this.playTone(784, 0.12, "triangle", 0.13, 0);
      this.playTone(659, 0.12, "triangle", 0.12, 0.12);
      this.playTone(523, 0.14, "triangle", 0.12, 0.24);
      this.playTone(784, 0.28, "triangle", 0.14, 0.38);
    }
  }

  const sfx = new SoundEngine();

  // ===== DOM References =====
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const scoreDisplay = document.getElementById("scoreDisplay");
  const timerDisplay = document.getElementById("timerDisplay");
  const timerPill = document.getElementById("timerPill");
  const servedDisplay = document.getElementById("servedDisplay");
  const comboBadge = document.getElementById("comboBadge");

  const soundToggleBtn = document.getElementById("soundToggleBtn");
  const soundOnIcon = document.getElementById("soundOnIcon");
  const soundOffIcon = document.getElementById("soundOffIcon");

  const startOverlay = document.getElementById("startOverlay");
  const endOverlay = document.getElementById("endOverlay");
  const startBtn = document.getElementById("startBtn");
  const restartBtn = document.getElementById("restartBtn");
  const startBestScoreEl = document.getElementById("startBestScore");
  const startBestValueEl = document.getElementById("startBestValue");

  const endRankBadge = document.getElementById("endRankBadge");
  const endSubtitle = document.getElementById("endSubtitle");
  const finalScoreEl = document.getElementById("finalScore");
  const finalBestScoreEl = document.getElementById("finalBestScore");
  const finalServedEl = document.getElementById("finalServed");
  const finalMissedEl = document.getElementById("finalMissed");

  const ingredientBtns = Array.from(document.querySelectorAll(".ingredient-btn"));
  const slotEls = [document.getElementById("slot0"), document.getElementById("slot1")];
  const prepResultEl = document.getElementById("prepResult");
  const prepStatusHint = document.getElementById("prepStatusHint");
  const serveBtn = document.getElementById("serveBtn");
  const resetBtn = document.getElementById("resetBtn");
  const recipeItems = Array.from(document.querySelectorAll(".recipe-item"));

  // ===== Game State =====
  const state = {
    mode: "menu", // 'menu' | 'playing' | 'ended'
    timeLeft: SHIFT_DURATION,
    elapsed: 0,
    score: 0,
    bestScore: loadBestScore(),
    servedCount: 0,
    missedCount: 0,
    combo: 0,
    maxCombo: 0,
    comboToastTimer: 0,
    selectedIngredients: [],
    assembledDish: null,
    seats: SEAT_X.map((x, index) => ({
      index,
      x,
      customer: null,
      cooldown: 0,
    })),
    plates: [],
    pendingPlates: [],
    grabbedPlates: [],
    floatingTexts: [],
    particles: [],
    sakuraPetals: [],
    beltOffset: 0,
    spawnTimer: 0.4,
    chefMood: "smile", // 'smile' | 'cheer' | 'uhoh'
    chefMoodTimer: 0,
    chefBounce: 0,
  };

  // Initialize floating sakura petals for window background
  for (let i = 0; i < 14; i++) {
    state.sakuraPetals.push({
      x: Math.random() * CANVAS_W,
      y: Math.random() * 210,
      size: 3.5 + Math.random() * 3.5,
      speedX: 14 + Math.random() * 18,
      speedY: 8 + Math.random() * 12,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 2.2,
    });
  }

  // Put a few decorative plates on belt for the start menu animation
  function seedDemoPlates() {
    state.plates = [
      { id: 1, dishId: "onigiri", x: 160, y: BELT_Y, wobble: 0 },
      { id: 2, dishId: "salmon_sushi", x: 460, y: BELT_Y, wobble: 1.5 },
      { id: 3, dishId: "shrimp_sushi", x: 760, y: BELT_Y, wobble: 3.0 },
    ];
  }

  // ===== Utility Functions =====
  function formatMoney(amount) {
    return `${amount.toLocaleString("vi-VN")}đ`;
  }

  function formatTime(seconds) {
    const sec = Math.max(0, Math.ceil(seconds));
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function loadBestScore() {
    try {
      const val = Number(localStorage.getItem(BEST_SCORE_KEY));
      return Number.isFinite(val) && val > 0 ? val : 0;
    } catch {
      return 0;
    }
  }

  function saveBestScore(score) {
    try {
      localStorage.setItem(BEST_SCORE_KEY, String(score));
    } catch {
      // ignore storage restrictions
    }
  }

  function matchRecipe(ingList) {
    if (ingList.length !== 2) return null;
    const sorted = [...ingList].sort().join("+");
    for (const dishId of DISH_IDS) {
      const target = [...DISHES[dishId].ingredients].sort().join("+");
      if (sorted === target) return dishId;
    }
    return null;
  }

  function setupCanvasHiDPI() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = CANVAS_W * dpr;
    canvas.height = CANVAS_H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // ===== HUD & Kitchen UI Sync =====
  function updateHUD() {
    scoreDisplay.textContent = formatMoney(state.score);
    timerDisplay.textContent = formatTime(state.timeLeft);
    servedDisplay.textContent = String(state.servedCount);
    timerPill.classList.toggle("urgent", state.mode === "playing" && state.timeLeft <= 10);

    if (state.bestScore > 0) {
      startBestScoreEl.hidden = false;
      startBestValueEl.textContent = formatMoney(state.bestScore);
    }
  }

  function showComboBadge(text) {
    comboBadge.textContent = text;
    comboBadge.classList.add("show");
    state.comboToastTimer = 1.8;
  }

  function updateKitchenUI() {
    const selected = state.selectedIngredients;
    state.assembledDish = matchRecipe(selected);

    // Highlight buttons that are currently selected
    ingredientBtns.forEach((btn) => {
      const id = btn.dataset.ingredient;
      btn.classList.toggle("selected", selected.includes(id));
    });

    // Update prep slots
    for (let i = 0; i < 2; i++) {
      const slot = slotEls[i];
      const ingId = selected[i];
      if (ingId) {
        slot.classList.add("filled");
        slot.innerHTML = `${MINI_SVGS[ingId]}<span class="slot-label">${INGREDIENTS[ingId].name}</span>`;
      } else {
        slot.classList.remove("filled");
        slot.innerHTML = `<span class="slot-placeholder">${i + 1}</span>`;
      }
    }

    // Update result preview
    prepResultEl.classList.remove("valid", "invalid");
    if (selected.length < 2) {
      prepResultEl.innerHTML = `<span class="result-placeholder">?</span>`;
      prepStatusHint.textContent =
        selected.length === 0
          ? "Chọn 2 nguyên liệu"
          : `Đã chọn ${INGREDIENTS[selected[0]].name} — chọn thêm 1 món!`;
      serveBtn.disabled = true;
    } else if (state.assembledDish) {
      const dish = DISHES[state.assembledDish];
      prepResultEl.classList.add("valid");
      prepResultEl.innerHTML = `${MINI_SVGS[dish.id]}<span class="slot-label">${dish.name}</span>`;
      prepStatusHint.textContent = `Sẵn sàng: ${dish.fullName} (${formatMoney(dish.price)})`;
      serveBtn.disabled = state.mode !== "playing";
    } else {
      prepResultEl.classList.add("invalid");
      prepResultEl.innerHTML = `${MINI_SVGS.invalid}<span class="slot-label">Sai món</span>`;
      prepStatusHint.textContent = "Chưa đúng công thức! Bấm Làm lại nhé";
      serveBtn.disabled = true;
    }

    resetBtn.disabled = selected.length === 0;

    // Highlight helpful recipes on the recipe board
    recipeItems.forEach((item) => {
      const dishId = item.dataset.dish;
      const dish = DISHES[dishId];
      item.classList.remove("highlight", "hint");
      if (state.assembledDish === dishId) {
        item.classList.add("highlight");
      } else if (selected.length === 1 && dish.ingredients.includes(selected[0])) {
        item.classList.add("hint");
      }
    });
  }

  // ===== Kitchen Actions =====
  function selectIngredient(ingId) {
    if (state.mode !== "playing") return;
    if (!INGREDIENTS[ingId]) return;

    if (state.selectedIngredients.length >= 2) {
      // If current combo is invalid, auto-restart with new click for snappy UX
      if (!state.assembledDish) {
        state.selectedIngredients = [ingId];
        sfx.pop();
        updateKitchenUI();
      } else {
        sfx.invalid();
      }
      return;
    }

    state.selectedIngredients.push(ingId);
    const matched = matchRecipe(state.selectedIngredients);
    if (state.selectedIngredients.length === 2) {
      if (matched) {
        sfx.recipeReady();
      } else {
        sfx.invalid();
      }
    } else {
      sfx.pop();
    }
    updateKitchenUI();
  }

  function removeIngredientSlot(slotIndex) {
    if (state.mode !== "playing") return;
    if (slotIndex < state.selectedIngredients.length) {
      state.selectedIngredients.splice(slotIndex, 1);
      sfx.reset();
      updateKitchenUI();
    }
  }

  function resetPrep() {
    if (state.selectedIngredients.length === 0) return;
    state.selectedIngredients = [];
    state.assembledDish = null;
    sfx.reset();
    updateKitchenUI();
  }

  function placeOnBelt() {
    if (state.mode !== "playing" || !state.assembledDish) return;

    state.pendingPlates.push({
      dishId: state.assembledDish,
    });

    state.selectedIngredients = [];
    state.assembledDish = null;
    state.chefBounce = 1;
    state.chefMood = "smile";
    sfx.placeBelt();
    updateKitchenUI();
  }

  // ===== Customer Spawning & Lifecycle =====
  function spawnCustomer(preferredSeatIndex = null) {
    const emptySeats = state.seats.filter((s) => !s.customer && s.cooldown <= 0);
    if (emptySeats.length === 0) return false;

    const seat =
      preferredSeatIndex !== null
        ? emptySeats.find((s) => s.index === preferredSeatIndex) || emptySeats[0]
        : emptySeats[Math.floor(Math.random() * emptySeats.length)];

    // Pick a template not currently seated
    const activeIds = new Set(
      state.seats.filter((s) => s.customer).map((s) => s.customer.template.id)
    );
    const availableTemplates = CUSTOMER_TEMPLATES.filter((t) => !activeIds.has(t.id));
    const pool = availableTemplates.length > 0 ? availableTemplates : CUSTOMER_TEMPLATES;
    const template = pool[Math.floor(Math.random() * pool.length)];

    // Pick wanted dish (weighted gently toward variety)
    const wantedDish = DISH_IDS[Math.floor(Math.random() * DISH_IDS.length)];

    // Patience decreases slightly over the shift to build fun momentum
    const progress = 1 - state.timeLeft / SHIFT_DURATION;
    const basePatience = 23 - progress * 4.5; // 23s early -> 18.5s late
    const maxPatience = basePatience + (Math.random() * 2.5 - 1.2);

    seat.customer = {
      template,
      wantedDish,
      patience: maxPatience,
      maxPatience,
      status: "entering", // 'entering' | 'waiting' | 'eating' | 'leaving_happy' | 'leaving_angry'
      stateTimer: 0,
      enterProgress: 0,
      blinkTimer: 1.5 + Math.random() * 2.5,
      isBlinking: false,
      bobPhase: Math.random() * Math.PI * 2,
      eatenDish: null,
    };

    spawnSparkles(seat.x, 155, "#FFE08A", 6);
    return true;
  }

  function spawnSparkles(x, y, color, count = 10) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const speed = 40 + Math.random() * 70;
      state.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 25,
        size: 3 + Math.random() * 3.5,
        color,
        life: 0.55 + Math.random() * 0.35,
        maxLife: 0.9,
        shape: Math.random() > 0.45 ? "star" : "heart",
      });
    }
  }

  function addFloatingText(x, y, text, color = "#2A8F65", subtext = "") {
    state.floatingTexts.push({
      x,
      y,
      text,
      subtext,
      color,
      life: 1.25,
      maxLife: 1.25,
    });
  }

  // ===== Shift Control =====
  function startGame() {
    sfx.ensureContext();
    state.mode = "playing";
    state.timeLeft = SHIFT_DURATION;
    state.elapsed = 0;
    state.score = 0;
    state.servedCount = 0;
    state.missedCount = 0;
    state.combo = 0;
    state.maxCombo = 0;
    state.comboToastTimer = 0;
    state.selectedIngredients = [];
    state.assembledDish = null;
    state.plates = [];
    state.pendingPlates = [];
    state.grabbedPlates = [];
    state.floatingTexts = [];
    state.particles = [];
    state.spawnTimer = 1.2;
    state.chefMood = "smile";
    state.chefMoodTimer = 0;

    state.seats.forEach((seat) => {
      seat.customer = null;
      seat.cooldown = 0;
    });

    comboBadge.classList.remove("show");
    startOverlay.classList.remove("visible");
    endOverlay.classList.remove("visible");

    // Spawn 2 initial friendly customers right away!
    const firstSeats = [0, 1, 2, 3].sort(() => Math.random() - 0.5);
    spawnCustomer(firstSeats[0]);
    state.seats[firstSeats[1]].cooldown = 0.7;

    sfx.startShift();
    updateHUD();
    updateKitchenUI();
  }

  function endGame() {
    state.mode = "ended";
    if (state.score > state.bestScore) {
      state.bestScore = state.score;
      saveBestScore(state.bestScore);
    }

    // Determine cute rank
    let rank = "Tập sự dễ thương 🌱";
    let subtitle = "Mới làm quen thôi, thử thêm một ca nữa để bứt phá nhé!";
    if (state.score >= 550000) {
      rank = "Huyền thoại Tiệm Trâm 👑";
      subtitle = "Đỉnh cao! Khách hàng xếp hàng dài chờ ăn sushi của Trâm!";
    } else if (state.score >= 380000) {
      rank = "Bậc thầy Sushi ⭐";
      subtitle = "Tay nghề siêu nhanh, băng chuyền chạy không kịp nghỉ luôn!";
    } else if (state.score >= 220000) {
      rank = "Đầu bếp tài ba 🍣";
      subtitle = "Tiệm đông vui quá chừng, khách nào cũng khen ngon!";
    } else if (state.score >= 100000) {
      rank = "Đầu bếp chăm chỉ 🎀";
      subtitle = "Khởi đầu rất tốt! Ghi nhớ 3 công thức để phục vụ nhanh hơn nữa!";
    }

    endRankBadge.textContent = rank;
    endSubtitle.textContent = subtitle;
    finalScoreEl.textContent = formatMoney(state.score);
    finalBestScoreEl.textContent = formatMoney(state.bestScore);
    finalServedEl.textContent = String(state.servedCount);
    finalMissedEl.textContent = String(state.missedCount);

    comboBadge.classList.remove("show");
    endOverlay.classList.add("visible");
    sfx.endShift();
    updateHUD();
    updateKitchenUI();
  }

  // ===== Simulation Update =====
  function update(dt) {
    state.elapsed += dt;
    state.beltOffset = (state.beltOffset + BELT_SPEED * dt) % 44;

    // Sakura petals always gently drift
    for (const p of state.sakuraPetals) {
      p.x += p.speedX * dt;
      p.y += p.speedY * dt;
      p.angle += p.spin * dt;
      if (p.x > CANVAS_W + 20) p.x = -16;
      if (p.y > 225) {
        p.y = -12;
        p.x = Math.random() * CANVAS_W;
      }
    }

    if (state.chefBounce > 0) {
      state.chefBounce = Math.max(0, state.chefBounce - dt * 4.5);
    }
    if (state.chefMoodTimer > 0) {
      state.chefMoodTimer -= dt;
      if (state.chefMoodTimer <= 0) state.chefMood = "smile";
    }

    // Menu idle animation: keep demo plates looping on belt
    if (state.mode !== "playing") {
      if (state.mode === "menu") {
        for (const plate of state.plates) {
          plate.x += BELT_SPEED * 0.65 * dt;
          if (plate.x > CANVAS_W + 55) plate.x = -55;
        }
      }
      updateEffects(dt);
      return;
    }

    // Countdown shift timer
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      endGame();
      return;
    }

    // Combo badge fade
    if (state.comboToastTimer > 0) {
      state.comboToastTimer -= dt;
      if (state.comboToastTimer <= 0) {
        comboBadge.classList.remove("show");
      }
    }

    // Release pending plates onto conveyor belt with clean spacing
    if (state.pendingPlates.length > 0) {
      const leftmostPlate = state.plates.reduce(
        (minX, p) => Math.min(minX, p.x),
        Infinity
      );
      if (leftmostPlate > BELT_ENTRY_X + BELT_MIN_GAP) {
        const next = state.pendingPlates.shift();
        state.plates.push({
          id: Math.random(),
          dishId: next.dishId,
          x: BELT_ENTRY_X,
          y: BELT_Y,
          wobble: Math.random() * Math.PI * 2,
        });
      }
    }

    // Spawn customers intelligently
    state.seats.forEach((seat) => {
      if (seat.cooldown > 0) seat.cooldown = Math.max(0, seat.cooldown - dt);
    });

    const activeCustomers = state.seats.filter((s) => s.customer !== null).length;
    const progress = 1 - state.timeLeft / SHIFT_DURATION;
    const desiredMax = progress < 0.25 ? 3 : 4;

    state.spawnTimer -= dt;
    if (activeCustomers === 0 && state.spawnTimer > 0.6) {
      state.spawnTimer = 0.5;
    }
    if (state.spawnTimer <= 0) {
      if (activeCustomers < desiredMax) {
        spawnCustomer();
      }
      // Slightly faster spawns as shift warms up
      const minInterval = 2.6 - progress * 0.9;
      const maxInterval = 3.8 - progress * 1.1;
      state.spawnTimer = minInterval + Math.random() * (maxInterval - minInterval);
    }

    // Update customers
    for (const seat of state.seats) {
      const c = seat.customer;
      if (!c) continue;

      c.bobPhase += dt * 3.2;
      c.blinkTimer -= dt;
      if (c.blinkTimer <= 0) {
        if (!c.isBlinking) {
          c.isBlinking = true;
          c.blinkTimer = 0.13;
        } else {
          c.isBlinking = false;
          c.blinkTimer = 2.2 + Math.random() * 2.6;
        }
      }

      if (c.status === "entering") {
        c.enterProgress = Math.min(1, c.enterProgress + dt * 3.4);
        if (c.enterProgress >= 1) {
          c.status = "waiting";
        }
      } else if (c.status === "waiting") {
        c.patience -= dt;
        if (c.patience <= 0) {
          c.patience = 0;
          c.status = "leaving_angry";
          c.stateTimer = 0.95;
          state.missedCount += 1;
          state.combo = 0;
          state.chefMood = "uhoh";
          state.chefMoodTimer = 1.0;
          sfx.customerLeave();
          addFloatingText(seat.x, 128, "Lâu quá đi!", "#D44040");
        }
      } else if (c.status === "eating") {
        c.stateTimer -= dt;
        if (c.stateTimer <= 0) {
          c.status = "leaving_happy";
          c.stateTimer = 0.45;
        }
      } else if (c.status === "leaving_happy" || c.status === "leaving_angry") {
        c.stateTimer -= dt;
        if (c.stateTimer <= 0) {
          seat.customer = null;
          seat.cooldown = 1.1 + Math.random() * 1.2;
        }
      }
    }

    // Move plates on conveyor belt & detect customer pickups
    for (let i = state.plates.length - 1; i >= 0; i--) {
      const plate = state.plates[i];
      plate.x += BELT_SPEED * dt;
      plate.wobble += dt * 4;

      // Check matching waiting customer at each seat (left to right)
      let grabbed = false;
      for (const seat of state.seats) {
        const c = seat.customer;
        if (!c || (c.status !== "waiting" && c.status !== "entering")) continue;
        if (c.wantedDish === plate.dishId && Math.abs(plate.x - seat.x) <= 36) {
          // Customer grabs the dish!
          const dish = DISHES[plate.dishId];
          const patienceRatio = c.patience / c.maxPatience;
          const speedTip = patienceRatio > 0.6 ? 5000 : 0;

          state.combo += 1;
          if (state.combo > state.maxCombo) state.maxCombo = state.combo;
          const comboBonus = state.combo >= 3 ? 5000 : 0;

          const totalEarned = dish.price + speedTip + comboBonus;
          state.score += totalEarned;
          state.servedCount += 1;

          c.status = "eating";
          c.stateTimer = 1.25;
          c.eatenDish = plate.dishId;

          state.chefMood = "cheer";
          state.chefMoodTimer = 1.1;
          state.chefBounce = 1;

          // Animate plate hopping up to the dining counter
          state.grabbedPlates.push({
            dishId: plate.dishId,
            startX: plate.x,
            startY: plate.y,
            targetX: seat.x,
            targetY: 236,
            progress: 0,
            stayTimer: 1.05,
          });

          let sub = "";
          if (speedTip > 0 && comboBonus > 0) sub = "Nhanh + Combo!";
          else if (speedTip > 0) sub = "Thưởng nhanh +5k!";
          else if (comboBonus > 0) sub = `Combo x${state.combo} +5k!`;

          addFloatingText(seat.x, 112, `+${formatMoney(totalEarned)}`, "#1E8F62", sub);
          spawnSparkles(seat.x, 118, "#FF7E9D", 10);
          spawnSparkles(seat.x, 232, "#FFD15C", 6);

          if (state.combo >= 3) {
            showComboBadge(`🔥 Chuỗi x${state.combo} (+5k/đĩa)`);
          }

          sfx.serveHappy();
          state.plates.splice(i, 1);
          grabbed = true;
          break;
        }
      }

      if (!grabbed && plate.x > CANVAS_W + 52) {
        addFloatingText(CANVAS_W - 76, BELT_Y - 26, "Trôi qua mất~", "#9E6A43");
        state.plates.splice(i, 1);
      }
    }

    // Animate grabbed plates hopping onto the counter
    for (let i = state.grabbedPlates.length - 1; i >= 0; i--) {
      const gp = state.grabbedPlates[i];
      if (gp.progress < 1) {
        gp.progress = Math.min(1, gp.progress + dt * 4.5);
      } else {
        gp.stayTimer -= dt;
        if (gp.stayTimer <= 0) {
          state.grabbedPlates.splice(i, 1);
        }
      }
    }

    updateEffects(dt);
    updateHUD();
  }

  function updateEffects(dt) {
    for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
      const ft = state.floatingTexts[i];
      ft.y -= 34 * dt;
      ft.life -= dt;
      if (ft.life <= 0) state.floatingTexts.splice(i, 1);
    }

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 120 * dt;
      p.life -= dt;
      if (p.life <= 0) state.particles.splice(i, 1);
    }
  }

  // ===== Canvas Drawing Helpers =====
  function drawRoundRect(x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function drawBackground() {
    // Cozy warm cream restaurant wall
    const wallGrad = ctx.createLinearGradient(0, 0, 0, 230);
    wallGrad.addColorStop(0, "#FFF8EA");
    wallGrad.addColorStop(1, "#FBE8CA");
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, CANVAS_W, 230);

    // Shoji panoramic window with pastel blue sky & cherry blossom tree silhouettes
    drawRoundRect(136, 16, 770, 180, 12);
    const skyGrad = ctx.createLinearGradient(0, 16, 0, 196);
    skyGrad.addColorStop(0, "#D9F1FF");
    skyGrad.addColorStop(0.7, "#FDEEF4");
    skyGrad.addColorStop(1, "#FFE6D5");
    ctx.fillStyle = skyGrad;
    ctx.fill();

    // Soft clouds & pastel Mount Fuji silhouette in window
    ctx.save();
    drawRoundRect(136, 16, 770, 180, 12);
    ctx.clip();

    // Distant Mount Fuji
    ctx.fillStyle = "#C3DAF0";
    ctx.beginPath();
    ctx.moveTo(415, 198);
    ctx.lineTo(525, 92);
    ctx.lineTo(575, 92);
    ctx.lineTo(685, 198);
    ctx.closePath();
    ctx.fill();

    // Snow cap
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.moveTo(525, 92);
    ctx.lineTo(575, 92);
    ctx.lineTo(598, 118);
    ctx.lineTo(578, 112);
    ctx.lineTo(562, 123);
    ctx.lineTo(548, 112);
    ctx.lineTo(531, 121);
    ctx.lineTo(504, 117);
    ctx.closePath();
    ctx.fill();

    // Soft sakura boughs at window corners
    drawSakuraCluster(170, 38, 34);
    drawSakuraCluster(225, 24, 24);
    drawSakuraCluster(872, 36, 36);
    drawSakuraCluster(820, 26, 22);

    // Floating sakura petals outside window
    for (const p of state.sakuraPetals) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.fillStyle = "rgba(255, 168, 192, 0.85)";
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.58, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Subtle shoji lattice lines
    ctx.strokeStyle = "rgba(181, 128, 76, 0.35)";
    ctx.lineWidth = 2;
    for (let x = 232; x < 900; x += 96) {
      ctx.beginPath();
      ctx.moveTo(x, 16);
      ctx.lineTo(x, 196);
      ctx.stroke();
    }
    for (let y = 76; y < 196; y += 60) {
      ctx.beginPath();
      ctx.moveTo(136, y);
      ctx.lineTo(906, y);
      ctx.stroke();
    }
    ctx.restore();

    // Wooden window frame
    drawRoundRect(136, 16, 770, 180, 12);
    ctx.strokeStyle = "#A87040";
    ctx.lineWidth = 4;
    ctx.stroke();

    // Vertical wooden wall beams
    ctx.fillStyle = "#D69E64";
    ctx.fillRect(0, 0, 122, 226);
    ctx.fillStyle = "#C1854A";
    ctx.fillRect(118, 0, 8, 226);
    ctx.fillRect(916, 0, 44, 226);

    // Cute wooden menu plaque on right wall pillar
    drawRoundRect(923, 38, 28, 92, 6);
    ctx.fillStyle = "#FFF4DD";
    ctx.fill();
    ctx.strokeStyle = "#7A4B2A";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#A33B2E";
    ctx.font = "bold 12px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("寿", 937, 66);
    ctx.fillText("司", 937, 88);
    ctx.fillText("屋", 937, 110);

    // Swaying Japanese red lanterns (top-left & top-right edge)
    drawLantern(146, 0, Math.sin(state.elapsed * 1.9) * 0.06);
    drawLantern(900, 0, Math.sin(state.elapsed * 1.9 + 1.4) * 0.06);
  }

  function drawSakuraCluster(x, y, r) {
    ctx.fillStyle = "rgba(255, 190, 210, 0.72)";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.arc(x - r * 0.65, y + r * 0.25, r * 0.72, 0, Math.PI * 2);
    ctx.arc(x + r * 0.68, y + r * 0.2, r * 0.7, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(255, 220, 232, 0.8)";
    ctx.beginPath();
    ctx.arc(x - r * 0.2, y - r * 0.1, r * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawLantern(x, topY, tilt) {
    ctx.save();
    ctx.translate(x, topY);
    ctx.rotate(tilt);

    // Cord
    ctx.strokeStyle = "#5A3921";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 16);
    ctx.stroke();

    // Lantern glow
    const glow = ctx.createRadialGradient(0, 36, 4, 0, 36, 26);
    glow.addColorStop(0, "rgba(255, 225, 140, 0.45)");
    glow.addColorStop(1, "rgba(255, 140, 100, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 36, 26, 0, Math.PI * 2);
    ctx.fill();

    // Body
    ctx.fillStyle = "#F0564A";
    ctx.strokeStyle = "#6B241D";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 36, 13, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Ribs
    ctx.strokeStyle = "rgba(107, 36, 29, 0.4)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-11, 30);
    ctx.quadraticCurveTo(0, 33, 11, 30);
    ctx.moveTo(-12, 38);
    ctx.quadraticCurveTo(0, 41, 12, 38);
    ctx.stroke();

    // Caps
    ctx.fillStyle = "#4A2E22";
    drawRoundRect(-7, 16, 14, 5, 2);
    ctx.fill();
    drawRoundRect(-6, 52, 12, 5, 2);
    ctx.fill();

    ctx.restore();
  }

  function drawChefTram() {
    const cx = 62;
    const bounceY = Math.sin(state.chefBounce * Math.PI) * -9;
    const idleBob = Math.sin(state.elapsed * 2.8) * 2;
    const cy = 186 + bounceY + idleBob;

    // Kitchen hatch window behind Trâm
    drawRoundRect(16, 114, 92, 112, 12);
    ctx.fillStyle = "#FFF5E1";
    ctx.fill();
    ctx.strokeStyle = "#7A4B2A";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.save();
    drawRoundRect(18, 116, 88, 108, 10);
    ctx.clip();

    // Hair back
    ctx.fillStyle = "#4A2E2B";
    ctx.beginPath();
    ctx.arc(cx, cy - 12, 24, 0, Math.PI * 2);
    ctx.fill();

    // Chef coat
    ctx.fillStyle = "#FFFFFF";
    ctx.strokeStyle = "#4A2E22";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(cx - 25, cy + 44);
    ctx.quadraticCurveTo(cx - 24, cy + 12, cx, cy + 12);
    ctx.quadraticCurveTo(cx + 24, cy + 12, cx + 25, cy + 44);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Red collar trim
    ctx.strokeStyle = "#E85D5D";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(cx - 10, cy + 14);
    ctx.lineTo(cx, cy + 25);
    ctx.lineTo(cx + 10, cy + 14);
    ctx.stroke();

    // Side hair buns
    ctx.fillStyle = "#4A2E2B";
    ctx.strokeStyle = "#3A221C";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(cx - 22, cy - 28, 8, 0, Math.PI * 2);
    ctx.arc(cx + 22, cy - 28, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#FF8FA3";
    ctx.beginPath();
    ctx.arc(cx - 22, cy - 28, 3.2, 0, Math.PI * 2);
    ctx.arc(cx + 22, cy - 28, 3.2, 0, Math.PI * 2);
    ctx.fill();

    // Face
    ctx.fillStyle = "#FFE1C9";
    ctx.strokeStyle = "#4A2E22";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(cx, cy - 12, 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Bangs
    ctx.fillStyle = "#4A2E2B";
    ctx.beginPath();
    ctx.arc(cx, cy - 16, 21.5, Math.PI * 1.05, Math.PI * 1.95);
    ctx.lineTo(cx + 13, cy - 17);
    ctx.lineTo(cx + 5, cy - 22);
    ctx.lineTo(cx - 3, cy - 16);
    ctx.lineTo(cx - 12, cy - 22);
    ctx.closePath();
    ctx.fill();

    // Hachimaki headband
    ctx.fillStyle = "#FFFDF8";
    ctx.strokeStyle = "#4A2E22";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(cx - 20, cy - 24);
    ctx.quadraticCurveTo(cx, cy - 31, cx + 20, cy - 24);
    ctx.lineTo(cx + 19, cy - 19);
    ctx.quadraticCurveTo(cx, cy - 25, cx - 19, cy - 19);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#E85D5D";
    ctx.beginPath();
    ctx.arc(cx, cy - 24.5, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Blush
    ctx.fillStyle = "rgba(255, 145, 170, 0.72)";
    ctx.beginPath();
    ctx.ellipse(cx - 12, cy - 6, 4, 2.5, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 12, cy - 6, 4, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eyes & Mouth by mood
    ctx.strokeStyle = "#4A2E22";
    ctx.fillStyle = "#4A2E22";
    ctx.lineWidth = 2.2;
    ctx.lineCap = "round";

    if (state.chefMood === "cheer") {
      ctx.beginPath();
      ctx.arc(cx - 8, cy - 10, 3.5, Math.PI, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + 8, cy - 10, 3.5, Math.PI, 0);
      ctx.stroke();
      ctx.fillStyle = "#E85D5D";
      ctx.beginPath();
      ctx.arc(cx, cy - 4, 4.5, 0, Math.PI);
      ctx.fill();
    } else if (state.chefMood === "uhoh") {
      ctx.beginPath();
      ctx.arc(cx - 8, cy - 11, 2.5, 0, Math.PI * 2);
      ctx.arc(cx + 8, cy - 11, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, cy - 2, 3, Math.PI, 0);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(cx - 8, cy - 11, 2.4, 0, Math.PI * 2);
      ctx.arc(cx + 8, cy - 11, 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(cx - 8.8, cy - 12, 0.9, 0, Math.PI * 2);
      ctx.arc(cx + 7.2, cy - 12, 0.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, cy - 6, 4, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }

    ctx.restore();

    // Little nameplate "Bếp Trâm"
    drawRoundRect(24, 96, 76, 20, 7);
    ctx.fillStyle = "#E85D5D";
    ctx.fill();
    ctx.strokeStyle = "#6B241D";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "800 11px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("BẾP TRÂM", 62, 110);
  }

  function drawCustomerCharacter(seat) {
    const c = seat.customer;
    if (!c) return;

    const t = c.template;
    const x = seat.x;
    let slideY = 0;
    let alpha = 1;

    if (c.status === "entering") {
      // Bouncy pop up
      const p = c.enterProgress;
      const easeOutBack = 1 + 2.1 * Math.pow(p - 1, 3) + 1.1 * Math.pow(p - 1, 2);
      slideY = (1 - easeOutBack) * 72;
    } else if (c.status === "leaving_happy" || c.status === "leaving_angry") {
      const p = 1 - Math.max(0, c.stateTimer / (c.status === "leaving_happy" ? 0.45 : 0.95));
      slideY = p * 56;
      alpha = Math.max(0, 1 - p * 1.15);
    }

    const bob =
      c.status === "eating"
        ? Math.abs(Math.sin(state.elapsed * 12)) * -5
        : Math.sin(c.bobPhase) * 2.2;
    const headY = 152 + slideY + bob;

    ctx.save();
    ctx.globalAlpha = alpha;

    // Clip customer cleanly at dining counter top (y = 225)
    ctx.save();
    ctx.beginPath();
    ctx.rect(x - 75, 88, 150, 138);
    ctx.clip();

    // Hair back for long/special hair styles
    if (t.type === "schoolgirl") {
      ctx.fillStyle = t.hair;
      ctx.strokeStyle = "#4A2E22";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(x - 27, headY + 12, 9, 20, 0.25, 0, Math.PI * 2);
      ctx.ellipse(x + 27, headY + 12, 9, 20, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Yellow hair ties
      ctx.fillStyle = "#FFD15C";
      ctx.beginPath();
      ctx.arc(x - 22, headY - 3, 4.5, 0, Math.PI * 2);
      ctx.arc(x + 22, headY - 3, 4.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (t.type === "grandma") {
      ctx.fillStyle = t.hair;
      ctx.strokeStyle = "#6C7280";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, headY - 28, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Hairpin
      ctx.strokeStyle = "#E85D5D";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(x - 14, headY - 26);
      ctx.lineTo(x + 15, headY - 33);
      ctx.stroke();
      ctx.fillStyle = "#FFD15C";
      ctx.beginPath();
      ctx.arc(x + 15, headY - 33, 3.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (t.type === "artist") {
      ctx.fillStyle = t.hair;
      ctx.beginPath();
      ctx.arc(x, headY + 3, 28, 0, Math.PI * 2);
      ctx.fill();
    }

    // Shoulders / Outfit
    ctx.fillStyle = t.outfit;
    ctx.strokeStyle = "#4A2E22";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x - 36, headY + 80);
    ctx.quadraticCurveTo(x - 35, headY + 26, x, headY + 26);
    ctx.quadraticCurveTo(x + 35, headY + 26, x + 36, headY + 80);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Outfit collar detail
    if (t.type === "salaryman") {
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.moveTo(x - 11, headY + 27);
      ctx.lineTo(x, headY + 42);
      ctx.lineTo(x + 11, headY + 27);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#D94E4E";
      ctx.beginPath();
      ctx.moveTo(x, headY + 34);
      ctx.lineTo(x - 4, headY + 58);
      ctx.lineTo(x, headY + 65);
      ctx.lineTo(x + 4, headY + 58);
      ctx.closePath();
      ctx.fill();
    } else if (t.type === "shiba") {
      // Cute red kerchief
      ctx.fillStyle = t.collar;
      ctx.strokeStyle = "#4A2E22";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(x - 18, headY + 28);
      ctx.lineTo(x, headY + 46);
      ctx.lineTo(x + 18, headY + 28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.strokeStyle = t.collar;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x - 13, headY + 28);
      ctx.lineTo(x, headY + 42);
      ctx.lineTo(x + 13, headY + 28);
      ctx.stroke();
    }

    // Animal ears for Neko & Shiba
    if (t.type === "neko" || t.type === "shiba") {
      ctx.fillStyle = t.type === "shiba" ? t.skin : t.hair;
      ctx.strokeStyle = "#4A2E22";
      ctx.lineWidth = 2.2;
      // Left ear
      ctx.beginPath();
      ctx.moveTo(x - 22, headY - 12);
      ctx.lineTo(x - 26, headY - 35);
      ctx.lineTo(x - 6, headY - 23);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Right ear
      ctx.beginPath();
      ctx.moveTo(x + 22, headY - 12);
      ctx.lineTo(x + 26, headY - 35);
      ctx.lineTo(x + 6, headY - 23);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Inner pink ears
      ctx.fillStyle = "#FFAEC0";
      ctx.beginPath();
      ctx.moveTo(x - 19, headY - 15);
      ctx.lineTo(x - 22, headY - 29);
      ctx.lineTo(x - 10, headY - 22);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x + 19, headY - 15);
      ctx.lineTo(x + 22, headY - 29);
      ctx.lineTo(x + 10, headY - 22);
      ctx.closePath();
      ctx.fill();
    }

    // Head
    ctx.fillStyle = t.skin;
    ctx.strokeStyle = "#4A2E22";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(x, headY, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Shiba white face markings
    if (t.type === "shiba") {
      ctx.fillStyle = "#FFF5E4";
      ctx.beginPath();
      ctx.ellipse(x, headY + 10, 21, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FFF5E4";
      ctx.beginPath();
      ctx.ellipse(x - 9, headY - 10, 4, 2.5, 0, 0, Math.PI * 2);
      ctx.ellipse(x + 9, headY - 10, 4, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Hair top / bangs
      ctx.fillStyle = t.hair;
      ctx.beginPath();
      ctx.arc(x, headY - 4, 26.5, Math.PI * 1.02, Math.PI * 1.98);
      ctx.lineTo(x + 16, headY - 7);
      ctx.lineTo(x + 6, headY - 14);
      ctx.lineTo(x - 4, headY - 6);
      ctx.lineTo(x - 15, headY - 14);
      ctx.closePath();
      ctx.fill();
    }

    // Artist beret
    if (t.type === "artist") {
      ctx.fillStyle = "#62C3A5";
      ctx.strokeStyle = "#316856";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(x + 2, headY - 24, 23, 9, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + 4, headY - 32);
      ctx.lineTo(x + 6, headY - 37);
      ctx.stroke();
    }

    // Pink bow for Neko
    if (t.type === "neko") {
      ctx.fillStyle = "#FF6B81";
      ctx.strokeStyle = "#6B241D";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(x + 15, headY - 24, 6, 4, -0.4, 0, Math.PI * 2);
      ctx.ellipse(x + 22, headY - 19, 6, 4, 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Facial expressions
    const patienceRatio = c.patience / c.maxPatience;
    const isUrgent = c.status === "waiting" && patienceRatio < 0.3;
    const isHappy = c.status === "eating" || c.status === "leaving_happy";
    const isAngry = c.status === "leaving_angry";

    // Rosy cheeks
    ctx.fillStyle = isHappy
      ? "rgba(255, 118, 148, 0.8)"
      : "rgba(255, 152, 174, 0.55)";
    ctx.beginPath();
    ctx.ellipse(x - 14, headY + 7, 5, 3, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 14, headY + 7, 5, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#4A2E22";
    ctx.fillStyle = "#4A2E22";
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";

    if (isHappy) {
      // Happy curved ^ ^ eyes
      ctx.beginPath();
      ctx.arc(x - 9, headY + 1, 4.2, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + 9, headY + 1, 4.2, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();

      // Big joyful mouth
      ctx.fillStyle = "#E85D5D";
      ctx.beginPath();
      ctx.arc(x, headY + 8, 5.5, 0, Math.PI);
      ctx.fill();
      ctx.stroke();
    } else if (isAngry) {
      // Upset > < eyes & frown
      ctx.beginPath();
      ctx.moveTo(x - 13, headY - 4);
      ctx.lineTo(x - 6, headY);
      ctx.lineTo(x - 13, headY + 3);
      ctx.moveTo(x + 13, headY - 4);
      ctx.lineTo(x + 6, headY);
      ctx.lineTo(x + 13, headY + 3);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(x, headY + 14, 5, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    } else {
      // Normal or blinking eyes
      if (c.isBlinking) {
        ctx.beginPath();
        ctx.moveTo(x - 12, headY + 1);
        ctx.lineTo(x - 6, headY + 1);
        ctx.moveTo(x + 6, headY + 1);
        ctx.lineTo(x + 12, headY + 1);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(x - 9, headY + 1, 3, 0, Math.PI * 2);
        ctx.arc(x + 9, headY + 1, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.arc(x - 10, headY, 1.1, 0, Math.PI * 2);
        ctx.arc(x + 8, headY, 1.1, 0, Math.PI * 2);
        ctx.fill();
      }

      if (isUrgent) {
        // Worried brows + pouting mouth + sweat drop
        ctx.beginPath();
        ctx.moveTo(x - 13, headY - 7);
        ctx.lineTo(x - 6, headY - 5);
        ctx.moveTo(x + 13, headY - 7);
        ctx.lineTo(x + 6, headY - 5);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(x, headY + 13, 4, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();

        // Sweat drop
        ctx.fillStyle = "#6EC6FF";
        ctx.strokeStyle = "#2E7DB5";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(x + 21, headY - 12);
        ctx.quadraticCurveTo(x + 25, headY - 4, x + 21, headY - 2);
        ctx.quadraticCurveTo(x + 17, headY - 4, x + 21, headY - 12);
        ctx.fill();
        ctx.stroke();
      } else {
        // Cute smile (or shiba snout)
        if (t.type === "shiba") {
          ctx.fillStyle = "#4A2E22";
          ctx.beginPath();
          ctx.ellipse(x, headY + 6, 3.2, 2.2, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(x - 3, headY + 9, 3, 0, Math.PI * 0.85);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(x + 3, headY + 9, 3, Math.PI * 0.15, Math.PI);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(x, headY + 7, 4.5, 0.15 * Math.PI, 0.85 * Math.PI);
          ctx.stroke();
        }
      }
    }

    // Glasses for Salaryman
    if (t.type === "salaryman") {
      ctx.strokeStyle = "#3B3331";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(x - 9, headY + 1, 6.2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + 9, headY + 1, 6.2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - 2.8, headY + 1);
      ctx.lineTo(x + 2.8, headY + 1);
      ctx.stroke();
    }

    // Happy hands raised when eating
    if (isHappy) {
      ctx.fillStyle = t.skin;
      ctx.strokeStyle = "#4A2E22";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x - 25, headY + 36, 7, 0, Math.PI * 2);
      ctx.arc(x + 25, headY + 36, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore(); // end counter clip

    // Thought bubble above customer when waiting/entering
    if (c.status === "waiting" || c.status === "entering") {
      drawOrderBubble(seat, c);
    } else if (c.status === "eating") {
      drawHappyBubble(seat.x, 54);
    }

    ctx.restore();
  }

  function drawOrderBubble(seat, c) {
    const bw = 128;
    const bh = 82;
    const bx = seat.x - bw / 2;
    const by = 12;
    const ratio = Math.max(0, Math.min(1, c.patience / c.maxPatience));
    const dish = DISHES[c.wantedDish];

    // Gentle shake when patience is critical
    const shakeX = ratio < 0.25 ? Math.sin(state.elapsed * 32) * 2.2 : 0;

    ctx.save();
    ctx.translate(shakeX, 0);

    // Drop shadow
    drawRoundRect(bx + 2, by + 4, bw, bh, 16);
    ctx.fillStyle = "rgba(90, 50, 20, 0.14)";
    ctx.fill();

    // Bubble tail
    ctx.fillStyle = "#FFFDF9";
    ctx.strokeStyle = ratio < 0.25 ? "#D94444" : "#7A4B2A";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(seat.x - 9, by + bh - 2);
    ctx.lineTo(seat.x, by + bh + 12);
    ctx.lineTo(seat.x + 9, by + bh - 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Bubble box
    drawRoundRect(bx, by, bw, bh, 16);
    ctx.fillStyle = ratio < 0.25 ? "#FFF2F2" : "#FFFDF9";
    ctx.fill();
    ctx.stroke();

    // Cover tail seam
    ctx.fillStyle = ratio < 0.25 ? "#FFF2F2" : "#FFFDF9";
    ctx.fillRect(seat.x - 8, by + bh - 4, 16, 4);

    // Draw wanted sushi dish cleanly inside bubble
    drawSushiDish(c.wantedDish, seat.x, by + 35, 0.88, false);

    // Short readable dish name
    ctx.fillStyle = "#5B321F";
    ctx.font = "800 12px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(dish.name, seat.x, by + 63);

    // Patience progress bar
    const barW = bw - 22;
    const barH = 8.5;
    const barX = bx + 11;
    const barY = by + 69;

    drawRoundRect(barX, barY, barW, barH, 5);
    ctx.fillStyle = "#EDE0CE";
    ctx.fill();

    let barColor = "#42C488";
    if (ratio < 0.3) barColor = "#E84A4A";
    else if (ratio < 0.58) barColor = "#F5A631";

    if (ratio > 0) {
      drawRoundRect(barX, barY, Math.max(6, barW * ratio), barH, 5);
      ctx.fillStyle = barColor;
      ctx.fill();
    }

    drawRoundRect(barX, barY, barW, barH, 5);
    ctx.strokeStyle = "#7A4B2A";
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.restore();
  }

  function drawHappyBubble(x, y) {
    ctx.save();
    drawRoundRect(x - 42, y - 16, 84, 34, 14);
    ctx.fillStyle = "#FFF0F4";
    ctx.fill();
    ctx.strokeStyle = "#E85D78";
    ctx.lineWidth = 2.2;
    ctx.stroke();

    ctx.fillStyle = "#C93654";
    ctx.font = "800 13px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Ngon quá! ♥", x, y + 5);
    ctx.restore();
  }

  function drawCounterAndBelt() {
    // Dining counter ledge (y = 224 .. 252)
    const counterGrad = ctx.createLinearGradient(0, 224, 0, 252);
    counterGrad.addColorStop(0, "#F9D9AA");
    counterGrad.addColorStop(1, "#E5B474");
    ctx.fillStyle = counterGrad;
    ctx.fillRect(0, 224, CANVAS_W, 28);

    // Counter top highlight & border
    ctx.fillStyle = "#FFF1D6";
    ctx.fillRect(0, 224, CANVAS_W, 3);
    ctx.fillStyle = "#7A4B2A";
    ctx.fillRect(0, 223, CANVAS_W, 3);

    // Cute green Japanese tea cups & wooden chopstick rests at each seat
    for (const sx of SEAT_X) {
      // Subtle placemat
      drawRoundRect(sx - 44, 229, 88, 17, 6);
      ctx.fillStyle = "rgba(182, 114, 56, 0.22)";
      ctx.fill();

      // Tiny matcha teacup
      ctx.fillStyle = "#6BB38E";
      ctx.strokeStyle = "#3A5F4C";
      ctx.lineWidth = 1.6;
      drawRoundRect(sx + 48, 227, 13, 14, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#A9E0A4";
      ctx.fillRect(sx + 50, 229, 9, 3);
    }

    // Conveyor Belt Housing (y = 252 .. 340)
    // Top metal rail
    ctx.fillStyle = "#7A4B2A";
    ctx.fillRect(0, 250, CANVAS_W, 3);
    const railGrad = ctx.createLinearGradient(0, 253, 0, 263);
    railGrad.addColorStop(0, "#D8DEE6");
    railGrad.addColorStop(1, "#9EA8B5");
    ctx.fillStyle = railGrad;
    ctx.fillRect(0, 253, CANVAS_W, 10);

    // Belt moving surface
    const beltGrad = ctx.createLinearGradient(0, 263, 0, 329);
    beltGrad.addColorStop(0, "#4B4749");
    beltGrad.addColorStop(0.5, "#5C5659");
    beltGrad.addColorStop(1, "#3E3A3C");
    ctx.fillStyle = beltGrad;
    ctx.fillRect(0, 263, CANVAS_W, 66);

    // Animated conveyor slats moving LEFT -> RIGHT
    const step = 44;
    for (let x = -step + state.beltOffset; x < CANVAS_W + step; x += step) {
      // Crescent-style kaiten slat highlight
      ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
      drawRoundRect(x, 268, 34, 56, 8);
      ctx.fill();

      ctx.strokeStyle = "rgba(25, 20, 22, 0.45)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 39, 264);
      ctx.lineTo(x + 39, 328);
      ctx.stroke();

      // Subtle directional chevron (->)
      ctx.strokeStyle = "rgba(255, 228, 178, 0.2)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 14, 290);
      ctx.lineTo(x + 21, 296);
      ctx.lineTo(x + 14, 302);
      ctx.stroke();
    }

    // Bottom metal rail
    const bottomRailGrad = ctx.createLinearGradient(0, 329, 0, 340);
    bottomRailGrad.addColorStop(0, "#E5EAF0");
    bottomRailGrad.addColorStop(1, "#9BA5B2");
    ctx.fillStyle = bottomRailGrad;
    ctx.fillRect(0, 329, CANVAS_W, 11);
    ctx.fillStyle = "#5A3921";
    ctx.fillRect(0, 339, CANVAS_W, 3);

    // Lower front counter woodwork (y = 342 .. 365)
    ctx.fillStyle = "#D4985A";
    ctx.fillRect(0, 342, CANVAS_W, 24);
    ctx.strokeStyle = "#B3773C";
    ctx.lineWidth = 2;
    for (let x = 40; x < CANVAS_W; x += 60) {
      ctx.beginPath();
      ctx.moveTo(x, 342);
      ctx.lineTo(x, 365);
      ctx.stroke();
    }
  }

  function drawBeltEntranceGate() {
    // Cute wooden arch on the left where Trâm sends sushi plates out
    ctx.save();
    drawRoundRect(-8, 244, 72, 102, 14);
    ctx.fillStyle = "#C94848";
    ctx.fill();
    ctx.strokeStyle = "#6B241D";
    ctx.lineWidth = 3;
    ctx.stroke();

    // Inner dark tunnel opening
    drawRoundRect(20, 261, 44, 70, 8);
    ctx.fillStyle = "#3A221B";
    ctx.fill();

    // Mini cream noren cloth hanging over tunnel
    for (let i = 0; i < 2; i++) {
      drawRoundRect(23 + i * 20, 260, 18, 20, 4);
      ctx.fillStyle = "#FFF4E0";
      ctx.fill();
      ctx.strokeStyle = "#7A4B2A";
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }

    // Queue indicator badge if plates are waiting to enter
    if (state.pendingPlates.length > 0) {
      ctx.fillStyle = "#FFD15C";
      ctx.strokeStyle = "#7A4B2A";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(54, 254, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#5A2B07";
      ctx.font = "800 11px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`+${state.pendingPlates.length}`, 54, 258);
    }

    ctx.restore();
  }

  function drawSushiDish(dishId, x, y, scale = 1, withPlate = true) {
    const dish = DISHES[dishId];
    if (!dish) return;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    if (withPlate) {
      // Soft shadow on belt
      ctx.fillStyle = "rgba(0, 0, 0, 0.24)";
      ctx.beginPath();
      ctx.ellipse(2, 14, 33, 13, 0, 0, Math.PI * 2);
      ctx.fill();

      // Colored ceramic kaiten-zushi plate
      ctx.fillStyle = dish.plateColor;
      ctx.strokeStyle = dish.plateRim;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(0, 9, 32, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Cream inner plate center
      ctx.fillStyle = "#FFFBF2";
      ctx.beginPath();
      ctx.ellipse(0, 8, 23, 8.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    if (dishId === "onigiri") {
      // Plump Japanese Onigiri
      ctx.fillStyle = "#FFFFFF";
      ctx.strokeStyle = "#4A2E22";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.bezierCurveTo(10, -18, 21, 0, 19, 8);
      ctx.bezierCurveTo(17, 13, -17, 13, -19, 8);
      ctx.bezierCurveTo(-21, 0, -10, -18, 0, -18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Nori seaweed wrapper at bottom
      drawRoundRect(-10, -1, 20, 13, 3);
      ctx.fillStyle = "#224231";
      ctx.fill();
      ctx.strokeStyle = "#12241A";
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Cute kawaii tiny eyes & cheeks on rice
      ctx.fillStyle = "#4A2E22";
      ctx.beginPath();
      ctx.arc(-5, -7, 1.5, 0, Math.PI * 2);
      ctx.arc(5, -7, 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FFA3B8";
      ctx.beginPath();
      ctx.arc(-8.5, -4.5, 2, 0, Math.PI * 2);
      ctx.arc(8.5, -4.5, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#4A2E22";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, -5, 2.2, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.stroke();
    } else if (dishId === "salmon_sushi") {
      // Rice bed
      ctx.fillStyle = "#FFFFFF";
      ctx.strokeStyle = "#4A2E22";
      ctx.lineWidth = 2.3;
      ctx.beginPath();
      ctx.ellipse(0, 4, 17, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Glossy salmon slice on top
      ctx.fillStyle = "#FF784F";
      ctx.beginPath();
      ctx.moveTo(-21, 1);
      ctx.bezierCurveTo(-18, -14, 18, -14, 21, 1);
      ctx.bezierCurveTo(13, 6, -13, 6, -21, 1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // White marbling stripes
      ctx.strokeStyle = "#FFE6DA";
      ctx.lineWidth = 2.4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-11, -7);
      ctx.lineTo(-6, 1);
      ctx.moveTo(-1, -9);
      ctx.lineTo(4, 1);
      ctx.moveTo(9, -7);
      ctx.lineTo(13, 0);
      ctx.stroke();
    } else if (dishId === "shrimp_sushi") {
      // Rice bed
      ctx.fillStyle = "#FFFFFF";
      ctx.strokeStyle = "#4A2E22";
      ctx.lineWidth = 2.3;
      ctx.beginPath();
      ctx.ellipse(-2, 4, 16, 8.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Red forked shrimp tail
      ctx.fillStyle = "#E84A5F";
      ctx.strokeStyle = "#4A2E22";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(14, 0);
      ctx.lineTo(25, -8);
      ctx.lineTo(23, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(14, 2);
      ctx.lineTo(25, 7);
      ctx.lineTo(18, 9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Ebi shrimp body
      ctx.fillStyle = "#FF9270";
      ctx.beginPath();
      ctx.moveTo(-20, 1);
      ctx.bezierCurveTo(-15, -13, 12, -13, 18, 1);
      ctx.bezierCurveTo(9, 6, -10, 6, -20, 1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // White shrimp stripes
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 2.6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-9, -7);
      ctx.lineTo(-6, 1);
      ctx.moveTo(1, -8);
      ctx.lineTo(3, 1);
      ctx.moveTo(10, -5);
      ctx.lineTo(11, 1);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawPlates() {
    // Belt plates
    for (const plate of state.plates) {
      const gentleY = plate.y + Math.sin(plate.wobble) * 0.8;
      drawSushiDish(plate.dishId, plate.x, gentleY, 1, true);
    }

    // Grabbed plates hopping onto the counter
    for (const gp of state.grabbedPlates) {
      const t = gp.progress;
      const x = gp.startX + (gp.targetX - gp.startX) * t;
      const arc = Math.sin(t * Math.PI) * -28;
      const y = gp.startY + (gp.targetY - gp.startY) * t + arc;
      const scale = 1 - t * 0.22;
      drawSushiDish(gp.dishId, x, y, scale, true);
    }
  }

  function drawParticlesAndText() {
    for (const p of state.particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.fillStyle = p.color;

      if (p.shape === "heart") {
        const s = p.size * 0.9;
        ctx.beginPath();
        ctx.moveTo(0, s);
        ctx.bezierCurveTo(-s * 1.4, -s * 0.4, -s * 0.6, -s * 1.4, 0, -s * 0.4);
        ctx.bezierCurveTo(s * 0.6, -s * 1.4, s * 1.4, -s * 0.4, 0, s);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    for (const ft of state.floatingTexts) {
      const alpha = Math.min(1, ft.life / 0.45);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.textAlign = "center";

      ctx.font = "900 18px sans-serif";
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#FFFFFF";
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);

      if (ft.subtext) {
        ctx.font = "800 12px sans-serif";
        ctx.lineWidth = 3;
        ctx.strokeStyle = "#FFFFFF";
        ctx.strokeText(ft.subtext, ft.x, ft.y + 16);
        ctx.fillStyle = "#D97B0B";
        ctx.fillText(ft.subtext, ft.x, ft.y + 16);
      }
      ctx.restore();
    }
  }

  function render() {
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    drawBackground();
    drawChefTram();

    for (const seat of state.seats) {
      drawCustomerCharacter(seat);
    }

    drawCounterAndBelt();
    drawPlates();
    drawBeltEntranceGate();
    drawParticlesAndText();
  }

  // ===== Main Loop =====
  let lastTime = performance.now();
  function gameLoop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    update(dt);
    render();
    requestAnimationFrame(gameLoop);
  }

  // ===== Event Listeners =====
  ingredientBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      selectIngredient(btn.dataset.ingredient);
    });
  });

  slotEls.forEach((slotEl, idx) => {
    slotEl.addEventListener("click", () => {
      removeIngredientSlot(idx);
    });
  });

  serveBtn.addEventListener("click", placeOnBelt);
  resetBtn.addEventListener("click", resetPrep);
  startBtn.addEventListener("click", startGame);
  restartBtn.addEventListener("click", startGame);

  soundToggleBtn.addEventListener("click", () => {
    sfx.enabled = !sfx.enabled;
    soundOnIcon.hidden = !sfx.enabled;
    soundOffIcon.hidden = sfx.enabled;
    if (sfx.enabled) sfx.pop();
  });

  window.addEventListener("keydown", (e) => {
    if (e.repeat) return;
    if (state.mode !== "playing") {
      if (e.key === "Enter" && (startOverlay.classList.contains("visible") || endOverlay.classList.contains("visible"))) {
        startGame();
      }
      return;
    }

    switch (e.key) {
      case "1":
        selectIngredient("rice");
        break;
      case "2":
        selectIngredient("seaweed");
        break;
      case "3":
        selectIngredient("salmon");
        break;
      case "4":
        selectIngredient("shrimp");
        break;
      case " ":
      case "Enter":
        if (state.assembledDish) {
          e.preventDefault();
          placeOnBelt();
        }
        break;
      case "Backspace":
      case "Escape":
      case "r":
      case "R":
        resetPrep();
        break;
      default:
        break;
    }
  });

  window.addEventListener("resize", setupCanvasHiDPI);

  // ===== Boot =====
  setupCanvasHiDPI();
  seedDemoPlates();
  updateHUD();
  updateKitchenUI();
  requestAnimationFrame(gameLoop);
})();
