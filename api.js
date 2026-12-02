/*
 * 現場管理:データ送受信の設定
 * API_URL には Apps Script の「ウェブアプリ」のURL(…/exec)を入れます。
 */
var API_URL = 'https://script.google.com/macros/s/AKfycbxpyI50m6FUh3huKc95TOaePjX015njadpTMdf4qAmDj3jsqVgYDSz1B_jVqSh4B5-qow/exec';

/*
 * 画面のコードは Apps Script の google.script.run と同じ書き方で動くので、
 * ここで同じ形の呼び出しを fetch に置き換える。
 * Cookie は送らない(credentials: 'omit')ので、Googleのログイン状態に関係なく動く。
 */
(function () {
  function call(fn, args, ok, ng) {
    var fail = function (msg) { if (ng) ng(new Error(msg)); };
    fetch(API_URL, {
      method: 'POST',
      credentials: 'omit',
      redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ fn: fn, args: args })
    }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (j) {
      if (j && j.ok) { if (ok) ok(j.result); }
      else fail((j && j.error) || 'エラーが起きました');
    }).catch(function () {
      fail('通信できませんでした。電波の良い所でもう一度お試しください');
    });
  }
  function runner(ok, ng) {
    return new Proxy({}, {
      get: function (_, name) {
        if (name === 'withSuccessHandler') return function (f) { return runner(f, ng); };
        if (name === 'withFailureHandler') return function (f) { return runner(ok, f); };
        return function () { call(String(name), Array.prototype.slice.call(arguments), ok, ng); };
      }
    });
  }
  window.google = { script: { run: runner() } };
})();
