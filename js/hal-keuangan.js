/* ADAYA — halaman Beranda, Setoran, Pencairan */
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
            }).join('') + '</tbody></table></div>' : U.kosong('Belum ada transaksi', 'Transaksi setoran, RAPBS, dan pencairan akan tampil di sini.', 'list')) + '</section>';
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

  /* ===================== PENCAIRAN ===================== */
  H.pencairan = {
    judul: function (ctx) { return ctx.param ? 'Detail Pencairan' : 'Pencairan'; },
    kerangka: 'tabel',
    muat: function (q, param) {
      if (param) return [['pencairan.detail', { id: param }]];
      var m = [['pencairan.list', { tahun_id: App.tahunId }]];
      if (peran() === 'bendahara_unit') m.push(['pencairan.pilihan', { tahun_id: App.tahunId }]);
      return m;
    },
    render: function (ctx) { return ctx.param ? detailCair(ctx) : daftarCair(ctx); }
  };
  function daftarCair(ctx) {
    var p = peran();
    return Promise.all(H.pencairan.muat(ctx.q, '').map(function (x) { return Q(x[0], x[1]); })).then(function (h) {
      if (ctx.basi()) return;
      var rows = h[0], pil = h[1] || { baris: [] }, f = ctx.hst; f.hal = f.hal || 1; if (ctx.q.status) f.status = ctx.q.status;
      var boleh = p === 'bendahara_unit' && App.tahunTerbuka();
      ctx.el.innerHTML = kepala('Pencairan Dana', 'Pengajuan pencairan per kegiatan RAPBS yang disahkan, persetujuan Ketua Yayasan, dan transfer oleh Bendahara Yayasan.', boleh ? '<button class="btn utama" type="button" id="ajukan">' + ik('plus', 'sm') + ' Ajukan Pencairan</button>' : '') + tTutup() +
        '<section class="kartu pad-sm"><div class="filter-bar"><div class="field"><label>Cari</label><input class="inp" data-f="cari" placeholder="Kegiatan, keterangan…" value="' + esc(f.cari || '') + '"></div>' +
        (p === 'bendahara_unit' ? '' : '<div class="field"><label>Unit</label><select data-f="unit">' + opsiUnit(f.unit) + '</select></div>') +
        '<div class="field"><label>Status</label><select data-f="status">' + U.opsi(['Diajukan', 'Disetujui', 'Selesai', 'Ditolak'], f.status, 'Semua status') + '</select></div></div></section>' +
        '<section class="kartu tanpa-pad" id="t-cair"></section>';
      var gambar = function () {
        var d = rows.filter(function (r) { return (!f.unit || r.unit_id === f.unit) && (!f.status || r.status === f.status) && cocokTeks(r, f.cari, ['kegiatan', 'keterangan', 'unit']); });
        var pg = U.paginasi(d.length, f.hal, 15, 'pengajuan'); f.hal = pg.hal;
        ctx.el.querySelector('#t-cair').innerHTML = d.length ? '<div class="tbl-wrap"><table class="tbl kartu-hp"><thead><tr><th>Diajukan</th><th>Unit</th><th>Kegiatan</th><th class="r">Jumlah</th><th>Status</th><th>Aksi</th></tr></thead><tbody>' +
          d.slice(pg.awal, pg.akhir).map(function (r) {
            var lbl = p === 'ketua' && r.status === 'Diajukan' ? ['utama', 'Tinjau'] : p === 'bendahara_yayasan' && r.status === 'Disetujui' ? ['utama', 'Proses transfer'] : ['garis', 'Lihat'];
            return '<tr class="klik" data-href="#/pencairan/' + r.id + '"><td data-l="Diajukan" class="tabnum">' + esc(U.tgl(r.diajukan_pada)) + '</td><td data-l="Unit"><b>' + esc(r.unit) + '</b></td><td class="utama-td">' + esc(r.kegiatan) + (r.pos ? '<div class="xs muted">' + esc(r.pos) + '</div>' : '') + (r.keterangan ? '<div class="xs muted">' + esc(r.keterangan) + '</div>' : '') + '</td>' +
              '<td data-l="Jumlah" class="r" style="font-weight:600">' + esc(rp(r.jumlah)) + '</td><td data-l="Status">' + U.chip(r.status) + '</td><td class="aksi"><a class="btn ' + lbl[0] + ' xs" href="#/pencairan/' + r.id + '">' + lbl[1] + '</a></td></tr>';
          }).join('') + '</tbody></table></div>' + pg.html
          : U.kosong(rows.length ? 'Tidak ada pengajuan yang cocok' : 'Belum ada pengajuan pencairan', rows.length ? 'Ubah atau kosongkan filter.' : 'Pengajuan dibuat per kegiatan dari RAPBS yang sudah disahkan.', 'cash');
      };
      gambar();
      ctx.on('input', '[data-f]', function (e, el) { f[el.dataset.f] = el.value; f.hal = 1; gambar(); });
      ctx.on('click', '[data-hal]', function (e, b) { f.hal = Number(b.dataset.hal); gambar(); });
      ctx.on('click', 'tr[data-href]', function (e, tr) { if (!e.target.closest('a,button')) location.hash = tr.dataset.href; });
      var buka = function (kunci) { formAjuan(pil, kunci); };
      ctx.on('click', '#ajukan', function () { buka(''); });
      if ((ctx.q.baris || ctx.q.ajukan) && boleh) ctx.nanti(function () { history.replaceState(null, '', '#/pencairan'); buka(ctx.q.baris || ''); });
    });
  }
  function formAjuan(pil, kunci) {
    if (!pil.rapbs) return U.toast('Belum ada RAPBS yang disahkan untuk tahun ini. Susun dan ajukan RAPBS dulu.', 'info');
    var siap = pil.baris.filter(function (b) { return b.sisa > 0; });
    if (!siap.length) return U.toast('Semua kegiatan di RAPBS sudah habis pagunya.', 'info');
    var m = U.modal({ judul: 'Ajukan Pencairan Dana', ukuran: 'lebar',
      isi: '<form id="f-cair" style="display:grid;gap:16px" novalidate><div class="field"><label>Kegiatan dari ' + esc(pil.rapbs.judul) + ' <span class="wjb">*</span></label><select name="baris_kunci">' + U.opsi(siap.map(function (b) { return { v: b.kunci, l: b.kegiatan + ' (' + b.pos + ') — sisa ' + rp(b.sisa) }; }), kunci || (siap.length === 1 ? siap[0].kunci : ''), 'Pilih kegiatan…') + '</select></div>' +
        '<div id="info-baris"></div><div class="field"><label>Jumlah pencairan <span class="wjb">*</span></label>' + U.inputRp('jumlah', '') + '<small id="maks"></small></div>' +
        '<div class="field"><label>Keterangan</label><input name="keterangan" maxlength="300" placeholder="Contoh: Termin 1 — pembelian perlengkapan"></div>' +
        U.dropzone('berkas', pil.rapbs.berkas_id ? 'Dokumen pendukung (opsional — RAPBS bertanda tangan sudah ada)' : 'Unggah RAPBS yang sudah disahkan (bertanda tangan) <span class="wjb">*</span>') + '</form>',
      tombol: [{ label: 'Batal' }, { label: ik('send', 'sm') + ' Ajukan', kelas: 'utama', aksi: function (mm, b) {
        var form = mm.$('#f-cair'), d = U.dataForm(form); d.tahun_id = App.tahunId;
        ambilB().then(function (berkas) {
          if (berkas) d.berkas = { nama: berkas.nama, mime: berkas.mime, data: berkas.data };
          App.tulis('pencairan.ajukan', d, { btn: b, pesan: 'Pengajuan terkirim. Ketua Yayasan akan menerima email.' }).then(function () { mm.tutup(); }, function (er) { U.galatForm(form, er); });
        });
      } }] });
    var ambilB = U.pasangDropzone(m.el, 'berkas');
    var atur = function () {
      var x = siap.filter(function (b) { return b.kunci === m.$('[name=baris_kunci]').value; })[0];
      m.$('#info-baris').innerHTML = x ? '<div class="catatan netral">' + ik('doc', 'sm') + '<span>Pagu kegiatan <b>' + esc(rp(x.pagu)) + '</b> · sudah diajukan/dicairkan ' + esc(rp(x.terpakai)) + ' · <b>sisa ' + esc(rp(x.sisa)) + '</b></span></div>' : '';
      m.$('#maks').textContent = x ? 'Maksimal ' + rp(x.sisa) : '';
    };
    m.$('[name=baris_kunci]').onchange = atur; atur(); U.pasangRupiah(m.el);
  }
  function detailCair(ctx) {
    return Q('pencairan.detail', { id: ctx.param }).then(function (d) {
      if (ctx.basi()) return;
      var c = d.cair, r = d.baris || {}, u = d.unit || {}, p = peran(), terbuka = App.tahun(c.tahun_id) && App.tahun(c.tahun_id).status === 'Aktif';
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
        '<div class="grid g-55-45"><div style="display:grid;gap:24px;min-width:0"><section class="kartu"><div class="kartu-h"><h3 class="t-md">Kegiatan RAPBS</h3>' + (c.rapbs_id ? '<a class="btn garis sm" href="#/rapbs/' + (r.rapbs_id || c.rapbs_id) + '">Buka RAPBS</a>' : '') + '</div>' +
        (r.kegiatan ? '<dl class="dl"><dt>Kegiatan</dt><dd>' + esc(r.kegiatan) + (r.uraian ? '<div class="xs muted">' + esc(r.uraian) + '</div>' : '') + '</dd><dt>Pos anggaran</dt><dd>' + esc(r.pos) + '</dd><dt>Dokumen</dt><dd>' + esc(r.judul) + '</dd><dt>Pagu kegiatan</dt><dd class="tabnum">' + esc(rp(r.pagu)) + '</dd><dt>Sudah dicairkan</dt><dd class="tabnum">' + esc(rp(r.dicairkan)) + '</dd><dt>Sisa pagu</dt><dd class="tabnum">' + esc(rp(r.sisa)) + '</dd></dl>' : '<dl class="dl"><dt>Kegiatan</dt><dd>' + esc(c.kegiatan) + '</dd></dl>') + '</section>' +
        '<section class="kartu"><div class="kartu-h"><h3 class="t-md">Dokumen</h3></div><div class="daftar">' +
        '<div class="tugas"><div><b>RAPBS disahkan / dokumen ajuan</b><span class="small muted">Diunggah unit saat pengajuan</span></div>' + (c.berkas_ajuan_id ? '<button class="btn garis sm" type="button" data-berkas="' + c.berkas_ajuan_id + '">' + ik('eye', 'sm') + ' Lihat</button>' : '<span class="small muted">–</span>') + '</div>' +
        '<div class="tugas"><div><b>RAPBS (PDF otomatis)</b><span class="small muted">Rincian anggaran resmi</span></div>' + (c.rapbs_id ? '<button class="btn sm" type="button" id="pdf">' + ik('pdf', 'sm') + ' Lihat PDF</button>' : '') + '</div>' +
        '<div class="tugas"><div><b>Bukti transfer</b><span class="small muted">' + (c.berkas_id ? 'Diunggah Bendahara Yayasan' : 'Belum ada') + '</span></div>' + (c.berkas_id ? '<button class="btn garis sm" type="button" data-berkas="' + c.berkas_id + '">' + ik('eye', 'sm') + ' Lihat</button>' : '') + '</div></div></section></div>' +
        '<section class="kartu" style="display:grid;gap:16px"><div class="kartu-h" style="margin:0"><h3 class="t-md">Rincian Pengajuan</h3></div>' +
        '<dl class="dl"><dt>Unit</dt><dd>' + esc(u.kode) + '</dd><dt>Jumlah</dt><dd class="tabnum" style="font-size:18px">' + esc(rp(c.jumlah)) + '</dd><dt>Keterangan</dt><dd>' + esc(c.keterangan || '-') + '</dd><dt>Diajukan oleh</dt><dd>' + esc(c.diajukan_oleh) + '<div class="xs muted">' + esc(U.tglJam(c.diajukan_pada)) + '</div></dd>' +
        (c.diputus_oleh ? '<dt>' + (c.status === 'Ditolak' ? 'Ditolak' : 'Disetujui') + ' oleh</dt><dd>' + esc(c.diputus_oleh) + '<div class="xs muted">' + esc(U.tglJam(c.diputus_pada)) + '</div></dd>' : '') +
        (c.catatan ? '<dt>Catatan</dt><dd style="color:var(--bad-ink)">' + esc(c.catatan) + '</dd>' : '') +
        (c.dieksekusi_oleh ? '<dt>Ditransfer oleh</dt><dd>' + esc(c.dieksekusi_oleh) + '<div class="xs muted">Tanggal transfer ' + esc(U.tgl(c.tanggal_transfer)) + '</div></dd>' : '') + '</dl>' +
        '<div><div class="lbl-f" style="margin-bottom:6px">Rekening tujuan (terkunci)</div><div class="rek">' + ik('lock') + '<div><b>' + esc(c.rekening || [u.bank, u.no_rekening, u.atas_nama ? 'a.n. ' + u.atas_nama : ''].filter(Boolean).join(' · ') || 'Rekening unit belum diisi') + '</b><div class="xs muted">Rekening resmi unit — tidak bisa diubah saat pencairan</div></div></div></div>' +
        aksi + '</section></div>';
      ctx.on('click', '[data-berkas]', function (e, b) { U.lihatBerkas(b.dataset.berkas, b); });
      ctx.on('click', '#pdf', function (e, b) { W.eksporPdfRapbs(r.rapbs_id || c.rapbs_id, b); });
      ctx.on('click', '#setujui', function (e, b) {
        U.konfirmasi({ judul: 'Setujui pencairan?', pesan: 'Pencairan <b>' + esc(rp(c.jumlah)) + '</b> untuk ' + esc(c.unit) + ' akan diteruskan ke Bendahara Yayasan untuk ditransfer.', labelOk: 'Setujui' })
          .then(function (ok) { if (ok) App.tulis('pencairan.setujui', { id: c.id }, { btn: b, pesan: 'Pencairan disetujui.' }).catch(U.galat); });
      });
      ctx.on('click', '#tolak', function (e, b) {
        U.konfirmasi({ judul: 'Tolak pencairan?', pesan: 'Pengajuan akan dikembalikan ke unit. Sisa pagu kegiatan kembali tersedia.', alasan: true, labelAlasan: 'Alasan penolakan', labelOk: 'Tolak', bahaya: true })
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
