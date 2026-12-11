/* ADAYA — komponen antarmuka: format, chip status, toast, modal, berkas, grafik SVG, CSV */
(function (W) {
  'use strict';
  var U = {};

  U.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  U.ikon = function (n, c) { return '<svg class="ikon ' + (c || '') + '" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; };
  U.rp = function (n) { n = Number(n) || 0; var s = Math.round(Math.abs(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.'); return (n < 0 ? '-Rp ' : 'Rp ') + s; };
  U.rpSingkat = function (n) {
    n = Number(n) || 0; var a = Math.abs(n), t = n < 0 ? '-' : '';
    if (a >= 1e9) return t + 'Rp ' + (a / 1e9).toFixed(a >= 1e10 ? 0 : 1).replace('.', ',') + ' M';
    if (a >= 1e6) return t + 'Rp ' + (a / 1e6).toFixed(1).replace('.', ',').replace(',0', '') + ' jt';
    if (a >= 1e3) return t + 'Rp ' + Math.round(a / 1e3) + ' rb';
    return U.rp(n);
  };
  U.angka = function (s) { return Number(String(s == null ? '' : s).replace(/[^\d]/g, '')) || 0; };
  U.ribuan = function (n) { return n ? String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') : ''; };
  var BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  U.tgl = function (s) { var m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? Number(m[3]) + ' ' + BLN[Number(m[2]) - 1] + ' ' + m[1] : (s || '-'); };
  U.tglJam = function (s) { var m = String(s || '').match(/(\d{2}:\d{2})/); return U.tgl(s) + (m ? ', ' + m[1] : ''); };
  U.hariIni = function () { var d = new Date(Date.now() - new Date().getTimezoneOffset() * 60000); return d.toISOString().slice(0, 10); };
  U.inisial = function (n) { return String(n || '?').trim().split(/\s+/).slice(0, 2).map(function (x) { return x[0]; }).join('').toUpperCase(); };

  var CHIP = {
    'Terverifikasi': 'ok', 'Disetujui': 'ok', 'Selesai': 'ok2', 'Aktif': 'ok', 'Tercatat': 'teal', 'Ya': 'ok',
    'Belum Verifikasi': 'warn', 'Menunggu': 'warn',
    'Diajukan': 'info', 'Draft': 'slate', 'Diganti': 'slate', 'Belum ada': 'warn', 'Ditutup': 'slate', 'Tidak': 'slate', 'Nonaktif': 'slate',
    'Ditolak': 'bad'
  };
  U.chip = function (s) { return '<span class="chip ' + (CHIP[s] || 'slate') + '">' + U.esc(s || '-') + '</span>'; };

  /* ---------- toast */
  U.toast = function (pesan, jenis) {
    var box = document.getElementById('toast'), el = document.createElement('div');
    el.className = 'toast ' + (jenis || 'ok');
    el.innerHTML = U.ikon(jenis === 'error' ? 'alert' : jenis === 'info' ? 'info' : 'check', 'sm') + '<span></span>';
    el.querySelector('span').textContent = pesan;
    box.appendChild(el);
    setTimeout(function () { el.style.transition = 'opacity .25s'; el.style.opacity = '0'; setTimeout(function () { el.remove(); }, 260); }, jenis === 'error' ? 5200 : 3200);
  };
  U.galat = function (e) { U.toast((e && e.message) || 'Terjadi kesalahan.', 'error'); };

  /* ---------- modal */
  U.modal = function (o) {
    var latar = document.createElement('div'); latar.className = 'modal-latar';
    latar.innerHTML = '<div class="modal ' + (o.ukuran || '') + '" role="dialog" aria-modal="true"><div class="modal-h"><h2 class="t-lg"></h2><button class="btn-ikon" type="button" data-tutup aria-label="Tutup">' + U.ikon('x') + '</button></div><div class="modal-b"></div>' + (o.tombol ? '<div class="modal-f"></div>' : '') + '</div>';
    latar.querySelector('h2').textContent = o.judul || '';
    var body = latar.querySelector('.modal-b'); body.innerHTML = o.isi || '';
    var lalu = document.activeElement;
    var m = {
      el: latar, body: body,
      $: function (s) { return latar.querySelector(s); },
      tutup: function () { latar.remove(); document.removeEventListener('keydown', esc); if (o.saatTutup) o.saatTutup(); try { lalu && lalu.focus(); } catch (e) { } }
    };
    if (o.tombol) {
      var f = latar.querySelector('.modal-f');
      o.tombol.forEach(function (t) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'btn ' + (t.kelas || ''); b.innerHTML = t.label;
        b.onclick = function () { if (t.aksi) t.aksi(m, b); else m.tutup(); };
        f.appendChild(b);
      });
    }
    var esc = function (e) { if (e.key === 'Escape') m.tutup(); };
    latar.addEventListener('mousedown', function (e) { if (e.target === latar) m.tutup(); });
    latar.querySelector('[data-tutup]').onclick = m.tutup;
    document.addEventListener('keydown', esc);
    document.body.appendChild(latar);
    var fokus = body.querySelector('input:not([type=hidden]):not([readonly]),select,textarea'); if (fokus) setTimeout(function () { fokus.focus(); }, 30);
    return m;
  };
  /** Konfirmasi; bila o.alasan=true wajib isi alasan. Mengembalikan Promise(true|alasan|null). */
  U.konfirmasi = function (o) {
    return new Promise(function (ok) {
      var selesai = false;
      var m = U.modal({
        judul: o.judul, isi: '<p style="margin:0">' + o.pesan + '</p>' + (o.alasan ? '<div class="field"><label>' + U.esc(o.labelAlasan || 'Alasan') + ' <span class="wjb">*</span></label><textarea id="k-alasan" placeholder="' + U.esc(o.placeholder || 'Tulis alasan…') + '"></textarea><span class="err" hidden></span></div>' : ''),
        saatTutup: function () { if (!selesai) ok(null); },
        tombol: [{ label: 'Batal' }, { label: o.labelOk || 'Ya, lanjutkan', kelas: o.bahaya ? 'bahaya' : 'utama', aksi: function (mm) {
          var v = true;
          if (o.alasan) { v = mm.$('#k-alasan').value.trim(); if (v.length < (o.minAlasan || 5)) { var er = mm.$('.err'); er.hidden = false; er.textContent = 'Minimal ' + (o.minAlasan || 5) + ' karakter.'; mm.$('.field').classList.add('salah'); return; } }
          selesai = true; mm.tutup(); ok(v);
        } }]
      });
      return m;
    });
  };

  /* ---------- tombol sibuk */
  U.sibuk = function (btn, janji) {
    if (!btn) return janji;
    btn.classList.add('sibuk'); btn.disabled = true;
    return Promise.resolve(janji).then(function (v) { btn.classList.remove('sibuk'); btn.disabled = false; return v; }, function (e) { btn.classList.remove('sibuk'); btn.disabled = false; throw e; });
  };

  /* ---------- form */
  U.dataForm = function (form) { var o = {}; Array.prototype.forEach.call(form.elements, function (el) { if (!el.name) return; if (el.type === 'checkbox') o[el.name] = el.checked; else if (el.dataset.rp !== undefined) o[el.name] = U.angka(el.value); else o[el.name] = el.value.trim(); }); return o; };
  U.galatForm = function (form, e) {
    Array.prototype.forEach.call(form.querySelectorAll('.field.salah'), function (f) { f.classList.remove('salah'); var er = f.querySelector('.err'); if (er) er.hidden = true; });
    var fields = (e && e.fields) || {};
    Object.keys(fields).forEach(function (k) {
      var inp = form.querySelector('[name="' + k + '"]'), f = inp && inp.closest('.field'); if (!f) return;
      f.classList.add('salah'); var er = f.querySelector('.err'); if (!er) { er = document.createElement('span'); er.className = 'err'; f.appendChild(er); }
      er.hidden = false; er.textContent = fields[k];
    });
    U.galat(e);
  };
  U.pasangRupiah = function (root) {
    Array.prototype.forEach.call(root.querySelectorAll('input[data-rp]'), function (inp) {
      if (inp._rp) return; inp._rp = 1;
      inp.addEventListener('input', function () { var n = U.angka(inp.value); inp.value = U.ribuan(n); });
    });
  };
  U.inputRp = function (name, nilai, attr) { return '<div class="rp-wrap"><span>Rp</span><input name="' + name + '" data-rp inputmode="numeric" autocomplete="off" value="' + U.ribuan(nilai) + '" ' + (attr || '') + ' placeholder="0"></div>'; };
  U.opsi = function (daftar, pilih, kosong) {
    return (kosong !== undefined ? '<option value="">' + U.esc(kosong) + '</option>' : '') + daftar.map(function (o) {
      var v = typeof o === 'object' ? o.v : o, l = typeof o === 'object' ? o.l : o;
      return '<option value="' + U.esc(v) + '"' + (String(v) === String(pilih) ? ' selected' : '') + '>' + U.esc(l) + '</option>';
    }).join('');
  };

  /* ---------- berkas */
  var MIME_OK = ['application/pdf', 'image/jpeg', 'image/png'];
  U.bacaBerkas = function (file) {
    return new Promise(function (ok, gagal) {
      if (!file) return gagal(new Error('Pilih berkas.'));
      if (MIME_OK.indexOf(file.type) < 0) return gagal(new Error('Format berkas harus PDF, JPG, atau PNG.'));
      if (file.size > 5 * 1024 * 1024) return gagal(new Error('Ukuran berkas maksimal 5 MB.'));
      var r = new FileReader();
      r.onload = function () { ok({ nama: file.name, mime: file.type, data: String(r.result).split(',')[1], ukuran: file.size }); };
      r.onerror = function () { gagal(new Error('Berkas tidak bisa dibaca.')); };
      r.readAsDataURL(file);
    });
  };
  U.dropzone = function (name, teks) {
    return '<div class="field"><label>' + (teks || 'Unggah berkas') + '</label><label class="dropzone" data-dz="' + name + '"><span class="bulat">' + U.ikon('upload') + '</span>' +
      '<span class="dz-teks">Seret berkas ke sini atau klik untuk memilih. Format PDF atau gambar (JPG/PNG), maks 5 MB</span>' +
      '<input type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" class="sr" name="' + name + '"></label><span class="err" hidden></span></div>';
  };
  /** Pasang perilaku dropzone; mengembalikan fungsi ambil() → Promise(berkas|null) */
  U.pasangDropzone = function (root, name) {
    var dz = root.querySelector('[data-dz="' + name + '"]'), inp = dz.querySelector('input'), teks = dz.querySelector('.dz-teks'), hasil = null, janji = null;
    var pilih = function (f) {
      janji = U.bacaBerkas(f).then(function (b) { hasil = b; dz.classList.add('terisi'); teks.textContent = '✓ ' + b.nama + ' (' + Math.round(b.ukuran / 1024) + ' KB) — klik untuk mengganti'; return b; },
        function (e) { hasil = null; dz.classList.remove('terisi'); teks.textContent = e.message; U.toast(e.message, 'error'); return null; });
    };
    inp.addEventListener('change', function () { if (inp.files[0]) pilih(inp.files[0]); });
    ['dragenter', 'dragover'].forEach(function (ev) { dz.addEventListener(ev, function (e) { e.preventDefault(); dz.classList.add('aktif'); }); });
    ['dragleave', 'drop'].forEach(function (ev) { dz.addEventListener(ev, function (e) { e.preventDefault(); dz.classList.remove('aktif'); }); });
    dz.addEventListener('drop', function (e) { var f = e.dataTransfer.files[0]; if (f) pilih(f); });
    return function () { return janji ? janji.then(function () { return hasil; }) : Promise.resolve(null); };
  };
  function blobDari(data, mime) { var b = atob(data), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new Blob([u], { type: mime }); }
  U.lihatBase64 = function (judul, h) {
    var url = URL.createObjectURL(blobDari(h.data, h.mime)), gambar = /^image\//.test(h.mime);
    var m = U.modal({ judul: judul, ukuran: gambar ? 'lebar' : 'penuh',
      isi: gambar ? '<img class="pratinjau-img" alt="" src="' + url + '">' : '<iframe class="pratinjau" title="Pratinjau berkas" src="' + url + '"></iframe>',
      saatTutup: function () { setTimeout(function () { URL.revokeObjectURL(url); }, 1000); },
      tombol: [{ label: 'Tutup' }, { label: U.ikon('download', 'sm') + ' Unduh', kelas: 'utama', aksi: function () { var a = document.createElement('a'); a.href = url; a.download = h.nama || 'berkas'; document.body.appendChild(a); a.click(); a.remove(); } }] });
    return m;
  };
  U.lihatBerkas = function (id, btn) {
    if (!id) return U.toast('Belum ada berkas.', 'info');
    return U.sibuk(btn, API.panggil('berkas.ambil', { id: id })).then(function (h) { U.lihatBase64(h.nama, h); }, U.galat);
  };
  U.unduhCSV = function (nama, kolom, baris) {
    var q = function (v) { v = v == null ? '' : String(v); return /[;"\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    var isi = '﻿' + kolom.map(function (k) { return q(k[1]); }).join(';') + '\n' + baris.map(function (r) { return kolom.map(function (k) { return q(typeof k[0] === 'function' ? k[0](r) : r[k[0]]); }).join(';'); }).join('\n');
    var url = URL.createObjectURL(new Blob([isi], { type: 'text/csv;charset=utf-8' })), a = document.createElement('a');
    a.href = url; a.download = nama + '.csv'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  };

  /* ---------- keadaan kosong & kerangka */
  U.kosong = function (judul, pesan, ikon, cta) {
    return '<div class="kosong"><span class="bulat">' + U.ikon(ikon || 'list', 'lg') + '</span><b>' + U.esc(judul) + '</b><span class="small">' + U.esc(pesan || '') + '</span>' + (cta || '') + '</div>';
  };
  U.kerangka = function (jenis) {
    var b = function (h, w) { return '<div class="sk" style="height:' + h + 'px;width:' + (w || '100%') + '"></div>'; };
    var kepala = '<div class="kepala-hal"><div style="display:grid;gap:8px;width:280px">' + b(28, '70%') + b(14) + '</div>' + b(40, '150px') + '</div>';
    if (jenis === 'beranda') return '<div class="isi-hal"><div class="grid g4">' + [1, 2, 3, 4].map(function () { return '<div class="kartu stat">' + b(12, '60%') + b(26, '80%') + '</div>'; }).join('') + '</div><div class="grid g-7-5"><div class="kartu">' + b(240) + '</div><div class="kartu" style="display:grid;gap:14px">' + b(18) + b(18) + b(18) + b(18) + '</div></div></div>';
    if (jenis === 'form') return '<div class="isi-hal" style="max-width:720px;margin:0 auto;width:100%">' + kepala + '<div class="kartu" style="display:grid;gap:16px">' + b(40) + b(40) + b(40) + b(120) + '</div></div>';
    return '<div class="isi-hal">' + kepala + '<div class="kartu">' + b(40) + '</div><div class="kartu tanpa-pad">' + [1, 2, 3, 4, 5, 6].map(function () { return '<div style="padding:14px 16px;border-bottom:1px solid var(--line)">' + b(16) + '</div>'; }).join('') + '</div></div>';
  };

  /* ---------- paginasi */
  U.paginasi = function (total, hal, per, label) {
    var n = Math.max(1, Math.ceil(total / per)); hal = Math.min(Math.max(1, hal), n);
    var awal = total ? (hal - 1) * per + 1 : 0, akhir = Math.min(total, hal * per), tombol = '';
    var daftar = []; for (var i = 1; i <= n; i++) if (i === 1 || i === n || Math.abs(i - hal) <= 1) daftar.push(i); else if (daftar[daftar.length - 1] !== '…') daftar.push('…');
    tombol = '<button data-hal="' + (hal - 1) + '"' + (hal <= 1 ? ' disabled' : '') + ' aria-label="Sebelumnya">‹</button>' +
      daftar.map(function (x) { return x === '…' ? '<button disabled>…</button>' : '<button data-hal="' + x + '" class="' + (x === hal ? 'on' : '') + '">' + x + '</button>'; }).join('') +
      '<button data-hal="' + (hal + 1) + '"' + (hal >= n ? ' disabled' : '') + ' aria-label="Berikutnya">›</button>';
    return { hal: hal, awal: awal - 1, akhir: akhir, html: '<div class="pag"><span class="small muted">Menampilkan ' + awal + '–' + akhir + ' dari ' + total + ' ' + (label || 'data') + '</span><div class="pg">' + tombol + '</div></div>' };
  };

  /* ---------- grafik batang SVG */
  var WARNA = ['#0F766E', '#14B8A6', '#10B981', '#0EA5E9', '#6366F1', '#F59E0B'];
  U.WARNA = WARNA;
  U.grafikBatang = function (data, o) {
    o = o || {}; var W0 = o.lebar || 640, H = o.tinggi || 260, kiri = 64, bawah = 30, atas = 26, kanan = 12;
    if (!data.length) return U.kosong('Belum ada data', '', 'chart');
    var maks = Math.max.apply(null, data.map(function (d) { return Math.max(0, d.nilai); }).concat([1])), min = Math.min.apply(null, data.map(function (d) { return Math.min(0, d.nilai); }).concat([0]));
    var langkah = skala(maks - min), top = Math.ceil(maks / langkah) * langkah, bot = Math.floor(min / langkah) * langkah || 0, rentang = top - bot || 1;
    var y = function (v) { return atas + (top - v) / rentang * (H - atas - bawah); };
    var lebarArea = W0 - kiri - kanan, slot = lebarArea / data.length, bw = Math.min(72, slot * 0.5);
    var s = '<svg class="grafik" viewBox="0 0 ' + W0 + ' ' + H + '" role="img" aria-label="' + U.esc(o.label || 'Grafik') + '"><defs><linearGradient id="gb" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#005C55"/><stop offset="1" stop-color="#14B8A6"/></linearGradient></defs>';
    for (var v = bot; v <= top + 1; v += langkah) {
      s += '<line x1="' + kiri + '" x2="' + (W0 - kanan) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="#E2E8F0" ' + (v === 0 ? '' : 'stroke-dasharray="4 4"') + '/>';
      s += '<text x="' + (kiri - 8) + '" y="' + (y(v) + 4) + '" text-anchor="end" font-size="11" fill="#64748B">' + U.esc(U.rpSingkat(v).replace('Rp ', '')) + '</text>';
    }
    data.forEach(function (d, i) {
      var cx = kiri + slot * i + slot / 2, y0 = y(Math.max(0, d.nilai)), y1 = y(Math.min(0, d.nilai)), h = Math.max(2, y1 - y0);
      s += '<rect x="' + (cx - bw / 2) + '" y="' + y0 + '" width="' + bw + '" height="' + h + '" rx="6" fill="' + (d.nilai < 0 ? '#EF4444' : 'url(#gb)') + '"><title>' + U.esc(d.label + ': ' + U.rp(d.nilai)) + '</title></rect>';
      s += '<text x="' + cx + '" y="' + (d.nilai < 0 ? y1 + 14 : y0 - 7) + '" text-anchor="middle" font-size="11.5" font-weight="600" fill="' + (d.nilai < 0 ? '#B91C1C' : '#005C55') + '">' + U.esc(U.rpSingkat(d.nilai)) + '</text>';
      s += '<text x="' + cx + '" y="' + (H - 8) + '" text-anchor="middle" font-size="12.5" font-weight="500" fill="#0F172A">' + U.esc(d.label) + '</text>';
    });
    return s + '</svg>';
  };
  function skala(r) { var kasar = r / 4 || 1, p = Math.pow(10, Math.floor(Math.log10(kasar))), n = kasar / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p; }

  /* ---------- diagram alur subsidi silang (unit sebagai simpul melingkar) */
  U.diagramSubsidi = function (units, alur) {
    var W0 = 640, H = 330, cx = W0 / 2, cy = H / 2 + 6, R = 115, n = units.length || 1, pos = {};
    units.forEach(function (k, i) { var a = -Math.PI / 2 + i * 2 * Math.PI / n; pos[k] = { x: cx + R * 1.55 * Math.cos(a), y: cy + R * Math.sin(a) }; });
    var maks = Math.max.apply(null, alur.map(function (a) { return a.jumlah; }).concat([1]));
    var s = '<svg class="grafik" viewBox="0 0 ' + W0 + ' ' + H + '" role="img" aria-label="Diagram subsidi silang"><defs><marker id="panah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="#0F766E"/></marker></defs>';
    alur.forEach(function (a) {
      var p = pos[a.dari], q = pos[a.ke]; if (!p || !q) return;
      var dx = q.x - p.x, dy = q.y - p.y, L = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / L, uy = dy / L, nx = -uy * 18, ny = ux * 18;
      var x1 = p.x + ux * 46 + nx, y1 = p.y + uy * 46 + ny, x2 = q.x - ux * 50 + nx, y2 = q.y - uy * 50 + ny, mx = (x1 + x2) / 2 + nx * 1.2, my = (y1 + y2) / 2 + ny * 1.2;
      var w = 1.5 + 4.5 * a.jumlah / maks;
      s += '<path d="M' + x1 + ' ' + y1 + ' Q ' + mx + ' ' + my + ' ' + x2 + ' ' + y2 + '" fill="none" stroke="#0F766E" stroke-opacity=".75" stroke-width="' + w + '" marker-end="url(#panah)"/>';
      var tx = (x1 + x2) / 2 + nx * 1.6, ty = (y1 + y2) / 2 + ny * 1.6, lbl = U.rpSingkat(a.jumlah);
      s += '<rect x="' + (tx - lbl.length * 3.6 - 8) + '" y="' + (ty - 11) + '" width="' + (lbl.length * 7.2 + 16) + '" height="22" rx="11" fill="#fff" stroke="#CCEDEA"/><text x="' + tx + '" y="' + (ty + 4) + '" text-anchor="middle" font-size="11.5" font-weight="600" fill="#005C55">' + U.esc(lbl) + '</text>';
    });
    units.forEach(function (k, i) {
      var p = pos[k];
      s += '<circle cx="' + p.x + '" cy="' + p.y + '" r="42" fill="' + WARNA[i % WARNA.length] + '" fill-opacity=".1" stroke="' + WARNA[i % WARNA.length] + '" stroke-width="2"/><text x="' + p.x + '" y="' + (p.y + 5) + '" text-anchor="middle" font-size="15" font-weight="700" fill="#0F172A">' + U.esc(k) + '</text>';
    });
    if (!alur.length) s += '<text x="' + cx + '" y="' + cy + '" text-anchor="middle" font-size="13" fill="#64748B">Belum ada subsidi silang pada tahun ini</text>';
    return s + '</svg>';
  };

  W.U = U;
})(window);
