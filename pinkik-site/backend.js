/* backend.js: подключает Pinkik к Supabase.
   Интерфейс (app.js) написан под небольшой API: window.claude.use('db' | 'room' | 'user').
   Здесь этот API реализован поверх Supabase: база и realtime, онлайн-присутствие, вход.
   Безопасность держится на правилах доступа (RLS) из schema.sql, а не на этом файле. */
(function () {
  var cfg = window.PINKIK_CONFIG || {};
  var $ = function (id) { return document.getElementById(id); };

  if (!cfg.url || !cfg.anonKey || /YOUR_/.test(cfg.url + cfg.anonKey)) {
    $('login').hidden = false;
    $('lform').innerHTML = '<div class="empty">Сайт ещё не настроен. Открой config.js и вставь адрес и ключ проекта Supabase (см. README).</div>';
    return;
  }

  var sb = window.supabase.createClient(cfg.url, cfg.anonKey, { auth: { flowType: 'pkce' } });
  var me = null;
  function fail(r) { if (r.error) throw r.error; return r.data; }

  /* ---------- таблицы <-> документы, которые ждёт app.js ---------- */
  function item(r) { return { id: r.id, kind: r.kind, ref: r.ref, target: r.target, text: r.text, reason: r.reason, at: Number(r.at) }; }
  var T = {
    profiles: { table: 'profiles', toDoc: function (r) { return { id: r.id, data: { handle: r.handle, name: r.name, status: r.status, about: r.about, banner: r.banner, av: r.av, photo: r.photo, at: Date.parse(r.created_at) || 0 } }; } },
    posts: { table: 'posts', toDoc: function (r) { return { id: r.id, data: { from: r.from_id, to: r.to_id, text: r.text, img: r.img, at: Number(r.at) } }; } },
    follows: { table: 'follows', toDoc: function (r) { return { id: r.a + '_' + r.b, data: { a: r.a, b: r.b } }; } },
    likes: { table: 'likes', toDoc: function (r) { return { id: r.post_id + '_' + r.by_id, data: { post: r.post_id, by: r.by_id } }; } },
    gifts: { table: 'gifts', toDoc: function (r) { return { id: r.id, data: { from: r.from_id, to: r.to_id, kind: r.kind, at: Number(r.at) } }; } },
    chat: { table: 'chat', toDoc: function (r) { return { id: r.id, data: { from: r.from_id, text: r.text, at: Number(r.at) } }; } },
    blocks: { table: 'blocks', toDoc: function (r) { return { id: r.a + '_' + r.b, data: { a: r.a, b: r.b } }; } },
    pixels: { table: 'pixels', toDoc: function (r) { return { id: r.x + '_' + r.y, data: { c: r.c, by: r.by_id, at: Number(r.at) } }; } },
    reports: { table: 'reports', build: function (rows) {
      var m = {}; rows.forEach(function (r) { (m[r.from_id] = m[r.from_id] || []).push(item(r)); });
      return Object.keys(m).map(function (k) { return { id: k, data: { list: m[k] } }; });
    } },
    resolved: { table: 'reports', build: function (rows) { return rows.filter(function (r) { return r.resolved; }).map(function (r) { return { id: r.id, data: {} }; }); } }
  };

  function Coll(name) { this.name = name; this.o = null; this.n = null; }
  Coll.prototype.orderBy = function (f, d) { this.o = { f: f, d: d }; return this; };
  Coll.prototype.limit = function (n) { this.n = n; return this; };
  Coll.prototype.onSnapshot = function (cb, err) {
    var self = this, c = T[this.name], timer = null;
    function run() {
      var q = sb.from(c.table).select('*');
      if (self.o) q = q.order(self.o.f, { ascending: self.o.d !== 'desc' });
      if (self.n) q = q.limit(self.n);
      q.then(function (r) {
        var rows = fail(r), docs = c.build ? c.build(rows) : rows.map(c.toDoc);
        cb({ docs: docs.map(function (d) { return { id: d.id, data: function () { return d.data; } }; }) });
      }).catch(function (e) { if (err) err(e); });
    }
    run();
    sb.channel('rt-' + this.name + '-' + Math.random().toString(36).slice(2))
      .on('postgres_changes', { event: '*', schema: 'public', table: c.table }, function () { clearTimeout(timer); timer = setTimeout(run, 150); })
      .subscribe();
  };
  Coll.prototype.add = function (d) {
    var n = this.name, uid = me.id, row;
    if (n === 'posts') row = { from_id: uid, to_id: d.to, text: d.text, img: d.img || '', at: d.at };
    else if (n === 'chat') row = { from_id: uid, text: d.text, at: d.at };
    else if (n === 'gifts') row = { from_id: uid, to_id: d.to, kind: d.kind, at: d.at };
    else return Promise.reject(new Error('unsupported'));
    return sb.from(n).insert(row).select('id').single().then(function (r) { return { id: fail(r).id }; });
  };

  function Doc(path) { var i = path.indexOf('/'); this.col = path.slice(0, i); this.id = path.slice(i + 1); }
  function pair(id) { var i = id.indexOf('_'); return [id.slice(0, i), id.slice(i + 1)]; }
  Doc.prototype.set = function (data) {
    var c = this.col, id = this.id, p;
    if (c === 'profiles') {
      return sb.from('profiles').upsert({ id: id, handle: data.handle, name: data.name, status: data.status, about: data.about, banner: data.banner, av: data.av, photo: data.photo || '' })
        .then(function (r) { if (r.error) throw r.error.code === '23505' ? { taken: true } : r.error; });
    }
    if (c === 'handles') return Promise.resolve();
    if (c === 'pixels') { p = pair(id); return sb.from('pixels').upsert({ x: Number(p[0]), y: Number(p[1]), c: data.c, by_id: me.id, at: data.at }, { onConflict: 'x,y' }).then(fail); }
    if (c === 'likes') { p = pair(id); return sb.from('likes').upsert({ post_id: p[0], by_id: p[1] }, { ignoreDuplicates: true }).then(fail); }
    if (c === 'follows' || c === 'blocks') { p = pair(id); return sb.from(c).upsert({ a: p[0], b: p[1] }, { ignoreDuplicates: true }).then(fail); }
    if (c === 'reports') {
      var rows = (data.list || []).map(function (x) { return { id: x.id, from_id: id, kind: x.kind, ref: x.ref, target: x.target, text: x.text, reason: x.reason, at: x.at }; });
      return sb.from('reports').upsert(rows, { onConflict: 'id', ignoreDuplicates: true }).then(fail);
    }
    if (c === 'resolved') return sb.from('reports').update({ resolved: true }).eq('id', id).then(fail);
    return Promise.reject(new Error('unsupported'));
  };
  Doc.prototype.get = function () {
    var c = this.col, id = this.id;
    if (c === 'handles') return sb.from('profiles').select('id').eq('handle', id).maybeSingle().then(function (r) { var row = fail(r); return { exists: !!row, data: function () { return { uid: row && row.id }; } }; });
    if (c === 'reports') return sb.from('reports').select('*').eq('from_id', id).then(function (r) { var rows = fail(r); return { exists: rows.length > 0, data: function () { return { list: rows.map(item) }; } }; });
    return Promise.reject(new Error('unsupported'));
  };
  Doc.prototype.acquire = function () { return Promise.resolve({ acquired: true }); };
  Doc.prototype.delete = function () {
    var c = this.col, id = this.id, p;
    if (c === 'posts' || c === 'chat') return sb.from(c).delete().eq('id', id).then(fail);
    if (c === 'likes') { p = pair(id); return sb.from('likes').delete().eq('post_id', p[0]).eq('by_id', p[1]).then(fail); }
    if (c === 'follows' || c === 'blocks') { p = pair(id); return sb.from(c).delete().eq('a', p[0]).eq('b', p[1]).then(fail); }
    return Promise.reject(new Error('unsupported'));
  };
  var db = { collection: function (n) { return new Coll(n); }, doc: function (p) { return new Doc(p); } };

  /* ---------- онлайн ---------- */
  var myKey = 'k' + Math.random().toString(36).slice(2, 10), ch = null, peers = [], subs = [], last = { name: 'Гость', at: '' }, ready = false, roomObj = null;
  function roomApi() {
    if (roomObj) return roomObj;
    ch = sb.channel('pinkik-online', { config: { presence: { key: myKey } } });
    ch.on('presence', { event: 'sync' }, function () {
      var st = ch.presenceState(); peers = [];
      Object.keys(st).forEach(function (k) { var m = st[k][st[k].length - 1] || {}; peers.push({ kind: 'viewer', isMe: k === myKey, sameTab: k === myKey, presence: { name: m.name, at: m.at } }); });
      subs.forEach(function (f) { f(); });
    }).subscribe(function (s) { if (s === 'SUBSCRIBED') { ready = true; ch.track(last); } });
    roomObj = {
      presence: function (p) { last = p; return ready ? ch.track(p) : Promise.resolve(); },
      onPeers: function (f) { subs.push(f); },
      peers: function () { return peers; }
    };
    return roomObj;
  }

  /* ---------- пользователь ---------- */
  var user = {
    id: function () { return Promise.resolve(me.id); },
    can: function () { return Promise.resolve(true); },
    canEdit: function () { return sb.from('admins').select('user_id').eq('user_id', me.id).maybeSingle().then(function (r) { return !!r.data; }); }
  };

  /* ---------- запуск ---------- */
  function start() {
    window.claude = { use: function (n) { return Promise.resolve(n === 'db' ? db : n === 'room' ? roomApi() : n === 'user' ? user : null); } };
    var out = document.createElement('button');
    out.type = 'button'; out.className = 'btn'; out.textContent = 'Выйти'; out.title = me.email || '';
    out.addEventListener('click', function () { sb.auth.signOut().then(function () { location.reload(); }); });
    document.querySelector('.hdr').appendChild(out);
    var s = document.createElement('script'); s.src = 'app.js'; document.body.appendChild(s);
  }

  function msg(e) {
    var m = (e && e.message) || '';
    if (/Invalid login/i.test(m)) return 'Неверная почта или пароль.';
    if (/already registered/i.test(m)) return 'Такая почта уже зарегистрирована.';
    if (/Email not confirmed/i.test(m)) return 'Сначала подтверди почту по ссылке из письма.';
    return m || 'Не получилось. Попробуй ещё раз.';
  }
  function showLogin() {
    var mode = 'in', err = $('l-err');
    $('login').hidden = false;
    function setMode(m) {
      mode = m; err.textContent = '';
      $('tab-in').className = m === 'in' ? 'on' : ''; $('tab-up').className = m === 'up' ? 'on' : '';
      $('l-go').textContent = m === 'in' ? 'Войти' : 'Зарегистрироваться';
      $('l-pass').autocomplete = m === 'in' ? 'current-password' : 'new-password';
    }
    $('tab-in').addEventListener('click', function (e) { e.preventDefault(); setMode('in'); });
    $('tab-up').addEventListener('click', function (e) { e.preventDefault(); setMode('up'); });
    $('lform').addEventListener('submit', function (e) {
      e.preventDefault();
      var email = $('l-email').value.trim(), pass = $('l-pass').value, btn = $('l-go');
      if (!email || pass.length < 6) { err.textContent = 'Введи почту и пароль (не короче 6 символов).'; return; }
      btn.disabled = true; err.textContent = '';
      (mode === 'in' ? sb.auth.signInWithPassword({ email: email, password: pass }) : sb.auth.signUp({ email: email, password: pass })).then(function (r) {
        btn.disabled = false;
        if (r.error) { err.textContent = msg(r.error); return; }
        if (mode === 'up' && !r.data.session) { err.textContent = 'Почти готово: мы отправили письмо. Подтверди почту и потом войди.'; return; }
        location.reload();
      }, function (er) { btn.disabled = false; err.textContent = msg(er); });
    });
    $('l-google').addEventListener('click', function () {
      sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname } }).then(function (r) { if (r.error) err.textContent = msg(r.error); });
    });
  }

  sb.auth.getSession().then(function (r) {
    var s = r.data && r.data.session;
    if (s) { me = s.user; start(); } else showLogin();
  });
  sb.auth.onAuthStateChange(function (ev) { if (ev === 'SIGNED_IN' && !me) location.reload(); });
})();
