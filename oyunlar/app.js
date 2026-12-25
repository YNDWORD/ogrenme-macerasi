let tumIller = [];
let oyunSorulari = [];
let aktifIndex = 0;
let acilanIpucuSayisi = 1;
let soruPuani = 10;
let toplamSkor = 0;
let secilenMod = 'Hızlı Oyun';
let oyuncuAdi = 'Kaşif';
let sesAcik = true;

// Ses efektleri için Web Audio API (Harici mp3 gerektirmez)
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function sesCal(tip) {
  if (!sesAcik) return;
  if (audioCtx.state === 'suspended') audioCtx.resume();

  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);

  const simdi = audioCtx.currentTime;
  if (tip === 'dogru') {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(523.25, simdi);
    osc.frequency.setValueAtTime(659.25, simdi + 0.1);
    osc.frequency.setValueAtTime(783.99, simdi + 0.2);
    gain.gain.setValueAtTime(0.25, simdi);
    gain.gain.exponentialRampToValueAtTime(0.01, simdi + 0.45);
    osc.start(simdi);
    osc.stop(simdi + 0.45);
  } else if (tip === 'yanlis') {
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(180, simdi);
    osc.frequency.linearRampToValueAtTime(120, simdi + 0.25);
    gain.gain.setValueAtTime(0.2, simdi);
    gain.gain.exponentialRampToValueAtTime(0.01, simdi + 0.25);
    osc.start(simdi);
    osc.stop(simdi + 0.25);
  } else if (tip === 'ipucu') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, simdi);
    gain.gain.setValueAtTime(0.15, simdi);
    gain.gain.exponentialRampToValueAtTime(0.01, simdi + 0.15);
    osc.start(simdi);
    osc.stop(simdi + 0.15);
  }
}

// Yerel Konfeti Efekti
function konfetiPatlat() {
  const canvas = document.getElementById('konfeti-canvas');
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const renkler = ['#ff5252', '#ffca28', '#66bb6a', '#42a5f5', '#ab47bc'];
  const parcaciklar = Array.from({ length: 65 }, () => ({
    x: canvas.width / 2,
    y: canvas.height * 0.65,
    vx: (Math.random() - 0.5) * 14,
    vy: (Math.random() - 1.2) * 14,
    boyut: Math.random() * 8 + 4,
    renk: renkler[Math.floor(Math.random() * renkler.length)],
    omur: 60
  }));

  function ciz() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let aktifVar = false;
    parcaciklar.forEach(p => {
      if (p.omur > 0) {
        aktifVar = true;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.45;
        p.omur--;
        ctx.fillStyle = p.renk;
        ctx.fillRect(p.x, p.y, p.boyut, p.boyut);
      }
    });
    if (aktifVar) requestAnimationFrame(ciz);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  ciz();
}

// Yerel Yer Tutucu Görsel Üretici
function yerTutucuGorselUret(etiketMetni) {
  const svgMetni = `<svg xmlns="http://www.w3.org/2000/svg" width="280" height="155">
    <rect width="100%" height="100%" fill="#ffe0b2"/>
    <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#e65100" font-family="sans-serif" font-size="16" font-weight="bold">${etiketMetni}</text>
  </svg>`;
  return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svgMetni);
}

// Türkçe karakterli id ile İngilizce karakterli id eşleştirme yardımcısı
function metinNormalleştir(str) {
  return (str || '')
    .toLocaleLowerCase('tr-TR')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/[^a-z0-9]/g, '');
}

// TR-adm1-compressed.svg içindeki <g id="adana" title="Adana"> yapısını doğrudan bulur
function haritadaIliBul(sehir) {
  const arananId = metinNormalleştir(sehir.id);
  const arananAd = metinNormalleştir(sehir.ad);
  const tumElemanlar = document.querySelectorAll('#harita-alani svg g#features > g, #harita-alani svg [id], #harita-alani svg [title]');

  for (const el of tumElemanlar) {
    if (el.id === 'TR' || el.id === 'features') continue;
    const etiketler = [
      el.id,
      el.getAttribute('title'),
      el.getAttribute('data-iladi'),
      el.getAttribute('data-name')
    ];
    for (const etiket of etiketler) {
      const norm = metinNormalleştir(etiket);
      if (norm && (norm === arananId || norm === arananAd)) {
        return el;
      }
    }
  }
  return null;
}

// Seçilen il grubunu veya path'ini boyar
function haritaElemaniniBoya(el, sinifAdi) {
  if (!el) return;
  el.classList.add(sinifAdi);
  if (el.tagName.toLowerCase() !== 'path') {
    el.querySelectorAll('path').forEach(p => p.classList.add(sinifAdi));
  }
}

// Fisher-Yates Karıştırma Algoritması
function diziyiKaristir(dizi) {
  const kopya = [...dizi];
  for (let i = kopya.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [kopya[i], kopya[j]] = [kopya[j], kopya[i]];
  }
  return kopya;
}

document.addEventListener('DOMContentLoaded', async () => {
  await verileriYukle();
  butonlariBagla();
});

async function verileriYukle() {
  try {
    const jsonYanit = await fetch('./data/iller.json');
    if (!jsonYanit.ok) throw new Error('data/iller.json dosyası bulunamadı!');
    tumIller = await jsonYanit.json();
  } catch (hata) {
    alert('Hata: ' + hata.message + '\nLütfen oyunlar/data/iller.json yolunu kontrol edin.');
    return;
  }

  try {
    const svgYanit = await fetch('./assets/turkiye.svg');
    if (svgYanit.ok) {
      document.getElementById('harita-alani').innerHTML = await svgYanit.text();
      const svgEl = document.querySelector('#harita-alani svg');
      if (svgEl) {
        svgEl.style.backgroundColor = 'transparent';
        const featuresG = svgEl.querySelector('g#features');
        if (featuresG) featuresG.removeAttribute('fill');
      }
    } else {
      document.getElementById('harita-alani').innerHTML =
        '<p style="text-align:center; padding:18px; color:#0277bd; font-weight:bold;">🗺️ Harita dosyası (assets/turkiye.svg) bekleniyor...</p>';
    }
  } catch (e) {
    document.getElementById('harita-alani').innerHTML =
      '<p style="text-align:center; padding:18px; color:#0277bd; font-weight:bold;">🗺️ Harita dosyası (assets/turkiye.svg) bekleniyor...</p>';
  }
}

function ekranGoster(ekranId) {
  document.querySelectorAll('.ekran').forEach(e => e.classList.remove('aktif'));
  document.getElementById(ekranId).classList.add('aktif');
}

function butonlariBagla() {
  document.getElementById('btn-hizli-oyun').addEventListener('click', () => oyunuBaslat('hizli'));
  document.getElementById('btn-tam-oyun').addEventListener('click', () => oyunuBaslat('tam'));
  
  document.getElementById('btn-ipucu-iste').addEventListener('click', () => {
    if (acilanIpucuSayisi < 4) {
      acilanIpucuSayisi++;
      soruPuani = Math.max(4, soruPuani - 2);
      sesCal('ipucu');
      ipucuVePuaniGuncelle();
    }
  });

  document.getElementById('btn-ses-ac-kapa').addEventListener('click', (e) => {
    sesAcik = !sesAcik;
    e.target.textContent = sesAcik ? '🔊' : '🔇';
  });

  document.getElementById('btn-ana-menu').addEventListener('click', () => ekranGoster('karsilama-ekrani'));
  document.getElementById('btn-sonuc-menu').addEventListener('click', () => ekranGoster('karsilama-ekrani'));
  
  document.getElementById('btn-tekrar-oyna').addEventListener('click', () => {
    oyunuBaslat(secilenMod === 'Hızlı Oyun' ? 'hizli' : 'tam');
  });

  document.getElementById('btn-gecmis-skorlar').addEventListener('click', () => {
    puanTablosunuCiz();
    document.getElementById('sonuc-oyuncu-adi').textContent = 'Tüm Kaşifler';
    document.getElementById('final-skor').textContent = '-';
    ekranGoster('sonuc-ekrani');
  });
}

function oyunuBaslat(modTipi) {
  const girilenAd = document.getElementById('oyuncu-adi').value.trim();
  oyuncuAdi = girilenAd || 'Genç Kaşif';

  document.querySelectorAll('#harita-alani svg path, #harita-alani svg g').forEach(el => {
    el.classList.remove('yerlesti', 'bilinemedi');
  });

  const karisikIller = diziyiKaristir(tumIller);

  if (modTipi === 'hizli') {
    secilenMod = 'Hızlı Oyun';
    oyunSorulari = karisikIller.slice(0, Math.min(10, karisikIller.length));
  } else {
    secilenMod = 'Tam Harita';
    oyunSorulari = karisikIller;
  }

  aktifIndex = 0;
  toplamSkor = 0;
  document.getElementById('toplam-skor').textContent = '0';
  ekranGoster('oyun-ekrani');
  soruyuYukle();
}

function soruyuYukle() {
  const sehir = oyunSorulari[aktifIndex];
  acilanIpucuSayisi = 1;
  soruPuani = 10;

  document.getElementById('soru-sayac').textContent = `${aktifIndex + 1}/${oyunSorulari.length}`;
  document.getElementById('btn-ipucu-iste').disabled = false;

  ipucuVePuaniGuncelle();
  siklariOlustur(sehir);
}

function ipucuVePuaniGuncelle() {
  const sehir = oyunSorulari[aktifIndex];
  document.getElementById('soru-puani').textContent = soruPuani;

  const listeEl = document.getElementById('ipuclari-listesi');
  listeEl.innerHTML = '';

  for (let i = 0; i < acilanIpucuSayisi; i++) {
    const div = document.createElement('div');
    div.className = 'ipucu-satir';
    div.innerHTML = `<strong>${i + 1}. İpucu:</strong> ${sehir.ipuclari[i].metin}`;
    listeEl.appendChild(div);
  }

  const aktifIpucu = sehir.ipuclari[acilanIpucuSayisi - 1];
  const resimEl = document.getElementById('ipucu-resim');
  
  resimEl.src = aktifIpucu.gorsel;
  resimEl.onerror = () => {
    resimEl.onerror = null;
    resimEl.src = yerTutucuGorselUret(aktifIpucu.etiket);
  };
  document.getElementById('ipucu-etiket').textContent = `📸 ${aktifIpucu.etiket}`;

  if (acilanIpucuSayisi === 4) {
    document.getElementById('btn-ipucu-iste').disabled = true;
  }
}

function siklariOlustur(dogruSehir) {
  let celdiriciler = diziyiKaristir(dogruSehir.yakin_iller || []);
  const digerAdlar = tumIller.map(i => i.ad).filter(ad => ad !== dogruSehir.ad && !celdiriciler.includes(ad));
  celdiriciler = [...celdiriciler, ...diziyiKaristir(digerAdlar)].slice(0, 5);

  const altiSik = diziyiKaristir([dogruSehir.ad, ...celdiriciler]);

  const alan = document.getElementById('siklar-alani');
  alan.innerHTML = '';

  altiSik.forEach(ilAdi => {
    const btn = document.createElement('button');
    btn.className = 'sik-btn';
    btn.textContent = ilAdi;
    btn.addEventListener('click', () => cevabiKontrolEt(btn, ilAdi, dogruSehir));
    alan.appendChild(btn);
  });
}

function cevabiKontrolEt(buton, secilenAd, dogruSehir) {
  if (secilenAd === dogruSehir.ad) {
    buton.classList.add('dogru');
    document.querySelectorAll('.sik-btn').forEach(b => b.disabled = true);
    sesCal('dogru');

    toplamSkor += soruPuani;
    document.getElementById('toplam-skor').textContent = toplamSkor;

    konfetiPatlat();

    sehriHaritayaUcur(dogruSehir, () => {
      sonrakiSoruyaGec();
    });

  } else {
    buton.classList.add('yanlis');
    buton.disabled = true;
    sesCal('yanlis');

    if (acilanIpucuSayisi < 4) {
      acilanIpucuSayisi++;
      soruPuani = Math.max(4, soruPuani - 2);
      ipucuVePuaniGuncelle();
    } else {
      soruPuani = 0;
      document.getElementById('soru-puani').textContent = '0';

      document.querySelectorAll('.sik-btn').forEach(b => {
        b.disabled = true;
        if (b.textContent === dogruSehir.ad) {
          b.classList.add('dogru');
        }
      });

      const hedefEl = haritadaIliBul(dogruSehir);
      haritaElemaniniBoya(hedefEl, 'bilinemedi');

      setTimeout(() => {
        sonrakiSoruyaGec();
      }, 1800);
    }
  }
}

function sonrakiSoruyaGec() {
  aktifIndex++;
  if (aktifIndex < oyunSorulari.length) {
    soruyuYukle();
  } else {
    oyunuBitir();
  }
}

function sehriHaritayaUcur(dogruSehir, tamamlandiCallback) {
  const hedefEl = haritadaIliBul(dogruSehir);
  if (!hedefEl) {
    setTimeout(tamamlandiCallback, 800);
    return;
  }

  const svgAna = document.querySelector('#harita-alani svg');
  const viewBox = svgAna.getAttribute('viewBox') || '1 0 1436 629';

  const klonSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  klonSvg.setAttribute('viewBox', viewBox);
  klonSvg.classList.add('ucan-sehir-klon');

  const klonParca = hedefEl.cloneNode(true);
  if (klonParca.tagName.toLowerCase() === 'path') {
    klonParca.style.fill = '#ff9800';
    klonParca.style.stroke = '#e65100';
    klonParca.style.strokeWidth = '3px';
  } else {
    klonParca.querySelectorAll('path').forEach(p => {
      p.style.fill = '#ff9800';
      p.style.stroke = '#e65100';
      p.style.strokeWidth = '3px';
    });
  }
  klonSvg.appendChild(klonParca);

  const svgRect = svgAna.getBoundingClientRect();
  klonSvg.style.width = `${svgRect.width}px`;
  klonSvg.style.height = `${svgRect.height}px`;
  klonSvg.style.left = `${svgRect.left}px`;
  klonSvg.style.top = `${svgRect.top + 220}px`;
  klonSvg.style.transform = 'scale(1.25)';

  document.body.appendChild(klonSvg);

  requestAnimationFrame(() => {
    klonSvg.style.top = `${svgRect.top}px`;
    klonSvg.style.transform = 'scale(1)';
  });

  setTimeout(() => {
    klonSvg.remove();
    haritaElemaniniBoya(hedefEl, 'yerlesti');
    tamamlandiCallback();
  }, 900);
}

function oyunuBitir() {
  document.getElementById('sonuc-oyuncu-adi').textContent = oyuncuAdi;
  document.getElementById('final-skor').textContent = toplamSkor;

  const maxPuan = oyunSorulari.length * 10;
  const oran = toplamSkor / maxPuan;
  let unvan = '🌱 Meraklı Gezgin';
  if (oran >= 0.85) unvan = '👑 Efsane Türkiye Kaşifi';
  else if (oran >= 0.65) unvan = '🧭 Usta Coğrafyacı';
  else if (oran >= 0.45) unvan = '🎒 Yol Arkadaşı';

  document.getElementById('unvan-rozeti').textContent = unvan;

  skoruKaydet(oyuncuAdi, secilenMod, toplamSkor);
  puanTablosunuCiz();
  ekranGoster('sonuc-ekrani');
}

function skoruKaydet(ad, mod, puan) {
  const kayitlar = JSON.parse(localStorage.getItem('tr_kasif_skorlar') || '[]');
  kayitlar.push({ ad, mod, puan, tarih: Date.now() });
  kayitlar.sort((a, b) => b.puan - a.puan);
  localStorage.setItem('tr_kasif_skorlar', JSON.stringify(kayitlar.slice(0, 15)));
}

function puanTablosunuCiz() {
  const kayitlar = JSON.parse(localStorage.getItem('tr_kasif_skorlar') || '[]');
  const govde = document.getElementById('puan-tablosu-govde');
  govde.innerHTML = '';

  if (kayitlar.length === 0) {
    govde.innerHTML = '<tr><td colspan="4">Henüz kayıtlı skor yok. İlk kaşif sen ol!</td></tr>';
    return;
  }

  kayitlar.forEach((k, i) => {
    const madalya = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}.`;
    govde.innerHTML += `
      <tr>
        <td>${madalya}</td>
        <td><strong>${String(k.ad).replace(/&/g, '&amp;').replace(/</g, '&lt;')}</strong></td>
        <td>${k.mod}</td>
        <td><strong>${k.puan}</strong></td>
      </tr>
    `;
  });
}
