/* ============================================================
   ABEL'S QUEST - TRUE PIXEL GAME LOGIC
   ============================================================ */

const MKEY = "bgm_playing";
let audio = document.getElementById("bgm");
let isPlaying = false;

// ── 1. AUDIO WIDGET, PIXELTIFY & AUTOPLAY HACK ──
function initAudio() {
  if (sessionStorage.getItem(MKEY) === "true") {
    playMusic();
  } else {
    updateAllUI(); // Pastikan UI sesuai status awal (Pause)
  }
}

function playMusic() {
  if (!audio) return;
  const playPromise = audio.play();
  if (playPromise !== undefined) {
    playPromise
      .then(() => {
        isPlaying = true;
        sessionStorage.setItem(MKEY, "true");
        updateAllUI();
      })
      .catch(() => {
        isPlaying = false;
        updateAllUI();
      });
  }
}

function pauseMusic() {
  if (!audio) return;
  audio.pause();
  isPlaying = false;
  sessionStorage.setItem(MKEY, "false");
  updateAllUI();
}

// FUNGSI MASTER: Mengubah icon Play/Pause di Pixeltify dan HUD Atas secara bersamaan
function updateAllUI() {
  // 1. Update HUD Musik Atas (Equalizer Animasi)
  const hudToggle = document.getElementById("music-toggle");
  if (hudToggle) {
    isPlaying
      ? hudToggle.classList.add("playing")
      : hudToggle.classList.remove("playing");
  }

  // 2. Update Tombol Pixeltify (Ikon ▶ / ⏸)
  const sPlayBtn = document.getElementById("s-play-toggle");
  if (sPlayBtn) {
    sPlayBtn.innerHTML = isPlaying ? "⏸" : "▶";
    // Menyesuaikan margin icon agar presisi di tengah lingkaran
    sPlayBtn.style.paddingLeft = isPlaying ? "0px" : "2px";
  }
}

// Event Listener: Klik HUD Atas
const hudToggleBtn = document.getElementById("music-toggle");
if (hudToggleBtn) {
  hudToggleBtn.addEventListener("click", () => {
    isPlaying ? pauseMusic() : playMusic();
  });
}

// Event Listener: Klik Tombol Play Pixeltify
const spotifyPlayBtn = document.getElementById("s-play-toggle");
if (spotifyPlayBtn) {
  spotifyPlayBtn.addEventListener("click", () => {
    isPlaying ? pauseMusic() : playMusic();
  });
}

// Event Listener: Progress Bar & Timer Pixeltify berjalan sesuai lagu
if (audio) {
  audio.addEventListener("timeupdate", () => {
    const sProgress = document.getElementById("s-progress");
    const sTimeCurr = document.getElementById("s-time-current");
    const sTimeTot = document.getElementById("s-time-total");

    if (audio.duration && sProgress) {
      // Lebar Bar
      const progressPercent = (audio.currentTime / audio.duration) * 100;
      sProgress.style.width = progressPercent + "%";

      // Detik berjalan
      let curMins = Math.floor(audio.currentTime / 60);
      let curSecs = Math.floor(audio.currentTime - curMins * 60);
      sTimeCurr.innerText = `${curMins}:${curSecs < 10 ? "0" : ""}${curSecs}`;

      // Total Durasi
      let totMins = Math.floor(audio.duration / 60);
      let totSecs = Math.floor(audio.duration - totMins * 60);
      sTimeTot.innerText = `${totMins}:${totSecs < 10 ? "0" : ""}${totSecs}`;
    }
  });
}

// Autoplay Hack: Nyala saat layar pertama kali disentuh/discroll
const firstInteraction = () => {
  if (sessionStorage.getItem(MKEY) !== "false" && !isPlaying) {
    playMusic();
    document.removeEventListener("click", firstInteraction);
    document.removeEventListener("touchstart", firstInteraction);
    document.removeEventListener("scroll", firstInteraction);
  }
};
document.addEventListener("click", firstInteraction);
document.addEventListener("touchstart", firstInteraction, { passive: true });
document.addEventListener("scroll", firstInteraction, { passive: true });

// ── 2. SPA NAVIGATION (DENGAN RESET RPG DIALOG) ──
function navigate(targetId) {
  document.querySelectorAll(".game-screen").forEach((screen) => {
    screen.classList.remove("active");
  });
  document.getElementById(targetId).classList.add("active");
  window.scrollTo(0, 0);

  // RESET RPG DIALOG SETIAP MASUK PAGE 3
  if (targetId === "page3") {
    currentLine = 0;
    isTyping = false;
    dialogStarted = false;
    clearTimeout(typingTimer);

    document.querySelector(".dialog-indicator").style.display = "block";
    document.getElementById("choice-box").style.display = "none";
    document.getElementById("dialog-text").innerHTML = "TAP TO READ...";

    setTimeout(startRpgDialog, 500);
  }
}

// ── 3. PAGE 1: CHEST ──
const chest = document.getElementById("treasure-chest");
if (chest) {
  chest.addEventListener("click", () => {
    chest.classList.add("open");
  });
}

// ── 4. PAGE 2: QUEST MAP SYSTEM ──
const questData = {
  1: { img: "asset/3.jpg", desc: "Level 1 : Kita mulai saling kenal" },
  2: {
    img: "asset/4.jpg",
    desc: "Level 2 : Aku mulai nungguin chat dari kamu",
  },
  3: {
    img: "asset/5.jpg",
    desc: "Level 3 : Seiring berjalannya waktu kamu jadi orang favorit aku",
  },
};

let currentMemoryId = 0;
let highestUnlocked = 1;

function openMemory(id) {
  const node = document.getElementById(`node-${id}`);
  if (node.classList.contains("locked")) return;

  currentMemoryId = id;
  document.getElementById("mem-img").src = questData[id].img;
  document.getElementById("mem-desc").innerText = questData[id].desc;
  document.getElementById("mem-title").innerText = `MEMORY 0${id} RECOVERED`;

  document.getElementById("memory-modal").classList.add("active");
}

function closeMemory() {
  document.getElementById("memory-modal").classList.remove("active");

  const currentNode = document.getElementById(`node-${currentMemoryId}`);
  currentNode.classList.remove("unlocked");
  currentNode.classList.add("cleared");
  currentNode.querySelector(".node-icon").innerText = "✓";

  const nextId = currentMemoryId + 1;
  if (nextId <= 3) {
    if (highestUnlocked < nextId) {
      highestUnlocked = nextId;
      const nextNode = document.getElementById(`node-${nextId}`);
      const path = document.getElementById(`path-${currentMemoryId}-${nextId}`);

      if (path) path.classList.add("unlocked");

      setTimeout(() => {
        nextNode.classList.remove("locked");
        nextNode.classList.add("unlocked");
        nextNode.querySelector(".node-icon").innerText = nextId;
      }, 600);
    }
  } else {
    setTimeout(() => {
      document.getElementById("btn-continue-journey").style.display =
        "inline-block";
    }, 800);
  }
}

// ── 5. PAGE 3: RPG DIALOGUE SYSTEM (FIXED RACE CONDITION) ──
const dialogLines = [
  "Haloo abel, akuu udah mikir lama soal ini, aku berkali' nyusun kata di kepala berkali'...",
  "Makasi abel buat semuanya tanpa kamu sadar kamu udah buat hari' akuu bahagia karna ada kamu.",
  "Makasii buat waktunya abel abel luangin buat aku disela' kesibukan abel, makasii buat kata' kamu dan respon kamu yang cukup nenangin hati aku mungkin buat kamu biasa aja tapi bagii aku itu berarti banget.",
  "Makasi udah dateng di hidup aku abel, makasi udah bikin aku nyaman sama kamu, aku bersyukur banget bisa kenal sama kamu, bisa deket sama kamu.",
  "Makasi udah milih aku buat jadi orang yang tau keseharian kamu gimana, mungkin aku gabisa jadi yang sempurna banget aku juga banyak kekurangan abel dan masihh banyak lagi hal yang harus aku pelajari kedepannya.",
  "Abel aku mau kamu seutuhnya jadi milik aku, aku mau kita punya cerita lebih dari sekarang.",
  "Aku mau kamu jadi orang yang bisa aku sayang, aku jagaa setiap saat, aku mau dengerin cerita kamu even kamu bahagia sedih aku bersedia.",
  "Aku mau kamu dapet cinta yang banyak dari aku, aku mau kamu jadi milik aku dan aku juga mau jadi milik kamu.",
];

let currentLine = 0;
let isTyping = false;
let dialogStarted = false;
let typingTimer;

const dialogTextEl = document.getElementById("dialog-text");
const dialogBox = document.getElementById("dialog-box");
const choiceBox = document.getElementById("choice-box");

function typeLine() {
  clearTimeout(typingTimer);

  if (currentLine >= dialogLines.length) {
    document.querySelector(".dialog-indicator").style.display = "none";
    dialogTextEl.innerHTML = "<i>*End of message*</i>";
    choiceBox.style.display = "block";
    setTimeout(() => {
      window.scrollBy({ top: 300, behavior: "smooth" });
    }, 100);
    return;
  }

  isTyping = true;
  dialogTextEl.innerHTML = "";
  let text = dialogLines[currentLine];
  let charIndex = 0;

  function typeChar() {
    if (charIndex < text.length) {
      dialogTextEl.innerHTML += text.charAt(charIndex);
      dialogTextEl.scrollTop = dialogTextEl.scrollHeight;
      charIndex++;
      typingTimer = setTimeout(typeChar, 35);
    } else {
      isTyping = false;
    }
  }
  typeChar();
}

function startRpgDialog() {
  dialogStarted = true;
  typeLine();
}

if (dialogBox) {
  dialogBox.addEventListener("click", () => {
    if (isTyping) {
      clearTimeout(typingTimer);
      isTyping = false;
      dialogTextEl.innerHTML = dialogLines[currentLine];
      dialogTextEl.scrollTop = dialogTextEl.scrollHeight;
    } else {
      currentLine++;
      typeLine();
    }
  });
}

// ── 6. FINAL CHOICE (RUNAWAY BUTTON) ──
const btnNo = document.getElementById("btn-no");
const btnYes = document.getElementById("btn-yes");
const successOverlay = document.getElementById("success-overlay");

const noTexts = [
  "> Think Again",
  "> Yakin nih?",
  "> Coba pikir lagi",
  "> Gabisa ditolak!",
  "> Harus pencet atas!",
  "> Nggak nerima penolakan!",
];
let noCount = 0;

function runAway() {
  noCount++;
  btnNo.innerText = noTexts[noCount % noTexts.length];

  if (window.innerWidth > 600) {
    const x = Math.random() * 150 - 75;
    const y = Math.random() * 100 - 20;
    btnNo.style.transform = `translate(${x}px, ${y}px)`;
  }
}

if (btnNo) {
  btnNo.addEventListener("mouseover", runAway);
  btnNo.addEventListener("click", (e) => {
    e.preventDefault();
    runAway();
  });
}

if (btnYes) {
  btnYes.addEventListener("click", () => {
    successOverlay.classList.add("active");
    document.querySelector(".hp-fill").style.background = "#FFD700";
  });
}

document.addEventListener("DOMContentLoaded", initAudio);
