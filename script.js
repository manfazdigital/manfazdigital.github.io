// ISI DI SINI. Bagian kontak mengikuti dua baris ini.
const WHATSAPP = '6282136819407'; // format 62..., tanpa spasi atau tanda plus
const EMAIL = 'manfazdigital@gmail.com';

const $ = (s) => document.querySelector(s);
const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Menu HP
const menu = $('.menu');
const nav = $('#nav');
const buka = (ya) => {
  nav.classList.toggle('buka', ya);
  menu.setAttribute('aria-expanded', ya);
  menu.setAttribute('aria-label', ya ? 'Tutup menu' : 'Buka menu');
  document.documentElement.classList.toggle('terkunci', ya);
};
matchMedia('(min-width: 821px)').onchange = () => buka(false);
menu.onclick = () => buka(!nav.classList.contains('buka'));
nav.onclick = (e) => { if (e.target.closest('a')) buka(false); };
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && nav.classList.contains('buka')) { buka(false); menu.focus(); }
});

// Pembuka: ikon M tersusun dari piksel dan menyingkir saat didekati penunjuk.
// Kalau kanvas tidak tersedia (misalnya dibuka langsung dari file), logo biasa tetap tampil.
{
  const medan = $('#medan');
  const hero = $('.hero');
  const img = medan.querySelector('img');
  const kanvas = document.createElement('canvas');
  const c = kanvas.getContext('2d');
  let titik = [], lepas = [], sisi = 8, W = 0, H = 0, kotak, jalan = 0, tampak = true;
  const kursor = { x: -999, y: -999 };

  const siapkan = (pertama) => {
    const r = medan.getBoundingClientRect();
    const g = img.getBoundingClientRect();
    const skala = Math.min(devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    kanvas.width = W * skala; kanvas.height = H * skala;
    c.setTransform(skala, 0, 0, skala, 0, 0);
    kotak = { x: g.left - r.left, y: g.top - r.top, w: g.width, h: g.height };
    sisi = Math.max(5, Math.round(g.width / 64));
    const kol = Math.floor(g.width / sisi), bar = Math.floor(g.height / sisi);
    const o = document.createElement('canvas');
    o.width = kol; o.height = bar;
    const oc = o.getContext('2d', { willReadFrequently: true });
    oc.drawImage(img, 0, 0, kol, bar);
    const d = oc.getImageData(0, 0, kol, bar).data;
    titik = [];
    for (let y = 0; y < bar; y++) for (let x = 0; x < kol; x++) {
      const i = (y * kol + x) * 4;
      if (d[i + 3] < 128) continue;
      const hx = kotak.x + x * sisi, hy = kotak.y + y * sisi;
      const sebar = pertama && !tenang;
      titik.push({
        hx, hy, vx: 0, vy: 0,
        x: sebar ? hx + 200 + Math.random() * W * .5 : hx,
        y: sebar ? hy - 100 - Math.random() * H * .7 : hy,
        tunda: sebar ? (kol - x + y) * .5 + Math.random() * 14 : 0,
        warna: `rgb(${d[i]},${d[i + 1]},${d[i + 2]})`,
      });
    }
  };

  const gambar = () => {
    c.clearRect(0, 0, W, H);
    const s = sisi - 1.5;
    for (const t of titik) { c.fillStyle = t.warna; c.fillRect(t.x, t.y, s, s); }
    for (const l of lepas) {
      c.globalAlpha = Math.min(1, l.umur / 60) * .9;
      c.fillStyle = '#0080FF'; c.fillRect(l.x, l.y, l.s, l.s);
    }
    c.globalAlpha = 1;
  };

  const gerak = () => {
    for (const t of titik) {
      if (t.tunda > 0) { t.tunda--; continue; }
      const dx = t.x - kursor.x, dy = t.y - kursor.y, jarak = dx * dx + dy * dy;
      if (jarak < 8100) {
        const j = Math.sqrt(jarak) || 1, dorong = (90 - j) / 90 * 2.6;
        t.vx += dx / j * dorong; t.vy += dy / j * dorong;
      }
      t.vx = (t.vx + (t.hx - t.x) * .035) * .82;
      t.vy = (t.vy + (t.hy - t.y) * .035) * .82;
      t.x += t.vx; t.y += t.vy;
    }
    // piksel yang terus bergerak keluar dari sudut kanan atas
    if (lepas.length < 14 && Math.random() < .05) {
      lepas.push({ x: kotak.x + kotak.w * (.86 + Math.random() * .12), y: kotak.y + kotak.h * Math.random() * .25, s: sisi * (.8 + Math.random() * 1.4), v: .3 + Math.random() * .5, umur: 200 });
    }
    lepas.forEach((l) => { l.x += l.v; l.y -= l.v * .7; l.umur--; });
    lepas = lepas.filter((l) => l.umur > 0);
  };

  // Kecepatan mengikuti waktu, jadi sama di layar 60 Hz maupun 120 Hz
  let lalu = 0, sisa = 0;
  const langkah = (kini) => {
    sisa += Math.min(kini - (lalu || kini - 17), 1500) / (1000 / 60);
    lalu = kini;
    for (; sisa >= 1; sisa--) gerak();
    gambar();
    jalan = tampak ? requestAnimationFrame(langkah) : (lalu = 0);
  };

  img.decode().then(() => {
    siapkan(true);
    img.style.visibility = 'hidden';
    medan.append(kanvas);
    if (tenang) gambar();
    else {
      new IntersectionObserver(([e]) => {
        tampak = e.isIntersecting;
        if (tampak && !jalan) jalan = requestAnimationFrame(langkah);
      }).observe(hero);
      hero.addEventListener('pointermove', (e) => {
        const r = medan.getBoundingClientRect();
        kursor.x = e.clientX - r.left; kursor.y = e.clientY - r.top;
      });
      const pergi = () => { kursor.x = kursor.y = -999; };
      hero.addEventListener('pointerleave', pergi);
      hero.addEventListener('pointercancel', pergi);
    }
    new ResizeObserver(() => {
      const r = medan.getBoundingClientRect();
      if (Math.abs(r.width - W) < 1 && Math.abs(r.height - H) < 1) return;
      siapkan(false); gambar();
    }).observe(medan);
  }).catch(() => {});
}

// Kartu portofolio bertumpuk: beri tahu CSS tinggi tiap kartu
{
  const ukur = new ResizeObserver((isi) => isi.forEach(({ target }) => target.style.setProperty('--t', target.offsetHeight + 'px')));
  document.querySelectorAll('.kartu').forEach((k) => ukur.observe(k));
}

// Kartu Ibrahimy berjalan sendiri ke samping. Isinya digandakan supaya putarannya tidak terputus.
// Berhenti saat ditunjuk, digeser, difokus lewat papan ketik, atau dijeda dengan tombol.
if (!tenang) {
  const rel = $('.modul');
  const tombol = $('.jeda');
  const asli = [...rel.children];
  asli.forEach((li) => {
    const salinan = li.cloneNode(true);
    salinan.setAttribute('aria-hidden', 'true');
    rel.append(salinan);
  });
  const LAJU = 45; // piksel per detik
  let dijeda = false, ditunjuk = false, tampak = false, tunggu = 0, lalu = 0, posisi = 0, jalan = 0;
  const langkah = (kini) => {
    const dt = Math.min(kini - (lalu || kini), 100);
    lalu = kini;
    if (dijeda || ditunjuk || kini < tunggu || rel.matches(':focus-visible')) posisi = rel.scrollLeft;
    else {
      const putaran = rel.children[asli.length].offsetLeft - asli[0].offsetLeft;
      posisi = (posisi + LAJU * dt / 1000) % putaran;
      rel.scrollLeft = posisi;
    }
    jalan = tampak ? requestAnimationFrame(langkah) : (lalu = 0);
  };
  const tahan = () => { tunggu = performance.now() + 2500; };
  rel.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') ditunjuk = true; });
  rel.addEventListener('pointerleave', () => { ditunjuk = false; });
  rel.addEventListener('touchstart', () => { tunggu = Infinity; }, { passive: true });
  ['touchend', 'touchcancel', 'wheel'].forEach((n) => rel.addEventListener(n, tahan, { passive: true }));
  tombol.hidden = false;
  tombol.onclick = () => { dijeda = !dijeda; tombol.textContent = dijeda ? 'Putar' : 'Jeda'; };
  new IntersectionObserver(([e]) => {
    tampak = e.isIntersecting;
    if (tampak && !jalan) jalan = requestAnimationFrame(langkah);
  }).observe(rel);
}

// Ilustrasi jadwal: kelas yang bertumpuk dipindahkan ke slot kosong
{
  const papan = $('.papan');
  const status = $('#jadwal [role=status]');
  const tombol = $('#jadwal button');
  const HARI = 5, SESI = 4;
  const awal = [0, 0, 0, 1, 1, 6, 6, 6, 8, 12, 12, 13, 13, 17]; // nomor slot
  const kelas = awal.map((slot, i) => {
    const el = document.createElement('b');
    el.textContent = 'ABC'[i % 3] + (Math.floor(i / 3) + 1);
    el.className = 'r' + (i % 3);
    papan.append(el);
    return { el, awal: slot, slot };
  });
  const gambar = () => {
    const isi = {};
    kelas.forEach((k) => (isi[k.slot] ||= []).push(k));
    let bentrok = 0;
    Object.values(isi).forEach((sel) => sel.forEach((k, n) => {
      const tumpuk = sel.length > 1;
      if (tumpuk) bentrok++;
      k.el.classList.toggle('bentrok', tumpuk);
      k.el.style.left = (k.slot % HARI) * 20 + 1 + (tumpuk ? n * 2.5 : 0) + '%';
      k.el.style.top = Math.floor(k.slot / HARI) * 25 + 2 + (tumpuk ? n * 4 : 0) + '%';
      k.el.style.transform = tumpuk ? `rotate(${n * 5 - 4}deg)` : 'none';
    }));
    status.textContent = bentrok ? `${bentrok} kelas bentrok` : 'Semua kelas dapat tempat';
  };
  gambar();
  let rapi = false;
  tombol.onclick = () => {
    if (rapi) kelas.forEach((k) => { k.slot = k.awal; });
    else {
      const terisi = new Set();
      kelas.filter((k) => terisi.has(k.slot) || !terisi.add(k.slot)).forEach((k) => {
        let s = 0;
        while (terisi.has(s)) s = (s + 7) % (HARI * SESI);
        terisi.add(s);
        k.slot = s;
      });
    }
    rapi = !rapi;
    gambar();
    tombol.textContent = rapi ? 'Acak lagi' : 'Susun jadwal';
  };
}

// Tanya jawab: tinggi berubah halus, dan tetap mulus walau diklik lagi di tengah gerakan
if (!tenang) document.querySelectorAll('.tanya details').forEach((d) => {
  const judul = d.querySelector('summary');
  let gerak;
  judul.addEventListener('click', (e) => {
    e.preventDefault();
    const dari = d.offsetHeight;
    const membuka = !d.open || d.classList.contains('menutup');
    gerak?.cancel();
    d.classList.toggle('menutup', !membuka);
    if (membuka) d.open = true;
    const garis = d.offsetHeight - d.clientHeight;
    const ke = membuka ? d.offsetHeight : judul.offsetHeight + garis;
    d.style.overflow = 'hidden';
    gerak = d.animate({ height: [dari + 'px', ke + 'px'] }, { duration: 380, easing: 'cubic-bezier(.2, .8, .2, 1)' });
    gerak.onfinish = () => {
      if (!membuka) d.open = false;
      d.classList.remove('menutup');
      d.style.overflow = '';
    };
  });
});

// Penyusun pesan
{
  const form = $('#pesan');
  const teks = $('#teks');
  const tombol = form.querySelector('button');
  const info = form.querySelector('.info');
  const susun = () => {
    const { apa, siapa, kapan } = Object.fromEntries(new FormData(form));
    const butuh = apa ? `saya butuh ${apa} untuk ${siapa} saya` : `saya ingin bertanya soal website untuk ${siapa} saya`;
    teks.textContent = `Halo Manfaz Digital, ${butuh}. ${kapan} Boleh kita diskusikan?`;
  };
  form.onchange = () => {
    susun();
    if (!tenang) teks.parentElement.animate([{ transform: 'translateY(8px)', opacity: .4 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.2, .8, .2, 1)' });
  };
  susun();
  document.querySelectorAll('[data-pilih]').forEach((a) => a.addEventListener('click', () => {
    form.querySelector(`[name=apa][value="${a.dataset.pilih}"]`).checked = true;
    susun();
  }));
  if (WHATSAPP) tombol.textContent = 'Kirim lewat WhatsApp';
  if (WHATSAPP || EMAIL) info.innerHTML = EMAIL ? `Atau tulis ke <a href="mailto:${EMAIL}">${EMAIL}</a>` : '';
  form.onsubmit = async (e) => {
    e.preventDefault();
    if (WHATSAPP) { open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(teks.textContent)}`, '_blank', 'noopener'); return; }
    try { await navigator.clipboard.writeText(teks.textContent); tombol.textContent = 'Pesan tersalin'; }
    catch { getSelection().selectAllChildren(teks); tombol.textContent = 'Pesan terpilih, silakan salin'; }
    setTimeout(() => { tombol.textContent = 'Salin pesan'; }, 2500);
  };
}
