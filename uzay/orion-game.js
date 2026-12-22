let soundEnabled = true;
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playTone(freq, type, duration) {
  if (!soundEnabled) return;
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  gain.gain.setValueAtTime(0.14, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + duration);
}

const sounds = {
  correct: () => { playTone(523, 'sine', 0.14); setTimeout(() => playTone(659, 'sine', 0.22), 110); },
  wrong: () => { playTone(190, 'sawtooth', 0.3); },
  hazard: () => { playTone(110, 'square', 0.35); setTimeout(() => playTone(85, 'square', 0.4), 180); },
  launch: () => { playTone(140, 'sawtooth', 0.9); setTimeout(() => playTone(220, 'sawtooth', 0.7), 300); },
  win: () => { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => playTone(f, 'triangle', 0.3), i * 140)); }
};

const missionSteps = [
  {
    routeIndex: 0,
    planetEmoji: "🌍",
    location: "Dünya Üssü • Parça 1/5 (Motor)",
    badge: "🔧 Tamir Aşaması 1 • Uzay Tarihi",
    partId: "part-engine",
    infoTitle: "1. Adım: Roket Motorunu Monte Edelim!",
    infoText: "Gemimizin yerden havalanabilmesi için önce güçlü roket motorunu takmalıyız. İnsanlık tarihinde uzaya çıkan ilk insan Rus kozmonot Yuri Gagarin'dir (1961).",
    question: "Tarihte uzaya çıkan ilk insan kimdir?",
    options: ["Neil Armstrong", "Yuri Gagarin", "Alper Gezeravcı", "Galileo Galilei"],
    correct: 1
  },
  {
    routeIndex: 0,
    planetEmoji: "🌍",
    location: "Dünya Üssü • Parça 2/5 (Kanatlar)",
    badge: "🔧 Tamir Aşaması 2 • Ay Yolculuğu",
    partId: "part-wings",
    infoTitle: "2. Adım: Denge Kanatlarını Takalım!",
    infoText: "Motor hazır! Şimdi uzayda yönümüzü koruyacak kanatları monte edeceğiz. Ay'a ilk ayak basan insan ise 1969 yılında Apollo 11 göreviyle Neil Armstrong olmuştur.",
    question: "Ay'a ilk ayak basan astronot kimdir?",
    options: ["Neil Armstrong", "Buzz Aldrin", "Yuri Gagarin", "Ali Kuşçu"],
    correct: 0
  },
  {
    routeIndex: 0,
    planetEmoji: "🌍",
    location: "Dünya Üssü • Parça 3/5 (Ana Gövde)",
    badge: "🔧 Tamir Aşaması 3 • Milli Gururumuz",
    partId: "part-body",
    infoTitle: "3. Adım: Çelik Gövdeyi Birleştirelim!",
    infoText: "Kanatlar kilitlendi! Türkiye'nin uzaya giden ilk astronotu Alper Gezeravcı, Uluslararası Uzay İstasyonu'nda 13 farklı bilimsel deney gerçekleştirmiştir.",
    question: "Türkiye'nin uzaya giden ilk astronotu kimdir?",
    options: ["Uluğ Bey", "Alper Gezeravcı", "Cahit Arf", "Aziz Sancar"],
    correct: 1
  },
  {
    routeIndex: 0,
    planetEmoji: "🌍",
    location: "Dünya Üssü • Parça 4/5 (Kokpit)",
    badge: "🔧 Tamir Aşaması 4 • Tutulmalar",
    partId: "part-cockpit",
    infoTitle: "4. Adım: Orion'un Kokpit Camını Takalım!",
    infoText: "Gövde tamamlandı! Şimdi benim oturacağım kokpit camını takalım. Unutma: Ay, Dünya ile Güneş arasına girdiğinde Güneş ışığını engeller ve 'Güneş Tutulması' yaşanır.",
    question: "Ay'ın, Dünya ile Güneş arasına girmesiyle hangi doğa olayı gerçekleşir?",
    options: ["Ay Tutulması", "Güneş Tutulması", "Mevsim Değişimi", "Gelgit"],
    correct: 1
  },
  {
    routeIndex: 0,
    planetEmoji: "🌍",
    location: "Dünya Üssü • Parça 5/5 (Kalkan & Fırlatma)",
    badge: "🚀 Fırlatma Hazırlığı • Kalkan Aktivasyonu",
    partId: "part-shield",
    launchAfter: true,
    infoTitle: "5. Adım: Enerji Kalkanı ve Fırlatma!",
    infoText: "Son parça olan enerji kalkanını da taktığımızda yakıt %100 olacak ve Ay'a doğru ateşleneceğiz! Dünya'nın Güneş etrafındaki bir tam dolanımı 365 gün 6 saat sürer.",
    question: "Dünya'nın Güneş etrafındaki bir tam dolanımı ne kadar sürer?",
    options: ["24 saat", "30 gün", "365 gün 6 saat", "12 saat"],
    correct: 2
  },
  {
    routeIndex: 1,
    planetEmoji: "🌕",
    location: "Ay Yüzeyi • İkmal İstasyonu",
    badge: "🌕 Durak 1: Ay Keşfi",
    infoTitle: "Ay'a İniş Yaptık! İkmal Zamanı",
    infoText: "Harika bir fırlatmayla Ay'a indik! Ay, Dünya'nın tek doğal uydusudur ve atmosferi yok denecek kadar azdır. Bu yüzden Ay'da rüzgar esmez ve astronotların ayak izleri milyonlarca yıl bozulmadan kalır.",
    question: "Ay yüzeyindeki ayak izlerinin bozulmadan kalmasının temel sebebi nedir?",
    options: ["Çok soğuk olması", "Atmosferinin ve hava olaylarının olmaması", "Sürekli yağmur yağması", "Toprağının demirden olması"],
    correct: 1,
    triggerHazardAfter: {
      msg: "☄️ DİKKAT METEOR YAĞMURU! Mars'a geçerken kanat hasar aldı!",
      damagedPart: "part-wings",
      shieldLoss: 35
    }
  },
  {
    routeIndex: 2,
    planetEmoji: "🔴",
    location: "Mars Yörüngesi • Acil Tamir",
    badge: "🛠️ Acil Onarım • Meteor Hasarı",
    repairPart: "part-wings",
    infoTitle: "Meteor Yağmurundan Hasar Aldık!",
    infoText: "Mars'a yaklaşırken meteor taşları kanadımıza çarptı! Yola devam etmek için kanadı onarmalıyız. Mars, yüzeyindeki demir oksit (pas) nedeniyle 'Kızıl Gezegen' olarak bilinir ve Phobos ile Deimos adında iki uydusu vardır.",
    question: "Kızıl Gezegen Mars'ın kaç tane doğal uydusu vardır?",
    options: ["Hiç uydusu yoktur", "2 uydusu (Phobos ve Deimos)", "1 uydusu (Ay)", "79 uydusu"],
    correct: 1
  },
  {
    routeIndex: 2,
    planetEmoji: "☄️",
    location: "Asteroit Kuşağı Geçişi",
    badge: "🪨 Derin Uzay • Asteroitler & Kara Delikler",
    infoTitle: "Asteroit Kuşağı ve Kara Delikler",
    infoText: "Mars ile Jüpiter arasındaki Asteroit Kuşağı'ndan geçiyoruz! Uzayda çekim gücü o kadar yüksek olan gök cisimleri vardır ki ışık bile onlardan kaçamaz; bunlara 'Kara Delik' denir.",
    question: "Çekim gücü ışığın bile kaçamayacağı kadar yüksek olan gizemli gök cismi hangisidir?",
    options: ["Kuyruklu Yıldız", "Kara Delik", "Meteor", "Bulutsu"],
    correct: 1,
    triggerHazardAfter: {
      msg: "☀️ GÜNEŞ PATLAMASI! Radyasyon dalgası kalkanı zayıflattı!",
      damagedPart: "part-shield",
      shieldLoss: 30
    }
  },
  {
    routeIndex: 3,
    planetEmoji: "🔵",
    location: "Neptün • Buz Devi İnişi",
    badge: "🔵 Durak 3: Neptün Gezegeni",
    repairPart: "part-shield",
    infoTitle: "Neptün'e İndik! Burada Neler Var?",
    infoText: "Güneş Sistemi'nin en uzak gezegeni Neptün'deyiz! Atmosferindeki metan gazı nedeniyle masmavi görünür. Neptün'de saatte 2.000 km hıza ulaşan dev fırtınalar eser ve etrafında ince halkalar ile 14'ten fazla uydu bulunur.",
    question: "Neptün'ün masmavi görünmesini sağlayan ve atmosferinde bolca bulunan gaz hangisidir?",
    options: ["Oksijen", "Metan gazı", "Azot", "Su buharı"],
    correct: 1
  },
  {
    routeIndex: 4,
    planetEmoji: "✨",
    location: "Orion Takımyıldızı • Eve Varış",
    badge: "⏱️ Final Bonus Turu • Yıldızlar & Gök Cisimleri",
    isTimed: true,
    infoTitle: "Son Durak: Yıldızlar ve Orion Takımyıldızı!",
    infoText: "Evime çok yaklaştık! Gökyüzünde bir arada duruyormuş gibi görünen yıldız gruplarına 'Takımyıldız' denir (Orion ve Büyük Ayı gibi). Daima kuzeyi gösteren yıldıza ise 'Kutup Yıldızı (Polaris)' adı verilir.",
    question: "Gece gökyüzünde yön bulmamızı sağlayan ve daima kuzeyi gösteren yıldız hangisidir?",
    options: ["Sirius", "Kutup Yıldızı (Polaris)", "Halley", "Güneş"],
    correct: 1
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
  loadStep(0);
});

function updateRouteBar(routeIdx) {
  for (let i = 0; i <= 4; i++) {
    const stepEl = document.getElementById(`route-${i}`);
    stepEl.classList.remove("active", "done");
    if (i < routeIdx) stepEl.classList.add("done");
    if (i === routeIdx) stepEl.classList.add("active");
    if (i < 4) {
      const lineEl = document.getElementById(`line-${i}`);
      if (i < routeIdx) lineEl.classList.add("done");
      else lineEl.classList.remove("done");
    }
  }
}

function loadStep(index) {
  clearInterval(timerInterval);
  const step = missionSteps[index];
  
  updateRouteBar(step.routeIndex);
  document.getElementById("planet-visual").textContent = step.planetEmoji;
  document.getElementById("current-location-name").textContent = step.location;
  document.getElementById("topic-badge").textContent = step.badge;
  document.getElementById("info-title").textContent = `${playerName}, ${step.infoTitle}`;
  document.getElementById("info-text").textContent = step.infoText;
  
  infoCard.classList.remove("hidden");
  questionCard.classList.add("hidden");
  document.getElementById("feedback-msg").classList.add("hidden");
}

readyBtn.addEventListener("click", () => {
  const step = missionSteps[currentStep];
  infoCard.classList.add("hidden");
  questionCard.classList.remove("hidden");
  
  document.getElementById("difficulty-badge").textContent = `Aşama ${currentStep + 1} / ${missionSteps.length}`;
  document.getElementById("question-text").textContent = `${playerName}, ${step.question}`;
  
  const optionsContainer = document.getElementById("options-container");
  optionsContainer.innerHTML = "";
  
  step.options.forEach((opt, idx) => {
    const btn = document.createElement("button");
    btn.className = "option-btn";
    btn.textContent = opt;
    btn.onclick = () => checkAnswer(idx, btn);
    optionsContainer.appendChild(btn);
  });

  const timerBadge = document.getElementById("timer-badge");
  if (step.isTimed) {
    let timeLeft = 25;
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
  const step = missionSteps[currentStep];
  const allBtns = document.querySelectorAll(".option-btn");
  
  if (selectedIndex === step.correct) {
    clearInterval(timerInterval);
    allBtns.forEach(b => b.disabled = true);
    btnElement.classList.add("correct");
    sounds.correct();
    
    if (step.partId) {
      const partEl = document.getElementById(step.partId);
      if (partEl) partEl.classList.add("installed");
      showSparks();
    }

    if (step.repairPart) {
      const repEl = document.getElementById(step.repairPart);
      if (repEl) repEl.classList.remove("damaged");
      shield = 100;
      document.getElementById("shield-count").textContent = shield;
      showSparks();
    }

    const progress = Math.round(((currentStep + 1) / missionSteps.length) * 100);
    document.getElementById("fuel-bar").style.width = `${progress}%`;
    document.getElementById("fuel-text").textContent = `${progress}%`;

    if (step.launchAfter) {
      triggerFeedback(true, `Tüm parçalar tamam ${playerName}! Roket Ay'a doğru ateşleniyor! 🚀`);
      setTimeout(() => {
        triggerFlightAnimation("🚀 Dünya'dan Fırlatıldı! Ay'a Uçuluyor...", () => {
          currentStep++;
          loadStep(currentStep);
        });
      }, 1200);
      return;
    }

    if (step.triggerHazardAfter) {
      triggerFeedback(true, `Harikasın ${playerName}! Yola çıkıyoruz...`);
      setTimeout(() => {
        sounds.hazard();
        const hz = step.triggerHazardAfter;
        shield = Math.max(35, shield - hz.shieldLoss);
        document.getElementById("shield-count").textContent = shield;
        
        if (hz.damagedPart) {
          document.getElementById(hz.damagedPart).classList.add("damaged");
        }

        const scene = document.getElementById("stage-scene");
        const smoke = document.getElementById("damage-smoke");
        const banner = document.getElementById("hazard-alert");
        
        scene.classList.add("scene-shake");
        smoke.classList.remove("hidden");
        banner.textContent = hz.msg;
        banner.classList.remove("hidden");

        setTimeout(() => {
          scene.classList.remove("scene-shake");
          smoke.classList.add("hidden");
          banner.classList.add("hidden");
          currentStep++;
          loadStep(currentStep);
        }, 3200);
      }, 1200);
      return;
    }

    triggerFeedback(true, `Tebrikler ${playerName}! Görev başarılı! ✨`);
    setTimeout(() => {
      currentStep++;
      if (currentStep < missionSteps.length) {
        triggerFlightAnimation("🚀 Sonraki Durağa Uçuluyor...", () => {
          loadStep(currentStep);
        });
      } else {
        finishGame();
      }
    }, 1500);

  } else {
    btnElement.classList.add("wrong");
    btnElement.disabled = true;
    sounds.wrong();
    shield = Math.max(15, shield - 10);
    document.getElementById("shield-count").textContent = shield;
    triggerFeedback(false, `Dikkat ${playerName}, bilgi kartını hatırlayıp tekrar dene!`);
  }
}

function showSparks() {
  const spark = document.getElementById("spark-effect");
  spark.classList.remove("hidden");
  setTimeout(() => spark.classList.add("hidden"), 850);
}

function triggerFlightAnimation(bannerText, callback) {
  sounds.launch();
  const flame = document.getElementById("rocket-flame");
  const rocket = document.getElementById("rocket-svg");
  const flightBanner = document.getElementById("flight-status");

  flightBanner.textContent = bannerText;
  flightBanner.classList.remove("hidden");
  flame.classList.remove("hidden");
  rocket.classList.add("rocket-fly-transition");

  setTimeout(() => {
    flame.classList.add("hidden");
    rocket.classList.remove("rocket-fly-transition");
    flightBanner.classList.add("hidden");
    callback();
  }, 2200);
}

function triggerFeedback(isSuccess, text) {
  const fb = document.getElementById("feedback-msg");
  fb.textContent = text;
  fb.style.background = isSuccess ? "rgba(74, 222, 128, 0.22)" : "rgba(239, 68, 68, 0.22)";
  fb.style.color = isSuccess ? "#4ade80" : "#fca5a5";
  fb.classList.remove("hidden");
}

function finishGame() {
  document.getElementById("rocket-flame").classList.remove("hidden");
  document.getElementById("rocket-svg").classList.add("rocket-final-launch");
  sounds.launch();

  setTimeout(() => {
    sounds.win();
    gameScreen.classList.remove("active");
    certScreen.classList.add("active");
    document.getElementById("cert-player-name").textContent = playerName;
    document.getElementById("cert-date").textContent = new Date().toLocaleDateString("tr-TR");
  }, 1600);
}
