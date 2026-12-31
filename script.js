
const starCanvas = document.getElementById("stars");
const fireCanvas = document.getElementById("fireworks");

const starCtx = starCanvas.getContext("2d");
const fireCtx = fireCanvas.getContext("2d");

const screens = document.querySelectorAll(".screen");

let stars = [];
let fireworks = [];
let heartParticles = [];

let musicOn = false;
let audioContext = null;
let musicTimer = null;
let fireworkTimer = null;

let heartStarted = false;
let heartProgress = 0;
let lastGlitter = 0;

const HEART_RED = "#ff1744";

// CANVAS

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 1.25);

  [starCanvas, fireCanvas].forEach(canvas => {
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";

    canvas.getContext("2d").setTransform(dpr, 0, 0, dpr, 0, 0);
  });

  createStars();
  if (heartStarted) createHeartParticles();
}

function createStars() {
  stars = [];

  for (let i = 0; i < 95; i++) {
    stars.push({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      size: Math.random() * 1.4 + 0.3,
      alpha: Math.random() * 6,
      speed: Math.random() * 0.02 + 0.005
    });
  }
}

function animateStars() {
  if (!document.hidden) {
    starCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    starCtx.shadowBlur = 0;

    stars.forEach(s => {
      s.alpha += s.speed;

      starCtx.beginPath();
      starCtx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      starCtx.fillStyle =
        `rgba(244,220,255,${0.2 + Math.abs(Math.sin(s.alpha)) * 0.8})`;
      starCtx.fill();

      s.y -= 0.04;
      if (s.y < 0) s.y = window.innerHeight;
    });
  }

  requestAnimationFrame(animateStars);
}

// FIREWORKS

function createFirework(x, y) {
  const colors = ["#ffb5e8", "#d6a0ff", "#ffe7ae", "#ffffff", "#a8d8ff"];

  for (let i = 0; i < 38; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 3.5 + 1;

    fireworks.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      alpha: 1,
      color: colors[Math.floor(Math.random() * colors.length)],
      size: Math.random() * 2 + 1
    });
  }
}

function startFireworks() {
  stopFireworks();

  createFirework(window.innerWidth / 2, window.innerHeight * 0.3);

  fireworkTimer = setInterval(() => {
    createFirework(
      Math.random() * window.innerWidth,
      Math.random() * window.innerHeight * 0.55
    );
  }, 1000);
}

function stopFireworks() {
  clearInterval(fireworkTimer);
  fireworkTimer = null;
  fireworks = [];
}

// RED HEART

function createHeartParticles() {
  heartParticles = [];

  const scale = Math.min(window.innerWidth, window.innerHeight) * 0.012;
  const centerX = window.innerWidth / 2;
  const centerY = window.innerHeight * 0.48;

  for (let t = 0; t < Math.PI * 2; t += 0.025) {
    const x = 16 * Math.pow(Math.sin(t), 3);

    const y =
      13 * Math.cos(t)
      - 5 * Math.cos(2 * t)
      - 2 * Math.cos(3 * t)
      - Math.cos(4 * t);

    heartParticles.push({
      x: centerX + x * scale,
      y: centerY - y * scale,
      delay: (t / (Math.PI * 2)) * 100,
      size: Math.random() * 2.2 + 1,
      twinkle: Math.random() * 6,
      color: Math.random() > 0.5 ? "#ff1744" : "#ff4569"
    });
  }
}

function startHeartAnimation() {
  heartStarted = true;
  heartProgress = 0;
  lastGlitter = 0;
  createHeartParticles();
}

function animateHeart() {
  heartProgress += 1.5;

  heartParticles.forEach(p => {
    const visible = heartProgress - p.delay;
    if (visible <= 0) return;

    const alpha = Math.min(1, visible / 22);
    const pulse = 1 + Math.sin(Date.now() * 0.004 + p.twinkle) * 0.3;

    fireCtx.globalAlpha = alpha;
    fireCtx.beginPath();
    fireCtx.arc(p.x, p.y, p.size * pulse, 0, Math.PI * 2);
    fireCtx.fillStyle = p.color;
    fireCtx.shadowBlur = 9;
    fireCtx.shadowColor = HEART_RED;
    fireCtx.fill();
  });

  fireCtx.globalAlpha = 1;
  fireCtx.shadowBlur = 0;

  if (heartProgress > 100 && Date.now() - lastGlitter > 100) {
    lastGlitter = Date.now();

    for (let i = 0; i < 2; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 120 + Math.random() * 80;

      const x = window.innerWidth / 2 + Math.cos(angle) * radius;
      const y = window.innerHeight * 0.48 + Math.sin(angle) * radius;

      fireCtx.beginPath();
      fireCtx.arc(x, y, Math.random() * 1.8 + 0.5, 0, Math.PI * 2);
      fireCtx.fillStyle = Math.random() > 0.5 ? "#fff1c9" : "#ff4569";
      fireCtx.shadowBlur = 7;
      fireCtx.shadowColor = HEART_RED;
      fireCtx.fill();
    }
  }
}

function animateFireworks() {
  if (!document.hidden) {
    const effectsActive = fireworks.length > 0 || heartStarted;

    if (effectsActive) {
      fireCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      fireCtx.shadowBlur = 0;

      fireworks = fireworks.filter(p => p.alpha > 0.02);

      fireworks.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.025;
        p.vx *= 0.99;
        p.alpha -= 0.015;

        fireCtx.globalAlpha = p.alpha;
        fireCtx.beginPath();
        fireCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        fireCtx.fillStyle = p.color;
        fireCtx.shadowBlur = 5;
        fireCtx.shadowColor = p.color;
        fireCtx.fill();
      });

      fireCtx.globalAlpha = 1;
      fireCtx.shadowBlur = 0;

      if (heartStarted) animateHeart();
    }
  }

  requestAnimationFrame(animateFireworks);
}

// NAVIGATION

function showScreen(id) {
  screens.forEach(s => s.classList.remove("active"));

  const next = document.getElementById(id);
  if (!next) return;

  next.scrollTop = 0;
  next.classList.add("active");

  heartStarted = false;
  stopFireworks();

  fireCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);

  if (id === "fireworksScreen") {
    startFireworks();
  }

  if (id === "final") {
    startHeartAnimation();

    const response = document.getElementById("feedbackResponse");

    if (response) {
      response.textContent = "";
      response.classList.remove("show");
    }
  }
}

function startExperience() {
  showScreen("message");
  if (!musicOn) toggleMusic();
}

function restartExperience() {
  heartStarted = false;
  stopFireworks();
  showScreen("intro");
}

// COPY ANSWER WITH BACKUP

async function copyAnswer(message) {
  // First try modern clipboard.
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(message);
      return true;
    }
  } catch (error) {
    console.log("Modern clipboard unavailable. Trying backup.");
  }

  // Backup method for browsers where clipboard API is unavailable.
  try {
    const textarea = document.createElement("textarea");

    textarea.value = message;
    textarea.style.position = "fixed";
    textarea.style.left = "-9999px";
    textarea.style.top = "0";

    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();

    const copied = document.execCommand("copy");

    textarea.remove();

    if (copied) return true;

  } catch (error) {
    console.log("Backup clipboard failed.");
  }

  return false;
}

// HONEST ANSWER TO INSTAGRAM

async function sendHonestAnswer() {
  const input = document.getElementById("honestAnswer");
  const response = document.getElementById("feedbackResponse");

  if (!input || !response) return;

  const answer = input.value.trim();

  if (!answer) {
    response.textContent = "Please write your honest answer first ❤️";
    return;
  }

  const message =
    "Hey Rohit! ❤️ Here's my honest answer about your New Year surprise:\n\n" +
    answer;

  // Open Instagram immediately during the button click.
  const instagramTab = window.open(
    "https://ig.me/m/_rohit_1949",
    "_blank"
  );

  response.textContent = "Preparing your answer... ❤️";

  const copied = await copyAnswer(message);

  if (copied) {
    response.textContent =
      "Your answer is copied! Go to Instagram, open Rohit's DM, paste and send ❤️";
  } else {
    response.textContent =
      "Automatic copy didn't work. Your answer is below so you can copy it manually ❤️";

    const manualCopy = document.createElement("textarea");

    manualCopy.value = message;
    manualCopy.rows = 5;
    manualCopy.style.width = "100%";
    manualCopy.style.marginTop = "12px";
    manualCopy.style.padding = "12px";
    manualCopy.style.borderRadius = "12px";

    response.appendChild(document.createElement("br"));
    response.appendChild(manualCopy);

    manualCopy.focus();
    manualCopy.select();
  }

  if (!instagramTab) {
    response.textContent +=
      " If Instagram didn't open, visit instagram.com and message @_rohit_1949.";
  }
}

// MUSIC

function toggleMusic() {
  const button = document.getElementById("musicBtn");

  if (musicOn) {
    musicOn = false;
    clearInterval(musicTimer);

    if (audioContext) audioContext.suspend();

    button.textContent = "♫ Music OFF";
    return;
  }

  try {
    if (!audioContext) {
      const AudioClass = window.AudioContext || window.webkitAudioContext;
      audioContext = new AudioClass();
    }

    audioContext.resume();
    musicOn = true;
    button.textContent = "♫ Music ON";

    const melody = [
      261.63, 329.63, 392, 329.63,
      293.66, 349.23, 440, 349.23,
      261.63, 329.63, 392, 440,
      392, 329.63, 293.66, 261.63
    ];

    let index = 0;

    function playSoftNote() {
      if (!musicOn || audioContext.state !== "running") return;

      const now = audioContext.currentTime;
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();

      oscillator.type = "sine";
      oscillator.frequency.value = melody[index % melody.length];

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.012, now + 0.5);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 3);

      oscillator.connect(gain);
      gain.connect(audioContext.destination);

      oscillator.start(now);
      oscillator.stop(now + 3.1);

      index++;
    }

    playSoftNote();
    musicTimer = setInterval(playSoftNote, 1100);

  } catch (error) {
    console.error("Audio error:", error);
    button.textContent = "Music unavailable";
  }
}

// INITIALIZE

document.getElementById("musicBtn").addEventListener("click", toggleMusic);

window.addEventListener("resize", resizeCanvas);

resizeCanvas();
animateStars();
animateFireworks();
