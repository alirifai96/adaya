# ADAYA — Aplikasi Dana & Anggaran Yayasan (frontend)

Frontend statis PWA (HTML/CSS/JS murni, tanpa framework, bisa dipasang di HP) untuk sistem keuangan terpusat yayasan pendidikan. Backend-nya adalah Google Apps Script sebagai REST API.

- Satu-satunya pengaturan: `js/config.js` (URL `/exec` Apps Script).
- Hosting: GitHub Pages (Settings → Pages → main / root).
- Panduan lengkap: `PANDUAN-INSTALASI.md`.

## Struktur
```
index.html
manifest.json      PWA (nama, ikon, warna)
sw.js              service worker (cache aset, offline)
icons/             ikon aplikasi 192/512
css/style.css
js/config.js       ← isi URL /exec
js/ikon.js         ikon SVG
js/inti.js         API, cache data (SWR + batch + prefetch), sesi
js/ui.js           komponen: format rupiah, modal, toast, berkas, grafik
js/app.js          router, kerangka, login
js/hal-keuangan.js Beranda, Setoran, Pencairan
js/hal-rapbs.js    RAPBS (pendapatan, belanja per kegiatan, perubahan)
js/hal-mutasi.js   Subsidi Silang, Penyesuaian, Pencarian, Laporan
js/hal-admin.js    Profil Unit, Pengaturan
```
