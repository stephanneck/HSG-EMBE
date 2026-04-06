/* EMBE Session Tools — Shared Utilities */

const EMBE = {
  get(key) {
    try { return JSON.parse(localStorage.getItem('embe_' + key)); }
    catch { return null; }
  },
  set(key, value) {
    try { localStorage.setItem('embe_' + key, JSON.stringify(value)); }
    catch { /* storage unavailable */ }
  },
  getParticipantId() {
    let id = localStorage.getItem('embe_pid');
    if (!id) {
      id = crypto.randomUUID ? crypto.randomUUID() :
        'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
          var r = Math.random() * 16 | 0;
          return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
        });
      localStorage.setItem('embe_pid', id);
    }
    return id;
  },
  getProgress() {
    return {
      einstieg: !!this.get('entry_point'),
      diagnose: !!this.get('diagnose'),
      muster: !!this.get('muster'),
      montag: !!this.get('montag')
    };
  },
  getSessionId(fallback) {
    var params = new URLSearchParams(window.location.search);
    return params.get('session') || fallback || 'hsg-2026-03-19';
  },
  _sessionQuery: function() {
    var params = new URLSearchParams(window.location.search);
    var sid = params.get('session');
    return sid ? '?session=' + encodeURIComponent(sid) : '';
  },
  initSupabase: function() {
    if (window.__SB_OFFLINE || typeof SUPABASE_URL === 'undefined' || typeof supabase === 'undefined') {
      return null;
    }
    try {
      return supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    } catch(e) {
      return null;
    }
  }
};

function renderNavBar(currentId) {
  var q = EMBE._sessionQuery();
  var items = [
    { id: 'hub', label: 'Hub', href: 'index.html' + q },
    { id: 'einstieg', label: 'Einstiegspunkte', href: '00_einstiegspunkte.html' + q },
    { id: 'diagnose', label: 'Diagnose Map', href: '01_diagnose_map.html' + q },
    { id: 'muster', label: 'Muster-Check', href: '02_muster_check.html' + q },
    { id: 'montag', label: 'Montag-Plan', href: '03_montag_plan.html' + q }
  ];

  var style = document.createElement('style');
  style.textContent =
    '#embe-nav{display:flex;background:#2c2c2c;padding:0;overflow-x:auto;-webkit-overflow-scrolling:touch}' +
    '#embe-nav a{padding:10px 16px;color:rgba(255,255,255,.6);text-decoration:none;font-size:.8rem;font-weight:600;white-space:nowrap;border-bottom:3px solid transparent;transition:all .15s;font-family:"Segoe UI",Arial,sans-serif}' +
    '#embe-nav a:hover{color:#fff;background:rgba(255,255,255,.06)}' +
    '#embe-nav a.active{color:#fff;border-bottom-color:#fff}' +
    '#embe-nav .done::after{content:"\\2713";margin-left:5px;color:#399477;font-weight:800}';
  document.head.appendChild(style);

  var nav = document.createElement('nav');
  nav.id = 'embe-nav';
  var progress = EMBE.getProgress();

  nav.innerHTML = items.map(function(item) {
    var cls = [];
    if (item.id === currentId) cls.push('active');
    if (progress[item.id]) cls.push('done');
    return '<a href="' + item.href + '"' + (cls.length ? ' class="' + cls.join(' ') + '"' : '') + '>' + item.label + '</a>';
  }).join('');

  document.body.insertBefore(nav, document.body.firstChild);
}
