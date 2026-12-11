/* ADAYA — halaman Profil Unit (Bendahara Unit) dan Pengaturan (Super Admin) */
(function (W) {
  'use strict';
  var U = W.U, H = W.Halaman = W.Halaman || {};
  var esc = U.esc, ik = U.ikon;
  var kepala = function (a, b, c) { return W.kepalaHal(a, b, c); };
  var LABEL_PERAN = { superadmin: 'Super Admin', ketua: 'Ketua Yayasan', bendahara_yayasan: 'Bendahara Yayasan', bendahara_unit: 'Bendahara Unit' };

  /* ===================== PROFIL UNIT ===================== */
  H.profil = {
    judul: 'Profil Unit', kerangka: 'form',
    muat: function () { return [['unit.profil', {}]]; },
    render: function (ctx) {
      return Q('unit.profil', {}).then(function (d) {
        if (ctx.basi()) return;
        var u = d.unit, th = App.tahun() || {}, siswaIni = d.siswa.filter(function (s) { return s.tahun_id === App.tahunId; })[0];
        ctx.el.style.maxWidth = '880px'; ctx.el.style.margin = '0 auto'; ctx.el.style.width = '100%';
        ctx.el.innerHTML = kepala('Profil Unit ' + u.kode, 'Data unit dipakai di RAB, PDF, dan pencairan dana.') +
          '<form class="kartu" id="f-profil" style="display:grid;gap:16px" novalidate data-editor><div class="kartu-h" style="margin-bottom:0"><h3 class="t-md">Identitas Unit</h3></div>' +
          '<div class="grid g2" style="gap:16px"><div class="field"><label>Unit</label><input readonly value="' + esc(u.kode + (u.nama && u.nama !== u.kode ? ' — ' + u.nama : '')) + '"></div>' +
          '<div class="field"><label>Nama kepala sekolah</label><input name="kepala_sekolah" maxlength="120" value="' + esc(u.kepala_sekolah || '') + '" placeholder="Nama lengkap beserta gelar"></div>' +
          '<div class="field"><label>Jumlah siswa tahun ' + esc(th.tahun || '') + '</label><input name="jumlah_siswa" inputmode="numeric" value="' + (siswaIni ? siswaIni.jumlah : '') + '" placeholder="0"' + (App.tahunTerbuka() ? '' : ' readonly') + '></div></div>' +
          '<div class="kartu-h" style="margin:8px 0 0"><h3 class="t-md">Rekening Operasional Resmi</h3></div>' +
          (u.ada_rekening ? '<div class="rek">' + ik('lock') + '<div><b>' + esc(u.bank + ' · ' + u.no_rekening) + '</b><div class="xs muted">Rekening sudah terkunci. Perubahan hanya oleh Super Admin agar tujuan transfer tidak berubah tanpa izin.</div></div></div>'
            : '<div class="catatan warn">' + ik('alert', 'sm') + '<span>Isi dengan teliti. Setelah disimpan, rekening <b>terkunci</b> dan hanya bisa diubah Super Admin. Semua pencairan dana ditransfer ke rekening ini.</span></div>' +
              '<div class="grid g3" style="gap:16px"><div class="field"><label>Nama bank</label><input name="bank" maxlength="60" placeholder="Contoh: BSI"></div><div class="field"><label>Nomor rekening</label><input name="no_rekening" inputmode="numeric" maxlength="30" placeholder="Hanya angka"></div><div class="field"><label>Atas nama</label><input name="atas_nama" maxlength="120"></div></div>') +
          '<div class="baris-btn" style="justify-content:flex-end;border-top:1px solid var(--line);padding-top:16px"><button class="btn utama" type="submit">' + ik('check', 'sm') + ' Simpan Profil</button></div></form>' +
          '<section class="kartu tanpa-pad"><div class="kartu-h" style="padding:20px 24px 12px;margin:0"><h3 class="t-md">Jumlah Siswa per Tahun Anggaran</h3></div>' + (d.siswa.length ? '<table class="tbl"><thead><tr><th>Tahun</th><th class="r">Jumlah siswa</th></tr></thead><tbody>' + d.siswa.map(function (s) { return '<tr><td>' + esc(s.tahun) + '</td><td class="r tabnum">' + s.jumlah + '</td></tr>'; }).join('') + '</tbody></table>' : '<p class="small muted" style="padding:0 24px 20px;margin:0">Belum ada data siswa.</p>') + '</section>';
        ctx.on('submit', '#f-profil', function (e, form) {
          e.preventDefault(); var d0 = U.dataForm(form); d0.tahun_id = App.tahunId;
          if (!App.tahunTerbuka()) delete d0.jumlah_siswa;
          var kirim = function () { App.tulis('unit.profilSimpan', d0, { btn: form.querySelector('[type=submit]'), pesan: 'Profil unit tersimpan.' }).catch(function (er) { U.galatForm(form, er); }); };
          if (d0.no_rekening) U.konfirmasi({ judul: 'Kunci rekening resmi?', pesan: 'Rekening <b>' + esc(d0.bank + ' ' + d0.no_rekening) + '</b> a.n. <b>' + esc(d0.atas_nama) + '</b> akan dikunci sebagai tujuan pencairan. Pastikan sudah benar.', labelOk: 'Ya, simpan' }).then(function (ok) { if (ok) kirim(); });
          else kirim();
        });
      });
    }
  };

  /* ===================== PENGATURAN ===================== */
  var TAB = [['pengguna', 'Pengguna', 'users'], ['unit', 'Unit Sekolah', 'school'], ['tahun', 'Tahun Anggaran', 'cal'], ['pos', 'Pos Anggaran', 'list'],
    ['umum', 'Umum', 'gear'], ['keamanan', 'Keamanan', 'shield'], ['data', 'Impor & Data', 'db'], ['log', 'Log Aktivitas', 'history']];
  H.pengaturan = {
    judul: 'Pengaturan', kerangka: 'tabel',
    muat: function () {
      var t = (W.HST.pengaturan || {}).tab || 'pengguna';
      return t === 'pengguna' ? [['pengguna.list', {}]] : (t === 'umum' || t === 'keamanan') ? [['pengaturan.data', {}]] : t === 'log' ? [['log.list', {}]] : [];
    },
    render: function (ctx) {
      var f = ctx.hst; f.tab = f.tab || 'pengguna';
      return Promise.all(H.pengaturan.muat().map(function (x) { return Q(x[0], x[1]); })).then(function (h) {
        if (ctx.basi()) return;
        ctx.el.innerHTML = kepala('Pengaturan', 'Kelola pengguna, data induk, keamanan, dan impor data. Khusus Super Admin.') +
          '<div class="g-set"><nav class="kartu pad-sm tabs-v">' + TAB.map(function (t) { return '<button type="button" data-tab="' + t[0] + '" class="' + (f.tab === t[0] ? 'on' : '') + '">' + ik(t[2], 'sm') + ' ' + t[1] + '</button>'; }).join('') + '</nav><div id="isi-set" style="display:grid;gap:24px;min-width:0"></div></div>';
        var isi = ctx.el.querySelector('#isi-set');
        ({ pengguna: tabPengguna, unit: tabUnit, tahun: tabTahun, pos: tabPos, umum: tabUmum, keamanan: tabKeamanan, data: tabData, log: tabLog }[f.tab])(ctx, isi, h[0]);
        ctx.on('click', '[data-tab]', function (e, b) {
          f.tab = b.dataset.tab;
          var perlu = H.pengaturan.muat();
          if (perlu.length && !perlu.every(function (x) { return Data.punya(x[0], x[1]); })) Router.tampilkan({ redup: true }); else Router.tampilkan({ diam: true });
        });
      });
    }
  };

  function tabPengguna(ctx, el, rows) {
    var cari = ctx.hst.cariP || '';
    el.innerHTML = '<section class="kartu tanpa-pad"><div class="kartu-h" style="padding:20px 24px 12px;margin:0"><div><h3 class="t-md">Pengguna</h3><span class="xs muted">Hanya email yang terdaftar dan aktif yang bisa masuk dengan Google.</span></div><button class="btn utama sm" type="button" id="tambah-p">' + ik('plus', 'sm') + ' Tambah Pengguna</button></div>' +
      '<div style="padding:0 24px 12px"><input class="inp" id="cari-p" placeholder="Cari nama atau email…" value="' + esc(cari) + '"></div><div id="t-p"></div></section>';
    var gambar = function () {
      var q = cari.toLowerCase(), d = rows.filter(function (r) { return !q || (r.nama + ' ' + r.email).toLowerCase().indexOf(q) > -1; });
      el.querySelector('#t-p').innerHTML = d.length ? '<div class="tbl-wrap"><table class="tbl kartu-hp"><thead><tr><th>Nama</th><th>Email</th><th>Peran</th><th>Unit</th><th>Status</th><th></th></tr></thead><tbody>' +
        d.map(function (r) { return '<tr><td class="utama-td">' + esc(r.nama) + '</td><td data-l="Email">' + esc(r.email) + '</td><td data-l="Peran">' + esc(LABEL_PERAN[r.peran] || r.peran) + '</td><td data-l="Unit">' + esc(r.unit_id ? W.kodeUnit(r.unit_id) : '–') + '</td><td data-l="Status">' + U.chip(r.aktif ? 'Aktif' : 'Nonaktif') + '</td><td class="aksi"><button class="btn xs" type="button" data-edit-p="' + r.id + '">' + ik('edit', 'sm') + ' Ubah</button></td></tr>'; }).join('') + '</tbody></table></div>'
        : U.kosong(rows.length ? 'Tidak ada yang cocok' : 'Belum ada pengguna', rows.length ? '' : 'Tambahkan Ketua Yayasan, Bendahara Yayasan, dan Bendahara Unit.', 'users');
    };
    gambar();
    ctx.on('input', '#cari-p', function (e, i) { cari = ctx.hst.cariP = i.value; gambar(); });
    ctx.on('click', '#tambah-p', function () { formPengguna(null); });
    ctx.on('click', '[data-edit-p]', function (e, b) { formPengguna(rows.filter(function (r) { return r.id === b.dataset.editP; })[0]); });
  }
  function formPengguna(r) {
    r = r || { email: '', nama: '', peran: '', unit_id: '', aktif: true };
    var m = U.modal({ judul: r.id ? 'Ubah Pengguna' : 'Tambah Pengguna', isi: '<form id="f-p" style="display:grid;gap:16px" novalidate>' +
      '<div class="field"><label>Email Google <span class="wjb">*</span></label><input name="email" type="email" value="' + esc(r.email) + '" placeholder="nama@gmail.com atau email domain yayasan"></div>' +
      '<div class="field"><label>Nama lengkap <span class="wjb">*</span></label><input name="nama" value="' + esc(r.nama) + '"></div>' +
      '<div class="field"><label>Peran <span class="wjb">*</span></label><select name="peran">' + U.opsi(Object.keys(LABEL_PERAN).map(function (k) { return { v: k, l: LABEL_PERAN[k] }; }), r.peran, 'Pilih peran…') + '</select></div>' +
      '<div class="field" id="fld-unit"><label>Unit <span class="wjb">*</span></label><select name="unit_id">' + U.opsi(Sesi.boot.unit.map(function (u) { return { v: u.id, l: u.kode }; }), r.unit_id, 'Pilih unit…') + '</select></div>' +
      '<label class="cek"><input type="checkbox" name="aktif"' + (r.aktif ? ' checked' : '') + '> Akun aktif (boleh masuk)</label>' +
      (r.id ? '<p class="xs muted" style="margin:0">Mengubah peran/unit atau menonaktifkan akun akan langsung mengakhiri sesi pengguna tersebut.</p>' : '') + '</form>',
      tombol: [{ label: 'Batal' }, { label: ik('check', 'sm') + ' Simpan', kelas: 'utama', aksi: function (mm, b) {
        var form = mm.$('#f-p'), d = U.dataForm(form); d.id = r.id || '';
        App.tulis('pengguna.simpan', d, { btn: b, pesan: 'Pengguna tersimpan.' }).then(function () { mm.tutup(); }, function (er) { U.galatForm(form, er); });
      } }] });
    var atur = function () { m.$('#fld-unit').hidden = m.$('[name=peran]').value !== 'bendahara_unit'; };
    m.$('[name=peran]').onchange = atur; atur();
  }

  function tabUnit(ctx, el) {
    var rows = Sesi.boot.unit;
    el.innerHTML = '<section class="kartu tanpa-pad"><div class="kartu-h" style="padding:20px 24px 12px;margin:0"><div><h3 class="t-md">Unit Sekolah</h3><span class="xs muted">Rekening resmi hanya bisa diubah di sini.</span></div><button class="btn utama sm" type="button" id="tambah-u">' + ik('plus', 'sm') + ' Tambah Unit</button></div>' +
      '<div class="tbl-wrap"><table class="tbl kartu-hp"><thead><tr><th>Kode</th><th>Nama</th><th>Kepala Sekolah</th><th>Rekening Resmi</th><th></th></tr></thead><tbody>' +
      rows.map(function (u) { return '<tr><td class="utama-td"><b>' + esc(u.kode) + '</b></td><td data-l="Nama">' + esc(u.nama) + '</td><td data-l="Kepala">' + esc(u.kepala_sekolah || '–') + '</td><td data-l="Rekening" class="small">' + (u.no_rekening ? esc(u.bank + ' · ' + u.no_rekening + ' · a.n. ' + u.atas_nama) : '<span class="chip warn">Belum diisi</span>') + '</td><td class="aksi"><button class="btn xs" type="button" data-edit-u="' + u.id + '">' + ik('edit', 'sm') + ' Ubah</button></td></tr>'; }).join('') +
      '</tbody></table></div></section><p class="small muted" style="margin:0">Unit yang dinonaktifkan tidak tampil di aplikasi, tetapi datanya tetap tersimpan.</p>';
    var form = function (u) {
      u = u || { kode: '', nama: '', kepala_sekolah: '', bank: '', no_rekening: '', atas_nama: '', aktif: 'Ya' };
      var m = U.modal({ judul: u.id ? 'Ubah Unit ' + u.kode : 'Tambah Unit', ukuran: 'lebar', isi: '<form id="f-u" class="grid g2" style="gap:16px" novalidate>' +
        '<div class="field"><label>Kode unit <span class="wjb">*</span></label><input name="kode" maxlength="20" value="' + esc(u.kode) + '" placeholder="SMP / MA / SMK"></div>' +
        '<div class="field"><label>Nama unit <span class="wjb">*</span></label><input name="nama" maxlength="120" value="' + esc(u.nama) + '"></div>' +
        '<div class="field" style="grid-column:1/-1"><label>Kepala sekolah</label><input name="kepala_sekolah" value="' + esc(u.kepala_sekolah || '') + '"></div>' +
        '<div class="field"><label>Bank</label><input name="bank" value="' + esc(u.bank || '') + '"></div><div class="field"><label>Nomor rekening</label><input name="no_rekening" inputmode="numeric" value="' + esc(u.no_rekening || '') + '"></div>' +
        '<div class="field" style="grid-column:1/-1"><label>Atas nama</label><input name="atas_nama" value="' + esc(u.atas_nama || '') + '"></div>' +
        '<label class="cek"><input type="checkbox" name="aktif"' + (String(u.aktif) !== 'Tidak' ? ' checked' : '') + '> Unit aktif</label></form>',
        tombol: [{ label: 'Batal' }, { label: ik('check', 'sm') + ' Simpan', kelas: 'utama', aksi: function (mm, b) {
          var fm = mm.$('#f-u'), d = U.dataForm(fm); d.id = u.id || '';
          App.tulis('unit.simpan', d, { btn: b, pesan: 'Unit tersimpan.' }).then(function () { mm.tutup(); }, function (er) { U.galatForm(fm, er); });
        } }] });
      return m;
    };
    ctx.on('click', '#tambah-u', function () { form(null); });
    ctx.on('click', '[data-edit-u]', function (e, b) { form(rows.filter(function (u) { return u.id === b.dataset.editU; })[0]); });
  }

  function tabTahun(ctx, el) {
    var rows = Sesi.boot.tahun;
    el.innerHTML = '<section class="kartu"><div class="kartu-h"><h3 class="t-md">Tambah Tahun Anggaran</h3></div><form id="f-th" class="baris-btn" novalidate><div class="field" style="flex:1;min-width:160px"><input name="tahun" placeholder="Contoh: 2027 atau 2026/2027" maxlength="20"></div><button class="btn utama" type="submit">' + ik('plus', 'sm') + ' Tambah</button></form></section>' +
      '<section class="kartu tanpa-pad"><table class="tbl kartu-hp"><thead><tr><th>Tahun</th><th>Status</th><th></th></tr></thead><tbody>' +
      rows.map(function (t) { return '<tr><td class="utama-td"><b>' + esc(t.tahun) + '</b>' + (t.id === Sesi.boot.tahunAktif ? ' <span class="chip teal">bawaan</span>' : '') + '</td><td data-l="Status">' + U.chip(t.status) + '</td><td class="aksi"><button class="btn ' + (t.status === 'Aktif' ? 'garis-bahaya' : 'garis') + ' xs" type="button" data-th="' + t.id + '">' + (t.status === 'Aktif' ? ik('lock', 'sm') + ' Tutup tahun' : 'Buka kembali') + '</button></td></tr>'; }).join('') +
      '</tbody></table></section><div class="catatan info">' + ik('info', 'sm') + '<span>Tahun yang <b>ditutup</b> menjadi baca-saja: tidak ada setoran, RAB, pencairan, subsidi, atau penyesuaian baru. Data baru memakai tahun aktif terbaru sebagai bawaan.</span></div>';
    ctx.on('submit', '#f-th', function (e, fm) { e.preventDefault(); App.tulis('tahun.simpan', { tahun: fm.tahun.value.trim() }, { btn: fm.querySelector('button'), pesan: 'Tahun anggaran ditambahkan.' }).catch(function (er) { U.galatForm(fm, er); }); });
    ctx.on('click', '[data-th]', function (e, b) {
      var t = rows.filter(function (x) { return x.id === b.dataset.th; })[0], tutup = t.status === 'Aktif';
      U.konfirmasi({ judul: (tutup ? 'Tutup' : 'Buka kembali') + ' tahun ' + t.tahun + '?', pesan: tutup ? 'Semua data tahun ' + esc(t.tahun) + ' menjadi baca-saja.' : 'Data tahun ' + esc(t.tahun) + ' bisa diubah lagi.', labelOk: tutup ? 'Tutup tahun' : 'Buka kembali', bahaya: tutup })
        .then(function (ok) { if (ok) App.tulis('tahun.simpan', { id: t.id, tahun: t.tahun, status: tutup ? 'Ditutup' : 'Aktif' }, { btn: b, pesan: 'Status tahun diperbarui.' }).catch(U.galat); });
    });
  }

  function tabPos(ctx, el) {
    var rows = Sesi.boot.pos;
    el.innerHTML = '<section class="kartu tanpa-pad"><div class="kartu-h" style="padding:20px 24px 12px;margin:0"><div><h3 class="t-md">Pos Anggaran</h3><span class="xs muted">Dipakai saat menyusun RAB dan laporan realisasi.</span></div><button class="btn utama sm" type="button" id="tambah-pos">' + ik('plus', 'sm') + ' Tambah Pos</button></div>' +
      '<div class="tbl-wrap"><table class="tbl kartu-hp"><thead><tr><th>Nama Pos</th><th>Kategori</th><th>Status</th><th></th></tr></thead><tbody>' +
      rows.map(function (p) { return '<tr><td class="utama-td">' + esc(p.nama) + '</td><td data-l="Kategori">' + esc(p.kategori || '–') + '</td><td data-l="Status">' + U.chip(p.aktif ? 'Aktif' : 'Nonaktif') + '</td><td class="aksi"><button class="btn xs" type="button" data-edit-pos="' + p.id + '">' + ik('edit', 'sm') + ' Ubah</button></td></tr>'; }).join('') + '</tbody></table></div></section>';
    var form = function (p) {
      p = p || { nama: '', kategori: '', aktif: true };
      U.modal({ judul: p.id ? 'Ubah Pos Anggaran' : 'Tambah Pos Anggaran', isi: '<form id="f-pos" style="display:grid;gap:16px" novalidate><div class="field"><label>Nama pos <span class="wjb">*</span></label><input name="nama" value="' + esc(p.nama) + '"></div><div class="field"><label>Kategori</label><input name="kategori" value="' + esc(p.kategori || '') + '" placeholder="Contoh: Belanja Barang" list="kat-pos"><datalist id="kat-pos">' + Array.from(new Set(rows.map(function (x) { return x.kategori; }).filter(Boolean))).map(function (k) { return '<option value="' + esc(k) + '">'; }).join('') + '</datalist></div><label class="cek"><input type="checkbox" name="aktif"' + (p.aktif ? ' checked' : '') + '> Aktif (muncul saat menyusun RAB)</label></form>',
        tombol: [{ label: 'Batal' }, { label: ik('check', 'sm') + ' Simpan', kelas: 'utama', aksi: function (mm, b) {
          var fm = mm.$('#f-pos'), d = U.dataForm(fm); d.id = p.id || '';
          App.tulis('pos.simpan', d, { btn: b, pesan: 'Pos anggaran tersimpan.' }).then(function () { mm.tutup(); }, function (er) { U.galatForm(fm, er); });
        } }] });
    };
    ctx.on('click', '#tambah-pos', function () { form(null); });
    ctx.on('click', '[data-edit-pos]', function (e, b) { form(rows.filter(function (x) { return x.id === b.dataset.editPos; })[0]); });
  }

  function tabUmum(ctx, el, d) {
    var s = d.setting;
    el.innerHTML = '<form class="kartu" id="f-umum" style="display:grid;gap:16px" novalidate data-editor><div class="kartu-h" style="margin:0"><h3 class="t-md">Pengaturan Umum</h3></div>' +
      '<div class="field"><label>Nama yayasan</label><input name="NAMA_YAYASAN" value="' + esc(s.NAMA_YAYASAN) + '"><small>Tampil di kop PDF RAB, email, dan sidebar.</small></div>' +
      '<div class="field"><label>Alamat yayasan</label><input name="ALAMAT_YAYASAN" value="' + esc(s.ALAMAT_YAYASAN) + '"></div>' +
      '<div class="grid g2" style="gap:16px"><div class="field"><label>Kota penandatanganan</label><input name="KOTA" value="' + esc(s.KOTA) + '"></div>' +
      '<div class="field"><label>Email notifikasi</label><select name="EMAIL_NOTIF">' + U.opsi([{ v: 'on', l: 'Aktif' }, { v: 'off', l: 'Nonaktif' }], s.EMAIL_NOTIF) + '</select></div></div>' +
      '<div class="field"><label>Alamat situs ADAYA</label><input name="URL_APLIKASI" type="url" value="' + esc(s.URL_APLIKASI) + '" placeholder="https://username.github.io/adaya"><small>Dipakai sebagai tautan "Buka di ADAYA" di email. <a href="#" id="pakai-url">Pakai alamat sekarang</a></small></div>' +
      '<div class="baris-btn" style="justify-content:flex-end"><button class="btn utama" type="submit">' + ik('check', 'sm') + ' Simpan</button></div></form>';
    ctx.on('click', '#pakai-url', function (e) { e.preventDefault(); el.querySelector('[name=URL_APLIKASI]').value = location.origin + location.pathname.replace(/index\.html$/, '').replace(/\/$/, ''); });
    ctx.on('submit', '#f-umum', function (e, fm) { e.preventDefault(); App.tulis('pengaturan.simpan', U.dataForm(fm), { btn: fm.querySelector('[type=submit]'), sesudah: [['pengaturan.data', {}]], pesan: 'Pengaturan tersimpan.' }).catch(function (er) { U.galatForm(fm, er); }); });
  }

  function tabKeamanan(ctx, el, d) {
    var g = d.googleClientId;
    el.innerHTML = '<section class="kartu" style="display:grid;gap:16px"><div class="kartu-h" style="margin:0"><div><h3 class="t-md">Login Google (Client ID)</h3><span class="xs muted">Disimpan di Script Properties, tidak pernah dikirim utuh ke browser.</span></div>' + U.chip(g.ada ? 'Aktif' : 'Nonaktif') + '</div>' +
      (g.ada ? '<div class="rek">' + ik('key') + '<div><b class="tabnum">' + esc(g.samar) + '</b><div class="xs muted">Client ID tersimpan (tersamar)</div></div></div>' : '<div class="catatan warn">' + ik('alert', 'sm') + '<span>Login Google belum aktif. Pengguna lain belum bisa masuk.</span></div>') +
      '<form id="f-cid" class="baris-btn" novalidate><div class="field" style="flex:1;min-width:220px"><input name="nilai" type="password" autocomplete="off" placeholder="' + (g.ada ? 'Tempel Client ID baru untuk mengganti' : '1234567890-abc….apps.googleusercontent.com') + '"></div><button class="btn utama" type="submit">Simpan</button>' + (g.ada ? '<button class="btn garis-bahaya" type="button" id="hapus-cid">Hapus</button>' : '') + '</form>' +
      '<p class="xs muted" style="margin:0">Pada Google Cloud Console, tambahkan <b>' + esc(location.origin) + '</b> di <i>Authorized JavaScript origins</i>.</p></section>' +
      '<section class="kartu" style="display:grid;gap:16px"><div class="kartu-h" style="margin:0"><div><h3 class="t-md">Akses Darurat</h3><span class="xs muted">Nama pengguna: <b>' + esc(d.darurat.user || 'darurat') + '</b>' + (d.darurat.terkunci ? ' · sedang terkunci sementara' : '') + '</span></div></div>' +
      '<div class="catatan info">' + ik('info', 'sm') + '<span>Ganti kata sandi bawaan setelah masuk pertama. Sandi disimpan sebagai hash, tidak bisa dilihat ulang. Halaman masuknya: <b>' + esc(location.origin + location.pathname) + '#darurat</b></span></div>' +
      '<form id="f-dar" class="grid g2" style="gap:16px" novalidate autocomplete="off"><div class="field"><label>Sandi baru</label><input name="sandi" type="password" autocomplete="new-password"><small>Minimal 12 karakter, berisi huruf dan angka.</small></div><div class="field"><label>Ulangi sandi baru</label><input name="ulang" type="password" autocomplete="new-password"></div>' +
      '<div class="baris-btn" style="grid-column:1/-1;justify-content:flex-end"><button class="btn utama" type="submit">' + ik('key', 'sm') + ' Ganti Sandi Darurat</button></div></form></section>' +
      '<section class="kartu"><div class="kartu-h"><h3 class="t-md">Status Sistem</h3></div><dl class="dl"><dt>Versi server</dt><dd>' + esc(d.versi) + '</dd><dt>Pemicu otomatis</dt><dd>' + (d.pemicu.length ? esc(d.pemicu.join(', ')) : '<span class="chip warn">Belum terpasang — jalankan setupAppEnvironment</span>') + '</dd><dt>Waktu server terakhir</dt><dd>' + (API.lastMs || 0) + ' ms</dd></dl></section>';
    ctx.on('submit', '#f-cid', function (e, fm) {
      e.preventDefault(); var v = fm.nilai.value.trim(); if (!v) return U.toast('Tempel Client ID dulu.', 'error');
      App.tulis('rahasia.simpan', { kunci: 'GOOGLE_CLIENT_ID', nilai: v }, { btn: fm.querySelector('[type=submit]'), sesudah: [['pengaturan.data', {}]], pesan: 'Client ID tersimpan. Login Google aktif.' }).then(function () { localStorage.removeItem('adaya_cid'); }, U.galat);
    });
    ctx.on('click', '#hapus-cid', function (e, b) {
      U.konfirmasi({ judul: 'Hapus Client ID?', pesan: 'Semua pengguna tidak bisa masuk dengan Google sampai Client ID diisi lagi.', labelOk: 'Hapus', bahaya: true }).then(function (ok) {
        if (ok) App.tulis('rahasia.simpan', { kunci: 'GOOGLE_CLIENT_ID', nilai: '__HAPUS__' }, { btn: b, sesudah: [['pengaturan.data', {}]], pesan: 'Client ID dihapus.' }).catch(U.galat);
      });
    });
    ctx.on('submit', '#f-dar', function (e, fm) {
      e.preventDefault(); var d0 = U.dataForm(fm);
      if (d0.sandi !== d0.ulang) return U.galatForm(fm, { message: 'Kedua sandi tidak sama.', fields: { ulang: 'Tidak sama.' } });
      App.tulis('keamanan.gantiDarurat', { sandi: d0.sandi }, { btn: fm.querySelector('[type=submit]'), sesudah: [['pengaturan.data', {}]], pesan: 'Sandi darurat diganti. Sesi darurat lama diakhiri.', tanpaMuatUlang: true })
        .then(function () { if (Sesi.me.darurat) App.keluar(); else Router.muatUlang(); }, function (er) { U.galatForm(fm, er); });
    });
  }

  var TABEL_IMPOR = ['Unit', 'TahunAnggaran', 'PosAnggaran', 'Pengguna', 'DataSiswa', 'Setoran', 'RAPBS', 'RAPBSPendapatan', 'RAPBSBelanja', 'Pencairan', 'SubsidiSilang', 'Penyesuaian'];
  function tabData(ctx, el) {
    var f = ctx.hst; f.impor = f.impor || { sumber: '', tabel: TABEL_IMPOR.slice(), timpa: false };
    el.innerHTML = '<section class="kartu" style="display:grid;gap:16px"><div class="kartu-h" style="margin:0"><div><h3 class="t-md">Impor Data dari Spreadsheet</h3><span class="xs muted">Sumber hanya dibaca. Aman dijalankan ulang (data yang sama tidak digandakan).</span></div><button class="btn garis sm" type="button" id="templat">' + ik('download', 'sm') + ' Buat templat impor</button></div>' +
      '<div class="field"><label>URL atau ID spreadsheet sumber</label><input id="sumber" value="' + esc(f.impor.sumber) + '" placeholder="https://docs.google.com/spreadsheets/d/…"><small>Nama tab sumber harus sama dengan nama tabel di bawah. Kolom dibaca berdasarkan nama header.</small></div>' +
      '<div><div class="lbl-f" style="margin-bottom:8px">Tabel yang diimpor</div><div style="display:flex;flex-wrap:wrap;gap:8px 18px">' + TABEL_IMPOR.map(function (t) { return '<label class="cek small"><input type="checkbox" data-t="' + t + '"' + (f.impor.tabel.indexOf(t) > -1 ? ' checked' : '') + '> ' + t + '</label>'; }).join('') + '</div></div>' +
      '<label class="cek small"><input type="checkbox" id="timpa"' + (f.impor.timpa ? ' checked' : '') + '> Timpa data yang sudah ada (bawaan: tidak, hanya menambah data baru)</label>' +
      '<div class="baris-btn" style="justify-content:flex-end"><button class="btn garis" type="button" data-impor="pindai">' + ik('search', 'sm') + ' Pindai (uji coba)</button><button class="btn utama" type="button" data-impor="jalan">' + ik('db', 'sm') + ' Jalankan Impor</button></div><div id="hasil-impor"></div></section>' +
      '<section class="kartu"><div class="kartu-h"><h3 class="t-md">Cache Server</h3></div><p class="small muted" style="margin:0 0 12px">Bila Anda mengubah data langsung di Google Sheets, klik tombol ini agar aplikasi membaca ulang data terbaru (otomatis paling lambat 1 jam).</p><button class="btn" type="button" id="bersih">' + ik('refresh', 'sm') + ' Bersihkan cache server</button></section>';
    var simpanF = function () { f.impor.sumber = el.querySelector('#sumber').value.trim(); f.impor.tabel = Array.prototype.filter.call(el.querySelectorAll('[data-t]'), function (c) { return c.checked; }).map(function (c) { return c.dataset.t; }); f.impor.timpa = el.querySelector('#timpa').checked; };
    ctx.on('change', '#isi-set input', simpanF);
    ctx.on('click', '[data-impor]', function (e, b) {
      simpanF(); var dry = b.dataset.impor === 'pindai';
      if (!f.impor.sumber) return U.toast('Isi URL spreadsheet sumber.', 'error');
      var jalan = function () {
        var payload = { sumber: f.impor.sumber, tabel: f.impor.tabel, timpa: f.impor.timpa, dryRun: dry };
        U.sibuk(b, dry ? T('migrasi.impor', payload) : App.tulis('migrasi.impor', payload, { tanpaMuatUlang: true, pesan: 'Impor selesai.' })).then(function (h) {
          var L = h.laporan;
          el.querySelector('#hasil-impor').innerHTML = '<div class="catatan ' + (h.dryRun ? 'info' : 'ok') + '">' + ik(h.dryRun ? 'search' : 'check', 'sm') + '<span>' + (h.dryRun ? 'Hasil pindai (belum ada yang ditulis)' : 'Impor selesai') + ' dari <b>' + esc(h.sumber) + '</b></span></div>' +
            '<div class="tbl-wrap" style="margin-top:12px"><table class="tbl"><thead><tr><th>Tabel</th><th class="r">Di sumber</th><th class="r">Ditambah</th><th class="r">Diperbarui</th><th class="r">Dilewati</th></tr></thead><tbody>' +
            Object.keys(L).map(function (k) { var x = L[k]; return '<tr><td>' + esc(k) + (x.catatan ? '<div class="xs muted">' + esc(x.catatan) + '</div>' : '') + '</td><td class="r">' + x.sumber + '</td><td class="r">' + x.tambah + '</td><td class="r">' + x.ubah + '</td><td class="r">' + x.lewati + '</td></tr>'; }).join('') + '</tbody></table></div>' +
            (h.peringatan.length ? '<div class="catatan warn" style="margin-top:12px">' + ik('alert', 'sm') + '<span>' + h.peringatan.map(esc).join('<br>') + '</span></div>' : '');
        }, U.galat);
      };
      if (dry) jalan(); else U.konfirmasi({ judul: 'Jalankan impor?', pesan: 'Data dari spreadsheet sumber akan ditulis ke database ADAYA. Disarankan menjalankan <b>Pindai</b> dulu.', labelOk: 'Jalankan' }).then(function (ok) { if (ok) jalan(); });
    });
    ctx.on('click', '#templat', function (e, b) {
      U.sibuk(b, T('migrasi.templat', {})).then(function (h) {
        U.modal({ judul: 'Templat impor dibuat', isi: '<p style="margin:0">Spreadsheet templat sudah dibuat di folder ADAYA pada Google Drive Anda.</p><a class="btn utama" target="_blank" rel="noopener" href="' + esc(h.url) + '">' + ik('file', 'sm') + ' Buka templat</a><p class="small muted" style="margin:0">Isi tab sesuai petunjuk, lalu tempel URL-nya di kolom sumber.</p>', tombol: [{ label: 'Tutup' }] });
      }, U.galat);
    });
    ctx.on('click', '#bersih', function (e, b) { App.tulis('cache.bersihkan', {}, { btn: b, pesan: 'Cache server dibersihkan.', tanpaMuatUlang: true }).then(function () { Data.hapusSemua(); }, U.galat); });
  }

  function tabLog(ctx, el, rows) {
    var cari = ctx.hst.cariLog || '';
    el.innerHTML = '<section class="kartu tanpa-pad"><div class="kartu-h" style="padding:20px 24px 12px;margin:0"><div><h3 class="t-md">Log Aktivitas</h3><span class="xs muted">300 aktivitas terakhir. Rahasia tidak pernah dicatat.</span></div></div><div style="padding:0 24px 12px"><input class="inp" id="cari-log" placeholder="Cari pengguna, aksi, atau detail…" value="' + esc(cari) + '"></div><div id="t-log"></div></section>';
    var gambar = function () {
      var q = cari.toLowerCase(), d = rows.filter(function (r) { return !q || (r.pengguna + ' ' + r.aksi + ' ' + r.detail).toLowerCase().indexOf(q) > -1; }).slice(0, 150);
      el.querySelector('#t-log').innerHTML = d.length ? '<div class="tbl-wrap"><table class="tbl kartu-hp"><thead><tr><th>Waktu</th><th>Pengguna</th><th>Aksi</th><th>Detail</th></tr></thead><tbody>' +
        d.map(function (r) { return '<tr><td data-l="Waktu" class="tabnum small">' + esc(U.tglJam(r.waktu)) + '</td><td data-l="Pengguna" class="small">' + esc(r.pengguna) + '</td><td data-l="Aksi"><span class="chip ' + (/GAGAL|DITOLAK|TOLAK/.test(r.aksi) ? 'bad' : /LOGIN/.test(r.aksi) ? 'info' : 'slate') + '">' + esc(r.aksi) + '</span></td><td data-l="Detail" class="small muted">' + esc(r.detail) + '</td></tr>'; }).join('') + '</tbody></table></div>'
        : U.kosong('Tidak ada log yang cocok', '', 'history');
    };
    gambar();
    ctx.on('input', '#cari-log', function (e, i) { cari = ctx.hst.cariLog = i.value; gambar(); });
  }
})(window);
