// ウイングベイウォーキング 練習環境（保存場所の実験用）
// 本番の画面・サーバー・記録には一切さわらない。
// 本番の番号（wb_device_id / wb_did）は「読むだけ」で、書き換えない。
// 実験用の番号は別の名前（wb_lab_id / wb_lab / IndexedDB の wb_lab）に保存する。
//
// 比べる方式（URLの m= で切り替える）
//   base … 今の本番と同じ（localStorage と Cookie の2か所）
//   idb  … 保存先を3か所にする（localStorage・Cookie・IndexedDB）
//   hop  … 開いた画面から、iPhoneはSafari本体・AndroidはChrome本体で開き直させてから、3か所に保存
(function (global) {
  var VERSION = 'lab-2026-12-01a';
  var LS_KEY = 'wb_lab_id';
  var CK_NAME = 'wb_lab';
  var DB_NAME = 'wb_lab';
  var DB_STORE = 'kv';

  function validId(id) {
    return typeof id === 'string' && /^[A-Za-z0-9-]{8,64}$/.test(id);
  }

  function newId() {
    if (global.crypto && typeof global.crypto.randomUUID === 'function') return global.crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      var r = (Math.random() * 16) | 0;
      return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
    });
  }

  // ---- 読む（書き換える前の状態をそのまま記録するため、読むだけの関数に分けている） ----
  function readLS(key) {
    try {
      var v = global.localStorage.getItem(key || LS_KEY) || '';
      return { ok: true, v: validId(v) ? v : '', raw: v ? 'あり' : 'なし' };
    } catch (e) {
      return { ok: false, v: '', err: String((e && e.name) || e) };
    }
  }

  function readCookie(name) {
    try {
      var re = new RegExp('(?:^|;\\s*)' + (name || CK_NAME) + '=([A-Za-z0-9-]{8,64})(?=;|$)', 'g');
      var all = [], m;
      var src = String(global.document.cookie || '');
      while ((m = re.exec(src))) all.push(m[1]);
      return { ok: true, v: all[0] || '', count: all.length };
    } catch (e) {
      return { ok: false, v: '', count: 0, err: String((e && e.name) || e) };
    }
  }

  function withTimeout(p, ms, fallback) {
    return new Promise(function (resolve) {
      var done = false;
      var t = setTimeout(function () { if (!done) { done = true; resolve(fallback); } }, ms);
      p.then(function (v) { if (!done) { done = true; clearTimeout(t); resolve(v); } },
        function (e) { if (!done) { done = true; clearTimeout(t); resolve({ ok: false, v: '', err: String((e && e.name) || e) }); } });
    });
  }

  function openDb() {
    return new Promise(function (resolve, reject) {
      if (!global.indexedDB) { reject(new Error('no_indexeddb')); return; }
      var req = global.indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = function () { req.result.createObjectStore(DB_STORE); };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error || new Error('open_error')); };
      req.onblocked = function () { reject(new Error('blocked')); };
    });
  }

  function readIDB() {
    return withTimeout(openDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(DB_STORE, 'readonly');
        var r = tx.objectStore(DB_STORE).get('id');
        r.onsuccess = function () { var v = r.result || ''; resolve({ ok: true, v: validId(v) ? v : '' }); };
        r.onerror = function () { reject(r.error); };
      });
    }), 1500, { ok: false, v: '', err: 'timeout' });
  }

  // ---- 書く（書いたあと読み直して、本当に入ったかまで確かめる） ----
  function writeLS(id) {
    try {
      global.localStorage.setItem(LS_KEY, id);
      return global.localStorage.getItem(LS_KEY) === id;
    } catch (e) {
      return false;
    }
  }

  function writeCookie(id) {
    try {
      global.document.cookie = CK_NAME + '=' + id + '; max-age=34560000; path=/; SameSite=Lax; Secure';
      return readCookie().v === id;
    } catch (e) {
      return false;
    }
  }

  function writeIDB(id) {
    return withTimeout(openDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(DB_STORE, 'readwrite');
        tx.objectStore(DB_STORE).put(id, 'id');
        tx.oncomplete = function () { resolve(true); };
        tx.onerror = function () { reject(tx.error); };
      });
    }), 1500, false).then(function (v) { return v === true; });
  }

  /**
   * どの保存先の番号を使うかを決める（新しく作るのは、全部を確かめて全部空のときだけ）。
   * 読み取りに失敗した保存先は「空」とは数えない（失敗＝分からない）。
   */
  function decide(ls, ck, idb) {
    var id = ls.v || ck.v || idb.v || '';
    var from = ls.v ? 'localStorage' : ck.v ? 'cookie' : idb.v ? 'indexedDB' : 'new';
    var distinct = {};
    [ls.v, ck.v, idb.v].forEach(function (v) { if (v) distinct[v] = true; });
    var conflict = Object.keys(distinct).length > 1;
    if (!id) id = newId();
    return { id: id, from: from, conflict: conflict };
  }

  function platformOf(ua) {
    ua = String(ua || '');
    return {
      inLine: /\sLine\//.test(ua),
      ios: /iPhone|iPad|iPod/.test(ua),
      android: /Android/.test(ua),
      iosChrome: /CriOS/.test(ua),
      androidWebView: /; wv\)/.test(ua)
    };
  }

  /**
   * 開き直し先のURLを作る。開き直したあとは hop=1 が付くので、二度は開き直さない（無限に繰り返さない）。
   * 戻り値が '' のときは開き直さない。
   */
  function hopTarget(href, ua) {
    var url = new URL(href);
    if (url.searchParams.get('hop') === '1') return '';
    var p = platformOf(ua);
    url.searchParams.set('hop', '1');
    if (p.inLine) {
      url.searchParams.set('openExternalBrowser', '1');
      return url.toString();
    }
    if (p.ios) {
      // Safari本体を指定して開く（Appleの公式な仕組みではない。動くかを実機で確かめる）
      return 'x-safari-' + url.toString();
    }
    if (p.android) {
      // Chrome本体を指定して開く。Chromeが無い端末では、普通のURLとして開く
      var noScheme = url.toString().replace(/^https:\/\//, '');
      return 'intent://' + noScheme + '#Intent;scheme=https;package=com.android.chrome;' +
        'S.browser_fallback_url=' + encodeURIComponent(url.toString()) + ';end';
    }
    return '';
  }

  /**
   * 「このサイトの記録を消さないで」の状態（navigator.storage）。返事が来ない環境があるので時間を区切る。
   * ask が true のときは、まだ許可されていなければ申請もする（ブラウザが黙って判断し、画面は出ない）。
   */
  function persistState(ask) {
    var st = global.navigator && global.navigator.storage;
    if (!st || !st.persisted) return Promise.resolve('非対応');
    return withTimeout(st.persisted().then(function (p) {
      if (p || !ask || !st.persist) return String(p);
      return st.persist().then(function (g) { return 'false → 申請:' + g; });
    }), 1500, '応答なし');
  }

  /** 画面の種類を見分ける手がかり（どれも決め手にはならないので、記録して比べる）。 */
  function contextHints() {
    var nav = global.navigator || {};
    var perf = global.performance && global.performance.getEntriesByType
      ? global.performance.getEntriesByType('navigation')[0] : null;
    var ref = '';
    try { ref = global.document.referrer ? new URL(global.document.referrer).origin : ''; } catch (e) {}
    return {
      historyLength: global.history ? global.history.length : '',
      referrer: ref,
      standalone: nav.standalone === undefined ? 'undefined' : String(nav.standalone),
      navType: perf ? perf.type : '',
      screen: (global.screen ? global.screen.width + 'x' + global.screen.height : '') +
        ' / ' + global.innerWidth + 'x' + global.innerHeight + ' / ' + global.outerWidth + 'x' + global.outerHeight,
      opener: global.opener ? 'あり' : 'なし'
    };
  }

  global.WBLab = {
    VERSION: VERSION, validId: validId, newId: newId, readLS: readLS, readCookie: readCookie,
    readIDB: readIDB, writeLS: writeLS, writeCookie: writeCookie, writeIDB: writeIDB,
    decide: decide, platformOf: platformOf, hopTarget: hopTarget, contextHints: contextHints,
    persistState: persistState
  };
})(typeof window !== 'undefined' ? window : this);
