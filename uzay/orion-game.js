let soundEnabled = true;
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playTone(freq, type, duration) {
  if (!soundEnabled) return;
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + duration);
}

const sounds = {
  correct: () => { playTone(523, 'sine', 0.15); setTimeout(() => playTone(659, 'sine', 0.25), 120); },
  wrong: () => { playTone(200, 'sawtooth', 0.3); },
  hazard: () => { playTone(120, 'square', 0.4); setTimeout(() => playTone(90, 'square', 0.4), 200); },
  launch: () => { playTone(150, 'sawtooth', 0.8); },
  win: () => { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => playTone(f, 'triangle', 0.3), i * 150)); }
};

const stages = [
  {
    name: "Dünya Üssü - Motor Tamiri",
    difficulty: "Seviye 1 • Temel Uzay Tarihi",
    partId: "part-engine",
    infoTitle: "Uzay Yolculuğunun Kahramanları",
    infoText: "İnsanlık uzayı keşfetmek için büyük adımlar attı. Uzaya çıkan ilk insan Yuri Gagarin, Ay'a ilk ayak basan astronot ise Neil Armstrong'dur. Türkiye'nin uzaya giden ilk astronotu ise Alper Gezeravcı'dır!",
    question: "Türkiye'nin uzaya giden ilk astronotu kimdir?",
    options: ["Alper Gezeravcı", "Yuri Gagarin", "Neil Armstrong", "Ali Kuşçu"],
    correct: 0,
    hazardAfter: false
  },
  {
    name: "Ay İkmal İstasyonu",
    difficulty: "Seviye 2 • Ay ve Tutulmalar",
    partId: "part-wings",
    infoTitle: "Dünya'nın Tek Doğal Uydusu: Ay",
    infoText: "Ay, Dünya'nın etrafında dolanır ve kendi ışığı yoktur; Güneş'ten aldığı ışığı yansıtır. Ay, Dünya ile Güneş'in tam arasına girdiğinde Güneş ışınlarını engeller ve 'Güneş Tutulması' oluşur.",
    question: "Ay'ın, Dünya ile Güneş arasına girerek Güneş ışığını engellemesine ne ad verilir?",
    options: ["Ay Tutulması", "Güneş Tutulması", "Meteor Yağmuru", "Süpernova"],
    correct: 1,
    hazardAfter: true,
    hazardMsg: "☄️ METEOR YAĞMURU! Kanatlar hasar aldı, ekstra onarım gerekiyor!"
  },
  {
    name: "Asteroit Kuşağı & Mars",
    difficulty: "Seviye 3 • Kızıl Gezegen & Hasar Onarımı",
    partId: "part-body",
    infoTitle: "Kızıl Gezegen Mars ve Asteroitler",
    infoText: "Mars, yüzeyindeki demir oksit (pas) nedeniyle kızıl renkte görünür ve Güneş Sistemi'nin en yüksek dağı olan Olympus Mons buradadır. Mars ile Jüpiter arasında binlerce kaya parçasından oluşan Asteroit Kuşağı yer alır.",
    question: "Mars'ın kızıl renkte görünmesinin temel sebebi nedir?",
    options: ["Lav denizleriyle kaplı olması", "Yüzeyindeki demir oksit (pas)", "Güneş'e en yakın gezegen olması", "Atmosferinin pembe olması"],
    correct: 1,
    hazardAfter: false
  },
  {
    name: "Neptün Fırtına Bölgesi",
    difficulty: "Seviye 4 • Buz Devi Neptün",
    partId: "part-cockpit",
    infoTitle: "Güneş Sistemi'nin En Uzak Gezegeni: Neptün",
    infoText: "Neptün, Güneş'e en uzak sekizinci gezegendir. Atmosferindeki metan gazı nedeniyle masmavi görünür ve saatte 2.000 kilometreyi aşan hızlarıyla Güneş Sistemi'nin en şiddetli fırtınalarına ev sahipliği yapar.",
    question: "Neptün gezegeninin masmavi görünmesini sağlayan gaz hangisidir?",
    options: ["Oksijen", "Metan gazı", "Karbondioksit", "Helyum"],
    correct: 1,
    hazardAfter: true,
    hazardMsg: "☀️ GÜNEŞ PATLAMASI! Kalkanlar zayıfladı, hızlı bonus soruyu çöz!"
  },
  {
    name: "Derin Uzay & Yıldızlar",
    difficulty: "Seviye 5 • Takımyıldızlar & Kuyruklu Yıldızlar",
    partId: "part-shield",
    isBonusTimed: true,
    infoTitle: "Kutup Yıldızı, Sirius ve Halley",
    infoText: "Gece gökyüzünde daima kuzeyi gösteren yıldıza Kutup Yıldızı (Polaris) denir. Gökyüzünün en parlak yıldızı Sirius'tur. Buz ve tozdan oluşan Halley Kuyruklu Yıldızı ise Dünya'dan yaklaşık 76 yılda bir görünür.",
    question: "Gece gökyüzünde yönümüzü bulmamızı sağlayan ve daima kuzeyi gösteren yıldız hangisidir?",
    options: ["Sirius", "Kutup Yıldızı (Polaris)", "Halley", "Betelgeuse"],
    correct: 1,
    hazardAfter: false
  }
];

let playerName = "Kaşif";
let currentStep = 0;
let shield = 100;
let timerInterval = null;

const startScreen = document.getElementById("start-screen");
const gameScreen = document.getElementById("game-screen");
const certScreen = document.getElementById("certificate-screen");
const nameInput = document.getElementById("player-name-input");
const startBtn = document.getElementById("start-btn");
const readyBtn = document.getElementById("ready-btn");
const infoCard = document.getElementById("info-card");
const questionCard = document.getElementById("question-card");

document.getElementById("sound-toggle").addEventListener("click", (e) => {
  soundEnabled = !soundEnabled;
  e.target.textContent = soundEnabled ? "🔊" : "🔇";
});

startBtn.addEventListener("click", () => {
  const val = nameInput.value.trim();
  if (val) playerName = val;
  document.getElementById("display-name").textContent = playerName;
  startScreen.classList.remove("active");
  gameScreen.classList.add("active");
  loadStage(0);
});

function loadStage(index) {
  clearInterval(timerInterval);
  const stage = stages[index];
  document.getElementById("current-stage-name").textContent = stage.name;
  document.getElementById("info-title").textContent = `${playerName}, ${stage.infoTitle}`;
  document.getElementById("info-text").textContent = stage.infoText;
  
  infoCard.classList.remove("hidden");
  questionCard.classList.add("hidden");
  document.getElementById("feedback-msg").classList.add("hidden");
}

readyBtn.addEventListener("click", () => {
  const stage = stages[currentStep];
  infoCard.classList.add("hidden");
  questionCard.classList.remove("hidden");
  
  document.getElementById("difficulty-badge").textContent = stage.difficulty;
  document.getElementById("question-text").textContent = `${playerName}, ${stage.question}`;
  
  const optionsContainer = document.getElementById("options-container");
  optionsContainer.innerHTML = "";
  
  stage.options.forEach((opt, idx) => {
    const btn = document.createElement("button");
    btn.className = "option-btn";
    btn.textContent = opt;
    btn.onclick = () => checkAnswer(idx, btn);
    optionsContainer.appendChild(btn);
  });

  const timerBadge = document.getElementById("timer-badge");
  if (stage.isBonusTimed) {
    let timeLeft = 20;
    timerBadge.classList.remove("hidden");
    timerBadge.textContent = `⏱️ ${timeLeft} sn`;
    timerInterval = setInterval(() => {
      timeLeft--;
      timerBadge.textContent = `⏱️ ${timeLeft} sn`;
      if (timeLeft <= 0) {
        clearInterval(timerInterval);
        triggerFeedback(false, "Süre doldu! Tekrar dene kaşif!");
      }
    }, 1000);
  } else {
    timerBadge.classList.add("hidden");
  }
});

function checkAnswer(selectedIndex, btnElement) {
  const stage = stages[currentStep];
  const allBtns = document.querySelectorAll(".option-btn");
  
  if (selectedIndex === stage.correct) {
    clearInterval(timerInterval);
    allBtns.forEach(b => b.disabled = true);
    btnElement.classList.add("correct");
    sounds.correct();
    
    const partEl = document.getElementById(stage.partId);
    if (partEl) partEl.classList.add("installed");
    
    const spark = document.getElementById("spark-effect");
    spark.classList.remove("hidden");
    setTimeout(() => spark.classList.add("hidden"), 800);

    const progress = Math.round(((currentStep + 1) / stages.length) * 100);
    document.getElementById("fuel-bar").style.width = `${progress}%`;
    document.getElementById("fuel-text").textContent = `${progress}%`;

    triggerFeedback(true, `Harikasın ${playerName}! Parça monte edildi! 🚀`);

    setTimeout(() => {
      if (stage.hazardAfter) {
        sounds.hazard();
        shield = Math.max(40, shield - 30);
        document.getElementById("shield-count").textContent = shield;
        const banner = document.getElementById("hazard-alert");
        banner.textContent = stage.hazardMsg;
        banner.classList.remove("hidden");
        setTimeout(() => banner.classList.add("hidden"), 3500);
      }

      currentStep++;
      if (currentStep < stages.length) {
        loadStage(currentStep);
      } else {
        finishGame();
      }
    }, 1800);

  } else {
    btnElement.classList.add("wrong");
    btnElement.disabled = true;
    sounds.wrong();
    shield = Math.max(10, shield - 10);
    document.getElementById("shield-count").textContent = shield;
    triggerFeedback(false, `Dikkat ${playerName}, bilgi kartını hatırlayıp tekrar dene!`);
  }
}

function triggerFeedback(isSuccess, text) {
  const fb = document.getElementById("feedback-msg");
  fb.textContent = text;
  fb.style.background = isSuccess ? "rgba(74, 222, 128, 0.2)" : "rgba(239, 68, 68, 0.2)";
  fb.style.color = isSuccess ? "#4ade80" : "#fca5a5";
  fb.classList.remove("hidden");
}

function finishGame() {
  document.getElementById("rocket-flame").classList.remove("hidden");
  document.getElementById("rocket-svg").classList.add("rocket-launch");
  sounds.launch();

  setTimeout(() => {
    sounds.win();
    gameScreen.classList.remove("active");
    certScreen.classList.add("active");
    document.getElementById("cert-player-name").textContent = playerName;
    document.getElementById("cert-date").textContent = new Date().toLocaleDateString("tr-TR");
  }, 1600);
}
