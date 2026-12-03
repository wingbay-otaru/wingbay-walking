// 画面に表示する文言の辞書。
// 言語を追加・修正したいときは、このファイルだけを編集してください。
//
// 対応言語は日本語(ja)と英語(en)のみ。言語を増やすときは、ここに辞書を追加したうえで、
// start.html と goal.html の言語選択（select）にも選択肢を足してください。

window.WB_DICT = {
  ja: {
    start_checking: '確認しています…',
    opening_browser: 'ブラウザで開き直しています…\n画面が切り替わらない場合は、スマートフォン本体の「カメラ」アプリでQRコードを読み取ってください。',
    start_new: '開始しました！（{time}）\n好きなコースを歩いて、コース地点のQRコードを読み取ってください。',
    start_already: '本日はすでに {time} に開始済みです。\n好きなコースを歩いて、コース地点のQRコードを読み取ってください。',
    start_token_expired: 'この画面のQRコードは有効期限が切れています。\nインフォメーションのタブレットに表示されているQRコードを、カメラでもう一度読み取ってください。（この画面を再読み込みしても進みません）',
    start_disabled: '本日はウォーキングの受付を休止しています。インフォメーションにお尋ねください。',
    start_error: '通信に失敗しました。電波の良い場所でもう一度お試しください。',
    finish_success: '{course} 達成しました！おめでとうございます🎉\n下のボタンからポイントを受け取ってください。',
    finish_button: 'ポイントを受け取る',
    point_taking: '受け取っています…',
    point_already_taken: '本日のポイントは受け取り済みです。また明日お越しください！',
    point_error: 'ポイントの受け取りに失敗しました。電波の良い場所でもう一度お試しください。',
    finish_already_completed: '本日はすでに達成済みです。また明日お越しください！',
    finish_too_fast: '{course}の最短所要時間は{min}分です。あと{remain}分ほど歩いてから、インフォメーションのQRコードをもう一度読み取ってください。',
    finish_too_slow: '開始から時間が経ちすぎています。インフォメーションで開始QRコードを読み取り直してください。',
    goal_checking: '確認しています…',
    turn_success: '{course}のコース地点を通過しました！\nインフォメーションに戻って、最初と同じQRコードをもう一度読み取ってください。',
    turn_already_turned: 'すでに{course}のコース地点を通過済みです。\nインフォメーションに戻って、最初と同じQRコードを読み取ってください。',
    turn_not_started: '先にインフォメーションの開始QRコードを読み取ってから、コースを歩いてください。\n（別のアプリ・ブラウザで読み取った場合もこの表示になります）',
    turn_already_done: '本日はすでに達成済みです。また明日お越しください！',
    turn_bad_course: 'コースの情報が正しく読み取れませんでした。QRコードを読み取り直してください。',
    turn_disabled: '本日はウォーキングの受付を休止しています。インフォメーションにお尋ねください。',
    turn_error: '通信に失敗しました。電波の良い場所でもう一度お試しください。',
    kiosk_reconnecting: '再接続中…',
    device_no: '番号',
    lang_label: '言語',
    // ---- 新方式（ページ内のカメラで読み取る・練習環境で検証中） ----
    practice_badge: '練習環境（本番ではありません・テスト中も本物のポイントが付きます）',
    step_start: 'スタート',
    step_checkpoint: 'チェックポイント',
    step_goal: 'ゴール',
    sess_started: '開始しました（{time}）',
    sess_elapsed: '開始から {min} 分',
    sess_guide_first: '📷 次からは、この画面の下の「QRコードを読み取る」ボタンで読み取ってください。\nスマートフォンのカメラアプリを開く必要はありません。',
    sess_next_checkpoint: 'コースのチェックポイントに着いたら、下のボタンを押して、掲示のQRコードを読み取ってください。',
    sess_turned: '{course}のチェックポイントを通過しました！（{time}）',
    sess_next_info: 'インフォメーションに戻ったら、下のボタンを押して、タブレットのQRコードを読み取ってください。',
    sess_keep_open: 'この画面は閉じないでください。\n閉じてしまった場合は、Safari（またはChrome）の履歴から、この画面を開き直すと続きから再開できます。',
    sess_done: 'ポイントは受け取り済みです。ご参加ありがとうございました！',
    sess_bad: 'この画面は使えなくなりました（日付が変わった等）。\nインフォメーションのQRコードを、スマートフォンのカメラで読み取ってください。',
    scan_button: '📷 QRコードを読み取る',
    scan_hint: 'QRコードを枠の中に写してください',
    scan_close: '閉じる',
    scan_sending: '確認しています…',
    scan_not_ours: 'ウォーキング用のQRコードではありませんでした。\nチェックポイントの掲示か、インフォメーションのタブレットのQRコードを読み取ってください。',
    scan_denied: 'カメラの使用が許可されませんでした。\nもう一度ボタンを押して「許可」を選ぶか、スマートフォンの「カメラ」アプリでQRコードを読み取っても参加できます。',
    scan_unavailable: 'この画面ではカメラを起動できませんでした。\nスマートフォンの「カメラ」アプリでQRコードを読み取っても参加できます。',
    scan_info_before_turn: 'これはインフォメーションのQRコードです。\n先にコースのチェックポイントでQRコードを読み取ってください。',
    practice_reset: '【練習用】最初からやり直す',
    practice_reset_confirm: '練習の記録を消して、最初からやり直しますか？（このスマホは「はじめてのお客様」になります）',
    practice_reset_done: 'やり直しの準備ができました。\nタブレットのQRコードを、スマートフォンの「カメラ」アプリで読み取ってください。'
  },
  en: {
    start_checking: 'Checking...',
    opening_browser: "Reopening in your browser...\nIf nothing happens, please scan the QR code with your phone's standard Camera app.",
    start_new: 'Started! ({time})\nPlease walk your chosen course and scan the QR code at the turnaround point.',
    start_already: 'You already started today at {time}.\nPlease walk your chosen course and scan the QR code at the turnaround point.',
    start_token_expired: 'This QR code has expired.\nPlease scan the QR code shown on the tablet at the information counter again with your camera. (Reloading this page will not help.)',
    start_disabled: 'Walking check-in is currently paused. Please ask at the information counter.',
    start_error: 'Connection failed. Please try again where the signal is stronger.',
    finish_success: 'Course {course} complete! Congratulations🎉\nTap the button below to receive your point.',
    finish_button: 'Get my point',
    point_taking: 'Getting your points...',
    point_already_taken: "You have already received today's points. Please come again tomorrow!",
    point_error: 'Could not get your points. Please try again where the signal is better.',
    finish_already_completed: "You have already completed today's walk. Please come again tomorrow!",
    finish_too_fast: 'The minimum time for {course} is {min} minutes. Please keep walking for about {remain} more minutes, then scan the information QR code again.',
    finish_too_slow: 'Too much time has passed since you started. Please scan the start QR code again at the information counter.',
    goal_checking: 'Checking...',
    turn_success: 'You passed the turnaround point for course {course}!\nPlease go back to the information counter and scan the same QR code again.',
    turn_already_turned: 'You already passed the turnaround point for course {course}.\nPlease go back to the information counter and scan the same QR code again.',
    turn_not_started: 'Please scan the start QR code at the information counter first, then walk the course.\n(This also appears if you scanned with a different app/browser.)',
    turn_already_done: "You have already completed today's walk. Please come again tomorrow!",
    turn_bad_course: 'The course information could not be read. Please scan the QR code again.',
    turn_disabled: 'Walking check-in is currently paused. Please ask at the information counter.',
    turn_error: 'Connection failed. Please try again where the signal is stronger.',
    kiosk_reconnecting: 'Reconnecting...',
    device_no: 'No.',
    lang_label: 'Language',
    practice_badge: 'PRACTICE environment (not live — no LINE points)',
    step_start: 'Start',
    step_checkpoint: 'Checkpoint',
    step_goal: 'Goal',
    sess_started: 'Started ({time})',
    sess_elapsed: '{min} min since start',
    sess_guide_first: '📷 From now on, use the "Scan QR code" button at the bottom of this screen.\nYou do not need to open your camera app.',
    sess_next_checkpoint: 'When you reach the checkpoint on your course, tap the button below and scan the QR code on the sign.',
    sess_turned: 'You passed the checkpoint for {course}! ({time})',
    sess_next_info: 'When you are back at the information counter, tap the button below and scan the QR code on the tablet.',
    sess_keep_open: 'Please keep this screen open.\nIf you close it, reopen this page from your Safari (or Chrome) history to continue.',
    sess_done: 'You have received your point. Thank you for joining!',
    sess_bad: 'This screen can no longer be used (for example, the date has changed).\nPlease scan the QR code at the information counter with your camera.',
    scan_button: '📷 Scan QR code',
    scan_hint: 'Fit the QR code inside the frame',
    scan_close: 'Close',
    scan_sending: 'Checking...',
    scan_not_ours: 'This is not a walking QR code.\nPlease scan the checkpoint sign or the QR code on the information tablet.',
    scan_denied: 'Camera access was not allowed.\nTap the button again and choose "Allow", or scan the QR code with your camera app instead.',
    scan_unavailable: 'The camera could not be started on this screen.\nYou can still join by scanning the QR code with your camera app.',
    scan_info_before_turn: 'This is the information QR code.\nPlease scan the QR code at your course checkpoint first.',
    practice_reset: '[Practice] Start over',
    practice_reset_confirm: 'Delete the practice record and start over? (This phone will be treated as a new visitor.)',
    practice_reset_done: 'Ready to start over.\nPlease scan the QR code on the tablet with your camera app.'
  }
};

function t(key, vars) {
  var lang = 'ja';
  try { lang = localStorage.getItem('wb_lang') || 'ja'; } catch (e) {}
  var dict = window.WB_DICT[lang] || window.WB_DICT.ja;
  var str = dict[key] || window.WB_DICT.ja[key] || key;
  if (vars) {
    Object.keys(vars).forEach(function (k) {
      str = str.split('{' + k + '}').join(vars[k]);
    });
  }
  return str;
}

// サーバーの応答（reasonコード）を、選択中の言語の文言に変換する。
// サーバーが返す message はログ用の日本語そのままなので、画面表示には使わない。

// インフォメーションのQR（start.html）は、1回目は「開始」、2回目（折り返し済みの場合）は
// 「ゴール判定」として扱う。json.phase が 'finish' のときはゴール判定の結果。
function renderStartMessage(json) {
  if (json.ok) {
    if (json.phase === 'finish') {
      return t('finish_success', { course: json.courseName });
    }
    return json.alreadyStarted
      ? t('start_already', { time: json.startedAt })
      : t('start_new', { time: json.startedAt });
  }
  switch (json.reason) {
    case 'disabled': return t('start_disabled');
    case 'token_expired': return t('start_token_expired');
    case 'already_completed': return t('finish_already_completed');
    case 'too_fast': return t('finish_too_fast', {
      course: json.courseName, min: json.minMinutes, remain: json.remainMinutes
    });
    case 'too_slow': return t('finish_too_slow');
    default: return t('start_error');
  }
}

// 折り返し地点の固定QR（goal.html）を読んだときの表示。
// ここではポイントは出ず、折り返し通過の確認とインフォメーションへの案内のみ。
function renderGoalMessage(json) {
  if (json.ok) {
    return json.alreadyTurned
      ? t('turn_already_turned', { course: json.courseName })
      : t('turn_success', { course: json.courseName });
  }
  switch (json.reason) {
    case 'disabled': return t('turn_disabled');
    case 'not_started': return t('turn_not_started');
    case 'already_completed': return t('turn_already_done');
    case 'bad_course': return t('turn_bad_course');
    default: return t('turn_error');
  }
}
