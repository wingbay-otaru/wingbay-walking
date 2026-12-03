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
//
// ---- Safari本体・Chrome本体で開き直す（2026-12-01追加） ----
// iPhoneのコントロールセンターの「コードスキャナー」などで読むと、Safariそっくりの別の画面で開き、
// そこは読み取りのたびに保存が空になる（練習環境で確認）。ブラウザ情報ではSafari本体と見分けられないため、
// 1回だけ、iPhoneはSafari本体（x-safari-https://）、AndroidはChrome本体（intent://）で開き直させる。
// 開き直したあとは hop=1 が付くので、二度は開き直さない。
// 開き直せない環境では、少し待ってから（iPhone 8秒・Android 4秒）hop=1 を付けてその場で読み込み直し、今までどおり続ける。
// 自分で選んで使っている別のブラウザ（iPhoneのChrome等、AndroidのSamsungインターネット等）は、
// 毎回同じブラウザで開くので、開き直さない。
function wbHopTarget_(href, ua) {
  var url = new URL(href);
  ua = String(ua || '');
  // 新方式（2026-12）：参加証（s）の画面は、保存場所に関係なく続けられるので開き直さない。
  // ここで開き直すと、再読み込みや履歴から開いたときに毎回 数秒待たされてしまう。
  if (url.searchParams.get('s')) return null;
  var hop = url.searchParams.get('hop');
  if (hop === '2') return null;   // LINEのあと、さらにSafari本体で開き直した画面（これ以上は開き直さない）
  if (hop === '1') {
    // 2026-12-01追加：iPhoneでLINEから外のブラウザに移った画面が、Safari本体ではなく
    // 保存が残らない画面（LINEが呼び出すSafari型の画面など）になるお客様がいた（記録 h=L id=new で確認）。
    // そこで、LINEから来たiPhoneのSafari型の画面は、もう一度だけSafari本体で開き直す（hop=2）。
    // iPhoneのChrome等や、LINEが応じずLINEの中で開いた場合は、今までどおりそのまま続ける。
    if (url.searchParams.get('openExternalBrowser') === '1' && /iPhone|iPod/.test(ua) &&
        !/\sLine\//.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|YaBrowser/.test(ua)) {
      url.searchParams.set('hop', '2');
      var again = url.toString();
      return { url: 'x-safari-' + again, fallback: wbWithFb_(again), wait: 8000 };
    }
    return null;
  }
  if (/\sLine\//.test(ua)) {
    // LINEが応じなかった場合（openExternalBrowser=1 が付いたままLINEの中で開いた）は、そのまま続ける
    if (url.searchParams.get('openExternalBrowser') === '1') return null;
    url.searchParams.set('openExternalBrowser', '1');
    url.searchParams.set('hop', '1');
    return { url: url.toString(), line: true };
  }
  url.searchParams.set('hop', '1');
  var plain = url.toString();
  if (/iPhone|iPod/.test(ua)) {
    if (/CriOS|FxiOS|EdgiOS|OPiOS|YaBrowser/.test(ua)) return null;
    // コードスキャナーでは「Safariで開きますか」が出るので、押すまでの時間を長めに待つ
    return { url: 'x-safari-' + plain, fallback: wbWithFb_(plain), wait: 8000 };
  }
  if (/Android/.test(ua)) {
    if (/SamsungBrowser|Firefox|EdgA|OPR|YaBrowser|UCBrowser|HuaweiBrowser|MiuiBrowser|Brave/.test(ua)) return null;
    return {
      url: 'intent://' + plain.replace(/^https:\/\//, '') + '#Intent;scheme=https;package=com.android.chrome;' +
        'S.browser_fallback_url=' + encodeURIComponent(plain) + ';end',
      fallback: wbWithFb_(plain),
      wait: 4000
    };
  }
  return null;
}

// 2026-12-01追加（原因調べ）：開き直せずに、待ったあとその場で続けた画面には fb=1 を付ける
function wbWithFb_(href) {
  var u = new URL(href);
  u.searchParams.set('fb', '1');
  return u.toString();
}

window.__wbLeaving = (function () {
  try {
    var target = wbHopTarget_(window.location.href, navigator.userAgent || '');
    if (!target) return false;
    if (target.line) {
      window.location.replace(target.url);
      return true;
    }
    window.location.href = target.url;
    // 開き直せなかった（この画面がそのまま見えている）ときは、hop=1 を付けてこの場で続ける
    setTimeout(function () {
      try {
        if (document.visibilityState === 'visible') window.location.replace(target.fallback);
      } catch (e) {}
    }, target.wait);
    return true;
  } catch (e) {
    return false;
  }
})();

// ブラウザの種類（User-Agent）。サーバーの記録に残し、端末IDが変わったときの原因調べに使う。
//
// 2026-12-01：原因調べのため、ブラウザ情報の前に「どんな画面で開いたか」の手がかりを付ける。
// 例）[wb h=1 id=ls 654/874/874 hl=2 ref=-] Mozilla/5.0 ...
//   h   … 開き直したあとの画面なら1、LINEから来た画面ならL、LINEのあとさらにSafariで開き直した画面ならLS、どれでもなければ0
//   id  … 番号をどこから取り出したか（ls=localStorage、ck=Cookie、new=どちらにも無く新しく作った）
//   数字 … 表示部分の高さ／外枠の高さ／画面の高さ（コードスキャナー等は表示部分が画面いっぱいになる）
//   hl  … このタブの履歴の数、ref … 前の画面のドメイン（無ければ -）
//   （2026-12-01追加）
//   q   … このブラウザが使える保存容量（MB）。プライベート・シークレットモードは極端に小さくなる目安（取れなければ ?）
//   w   … 番号を保存したあと読み直せたか（1=できた、0=できなかった、?=未確認）
//   fb  … 1 なら、Safari本体・Chrome本体へ移れず、待ったあとその場で続けた画面
// 個人を特定する情報は含まない。サーバーの判定には使わない（記録するだけ）。
window.__wbQuota = '?';
try {
  if (navigator.storage && typeof navigator.storage.estimate === 'function') {
    navigator.storage.estimate().then(function (e) {
      if (e && typeof e.quota === 'number') window.__wbQuota = String(Math.round(e.quota / 1048576));
    }, function () {});
  }
} catch (e) {}

function wbContext_() {
  try {
    var p = new URL(window.location.href).searchParams;
    var hp = p.get('hop');
    var h = hp === '2' ? 'LS' : (hp === '1' ? (p.get('openExternalBrowser') === '1' ? 'L' : '1') : '0');
    var ref = '-';
    try { if (document.referrer) ref = new URL(document.referrer).hostname || '-'; } catch (e) {}
    return '[wb h=' + h + ' id=' + (window.__wbIdSrc || '?') + ' ' +
      window.innerHeight + '/' + window.outerHeight + '/' + (window.screen ? window.screen.height : '?') +
      ' hl=' + (window.history ? window.history.length : '?') + ' ref=' + ref +
      ' q=' + (window.__wbQuota || '?') + ' w=' + (window.__wbLsOk || '?') +
      ' fb=' + (p.get('fb') === '1' ? '1' : '0') + '] ';
  } catch (e) {
    return '[wb ?] ';
  }
}

function wbUa_() {
  try {
    return (wbContext_() + String(navigator.userAgent || '')).slice(0, 200);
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
var WB_ID_KEY = 'wb_practice_device_id'; // 練習環境：本番の番号には触れない
var WB_ID_COOKIE = 'wb_pdid'; // 練習環境

function wbValidId_(id) {
  return typeof id === 'string' && /^[A-Za-z0-9-]{8,64}$/.test(id);
}

function wbReadCookieId_() {
  try {
    var m = document.cookie.match(/(?:^|;\s*)wb_pdid=([A-Za-z0-9-]{8,64})(?:;|$)/);
    return m ? m[1] : '';
  } catch (e) {
    return '';
  }
}

function wbWriteCookieId_(id) {
  try {
    // 有効期限は400日（ブラウザが認める上限）。Safariは7日に縮めるが、当日中に使えれば足りる。
    document.cookie = WB_ID_COOKIE + '=' + id +
      '; max-age=34560000; path=/wingbay-walking/practice/; SameSite=Lax; Secure';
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
  // 原因調べ用：その画面で最初に番号を取り出したとき、どこから来たかを覚えておく
  if (!window.__wbIdSrc) window.__wbIdSrc = fromStorage ? 'ls' : (fromCookie ? 'ck' : 'new');

  if (storageOk && fromStorage !== id) {
    try {
      localStorage.setItem(WB_ID_KEY, id);
    } catch (e) {
      // 書けなくてもCookie側に残る
    }
  }
  // 原因調べ用：保存した番号を読み直せるか（記録するだけ）
  if (!window.__wbLsOk) {
    try { window.__wbLsOk = localStorage.getItem(WB_ID_KEY) === id ? '1' : '0'; } catch (e) { window.__wbLsOk = '0'; }
  }
  if (fromCookie !== id) wbWriteCookieId_(id);
  // どちらにも保存できない場合（プライベートブラウズ等）は毎回使い捨てIDになり、
  // 開始とゴールの端末一致判定ができないため「not_started」として扱われる。
  return id;
}
