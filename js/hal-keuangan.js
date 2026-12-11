/* ADAYA — halaman Beranda, Setoran, RAB, Pencairan */
(function (W) {
  'use strict';
  var U = W.U, H = W.Halaman = W.Halaman || {};
  var esc = U.esc, ik = U.ikon, rp = U.rp;
  var peran = function () { return App.peran(); };
  var kode = function (id) { var u = App.unit(id); return u ? u.kode : '-'; };
  var opsiUnit = function (pilih) { return U.opsi(Sesi.boot.unit.map(function (u) { return { v: u.id, l: u.kode }; }), pilih, 'Semua unit'); };
  var tTutup = function () { return App.tahunTerbuka() ? '' : '<div class="catatan netral">' + ik('lock', 'sm') + '<span>Tahun anggaran ' + esc((App.tahun() || {}).tahun || '') + ' sudah ditutup. Data hanya bisa dilihat.</span></div>'; };
  W.kodeUnit = kode;

  function kepala(judul, sub, tombol) { return '<div class="kepala-hal"><div><h2 class="hl-md">' + esc(judul) + '</h2>' + (sub ? '<p>' + esc(sub) + '</p>' : '') + '</div>' + (tombol || '') + '</div>'; }
  W.kepalaHal = kepala;
  function cocokTeks(r, q, kolom) { if (!q) return true; q = q.toLowerCase(); return kolom.some(function (k) { return String(r[k] || '').toLowerCase().indexOf(q) > -1; }); }
  function dalamRentang(t, dari, sampai) { t = String(t || '').slice(0, 10); return (!dari || t >= dari) && (!sampai || t <= sampai); }

  /* ===================== BERANDA ===================== */
  H.beranda = {
    judul: 'Beranda', kerangka: 'beranda',
    muat: function () { return [['dash.data', {}]]; },
    render: function (ctx) {
      return Q('dash.data', {}).then(function (d) {
        if (ctx.basi()) return;
        var s = d.stat, p = peran();
        var lblTunggu = p === 'ketua' ? 'Menunggu Persetujuan' : p === 'bendahara_yayasan' ? 'Menunggu Tindakan' : p === 'bendahara_unit' ? 'Pengajuan Dalam Proses' : 'Menunggu Persetujuan';
        var stat = function (lbl, val, ket, ikon, warna, kelasVal) {
          return '<div class="kartu stat"><div class="lbl"><span>' + esc(lbl) + '</span><span class="ik" style="background:' + warna[0] + ';color:' + warna[1] + '">' + ik(ikon, 'sm') + '</span></div><div class="val ' + (kelasVal || '') + '">' + val + '</div><div class="ket">' + esc(ket) + '</div></div>';
        };
        var html = '<div class="grid g4">' +
          stat(s.labelSaldo, esc(rp(s.totalSaldo)), 'Saldo virtual semua tahun', 'wallet', ['#E6F2F1', '#005C55'], s.totalSaldo < 0 ? '" style="color:var(--bad-ink)' : '') +
          stat('Setoran Bulan Ini', '<span style="color:var(--primary-dark)">' + esc(rp(s.setoranBulan)) + '</span>', s.setoranBulanN + ' transaksi setoran', 'trend', ['#ECFDF5', '#047857']) +
          stat(lblTunggu, esc(String(s.menunggu)), s.menunggu ? 'perlu ditindaklanjuti' : 'tidak ada antrean', 'clock', ['#FFFBEB', '#92400E']) +
          stat('Pencairan Tertunda', esc(rp(s.tertunda)), s.tertundaN + ' disetujui, belum ditransfer', 'cash', ['#FEF2F2', '#B91C1C']) + '</div>';
        var tugas = d.tugas.length ? '<div class="daftar">' + d.tugas.map(function (t) {
          return '<div class="tugas"><div style="min-width:0"><b>' + esc(t.judul) + '</b><span class="small muted">' + esc(t.sub) + '</span></div><a class="btn utama sm" href="#/' + esc(t.rute) + '">' + esc(t.aksi) + '</a></div>';
        }).join('') + '</div>' + (d.tugasTotal > d.tugas.length ? '<p class="small muted" style="margin:12px 0 0">+' + (d.tugasTotal - d.tugas.length) + ' tugas lainnya</p>' : '')
          : U.kosong('Tidak ada tugas menunggu', p === 'superadmin' ? 'Kelola pengguna, unit, dan tahun anggaran di menu Pengaturan.' : 'Semua pekerjaan sudah beres.', 'check', p === 'superadmin' ? '<a class="btn garis sm" href="#/pengaturan">Buka Pengaturan</a>' : '');
        html += '<div class="grid g-7-5"><section class="kartu"><div class="kartu-h"><h3 class="t-md">Saldo per Unit</h3><span class="xs muted">Saldo virtual saat ini</span></div>' +
          U.grafikBatang(d.grafik.map(function (g) { return { label: g.kode, nilai: g.saldo }; }), { label: 'Grafik saldo per unit' }) + '</section>' +
          '<section class="kartu"><div class="kartu-h"><h3 class="t-md">Tugas Menunggu Tindakan Anda</h3>' + (d.tugasTotal ? '<span class="chip warn">' + d.tugasTotal + '</span>' : '') + '</div>' + tugas + '</section></div>';
        html += '<section class="kartu tanpa-pad"><div class="kartu-h" style="padding:20px 24px 12px;margin:0"><h3 class="t-md">Transaksi Terbaru</h3><a class="small" href="#/cari" style="font-weight:600">Lihat semua</a></div>' +
          (d.terbaru.length ? '<div class="tbl-wrap"><table class="tbl kartu-hp ringkas"><thead><tr><th>Tanggal</th><th>Unit</th><th>Jenis</th><th>Keterangan</th><th class="r">Jumlah</th><th>Status</th></tr></thead><tbody>' +
            d.terbaru.map(function (t) {
              return '<tr class="klik" data-href="#/' + esc(t.rute) + '"><td data-l="Tanggal" class="tabnum">' + esc(U.tgl(t.tanggal)) + '</td><td data-l="Unit"><b>' + esc(t.unit) + '</b></td><td data-l="Jenis">' + esc(t.jenis) + '</td><td data-l="Keterangan" class="muted ket-td" style="max-width:280px">' + esc(t.judul) + ' <span class="hp-saja">· ' + esc(t.unit) + '</span></td>' +
                '<td data-l="Jumlah" class="r" style="font-weight:600;color:' + (t.arah > 0 ? 'var(--ok-ink)' : 'inherit') + '">' + (t.arah > 0 ? '+' : t.arah < 0 ? '−' : '') + esc(rp(t.jumlah)) + '</td><td data-l="Status">' + U.chip(t.status) + '</td></tr>';
            }).join('') + '</tbody></table></div>' : U.kosong('Belum ada transaksi', 'Transaksi setoran, RAB, dan pencairan akan tampil di sini.', 'list')) + '</section>';
        ctx.el.innerHTML = html;
        ctx.on('click', 'tr[data-href]', function (e, tr) { location.hash = tr.dataset.href; });
      });
    }
  };

  /* ===================== SETORAN ===================== */
  H.setoran = {
    judul: function (ctx) { return ctx.param === 'tambah' ? 'Tambah Setoran' : 'Setoran'; },
    kerangka: 'tabel',
    muat: function (q, param) { return param === 'tambah' ? [] : [['setoran.list', { tahun_id: App.tahunId }]]; },
    render: function (ctx) {
      if (ctx.param === 'tambah') return formSetoran(ctx);
      return Q('setoran.list', { tahun_id: App.tahunId }).then(function (rows) {
        if (ctx.basi()) return;
        var f = ctx.hst; if (ctx.q.status) { f.status = ctx.q.status; } f.hal = f.hal || 1;
        var p = peran(), bolehTambah = p === 'bendahara_unit' && App.tahunTerbuka();
        ctx.el.innerHTML = kepala('Setoran', 'Pencatatan dan verifikasi setoran dana masuk ke rekening yayasan.', bolehTambah ? '<a class="btn utama" href="#/setoran/tambah">' + ik('plus', 'sm') + ' Tambah Setoran</a>' : '') + tTutup() +
          '<section class="kartu pad-sm"><div class="filter-bar">' +
          '<div class="field"><label>Cari</label><input class="inp" data-f="cari" placeholder="Keterangan, sumber…" value="' + esc(f.cari || '') + '"></div>' +
          (p === 'bendahara_unit' ? '' : '<div class="field"><label>Unit</label><select data-f="unit">' + opsiUnit(f.unit) + '</select></div>') +
          '<div class="field"><label>Sumber</label><select data-f="sumber">' + U.opsi(Sesi.boot.sumber, f.sumber, 'Semua sumber') + '</select></div>' +
          '<div class="field"><label>Status</label><select data-f="status">' + U.opsi(['Belum Verifikasi', 'Terverifikasi', 'Ditolak'], f.status, 'Semua status') + '</select></div>' +
          '<div class="field"><label>Dari tanggal</label><input type="date" data-f="dari" value="' + esc(f.dari || '') + '"></div>' +
          '<div class="field"><label>Sampai tanggal</label><input type="date" data-f="sampai" value="' + esc(f.sampai || '') + '"></div>' +
          '</div></section><section class="kartu tanpa-pad" id="t-setoran"></section>' +
          '<div class="catatan netral">' + ik('info', 'sm') + '<span>Setoran yang sudah tercatat tidak bisa diubah atau dihapus. Koreksi dilakukan Bendahara Yayasan lewat halaman <a href="#/penyesuaian">Penyesuaian</a>.</span></div>';
        var gambar = function () {
          var d = rows.filter(function (r) { return (!f.unit || r.unit_id === f.unit) && (!f.sumber || r.sumber === f.sumber) && (!f.status || r.status === f.status) && dalamRentang(r.tanggal, f.dari, f.sampai) && cocokTeks(r, f.cari, ['keterangan', 'sumber', 'unit', 'dibuat_oleh']); });
          var pg = U.paginasi(d.length, f.hal, 15, 'setoran'); f.hal = pg.hal;
          var total = d.reduce(function (a, r) { return a + (r.status !== 'Ditolak' ? r.jumlah : 0); }, 0), tv = d.reduce(function (a, r) { return a + (r.status === 'Terverifikasi' ? r.jumlah : 0); }, 0);
          ctx.el.querySelector('#t-setoran').innerHTML = d.length ? '<div class="tbl-wrap"><table class="tbl kartu-hp"><thead><tr><th>Tanggal</th><th>Unit</th><th>Sumber</th><th class="r">Jumlah</th><th>Bukti</th><th>Status</th><th>Aksi</th></tr></thead><tbody>' +
            d.slice(pg.awal, pg.akhir).map(function (r) {
              var aksi = '<button class="btn xs" type="button" data-detail="' + r.id + '">Lihat</button>';
              if (p === 'bendahara_yayasan' && r.status === 'Belum Verifikasi' && App.tahunTerbuka()) aksi = '<button class="btn utama xs" type="button" data-verif="' + r.id + '">' + ik('check', 'sm') + ' Verifikasi</button><button class="btn garis-bahaya xs" type="button" data-tolak="' + r.id + '">Tolak</button>' + aksi;
              return '<tr><td data-l="Tanggal" class="tabnum">' + esc(U.tgl(r.tanggal)) + '</td><td data-l="Unit"><b>' + esc(r.unit) + '</b></td><td data-l="Sumber">' + esc(r.sumber) + (r.keterangan ? '<div class="xs muted">' + esc(r.keterangan) + '</div>' : '') + '</td>' +
                '<td data-l="Jumlah" class="r" style="font-weight:600">' + esc(rp(r.jumlah)) + '</td><td data-l="Bukti"><button class="btn garis xs" type="button" data-berkas="' + esc(r.berkas_id) + '">' + ik('file', 'sm') + ' Lihat</button></td>' +
                '<td data-l="Status">' + U.chip(r.status) + '</td><td class="aksi"><div class="baris-btn">' + aksi + '</div></td></tr>';
            }).join('') + '</tbody><tfoot><tr><td colspan="3" class="utama-td">Total (tanpa yang ditolak)</td><td class="r" data-l="Total">' + esc(rp(total)) + '</td><td colspan="3" data-l="Terverifikasi" class="small">Terverifikasi: <b>' + esc(rp(tv)) + '</b></td></tr></tfoot></table></div>' + pg.html
            : U.kosong(rows.length ? 'Tidak ada setoran yang cocok' : 'Belum ada setoran', rows.length ? 'Ubah atau kosongkan filter.' : 'Setoran pada tahun anggaran ini akan tampil di sini.', 'wallet', bolehTambah && !rows.length ? '<a class="btn utama sm" href="#/setoran/tambah">' + ik('plus', 'sm') + ' Tambah Setoran</a>' : '');
        };
        gambar();
        ctx.on('input', '[data-f]', function (e, el) { f[el.dataset.f] = el.value; f.hal = 1; gambar(); });
        ctx.on('click', '[data-hal]', function (e, b) { f.hal = Number(b.dataset.hal); gambar(); });
        ctx.on('click', '[data-berkas]', function (e, b) { U.lihatBerkas(b.dataset.berkas, b); });
        ctx.on('click', '[data-detail]', function (e, b) { detailSetoran(rows.filter(function (r) { return r.id === b.dataset.detail; })[0]); });
        ctx.on('click', '[data-verif]', function (e, b) {
          var r = rows.filter(function (x) { return x.id === b.dataset.verif; })[0];
          U.konfirmasi({ judul: 'Verifikasi setoran?', pesan: 'Setoran <b>' + esc(r.unit) + '</b> sebesar <b>' + esc(rp(r.jumlah)) + '</b> (' + esc(r.sumber) + ') akan dihitung ke saldo unit. Pastikan dana sudah masuk ke rekening yayasan.', labelOk: 'Verifikasi' })
            .then(function (ok) { if (ok) App.tulis('setoran.verifikasi', { id: r.id }, { btn: b, pesan: 'Setoran terverifikasi.' }).catch(U.galat); });
        });
        ctx.on('click', '[data-tolak]', function (e, b) {
          var r = rows.filter(function (x) { return x.id === b.dataset.tolak; })[0];
          U.konfirmasi({ judul: 'Tolak setoran?', pesan: 'Setoran ' + esc(r.unit) + ' sebesar <b>' + esc(rp(r.jumlah)) + '</b> tidak akan dihitung ke saldo.', alasan: true, labelAlasan: 'Alasan penolakan', labelOk: 'Tolak setoran', bahaya: true })
            .then(function (alasan) { if (alasan) App.tulis('setoran.tolak', { id: r.id, catatan: alasan }, { btn: b, pesan: 'Setoran ditolak.' }).catch(U.galat); });
        });
      });
    }
  };
  function detailSetoran(r) {
    if (!r) return;
    U.modal({ judul: 'Detail Setoran', isi: '<dl class="dl"><dt>Unit</dt><dd>' + esc(r.unit) + '</dd><dt>Tanggal</dt><dd>' + esc(U.tgl(r.tanggal)) + '</dd><dt>Sumber dana</dt><dd>' + esc(r.sumber) + '</dd><dt>Jumlah</dt><dd class="tabnum">' + esc(rp(r.jumlah)) + '</dd>' +
      '<dt>Keterangan</dt><dd>' + esc(r.keterangan || '-') + '</dd><dt>Status</dt><dd>' + U.chip(r.status) + '</dd><dt>Dicatat oleh</dt><dd>' + esc(r.dibuat_oleh) + '</dd>' +
      (r.diverifikasi_oleh ? '<dt>' + (r.status === 'Ditolak' ? 'Ditolak' : 'Diverifikasi') + ' oleh</dt><dd>' + esc(r.diverifikasi_oleh) + ' · ' + esc(U.tglJam(r.diverifikasi_pada)) + '</dd>' : '') +
      (r.catatan ? '<dt>Catatan</dt><dd>' + esc(r.catatan) + '</dd>' : '') + '</dl>',
      tombol: [{ label: 'Tutup' }, { label: ik('file', 'sm') + ' Lihat bukti', kelas: 'utama', aksi: function (m, b) { U.lihatBerkas(r.berkas_id, b); } }] });
  }
  function formSetoran(ctx) {
    if (peran() !== 'bendahara_unit') { location.replace('#/setoran'); return Promise.resolve(); }
    var unit = App.unit(Sesi.me.unit_id) || {};
    ctx.el.style.maxWidth = '720px'; ctx.el.style.margin = '0 auto'; ctx.el.style.width = '100%';
    ctx.el.innerHTML = '<div><a class="kembali" href="#/setoran">' + ik('back', 'sm') + ' Kembali ke Setoran</a><h2 class="hl-md">Tambah Setoran</h2><p class="small muted" style="margin:4px 0 0">Catat dana yang sudah disetor ke rekening yayasan. Saldo bertambah setelah diverifikasi Bendahara Yayasan.</p></div>' + tTutup() +
      '<form class="kartu" id="f-setoran" style="display:grid;gap:16px" novalidate data-editor>' +
      '<div class="field"><label>Unit</label><input readonly value="' + esc(unit.kode || '') + ' (otomatis sesuai unit Anda)"></div>' +
      '<div class="grid g2" style="gap:16px"><div class="field"><label>Tanggal setor <span class="wjb">*</span></label><input type="date" name="tanggal" value="' + U.hariIni() + '" max="' + U.hariIni() + '"></div>' +
      '<div class="field"><label>Sumber dana <span class="wjb">*</span></label><select name="sumber">' + U.opsi(Sesi.boot.sumber, '', 'Pilih sumber: APBN / APBD / Iuran / Donatur') + '</select></div></div>' +
      '<div class="field"><label>Jumlah <span class="wjb">*</span></label>' + U.inputRp('jumlah', '') + '</div>' +
      '<div class="field"><label>Keterangan</label><input name="keterangan" maxlength="300" placeholder="Contoh: SPP bulan Desember kelas 7–9"></div>' +
      U.dropzone('berkas', 'Unggah bukti setoran <span class="wjb">*</span>') +
      '<div class="baris-btn" style="justify-content:space-between;border-top:1px solid var(--line);padding-top:16px"><a class="btn" href="#/setoran">Batal</a><button class="btn utama" type="submit">' + ik('check', 'sm') + ' Simpan Setoran</button></div></form>';
    U.pasangRupiah(ctx.el);
    var ambil = U.pasangDropzone(ctx.el, 'berkas');
    ctx.on('submit', '#f-setoran', function (e, form) {
      e.preventDefault();
      var d = U.dataForm(form), btn = form.querySelector('[type=submit]');
      btn.classList.add('sibuk');
      ambil().then(function (berkas) {
        btn.classList.remove('sibuk');
        if (!berkas) return U.galatForm(form, { message: 'Unggah bukti setoran.', fields: { berkas: 'Wajib diunggah.' } });
        d.berkas = { nama: berkas.nama, mime: berkas.mime, data: berkas.data }; d.tahun_id = App.tahunId;
        App.tulis('setoran.tambah', d, { btn: btn, sesudah: [['setoran.list', { tahun_id: App.tahunId }]], pesan: 'Setoran tersimpan. Menunggu verifikasi Bendahara Yayasan.', ke: '#/setoran' })
          .catch(function (er) { U.galatForm(form, er); });
      });
    });
    return Promise.resolve();
  }

  /* ===================== RAB ===================== */
  H.rab = {
    judul: function (ctx) { return ctx.param ? (ctx.param === 'baru' ? 'RAB Baru' : 'Detail RAB') : 'RAB'; },
    kerangka: 'tabel',
    muat: function (q, param) { return param ? (param === 'baru' ? [] : [['rab.detail', { id: param }]]) : [['rab.list', { tahun_id: App.tahunId }]]; },
    render: function (ctx) { return ctx.param ? halRab(ctx) : daftarRab(ctx); }
  };
  function daftarRab(ctx) {
    return Q('rab.list', { tahun_id: App.tahunId }).then(function (rows) {
      if (ctx.basi()) return;
      var f = ctx.hst, p = peran(); f.hal = f.hal || 1; if (ctx.q.status) f.status = ctx.q.status;
      var boleh = p === 'bendahara_unit' && App.tahunTerbuka();
      ctx.el.innerHTML = kepala('Rencana Anggaran Belanja', 'Daftar RAB per kegiatan. RAB terkunci setelah disahkan Ketua Yayasan.', boleh ? '<a class="btn utama" href="#/rab/baru">' + ik('plus', 'sm') + ' Buat RAB Baru</a>' : '') + tTutup() +
        '<section class="kartu pad-sm"><div class="filter-bar"><div class="field"><label>Pencarian</label><input class="inp" data-f="cari" placeholder="Cari kegiatan…" value="' + esc(f.cari || '') + '"></div>' +
        (p === 'bendahara_unit' ? '' : '<div class="field"><label>Unit</label><select data-f="unit">' + opsiUnit(f.unit) + '</select></div>') +
        '<div class="field"><label>Status</label><select data-f="status">' + U.opsi(['Draft', 'Diajukan', 'Disetujui', 'Ditolak'], f.status, 'Semua status') + '</select></div></div></section>' +
        '<section class="kartu tanpa-pad" id="t-rab"></section>';
      var gambar = function () {
        var d = rows.filter(function (r) { return (!f.unit || r.unit_id === f.unit) && (!f.status || r.status === f.status) && cocokTeks(r, f.cari, ['kegiatan', 'deskripsi', 'unit']); });
        var pg = U.paginasi(d.length, f.hal, 15, 'RAB'); f.hal = pg.hal;
        var tot = d.filter(function (r) { return r.status === 'Disetujui'; }).reduce(function (a, r) { return a + r.total; }, 0);
        ctx.el.querySelector('#t-rab').innerHTML = d.length ? '<div class="tbl-wrap"><table class="tbl kartu-hp"><thead><tr><th>Nama Kegiatan</th><th>Unit</th><th class="r">Total Anggaran</th><th>Realisasi</th><th>Status</th><th>Aksi</th></tr></thead><tbody>' +
          d.slice(pg.awal, pg.akhir).map(function (r) {
            var pct = r.total ? Math.round(r.dicairkan / r.total * 100) : 0, aksi = '<a class="btn garis xs" href="#/rab/' + r.id + '">Lihat</a>';
            if (p === 'bendahara_unit' && ['Draft', 'Diajukan', 'Ditolak'].indexOf(r.status) > -1 && App.tahunTerbuka()) aksi = '<a class="btn xs" href="#/rab/' + r.id + '">' + ik('edit', 'sm') + ' ' + (r.status === 'Ditolak' ? 'Perbaiki' : 'Edit') + '</a>';
            if (p === 'ketua' && r.status === 'Diajukan') aksi = '<a class="btn utama xs" href="#/rab/' + r.id + '">Tinjau</a>';
            return '<tr class="klik" data-href="#/rab/' + r.id + '"><td class="utama-td"><b style="font-weight:500">' + esc(r.kegiatan) + '</b>' + (r.catatan && r.status === 'Ditolak' ? '<div class="xs" style="color:var(--bad-ink)">Catatan: ' + esc(r.catatan) + '</div>' : '') + '</td><td data-l="Unit">' + esc(r.unit) + '</td>' +
              '<td data-l="Total" class="r" style="font-weight:600">' + esc(rp(r.total)) + '</td><td data-l="Realisasi">' + (r.status === 'Disetujui' ? '<div style="display:flex;gap:8px;align-items:center"><div class="progres" style="flex:1"><i style="width:' + Math.min(100, pct) + '%"></i></div><span class="xs tabnum">' + pct + '%</span></div>' : '<span class="muted-3">–</span>') + '</td>' +
              '<td data-l="Status">' + U.chip(r.status) + '</td><td class="aksi"><div class="baris-btn">' + aksi + '</div></td></tr>';
          }).join('') + '</tbody><tfoot><tr><td colspan="2" class="utama-td">Total RAB disetujui</td><td class="r" data-l="Total">' + esc(rp(tot)) + '</td><td colspan="3"></td></tr></tfoot></table></div>' + pg.html
          : U.kosong(rows.length ? 'Tidak ada RAB yang cocok' : 'Belum ada RAB', rows.length ? 'Ubah atau kosongkan filter.' : 'Buat RAB per kegiatan untuk diajukan ke Ketua Yayasan.', 'doc', boleh && !rows.length ? '<a class="btn utama sm" href="#/rab/baru">' + ik('plus', 'sm') + ' Buat RAB Baru</a>' : '');
      };
      gambar();
      ctx.on('input', '[data-f]', function (e, el) { f[el.dataset.f] = el.value; f.hal = 1; gambar(); });
      ctx.on('click', '[data-hal]', function (e, b) { f.hal = Number(b.dataset.hal); gambar(); });
      ctx.on('click', 'tr[data-href]', function (e, tr) { if (!e.target.closest('a,button')) location.hash = tr.dataset.href; });
    });
  }
  function halRab(ctx) {
    var baru = ctx.param === 'baru';
    var ambil = baru ? Promise.resolve(null) : Q('rab.detail', { id: ctx.param });
    return ambil.then(function (d) {
      if (ctx.basi()) return;
      var p = peran(), r = d ? d.rab : null;
      var bolehEdit = p === 'bendahara_unit' && (baru ? App.tahunTerbuka() : ['Draft', 'Diajukan', 'Ditolak'].indexOf(r.status) > -1 && !d.tahunTutup);
      if (baru && p !== 'bendahara_unit') { location.replace('#/rab'); return; }
      if (bolehEdit) return editorRab(ctx, d);
      return lihatRab(ctx, d);
    });
  }
  function infoStatus(r) {
    if (r.status === 'Ditolak') return '<div class="catatan bad">' + ik('alert', 'sm') + '<span><b>Ditolak Ketua Yayasan</b>' + (r.diputus_pada ? ' · ' + esc(U.tglJam(r.diputus_pada)) : '') + '<br>' + esc(r.catatan || '') + '</span></div>';
    if (r.status === 'Disetujui') return '<div class="catatan ok">' + ik('lock', 'sm') + '<span><b>RAB ini sudah disahkan dan terkunci.</b> Disetujui oleh ' + esc(r.diputus_oleh || '-') + ' · ' + esc(U.tglJam(r.diputus_pada)) + '</span></div>';
    if (r.status === 'Diajukan') return '<div class="catatan info">' + ik('clock', 'sm') + '<span>Menunggu pengesahan Ketua Yayasan sejak ' + esc(U.tglJam(r.diajukan_pada)) + '. RAB masih bisa diperbaiki selama belum disahkan.</span></div>';
    return '';
  }
  function editorRab(ctx, d) {
    var r = d ? d.rab : { kegiatan: '', deskripsi: '', status: 'Draft' };
    var pos = Sesi.boot.pos.filter(function (x) { return x.aktif; });
    var simpanLokal = ctx.hst['draft_' + ctx.param];
    var items = simpanLokal ? simpanLokal.items : (d ? d.items.map(function (i) { return { pos_id: i.pos_id, uraian: i.uraian, volume: i.volume, satuan: i.satuan, harga: i.harga }; }) : [{ pos_id: '', uraian: '', volume: 1, satuan: '', harga: 0 }]);
    var info = simpanLokal ? simpanLokal.info : { kegiatan: r.kegiatan, deskripsi: r.deskripsi };
    var kirimKeLokal = function () { ctx.hst['draft_' + ctx.param] = { items: items, info: info }; };
    ctx.el.innerHTML = '<div><a class="kembali" href="#/rab">' + ik('back', 'sm') + ' Kembali ke daftar RAB</a><div class="kepala-hal"><div><h2 class="hl-md">' + (d ? esc(r.kegiatan) : 'Susun RAB Baru') + '</h2><p>' + (d ? esc(kode(r.unit_id)) + ' · Tahun ' + esc(d.tahun) + ' · ' : '') + 'Isi rincian anggaran, simpan sebagai draft, lalu ajukan ke Ketua Yayasan.</p></div>' + (d ? U.chip(r.status) : U.chip('Draft')) + '</div></div>' +
      (d ? infoStatus(r) : '') +
      '<form id="f-rab" data-editor style="display:grid;gap:24px" novalidate><section class="kartu"><div class="kartu-h"><h3 class="t-md">Informasi Kegiatan</h3></div><div style="display:grid;gap:16px">' +
      '<div class="field"><label>Nama kegiatan <span class="wjb">*</span></label><input name="kegiatan" maxlength="200" value="' + esc(info.kegiatan) + '" placeholder="Contoh: Lomba Kreativitas Siswa"></div>' +
      '<div class="field"><label>Uraian / tujuan kegiatan</label><textarea name="deskripsi" maxlength="1000" placeholder="Jelaskan singkat tujuan dan waktu pelaksanaan">' + esc(info.deskripsi) + '</textarea></div></div></section>' +
      '<section class="kartu tanpa-pad"><div class="kartu-h" style="padding:20px 24px 12px;margin:0"><h3 class="t-md">Rincian Anggaran</h3><button class="btn garis sm" type="button" id="tambah-item">' + ik('plus', 'sm') + ' Tambah item</button></div>' +
      '<div class="tbl-wrap"><table class="tbl" style="min-width:860px"><thead><tr><th style="width:36px">No</th><th style="width:210px">Pos Anggaran</th><th>Uraian</th><th style="width:90px">Volume</th><th style="width:100px">Satuan</th><th style="width:150px">Harga Satuan</th><th class="r" style="width:150px">Jumlah</th><th style="width:44px"></th></tr></thead><tbody id="items"></tbody>' +
      '<tfoot><tr><td colspan="6" class="r">TOTAL ANGGARAN</td><td class="r t-md tabnum" id="total">Rp 0</td><td></td></tr></tfoot></table></div></section>' +
      '<div class="kartu pad-sm" style="position:sticky;bottom:12px;z-index:5;box-shadow:var(--sh-pop)"><div class="baris-btn" style="justify-content:space-between">' +
      '<div class="baris-btn">' + (d && r.status === 'Draft' ? '<button class="btn garis-bahaya" type="button" id="hapus-rab">' + ik('trash', 'sm') + ' Hapus</button>' : '') + (d ? '<button class="btn" type="button" id="pdf-rab">' + ik('pdf', 'sm') + ' Ekspor PDF</button>' : '') + '</div>' +
      '<div class="baris-btn"><button class="btn garis" type="submit" data-mode="simpan">' + (r.status === 'Diajukan' ? 'Simpan Perubahan' : 'Simpan Draft') + '</button>' + (r.status === 'Diajukan' ? '' : '<button class="btn utama" type="submit" data-mode="ajukan">' + ik('send', 'sm') + ' Ajukan ke Ketua Yayasan</button>') + '</div></div></div></form>';
    var tb = ctx.el.querySelector('#items');
    var baris = function (it, n) {
      return '<tr data-i="' + n + '"><td class="c muted">' + (n + 1) + '</td><td><select class="inp" data-k="pos_id">' + U.opsi(pos.map(function (x) { return { v: x.id, l: x.nama }; }), it.pos_id, 'Pilih pos…') + '</select></td>' +
        '<td><input class="inp" data-k="uraian" value="' + esc(it.uraian) + '" placeholder="Uraian belanja"></td><td><input class="inp" data-k="volume" inputmode="decimal" value="' + esc(String(it.volume).replace('.', ',')) + '"></td>' +
        '<td><input class="inp" data-k="satuan" value="' + esc(it.satuan) + '" placeholder="paket"></td><td><input class="inp tabnum" data-k="harga" inputmode="numeric" value="' + esc(U.ribuan(it.harga)) + '" placeholder="0"></td>' +
        '<td class="r tabnum" data-jml style="font-weight:500">' + esc(rp(jml(it))) + '</td><td><button class="btn-ikon" type="button" data-hapus="' + n + '" aria-label="Hapus item" style="width:32px;height:32px">' + ik('trash', 'sm') + '</button></td></tr>';
    };
    var jml = function (it) { return Math.round((Number(String(it.volume).replace(',', '.')) || 0) * (Number(it.harga) || 0)); };
    var hitungTotal = function () { ctx.el.querySelector('#total').textContent = rp(items.reduce(function (a, it) { return a + jml(it); }, 0)); };
    var gambarItem = function () { tb.innerHTML = items.map(baris).join(''); hitungTotal(); };
    gambarItem();
    ctx.on('input', '#items [data-k]', function (e, el) {
      var tr = el.closest('tr'), i = Number(tr.dataset.i), k = el.dataset.k;
      if (k === 'harga') { var n = U.angka(el.value); el.value = U.ribuan(n); items[i].harga = n; }
      else if (k === 'volume') items[i].volume = el.value.replace(/[^\d,\.]/g, '');
      else items[i][k] = el.value;
      tr.querySelector('[data-jml]').textContent = rp(jml(items[i])); hitungTotal(); kirimKeLokal();
    });
    ctx.on('change', '#items select', function (e, el) { items[Number(el.closest('tr').dataset.i)].pos_id = el.value; kirimKeLokal(); });
    ctx.on('input', '[name=kegiatan],[name=deskripsi]', function (e, el) { info[el.name] = el.value; kirimKeLokal(); });
    ctx.on('click', '#tambah-item', function () { items.push({ pos_id: '', uraian: '', volume: 1, satuan: '', harga: 0 }); gambarItem(); kirimKeLokal(); var last = tb.querySelector('tr:last-child select'); if (last) last.focus(); });
    ctx.on('click', '[data-hapus]', function (e, b) { if (items.length === 1) return U.toast('Minimal satu item.', 'info'); items.splice(Number(b.dataset.hapus), 1); gambarItem(); kirimKeLokal(); });
    ctx.on('click', '#pdf-rab', function (e, b) { eksporPdf(r.id, b); });
    ctx.on('click', '#hapus-rab', function (e, b) {
      U.konfirmasi({ judul: 'Hapus draft RAB?', pesan: 'Draft <b>' + esc(r.kegiatan) + '</b> akan dihapus permanen.', labelOk: 'Hapus', bahaya: true }).then(function (ok) {
        if (ok) App.tulis('rab.hapus', { id: r.id }, { btn: b, sesudah: [['rab.list', { tahun_id: App.tahunId }]], pesan: 'Draft RAB dihapus.', ke: '#/rab' }).catch(U.galat);
      });
    });
    var mode = 'simpan';
    ctx.on('click', '[data-mode]', function (e, b) { mode = b.dataset.mode; });
    ctx.on('submit', '#f-rab', function (e, form) {
      e.preventDefault();
      var btn = form.querySelector('[data-mode="' + mode + '"]');
      var payload = { id: d ? r.id : '', kegiatan: info.kegiatan, deskripsi: info.deskripsi, tahun_id: App.tahunId, ajukan: mode === 'ajukan',
        items: items.map(function (it) { return { pos_id: it.pos_id, uraian: it.uraian, volume: String(it.volume).replace(',', '.'), satuan: it.satuan, harga: it.harga }; }) };
      var kirim = function () {
        App.tulis('rab.simpan', payload, { btn: btn, sesudah: (d ? [['rab.detail', { id: r.id }]] : []).concat([['rab.list', { tahun_id: App.tahunId }]]), tanpaMuatUlang: true, pesan: mode === 'ajukan' ? 'RAB diajukan. Ketua Yayasan akan menerima email.' : 'RAB tersimpan.' })
          .then(function (h) {
            delete ctx.hst['draft_' + ctx.param];
            if (h.detail) Data.isi([['rab.detail', { id: h.id }]], [{ ok: true, data: h.detail }]);
            if (!d) location.hash = '#/rab/' + h.id; else Router.muatUlang();
          }, function (er) { U.galatForm(form, er); });
      };
      if (mode === 'ajukan') U.konfirmasi({ judul: 'Ajukan RAB ke Ketua Yayasan?', pesan: 'Total anggaran <b>' + esc(ctx.el.querySelector('#total').textContent) + '</b>. Anda masih bisa memperbaiki RAB sampai disahkan.', labelOk: 'Ajukan' }).then(function (ok) { if (ok) kirim(); });
      else kirim();
    });
  }
  function eksporPdf(id, btn) {
    U.sibuk(btn, API.panggil('rab.pdf', { id: id })).then(function (h) { U.lihatBase64(h.nama, h); }, U.galat);
  }
  function lihatRab(ctx, d) {
    var r = d.rab, p = peran(), u = App.unit(r.unit_id) || {};
    var pct = r.total ? Math.round(r.dicairkan / r.total * 100) : 0;
    var aksiKetua = p === 'ketua' && r.status === 'Diajukan' && !d.tahunTutup;
    var bolehCair = p === 'bendahara_unit' && r.status === 'Disetujui' && r.sisa > 0 && !d.tahunTutup;
    ctx.el.innerHTML = '<div><a class="kembali" href="#/rab">' + ik('back', 'sm') + ' Kembali ke daftar RAB</a><div class="kepala-hal"><div><h2 class="hl-md">' + esc(r.kegiatan) + '</h2><p>' + esc(u.kode || '') + ' · Tahun Anggaran ' + esc(d.tahun) + '</p></div>' + U.chip(r.status) + '</div></div>' +
      infoStatus(r) + (d.tahunTutup ? tTutup() : '') +
      '<div class="grid g4">' +
      '<div class="kartu stat"><div class="lbl">Total Anggaran</div><div class="val">' + esc(rp(r.total)) + '</div></div>' +
      '<div class="kartu stat"><div class="lbl">Sudah Dicairkan</div><div class="val" style="color:var(--ok-ink)">' + esc(rp(r.dicairkan)) + '</div><div class="progres"><i style="width:' + Math.min(100, pct) + '%"></i></div></div>' +
      '<div class="kartu stat"><div class="lbl">Dalam Proses</div><div class="val">' + esc(rp(r.terpakai - r.dicairkan)) + '</div><div class="ket">pengajuan belum selesai</div></div>' +
      '<div class="kartu stat"><div class="lbl">Sisa Pagu</div><div class="val">' + esc(rp(r.status === 'Disetujui' ? r.sisa : 0)) + '</div><div class="ket">bisa diajukan pencairan</div></div></div>' +
      (r.deskripsi ? '<section class="kartu"><h3 class="t-md" style="margin-bottom:8px">Uraian Kegiatan</h3><p style="margin:0;white-space:pre-wrap" class="muted">' + esc(r.deskripsi) + '</p></section>' : '') +
      '<section class="kartu tanpa-pad"><div class="kartu-h" style="padding:20px 24px 12px;margin:0"><h3 class="t-md">Rincian Anggaran</h3><span class="xs muted">' + d.items.length + ' item</span></div><div class="tbl-wrap"><table class="tbl kartu-hp"><thead><tr><th>No</th><th>Pos Anggaran</th><th>Uraian</th><th class="r">Volume</th><th class="r">Harga Satuan</th><th class="r">Jumlah</th></tr></thead><tbody>' +
      d.items.map(function (i, n) { return '<tr><td data-l="No">' + (n + 1) + '</td><td data-l="Pos">' + esc(i.pos) + '</td><td data-l="Uraian">' + esc(i.uraian) + '</td><td data-l="Volume" class="r tabnum">' + esc(String(i.volume).replace('.', ',')) + ' ' + esc(i.satuan) + '</td><td data-l="Harga" class="r tabnum">' + esc(rp(i.harga)) + '</td><td data-l="Jumlah" class="r tabnum" style="font-weight:600">' + esc(rp(i.jumlah)) + '</td></tr>'; }).join('') +
      '</tbody><tfoot><tr><td colspan="5" class="r utama-td">TOTAL</td><td class="r" data-l="Total">' + esc(rp(r.total)) + '</td></tr></tfoot></table></div></section>' +
      '<div class="grid g2"><section class="kartu"><div class="kartu-h"><h3 class="t-md">Dokumen</h3></div><div class="daftar">' +
      '<div class="tugas"><div><b>RAB untuk ditandatangani (PDF)</b><span class="small muted">Dibuat otomatis dari rincian di atas</span></div><button class="btn sm" type="button" id="pdf-rab">' + ik('pdf', 'sm') + ' Ekspor PDF</button></div>' +
      '<div class="tugas"><div><b>RAB bertanda tangan</b><span class="small muted">' + (r.berkas_id ? 'Sudah diunggah' : 'Belum diunggah') + '</span></div><div class="baris-btn">' + (r.berkas_id ? '<button class="btn garis sm" type="button" data-berkas="' + r.berkas_id + '">' + ik('eye', 'sm') + ' Lihat</button>' : '') +
      (p === 'bendahara_unit' && r.status !== 'Ditolak' && !d.tahunTutup ? '<button class="btn sm" type="button" id="unggah-ttd">' + ik('upload', 'sm') + (r.berkas_id ? ' Ganti' : ' Unggah') + '</button>' : '') + '</div></div></div></section>' +
      '<section class="kartu"><div class="kartu-h"><h3 class="t-md">Riwayat Pencairan</h3>' + (bolehCair ? '<a class="btn utama sm" href="#/pencairan?rab=' + r.id + '">' + ik('plus', 'sm') + ' Ajukan Pencairan</a>' : '') + '</div>' +
      (d.pencairan.length ? '<div class="daftar">' + d.pencairan.map(function (c) { return '<a class="tugas" href="#/pencairan/' + c.id + '" style="color:inherit;text-decoration:none"><div><b class="tabnum">' + esc(rp(c.jumlah)) + '</b><span class="small muted">Diajukan ' + esc(U.tgl(c.diajukan_pada)) + (c.tanggal_transfer ? ' · ditransfer ' + esc(U.tgl(c.tanggal_transfer)) : '') + '</span></div>' + U.chip(c.status) + '</a>'; }).join('') + '</div>'
        : '<p class="small muted" style="margin:0">' + (r.status === 'Disetujui' ? 'Belum ada pengajuan pencairan.' : 'Pencairan bisa diajukan setelah RAB disahkan.') + '</p>') + '</section></div>' +
      (aksiKetua ? '<div class="kartu pad-sm" style="position:sticky;bottom:12px;z-index:5;box-shadow:var(--sh-pop)"><div class="baris-btn" style="justify-content:space-between"><span class="small muted">Diajukan ' + esc(U.tglJam(r.diajukan_pada)) + '</span><div class="baris-btn"><button class="btn garis-bahaya" type="button" id="tolak-rab">' + ik('x', 'sm') + ' Tolak</button><button class="btn utama" type="button" id="setujui-rab">' + ik('check', 'sm') + ' Setujui RAB</button></div></div></div>' : '');
    ctx.on('click', '#pdf-rab', function (e, b) { eksporPdf(r.id, b); });
    ctx.on('click', '[data-berkas]', function (e, b) { U.lihatBerkas(b.dataset.berkas, b); });
    ctx.on('click', '#unggah-ttd', function () {
      var m = U.modal({ judul: 'Unggah RAB bertanda tangan', isi: '<p class="small muted" style="margin:0">Unggah hasil pindaian RAB yang sudah ditandatangani Kepala Sekolah dan Bendahara Unit' + (r.status === 'Disetujui' ? ' serta disahkan Ketua Yayasan' : '') + '.</p>' + U.dropzone('berkas', 'Berkas RAB (PDF/JPG/PNG)'),
        tombol: [{ label: 'Batal' }, { label: ik('upload', 'sm') + ' Unggah', kelas: 'utama', aksi: function (mm, b) {
          ambilB().then(function (berkas) {
            if (!berkas) return U.toast('Pilih berkas dulu.', 'error');
            App.tulis('rab.unggah', { id: r.id, berkas: { nama: berkas.nama, mime: berkas.mime, data: berkas.data } }, { btn: b, pesan: 'RAB bertanda tangan tersimpan.' }).then(function () { mm.tutup(); }, U.galat);
          });
        } }] });
      var ambilB = U.pasangDropzone(m.el, 'berkas');
    });
    ctx.on('click', '#setujui-rab', function (e, b) {
      U.konfirmasi({ judul: 'Setujui RAB?', pesan: 'RAB <b>' + esc(r.kegiatan) + '</b> (' + esc(u.kode || '') + ') senilai <b>' + esc(rp(r.total)) + '</b> akan disahkan dan dikunci. Unit dapat mengajukan pencairan sesuai pagu.', labelOk: 'Setujui' })
        .then(function (ok) { if (ok) App.tulis('rab.setujui', { id: r.id }, { btn: b, pesan: 'RAB disetujui.' }).catch(U.galat); });
    });
    ctx.on('click', '#tolak-rab', function (e, b) {
      U.konfirmasi({ judul: 'Tolak RAB?', pesan: 'RAB akan dikembalikan ke Bendahara Unit untuk diperbaiki.', alasan: true, labelAlasan: 'Catatan untuk unit', placeholder: 'Contoh: Harga konsumsi terlalu tinggi, sesuaikan dengan standar yayasan.', labelOk: 'Tolak RAB', bahaya: true })
        .then(function (alasan) { if (alasan) App.tulis('rab.tolak', { id: r.id, catatan: alasan }, { btn: b, pesan: 'RAB ditolak dan dikembalikan ke unit.' }).catch(U.galat); });
    });
  }

  /* ===================== PENCAIRAN ===================== */
  H.pencairan = {
    judul: function (ctx) { return ctx.param ? 'Detail Pencairan' : 'Pencairan'; },
    kerangka: 'tabel',
    muat: function (q, param) {
      if (param) return [['pencairan.detail', { id: param }]];
      var m = [['pencairan.list', { tahun_id: App.tahunId }]];
      if (peran() === 'bendahara_unit') m.push(['rab.list', { tahun_id: App.tahunId }]);
      return m;
    },
    render: function (ctx) { return ctx.param ? detailCair(ctx) : daftarCair(ctx); }
  };
  function daftarCair(ctx) {
    var p = peran();
    return Promise.all(H.pencairan.muat(ctx.q, '').map(function (x) { return Q(x[0], x[1]); })).then(function (h) {
      if (ctx.basi()) return;
      var rows = h[0], rabs = h[1] || [], f = ctx.hst; f.hal = f.hal || 1; if (ctx.q.status) f.status = ctx.q.status;
      var siap = rabs.filter(function (r) { return r.status === 'Disetujui' && r.sisa > 0; });
      var boleh = p === 'bendahara_unit' && App.tahunTerbuka();
      ctx.el.innerHTML = kepala('Pencairan Dana', 'Pengajuan pencairan dari RAB yang sudah disahkan, persetujuan Ketua Yayasan, dan transfer oleh Bendahara Yayasan.', boleh ? '<button class="btn utama" type="button" id="ajukan">' + ik('plus', 'sm') + ' Ajukan Pencairan</button>' : '') + tTutup() +
        '<section class="kartu pad-sm"><div class="filter-bar"><div class="field"><label>Cari</label><input class="inp" data-f="cari" placeholder="Kegiatan, keterangan…" value="' + esc(f.cari || '') + '"></div>' +
        (p === 'bendahara_unit' ? '' : '<div class="field"><label>Unit</label><select data-f="unit">' + opsiUnit(f.unit) + '</select></div>') +
        '<div class="field"><label>Status</label><select data-f="status">' + U.opsi(['Diajukan', 'Disetujui', 'Selesai', 'Ditolak'], f.status, 'Semua status') + '</select></div></div></section>' +
        '<section class="kartu tanpa-pad" id="t-cair"></section>';
      var gambar = function () {
        var d = rows.filter(function (r) { return (!f.unit || r.unit_id === f.unit) && (!f.status || r.status === f.status) && cocokTeks(r, f.cari, ['kegiatan', 'keterangan', 'unit']); });
        var pg = U.paginasi(d.length, f.hal, 15, 'pengajuan'); f.hal = pg.hal;
        ctx.el.querySelector('#t-cair').innerHTML = d.length ? '<div class="tbl-wrap"><table class="tbl kartu-hp"><thead><tr><th>Diajukan</th><th>Unit</th><th>RAB / Kegiatan</th><th class="r">Jumlah</th><th>Status</th><th>Aksi</th></tr></thead><tbody>' +
          d.slice(pg.awal, pg.akhir).map(function (r) {
            var lbl = p === 'ketua' && r.status === 'Diajukan' ? ['utama', 'Tinjau'] : p === 'bendahara_yayasan' && r.status === 'Disetujui' ? ['utama', 'Proses transfer'] : ['garis', 'Lihat'];
            return '<tr class="klik" data-href="#/pencairan/' + r.id + '"><td data-l="Diajukan" class="tabnum">' + esc(U.tgl(r.diajukan_pada)) + '</td><td data-l="Unit"><b>' + esc(r.unit) + '</b></td><td class="utama-td">' + esc(r.kegiatan) + (r.keterangan ? '<div class="xs muted">' + esc(r.keterangan) + '</div>' : '') + '</td>' +
              '<td data-l="Jumlah" class="r" style="font-weight:600">' + esc(rp(r.jumlah)) + '</td><td data-l="Status">' + U.chip(r.status) + '</td><td class="aksi"><a class="btn ' + lbl[0] + ' xs" href="#/pencairan/' + r.id + '">' + lbl[1] + '</a></td></tr>';
          }).join('') + '</tbody></table></div>' + pg.html
          : U.kosong(rows.length ? 'Tidak ada pengajuan yang cocok' : 'Belum ada pengajuan pencairan', rows.length ? 'Ubah atau kosongkan filter.' : 'Pengajuan dibuat dari RAB yang sudah disahkan.', 'cash');
      };
      gambar();
      ctx.on('input', '[data-f]', function (e, el) { f[el.dataset.f] = el.value; f.hal = 1; gambar(); });
      ctx.on('click', '[data-hal]', function (e, b) { f.hal = Number(b.dataset.hal); gambar(); });
      ctx.on('click', 'tr[data-href]', function (e, tr) { if (!e.target.closest('a,button')) location.hash = tr.dataset.href; });
      var buka = function (rabId) { formAjuan(siap, rabId); };
      ctx.on('click', '#ajukan', function () { buka(''); });
      if (ctx.q.rab && boleh) ctx.nanti(function () { history.replaceState(null, '', '#/pencairan'); buka(ctx.q.rab); });
    });
  }
  function formAjuan(siap, rabId) {
    if (!siap.length) return U.toast('Belum ada RAB disetujui yang masih memiliki sisa pagu.', 'info');
    var m = U.modal({ judul: 'Ajukan Pencairan Dana', ukuran: 'lebar',
      isi: '<form id="f-cair" style="display:grid;gap:16px" novalidate><div class="field"><label>RAB yang disahkan <span class="wjb">*</span></label><select name="rab_id">' + U.opsi(siap.map(function (r) { return { v: r.id, l: r.kegiatan + ' — sisa ' + rp(r.sisa) }; }), rabId || (siap.length === 1 ? siap[0].id : ''), 'Pilih RAB…') + '</select></div>' +
        '<div id="info-rab"></div><div class="field"><label>Jumlah pencairan <span class="wjb">*</span></label>' + U.inputRp('jumlah', '') + '<small id="maks"></small></div>' +
        '<div class="field"><label>Keterangan</label><input name="keterangan" maxlength="300" placeholder="Contoh: Termin 1 — pembelian perlengkapan"></div>' +
        '<div id="dz-wrap"></div></form>',
      tombol: [{ label: 'Batal' }, { label: ik('send', 'sm') + ' Ajukan', kelas: 'utama', aksi: function (mm, b) {
        var form = mm.$('#f-cair'), d = U.dataForm(form);
        (ambilB ? ambilB() : Promise.resolve(null)).then(function (berkas) {
          if (berkas) d.berkas = { nama: berkas.nama, mime: berkas.mime, data: berkas.data };
          App.tulis('pencairan.ajukan', d, { btn: b, pesan: 'Pengajuan terkirim. Ketua Yayasan akan menerima email.' }).then(function () { mm.tutup(); }, function (er) { U.galatForm(form, er); });
        });
      } }] });
    var ambilB = null;
    var atur = function () {
      var r = siap.filter(function (x) { return x.id === m.$('[name=rab_id]').value; })[0];
      m.$('#info-rab').innerHTML = r ? '<div class="catatan netral">' + ik('doc', 'sm') + '<span>Pagu <b>' + esc(rp(r.total)) + '</b> · sudah diajukan/dicairkan ' + esc(rp(r.terpakai)) + ' · <b>sisa ' + esc(rp(r.sisa)) + '</b></span></div>' : '';
      m.$('#maks').textContent = r ? 'Maksimal ' + rp(r.sisa) : '';
      m.$('#dz-wrap').innerHTML = r ? U.dropzone('berkas', r.berkas_id ? 'Dokumen pendukung (opsional — RAB bertanda tangan sudah ada)' : 'Unggah RAB yang sudah disahkan (bertanda tangan) <span class="wjb">*</span>') : '';
      ambilB = r ? U.pasangDropzone(m.el, 'berkas') : null;
    };
    m.$('[name=rab_id]').onchange = atur; atur(); U.pasangRupiah(m.el);
  }
  function detailCair(ctx) {
    return Q('pencairan.detail', { id: ctx.param }).then(function (d) {
      if (ctx.basi()) return;
      var c = d.cair, r = d.rab || {}, u = d.unit || {}, p = peran(), terbuka = App.tahun(c.tahun_id) && App.tahun(c.tahun_id).status === 'Aktif';
      var tahap = [['Diajukan', 'send', c.diajukan_pada], ['Disetujui Ketua', 'check', c.diputus_pada], ['Ditransfer', 'bank', c.dieksekusi_pada]];
      var KLS = { Diajukan: ['selesai', 'aktif', ''], Disetujui: ['selesai', 'selesai', 'aktif'], Selesai: ['selesai', 'selesai', 'selesai'], Ditolak: ['selesai', 'gagal', ''] }[c.status] || ['', '', ''];
      var stepper = '<div class="stepper">' + tahap.map(function (t, i) {
        var kls = KLS[i];
        return '<div class="st ' + kls + '"><span class="bulat">' + ik(kls === 'gagal' ? 'x' : t[1], 'sm') + '</span><span>' + (kls === 'gagal' ? 'Ditolak' : t[0]) + '</span>' + (t[2] && (kls === 'selesai' || kls === 'gagal') ? '<span class="xs muted-3">' + esc(U.tgl(t[2])) + '</span>' : '') + '</div>';
      }).join('') + '</div>';
      var aksi = '';
      if (terbuka && p === 'ketua' && c.status === 'Diajukan') aksi = '<div class="baris-btn" style="margin-top:8px"><button class="btn utama penuh" type="button" id="setujui">' + ik('check', 'sm') + ' Setujui Pencairan</button><button class="btn garis-bahaya penuh" type="button" id="tolak">' + ik('x', 'sm') + ' Tolak</button></div>';
      if (terbuka && p === 'bendahara_yayasan' && c.status === 'Disetujui') aksi = '<form id="f-eks" style="display:grid;gap:14px;margin-top:8px;border-top:1px solid var(--line);padding-top:16px" novalidate><h4 class="t-md">Eksekusi Transfer</h4>' +
        (d.saldoUnit < c.jumlah ? '<div class="catatan warn">' + ik('alert', 'sm') + '<span>Saldo ' + esc(u.kode) + ' saat ini ' + esc(rp(d.saldoUnit)) + ', lebih kecil dari jumlah pencairan. Pertimbangkan subsidi silang lebih dulu.</span></div>' : '') +
        '<div class="field"><label>Tanggal transfer <span class="wjb">*</span></label><input type="date" name="tanggal_transfer" value="' + U.hariIni() + '" max="' + U.hariIni() + '"></div>' + U.dropzone('berkas', 'Bukti transfer <span class="wjb">*</span>') +
        '<button class="btn utama penuh" type="submit">' + ik('check', 'sm') + ' Tandai Selesai</button></form>';
      ctx.el.innerHTML = '<div><a class="kembali" href="#/pencairan">' + ik('back', 'sm') + ' Kembali ke Pencairan</a><div class="kepala-hal"><div><h2 class="hl-md">Pencairan ' + esc(rp(c.jumlah)) + '</h2><p>' + esc(c.unit) + ' · ' + esc(c.kegiatan) + '</p></div>' + U.chip(c.status) + '</div></div>' +
        '<section class="kartu">' + stepper + '</section>' +
        '<div class="grid g-55-45"><div style="display:grid;gap:24px;min-width:0"><section class="kartu"><div class="kartu-h"><h3 class="t-md">RAB Terkait</h3>' + (r.id ? '<a class="btn garis sm" href="#/rab/' + r.id + '">Buka RAB</a>' : '') + '</div>' +
        (r.id ? '<dl class="dl"><dt>Kegiatan</dt><dd>' + esc(r.kegiatan) + '</dd><dt>Pagu RAB</dt><dd class="tabnum">' + esc(rp(r.total)) + '</dd><dt>Sudah dicairkan</dt><dd class="tabnum">' + esc(rp(r.dicairkan)) + '</dd><dt>Sisa pagu</dt><dd class="tabnum">' + esc(rp(r.sisa)) + '</dd></dl>' : '<p class="muted">RAB tidak ditemukan.</p>') + '</section>' +
        '<section class="kartu"><div class="kartu-h"><h3 class="t-md">Dokumen</h3></div><div class="daftar">' +
        '<div class="tugas"><div><b>RAB disahkan / dokumen ajuan</b><span class="small muted">Diunggah unit saat pengajuan</span></div>' + (c.berkas_ajuan_id ? '<button class="btn garis sm" type="button" data-berkas="' + c.berkas_ajuan_id + '">' + ik('eye', 'sm') + ' Lihat</button>' : '<span class="small muted">–</span>') + '</div>' +
        '<div class="tugas"><div><b>RAB (PDF otomatis)</b><span class="small muted">Rincian anggaran resmi</span></div>' + (r.id ? '<button class="btn sm" type="button" id="pdf">' + ik('pdf', 'sm') + ' Lihat PDF</button>' : '') + '</div>' +
        '<div class="tugas"><div><b>Bukti transfer</b><span class="small muted">' + (c.berkas_id ? 'Diunggah Bendahara Yayasan' : 'Belum ada') + '</span></div>' + (c.berkas_id ? '<button class="btn garis sm" type="button" data-berkas="' + c.berkas_id + '">' + ik('eye', 'sm') + ' Lihat</button>' : '') + '</div></div></section></div>' +
        '<section class="kartu" style="display:grid;gap:16px"><div class="kartu-h" style="margin:0"><h3 class="t-md">Rincian Pengajuan</h3></div>' +
        '<dl class="dl"><dt>Unit</dt><dd>' + esc(u.kode) + '</dd><dt>Jumlah</dt><dd class="tabnum" style="font-size:18px">' + esc(rp(c.jumlah)) + '</dd><dt>Keterangan</dt><dd>' + esc(c.keterangan || '-') + '</dd><dt>Diajukan oleh</dt><dd>' + esc(c.diajukan_oleh) + '<div class="xs muted">' + esc(U.tglJam(c.diajukan_pada)) + '</div></dd>' +
        (c.diputus_oleh ? '<dt>' + (c.status === 'Ditolak' ? 'Ditolak' : 'Disetujui') + ' oleh</dt><dd>' + esc(c.diputus_oleh) + '<div class="xs muted">' + esc(U.tglJam(c.diputus_pada)) + '</div></dd>' : '') +
        (c.catatan ? '<dt>Catatan</dt><dd style="color:var(--bad-ink)">' + esc(c.catatan) + '</dd>' : '') +
        (c.dieksekusi_oleh ? '<dt>Ditransfer oleh</dt><dd>' + esc(c.dieksekusi_oleh) + '<div class="xs muted">Tanggal transfer ' + esc(U.tgl(c.tanggal_transfer)) + '</div></dd>' : '') + '</dl>' +
        '<div><div class="lbl-f" style="margin-bottom:6px">Rekening tujuan (terkunci)</div><div class="rek">' + ik('lock') + '<div><b>' + esc(c.rekening || [u.bank, u.no_rekening, u.atas_nama ? 'a.n. ' + u.atas_nama : ''].filter(Boolean).join(' · ') || 'Rekening unit belum diisi') + '</b><div class="xs muted">Rekening resmi unit — tidak bisa diubah saat pencairan</div></div></div></div>' +
        aksi + '</section></div>';
      ctx.on('click', '[data-berkas]', function (e, b) { U.lihatBerkas(b.dataset.berkas, b); });
      ctx.on('click', '#pdf', function (e, b) { eksporPdf(r.id, b); });
      ctx.on('click', '#setujui', function (e, b) {
        U.konfirmasi({ judul: 'Setujui pencairan?', pesan: 'Pencairan <b>' + esc(rp(c.jumlah)) + '</b> untuk ' + esc(c.unit) + ' akan diteruskan ke Bendahara Yayasan untuk ditransfer.', labelOk: 'Setujui' })
          .then(function (ok) { if (ok) App.tulis('pencairan.setujui', { id: c.id }, { btn: b, pesan: 'Pencairan disetujui.' }).catch(U.galat); });
      });
      ctx.on('click', '#tolak', function (e, b) {
        U.konfirmasi({ judul: 'Tolak pencairan?', pesan: 'Pengajuan akan dikembalikan ke unit. Sisa pagu RAB kembali tersedia.', alasan: true, labelAlasan: 'Alasan penolakan', labelOk: 'Tolak', bahaya: true })
          .then(function (alasan) { if (alasan) App.tulis('pencairan.tolak', { id: c.id, catatan: alasan }, { btn: b, pesan: 'Pencairan ditolak.' }).catch(U.galat); });
      });
      if (ctx.el.querySelector('#f-eks')) {
        var ambilB = U.pasangDropzone(ctx.el, 'berkas');
        ctx.on('submit', '#f-eks', function (e, form) {
          e.preventDefault(); var d0 = U.dataForm(form), btn = form.querySelector('[type=submit]');
          ambilB().then(function (berkas) {
            if (!berkas) return U.galatForm(form, { message: 'Unggah bukti transfer.', fields: { berkas: 'Wajib diunggah.' } });
            U.konfirmasi({ judul: 'Tandai transfer selesai?', pesan: 'Pastikan <b>' + esc(rp(c.jumlah)) + '</b> sudah ditransfer ke rekening resmi ' + esc(u.kode) + '. Saldo unit akan berkurang dan Bendahara Unit menerima email.', labelOk: 'Ya, selesai' }).then(function (ok) {
              if (!ok) return;
              App.tulis('pencairan.eksekusi', { id: c.id, tanggal_transfer: d0.tanggal_transfer, berkas: { nama: berkas.nama, mime: berkas.mime, data: berkas.data } }, { btn: btn, pesan: 'Pencairan selesai dicatat.' }).catch(function (er) { U.galatForm(form, er); });
            });
          });
        });
      }
    });
  }
})(window);
