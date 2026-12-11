/* ADAYA — halaman RAPBS (Rencana Anggaran Pendapatan dan Belanja Sekolah):
   1 RAPBS per unit per tahun · Pendapatan per sumber dana · Belanja per kegiatan/pos anggaran ·
   pengesahan Ketua · RAPBS-Perubahan · pencairan per kegiatan */
(function (W) {
  'use strict';
  var U = W.U, H = W.Halaman = W.Halaman || {};
  var esc = U.esc, ik = U.ikon, rp = U.rp;
  var peran = function () { return App.peran(); };
  var kepala = function (a, b, c) { return W.kepalaHal(a, b, c); };
  var tTutup = function () { return App.tahunTerbuka() ? '' : '<div class="catatan netral">' + ik('lock', 'sm') + '<span>Tahun anggaran ini sudah ditutup. Data hanya bisa dilihat.</span></div>'; };
  var TERBUKA = ['Draft', 'Diajukan', 'Ditolak'];

  W.eksporPdfRapbs = function (id, btn) { U.sibuk(btn, API.panggil('rapbs.pdf', { id: id })).then(function (h) { U.lihatBase64(h.nama, h); }, U.galat); };

  H.rapbs = {
    judul: function (ctx) { return ctx.param ? (ctx.param === 'baru' ? 'Susun RAPBS' : 'Detail RAPBS') : 'RAPBS'; },
    kerangka: 'tabel',
    muat: function (q, param) { return param ? (param === 'baru' ? [] : [['rapbs.detail', { id: param }]]) : [['rapbs.list', { tahun_id: App.tahunId }]]; },
    render: function (ctx) {
      if (!ctx.param) return daftar(ctx);
      if (ctx.param === 'baru') { if (peran() !== 'bendahara_unit') { location.replace('#/rapbs'); return Promise.resolve(); } return Promise.resolve(editor(ctx, null)); }
      return Q('rapbs.detail', { id: ctx.param }).then(function (d) {
        if (ctx.basi()) return;
        var boleh = peran() === 'bendahara_unit' && TERBUKA.indexOf(d.rapbs.status) > -1 && !d.tahunTutup;
        return boleh ? editor(ctx, d) : lihat(ctx, d);
      });
    }
  };

  /* ---------- daftar */
  function daftar(ctx) {
    return Q('rapbs.list', { tahun_id: App.tahunId }).then(function (rows) {
      if (ctx.basi()) return;
      var p = peran(), th = (App.tahun() || {}).tahun || '';
      var milik = rows.filter(function (r) { return r.status !== 'Diganti'; });
      var belum = p === 'bendahara_unit' ? [] : Sesi.boot.unit.filter(function (u) { return !rows.some(function (r) { return r.unit_id === u.id; }); });
      var bolehSusun = p === 'bendahara_unit' && App.tahunTerbuka() && !rows.length;
      var ringkas = function (k) { return milik.filter(function (r) { return r.status === 'Disetujui'; }).reduce(function (a, r) { return a + r[k]; }, 0); };
      ctx.el.innerHTML = kepala('RAPBS Tahun ' + th, 'Rencana Anggaran Pendapatan dan Belanja Sekolah: satu dokumen per unit per tahun, rinci per kegiatan dan pos anggaran.', bolehSusun ? '<a class="btn utama" href="#/rapbs/baru">' + ik('plus', 'sm') + ' Susun RAPBS ' + esc(th) + '</a>' : '') + tTutup() +
        (p !== 'bendahara_unit' ? '<div class="grid g3"><div class="kartu stat"><div class="lbl">Pendapatan disahkan</div><div class="val">' + esc(rp(ringkas('total_pendapatan'))) + '</div></div><div class="kartu stat"><div class="lbl">Belanja disahkan</div><div class="val">' + esc(rp(ringkas('total_belanja'))) + '</div></div><div class="kartu stat"><div class="lbl">Sudah dicairkan</div><div class="val" style="color:var(--ok-ink)">' + esc(rp(ringkas('dicairkan'))) + '</div></div></div>' : '') +
        (belum.length ? '<div class="catatan warn">' + ik('alert', 'sm') + '<span>Belum menyusun RAPBS ' + esc(th) + ': <b>' + belum.map(function (u) { return esc(u.kode); }).join(', ') + '</b></span></div>' : '') +
        '<section class="kartu tanpa-pad">' + (rows.length ? '<div class="tbl-wrap"><table class="tbl kartu-hp"><thead><tr><th>Unit</th><th>Dokumen</th><th class="r">Pendapatan</th><th class="r">Belanja</th><th class="r">Selisih</th><th>Realisasi</th><th>Status</th><th></th></tr></thead><tbody>' +
          rows.map(function (r) {
            var pct = r.total_belanja ? Math.round(r.dicairkan / r.total_belanja * 100) : 0;
            var lbl = p === 'ketua' && r.status === 'Diajukan' ? ['utama', 'Tinjau'] : p === 'bendahara_unit' && TERBUKA.indexOf(r.status) > -1 ? ['', r.status === 'Ditolak' ? 'Perbaiki' : 'Lanjutkan'] : ['garis', 'Lihat'];
            return '<tr class="klik" data-href="#/rapbs/' + r.id + '"' + (r.status === 'Diganti' ? ' style="opacity:.6"' : '') + '><td data-l="Unit"><b>' + esc(r.unit) + '</b></td><td class="utama-td">' + esc(r.judul) + '<div class="xs muted">' + r.jumlah_baris + ' kegiatan</div></td>' +
              '<td data-l="Pendapatan" class="r tabnum">' + esc(rp(r.total_pendapatan)) + '</td><td data-l="Belanja" class="r tabnum" style="font-weight:600">' + esc(rp(r.total_belanja)) + '</td>' +
              '<td data-l="Selisih" class="r tabnum" style="color:' + (r.selisih < 0 ? 'var(--bad-ink)' : 'var(--ok-ink)') + '">' + esc(rp(r.selisih)) + '</td>' +
              '<td data-l="Realisasi">' + (r.status === 'Disetujui' ? '<div style="display:flex;gap:8px;align-items:center"><div class="progres" style="flex:1"><i style="width:' + Math.min(100, pct) + '%"></i></div><span class="xs tabnum">' + pct + '%</span></div>' : '<span class="muted-3">–</span>') + '</td>' +
              '<td data-l="Status">' + U.chip(r.status) + '</td><td class="aksi"><a class="btn ' + lbl[0] + ' xs" href="#/rapbs/' + r.id + '">' + lbl[1] + '</a></td></tr>';
          }).join('') + '</tbody></table></div>'
          : U.kosong('Belum ada RAPBS ' + th, p === 'bendahara_unit' ? 'Susun RAPBS unit Anda: target pendapatan per sumber dana dan rencana belanja per kegiatan.' : 'RAPBS dari setiap unit akan tampil di sini.', 'doc', bolehSusun ? '<a class="btn utama sm" href="#/rapbs/baru">' + ik('plus', 'sm') + ' Susun RAPBS</a>' : '')) + '</section>';
      ctx.on('click', 'tr[data-href]', function (e, tr) { if (!e.target.closest('a,button')) location.hash = tr.dataset.href; });
    });
  }

  function infoStatus(r, d) {
    if (r.status === 'Ditolak') return '<div class="catatan bad">' + ik('alert', 'sm') + '<span><b>Ditolak Ketua Yayasan</b>' + (r.diputus_pada ? ' · ' + esc(U.tglJam(r.diputus_pada)) : '') + '<br>' + esc(r.catatan || '') + '</span></div>';
    if (r.status === 'Disetujui') return '<div class="catatan ok">' + ik('lock', 'sm') + '<span><b>' + esc(r.judul) + ' ini sedang berlaku dan terkunci.</b> Disahkan oleh ' + esc(r.diputus_oleh || '-') + ' · ' + esc(U.tglJam(r.diputus_pada)) + '. Perubahan anggaran lewat RAPBS-Perubahan.</span></div>';
    if (r.status === 'Diajukan') return '<div class="catatan info">' + ik('clock', 'sm') + '<span>Menunggu pengesahan Ketua Yayasan sejak ' + esc(U.tglJam(r.diajukan_pada)) + '.' + (peran() === 'bendahara_unit' ? ' Masih bisa diperbaiki selama belum disahkan.' : '') + '</span></div>';
    if (r.status === 'Diganti') return '<div class="catatan netral">' + ik('history', 'sm') + '<span>Versi ini sudah <b>diganti</b> oleh RAPBS-Perubahan. ' + (d && d.aktif_id ? '<a href="#/rapbs/' + d.aktif_id + '">Buka versi yang berlaku</a>' : '') + '</span></div>';
    return '';
  }

  /* ---------- editor (Bendahara Unit: Draft / Diajukan / Ditolak) */
  function editor(ctx, d) {
    var r = d ? d.rapbs : { status: 'Draft', judul: 'RAPBS', versi: 1, keterangan: '' };
    var pos = Sesi.boot.pos.filter(function (x) { return x.aktif; }), sumber = Sesi.boot.sumber, revisi = !!(d && r.induk_id);
    var terpakai = {}; if (d) d.belanja.forEach(function (b) { terpakai[b.kunci] = b.terpakai; });
    var kunciDraft = 'draft_' + ctx.param, lokal = ctx.hst[kunciDraft];
    var st = lokal || {
      keterangan: r.keterangan || '',
      pendapatan: d ? d.pendapatan.map(function (x) { return { sumber: x.sumber, uraian: x.uraian, jumlah: x.jumlah }; }) : [{ sumber: '', uraian: '', jumlah: 0 }],
      belanja: d ? d.belanja.map(function (b) { return { kunci: b.kunci, kegiatan: b.kegiatan, pos_id: b.pos_id, uraian: b.uraian, volume: b.volume, satuan: b.satuan, harga: b.harga }; }) : [{ kunci: '', kegiatan: '', pos_id: '', uraian: '', volume: 1, satuan: '', harga: 0 }]
    };
    if (!st.pendapatan.length) st.pendapatan.push({ sumber: '', uraian: '', jumlah: 0 });
    var simpanLokal = function () { ctx.hst[kunciDraft] = st; };
    var unit = App.unit(d ? r.unit_id : Sesi.me.unit_id) || {}, th = d ? d.tahun : ((App.tahun() || {}).tahun || '');
    ctx.el.innerHTML = '<div><a class="kembali" href="#/rapbs">' + ik('back', 'sm') + ' Kembali ke RAPBS</a><div class="kepala-hal"><div><h2 class="hl-md">' + esc(r.judul) + ' ' + esc(unit.kode || '') + ' ' + esc(th) + '</h2><p>Isi target pendapatan per sumber dana dan rencana belanja per kegiatan. Simpan sebagai draft, lalu ajukan ke Ketua Yayasan.</p></div>' + U.chip(r.status) + '</div></div>' +
      (d ? infoStatus(r, d) : '') +
      (revisi ? '<div class="catatan warn">' + ik('info', 'sm') + '<span>Ini <b>' + esc(r.judul) + '</b>. Kegiatan yang sudah dipakai pencairan tidak bisa dihapus dan anggarannya tidak boleh di bawah jumlah yang sudah dipakai. Selama perubahan belum disahkan, pencairan tetap memakai RAPBS yang berlaku.</span></div>' : '') +
      '<div class="grid g3" id="ringkas"></div>' +
      '<form id="f-rapbs" data-editor style="display:grid;gap:24px" novalidate>' +
      '<section class="kartu tanpa-pad"><div class="kartu-h" style="padding:20px 24px 12px;margin:0"><div><h3 class="t-md">A. Pendapatan</h3><span class="xs muted">Target penerimaan per sumber dana</span></div><button class="btn garis sm" type="button" id="tambah-pd">' + ik('plus', 'sm') + ' Tambah sumber</button></div>' +
      '<div class="tbl-wrap"><table class="tbl" style="min-width:640px"><thead><tr><th style="width:36px">No</th><th style="width:200px">Sumber Dana</th><th>Uraian</th><th style="width:190px">Jumlah</th><th style="width:44px"></th></tr></thead><tbody id="pd"></tbody></table></div></section>' +
      '<section class="kartu tanpa-pad"><div class="kartu-h" style="padding:20px 24px 12px;margin:0"><div><h3 class="t-md">B. Belanja per Kegiatan</h3><span class="xs muted">Satu baris = satu kegiatan dengan pos anggarannya. Pencairan diajukan per baris.</span></div><button class="btn garis sm" type="button" id="tambah-bl">' + ik('plus', 'sm') + ' Tambah kegiatan</button></div>' +
      '<div class="tbl-wrap"><table class="tbl" style="min-width:1080px"><thead><tr><th style="width:36px">No</th><th style="min-width:240px">Kegiatan</th><th style="width:190px">Pos Anggaran</th><th style="width:170px">Rincian</th><th style="width:80px">Volume</th><th style="width:90px">Satuan</th><th style="width:140px">Harga Satuan</th><th class="r" style="width:140px">Jumlah</th><th style="width:44px"></th></tr></thead><tbody id="bl"></tbody></table></div></section>' +
      '<section class="kartu"><div class="field"><label>' + (revisi ? 'Alasan perubahan' : 'Keterangan (opsional)') + '</label><textarea name="keterangan" maxlength="1000" placeholder="' + (revisi ? 'Contoh: tambahan kegiatan lomba kreativitas dan penyesuaian harga ATK' : 'Catatan untuk Ketua Yayasan') + '">' + esc(st.keterangan) + '</textarea></div></section>' +
      '<div class="kartu pad-sm" style="position:sticky;bottom:12px;z-index:5;box-shadow:var(--sh-pop)"><div class="baris-btn" style="justify-content:space-between">' +
      '<div class="baris-btn">' + (d && r.status === 'Draft' ? '<button class="btn garis-bahaya" type="button" id="hapus">' + ik('trash', 'sm') + ' Hapus</button>' : '') + (d ? '<button class="btn" type="button" id="pdf">' + ik('pdf', 'sm') + ' Ekspor PDF</button>' : '') + '</div>' +
      '<div class="baris-btn"><button class="btn garis" type="submit" data-mode="simpan">' + (r.status === 'Diajukan' ? 'Simpan Perubahan' : 'Simpan Draft') + '</button>' + (r.status === 'Diajukan' ? '' : '<button class="btn utama" type="submit" data-mode="ajukan">' + ik('send', 'sm') + ' Ajukan ke Ketua Yayasan</button>') + '</div></div></div></form>';

    var jml = function (b) { return Math.round((Number(String(b.volume).replace(',', '.')) || 0) * (Number(b.harga) || 0)); };
    var tot = function () { return { p: st.pendapatan.reduce(function (a, x) { return a + (Number(x.jumlah) || 0); }, 0), b: st.belanja.reduce(function (a, b) { return a + jml(b); }, 0) }; };
    var gambarRingkas = function () {
      var t = tot(), s = t.p - t.b;
      ctx.el.querySelector('#ringkas').innerHTML = '<div class="kartu stat"><div class="lbl">Total Pendapatan</div><div class="val">' + esc(rp(t.p)) + '</div></div><div class="kartu stat"><div class="lbl">Total Belanja</div><div class="val">' + esc(rp(t.b)) + '</div><div class="ket">' + st.belanja.length + ' kegiatan</div></div>' +
        '<div class="kartu stat"><div class="lbl">' + (s >= 0 ? 'Surplus' : 'Defisit') + '</div><div class="val" style="color:' + (s < 0 ? 'var(--bad-ink)' : 'var(--ok-ink)') + '">' + esc(rp(s)) + '</div><div class="ket">' + (s < 0 ? 'Belanja melebihi target pendapatan' : 'Pendapatan − belanja') + '</div></div>';
    };
    var btnHapus = function (jenis, n) { return '<button class="btn-ikon" type="button" data-hapus="' + jenis + ':' + n + '" aria-label="Hapus baris" style="width:32px;height:32px">' + ik('trash', 'sm') + '</button>'; };
    var gambarPd = function () {
      ctx.el.querySelector('#pd').innerHTML = st.pendapatan.map(function (x, n) {
        return '<tr data-i="' + n + '"><td class="c muted">' + (n + 1) + '</td><td><select class="inp" data-p="sumber">' + U.opsi(sumber, x.sumber, 'Pilih sumber…') + '</select></td><td><input class="inp" data-p="uraian" value="' + esc(x.uraian) + '" placeholder="Contoh: BOS reguler tahap 1–3"></td>' +
          '<td><div class="rp-wrap"><span>Rp</span><input data-p="jumlah" inputmode="numeric" class="tabnum" value="' + esc(U.ribuan(x.jumlah)) + '" placeholder="0"></div></td><td>' + btnHapus('pd', n) + '</td></tr>';
      }).join('');
    };
    var gambarBl = function () {
      ctx.el.querySelector('#bl').innerHTML = st.belanja.map(function (b, n) {
        var tp = terpakai[b.kunci] || 0;
        return '<tr data-i="' + n + '"><td class="c muted">' + (n + 1) + '</td><td><input class="inp" data-b="kegiatan" value="' + esc(b.kegiatan) + '" placeholder="Nama kegiatan">' + (tp ? '<div class="xs" style="color:var(--warn-ink);margin-top:4px">Sudah dipakai ' + esc(rp(tp)) + '</div>' : '') + '</td>' +
          '<td><select class="inp" data-b="pos_id">' + U.opsi(pos.map(function (x) { return { v: x.id, l: x.nama }; }), b.pos_id, 'Pilih pos…') + '</select></td><td><input class="inp" data-b="uraian" value="' + esc(b.uraian) + '" placeholder="Rincian"></td>' +
          '<td><input class="inp" data-b="volume" inputmode="decimal" value="' + esc(String(b.volume).replace('.', ',')) + '"></td><td><input class="inp" data-b="satuan" value="' + esc(b.satuan) + '" placeholder="paket"></td>' +
          '<td><input class="inp tabnum" data-b="harga" inputmode="numeric" value="' + esc(U.ribuan(b.harga)) + '" placeholder="0"></td><td class="r tabnum" data-jml style="font-weight:500">' + esc(rp(jml(b))) + '</td><td>' + (tp ? '<span title="Sudah dipakai pencairan" class="muted-3">' + ik('lock', 'sm') + '</span>' : btnHapus('bl', n)) + '</td></tr>';
      }).join('');
    };
    gambarPd(); gambarBl(); gambarRingkas();
    ctx.on('input', '#pd [data-p]', function (e, el) {
      var i = Number(el.closest('tr').dataset.i), k = el.dataset.p;
      if (k === 'jumlah') { var n = U.angka(el.value); el.value = U.ribuan(n); st.pendapatan[i].jumlah = n; } else st.pendapatan[i][k] = el.value;
      gambarRingkas(); simpanLokal();
    });
    ctx.on('change', '#pd select', function (e, el) { st.pendapatan[Number(el.closest('tr').dataset.i)].sumber = el.value; simpanLokal(); });
    ctx.on('input', '#bl [data-b]', function (e, el) {
      var tr = el.closest('tr'), i = Number(tr.dataset.i), k = el.dataset.b;
      if (k === 'harga') { var n = U.angka(el.value); el.value = U.ribuan(n); st.belanja[i].harga = n; }
      else if (k === 'volume') st.belanja[i].volume = el.value.replace(/[^\d,\.]/g, '');
      else st.belanja[i][k] = el.value;
      tr.querySelector('[data-jml]').textContent = rp(jml(st.belanja[i])); gambarRingkas(); simpanLokal();
    });
    ctx.on('change', '#bl select', function (e, el) { st.belanja[Number(el.closest('tr').dataset.i)].pos_id = el.value; simpanLokal(); });
    ctx.on('input', '[name=keterangan]', function (e, el) { st.keterangan = el.value; simpanLokal(); });
    ctx.on('click', '#tambah-pd', function () { st.pendapatan.push({ sumber: '', uraian: '', jumlah: 0 }); gambarPd(); simpanLokal(); var s = ctx.el.querySelector('#pd tr:last-child select'); if (s) s.focus(); });
    ctx.on('click', '#tambah-bl', function () { st.belanja.push({ kunci: '', kegiatan: '', pos_id: '', uraian: '', volume: 1, satuan: '', harga: 0 }); gambarBl(); gambarRingkas(); simpanLokal(); var s = ctx.el.querySelector('#bl tr:last-child input'); if (s) s.focus(); });
    ctx.on('click', '[data-hapus]', function (e, b) {
      var p = b.dataset.hapus.split(':'), daftarB = p[0] === 'pd' ? st.pendapatan : st.belanja;
      if (p[0] === 'bl' && daftarB.length === 1) return U.toast('Minimal satu kegiatan.', 'info');
      daftarB.splice(Number(p[1]), 1); if (p[0] === 'pd') gambarPd(); else gambarBl(); gambarRingkas(); simpanLokal();
    });
    ctx.on('click', '#pdf', function (e, b) { W.eksporPdfRapbs(r.id, b); });
    ctx.on('click', '#hapus', function (e, b) {
      U.konfirmasi({ judul: 'Hapus draft ' + r.judul + '?', pesan: 'Draft akan dihapus permanen.', labelOk: 'Hapus', bahaya: true }).then(function (ok) {
        if (ok) App.tulis('rapbs.hapus', { id: r.id }, { btn: b, sesudah: [['rapbs.list', { tahun_id: App.tahunId }]], pesan: 'Draft dihapus.', ke: revisi ? '#/rapbs/' + r.induk_id : '#/rapbs' }).then(function () { delete ctx.hst[kunciDraft]; }, U.galat);
      });
    });
    var mode = 'simpan';
    ctx.on('click', '[data-mode]', function (e, b) { mode = b.dataset.mode; });
    ctx.on('submit', '#f-rapbs', function (e, form) {
      e.preventDefault();
      var btn = form.querySelector('[data-mode="' + mode + '"]'), t = tot();
      var payload = { id: d ? r.id : '', tahun_id: App.tahunId, keterangan: st.keterangan, ajukan: mode === 'ajukan',
        pendapatan: st.pendapatan.filter(function (x) { return x.sumber || x.jumlah || x.uraian; }),
        belanja: st.belanja.map(function (b) { return { kunci: b.kunci, kegiatan: b.kegiatan, pos_id: b.pos_id, uraian: b.uraian, volume: String(b.volume).replace(',', '.'), satuan: b.satuan, harga: b.harga }; }) };
      var kirim = function () {
        App.tulis('rapbs.simpan', payload, { btn: btn, sesudah: [['rapbs.list', { tahun_id: App.tahunId }]], tanpaMuatUlang: true, pesan: mode === 'ajukan' ? r.judul + ' diajukan. Ketua Yayasan akan menerima email.' : r.judul + ' tersimpan.' })
          .then(function (h) {
            delete ctx.hst[kunciDraft];
            Data.isi([['rapbs.detail', { id: h.id }]], [{ ok: true, data: h.detail }]);
            if (!d) location.hash = '#/rapbs/' + h.id; else Router.muatUlang();
          }, function (er) { U.galatForm(form, er); });
      };
      if (mode === 'ajukan') U.konfirmasi({ judul: 'Ajukan ' + r.judul + ' ke Ketua Yayasan?', pesan: 'Pendapatan <b>' + esc(rp(t.p)) + '</b>, belanja <b>' + esc(rp(t.b)) + '</b> (' + st.belanja.length + ' kegiatan).' + (t.p < t.b ? '<br><span style="color:var(--bad-ink)">Perhatian: belanja melebihi target pendapatan.</span>' : '') + ' Anda masih bisa memperbaikinya sampai disahkan.', labelOk: 'Ajukan' }).then(function (ok) { if (ok) kirim(); });
      else kirim();
    });
  }

  /* ---------- tampilan baca (pimpinan, atau RAPBS terkunci) */
  function lihat(ctx, d) {
    var r = d.rapbs, p = peran(), u = App.unit(r.unit_id) || {};
    var aktif = r.status === 'Disetujui', pct = r.total_belanja ? Math.round(r.dicairkan / r.total_belanja * 100) : 0;
    var bisaCair = p === 'bendahara_unit' && aktif && !d.tahunTutup;
    var aksiKetua = p === 'ketua' && r.status === 'Diajukan' && !d.tahunTutup;
    /* pendapatan per sumber: target vs realisasi setoran terverifikasi */
    var perSumber = {}, urutS = [];
    d.pendapatan.forEach(function (x) { if (!perSumber[x.sumber]) { perSumber[x.sumber] = { target: 0, uraian: [] }; urutS.push(x.sumber); } perSumber[x.sumber].target += x.jumlah; if (x.uraian) perSumber[x.sumber].uraian.push(x.uraian); });
    Object.keys(d.realisasiPendapatan).forEach(function (s) { if (!perSumber[s]) { perSumber[s] = { target: 0, uraian: [] }; urutS.push(s); } });
    var tReal = 0;
    var barisPd = urutS.map(function (s) {
      var x = perSumber[s], real = d.realisasiPendapatan[s] || 0, pc = x.target ? Math.round(real / x.target * 100) : 0; tReal += real;
      return '<tr><td class="utama-td"><b style="font-weight:500">' + esc(s) + '</b>' + (x.uraian.length ? '<div class="xs muted">' + esc(x.uraian.join('; ')) + '</div>' : '') + '</td><td data-l="Target" class="r tabnum">' + esc(rp(x.target)) + '</td><td data-l="Realisasi" class="r tabnum">' + esc(rp(real)) + '</td>' +
        '<td data-l="Capaian"><div style="display:flex;gap:8px;align-items:center;width:100%"><div class="progres" style="flex:1"><i style="width:' + Math.min(100, pc) + '%"></i></div><span class="xs tabnum">' + (x.target ? pc + '%' : '–') + '</span></div></td></tr>';
    }).join('');
    /* belanja dikelompokkan per pos anggaran */
    var grup = {}, urutP = [];
    d.belanja.forEach(function (b) { if (!grup[b.pos]) { grup[b.pos] = []; urutP.push(b.pos); } grup[b.pos].push(b); });
    var no = 0;
    var barisBl = urutP.map(function (pos) {
      var g = grup[pos], sub = g.reduce(function (a, b) { return a + b.jumlah; }, 0), subC = g.reduce(function (a, b) { return a + b.dicairkan; }, 0);
      return '<tr class="grp-row"><td colspan="2" class="utama-td" style="background:var(--slate-bg);font-weight:600">' + esc(pos) + '</td><td data-l="Pagu pos" class="r tabnum" style="background:var(--slate-bg);font-weight:600">' + esc(rp(sub)) + '</td><td data-l="Dicairkan" class="r tabnum" style="background:var(--slate-bg)">' + esc(rp(subC)) + '</td><td colspan="' + (bisaCair ? 3 : 2) + '" style="background:var(--slate-bg)"></td></tr>' +
        g.map(function (b) {
          no++;
          return '<tr><td data-l="No" class="muted">' + no + '</td><td class="utama-td"><b style="font-weight:500">' + esc(b.kegiatan) + '</b><div class="xs muted">' + esc((b.uraian ? b.uraian + ' · ' : '') + String(b.volume).replace('.', ',') + ' ' + (b.satuan || '') + ' × ' + rp(b.harga)) + '</div></td>' +
            '<td data-l="Pagu" class="r tabnum" style="font-weight:600">' + esc(rp(b.jumlah)) + '</td><td data-l="Dicairkan" class="r tabnum" style="color:var(--ok-ink)">' + esc(rp(b.dicairkan)) + '</td>' +
            '<td data-l="Dalam proses" class="r tabnum">' + esc(rp(b.terpakai - b.dicairkan)) + '</td><td data-l="Sisa" class="r tabnum">' + (aktif ? esc(rp(b.sisa)) : '<span class="muted-3">–</span>') + '</td>' +
            (bisaCair ? '<td class="aksi">' + (b.sisa > 0 ? '<a class="btn utama xs" href="#/pencairan?baris=' + esc(b.kunci) + '">Ajukan</a>' : '<span class="xs muted">habis</span>') + '</td>' : '') + '</tr>';
        }).join('');
    }).join('');
    var aksiBU = '';
    if (p === 'bendahara_unit' && aktif && !d.tahunTutup) aksiBU = d.revisi_terbuka_id ? '<a class="btn garis" href="#/rapbs/' + d.revisi_terbuka_id + '">' + ik('edit', 'sm') + ' Lanjutkan RAPBS-Perubahan</a>' : '<button class="btn garis" type="button" id="perubahan">' + ik('edit', 'sm') + ' Buat RAPBS-Perubahan</button>';
    ctx.el.innerHTML = '<div><a class="kembali" href="#/rapbs">' + ik('back', 'sm') + ' Kembali ke RAPBS</a><div class="kepala-hal"><div><h2 class="hl-md">' + esc(r.judul) + ' ' + esc(u.kode || '') + ' ' + esc(d.tahun) + '</h2><p>Rencana Anggaran Pendapatan dan Belanja Sekolah · versi ' + r.versi + '</p></div><div class="baris-btn">' + aksiBU + U.chip(r.status) + '</div></div></div>' +
      infoStatus(r, d) + (r.keterangan ? '<div class="catatan netral">' + ik('info', 'sm') + '<span><b>' + (r.induk_id ? 'Alasan perubahan' : 'Keterangan') + ':</b> ' + esc(r.keterangan) + '</span></div>' : '') +
      '<div class="grid g4"><div class="kartu stat"><div class="lbl">Target Pendapatan</div><div class="val">' + esc(rp(r.total_pendapatan)) + '</div><div class="ket">realisasi ' + esc(rp(tReal)) + '</div></div>' +
      '<div class="kartu stat"><div class="lbl">Total Belanja</div><div class="val">' + esc(rp(r.total_belanja)) + '</div><div class="ket">' + d.belanja.length + ' kegiatan · ' + (r.selisih >= 0 ? 'surplus ' : 'defisit ') + esc(rp(Math.abs(r.selisih))) + '</div></div>' +
      '<div class="kartu stat"><div class="lbl">Sudah Dicairkan</div><div class="val" style="color:var(--ok-ink)">' + esc(rp(r.dicairkan)) + '</div><div class="progres"><i style="width:' + Math.min(100, pct) + '%"></i></div></div>' +
      '<div class="kartu stat"><div class="lbl">Sisa Pagu</div><div class="val">' + esc(rp(r.sisa)) + '</div><div class="ket">' + (aktif ? 'bisa diajukan pencairan' : 'hanya untuk versi berlaku') + '</div></div></div>' +
      '<section class="kartu tanpa-pad"><div class="kartu-h" style="padding:20px 24px 12px;margin:0"><div><h3 class="t-md">A. Pendapatan</h3><span class="xs muted">Realisasi = setoran terverifikasi tahun ini</span></div></div>' + (urutS.length ? '<div class="tbl-wrap"><table class="tbl kartu-hp"><thead><tr><th>Sumber Dana</th><th class="r">Target</th><th class="r">Realisasi</th><th style="width:200px">Capaian</th></tr></thead><tbody>' + barisPd + '</tbody><tfoot><tr><td class="utama-td">Jumlah</td><td class="r" data-l="Target">' + esc(rp(r.total_pendapatan)) + '</td><td class="r" data-l="Realisasi">' + esc(rp(tReal)) + '</td><td></td></tr></tfoot></table></div>' : '<p class="small muted" style="padding:0 24px 20px;margin:0">Belum ada target pendapatan.</p>') + '</section>' +
      '<section class="kartu tanpa-pad"><div class="kartu-h" style="padding:20px 24px 12px;margin:0"><div><h3 class="t-md">B. Belanja per Pos Anggaran &amp; Kegiatan</h3><span class="xs muted">Pagu, pencairan, dan sisa per kegiatan</span></div></div><div class="tbl-wrap"><table class="tbl kartu-hp"><thead><tr><th>No</th><th>Kegiatan</th><th class="r">Pagu</th><th class="r">Dicairkan</th><th class="r">Proses</th><th class="r">Sisa</th>' + (bisaCair ? '<th></th>' : '') + '</tr></thead><tbody>' + barisBl +
      '</tbody><tfoot><tr><td colspan="2" class="utama-td">Jumlah Belanja</td><td class="r" data-l="Pagu">' + esc(rp(r.total_belanja)) + '</td><td class="r" data-l="Dicairkan">' + esc(rp(r.dicairkan)) + '</td><td class="r" data-l="Proses">' + esc(rp(r.terpakai - r.dicairkan)) + '</td><td class="r" data-l="Sisa">' + esc(rp(r.sisa)) + '</td>' + (bisaCair ? '<td></td>' : '') + '</tr></tfoot></table></div></section>' +
      '<div class="grid g3"><section class="kartu"><div class="kartu-h"><h3 class="t-md">Dokumen</h3></div><div class="daftar">' +
      '<div class="tugas"><div><b>PDF untuk ditandatangani</b><span class="small muted">Dibuat otomatis</span></div><button class="btn sm" type="button" id="pdf">' + ik('pdf', 'sm') + ' PDF</button></div>' +
      '<div class="tugas"><div><b>RAPBS bertanda tangan</b><span class="small muted">' + (r.berkas_id ? 'Sudah diunggah' : 'Belum diunggah') + '</span></div><div class="baris-btn">' + (r.berkas_id ? '<button class="btn garis sm" type="button" data-berkas="' + r.berkas_id + '">' + ik('eye', 'sm') + '</button>' : '') +
      (p === 'bendahara_unit' && ['Ditolak', 'Diganti'].indexOf(r.status) < 0 && !d.tahunTutup ? '<button class="btn sm" type="button" id="unggah">' + ik('upload', 'sm') + (r.berkas_id ? ' Ganti' : ' Unggah') + '</button>' : '') + '</div></div></div></section>' +
      '<section class="kartu"><div class="kartu-h"><h3 class="t-md">Riwayat Versi</h3></div><div class="daftar">' + d.versi.map(function (v) {
        return '<a class="tugas" href="#/rapbs/' + v.id + '" style="color:inherit;text-decoration:none' + (v.id === r.id ? ';font-weight:600' : '') + '"><div><b>' + esc(v.judul) + '</b><span class="small muted tabnum">' + esc(rp(v.total_belanja)) + (v.diputus_pada ? ' · ' + esc(U.tgl(v.diputus_pada)) : '') + '</span></div>' + U.chip(v.status) + '</a>';
      }).join('') + '</div></section>' +
      '<section class="kartu"><div class="kartu-h"><h3 class="t-md">Pencairan</h3>' + (bisaCair ? '<a class="btn utama sm" href="#/pencairan?ajukan=1">' + ik('plus', 'sm') + ' Ajukan</a>' : '') + '</div>' +
      (d.pencairan.length ? '<div class="daftar">' + d.pencairan.slice(0, 8).map(function (c) { return '<a class="tugas" href="#/pencairan/' + c.id + '" style="color:inherit;text-decoration:none"><div style="min-width:0"><b class="tabnum">' + esc(rp(c.jumlah)) + '</b><span class="small muted">' + esc(c.kegiatan) + '</span></div>' + U.chip(c.status) + '</a>'; }).join('') + '</div>' : '<p class="small muted" style="margin:0">' + (aktif ? 'Belum ada pengajuan.' : 'Pencairan bisa diajukan setelah RAPBS disahkan.') + '</p>') + '</section></div>' +
      (aksiKetua ? '<div class="kartu pad-sm" style="position:sticky;bottom:12px;z-index:5;box-shadow:var(--sh-pop)"><div class="baris-btn" style="justify-content:space-between"><span class="small muted">Diajukan ' + esc(U.tglJam(r.diajukan_pada)) + '</span><div class="baris-btn"><button class="btn garis-bahaya" type="button" id="tolak">' + ik('x', 'sm') + ' Tolak</button><button class="btn utama" type="button" id="setujui">' + ik('check', 'sm') + ' Sahkan ' + esc(r.judul) + '</button></div></div></div>' : '');

    ctx.on('click', '#pdf', function (e, b) { W.eksporPdfRapbs(r.id, b); });
    ctx.on('click', '[data-berkas]', function (e, b) { U.lihatBerkas(b.dataset.berkas, b); });
    ctx.on('click', '#unggah', function () {
      var m = U.modal({ judul: 'Unggah ' + r.judul + ' bertanda tangan', isi: '<p class="small muted" style="margin:0">Unggah hasil pindaian RAPBS yang sudah ditandatangani Kepala Sekolah, Bendahara Unit' + (aktif ? ', dan disahkan Ketua Yayasan' : '') + '.</p>' + U.dropzone('berkas', 'Berkas (PDF/JPG/PNG)'),
        tombol: [{ label: 'Batal' }, { label: ik('upload', 'sm') + ' Unggah', kelas: 'utama', aksi: function (mm, b) {
          ambilB().then(function (berkas) {
            if (!berkas) return U.toast('Pilih berkas dulu.', 'error');
            App.tulis('rapbs.unggah', { id: r.id, berkas: { nama: berkas.nama, mime: berkas.mime, data: berkas.data } }, { btn: b, pesan: 'Dokumen bertanda tangan tersimpan.' }).then(function () { mm.tutup(); }, U.galat);
          });
        } }] });
      var ambilB = U.pasangDropzone(m.el, 'berkas');
    });
    ctx.on('click', '#perubahan', function (e, b) {
      U.konfirmasi({ judul: 'Buat RAPBS-Perubahan?', pesan: 'Salinan RAPBS yang berlaku akan dibuat sebagai draft untuk Anda ubah, lalu diajukan ulang ke Ketua Yayasan. RAPBS lama tetap berlaku sampai perubahan disahkan.', alasan: true, labelAlasan: 'Alasan perubahan', minAlasan: 10, placeholder: 'Contoh: tambahan kegiatan lomba dan kenaikan harga ATK', labelOk: 'Buat perubahan' })
        .then(function (alasan) { if (alasan) U.sibuk(b, T('rapbs.perubahan', { id: r.id, alasan: alasan })).then(function (h) { U.toast('Draft RAPBS-Perubahan dibuat.'); location.hash = '#/rapbs/' + h.id; }, U.galat); });
    });
    ctx.on('click', '#setujui', function (e, b) {
      U.konfirmasi({ judul: 'Sahkan ' + r.judul + '?', pesan: r.judul + ' <b>' + esc(u.kode || '') + ' ' + esc(d.tahun) + '</b> dengan belanja <b>' + esc(rp(r.total_belanja)) + '</b> (' + d.belanja.length + ' kegiatan) akan dikunci. Unit dapat mengajukan pencairan per kegiatan.' + (r.induk_id ? ' Versi sebelumnya akan berstatus Diganti.' : ''), labelOk: 'Sahkan' })
        .then(function (ok) { if (ok) App.tulis('rapbs.setujui', { id: r.id }, { btn: b, pesan: r.judul + ' disahkan.' }).catch(U.galat); });
    });
    ctx.on('click', '#tolak', function (e, b) {
      U.konfirmasi({ judul: 'Tolak ' + r.judul + '?', pesan: 'Dokumen akan dikembalikan ke Bendahara Unit untuk diperbaiki.', alasan: true, labelAlasan: 'Catatan untuk unit', placeholder: 'Contoh: anggaran konsumsi terlalu tinggi, sesuaikan dengan standar yayasan.', labelOk: 'Tolak', bahaya: true })
        .then(function (alasan) { if (alasan) App.tulis('rapbs.tolak', { id: r.id, catatan: alasan }, { btn: b, pesan: r.judul + ' ditolak dan dikembalikan ke unit.' }).catch(U.galat); });
    });
  }
})(window);
