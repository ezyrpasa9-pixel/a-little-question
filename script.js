const noMessages = [
  "Think again? 🥺",
  "Are you really sure? 😭",
  "I'll ask one more time… pretty please? 💗",
  "Hehe, maybe give that YES button a chance? 🥹"
];

const noButton = document.getElementById("no");
const yesButton = document.getElementById("yes");
const buttons = document.getElementById("buttons");
const message = document.getElementById("message");
const success = document.getElementById("success");
const question = document.querySelector(".question");
const card = document.querySelector(".card");
const musicToggle = document.getElementById("music-toggle");
let attempts = 0;

function addAmbientHearts() {
  const container = document.querySelector(".ambient-hearts");
  const heartCount = window.matchMedia("(max-width: 520px)").matches ? 9 : 15;

  for (let index = 0; index < heartCount; index += 1) {
    const heart = document.createElement("span");
    heart.className = "ambient-heart";
    heart.textContent = index % 3 === 0 ? "♡" : "♥";
    heart.style.left = `${Math.random() * 100}%`;
    heart.style.setProperty("--size", `${12 + Math.random() * 13}px`);
    heart.style.setProperty("--duration", `${13 + Math.random() * 12}s`);
    heart.style.setProperty("--delay", `${-Math.random() * 24}s`);
    container.append(heart);
  }
}

function moveNoButton() {
  const distanceX = 28 + Math.random() * 22;
  const distanceY = 12 + Math.random() * 18;
  const directionX = Math.random() < 0.5 ? -1 : 1;
  const directionY = Math.random() < 0.5 ? -1 : 1;

  noButton.style.setProperty("--move-x", `${distanceX * directionX}px`);
  noButton.style.setProperty("--move-y", `${distanceY * directionY}px`);
}

function celebrate() {
  const container = document.getElementById("celebration");
  const hearts = ["💗", "💕", "♡", "💖", "♥"];

  card.classList.add("is-celebrating");
  for (let index = 0; index < 36; index += 1) {
    const heart = document.createElement("span");
    heart.className = "celebration-heart";
    heart.textContent = hearts[index % hearts.length];
    heart.style.setProperty("--left", `${Math.random() * 100}%`);
    heart.style.setProperty("--sway", `${Math.round(Math.random() * 140 - 70)}px`);
    heart.style.setProperty("--heart-size", `${14 + Math.random() * 22}px`);
    heart.style.setProperty("--heart-duration", `${2 + Math.random() * 1.8}s`);
    container.append(heart);
    window.setTimeout(() => heart.remove(), 4000);
  }
}

noButton.addEventListener("click", () => {
  message.textContent = noMessages[attempts % noMessages.length];
  attempts += 1;
  if (attempts >= 3) moveNoButton();
});

yesButton.addEventListener("click", () => {
  buttons.hidden = true;
  message.textContent = "";
  success.classList.add("is-visible");
  question.textContent = "You said YES!! 💞";
  celebrate();
});

function createMusic() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return null;

  const context = new AudioContext();
  const master = context.createGain();
  master.gain.value = 0.035;
  master.connect(context.destination);

  const notes = [261.63, 329.63, 392, 329.63, 293.66, 349.23, 440, 349.23];
  let noteIndex = 0;
  const playNote = () => {
    if (context.state !== "running") return;
    const oscillator = context.createOscillator();
    const volume = context.createGain();
    const start = context.currentTime;
    oscillator.type = "sine";
    oscillator.frequency.value = notes[noteIndex % notes.length];
    volume.gain.setValueAtTime(0, start);
    volume.gain.linearRampToValueAtTime(0.65, start + 0.04);
    volume.gain.exponentialRampToValueAtTime(0.001, start + 1.1);
    oscillator.connect(volume);
    volume.connect(master);
    oscillator.start(start);
    oscillator.stop(start + 1.15);
    noteIndex += 1;
  };

  return { context, playNote };
}

let music = null;
let musicTimer = null;
musicToggle.addEventListener("click", async () => {
  if (!music) music = createMusic();
  if (!music) {
    musicToggle.disabled = true;
    musicToggle.setAttribute("aria-label", "Background music is not supported in this browser");
    musicToggle.querySelector(".music-toggle__label").textContent = "Music unavailable";
    return;
  }

  if (music.context.state === "running") {
    window.clearInterval(musicTimer);
    await music.context.suspend();
    musicToggle.setAttribute("aria-pressed", "false");
    musicToggle.setAttribute("aria-label", "Turn on gentle background music");
    musicToggle.querySelector(".music-toggle__label").textContent = "Music off";
    return;
  }

  await music.context.resume();
  music.playNote();
  musicTimer = window.setInterval(music.playNote, 850);
  musicToggle.setAttribute("aria-pressed", "true");
  musicToggle.setAttribute("aria-label", "Turn off gentle background music");
  musicToggle.querySelector(".music-toggle__label").textContent = "Music on";
});

addAmbientHearts();
