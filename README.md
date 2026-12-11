# ADAYA — Aplikasi Dana & Anggaran Yayasan (frontend)

Frontend statis (HTML/CSS/JS murni, tanpa framework) untuk sistem keuangan terpusat yayasan pendidikan. Backend-nya adalah Google Apps Script sebagai REST API.

- Satu-satunya pengaturan: `js/config.js` (URL `/exec` Apps Script).
- Hosting: GitHub Pages (Settings → Pages → main / root).
- Panduan lengkap: `PANDUAN-INSTALASI.md`.

## Struktur
```
index.html
css/style.css
js/config.js       ← isi URL /exec
js/ikon.js         ikon SVG
js/inti.js         API, cache data (SWR + batch + prefetch), sesi
js/ui.js           komponen: format rupiah, modal, toast, berkas, grafik
js/app.js          router, kerangka, login
js/hal-keuangan.js Beranda, Setoran, RAB, Pencairan
js/hal-mutasi.js   Subsidi Silang, Penyesuaian, Pencarian, Laporan
js/hal-admin.js    Profil Unit, Pengaturan
```
