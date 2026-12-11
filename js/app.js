/* ADAYA — router instan, kerangka (sidebar/topbar), login Google & darurat, boot tanpa menunggu */
(function (W) {
  'use strict';
  var U = W.U, $ = function (s, r) { return (r || document).querySelector(s); };
  W.Halaman = W.Halaman || {};
  W.HST = {};

  /* ===================== Router ===================== */
  var Router = {
    seq: 0, cur: null,
    parse: function () {
      var h = location.hash.replace(/^#\/?/, ''), bagian = h.split('?'), jalur = bagian[0].split('/'), q = {};
      (bagian[1] || '').split('&').forEach(function (kv) { if (!kv) return; var p = kv.split('='); q[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || ''); });
      return { id: jalur[0] || 'beranda', param: jalur.slice(1).join('/'), q: q };
    },
    tampilkan: function (opsi) {
      opsi = opsi || {};
      var r = this.parse(), def = W.Halaman[r.id], boot = Sesi.boot;
      if (!boot) return;
      var bolehMenu = boot.menu.some(function (m) { return m.id === r.id; });
      if (!def || !bolehMenu) { location.replace('#/beranda'); return; }
      var seq = ++this.seq, isi = $('#isi'), self = this;
      var el = document.createElement('div'); el.className = 'isi-hal';
      var ctx = {
        id: r.id, param: r.param, q: r.q, el: el, seq: seq, tahun: App.tahunId,
        basi: function () { return seq !== self.seq; },
        hst: W.HST[r.id] = W.HST[r.id] || {},
        on: function (ev, sel, fn) { el.addEventListener(ev, function (e) { var t = e.target.closest(sel); if (t && el.contains(t)) fn(e, t); }); },
        nanti: function (fn) { ctx._nanti.push(fn); }, _nanti: []
      };
      this.cur = { r: r, def: def };
      $('#judul').textContent = typeof def.judul === 'function' ? def.judul(ctx) : def.judul;
      Shell.tandaiNav(r.id);
      if (!opsi.diam) document.body.classList.remove('menu-buka');
      var gulir = opsi.diam ? W.scrollY : 0, kerangka = null;
      if (opsi.redup) { var lama = isi.querySelector('.isi-hal'); if (lama) lama.classList.add('memuat-ulang'); }
      else if (!opsi.diam) kerangka = setTimeout(function () { if (!ctx.basi()) isi.innerHTML = U.kerangka(def.kerangka); }, 90);
      Promise.resolve().then(function () { return def.render(ctx); }).then(function () {
        clearTimeout(kerangka);
        if (ctx.basi()) return;
        isi.innerHTML = ''; isi.appendChild(el);
        if (opsi.diam) el.style.animation = 'none';
        W.scrollTo(0, gulir);
        ctx._nanti.forEach(function (fn) { try { fn(); } catch (e) { console.error(e); } });
      }, function (e) {
        clearTimeout(kerangka);
        if (ctx.basi()) return;
        if (opsi.diam) return;
        isi.innerHTML = '<div class="isi-hal"><div class="kartu">' + U.kosong('Gagal memuat halaman', (e && e.message) || 'Terjadi kesalahan.', 'alert', '<button class="btn utama" type="button" id="coba-lagi">' + U.ikon('refresh', 'sm') + ' Coba lagi</button>') + '</div></div>';
        var b = $('#coba-lagi'); if (b) b.onclick = function () { self.tampilkan(); };
      });
    },
    segarkanDiam: debounce(function () { if (Router.cur && !document.querySelector('.modal-latar') && !Router.sibukMengetik()) Router.tampilkan({ diam: true }); }, 120),
    muatUlang: function () { this.tampilkan({ redup: true }); },
    sibukMengetik: function () { var a = document.activeElement; return a && /INPUT|TEXTAREA|SELECT/.test(a.tagName) && a.closest('#isi') && a.closest('[data-editor]'); }
  };
  W.Router = Router;

  /* ===================== Kerangka (shell) ===================== */
  var Shell = {
    pasang: function () {
      var b = Sesi.boot, me = b.me;
      $('#nama-yayasan').textContent = b.app.namaYayasan || 'Aplikasi Dana & Anggaran Yayasan';
      $('#versi').textContent = 'ADAYA v' + (b.app.versi || W.VERSI_APP);
      $('#nama-saya').textContent = me.nama; $('#peran-saya').textContent = me.label_peran + (me.unit_kode ? ' · ' + me.unit_kode : '');
      $('#avatar').textContent = U.inisial(me.nama);
      this.gambarMenu(); this.isiTahun();
    },
    gambarMenu: function () {
      var b = Sesi.boot, badge = b.badge || {}, total = 0;
      $('#nav').innerHTML = b.menu.map(function (m) {
        var n = badge[m.id] || 0; total += n;
        return '<a href="#/' + m.id + '" data-nav="' + m.id + '">' + U.ikon(m.ikon) + '<span class="lbl">' + U.esc(m.label) + '</span>' + (n ? '<span class="badge-n">' + n + '</span>' : '') + '</a>';
      }).join('');
      var l = $('#btn-lonceng'); l.querySelector('.titik') && l.querySelector('.titik').remove();
      if (total) l.insertAdjacentHTML('beforeend', '<span class="titik">' + (total > 99 ? '99+' : total) + '</span>');
      l.title = total ? total + ' tugas menunggu' : 'Tidak ada tugas menunggu';
      if (Router.cur) this.tandaiNav(Router.cur.r.id);
    },
    isiTahun: function () {
      var b = Sesi.boot, sel = $('#pilih-tahun'), simpan = sessionStorage.getItem('tahun_' + Sesi.uid);
      var ada = function (id) { return b.tahun.some(function (t) { return t.id === id; }); };
      App.tahunId = ada(simpan) ? simpan : (b.tahunAktif || (b.tahun[0] || {}).id || '');
      sel.innerHTML = b.tahun.map(function (t) { return '<option value="' + t.id + '"' + (t.id === App.tahunId ? ' selected' : '') + '>' + U.esc(t.tahun) + (t.status === 'Ditutup' ? ' (ditutup)' : '') + '</option>'; }).join('') || '<option value="">–</option>';
    },
    tandaiNav: function (id) { Array.prototype.forEach.call(document.querySelectorAll('#nav a'), function (a) { a.classList.toggle('on', a.dataset.nav === id); }); },
    menuProfil: function () {
      var ada = $('.menu-pop'); if (ada) { ada.remove(); return; }
      var me = Sesi.me, pop = document.createElement('div'); pop.className = 'menu-pop';
      pop.innerHTML = '<div class="info"><b>' + U.esc(me.nama) + '</b><div class="small muted">' + U.esc(me.email) + '</div><div class="xs muted-3" style="margin-top:4px">Waktu server terakhir: ' + (API.lastMs || 0) + ' ms</div></div>' +
        '<button type="button" data-aksi="segarkan">' + U.ikon('refresh', 'sm') + ' Segarkan data</button>' +
        (PWA.bisaPasang() ? '<button type="button" data-aksi="pasang">' + U.ikon('download', 'sm') + ' Pasang aplikasi di perangkat ini</button>' : '') +
        (me.darurat ? '' : '<button type="button" data-aksi="keluar-semua">' + U.ikon('shield', 'sm') + ' Keluar dari semua perangkat</button>') +
        '<button type="button" data-aksi="keluar">' + U.ikon('logout', 'sm') + ' Keluar</button>';
      $('#btn-profil').appendChild(pop);
      setTimeout(function () { document.addEventListener('click', function tutup(e) { if (!pop.contains(e.target)) { pop.remove(); document.removeEventListener('click', tutup); } }); }, 0);
    }
  };
  W.Shell = Shell;

  /* ===================== Aplikasi ===================== */
  var App = {
    tahunId: '',
    peran: function () { return Sesi.me ? Sesi.me.peran : ''; },
    unit: function (id) { return (Sesi.boot.unit || []).filter(function (u) { return u.id === id; })[0] || null; },
    tahun: function (id) { return (Sesi.boot.tahun || []).filter(function (t) { return t.id === (id || App.tahunId); })[0] || null; },
    tahunTerbuka: function () { var t = App.tahun(); return !!t && t.status === 'Aktif'; },
    /** Tulis + baca ulang data halaman dalam 1 panggilan, lalu render ulang. */
    tulis: function (aksi, payload, o) {
      o = o || {};
      var cur = Router.cur, muat = o.sesudah || (cur && cur.def.muat ? cur.def.muat(cur.r.q, cur.r.param) : []);
      muat = muat.concat([['auth.boot', {}]]);
      return U.sibuk(o.btn, T(aksi, payload, { lengkap: true, sesudah: muat })).then(function (res) {
        var b = res.sesudah && res.sesudah[res.sesudah.length - 1];
        if (b && b.ok) { Sesi.terapkanBoot(b.data); Shell.gambarMenu(); }
        if (o.pesan) U.toast(o.pesan);
        if (o.ke) location.hash = o.ke; else if (!o.tanpaMuatUlang) Router.muatUlang();
        return res.data;
      });
    },

    mulai: function () {
      if (!konfigurasiSiap()) return this.layarKonfigurasi();
      W.addEventListener('hashchange', function () {
        if (!$('#layar-masuk').hidden) { App.layarMasuk(); return; }
        Router.tampilkan();
      });
      this.pasangEvent();
      if (Sesi.muat()) {
        var lama = Sesi.bootTersimpan();
        if (lama) {
          Sesi.terapkanBoot(lama); Data.pulihkanSesi(); this.tampilApp();
          Data._antre('auth.boot', {}, true).then(function (b) {
            if (hashData(b) !== hashData(lama)) { Sesi.terapkanBoot(b); Shell.pasang(); }
          }).catch(function () { });
        } else {
          var r0 = Router.parse(), ekstra = r0.id === 'beranda' ? [['dash.data', {}]] : [];
          Sesi.muatBoot(ekstra).then(function () { App.tampilApp(); }, function (e) {
            if (e.code === 'AUTH_REQUIRED') return;
            App.keLogin(e.message);
          });
        }
      } else this.keLogin();
    },
    tampilApp: function () {
      $('#layar-awal').hidden = true; $('#layar-masuk').hidden = true; $('#app').hidden = false;
      Shell.pasang();
      if (!/^#\/./.test(location.hash)) history.replaceState(null, '', location.pathname + location.search + '#/beranda');
      Router.tampilkan();
      Prefetch.mulai(); Polling.mulai();
    },
    keLogin: function (pesan) {
      Polling.henti();
      $('#app').hidden = true; $('#layar-awal').hidden = true;
      $('.modal-latar') && Array.prototype.forEach.call(document.querySelectorAll('.modal-latar'), function (m) { m.remove(); });
      W.HST = {};
      this.pesanMasuk = pesan || '';
      if (/^#\/./.test(location.hash)) { if (!/beranda/.test(location.hash)) App.tujuan = location.hash; history.replaceState(null, '', location.pathname + location.search); }
      this.layarMasuk();
    },
    layarMasuk: function () {
      var box = $('#layar-masuk'); box.hidden = false; API.hangatkan('masuk');
      var darurat = location.hash === '#darurat';
      var pesan = this.pesanMasuk ? '<div class="catatan warn" style="width:100%;margin-bottom:16px;text-align:left">' + U.ikon('info', 'sm') + '<span>' + U.esc(this.pesanMasuk) + '</span></div>' : '';
      var kepala = '<div class="logo-besar">' + W.LOGO + '</div><h1 class="hl-lg">ADAYA</h1><p class="sub">Aplikasi Dana &amp; Anggaran Yayasan</p>' + pesan;
      if (darurat) {
        box.innerHTML = '<div class="kartu-masuk">' + kepala + '<form id="f-darurat" autocomplete="off"><div class="catatan netral">' + U.ikon('shield', 'sm') + '<span>Akses darurat untuk Super Admin. Dipakai saat masuk pertama atau bila login Google bermasalah.</span></div>' +
          '<div class="field"><label for="d-user">Nama pengguna</label><input id="d-user" name="username" required autocomplete="username"></div>' +
          '<div class="field"><label for="d-pass">Kata sandi</label><input id="d-pass" name="password" type="password" required autocomplete="current-password"></div>' +
          '<button class="btn utama penuh" type="submit">Masuk</button></form><div class="bawah"><a href="#" id="ke-google" class="small">← Kembali ke masuk dengan Google</a></div></div>';
        $('#ke-google').onclick = function (e) { e.preventDefault(); history.replaceState(null, '', location.pathname); App.layarMasuk(); };
        $('#f-darurat').onsubmit = function (e) {
          e.preventDefault(); var f = U.dataForm(e.target), btn = e.target.querySelector('button[type=submit]');
          App.masukDengan('auth.darurat', { username: f.username, password: f.password }, btn);
        };
        return;
      }
      var cid = localStorage.getItem('adaya_cid') || '';
      box.innerHTML = '<div class="kartu-masuk">' + kepala + '<div id="gsi-btn"><div class="sk" style="height:44px;width:100%"></div></div><p class="small muted" style="margin:16px 0 0" id="info-masuk">Hanya akun terdaftar yang dapat masuk</p>' +
        '<div class="bawah"><a class="xs" href="#darurat" id="ke-darurat" style="color:var(--ink-3)">Akses darurat</a> <span class="muted-3 xs">·</span> <span class="xs muted">Butuh akses? Hubungi administrator yayasan</span></div></div>';
      $('#ke-darurat').onclick = function (e) { e.preventDefault(); location.hash = 'darurat'; App.pesanMasuk = ''; App.layarMasuk(); };
      var pasang = function (clientId) {
        if (!clientId) { $('#gsi-btn').innerHTML = '<div class="catatan info" style="text-align:left">' + U.ikon('info', 'sm') + '<span>Login Google belum diaktifkan. Super Admin dapat masuk lewat <a href="#darurat">akses darurat</a> lalu mengisi Client ID di Pengaturan → Keamanan.</span></div>'; return; }
        muatGIS().then(function () {
          if (location.hash === '#darurat' || $('#layar-masuk').hidden) return;
          google.accounts.id.initialize({ client_id: clientId, callback: function (r) { App.masukDengan('auth.google', { credential: r.credential }); }, ux_mode: 'popup', auto_select: false, cancel_on_tap_outside: true });
          var lebar = Math.min(380, $('#gsi-btn').clientWidth || 320);
          $('#gsi-btn').innerHTML = '';
          google.accounts.id.renderButton($('#gsi-btn'), { type: 'standard', theme: 'outline', size: 'large', text: 'signin_with', shape: 'rectangular', logo_alignment: 'center', width: lebar, locale: 'id' });
        }, function () { $('#gsi-btn').innerHTML = '<div class="catatan warn">' + U.ikon('alert', 'sm') + '<span>Layanan login Google tidak dapat dimuat. Periksa koneksi internet lalu muat ulang halaman.</span></div>'; });
      };
      if (cid) pasang(cid);
      API.panggil('auth.config', {}, { diam: true }).then(function (c) {
        if (c.googleClientId !== cid) { localStorage.setItem('adaya_cid', c.googleClientId || ''); pasang(c.googleClientId); }
      }, function (e) { if (!cid) $('#gsi-btn').innerHTML = '<div class="catatan bad" style="text-align:left">' + U.ikon('alert', 'sm') + '<span>' + U.esc(e.message) + '</span></div>'; });
    },
    masukDengan: function (aksi, payload, btn) {
      Data.hapusSemua();
      var info = $('#info-masuk'); if (info) info.textContent = 'Memeriksa akun…';
      var sesudah = [['auth.boot', {}], ['dash.data', {}]];
      return U.sibuk(btn, T(aksi, payload, { lengkap: true, sesudah: sesudah })).then(function (res) {
        Sesi.simpan(res.data.token, res.data.me);
        var b = res.sesudah && res.sesudah[0];
        App.pesanMasuk = '';
        history.replaceState(null, '', location.pathname + location.search + (App.tujuan || '#/beranda')); App.tujuan = '';
        if (b && b.ok) { Sesi.terapkanBoot(b.data); App.tampilApp(); }
        else Sesi.muatBoot().then(function () { App.tampilApp(); });
      }, function (e) {
        if (info) info.textContent = 'Hanya akun terdaftar yang dapat masuk';
        App.pesanMasuk = e.message; App.layarMasuk();
      });
    },
    keluar: function () {
      Polling.henti();
      try { if (W.google && google.accounts) google.accounts.id.disableAutoSelect(); } catch (e) { }
      Sesi.hapus(); history.replaceState(null, '', location.pathname + location.search); App.keLogin('Anda sudah keluar.');
    },
    layarKonfigurasi: function () {
      $('#layar-awal').hidden = true; var box = $('#layar-masuk'); box.hidden = false;
      box.innerHTML = '<div class="kartu-masuk layar-pesan"><div class="logo-besar">' + W.LOGO + '</div><h1 class="hl-md">Konfigurasi belum lengkap</h1><p class="sub" style="margin:8px 0 16px">Alamat server (URL /exec Google Apps Script) belum diisi.</p>' +
        '<div class="catatan info" style="text-align:left">' + U.ikon('info', 'sm') + '<span>Buka berkas <code>js/config.js</code>, ganti <code>GANTI_DENGAN_URL_EXEC_APPS_SCRIPT</code> dengan URL Aplikasi web Anda (berakhiran <code>/exec</code>), lalu unggah ulang ke GitHub.</span></div></div>';
    },
    pasangEvent: function () {
      $('#btn-menu').onclick = function () { document.body.classList.toggle('menu-buka'); $('#layar-gelap').hidden = !document.body.classList.contains('menu-buka'); };
      $('#layar-gelap').onclick = function () { document.body.classList.remove('menu-buka'); this.hidden = true; };
      $('#nav').addEventListener('click', function () { document.body.classList.remove('menu-buka'); $('#layar-gelap').hidden = true; });
      $('#btn-profil').onclick = function (e) { if (e.target.closest('.menu-pop')) return; Shell.menuProfil(); };
      $('#pilih-tahun').onchange = function () { App.tahunId = this.value; try { sessionStorage.setItem('tahun_' + Sesi.uid, this.value); } catch (e) { } Router.tampilkan(); Prefetch.mulai(); };
      document.addEventListener('click', function (e) {
        var b = e.target.closest('[data-aksi]'); if (!b) return;
        var a = b.dataset.aksi;
        if (a === 'keluar') App.keluar();
        if (a === 'pasang') PWA.pasang();
        if (a === 'segarkan') { Data.hapusSemua(); API.panggil('auth.boot', { _fresh: true }).then(function (bt) { Sesi.terapkanBoot(bt); Shell.pasang(); Router.tampilkan(); U.toast('Data disegarkan dari server.'); }, U.galat); }
        if (a === 'keluar-semua') U.konfirmasi({ judul: 'Keluar dari semua perangkat?', pesan: 'Semua sesi akun Anda di perangkat lain akan diakhiri, termasuk di perangkat ini.', labelOk: 'Ya, keluar semua', bahaya: true }).then(function (ok) {
          if (ok) T('auth.keluarSemua', {}).then(function () { App.keluar(); }, U.galat);
        });
      });
    }
  };
  W.App = App;

  /* ===================== Prefetch: per peran (idle) + per niat (kursor/jari) ===================== */
  var Prefetch = {
    niat: {}, terpasang: false,
    daftar: function (id) { var d = W.Halaman[id]; return d && d.muat ? d.muat({}, '') : []; },
    mulai: function () {
      var menu = (Sesi.boot.menu || []).slice(0, 5), semua = [];
      menu.forEach(function (m) { semua = semua.concat(Prefetch.daftar(m.id)); });
      Data.prefetch(semua);
      if (this.terpasang) return; this.terpasang = true;
      ['mouseover', 'touchstart', 'focusin'].forEach(function (ev) {
        document.addEventListener(ev, function (e) {
          var a = e.target.closest && e.target.closest('a[href^="#/"]'); if (!a) return;
          var bag = a.getAttribute('href').slice(2).split('?'), jalur = bag[0].split('/'), id = jalur[0], param = jalur.slice(1).join('/'), d = W.Halaman[id];
          var kunci = a.getAttribute('href');
          if (!d || !d.muat || Date.now() - (Prefetch.niat[kunci] || 0) < 30000) return;
          Prefetch.niat[kunci] = Date.now();
          var q = {}; (bag[1] || '').split('&').forEach(function (kv) { if (kv) { var p = kv.split('='); q[p[0]] = decodeURIComponent(p[1] || ''); } });
          Data.prefetch(d.muat(q, param), true);
        }, { passive: true });
      });
    }
  };

  /* ===================== Polling adaptif (lencana & tugas) ===================== */
  var Polling = {
    t: null, aktif: Date.now(),
    mulai: function () {
      this.henti();
      ['mousemove', 'keydown', 'touchstart', 'scroll'].forEach(function (ev) { document.addEventListener(ev, function () { Polling.aktif = Date.now(); }, { passive: true }); });
      var jalan = function () {
        var jeda = Date.now() - Polling.aktif > 120000 ? 180000 : 60000;
        Polling.t = setTimeout(function () {
          if (document.visibilityState === 'visible' && Sesi.boot && API.token) {
            API.panggil('auth.boot', {}, { diam: true }).then(function (b) {
              var lama = Sesi.boot; Sesi.terapkanBoot(b);
              if (hashData(b.badge) !== hashData(lama.badge) || hashData(b.menu) !== hashData(lama.menu)) Shell.gambarMenu();
            }).catch(function () { });
          }
          jalan();
        }, jeda);
      };
      jalan();
    },
    henti: function () { clearTimeout(this.t); }
  };

  /* ===================== PWA: service worker, pasang aplikasi, pembaruan, offline ===================== */
  var PWA = {
    prompt: null,
    ios: /iphone|ipad|ipod/i.test(navigator.userAgent) && !W.MSStream,
    terpasang: function () { return W.matchMedia && W.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; },
    bisaPasang: function () { return !this.terpasang() && (!!this.prompt || this.ios); },
    segarkanTombol: function () { var b = document.getElementById('btn-pasang'); if (b) b.hidden = !this.bisaPasang(); },
    pasang: function () {
      var ada = document.querySelector('.menu-pop'); if (ada) ada.remove();
      if (this.prompt) {
        var p = this.prompt; this.prompt = null;
        p.prompt(); p.userChoice.then(function (r) { if (r.outcome === 'accepted') U.toast('ADAYA dipasang di perangkat ini.'); PWA.segarkanTombol(); });
        return;
      }
      if (this.ios) U.modal({ judul: 'Pasang ADAYA di iPhone / iPad', isi: '<ol style="margin:0;padding-left:20px;display:grid;gap:8px"><li>Buka halaman ini di <b>Safari</b>.</li><li>Ketuk tombol <b>Bagikan</b> ' + U.ikon('upload', 'sm') + ' di bawah layar.</li><li>Pilih <b>Tambahkan ke Layar Utama</b>, lalu <b>Tambah</b>.</li></ol>', tombol: [{ label: 'Mengerti', kelas: 'utama' }] });
    },
    mulai: function () {
      W.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); PWA.prompt = e; PWA.segarkanTombol(); });
      W.addEventListener('appinstalled', function () { PWA.prompt = null; PWA.segarkanTombol(); });
      W.addEventListener('offline', function () { U.toast('Anda sedang offline. Data yang sudah dibuka tetap bisa dilihat; menyimpan perlu koneksi.', 'warn'); });
      W.addEventListener('online', function () { U.toast('Koneksi kembali.', 'info'); });
      this.segarkanTombol();
      if (!('serviceWorker' in navigator) || !(location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) return;
      var mintaMuatUlang = false;
      navigator.serviceWorker.addEventListener('controllerchange', function () { if (!mintaMuatUlang) return; mintaMuatUlang = false; location.reload(); });
      W.addEventListener('load', function () {
        navigator.serviceWorker.register('./sw.js').then(function (reg) {
          var tawarkan = function (sw) {
            var box = document.getElementById('toast'), el = document.createElement('div');
            el.className = 'toast info'; el.innerHTML = U.ikon('refresh', 'sm') + '<span style="flex:1">Versi baru ADAYA tersedia.</span><button class="btn utama xs" type="button">Muat ulang</button>';
            el.querySelector('button').onclick = function () { mintaMuatUlang = true; sw.postMessage('pasang-sekarang'); };
            box.appendChild(el);
          };
          if (reg.waiting && navigator.serviceWorker.controller) tawarkan(reg.waiting);
          reg.addEventListener('updatefound', function () {
            var baru = reg.installing; if (!baru) return;
            baru.addEventListener('statechange', function () { if (baru.state === 'installed' && navigator.serviceWorker.controller) tawarkan(baru); });
          });
          setInterval(function () { reg.update().catch(function () { }); }, 30 * 60000);
        }).catch(function () { });
      });
    }
  };
  W.PWA = PWA;
  PWA.mulai();

  var gisJanji = null;
  function muatGIS() {
    if (W.google && W.google.accounts && W.google.accounts.id) return Promise.resolve();
    if (gisJanji) return gisJanji;
    gisJanji = new Promise(function (ok, gagal) {
      var s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.defer = true;
      s.onload = function () { ok(); }; s.onerror = function () { gisJanji = null; gagal(); };
      document.head.appendChild(s);
    });
    return gisJanji;
  }

  document.addEventListener('DOMContentLoaded', function () { App.mulai(); });
  if (document.readyState !== 'loading') App.mulai();
})(window);
