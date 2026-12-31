// camocoin.org/pay#camo:<address>?tx_amount=..&tx_description=..
// Everything after '#' stays in the browser (never sent to the server). No network requests are made here.
// Ghillie encodes the whole link once more (pay#camo%3A..): that layer comes off first, then each value is decoded once.
// A link that can't be read, or says something twice, is refused: Ghillie would refuse it too.
(function () {
  var $ = function (id) { return document.getElementById(id); };
  function read(hash) {
    if (!/^camo:[^?]*(\?|$)/.test(hash) || (hash.indexOf('?') < 0 && /%3f/i.test(hash))) hash = decodeURIComponent(hash);
    var m = /^camo:(?:\/\/)?([CDKLQ](?:[1-9A-HJ-NP-Za-km-z]{94}|[1-9A-HJ-NP-Za-km-z]{96}|[1-9A-HJ-NP-Za-km-z]{105}|[1-9A-HJ-NP-Za-km-z]{107}))(?:\?(.*))?$/.exec(hash);
    if (!m) return null;
    var params = Object.create(null), ok = true;
    (m[2] || '').split('&').forEach(function (kv) {
      if (!kv) return;
      var i = kv.indexOf('='), k = kv.slice(0, i);
      if (i < 1 || k in params) { ok = false; return; }
      params[k] = decodeURIComponent(kv.slice(i + 1).replace(/\+/g, ' '));
    });
    if ('tx_amount' in params && !/^\d{1,8}(\.\d{1,12})?$/.test(params.tx_amount)) ok = false;
    return ok ? { addr: m[1], amt: params.tx_amount, note: Array.from(params.tx_description || '').slice(0, 60).join('') } : null;
  }
  var r = null;
  try { r = read((location.hash || '').slice(1)); } catch (e) { /* a broken %-code: the link is damaged */ }
  if (!r) { $('bad').hidden = false; return; }
  $('amt').textContent = r.amt || 'Any amount';
  if (!r.amt) document.querySelector('.pay-unit').hidden = true;
  if (r.note) { $('note').textContent = 'For: ' + r.note; $('note').hidden = false; }
  $('addr').textContent = r.addr;
  var q = [];
  if (r.amt) q.push('tx_amount=' + r.amt);
  if (r.note) q.push('tx_description=' + encodeURIComponent(r.note));
  $('open').href = 'camo:' + r.addr + (q.length ? '?' + q.join('&') : '');
  $('copy').addEventListener('click', function () {
    navigator.clipboard.writeText(r.addr).then(function () { $('copied').hidden = false; });
  });
  $('req').hidden = false;
})();
