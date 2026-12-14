// iupp.me visitor counter: country-level only, no raw IP stored.
// Joe's own devices opt out once via https://iupp.me/?me=1 (undo with ?me=0).
(function () {
  try {
    if (location.hostname !== 'iupp.me') return;
    var q = new URLSearchParams(location.search);
    if (q.get('me') === '1') localStorage.setItem('iupp-no-count', '1');
    if (q.get('me') === '0') localStorage.removeItem('iupp-no-count');
    if (q.has('me')) {
      q.delete('me');
      var clean = location.pathname + (q.toString() ? '?' + q.toString() : '') + location.hash;
      history.replaceState(null, '', clean);
    }
    if (localStorage.getItem('iupp-no-count')) return;
    if (navigator.doNotTrack === '1') return;
    var page = location.pathname;
    if (page === '/blog/hello/') page = '/blog/';
    var key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9pcmFycGVqb2hrYmlkbHJrd3Z4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcwMzg5MzYsImV4cCI6MjExMjYxNDkzNn0.MfW0f73P8nlQREYV94LfC1VerKBOdfQNmO1i22J4EmA';
    fetch('https://oirarpejohkbidlrkwvx.supabase.co/functions/v1/count-visit', {
      method: 'POST',
      headers: { 'apikey': key, 'Authorization': 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ page: page }),
      keepalive: true
    }).catch(function () {});
  } catch (e) { /* counting must never break the page */ }
})();
