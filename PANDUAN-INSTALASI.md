# Panduan Instalasi ADAYA v1.1.0

**ADAYA** (Aplikasi Dana & Anggaran Yayasan) terdiri dari dua bagian:

| Bagian | Isi | Tempat |
|---|---|---|
| **Backend** | 13 berkas `.gs` + `appsscript.json` | Google Apps Script di akun Google pemilik yayasan |
| **Frontend (PWA)** | `index.html`, `manifest.json`, `sw.js`, folder `css/`, `js/`, `icons/` | GitHub Pages (gratis); bisa dipasang di HP seperti aplikasi |

Data tersimpan di Google Sheets dan berkas unggahan di Google Drive milik akun pemilik. Waktu pemasangan sekitar 45–60 menit.

---

## A. Backend (Google Apps Script)

### A1. Buat proyek
1. Masuk ke Google dengan **akun pemilik yayasan**. Spreadsheet, folder Drive, dan email notifikasi akan memakai akun ini.
2. Buka <https://script.google.com/home/projects/create>.
3. Ganti judul proyek menjadi **ADAYA Backend**.

### A2. Tampilkan `appsscript.json`
⚙ **Setelan proyek** → centang **Tampilkan file manifes "appsscript.json" di editor** → kembali ke **Editor**.

### A3. Tempel 14 berkas
Urutan yang disarankan (urutan lain tetap berjalan):

| No | Berkas | Isi |
|---|---|---|
| 1 | `appsscript.json` | Sudah ada. Cukup ganti isinya |
| 2 | `Config.gs` | Ganti nama `Kode.gs` bawaan menjadi `Config` |
| 3 | `Core.gs` | Pintu masuk API, cache, mesin database |
| 4 | `Auth.gs` | Login Google, akses darurat, token sesi |
| 5 | `Master.gs` | Pengguna, unit, tahun, pos anggaran, pengaturan |
| 6 | `Berkas.gs` | Unggah dan buka berkas Drive |
| 7 | `Setoran.gs` | Setoran dan verifikasi |
| 8 | `Rapbs.gs` | RAPBS: pendapatan, belanja per kegiatan, pengesahan, perubahan, PDF |
| 9 | `Pencairan.gs` | Pengajuan, persetujuan, dan eksekusi pencairan |
| 10 | `Mutasi.gs` | Subsidi silang dan penyesuaian |
| 11 | `Laporan.gs` | Saldo, beranda, pencarian, laporan |
| 12 | `Notifikasi.gs` | Antrean email |
| 13 | `Migrasi.gs` | Impor data dari spreadsheet lain |
| 14 | `Sistem.gs` | `setupAppEnvironment`, pemicu, cadangan |

Untuk setiap berkas `.gs`: klik **+** → **Skrip** → ketik nama tanpa `.gs` → tempel isinya → **Ctrl+S**.

### A4. Jalankan `setupAppEnvironment` (sekali)
1. Buka `Sistem.gs` dan pilih fungsi **setupAppEnvironment** di bilah atas. Klik **▷ Jalankan**.
2. Beri izin: **Tinjau izin** → pilih akun → **Lanjutan** → **Buka ADAYA Backend (tidak aman)** → **Izinkan**. Peringatan ini wajar karena aplikasi buatan sendiri.
3. Tunggu sampai log menulis **✅ Setup selesai**.

Setup otomatis membuat:
- folder Drive *ADAYA* beserta subfolder unggahan, ekspor, dan cadangan
- spreadsheet database berisi 17 tab
- data awal: unit SMP, MA, SMK, 8 pos anggaran, dan tahun anggaran berjalan
- pemicu otomatis: email dan pemanasan cache tiap 5 menit, cadangan setiap Minggu pukul 01.00

### A5. Catat kata sandi darurat
Log setup menampilkan:
```
🔐 AKSES DARURAT (catat sekarang — hanya tampil sekali, ganti setelah login pertama)
   Nama pengguna : darurat
   Kata sandi    : (16 karakter acak)
```
Simpan sandi ini. Bila hilang, jalankan fungsi `resetAksesDarurat` untuk membuat sandi baru.

### A6. Deploy sebagai Aplikasi Web
1. Klik **Deploy** → **Deployment baru**, lalu ikon roda gigi → **Aplikasi web**.
2. Isi **Jalankan sebagai: Saya** dan **Yang memiliki akses: Siapa saja** (bukan "Siapa saja yang memiliki Akun Google").
3. Klik **Deploy**, lalu salin **URL Aplikasi web** yang berakhiran `/exec`.
4. Uji dengan membuka URL itu di browser. Hasilnya harus diawali `{"success":true`.

> Akses "Siapa saja" tetap aman. Setiap permintaan diperiksa token login dan peran di server.

---

## B. Frontend (GitHub Pages)

### B1. Ekstrak ZIP
Ekstrak `adaya-frontend-v1.1.0.zip`. Folder hasil ekstraksi langsung berisi `index.html`, `manifest.json`, `sw.js`, serta folder `css/`, `js/`, dan `icons/`. **Folder inilah yang dikirim ke GitHub.** Jangan masuk lebih dalam, jangan naik satu tingkat.

### B2. Isi alamat server
Buka `js/config.js` dengan Notepad, lalu ganti `GANTI_DENGAN_URL_EXEC_APPS_SCRIPT` dengan URL `/exec` dari A6:
```js
window.CONFIG = { GAS_API_URL: 'https://script.google.com/macros/s/AKfycb…/exec' };
```

### B3. Pasang Git dan atur identitas (sekali saja)
```bash
git config --global user.name "Nama Anda"
git config --global user.email "email-github@contoh.com"
```

### B4. Buat repository
Buka <https://github.com/new>, isi nama `adaya`, pilih **Public**, dan **jangan** centang README.

### B5. Kirim ke GitHub
Buka PowerShell **di folder hasil ekstraksi**. Caranya: klik bilah alamat File Explorer, ketik `powershell`, lalu Enter. Periksa dulu dengan `dir`: harus terlihat `index.html` di baris atas. Setelah itu:
```bash
git init
git add .
git commit -m "ADAYA v1.1.0"
git branch -M main
git remote add origin https://github.com/USERNAME/adaya.git
git push -u origin main
```
Bila diminta password, pakai **Personal Access Token**, bukan sandi akun GitHub. Buat token di <https://github.com/settings/tokens> dengan centang **repo**. Saat token ditempel, layar memang tidak menampilkan apa pun.

### B6. Aktifkan GitHub Pages
Repository → **Settings** → **Pages** → **Deploy from a branch** → **main** / **(root)** → **Save**, lalu centang **Enforce HTTPS**. Setelah 1–2 menit, situs aktif di `https://USERNAME.github.io/adaya/`.

---

## C. Login Google (Client ID)

1. Buka <https://console.cloud.google.com/projectcreate> dan buat proyek **ADAYA**.
2. Buka **Google Auth Platform → Branding** → **Get started**. Isi nama aplikasi dan email, lalu pilih Audience **External**. Setelah itu buka **Audience** → **Publish app**.
3. Buka **Clients → Create client** → **Web application**. Di **Authorized JavaScript origins**, isi `https://USERNAME.github.io` (tanpa `/adaya` dan tanpa garis miring di akhir).
4. Salin **Client ID** (berakhiran `.apps.googleusercontent.com`).

---

## D. Masuk pertama & setelan awal (Super Admin)

1. Buka `https://USERNAME.github.io/adaya/#darurat`, lalu masuk dengan `darurat` dan sandi dari A5.
2. **Pengaturan → Keamanan**: tempel Client ID lalu **Simpan**. Di bagian **Akses Darurat**, buat sandi baru (minimal 12 karakter, berisi huruf dan angka).
3. **Pengaturan → Umum**: isi nama yayasan, alamat, dan kota. Klik **Pakai alamat sekarang** untuk alamat situs (dipakai di tautan email).
4. **Pengaturan → Pengguna**: tambahkan email Google Ketua Yayasan, Bendahara Yayasan, dan tiap Bendahara Unit beserta unitnya. Tambahkan juga email Anda sendiri sebagai **Super Admin** agar bisa masuk dengan Google.
5. **Pengaturan → Unit Sekolah / Tahun Anggaran / Pos Anggaran**: periksa dan sesuaikan data awal.
6. Minta setiap Bendahara Unit membuka **Profil Unit** untuk mengisi kepala sekolah, jumlah siswa, dan rekening resmi. Rekening langsung terkunci setelah disimpan.
7. (Opsional) **Pengaturan → Impor & Data**: klik **Buat templat impor**, isi data lama, lalu **Pindai** dan **Jalankan Impor**.

---

## Alur kerja harian

| Langkah | Siapa | Menu |
|---|---|---|
| Catat setoran dan unggah bukti | Bendahara Unit | Setoran → Tambah Setoran |
| Verifikasi setoran (saldo bertambah) | Bendahara Yayasan | Setoran → Verifikasi |
| Susun **RAPBS** tahunan: target pendapatan per sumber dana + belanja per kegiatan/pos → ekspor PDF → tanda tangan → unggah → ajukan | Bendahara Unit | RAPBS |
| Sahkan atau tolak RAPBS (email otomatis ke Ketua) | Ketua Yayasan | RAPBS / Beranda |
| Ajukan pencairan **per kegiatan** RAPBS yang disahkan (tombol **Ajukan** di baris kegiatan) | Bendahara Unit | RAPBS / Pencairan |
| Setujui pencairan | Ketua Yayasan | Pencairan |
| Transfer, unggah bukti, tandai selesai (email ke Bendahara Unit) | Bendahara Yayasan | Pencairan → detail |
| Subsidi silang dan koreksi saldo | Bendahara Yayasan | Subsidi Silang / Penyesuaian |
| Ubah anggaran di tengah tahun: **Buat RAPBS-Perubahan** → ubah → ajukan → disahkan | Bendahara Unit → Ketua | RAPBS |

**Tentang RAPBS:**
- Satu RAPBS per unit per tahun anggaran, berisi **A. Pendapatan** (target per sumber dana) dan **B. Belanja** (satu baris = satu kegiatan dengan pos anggarannya).
- Setelah disahkan, RAPBS terkunci. Perubahan dibuat lewat **RAPBS-Perubahan** (versi baru). Versi lama berstatus *Diganti*, tetapi tetap tersimpan.
- Pencairan dihitung per kegiatan: jumlah tidak boleh melebihi sisa pagu kegiatan itu. RAPBS-Perubahan tidak boleh menghapus kegiatan yang sudah dipakai pencairan, atau menurunkan anggarannya di bawah jumlah yang sudah dipakai.
- Laporan → **Realisasi RAPBS** menampilkan serapan per pos dan per kegiatan. Laporan → **Pendapatan** membandingkan target dengan setoran terverifikasi.

**Rumus saldo unit:** setoran terverifikasi + subsidi masuk + penyesuaian(+) − pencairan selesai − subsidi keluar − penyesuaian(−).

---

## E. Pasang di HP dan laptop (PWA)

ADAYA bisa dipasang seperti aplikasi: ikon di layar utama, terbuka layar penuh, dan halaman yang pernah dibuka tetap tampil saat sinyal hilang.

- **Android (Chrome)**: buka alamat situs → menu **⋮** → **Instal aplikasi** atau **Tambahkan ke layar utama**. Bisa juga lewat tombol **Pasang Aplikasi** di bagian bawah menu kiri ADAYA.
- **iPhone/iPad (Safari)**: buka alamat situs di **Safari** → tombol **Bagikan** → **Tambahkan ke Layar Utama** → **Tambah**.
- **Laptop (Chrome/Edge)**: klik ikon pasang di ujung kanan kolom alamat, atau menu profil ADAYA → **Pasang aplikasi di perangkat ini**.

Saat offline, data yang sudah dibuka tetap bisa dilihat. Menyimpan perlu koneksi internet.

---

## Memperbarui aplikasi

- **Frontend**: ubah berkas, lalu jalankan `git add .`, `git commit -m "pembaruan"`, dan `git push`. GitHub Pages memperbarui situs dalam 1–2 menit. Pengguna akan melihat pesan **Versi baru ADAYA tersedia → Muat ulang**. Bila Anda mengubah berkas di `css/` atau `js/`, naikkan juga angka `VERSI` di `sw.js` dan `?v=` di `index.html`.
- **Backend**: tempel kode baru, lalu **Deploy → Kelola deployment → ✏️ → Versi: Versi baru → Deploy**. URL `/exec` tetap sama.
- **Mengedit langsung di Google Sheets**: perubahan terlihat paling lambat 1 jam, atau langsung setelah **Pengaturan → Impor & Data → Bersihkan cache server**.

---

## Keamanan

- Rahasia (`SESSION_SECRET`, hash sandi darurat, `GOOGLE_CLIENT_ID`, ID spreadsheet dan folder) hanya tersimpan di **Script Properties**, tidak di kode, Sheets, atau browser.
- Frontend hanya memegang URL `/exec`, yang memang bukan rahasia.
- Sesi berlaku 12 jam dan diperpanjang otomatis. Menonaktifkan pengguna atau mengubah perannya langsung mengakhiri sesinya.
- Nomor rekening tampil utuh hanya untuk Bendahara Yayasan dan Super Admin.
- Setoran tidak bisa dihapus atau diedit. Koreksi dilakukan lewat Penyesuaian. Semua tindakan tercatat di Log Aktivitas.
- **Jangan** membagikan spreadsheet database dan **jangan** menambah editor proyek Apps Script sembarangan, karena editor proyek bisa melihat Script Properties.
- Bila curiga ada kebocoran, jalankan `rotasiSecretSesi` di editor. Semua pengguna harus login ulang.

---

## Jika ada masalah

| Gejala | Solusi |
|---|---|
| "Konfigurasi belum lengkap" | `js/config.js` belum diisi URL `/exec`. Ulangi B2, lalu push |
| "Tidak dapat terhubung ke server" / "Server membalas tidak valid" | Pastikan URL berakhiran `/exec` dan akses deployment **Siapa saja** |
| Tombol Google tidak muncul / error origin | Client ID belum diisi (D2) atau origin salah (C3). Origin cukup `https://USERNAME.github.io` |
| "Email … belum terdaftar" | Tambahkan email di **Pengaturan → Pengguna** |
| Situs GitHub Pages 404 | `index.html` tidak berada di root repository. Push ulang dari folder hasil ekstraksi |
| Email notifikasi tidak terkirim | Periksa **Pengaturan → Umum → Email notifikasi** dan **Pengaturan → Keamanan → Status Sistem**. Kuota email Google gratis ±100 per hari |
| "…is not defined" saat Jalankan | Ada berkas yang belum ditempel atau belum disimpan |
| Tampilan masih versi lama | Klik **Muat ulang** pada pesan versi baru, atau tutup aplikasi lalu buka lagi. Di laptop, tekan **Ctrl+Shift+R** |
| Tombol "Pasang Aplikasi" tidak muncul | Situs harus dibuka lewat **https** (GitHub Pages sudah https). Di iPhone, pasang lewat Safari → Bagikan → Tambahkan ke Layar Utama |
| "RAPBS … untuk tahun ini sudah ada" | Satu unit hanya punya satu RAPBS per tahun. Buka RAPBS tersebut; bila sudah disahkan, gunakan **Buat RAPBS-Perubahan** |

## Batasan yang perlu diketahui

- Transfer bank tetap dilakukan manual oleh Bendahara Yayasan. Aplikasi mencatat hasilnya.
- Berkas unggahan maksimal 5 MB (PDF/JPG/PNG).
- Pemicu otomatis memakai kuota waktu Apps Script. Akun gratis ±90 menit/hari, cukup untuk pemicu 5 menit. Pemanasan bisa dimatikan dengan menambah Script Property `KEEP_WARM` = `off`.
