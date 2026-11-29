// 端末識別用のランダムID（ブラウザの中に保存）
// 開始QRを読んだときとゴールQRを読んだときに「同じ端末か」を判定するために使う。

// ---- LINEの中の画面で開かれたら、普段のブラウザで開き直す（2026-11-29追加） ----
// LINEアプリのQRリーダーやトークのリンクから開くと、LINEの中の画面で表示される。
// そこはSafari・Chromeとは保存場所が別なので、開始と折り返しで別人扱いになってしまう。
// LINEが用意している「openExternalBrowser=1」をアドレスに付けると、
// LINEが普段のブラウザ（iPhoneはSafari、AndroidはChrome等）で開き直してくれる。
// すでに付いているのにLINEの中で開かれている場合（LINEが応じなかった場合）は、
// 開き直しを繰り返さずに、そのまま続ける。
// true のときはこの画面を離れる途中なので、各画面はサーバーへ問い合わせない
// （LINEの中の画面で開始を記録してしまうと、それ自体が別人扱いの原因になるため）。
window.__wbLeaving = (function () {
  try {
    var ua = navigator.userAgent || '';
    if (!/\sLine\//.test(ua)) return false;
    var url = new URL(window.location.href);
    if (url.searchParams.get('openExternalBrowser') === '1') return false;
    url.searchParams.set('openExternalBrowser', '1');
    window.location.replace(url.toString());
    return true;
  } catch (e) {
    return false;
  }
})();

// ブラウザの種類（User-Agent）。サーバーの記録に残し、端末IDが変わったときの原因調べに使う。
function wbUa_() {
  try {
    return String(navigator.userAgent || '').slice(0, 200);
  } catch (e) {
    return '';
  }
}

function wbGenerateUuid_() {
  if (window.crypto && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  // 古いブラウザ向けフォールバック
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    var r = (Math.random() * 16) | 0;
    var v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

// ---- 端末IDは2か所に保存する（2026-11-29追加） ----
// 1か所（localStorage）だけだと、そこが消えたスマホでは読み取るたびに新しいIDになり、
// 開始と折り返しで別人扱いになる。Cookieにも同じIDを保存しておき、
// どちらかが残っていればそれを使い、消えていた方には書き戻す。
var WB_ID_KEY = 'wb_device_id';
var WB_ID_COOKIE = 'wb_did';

function wbValidId_(id) {
  return typeof id === 'string' && /^[A-Za-z0-9-]{8,64}$/.test(id);
}

function wbReadCookieId_() {
  try {
    var m = document.cookie.match(/(?:^|;\s*)wb_did=([A-Za-z0-9-]{8,64})(?:;|$)/);
    return m ? m[1] : '';
  } catch (e) {
    return '';
  }
}

function wbWriteCookieId_(id) {
  try {
    // 有効期限は400日（ブラウザが認める上限）。Safariは7日に縮めるが、当日中に使えれば足りる。
    document.cookie = WB_ID_COOKIE + '=' + id +
      '; max-age=34560000; path=/; SameSite=Lax; Secure';
  } catch (e) {
    // Cookieが使えないスマホでは何もしない（localStorageだけで動く）
  }
}

function getOrCreateDeviceId() {
  var fromStorage = '';
  var storageOk = true;
  try {
    fromStorage = localStorage.getItem(WB_ID_KEY) || '';
  } catch (e) {
    storageOk = false;
  }
  if (!wbValidId_(fromStorage)) fromStorage = '';
  var fromCookie = wbReadCookieId_();

  // これまでどおり localStorage を優先し、無ければCookie、どちらも無ければ新しく作る。
  var id = fromStorage || fromCookie || wbGenerateUuid_();

  if (storageOk && fromStorage !== id) {
    try {
      localStorage.setItem(WB_ID_KEY, id);
    } catch (e) {
      // 書けなくてもCookie側に残る
    }
  }
  if (fromCookie !== id) wbWriteCookieId_(id);
  // どちらにも保存できない場合（プライベートブラウズ等）は毎回使い捨てIDになり、
  // 開始とゴールの端末一致判定ができないため「not_started」として扱われる。
  return id;
}
