// ページ内のカメラでQRコードを読み取る部品（2026-12 新方式・練習環境で検証中）
//
// ・読み取ったQRのページへは移動しない。中身（コース記号やタブレットの合言葉）だけ取り出して、
//   今開いている画面のまま処理する。こうすると、QRを読むたびに別の保存場所で開き直すことがなくなる。
// ・カメラの映像は端末の中だけで処理し、どこにも送らない。
// ・読み取れたら、閉じたら、画面が裏に回ったら、必ずカメラを止める（電池とプライバシーのため）。
// ・ブラウザ標準の読み取り機能（BarcodeDetector：主にAndroidのChrome）があればそれを使い、
//   無ければ jsQR（Apache-2.0、assets/jsQR.js）を必要になった時だけ読み込んで使う。

/**
 * 読み取った文字列が、このウォーキングのQRかを厳しく確かめる。
 * ・チェックポイント（印刷済み）: https://wingbay-otaru.github.io/wingbay-walking/goal.html?c=A〜C
 * ・インフォメーション（タブレット）: https://wingbay-otaru.github.io/wingbay-walking/start.html?t=12桁
 * 練習環境では practice/ の付いたアドレスも受け付ける。それ以外は null（どこにも移動しない）。
 */
function wbParseWalkingQr_(text) {
  var u;
  try { u = new URL(String(text || '').trim()); } catch (e) { return null; }
  if (u.protocol !== 'https:' || u.hostname !== 'wingbay-otaru.github.io') return null;
  var m = /^\/wingbay-walking\/(?:practice\/)?(goal|start)\.html$/.exec(u.pathname);
  if (!m) return null;
  if (m[1] === 'goal') {
    var c = u.searchParams.get('c') || '';
    return /^[ABC]$/.test(c) ? { type: 'checkpoint', course: c } : null;
  }
  var t = u.searchParams.get('t') || '';
  return /^[0-9a-f]{12}$/.test(t) ? { type: 'info', token: t } : null;
}

window.WbScanner = (function () {
  var overlay = null, video = null, canvas = null, ctx2d = null, hintEl = null, frameEl = null;
  var stream = null, timer = null, detector = null, active = false, onFound = null, onClose = null;
  var texts = {};

  function build() {
    if (overlay) return;
    overlay = document.createElement('div');
    overlay.className = 'wbs-overlay';
    overlay.innerHTML =
      '<video class="wbs-video" playsinline muted autoplay></video>' +
      '<div class="wbs-frame"></div>' +
      '<p class="wbs-hint"></p>' +
      '<button type="button" class="wbs-close"></button>';
    document.body.appendChild(overlay);
    video = overlay.querySelector('video');
    // iPhoneは「音なし・画面内再生」を明示しないと映像が始まらないことがある
    video.muted = true;
    video.setAttribute('muted', '');
    video.setAttribute('playsinline', '');
    frameEl = overlay.querySelector('.wbs-frame');
    hintEl = overlay.querySelector('.wbs-hint');
    overlay.querySelector('.wbs-close').addEventListener('click', function () { close('user'); });
    canvas = document.createElement('canvas');
    ctx2d = canvas.getContext('2d', { willReadFrequently: true });
  }

  function loadJsQr() {
    return new Promise(function (resolve, reject) {
      if (window.jsQR) return resolve();
      var s = document.createElement('script');
      s.src = 'assets/jsQR.js';
      s.onload = function () { window.jsQR ? resolve() : reject(new Error('jsQR')); };
      s.onerror = function () { reject(new Error('jsQR')); };
      document.head.appendChild(s);
    });
  }

  var detectErrors = 0;
  async function prepareDecoder() {
    if (detector) return;                       // ブラウザ標準の読み取りが使える
    if (detector === false) {                   // 前回 jsQR に決めた（読み込みに失敗していたら読み込み直す）
      if (!window.jsQR) await loadJsQr();
      return;
    }
    detector = false;
    try {
      if ('BarcodeDetector' in window) {
        var formats = await window.BarcodeDetector.getSupportedFormats();
        if (formats && formats.indexOf('qr_code') >= 0) {
          detector = new window.BarcodeDetector({ formats: ['qr_code'] });
          return;
        }
      }
    } catch (e) { detector = false; }
    await loadJsQr();
  }

  /** ブラウザ標準の読み取りが、あると言いながら失敗し続ける機種では jsQR に切り替える（Android対策） */
  async function fallBackToJsQr() {
    detector = false;
    try { await loadJsQr(); } catch (e) {}
  }

  function stopCamera() {
    if (timer) { clearTimeout(timer); timer = null; }
    if (stream) {
      stream.getTracks().forEach(function (tr) { try { tr.stop(); } catch (e) {} });
      stream = null;
    }
    if (video) { try { video.pause(); } catch (e) {} video.srcObject = null; }
  }

  function close(reason) {
    var wasActive = active;
    active = false;
    stopCamera();
    if (overlay) overlay.classList.remove('wbs-open', 'wbs-hit');
    document.documentElement.classList.remove('wbs-lock');
    if (wasActive && onClose) onClose(reason);
  }

  async function decodeOnce() {
    if (!video || video.readyState < 2 || !video.videoWidth) return null;
    if (detector) {
      try {
        var codes = await detector.detect(video);
        detectErrors = 0;
        return codes && codes.length ? codes[0].rawValue : null;
      } catch (e) {
        if (++detectErrors >= 3) await fallBackToJsQr();
        return null;
      }
    }
    if (!window.jsQR) return null;
    // 大きすぎる映像は縮めてから解析する（遅い端末でも軽く動くように）
    var scale = Math.min(1, 720 / Math.max(video.videoWidth, video.videoHeight));
    var w = Math.round(video.videoWidth * scale), h = Math.round(video.videoHeight * scale);
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    ctx2d.drawImage(video, 0, 0, w, h);
    var img = ctx2d.getImageData(0, 0, w, h);
    var code = window.jsQR(img.data, w, h, { inversionAttempts: 'dontInvert' });
    return code ? code.data : null;
  }

  async function loop() {
    if (!active) return;
    var found = null;
    try { found = await decodeOnce(); } catch (e) { found = null; }
    if (!active) return;
    if (found) {
      overlay.classList.add('wbs-hit');
      try { if (navigator.vibrate) navigator.vibrate(60); } catch (e) {}
      var cb = onFound;
      setTimeout(function () {
        active = false;
        stopCamera();
        overlay.classList.remove('wbs-open', 'wbs-hit');
        document.documentElement.classList.remove('wbs-lock');
        if (cb) cb(found);
      }, 250);
      return;
    }
    timer = setTimeout(loop, 150);
  }

  /**
   * カメラを開いて読み取りを始める。
   * found(text) … 読み取れたとき（カメラは止めてから呼ぶ）
   * closed(reason) … 読み取らずに閉じたとき（'user' | 'hidden'）
   * failed(kind) … カメラが使えないとき（'denied' | 'unavailable'）
   */
  async function open(opts) {
    texts = opts.texts || {};
    onFound = opts.found; onClose = opts.closed;
    build();
    hintEl.textContent = texts.hint || '';
    overlay.querySelector('.wbs-close').textContent = texts.close || '×';
    if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
      if (opts.failed) opts.failed('unavailable');
      return;
    }
    overlay.classList.add('wbs-open');
    document.documentElement.classList.add('wbs-lock');
    active = true;
    try {
      var decoderReady = prepareDecoder();
      stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } }
      });
      if (!active) { stopCamera(); return; }
      video.srcObject = stream;
      try { await video.play(); } catch (e) {}
      await decoderReady;
      if (!active) { stopCamera(); return; }
      loop();
    } catch (err) {
      active = false;
      stopCamera();
      overlay.classList.remove('wbs-open');
      document.documentElement.classList.remove('wbs-lock');
      var name = err && err.name;
      if (opts.failed) opts.failed(name === 'NotAllowedError' || name === 'SecurityError' ? 'denied' : 'unavailable');
    }
  }

  // 画面が裏に回ったら（別アプリ・画面ロック）、必ずカメラを止める
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden' && active) close('hidden');
  });
  window.addEventListener('pagehide', function () { if (active) close('hidden'); });

  return { open: open, close: close, isOpen: function () { return active; } };
})();
