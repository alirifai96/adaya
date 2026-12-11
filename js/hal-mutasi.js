/* ADAYA — halaman Subsidi Silang, Penyesuaian, Pencarian Transaksi, Laporan */
(function (W) {
  'use strict';
  var U = W.U, H = W.Halaman = W.Halaman || {};
  var esc = U.esc, ik = U.ikon, rp = U.rp;
  var peran = function () { return App.peran(); };
  var kepala = function (a, b, c) { return W.kepalaHal(a, b, c); };
  var opsiUnit = function (pilih, kosong) { return U.opsi(Sesi.boot.unit.map(function (u) { return { v: u.id, l: u.kode + (u.nama && u.nama !== u.kode ? ' — ' + u.nama : '') }; }), pilih, kosong === undefined ? 'Semua unit' : kosong); };
  var tTutup = function () { return App.tahunTerbuka() ? '' : '<div class="catatan netral">' + ik('lock', 'sm') + '<span>Tahun anggaran ini sudah ditutup. Data hanya bisa dilihat.</span></div>'; };

  /* ===================== SUBSIDI SILANG ===================== */
  H.subsidi = {
    judul: 'Subsidi Silang', kerangka: 'tabel',
    muat: function () { var m = [['subsidi.list', { tahun_id: App.tahunId }]]; if (peran() === 'bendahara_yayasan') m.push(['laporan.data', { tahun_id: App.tahunId }]); return m; },
    render: function (ctx) {
      return Promise.all(H.subsidi.muat().map(function (x) { return Q(x[0], x[1]); })).then(function (h) {
        if (ctx.basi()) return;
        var rows = h[0], lap = h[1], p = peran(), boleh = p === 'bendahara_yayasan' && App.tahunTerbuka();
        var saldo = {}; if (lap) lap.ringkas.forEach(function (x) { saldo[x.unit_id] = x.saldo; });
        var alur = {}; rows.forEach(function (r) { var k = r.dari + '>' + r.ke; (alur[k] = alur[k] || { dari: r.dari, ke: r.ke, jumlah: 0 }).jumlah += r.jumlah; });
        var total = rows.reduce(function (a, r) { return a + r.jumlah; }, 0);
        ctx.el.innerHTML = kepala('Subsidi Silang', 'Pemindahan hak saldo antar-unit yang dicatat Bendahara Yayasan. Dana tetap berada di rekening yayasan.', boleh ? '<button class="btn utama" type="button" id="buka-form">' + ik('plus', 'sm') + ' Catat Subsidi</button>' : '') + tTutup() +
          (boleh ? '<section class="kartu" id="kartu-form" ' + (ctx.hst.buka ? '' : 'hidden') + '><div class="kartu-h"><h3 class="t-md">Catat Subsidi Silang</h3></div><form id="f-sub" class="grid g2" style="gap:16px" novalidate data-editor>' +
            '<div class="field"><label>Unit pemberi <span class="wjb">*</span></label><select name="dari_unit">' + opsiUnit('', 'Pilih unit pemberi…') + '</select><small id="saldo-dari"></small></div>' +
            '<div class="field"><label>Unit penerima <span class="wjb">*</span></label><select name="ke_unit">' + opsiUnit('', 'Pilih unit penerima…') + '</select><small id="saldo-ke"></small></div>' +
            '<div class="field"><label>Jumlah <span class="wjb">*</span></label>' + U.inputRp('jumlah', '') + '</div>' +
            '<div class="field"><label>Tanggal <span class="wjb">*</span></label><input type="date" name="tanggal" value="' + U.hariIni() + '"></div>' +
            '<div class="field" style="grid-column:1/-1"><label>Keterangan</label><input name="keterangan" maxlength="300" placeholder="Contoh: Bantuan operasional lab komputer SMK"></div>' +
            '<div class="baris-btn" style="grid-column:1/-1;justify-content:flex-end"><button class="btn" type="button" id="tutup-form">Batal</button><button class="btn utama" type="submit">' + ik('check', 'sm') + ' Simpan Subsidi</button></div></form></section>' : '') +
          '<div class="grid g-7-5"><section class="kartu"><div class="kartu-h"><h3 class="t-md">Diagram Alur Subsidi</h3><span class="xs muted">Tahun ' + esc((App.tahun() || {}).tahun || '') + '</span></div>' +
          U.diagramSubsidi(Sesi.boot.unit.map(function (u) { return u.kode; }), Object.keys(alur).map(function (k) { return alur[k]; })) + '</section>' +
          '<section class="kartu"><div class="kartu-h"><h3 class="t-md">Ringkasan</h3></div><dl class="dl"><dt>Total subsidi</dt><dd class="tabnum">' + esc(rp(total)) + '</dd><dt>Jumlah transaksi</dt><dd>' + rows.length + '</dd></dl>' +
          (lap ? '<div style="margin-top:16px" class="daftar">' + lap.ringkas.map(function (x) { return '<div class="tugas"><span><b>' + esc(x.kode) + '</b><span class="xs muted">saldo saat ini</span></span><span class="tabnum" style="font-weight:600;color:' + (x.saldo < 0 ? 'var(--bad-ink)' : 'inherit') + '">' + esc(rp(x.saldo)) + '</span></div>'; }).join('') + '</div>' : '') + '</section></div>' +
          '<section class="kartu tanpa-pad">' + (rows.length ? '<div class="tbl-wrap"><table class="tbl kartu-hp"><thead><tr><th>Tanggal</th><th>Dari</th><th></th><th>Ke</th><th class="r">Jumlah</th><th>Keterangan</th><th>Dicatat oleh</th></tr></thead><tbody>' +
            rows.map(function (r) { return '<tr><td data-l="Tanggal" class="tabnum">' + esc(U.tgl(r.tanggal)) + '</td><td data-l="Dari"><b>' + esc(r.dari) + '</b></td><td data-l="Arah" class="muted">' + ik('chev', 'sm') + '</td><td data-l="Ke"><b>' + esc(r.ke) + '</b></td><td data-l="Jumlah" class="r" style="font-weight:600">' + esc(rp(r.jumlah)) + '</td><td data-l="Keterangan">' + esc(r.keterangan || '-') + '</td><td data-l="Oleh" class="small muted">' + esc(r.dibuat_oleh) + '</td></tr>'; }).join('') +
            '</tbody></table></div>' : U.kosong('Belum ada subsidi silang', 'Subsidi silang tahun ini akan tampil di sini.', 'swap')) + '</section>';
        if (!boleh) return;
        U.pasangRupiah(ctx.el);
        var form = ctx.el.querySelector('#f-sub');
        var info = function () {
          var d = form.dari_unit.value, k = form.ke_unit.value;
          ctx.el.querySelector('#saldo-dari').textContent = d ? 'Saldo saat ini: ' + rp(saldo[d] || 0) : '';
          ctx.el.querySelector('#saldo-ke').textContent = k ? 'Saldo saat ini: ' + rp(saldo[k] || 0) : '';
        };
        ctx.on('change', '#f-sub select', info);
        ctx.on('click', '#buka-form', function () { ctx.hst.buka = true; ctx.el.querySelector('#kartu-form').hidden = false; form.dari_unit.focus(); });
        ctx.on('click', '#tutup-form', function () { ctx.hst.buka = false; ctx.el.querySelector('#kartu-form').hidden = true; });
        ctx.on('submit', '#f-sub', function (e) {
          e.preventDefault(); var d = U.dataForm(form); d.tahun_id = App.tahunId;
          var nama = function (id) { return (App.unit(id) || {}).kode || '?'; };
          if (!d.dari_unit || !d.ke_unit) return U.galatForm(form, { message: 'Pilih unit pemberi dan penerima.', fields: { dari_unit: d.dari_unit ? '' : 'Wajib dipilih.', ke_unit: d.ke_unit ? '' : 'Wajib dipilih.' } });
          U.konfirmasi({ judul: 'Simpan subsidi silang?', pesan: 'Hak saldo <b>' + esc(rp(d.jumlah)) + '</b> dipindah dari <b>' + esc(nama(d.dari_unit)) + '</b> ke <b>' + esc(nama(d.ke_unit)) + '</b>. Catatan ini tidak bisa dihapus.', labelOk: 'Simpan' }).then(function (ok) {
            if (ok) App.tulis('subsidi.tambah', d, { btn: form.querySelector('[type=submit]'), pesan: 'Subsidi silang tercatat.' }).then(function () { ctx.hst.buka = false; }, function (er) { U.galatForm(form, er); });
          });
        });
      });
    }
  };

  /* ===================== PENYESUAIAN ===================== */
  H.penyesuaian = {
    judul: 'Penyesuaian', kerangka: 'tabel',
    muat: function () { var m = [['penyesuaian.list', { tahun_id: App.tahunId }]]; if (peran() === 'bendahara_yayasan') m.push(['setoran.list', { tahun_id: App.tahunId }]); return m; },
    render: function (ctx) {
      return Promise.all(H.penyesuaian.muat().map(function (x) { return Q(x[0], x[1]); })).then(function (h) {
        if (ctx.basi()) return;
        var rows = h[0], setoran = h[1] || [], p = peran(), boleh = p === 'bendahara_yayasan' && App.tahunTerbuka(), f = ctx.hst;
        var tambah = rows.reduce(function (a, r) { return a + (r.jumlah > 0 ? r.jumlah : 0); }, 0), kurang = rows.reduce(function (a, r) { return a + (r.jumlah < 0 ? -r.jumlah : 0); }, 0);
        ctx.el.innerHTML = kepala('Catatan Penyesuaian', 'Koreksi saldo tanpa menghapus jejak transaksi asli.', boleh ? '<button class="btn utama" type="button" id="baru">' + ik('plus', 'sm') + ' Penyesuaian Baru</button>' : '') + tTutup() +
          '<div class="catatan info">' + ik('info', 'sm') + '<span>Penyesuaian adalah satu-satunya cara mengoreksi setoran yang sudah tercatat. Catatan asli tidak pernah dihapus, sehingga riwayat tetap dapat diaudit.</span></div>' +
          '<div class="grid g3"><div class="kartu stat"><div class="lbl">Penambahan</div><div class="val" style="color:var(--ok-ink)">+' + esc(rp(tambah)) + '</div></div><div class="kartu stat"><div class="lbl">Pengurangan</div><div class="val" style="color:var(--bad-ink)">−' + esc(rp(kurang)) + '</div></div><div class="kartu stat"><div class="lbl">Jumlah catatan</div><div class="val">' + rows.length + '</div></div></div>' +
          (p === 'bendahara_unit' ? '' : '<section class="kartu pad-sm"><div class="filter-bar"><div class="field"><label>Unit</label><select data-f="unit">' + opsiUnit(f.unit) + '</select></div><div class="field"><label>Cari alasan</label><input class="inp" data-f="cari" value="' + esc(f.cari || '') + '" placeholder="Kata kunci…"></div></div></section>') +
          '<section class="kartu tanpa-pad" id="t-peny"></section>';
        var gambar = function () {
          var d = rows.filter(function (r) { return (!f.unit || r.unit_id === f.unit) && (!f.cari || String(r.alasan).toLowerCase().indexOf(f.cari.toLowerCase()) > -1); });
          ctx.el.querySelector('#t-peny').innerHTML = d.length ? '<div class="tbl-wrap"><table class="tbl kartu-hp"><thead><tr><th>Tanggal</th><th>Unit</th><th class="r">Jumlah (+/−)</th><th>Alasan</th><th>Rujukan</th><th>Dibuat oleh</th></tr></thead><tbody>' +
            d.map(function (r) {
              var s = setoran.filter(function (x) { return x.id === r.setoran_id; })[0];
              return '<tr><td data-l="Tanggal" class="tabnum">' + esc(U.tglJam(r.dibuat)) + '</td><td data-l="Unit"><b>' + esc(r.unit) + '</b></td><td data-l="Jumlah" class="r tabnum" style="font-weight:600;color:' + (r.jumlah > 0 ? 'var(--ok-ink)' : 'var(--bad-ink)') + '">' + (r.jumlah > 0 ? '+' : '−') + esc(rp(Math.abs(r.jumlah))) + '</td>' +
                '<td data-l="Alasan" style="max-width:360px">' + esc(r.alasan) + '</td><td data-l="Rujukan" class="small muted">' + (r.setoran_id ? (s ? 'Setoran ' + esc(U.tgl(s.tanggal)) + ' · ' + esc(rp(s.jumlah)) : 'Setoran #' + esc(r.setoran_id.slice(0, 6))) : '–') + '</td><td data-l="Oleh" class="small muted">' + esc(r.dibuat_oleh) + '</td></tr>';
            }).join('') + '</tbody></table></div>' : U.kosong('Belum ada penyesuaian', 'Koreksi saldo tahun ini akan tampil di sini.', 'tune');
        };
        gambar();
        ctx.on('input', '[data-f]', function (e, el) { f[el.dataset.f] = el.value; gambar(); });
        ctx.on('click', '#baru', function () { formPeny(setoran); });
      });
    }
  };
  function formPeny(setoran) {
    var tanda = -1;
    var m = U.modal({ judul: 'Penyesuaian Baru', isi: '<form id="f-peny" style="display:grid;gap:16px" novalidate><div class="field"><label>Unit <span class="wjb">*</span></label><select name="unit_id">' + opsiUnit('', 'Pilih unit…') + '</select></div>' +
      '<div class="field"><label>Jenis</label><div class="toggle-seg" role="group"><button type="button" data-t="-1" class="on">− Kurangi saldo</button><button type="button" data-t="1">+ Tambah saldo</button></div></div>' +
      '<div class="field"><label>Jumlah <span class="wjb">*</span></label>' + U.inputRp('jumlah', '') + '</div>' +
      '<div class="field"><label>Rujukan setoran (opsional)</label><select name="setoran_id"><option value="">Tanpa rujukan</option></select></div>' +
      '<div class="field"><label>Alasan <span class="wjb">*</span></label><textarea name="alasan" maxlength="500" placeholder="Contoh: Koreksi salah ketik jumlah setoran APBN tanggal 2 Des (tertulis 30.500.000, seharusnya 30.000.000)"></textarea><small>Minimal 10 karakter. Tercatat permanen di log.</small></div></form>',
      tombol: [{ label: 'Batal' }, { label: ik('check', 'sm') + ' Simpan', kelas: 'utama', aksi: function (mm, b) {
        var form = mm.$('#f-peny'), d = U.dataForm(form); d.jumlah = tanda * d.jumlah; d.tahun_id = App.tahunId;
        App.tulis('penyesuaian.tambah', d, { btn: b, pesan: 'Penyesuaian tercatat.' }).then(function () { mm.tutup(); }, function (er) { U.galatForm(form, er); });
      } }] });
    U.pasangRupiah(m.el);
    m.el.querySelectorAll('[data-t]').forEach(function (b) { b.onclick = function () { tanda = Number(b.dataset.t); m.el.querySelectorAll('[data-t]').forEach(function (x) { x.classList.toggle('on', x === b); }); }; });
    m.$('[name=unit_id]').onchange = function () {
      var u = this.value;
      m.$('[name=setoran_id]').innerHTML = '<option value="">Tanpa rujukan</option>' + setoran.filter(function (s) { return s.unit_id === u; }).map(function (s) { return '<option value="' + s.id + '">' + esc(U.tgl(s.tanggal) + ' · ' + s.sumber + ' · ' + rp(s.jumlah) + ' (' + s.status + ')') + '</option>'; }).join('');
    };
  }

  /* ===================== PENCARIAN TRANSAKSI ===================== */
  H.cari = {
    judul: 'Pencarian Transaksi', kerangka: 'tabel',
    muat: function () { return [['transaksi.cari', { tahun_id: 'semua' }]]; },
    render: function (ctx) {
      return Q('transaksi.cari', { tahun_id: 'semua' }).then(function (rows) {
        if (ctx.basi()) return;
        var f = ctx.hst, p = peran(); f.hal = f.hal || 1; if (f.tahun === undefined) f.tahun = App.tahunId;
        var status = {}; rows.forEach(function (r) { status[r.status] = 1; });
        ctx.el.innerHTML = kepala('Pencarian Transaksi', 'Cari setoran, RAB, pencairan, subsidi silang, dan penyesuaian dalam satu tempat.') +
          '<section class="kartu" style="display:grid;gap:16px"><div class="rp-wrap" style="height:48px"><span>' + ik('search') + '</span><input data-f="q" placeholder="Ketik kata kunci: nama kegiatan, sumber dana, alasan…" value="' + esc(f.q || '') + '" style="height:46px;font-size:15px" autofocus></div>' +
          '<div class="filter-bar"><div class="field"><label>Jenis</label><select data-f="jenis">' + U.opsi(['Setoran', 'RAPBS', 'Pencairan', 'Subsidi', 'Penyesuaian'], f.jenis, 'Semua jenis') + '</select></div>' +
          (p === 'bendahara_unit' ? '' : '<div class="field"><label>Unit</label><select data-f="unit">' + U.opsi(Sesi.boot.unit.map(function (u) { return u.kode; }), f.unit, 'Semua unit') + '</select></div>') +
          '<div class="field"><label>Status</label><select data-f="status">' + U.opsi(Object.keys(status).sort(), f.status, 'Semua status') + '</select></div>' +
          '<div class="field"><label>Tahun anggaran</label><select data-f="tahun">' + U.opsi(Sesi.boot.tahun.map(function (t) { return { v: t.id, l: t.tahun }; }), f.tahun, 'Semua tahun') + '</select></div>' +
          '<div class="field"><label>Dari</label><input type="date" data-f="dari" value="' + esc(f.dari || '') + '"></div><div class="field"><label>Sampai</label><input type="date" data-f="sampai" value="' + esc(f.sampai || '') + '"></div></div></section>' +
          '<section class="kartu tanpa-pad" id="hasil"></section>';
        var gambar = function () {
          var q = String(f.q || '').toLowerCase().trim();
          var d = rows.filter(function (r) {
            var t = String(r.tanggal || '').slice(0, 10);
            return (!f.jenis || r.jenis === f.jenis) && (!f.unit || String(r.unit).split('→').indexOf(f.unit) > -1) && (!f.status || r.status === f.status) && (!f.tahun || r.tahun_id === f.tahun) &&
              (!f.dari || t >= f.dari) && (!f.sampai || t <= f.sampai) && (!q || (r.judul + ' ' + r.unit + ' ' + r.jenis + ' ' + r.jumlah).toLowerCase().indexOf(q) > -1);
          });
          var pg = U.paginasi(d.length, f.hal, 25, 'transaksi'); f.hal = pg.hal;
          ctx.el.querySelector('#hasil').innerHTML = d.length ? '<div class="tbl-wrap"><table class="tbl kartu-hp"><thead><tr><th>Jenis</th><th>Keterangan</th><th>Unit</th><th>Tanggal</th><th class="r">Jumlah</th><th>Status</th><th></th></tr></thead><tbody>' +
            d.slice(pg.awal, pg.akhir).map(function (r) {
              return '<tr class="klik" data-href="#/' + esc(r.rute) + '"><td data-l="Jenis"><span class="chip teal">' + esc(r.jenis) + '</span></td><td class="utama-td">' + esc(r.judul) + '</td><td data-l="Unit"><b>' + esc(r.unit) + '</b></td><td data-l="Tanggal" class="tabnum">' + esc(U.tgl(r.tanggal)) + '</td>' +
                '<td data-l="Jumlah" class="r" style="font-weight:600;color:' + (r.arah > 0 ? 'var(--ok-ink)' : 'inherit') + '">' + (r.arah > 0 ? '+' : r.arah < 0 ? '−' : '') + esc(rp(r.jumlah)) + '</td><td data-l="Status">' + U.chip(r.status) + '</td><td class="aksi"><a class="btn garis xs" href="#/' + esc(r.rute) + '">Lihat</a></td></tr>';
            }).join('') + '</tbody></table></div>' + pg.html
            : U.kosong('Tidak ada transaksi yang cocok', 'Coba kata kunci lain atau kosongkan filter.', 'search', '<button class="btn sm" type="button" id="reset">Kosongkan filter</button>');
        };
        gambar();
        ctx.on('input', '[data-f]', function (e, el) { f[el.dataset.f] = el.value; f.hal = 1; gambar(); });
        ctx.on('click', '[data-hal]', function (e, b) { f.hal = Number(b.dataset.hal); gambar(); });
        ctx.on('click', '#reset', function () { W.HST.cari = { tahun: '' }; Router.tampilkan({ diam: true }); });
        ctx.on('click', 'tr[data-href]', function (e, tr) { if (!e.target.closest('a,button')) location.hash = tr.dataset.href; });
      });
    }
  };

  /* ===================== LAPORAN ===================== */
  H.laporan = {
    judul: 'Laporan', kerangka: 'beranda',
    muat: function () { var u = (W.HST.laporan || {}).unit || ''; return [['laporan.data', { tahun_id: App.tahunId, unit_id: u }]]; },
    render: function (ctx) {
      var f = ctx.hst; f.tab = f.tab || 'saldo';
      return Q('laporan.data', { tahun_id: App.tahunId, unit_id: f.unit || '' }).then(function (d) {
        if (ctx.basi()) return;
        var p = peran(), th = (App.tahun() || {}).tahun || '';
        var TAB = [['saldo', 'Saldo per Unit', 'chart'], ['realisasi', 'Realisasi RAPBS', 'doc'], ['sumber', 'Pendapatan', 'wallet'], ['subsidi', 'Subsidi Silang', 'swap']];
        ctx.el.innerHTML = kepala('Laporan Tahun Anggaran ' + th, 'Ringkasan keuangan per unit untuk tahun anggaran yang dipilih di kanan atas.', '<div class="baris-btn"><button class="btn" type="button" id="cetak">' + ik('file', 'sm') + ' Cetak</button><button class="btn garis" type="button" id="csv">' + ik('download', 'sm') + ' Ekspor CSV</button></div>') +
          (p === 'bendahara_unit' ? '' : '<section class="kartu pad-sm"><div class="filter-bar" style="max-width:420px"><div class="field"><label>Unit</label><select id="f-unit">' + U.opsi(Sesi.boot.unit.map(function (u) { return { v: u.id, l: u.kode }; }), f.unit, 'Semua unit') + '</select></div></div></section>') +
          '<div class="tabs" role="tablist">' + TAB.map(function (t) { return '<button type="button" role="tab" data-tab="' + t[0] + '" class="' + (f.tab === t[0] ? 'on' : '') + '">' + ik(t[2], 'sm') + ' ' + t[1] + '</button>'; }).join('') + '</div><div id="isi-tab" style="display:grid;gap:24px"></div>';
        var csv = null;
        var gambar = function () {
          var el = ctx.el.querySelector('#isi-tab'), html = '';
          if (f.tab === 'saldo') {
            var tot = { siswa: 0, setoran: 0, subsidi_masuk: 0, subsidi_keluar: 0, penyesuaian: 0, pencairan: 0, arus: 0, saldo: 0 };
            d.ringkas.forEach(function (r) { Object.keys(tot).forEach(function (k) { tot[k] += r[k] || 0; }); });
            html = '<div class="grid g2"><section class="kartu"><div class="kartu-h"><h3 class="t-md">Saldo Akhir per Unit</h3><span class="xs muted">kumulatif</span></div>' + U.grafikBatang(d.ringkas.map(function (r) { return { label: r.kode, nilai: r.saldo }; }), { label: 'Saldo akhir per unit' }) + '</section>' +
              '<section class="kartu"><div class="kartu-h"><h3 class="t-md">Arus Bersih Tahun ' + esc(th) + '</h3><span class="xs muted">surplus / defisit</span></div>' + U.grafikBatang(d.ringkas.map(function (r) { return { label: r.kode, nilai: r.arus }; }), { label: 'Arus bersih per unit' }) + '</section></div>' +
              '<section class="kartu tanpa-pad"><div class="tbl-wrap"><table class="tbl kartu-hp"><thead><tr><th>Unit</th><th class="r">Siswa</th><th class="r">Setoran</th><th class="r">Subsidi Masuk</th><th class="r">Subsidi Keluar</th><th class="r">Penyesuaian</th><th class="r">Pencairan</th><th class="r">Arus Bersih</th><th class="r">Saldo Akhir</th></tr></thead><tbody>' +
              d.ringkas.map(function (r) { return '<tr><td class="utama-td"><b>' + esc(r.kode) + '</b></td>' + ['siswa', 'setoran', 'subsidi_masuk', 'subsidi_keluar', 'penyesuaian', 'pencairan', 'arus', 'saldo'].map(function (k, i) { return '<td data-l="' + ['Siswa', 'Setoran', 'Subsidi masuk', 'Subsidi keluar', 'Penyesuaian', 'Pencairan', 'Arus bersih', 'Saldo akhir'][i] + '" class="r tabnum" style="' + (k === 'saldo' ? 'font-weight:600;' : '') + (r[k] < 0 ? 'color:var(--bad-ink)' : '') + '">' + (k === 'siswa' ? r[k] : esc(rp(r[k]))) + '</td>'; }).join('') + '</tr>'; }).join('') +
              '</tbody><tfoot><tr><td class="utama-td">Total</td>' + ['siswa', 'setoran', 'subsidi_masuk', 'subsidi_keluar', 'penyesuaian', 'pencairan', 'arus', 'saldo'].map(function (k) { return '<td class="r tabnum" data-l="' + k + '">' + (k === 'siswa' ? tot[k] : esc(rp(tot[k]))) + '</td>'; }).join('') + '</tr></tfoot></table></div></section>' +
              '<p class="small muted" style="margin:0">Arus bersih = setoran terverifikasi + subsidi masuk + penyesuaian − pencairan selesai − subsidi keluar pada tahun ' + esc(th) + '. Saldo akhir dihitung dari semua tahun.</p>';
            csv = ['saldo-unit-' + th, [['kode', 'Unit'], ['siswa', 'Siswa'], ['setoran', 'Setoran'], ['subsidi_masuk', 'Subsidi Masuk'], ['subsidi_keluar', 'Subsidi Keluar'], ['penyesuaian', 'Penyesuaian'], ['pencairan', 'Pencairan'], ['arus', 'Arus Bersih'], ['saldo', 'Saldo Akhir']], d.ringkas];
          } else if (f.tab === 'realisasi') {
            var pagu = d.perPos.reduce(function (a, x) { return a + x.pagu; }, 0), real = d.perPos.reduce(function (a, x) { return a + x.realisasi; }, 0);
            var serap = function (pg, rl) { var pc = pg ? Math.round(rl / pg * 100) : 0; return '<div style="display:flex;gap:8px;align-items:center;width:100%"><div class="progres" style="flex:1"><i style="width:' + Math.min(100, pc) + '%"></i></div><span class="xs tabnum">' + pc + '%</span></div>'; };
            html = '<div class="baris-btn">' + d.statusRapbs.map(function (x) { return '<span class="chip ' + (x.aktif_id ? 'ok' : 'warn') + '">' + esc(x.unit) + ': ' + esc(x.aktif_id ? x.judul + ' berlaku' : x.status) + '</span>'; }).join('') + '</div>' +
              '<div class="grid g3"><div class="kartu stat"><div class="lbl">Pagu belanja RAPBS berlaku</div><div class="val">' + esc(rp(pagu)) + '</div></div><div class="kartu stat"><div class="lbl">Realisasi (dicairkan)</div><div class="val" style="color:var(--ok-ink)">' + esc(rp(real)) + '</div></div><div class="kartu stat"><div class="lbl">Serapan</div><div class="val">' + (pagu ? Math.round(real / pagu * 100) : 0) + '%</div></div></div>' +
              '<section class="kartu tanpa-pad"><div class="kartu-h" style="padding:20px 24px 12px;margin:0"><h3 class="t-md">Realisasi per Pos Anggaran</h3></div>' + (d.perPos.length ? '<div class="tbl-wrap"><table class="tbl kartu-hp"><thead><tr><th>Pos Anggaran</th><th class="r">Pagu</th><th class="r">Realisasi</th><th class="r">Sisa</th><th style="width:200px">Serapan</th></tr></thead><tbody>' +
              d.perPos.map(function (x) { return '<tr><td class="utama-td">' + esc(x.pos) + '</td><td data-l="Pagu" class="r tabnum">' + esc(rp(x.pagu)) + '</td><td data-l="Realisasi" class="r tabnum">' + esc(rp(x.realisasi)) + '</td><td data-l="Sisa" class="r tabnum">' + esc(rp(x.pagu - x.realisasi)) + '</td><td data-l="Serapan">' + serap(x.pagu, x.realisasi) + '</td></tr>'; }).join('') +
              '</tbody></table></div>' : U.kosong('Belum ada RAPBS yang berlaku', 'Realisasi muncul setelah RAPBS disahkan dan dana dicairkan.', 'doc')) + '</section>' +
              '<section class="kartu tanpa-pad"><div class="kartu-h" style="padding:20px 24px 12px;margin:0"><h3 class="t-md">Realisasi per Kegiatan</h3></div>' + (d.perKegiatan.length ? '<div class="tbl-wrap"><table class="tbl kartu-hp"><thead><tr><th>Kegiatan</th><th>Unit</th><th>Pos</th><th class="r">Pagu</th><th class="r">Dicairkan</th><th class="r">Proses</th><th class="r">Sisa</th><th style="width:150px">Serapan</th></tr></thead><tbody>' +
              d.perKegiatan.map(function (k) { return '<tr class="klik" data-href="#/rapbs/' + k.rapbs_id + '"><td class="utama-td">' + esc(k.kegiatan) + '</td><td data-l="Unit">' + esc(k.unit) + '</td><td data-l="Pos" class="small muted">' + esc(k.pos) + '</td><td data-l="Pagu" class="r tabnum">' + esc(rp(k.pagu)) + '</td><td data-l="Dicairkan" class="r tabnum">' + esc(rp(k.dicairkan)) + '</td><td data-l="Proses" class="r tabnum">' + esc(rp(k.proses)) + '</td><td data-l="Sisa" class="r tabnum">' + esc(rp(k.sisa)) + '</td><td data-l="Serapan">' + serap(k.pagu, k.dicairkan) + '</td></tr>'; }).join('') + '</tbody></table></div>' : '') + '</section>';
            csv = ['realisasi-kegiatan-' + th, [['unit', 'Unit'], ['kegiatan', 'Kegiatan'], ['pos', 'Pos Anggaran'], ['pagu', 'Pagu'], ['dicairkan', 'Dicairkan'], ['proses', 'Dalam Proses'], ['sisa', 'Sisa']], d.perKegiatan];
          } else if (f.tab === 'sumber') {
            var tT = d.pendapatan.reduce(function (a, x) { return a + x.target; }, 0), tR = d.pendapatan.reduce(function (a, x) { return a + x.realisasi; }, 0);
            html = '<div class="grid g3"><div class="kartu stat"><div class="lbl">Target pendapatan (RAPBS)</div><div class="val">' + esc(rp(tT)) + '</div></div><div class="kartu stat"><div class="lbl">Realisasi (setoran terverifikasi)</div><div class="val" style="color:var(--ok-ink)">' + esc(rp(tR)) + '</div></div><div class="kartu stat"><div class="lbl">Capaian</div><div class="val">' + (tT ? Math.round(tR / tT * 100) : 0) + '%</div></div></div>' +
              '<section class="kartu tanpa-pad"><div class="kartu-h" style="padding:20px 24px 12px;margin:0"><h3 class="t-md">Target vs Realisasi per Sumber Dana</h3></div>' + (d.pendapatan.length ? '<div class="tbl-wrap"><table class="tbl kartu-hp"><thead><tr><th>Unit</th><th>Sumber Dana</th><th class="r">Target</th><th class="r">Realisasi</th><th class="r">Selisih</th><th style="width:180px">Capaian</th></tr></thead><tbody>' +
              d.pendapatan.map(function (x) { var pc = x.target ? Math.round(x.realisasi / x.target * 100) : 0; return '<tr><td data-l="Unit"><b>' + esc(x.unit) + '</b></td><td class="utama-td">' + esc(x.sumber) + '</td><td data-l="Target" class="r tabnum">' + esc(rp(x.target)) + '</td><td data-l="Realisasi" class="r tabnum">' + esc(rp(x.realisasi)) + '</td><td data-l="Selisih" class="r tabnum" style="color:' + (x.realisasi - x.target < 0 ? 'var(--bad-ink)' : 'var(--ok-ink)') + '">' + esc(rp(x.realisasi - x.target)) + '</td><td data-l="Capaian">' + (x.target ? '<div style="display:flex;gap:8px;align-items:center;width:100%"><div class="progres" style="flex:1"><i style="width:' + Math.min(100, pc) + '%"></i></div><span class="xs tabnum">' + pc + '%</span></div>' : '<span class="xs muted">tanpa target</span>') + '</td></tr>'; }).join('') +
              '</tbody></table></div>' : U.kosong('Belum ada data pendapatan', 'Target berasal dari RAPBS yang berlaku; realisasi dari setoran terverifikasi.', 'wallet')) + '</section>';
            csv = ['pendapatan-' + th, [['unit', 'Unit'], ['sumber', 'Sumber Dana'], ['target', 'Target'], ['realisasi', 'Realisasi']], d.pendapatan];
          } else if (f.tab === 'subsidi') {
            html = '<section class="kartu"><div class="kartu-h"><h3 class="t-md">Diagram Subsidi Silang ' + esc(th) + '</h3></div>' + U.diagramSubsidi(Sesi.boot.unit.map(function (u) { return u.kode; }), d.alur) + '</section>' +
              '<section class="kartu tanpa-pad">' + (d.alur.length ? '<div class="tbl-wrap"><table class="tbl kartu-hp"><thead><tr><th>Dari</th><th>Ke</th><th class="r">Jumlah</th><th class="r">Transaksi</th></tr></thead><tbody>' +
              d.alur.map(function (a) { return '<tr><td data-l="Dari"><b>' + esc(a.dari) + '</b></td><td data-l="Ke"><b>' + esc(a.ke) + '</b></td><td data-l="Jumlah" class="r tabnum">' + esc(rp(a.jumlah)) + '</td><td data-l="Transaksi" class="r">' + a.n + '</td></tr>'; }).join('') + '</tbody></table></div>' : U.kosong('Belum ada subsidi silang', '', 'swap')) + '</section>';
            csv = ['subsidi-silang-' + th, [['dari', 'Dari'], ['ke', 'Ke'], ['jumlah', 'Jumlah'], ['n', 'Transaksi']], d.alur];
          } else {
            var sumber = Sesi.boot.sumber, units = Object.keys(d.sumber), baris = units.map(function (u) { var o = { unit: u, total: 0 }; sumber.forEach(function (s) { o[s] = d.sumber[u][s] || 0; o.total += o[s]; }); return o; });
            html = '<section class="kartu tanpa-pad"><div class="kartu-h" style="padding:20px 24px 12px;margin:0"><h3 class="t-md">Setoran Terverifikasi per Sumber Dana</h3></div>' + (baris.length ? '<div class="tbl-wrap"><table class="tbl kartu-hp"><thead><tr><th>Unit</th>' + sumber.map(function (s) { return '<th class="r">' + esc(s) + '</th>'; }).join('') + '<th class="r">Total</th></tr></thead><tbody>' +
              baris.map(function (b) { return '<tr><td class="utama-td"><b>' + esc(b.unit) + '</b></td>' + sumber.map(function (s) { return '<td data-l="' + esc(s) + '" class="r tabnum">' + esc(rp(b[s])) + '</td>'; }).join('') + '<td data-l="Total" class="r tabnum" style="font-weight:600">' + esc(rp(b.total)) + '</td></tr>'; }).join('') + '</tbody></table></div>' : U.kosong('Belum ada setoran terverifikasi', '', 'wallet')) + '</section>';
            csv = ['sumber-dana-' + th, [['unit', 'Unit']].concat(sumber.map(function (s) { return [s, s]; })).concat([['total', 'Total']]), baris];
          }
          el.innerHTML = html;
        };
        gambar();
        ctx.on('click', '[data-tab]', function (e, b) { f.tab = b.dataset.tab; ctx.el.querySelectorAll('[data-tab]').forEach(function (x) { x.classList.toggle('on', x === b); }); gambar(); });
        ctx.on('change', '#f-unit', function (e, el) { f.unit = el.value; Router.tampilkan({ redup: true }); });
        ctx.on('click', '#csv', function () { if (csv) U.unduhCSV(csv[0], csv[1], csv[2]); });
        ctx.on('click', 'tr[data-href]', function (e, tr) { location.hash = tr.dataset.href; });
        ctx.on('click', '#cetak', function () { W.print(); });
      });
    }
  };
})(window);
