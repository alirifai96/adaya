/* ADAYA — inti klien: API (fetch ke GAS), lapisan data SWR + batch + prefetch, sesi.
   Standar gas-scale-turbo2: 1 klik ≤ 1 perjalanan jaringan, kembali ke menu = 0. */
(function (W) {
  'use strict';
  var CFG = W.CONFIG || {};
  W.VERSI_APP = '1.1.0';

  function debounce(fn, ms) { var t; return function () { var a = arguments, s = this; clearTimeout(t); t = setTimeout(function () { fn.apply(s, a); }, ms); }; }
  function jeda(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
  function hashData(d) { var s = JSON.stringify(d) || '', h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return h; }
  W.debounce = debounce; W.jeda = jeda; W.hashData = hashData;

  /* Aksi BACA: boleh diulang otomatis, digabung dalam batch, di-cache */
  var BACA = {};
  'auth.config auth.boot dash.data setoran.list rapbs.list rapbs.detail rapbs.pdf pencairan.list pencairan.pilihan pencairan.detail subsidi.list penyesuaian.list transaksi.cari laporan.data pengguna.list unit.profil pengaturan.data log.list berkas.ambil notif.kuras migrasi.templat'
    .split(' ').forEach(function (a) { BACA[a] = 1; });
  var TIDAK_BATCH = { 'berkas.ambil': 1, 'rapbs.pdf': 1, 'notif.kuras': 1, 'migrasi.templat': 1 };

  function ApiError(code, message, fields) { this.code = code || 'SERVER'; this.message = message || 'Terjadi kesalahan.'; this.fields = fields || null; }
  ApiError.prototype = Object.create(Error.prototype);
  W.ApiError = ApiError;

  /* ---------- Bilah progres */
  var Muat = {
    n: 0, el: null,
    mulai: function () { this.el = this.el || document.getElementById('muat-bar'); if (!this.el) return; this.n++; this.el.classList.add('on'); this.el.style.width = Math.min(85, 25 + this.n * 15) + '%'; },
    selesai: function () {
      if (!this.el) return; this.n = Math.max(0, this.n - 1); if (this.n) return;
      var el = this.el; el.style.width = '100%'; setTimeout(function () { if (!Muat.n) { el.classList.remove('on'); el.style.width = '0'; } }, 250);
    }
  };
  W.Muat = Muat;

  W.konfigurasiSiap = function () { return /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(CFG.GAS_API_URL || '') || /^http:\/\/(localhost|127\.0\.0\.1)/.test(CFG.GAS_API_URL || ''); };

  /* ---------- Klien API */
  var API = {
    token: '', putus: false, lastMs: 0, versiServer: '',
    panggil: function (action, payload, o) {
      o = o || {};
      var self = this, req = { action: action, token: this.token, payload: payload || {} };
      if (o.sesudah) req.payload._sesudah = o.sesudah;
      if (!o.diam) Muat.mulai();
      return this._kirim(req, o, 0).then(function (res) {
        if (!o.diam) Muat.selesai();
        if (res.tokenBaru) { self.token = res.tokenBaru; Sesi.simpanToken(res.tokenBaru); }
        if (res.ms != null) self.lastMs = res.ms;
        if (res.v) self.versiServer = res.v;
        if (res.nq > 0) kurasNotif();
        if (!res.ok) {
          var er = res.error || {};
          if (er.code === 'AUTH_REQUIRED' && action.indexOf('auth.') !== 0) Sesi.berakhir(er.message);
          throw new ApiError(er.code, er.message, er.fields);
        }
        if (!BACA[action] && action !== 'batch') Data.setelahTulis(o.sesudah, res.sesudah);
        return o.lengkap ? res : res.data;
      }, function (err) {
        if (!o.diam) Muat.selesai();
        throw err instanceof ApiError ? err : new ApiError('JARINGAN', (err && err.message) || 'Koneksi gagal.');
      });
    },
    _kirim: function (req, o, coba) {
      var self = this, ctrl = W.AbortController ? new AbortController() : null;
      var batas = setTimeout(function () { if (ctrl) ctrl.abort(); }, o.batasMs || 45000);
      var bolehUlang = BACA[req.action] || req.action === 'batch';
      return fetch(CFG.GAS_API_URL, {
        method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(req), redirect: 'follow', signal: ctrl ? ctrl.signal : undefined
      }).then(function (r) { clearTimeout(batas); if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
        .then(function (t) { try { return JSON.parse(t); } catch (e) { throw new Error('Server membalas tidak valid. Periksa URL /exec dan akses "Siapa saja".'); } })
        .then(function (res) {
          self.putus = false;
          if (!res.ok && res.error && res.error.code === 'SERVER_BUSY' && coba < 2) return jeda(700 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); });
          return res;
        }, function (err) {
          clearTimeout(batas);
          if (bolehUlang && coba < 2) return jeda(600 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); });
          self.putus = true;
          throw new ApiError('JARINGAN', err && err.name === 'AbortError' ? 'Server tidak merespons (batas waktu). Coba lagi.' : (err && /valid/.test(err.message) ? err.message : 'Tidak dapat terhubung ke server. Periksa koneksi internet.'));
        });
    },
    hangatkan: function (lingkup) {
      try {
        if (!W.konfigurasiSiap()) return;
        var k = 'warm_' + lingkup, t = +sessionStorage.getItem(k) || 0; if (Date.now() - t < 240000) return;
        sessionStorage.setItem(k, Date.now()); fetch(CFG.GAS_API_URL + '?w=' + lingkup, { mode: 'no-cors' }).catch(function () { });
      } catch (e) { }
    }
  };
  W.API = API;
  var kurasNotif = debounce(function () { API.panggil('notif.kuras', {}, { diam: true }).catch(function () { }); }, 600);

  /* ---------- Lapisan data: SWR + dedupe + epoch tulis + batcher per tik + prefetch + simpan sesi */
  var Data = {
    c: {}, inflight: {}, epoch: 0, dipakai: {}, antre: null, SEGAR: 30000,
    kunci: function (a, p) { return a + '|' + JSON.stringify(p || {}); },
    ambil: function (a, p, o) {
      o = o || {}; var k = this.kunci(a, p), e = this.c[k], segar = o.ttl == null ? this.SEGAR : o.ttl;
      this.dipakai[k] = 1;
      if (e && !o.paksa && !e.tulis) {
        if (e.basi || Date.now() - e.t > segar) this._jaringan(a, p, k, true);
        return Promise.resolve(e.d);
      }
      return this._jaringan(a, p, k, false, o.paksa);
    },
    punya: function (a, p) { var e = this.c[this.kunci(a, p)]; return !!(e && !e.tulis); },
    _jaringan: function (a, p, k, latar, segarkanServer) {
      var self = this, ep = this.epoch;
      if (this.inflight[k]) return this.inflight[k];
      var payload = segarkanServer ? Object.assign({ _fresh: true }, p) : p;
      var pr = this._antre(a, payload, latar).then(function (d) {
        delete self.inflight[k];
        if (ep !== self.epoch && latar) return d;
        var lama = self.c[k], h = hashData(d);
        self.c[k] = { d: d, t: Date.now(), h: h };
        self.simpanSesi();
        if (latar && lama && lama.h !== h && self.dipakai[k] && W.Router) W.Router.segarkanDiam();
        return d;
      }, function (er) { delete self.inflight[k]; if (latar) return null; throw er; });
      this.inflight[k] = pr; return pr;
    },
    _antre: function (a, p, diam) {
      var self = this;
      if (TIDAK_BATCH[a]) return API.panggil(a, p, { diam: diam });
      return new Promise(function (ok, gagal) {
        if (!self.antre) { self.antre = []; setTimeout(function () { self._kirimAntre(); }, 0); }
        self.antre.push({ a: a, p: p, ok: ok, gagal: gagal, diam: diam });
      });
    },
    _kirimAntre: function () {
      var q = this.antre; this.antre = null;
      while (q && q.length) {
        var paket = q.splice(0, 10);
        if (paket.length === 1) { var j = paket[0]; API.panggil(j.a, j.p, { diam: j.diam }).then(j.ok, j.gagal); continue; }
        (function (paket) {
          API.panggil('batch', { calls: paket.map(function (j) { return { action: j.a, payload: j.p }; }) }, { diam: paket.every(function (j) { return j.diam; }) })
            .then(function (hasil) {
              paket.forEach(function (j, i) {
                var r = hasil[i] || {};
                if (r.tokenBaru) { API.token = r.tokenBaru; Sesi.simpanToken(r.tokenBaru); }
                if (r.ok) j.ok(r.data);
                else { if (r.error && r.error.code === 'AUTH_REQUIRED') Sesi.berakhir(r.error.message); j.gagal(new ApiError((r.error || {}).code, (r.error || {}).message)); }
              });
            }, function (er) { paket.forEach(function (j) { j.gagal(er); }); });
        })(paket);
      }
    },
    setelahTulis: function (minta, hasil) {
      this.epoch++; var c = this.c, self = this;
      Object.keys(c).forEach(function (k) { c[k].basi = true; c[k].tulis = true; });
      (hasil || []).forEach(function (r, i) { var q = minta && minta[i]; if (r && r.ok && q) self.c[self.kunci(q[0], q[1])] = { d: r.data, t: Date.now(), h: hashData(r.data) }; });
      this.simpanSesi();
    },
    hapusSemua: function () { this.c = {}; this.inflight = {}; this.epoch++; try { sessionStorage.removeItem('swr_' + Sesi.uid); } catch (e) { } },
    prefetch: function (daftar, segera) {
      var self = this, f = function () { daftar.forEach(function (x) { var k = self.kunci(x[0], x[1]); if ((!self.c[k] || self.c[k].tulis) && !self.inflight[k]) self._jaringan(x[0], x[1] || {}, k, true); }); };
      if (segera) f(); else if (W.requestIdleCallback) requestIdleCallback(f, { timeout: 2500 }); else setTimeout(f, 900);
    },
    simpanSesi: debounce(function () { Data.simpanSesiSekarang(); }, 1200),
    simpanSesiSekarang: function () {
      try {
        var o = {}; Object.keys(Data.c).filter(function (k) { return !Data.c[k].tulis && k.indexOf('berkas.') !== 0 && k.indexOf('rapbs.pdf') !== 0; })
          .sort(function (a, b) { return Data.c[b].t - Data.c[a].t; }).slice(0, 30).forEach(function (k) { o[k] = Data.c[k]; });
        if (Sesi.uid) sessionStorage.setItem('swr_' + Sesi.uid, JSON.stringify(o));
      } catch (e) { }
    },
    /** Simpan hasil baca tambahan (_sesudah dari aksi baca) ke cache. */
    isi: function (minta, hasil) { var self = this; (hasil || []).forEach(function (r, i) { var q = minta && minta[i]; if (r && r.ok && q) self.c[self.kunci(q[0], q[1])] = { d: r.data, t: Date.now(), h: hashData(r.data) }; }); this.simpanSesi(); },
    pulihkanSesi: function () { try { var o = JSON.parse(sessionStorage.getItem('swr_' + Sesi.uid) || '{}'); Object.keys(o).forEach(function (k) { o[k].basi = true; Data.c[k] = o[k]; }); } catch (e) { } }
  };
  W.Data = Data;
  W.addEventListener('pagehide', function () { Data.simpanSesiSekarang(); });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') Data.simpanSesiSekarang(); });
  W.Q = function (a, p, o) { return Data.ambil(a, p, o); };
  W.T = function (a, p, o) { return API.panggil(a, p, o); };

  /* ---------- Sesi */
  var Sesi = {
    uid: '', me: null, boot: null,
    muat: function () {
      try { var t = localStorage.getItem('adaya_token') || ''; if (!t) return false; API.token = t; this.uid = uidDari(t); return !!this.uid; } catch (e) { return false; }
    },
    simpan: function (token, me) { API.token = token; this.uid = uidDari(token); this.me = me; try { localStorage.setItem('adaya_token', token); } catch (e) { } },
    simpanToken: function (t) { API.token = t; try { localStorage.setItem('adaya_token', t); } catch (e) { } },
    hapus: function () {
      Data.hapusSemua();
      try { localStorage.removeItem('adaya_token'); sessionStorage.removeItem('boot_' + this.uid); Object.keys(sessionStorage).forEach(function (k) { if (/^(swr_|hst_)/.test(k)) sessionStorage.removeItem(k); }); } catch (e) { }
      API.token = ''; this.uid = ''; this.me = null; this.boot = null;
    },
    berakhir: function (pesan) {
      if (!this.uid && !API.token) return;
      this.hapus();
      if (W.App) W.App.keLogin(pesan || 'Sesi berakhir. Silakan masuk kembali.');
    },
    bootTersimpan: function () { try { return JSON.parse(sessionStorage.getItem('boot_' + this.uid) || 'null'); } catch (e) { return null; } },
    terapkanBoot: function (b) { this.boot = b; this.me = b.me; try { sessionStorage.setItem('boot_' + this.uid, JSON.stringify(b)); } catch (e) { } },
    muatBoot: function (tambahan) {
      return API.panggil('auth.boot', {}, { lengkap: true, sesudah: tambahan && tambahan.length ? tambahan : undefined }).then(function (res) {
        Sesi.terapkanBoot(res.data); if (res.sesudah) Data.isi(tambahan, res.sesudah); return res.data;
      });
    }
  };
  function uidDari(t) {
    try { var b = String(t).split('.')[0].replace(/-/g, '+').replace(/_/g, '/'); while (b.length % 4) b += '='; return JSON.parse(atob(b)).u || ''; } catch (e) { return ''; }
  }
  W.Sesi = Sesi;
})(window);
