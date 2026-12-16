/* Интерфейс Pinkik. Работает через window.claude.use(...), см. backend.js */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fmt(ms) { try { return new Date(ms).toLocaleString('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } }
  function flash(t) { var f = $('flash'); f.textContent = t; f.hidden = false; clearTimeout(flash.t); flash.t = setTimeout(function () { f.hidden = true; }, 3200); }

  var HAIR = ['#e8466a', '#4a6bff', '#f2a33a', '#7a4bd6', '#2e2a3a', '#ff8fc7'];
  var HAIRN = ['розово-красные', 'синие', 'рыжие', 'фиолетовые', 'тёмные', 'розовые'];
  var BG = ['#7cc8ff', '#ffb3dd', '#ffe38a', '#b9f0c4'];
  var EYEN = ['улыбающиеся', 'прищуренные', 'круглые'];
  var GIFTS = [
    { id: 'heart', n: 'Сердечко', s: '<path d="M16 28 C4 18 3 8 10 6 C13 5 15 7 16 9 C17 7 19 5 22 6 C29 8 28 18 16 28Z" fill="#ff4fa3" stroke="#a3123c" stroke-width="1.5"/>' },
    { id: 'star', n: 'Звезда', s: '<path d="M16 3 l3.8 8.2 9 1 -6.7 6.1 1.9 8.9 -8 -4.6 -8 4.6 1.9 -8.9 -6.7 -6.1 9 -1z" fill="#ffd84a" stroke="#c98a00" stroke-width="1.5" stroke-linejoin="round"/>' },
    { id: 'flower', n: 'Цветок', s: '<g fill="#ff9ccf" stroke="#d02f9c" stroke-width="1.2"><circle cx="16" cy="8" r="5"/><circle cx="24" cy="14" r="5"/><circle cx="21" cy="23" r="5"/><circle cx="11" cy="23" r="5"/><circle cx="8" cy="14" r="5"/></g><circle cx="16" cy="16" r="4.5" fill="#ffd84a" stroke="#c98a00" stroke-width="1.2"/>' },
    { id: 'cake', n: 'Кекс', s: '<path d="M7 17 h18 l-2.5 11 h-13z" fill="#e8a56a" stroke="#8a4b1a" stroke-width="1.5" stroke-linejoin="round"/><path d="M6 17 Q6 8 16 8 Q26 8 26 17z" fill="#ffb3dd" stroke="#d02f9c" stroke-width="1.5"/><circle cx="16" cy="6" r="2.6" fill="#e8466a"/>' },
    { id: 'cloud', n: 'Облачко', s: '<path d="M9 24 Q3 24 4 18 Q5 13 11 14 Q12 7 19 8 Q25 9 25 15 Q30 15 29 20 Q28 24 23 24z" fill="#fff" stroke="#7cc8ff" stroke-width="2" stroke-linejoin="round"/>' },
    { id: 'tea', n: 'Чашка чая', s: '<path d="M6 12 h17 v7 a7 7 0 0 1 -7 7 h-3 a7 7 0 0 1 -7 -7z" fill="#fff" stroke="#7a4bd6" stroke-width="1.8"/><path d="M23 14 h3 a3 3 0 0 1 0 6 h-3" fill="none" stroke="#7a4bd6" stroke-width="1.8"/><path d="M11 9 q-2 -3 0 -5 M16 9 q-2 -3 0 -5" fill="none" stroke="#c79ae0" stroke-width="1.6" stroke-linecap="round"/>' }
  ];
  var GIFT = {}; GIFTS.forEach(function (g) { GIFT[g.id] = g; });
  function giftSvg(g, size) { return '<svg viewBox="0 0 32 32" width="' + size + '" height="' + size + '" aria-hidden="true">' + g.s + '</svg>'; }

  function pick(n, max) { n = Number(n); return n >= 0 && n < max ? Math.floor(n) : 0; }
  var IMG_RE = /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/;
  function avatar(p, size) {
    p = p || {}; var av = p.av || {};
    if (p.photo) return '<img class="av" src="' + p.photo + '" width="' + size + '" height="' + size + '" alt="Фото профиля" style="width:' + size + 'px;height:' + size + 'px">';
    var hc = HAIR[pick(av.hair, 6)], bg = BG[pick(av.bg, 4)], e = pick(av.eyes, 3), ink = '#3a2250', eyes;
    if (e === 0) eyes = '<path d="M23 37 q3 -4 6 0 M35 37 q3 -4 6 0" stroke="' + ink + '" fill="none" stroke-width="2.4" stroke-linecap="round"/>';
    else if (e === 1) eyes = '<path d="M23 33 l6 3.5 -6 3.5 M41 33 l-6 3.5 6 3.5" stroke="' + ink + '" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>';
    else eyes = '<circle cx="26" cy="37" r="2.8" fill="' + ink + '"/><circle cx="38" cy="37" r="2.8" fill="' + ink + '"/>';
    return '<svg class="av" viewBox="0 0 64 64" width="' + size + '" height="' + size + '" role="img" aria-label="Аватарка"><rect width="64" height="64" fill="' + bg + '"/>' +
      '<path d="M51 5 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" fill="#ffd84a"/>' +
      '<path d="M13 42 Q9 8 32 8 Q55 8 51 42 L51 60 L13 60 Z" fill="' + hc + '"/>' +
      '<ellipse cx="32" cy="38" rx="17" ry="18" fill="#fff1e6"/>' +
      '<path d="M15 36 Q15 11 32 11 Q49 11 49 36 Q45 24 37 21 Q31 28 25 23 Q18 27 15 36Z" fill="' + hc + '"/>' + eyes +
      '<ellipse cx="22" cy="44" rx="4" ry="2.5" fill="#ff9ccf"/><ellipse cx="42" cy="44" rx="4" ry="2.5" fill="#ff9ccf"/>' +
      '<path d="M29 47 q3 3 6 0" stroke="' + ink + '" fill="none" stroke-width="2" stroke-linecap="round"/></svg>';
  }

  var db = null, room = null, uid = null, isAdmin = false, canWrite = null;
  var status = 'wait'; /* wait | ok | nodb | slow | err */
  var profiles = [], posts = [], follows = [], likes = [], gifts = [], chat = [], blocks = [], reports = [], resolved = {}, adminOn = false;
  var PX_N = 32, PX_CD = 60000, PX_COL = ['#ffffff', '#e4e4e4', '#888888', '#222222', '#ffa7d1', '#e50080', '#e50000', '#e59500', '#a06a42', '#e5d900', '#94e044', '#02be01', '#00d3dd', '#0083c7', '#0000ea', '#820080'];
  var pixels = {}, pxSel = 5;
  function pxMine() { var m = 0; Object.keys(pixels).forEach(function (k) { if (pixels[k].by === uid && pixels[k].at > m) m = pixels[k].at; }); return m; }
  function pxTick() {
    var el = $('pxcd'); if (!el) return;
    var left = pxMine() + PX_CD - Date.now();
    el.textContent = !uid || !myP ? 'Войди и создай профиль, чтобы рисовать.' : left > 0 ? 'Следующий пиксель через ' + Math.ceil(left / 1000) + ' с.' : 'Можно ставить пиксель!';
  }
  function pixelsTop() { return '<div class="pn"><h3>Общее полотно</h3><div class="small">32×32, рисуем все вместе. Один пиксель в минуту на человека, поэтому договаривайтесь. <b id="pxcd"></b></div></div>'; }
  function pixelsHtml() {
    var cells = '', pal = '', x, y, k, p, who;
    for (y = 0; y < PX_N; y++) for (x = 0; x < PX_N; x++) {
      k = x + '_' + y; p = pixels[k]; who = p && P[p.by] ? ' title="@' + esc(P[p.by].handle) + '"' : '';
      cells += '<div class="pxc" data-p="' + k + '"' + who + (p ? ' style="background:' + PX_COL[p.c] + '"' : '') + '></div>';
    }
    PX_COL.forEach(function (c, i) { pal += '<button type="button" class="pxs' + (i === pxSel ? ' on' : '') + '" data-col="' + i + '" style="background:' + c + '" aria-label="Цвет ' + (i + 1) + '"></button>'; });
    return '<div class="pn in"><div class="pxgrid" role="group" aria-label="Пиксельное полотно">' + cells + '</div><div class="pxpal">' + pal + '</div></div>';
  }
  var got = { p: 0, o: 0, f: 0, l: 0, g: 0, c: 0, b: 0 };
  function allGot() { return got.p && got.o && got.f && got.l && got.g && got.c && got.b; }
  var P = {}, Hh = {}, D = {}, myP = null, myKey = '', q = '', pendingPhoto;

  function normProfile(d) {
    var x = d.data() || {}, a = x.av || {};
    return { uid: d.id, handle: String(x.handle || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 20), name: String(x.name || '').slice(0, 24) || 'Без имени', status: String(x.status || '').slice(0, 60), about: String(x.about || '').slice(0, 300), banner: String(x.banner || '').slice(0, 80), av: { hair: pick(a.hair, 6), eyes: pick(a.eyes, 3), bg: pick(a.bg, 4) }, photo: typeof x.photo === 'string' && IMG_RE.test(x.photo) && x.photo.length < 120000 ? x.photo : '', at: Number(x.at) || 0 };
  }
  function normPost(d) { var x = d.data() || {}; return { id: d.id, from: String(x.from || ''), to: String(x.to || ''), text: String(x.text || '').slice(0, 600), img: typeof x.img === 'string' && IMG_RE.test(x.img) && x.img.length < 200000 ? x.img : '', at: Number(x.at) || 0 }; }

  function derive() {
    P = {}; Hh = {}; profiles.forEach(function (p) { P[p.uid] = p; if (p.handle) Hh[p.handle] = p; });
    myP = uid && P[uid] ? P[uid] : null;
    var d = { followers: {}, following: {}, likeN: {}, mine: {}, wall: {}, photos: {}, gifts: {} };
    follows.forEach(function (f) { if (!P[f.a] || !P[f.b]) return; (d.following[f.a] = d.following[f.a] || []).push(f.b); (d.followers[f.b] = d.followers[f.b] || []).push(f.a); });
    likes.forEach(function (l) { d.likeN[l.post] = (d.likeN[l.post] || 0) + 1; if (l.by === uid) d.mine[l.post] = 1; });
    posts.forEach(function (p) { (d.wall[p.to] = d.wall[p.to] || []).push(p); if (p.img) (d.photos[p.to] = d.photos[p.to] || []).push(p); });
    gifts.forEach(function (g) { (d.gifts[g.to] = d.gifts[g.to] || []).push(g); });
    d.blocked = {}; d.blockedMe = {};
    blocks.forEach(function (b) { if (b.a === uid) d.blocked[b.b] = 1; if (b.b === uid) d.blockedMe[b.a] = 1; });
    D = d; return d;
  }
  function isFollowing(t) { return (D.following[uid] || []).indexOf(t) >= 0; }
  function openReports() { return reports.filter(function (x) { return !resolved[x.id]; }); }
  function blockBtn(p) {
    if (!uid || !myP || p.uid === uid) return '';
    return '<button type="button" class="btn" data-act="block" data-id="' + esc(p.uid) + '">' + (D.blocked[p.uid] ? 'Убрать из чёрного списка' : 'В чёрный список') + '</button>';
  }
  function blackHtml() {
    var ids = Object.keys(D.blocked || {}).filter(function (i) { return P[i]; });
    return '<div class="pn in"><h3>Чёрный список ' + ids.length + '</h3>' + (ids.length ? ids.map(function (i) {
      var p = P[i]; return '<div class="urow"><a href="#u-' + esc(p.handle) + '">' + avatar(p, 36) + '</a><div class="grow"><b>' + esc(p.name) + '</b> <span class="hd">@' + esc(p.handle) + '</span></div><button type="button" class="btn" data-act="block" data-id="' + esc(i) + '">Убрать</button></div>';
    }).join('') : '<div class="empty">Список пуст. Заблокировать человека можно на его профиле. Его записи и сообщения в чате ты больше не увидишь, а на твоей стене он не сможет писать.</div>') + '</div>';
  }
  function reportsHtml() {
    if (!isAdmin) return '<div class="pn in"><div class="empty">Эта страница только для администратора.</div></div>';
    var open = openReports().sort(function (a, b) { return b.at - a.at; });
    return '<div class="pn in"><h3>Открытые жалобы ' + open.length + '</h3>' + (open.length ? open.map(function (x) {
      var live = x.kind === 'chat' ? chat.some(function (m) { return m.id === x.ref; }) : posts.some(function (p) { return p.id === x.ref; });
      var rp = P[x.from], tg = P[x.target], at = 'data-kind="' + esc(x.kind) + '" data-ref="' + esc(x.ref) + '" data-id="' + esc(x.id) + '"';
      return '<div class="post" style="display:block"><div class="ph"><b>' + esc(x.reason) + '</b><span class="small">' + esc(fmt(x.at)) + ' · ' + (x.kind === 'chat' ? 'чат' : 'запись') + '</span></div>' +
        '<div class="small">От ' + (rp ? '<a href="#u-' + esc(rp.handle) + '">@' + esc(rp.handle) + '</a>' : 'неизвестного') + ' на ' + (tg ? '<a href="#u-' + esc(tg.handle) + '">@' + esc(tg.handle) + '</a>' : 'неизвестного') + '</div>' +
        '<div class="pt">' + esc(x.text || '(пусто)') + '</div><div class="small">' + (live ? 'Сообщение всё ещё на сайте.' : 'Сообщение уже удалено.') + '</div>' +
        '<div class="btns">' + (live ? '<button type="button" class="btn red" data-act="modact" data-del="1" ' + at + '>Удалить сообщение</button>' : '') + '<button type="button" class="btn" data-act="modact" data-del="0" ' + at + '>Закрыть жалобу</button></div></div>';
    }).join('') : '<div class="empty">Жалоб нет. Тишина и уют.</div>') + '</div>';
  }
  function startAdmin() {
    if (adminOn || !db || !isAdmin) return; adminOn = true;
    db.collection('reports').onSnapshot(function (s) {
      var out = [];
      s.docs.forEach(function (d) {
        var l = (d.data() || {}).list; if (!Array.isArray(l)) return;
        l.forEach(function (it) { if (!it || typeof it !== 'object') return; out.push({ id: String(it.id || ''), from: d.id, kind: it.kind === 'chat' ? 'chat' : 'post', ref: String(it.ref || ''), target: String(it.target || ''), text: String(it.text || '').slice(0, 220), reason: String(it.reason || '').slice(0, 40), at: Number(it.at) || 0 }); });
      });
      reports = out; renderData();
    }, function () {});
    db.collection('resolved').onSnapshot(function (s) { var m = {}; s.docs.forEach(function (d) { m[d.id] = 1; }); resolved = m; renderData(); }, function () {});
  }

  function route() {
    var h = location.hash.slice(1) || 'feed', m;
    if (/^(feed|feed-subs|chat|pixels|search|settings|welcome|reports)$/.test(h)) return { v: h };
    if ((m = /^(u|followers|following|photos)-([a-z0-9]{3,20})$/.exec(h))) return { v: m[1], h: m[2] };
    return { v: 'feed' };
  }

  function sideHtml() {
    var r = route(), mh = myP ? myP.handle : null, out = '';
    if (myP) out += '<div class="me"><a href="#u-' + esc(mh) + '">' + avatar(myP, 48) + '</a><div><b>' + esc(myP.name) + '</b><br><span class="hd">@' + esc(mh) + '</span></div></div><hr class="rule">';
    else out += '<div class="small">' + (uid ? 'У тебя ещё нет профиля. <a href="#welcome">Создать</a>' : 'Чтобы завести профиль, войди в аккаунт Claude.') + '</div><hr class="rule">';
    function lk(t, href, on) { return '<a href="' + href + '"' + (on ? ' class="on"' : '') + '>' + t + '</a>'; }
    out += '<nav class="menu">' +
      lk('Профиль', mh ? '#u-' + mh : '#welcome', r.v === 'u' && r.h === mh) +
      lk('Подписчики', mh ? '#followers-' + mh : '#welcome', (r.v === 'followers' || r.v === 'following') && r.h === mh) +
      lk('Фотографии', mh ? '#photos-' + mh : '#welcome', r.v === 'photos' && r.h === mh) +
      lk('Общий чат', '#chat', r.v === 'chat') + lk('Полотно', '#pixels', r.v === 'pixels') +
      lk('Лента', '#feed', r.v === 'feed' || r.v === 'feed-subs') + lk('Поиск', '#search', r.v === 'search') + lk('Настройки', '#settings', r.v === 'settings') + (isAdmin ? lk('Жалобы' + (openReports().length ? ' (' + openReports().length + ')' : ''), '#reports', r.v === 'reports') : '') + '</nav>';
    return out;
  }

  function followBtn(p) {
    if (!uid || !myP || p.uid === uid || D.blocked[p.uid] || D.blockedMe[p.uid]) return '';
    return '<button type="button" class="btn" data-act="follow" data-id="' + esc(p.uid) + '">' + (isFollowing(p.uid) ? 'Отписаться' : 'Подписаться') + '</button>';
  }
  function notFound() { return '<div class="pn"><div class="empty">Такого пользователя нет. Возможно, его ещё не создали. <a href="#search">Найти людей</a>.</div></div>'; }

  function giftsPanel(p) {
    var list = (D.gifts[p.uid] || []).slice().sort(function (a, b) { return b.at - a.at; }), shown = list.slice(0, 40);
    var send = '';
    if (uid && myP && p.uid !== uid) send = '<div class="small" style="margin-top:8px">Подарить:</div><div class="gifts">' + GIFTS.map(function (g) { return '<button type="button" class="gift" data-act="gift" data-id="' + esc(p.uid) + '" data-kind="' + g.id + '" title="' + esc(g.n) + '" aria-label="Подарить: ' + esc(g.n) + '">' + giftSvg(g, 28) + '</button>'; }).join('') + '</div>';
    return '<div class="pn in"><h3>Подарки ' + list.length + '</h3>' + (shown.length ? '<div class="gifts">' + shown.map(function (g) { var from = P[g.from]; return '<span class="gift" title="' + esc(GIFT[g.kind].n + (from ? ' от @' + from.handle : '')) + '">' + giftSvg(GIFT[g.kind], 28) + '</span>'; }).join('') + '</div>' : '<div class="small">Подарков пока нет.</div>') + send + '</div>';
  }

  function topHtml() {
    var r = route();
    if (!r.h) {
      if (r.v === 'feed' || r.v === 'feed-subs') return '<div class="pn"><div class="tabs"><b>Лента:</b> <a href="#feed"' + (r.v === 'feed' ? ' class="on"' : '') + '>Все</a> <a href="#feed-subs"' + (r.v === 'feed-subs' ? ' class="on"' : '') + '>Мои подписки</a></div></div>';
      if (r.v === 'pixels') return pixelsTop();
      if (r.v === 'search') return '<div class="pn"><h3>Поиск людей</h3></div>';
      if (r.v === 'settings') return '<div class="pn"><h3>Настройки</h3></div>' + blackHtml();
      if (r.v === 'reports') return '<div class="pn"><h3>Жалобы</h3><div class="small">Это видишь только ты как администратор. Текст сообщения сохранён на момент жалобы.</div></div>';
      return '';
    }
    var p = Hh[r.h]; if (!p) return notFound();
    var wall = (D.wall[p.uid] || []).length, fr = (D.followers[p.uid] || []).length, fg = (D.following[p.uid] || []).length, ph = (D.photos[p.uid] || []).length;
    function tab(v, t, n) { return '<a href="#' + v + '-' + p.handle + '"' + (r.v === v ? ' class="on"' : '') + '>' + t + ' ' + n + '</a>'; }
    return '<div class="banner">' + esc(p.banner || '☆ здесь можно написать свой девиз ☆') + '</div>' +
      '<div class="prof"><div>' + avatar(p, 190).replace('class="av"', 'class="av big"') + '</div><div class="pn in"><div class="name">' + esc(p.name) + '</div><div class="hd">@' + esc(p.handle) + '</div>' +
      (p.status ? '<div>' + esc(p.status) + '</div>' : '') + '<hr class="rule"><b>О себе</b><div style="font-weight:400">' + (p.about ? esc(p.about).replace(/\n/g, '<br>') : '<span class="small">Тут пока пусто.</span>') + '</div>' +
      '<div class="btns">' + followBtn(p) + blockBtn(p) + (p.uid === uid ? '<a class="btn" href="#settings">Редактировать</a>' : (myP ? '<a class="btn red" href="#u-' + p.handle + '" data-act="focuscomp">Написать</a>' : '')) + '</div></div></div>' +
      '<div class="pn"><div class="tabs">' + tab('u', 'Записи', wall) + tab('followers', 'Подписчики', fr) + tab('following', 'Подписки', fg) + tab('photos', 'Фотографии', ph) + '</div></div>' + giftsPanel(p);
  }

  function postHtml(p) {
    var a = P[p.from] || { name: 'Кто-то', handle: '', av: {} }, o = P[p.to], n = D.likeN[p.id] || 0, on = D.mine[p.id];
    var canDel = isAdmin || p.from === uid || p.to === uid;
    return '<div class="post"><div>' + (a.handle ? '<a href="#u-' + a.handle + '">' + avatar(a, 48) + '</a>' : avatar(a, 48)) + '</div><div><div class="ph">' +
      (a.handle ? '<a href="#u-' + a.handle + '">' + esc(a.name) + '</a>' : esc(a.name)) + '<span class="hd">@' + esc(a.handle || '?') + '</span>' +
      (o && p.to !== p.from ? '<span class="hd">→ <a href="#u-' + o.handle + '">@' + esc(o.handle) + '</a></span>' : '') + '<span class="small">' + esc(fmt(p.at)) + '</span></div>' +
      (p.text ? '<div class="pt">' + esc(p.text) + '</div>' : '') + (p.img ? '<img class="pimg" alt="Фото к записи" src="' + p.img + '">' : '') +
      '<div class="pa"><button type="button" class="lk' + (on ? ' on' : '') + '" data-act="like" data-id="' + esc(p.id) + '">' + (on ? '♥' : '♡') + ' ' + (n || '') + '</button>' +
      (uid && p.from !== uid ? '<button type="button" class="lk" data-act="report" data-kind="post" data-id="' + esc(p.id) + '">Пожаловаться</button>' : '') + (canDel ? '<button type="button" class="lk" data-act="delpost" data-id="' + esc(p.id) + '">Удалить</button>' : '') + '</div></div></div>';
  }
  function postsBlock(list, title, empty) {
    list = list.filter(function (x) { return !D.blocked[x.from]; }).sort(function (x, y) { return y.at - x.at; }).slice(0, 100);
    return '<div class="pn in"><h3>' + title + '</h3>' + (list.length ? list.map(postHtml).join('') : '<div class="empty">' + empty + '</div>') + '</div>';
  }
  function userRow(p) {
    return '<div class="urow"><a href="#u-' + esc(p.handle) + '">' + avatar(p, 48) + '</a><div class="grow"><a href="#u-' + esc(p.handle) + '"><b>' + esc(p.name) + '</b></a> <span class="hd">@' + esc(p.handle) + '</span>' + (p.status ? '<div class="small">' + esc(p.status) + '</div>' : '') + '</div>' + followBtn(p) + '</div>';
  }
  function chatHtml() {
    var list = chat.filter(function (m) { return !D.blocked[m.from]; }).sort(function (a, b) { return a.at - b.at; });
    return '<div class="pn in"><h3>Общий чат</h3><div class="chatbox" id="chatbox">' + (list.length ? list.map(function (m) {
      var a = P[m.from] || { name: 'Кто-то', handle: '', av: {} };
      return '<div class="cm"><div>' + (a.handle ? '<a href="#u-' + a.handle + '">' + avatar(a, 32) + '</a>' : avatar(a, 32)) + '</div><div><b>' + esc(a.name) + '</b> <span class="small">' + esc(fmt(m.at)) + '</span>' + (isAdmin ? ' <button type="button" class="lk" data-act="delchat" data-id="' + esc(m.id) + '">Удалить</button>' : '') + (uid && m.from !== uid ? ' <button type="button" class="lk" data-act="report" data-kind="chat" data-id="' + esc(m.id) + '">Пожаловаться</button>' : '') + '<div class="tx">' + esc(m.text) + '</div></div></div>';
    }).join('') : '<div class="empty">В чате пока тихо. Напиши первым(ой)!</div>') + '</div></div>';
  }

  function bottomHtml() {
    var r = route(), p = r.h ? Hh[r.h] : null;
    if (r.h && !p) return '';
    if (r.v === 'pixels') return pixelsHtml();
    if (r.v === 'reports') return reportsHtml();
    if (r.v === 'chat') return chatHtml();
    if (r.v === 'u' && D.blocked[p.uid]) return '<div class="pn in"><div class="empty">Этот человек в твоём чёрном списке, его записи скрыты.</div></div>';
    if (r.v === 'u') return postsBlock(D.wall[p.uid] || [], 'Записи', 'На этой стене пока нет записей.');
    if (r.v === 'photos') {
      var ph = (D.photos[p.uid] || []).slice().sort(function (a, b) { return b.at - a.at; });
      return '<div class="pn in"><h3>Фотографии</h3>' + (ph.length ? '<div class="grid">' + ph.map(function (x) { return '<img alt="Фото от ' + esc(fmt(x.at)) + '" src="' + x.img + '">'; }).join('') + '</div>' : '<div class="empty">Фотографий пока нет.</div>') + '</div>';
    }
    if (r.v === 'followers' || r.v === 'following') {
      var ids = (r.v === 'followers' ? D.followers[p.uid] : D.following[p.uid]) || [];
      var ps = ids.map(function (i) { return P[i]; }).filter(Boolean);
      return '<div class="pn in"><h3>' + (r.v === 'followers' ? 'Подписчики' : 'Подписки') + '</h3>' + (ps.length ? ps.map(userRow).join('') : '<div class="empty">Здесь пока никого.</div>') + '</div>';
    }
    if (r.v === 'feed' || r.v === 'feed-subs') {
      var list = posts;
      if (r.v === 'feed-subs') { var set = {}; (D.following[uid] || []).forEach(function (i) { set[i] = 1; }); if (uid) set[uid] = 1; list = posts.filter(function (x) { return set[x.from]; }); }
      var best = null, since = Date.now() - 864e5;
      list.forEach(function (x) { var n = D.likeN[x.id] || 0; if (x.at > since && n > 0 && !D.blocked[x.from] && (!best || n > (D.likeN[best.id] || 0))) best = x; });
      var hl = best ? '<div class="pn"><h3>★ Запись дня</h3><div class="small">Больше всех сердечек за последние сутки</div>' + postHtml(best) + '</div>' : '';
      return hl + postsBlock(list, 'Записи', r.v === 'feed-subs' ? 'От тех, на кого ты подписан(а), пока ничего нет. <a href="#search">Найди людей</a>.' : 'Пока никто ничего не написал. Будь первым(ой)!');
    }
    if (r.v === 'search') {
      var s = q.trim().toLowerCase().replace(/^@/, '');
      var res = profiles.filter(function (x) { return !s || x.name.toLowerCase().indexOf(s) >= 0 || x.handle.indexOf(s) >= 0; }).sort(function (a, b) { return a.name.localeCompare(b.name, 'ru'); });
      return '<div class="pn in">' + (res.length ? res.map(userRow).join('') : '<div class="empty">' + (profiles.length ? 'Никого не нашли.' : 'Здесь ещё нет ни одного профиля. Создай первый!') + '</div>') + '</div>';
    }
    return '';
  }

  function stateMsg() {
    if (status === 'nodb') return '<div class="pn"><div class="empty">Здесь нет хранилища. Открой страницу в Claude, войдя в аккаунт, чтобы читать и писать.</div></div>';
    if (status === 'err') return '<div class="pn"><div class="empty">Не удалось подключиться к хранилищу. Попробуй обновить страницу позже.</div></div>';
    if (!allGot()) return '<div class="pn"><div class="empty">' + (status === 'slow' ? 'Хранилище пока не отвечает. Ещё пробуем…' : 'Загружаем сеть…') + '</div></div>';
    return '';
  }

  function renderData() {
    derive(); renderSide();
    var m = stateMsg();
    if (m) { $('top').innerHTML = m; $('bottom').innerHTML = ''; return; }
    var old = $('chatbox'), atBottom = !old || old.scrollHeight - old.scrollTop - old.clientHeight < 40;
    $('top').innerHTML = topHtml(); $('bottom').innerHTML = bottomHtml();
    var nb = $('chatbox'); if (nb && atBottom) nb.scrollTop = nb.scrollHeight;
    var k = myP ? myP.uid : '';
    if (k !== myKey) { myKey = k; renderComp(); }
  }
  function renderSide() { $('side').innerHTML = sideHtml(); }

  function errText(e) { return e && e.code === 'quota_exceeded' ? 'Место закончилось.' : 'Не удалось сохранить. Для записи нужен доступ участника.'; }
  function shrink(file, max, limit, square) {
    return new Promise(function (res, rej) {
      if (!/^image\//.test(file.type)) return rej(new Error('Это не изображение.'));
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        var c = document.createElement('canvas'), ctx, w, h;
        if (square) {
          var side = Math.min(img.width, img.height), sx = (img.width - side) / 2, sy = (img.height - side) / 2;
          c.width = c.height = max; ctx = c.getContext('2d'); ctx.drawImage(img, sx, sy, side, side, 0, 0, max, max);
        } else {
          var s = Math.min(1, max / Math.max(img.width, img.height)); w = Math.max(1, Math.round(img.width * s)); h = Math.max(1, Math.round(img.height * s));
          c.width = w; c.height = h; c.getContext('2d').drawImage(img, 0, 0, w, h);
        }
        URL.revokeObjectURL(url);
        var qq = 0.82, d = c.toDataURL('image/jpeg', qq);
        while (d.length > limit && qq > 0.3) { qq -= 0.1; d = c.toDataURL('image/jpeg', qq); }
        if (d.length > limit) return rej(new Error('Фото слишком большое, выбери другое.'));
        res(d);
      };
      img.onerror = function () { URL.revokeObjectURL(url); rej(new Error('Не удалось прочитать фото.')); };
      img.src = url;
    });
  }

  function gate() {
    if (!db) return '';
    if (!uid) return '<div class="pn"><div class="empty">Чтобы писать и иметь профиль, войди в аккаунт Claude.</div></div>';
    if (canWrite === false) return '<div class="pn"><div class="empty">Читать здесь можно, а чтобы писать, нужен доступ участника. Попроси владельца сети дать его.</div></div>';
    return '';
  }

  function renderComp() {
    var host = $('comp'), r = route(); host.innerHTML = '';
    if (!db || status === 'nodb' || status === 'err' || !allGot()) return;
    if (r.v === 'search') {
      host.innerHTML = '<div class="pn"><label for="q">Имя или @ник<input type="text" id="q" maxlength="30" autocomplete="off"></label></div>';
      $('q').value = q; $('q').addEventListener('input', function () { q = this.value; $('bottom').innerHTML = bottomHtml(); }); return;
    }
    var g = gate();
    if (r.v === 'chat') {
      if (g) { host.innerHTML = g; return; }
      if (!myP) { host.innerHTML = '<div class="pn"><div class="empty">Чтобы писать в чат, <a href="#welcome">создай профиль</a>.</div></div>'; return; }
      host.innerHTML = '<form class="pn chatrow" id="chform"><input type="text" id="ch-text" maxlength="300" autocomplete="off" aria-label="Сообщение в чат" placeholder="Напиши всем…"><button class="btn red" type="submit" id="ch-go">Отправить</button></form>';
      $('chform').addEventListener('submit', function (e) {
        e.preventDefault(); var t = $('ch-text').value.trim(); if (!t) return;
        var btn = $('ch-go'); btn.disabled = true;
        db.collection('chat').add({ from: uid, text: t.slice(0, 300), at: Date.now() }).then(function () { $('ch-text').value = ''; btn.disabled = false; $('ch-text').focus(); }, function (er) { btn.disabled = false; flash(errText(er)); });
      });
      return;
    }
    if (r.v === 'welcome') {
      if (g) { host.innerHTML = g; return; }
      if (myP) { host.innerHTML = '<div class="pn"><div class="empty">Профиль у тебя уже есть: <a href="#u-' + esc(myP.handle) + '">@' + esc(myP.handle) + '</a>.</div></div>'; return; }
      host.innerHTML = '<form class="pn f" id="wform"><h3>Создать профиль</h3><label for="w-handle">Ник латиницей (от 3 до 20 букв и цифр, без пробелов)<input type="text" id="w-handle" maxlength="20" autocomplete="off"></label>' +
        '<label for="w-name">Имя, которое увидят другие<input type="text" id="w-name" maxlength="24"></label><div class="small">Ник потом изменить нельзя, а всё остальное можно в настройках.</div><div class="err" id="w-err" role="alert"></div><div><button class="btn red" type="submit" id="w-go">Создать</button></div></form>';
      $('wform').addEventListener('submit', function (e) { e.preventDefault(); register(); }); return;
    }
    if (r.v === 'settings') {
      if (g) { host.innerHTML = g; return; }
      if (!myP) { host.innerHTML = '<div class="pn"><div class="empty">Сначала <a href="#welcome">создай профиль</a>.</div></div>'; return; }
      pendingPhoto = undefined;
      var a = myP.av;
      function radios(name, vals, cur, fn) { return '<div class="opts">' + vals.map(function (v, i) { return '<label><input type="radio" name="' + name + '" value="' + i + '"' + (i === cur ? ' checked' : '') + '> ' + fn(v, i) + '</label>'; }).join('') + '</div>'; }
      host.innerHTML = '<form class="pn f" id="sform"><div style="display:flex;gap:14px;flex-wrap:wrap"><div id="prev">' + avatar(myP, 120) + '</div><div style="flex:1;min-width:200px;display:grid;gap:8px">' +
        '<label for="s-name">Имя<input type="text" id="s-name" maxlength="24"></label><label for="s-status">Статус<input type="text" id="s-status" maxlength="60"></label></div></div>' +
        '<div><b>Своё фото на аватарку</b><div class="opts"><input type="file" id="s-photo" accept="image/*" aria-label="Фото на аватарку"><button type="button" class="btn" id="s-nophoto">Убрать фото</button></div><div class="small">Фото обрежется в квадрат. Без фото будет нарисованная аватарка из настроек ниже.</div></div>' +
        '<label for="s-about">О себе<textarea id="s-about" maxlength="300"></textarea></label><label for="s-banner">Девиз в шапке профиля<input type="text" id="s-banner" maxlength="80"></label>' +
        '<div><b>Волосы</b>' + radios('hair', HAIR, a.hair, function (v, i) { return '<span class="sw" style="background:' + v + '"></span>' + HAIRN[i]; }) + '</div>' +
        '<div><b>Глаза</b>' + radios('eyes', EYEN, a.eyes, function (v) { return v; }) + '</div>' +
        '<div><b>Фон</b>' + radios('bg', BG, a.bg, function (v) { return '<span class="sw" style="background:' + v + '"></span>'; }) + '</div>' +
        '<div class="err" id="s-err" role="alert"></div><div><button class="btn red" type="submit" id="s-go">Сохранить</button></div></form>';
      $('s-name').value = myP.name; $('s-status').value = myP.status; $('s-about').value = myP.about; $('s-banner').value = myP.banner;
      function cur() { var f = $('sform'); return { hair: Number(f.hair.value), eyes: Number(f.eyes.value), bg: Number(f.bg.value) }; }
      function photoNow() { return pendingPhoto === undefined ? myP.photo : pendingPhoto; }
      function preview() { $('prev').innerHTML = avatar({ av: cur(), photo: photoNow() }, 120); }
      $('sform').addEventListener('change', function (e) {
        if (e.target.id === 's-photo') {
          var f = e.target.files[0]; if (!f) return;
          shrink(f, 192, 70000, true).then(function (d) { pendingPhoto = d; preview(); }, function (er) { $('s-err').textContent = er.message; });
        } else preview();
      });
      $('s-nophoto').addEventListener('click', function () { pendingPhoto = ''; $('s-photo').value = ''; preview(); });
      $('sform').addEventListener('submit', function (e) {
        e.preventDefault(); var btn = $('s-go'); btn.disabled = true; $('s-err').textContent = '';
        db.doc('profiles/' + uid).set({ handle: myP.handle, name: $('s-name').value.trim().slice(0, 24) || myP.name, status: $('s-status').value.trim().slice(0, 60), about: $('s-about').value.trim().slice(0, 300), banner: $('s-banner').value.trim().slice(0, 80), av: cur(), photo: photoNow(), at: myP.at || Date.now() })
          .then(function () { btn.disabled = false; pendingPhoto = undefined; flash('Сохранено'); }, function (er) { btn.disabled = false; $('s-err').textContent = errText(er); });
      });
      return;
    }
    var target = null;
    if (r.v === 'feed' || r.v === 'feed-subs') target = uid;
    else if (r.v === 'u' && Hh[r.h]) target = Hh[r.h].uid;
    if (!target) return;
    if (D.blockedMe[target]) { host.innerHTML = '<div class="pn"><div class="empty">Этот человек ограничил доступ: писать на его стене нельзя.</div></div>'; return; }
    if (D.blocked[target]) return;
    if (g) { host.innerHTML = g; return; }
    if (!myP) { host.innerHTML = '<div class="pn"><div class="empty">Чтобы писать, <a href="#welcome">создай профиль</a>.</div></div>'; return; }
    var own = target === uid;
    host.innerHTML = '<form class="pn f" id="cform"><h3>' + (own ? 'Что нового?' : 'Написать на стене @' + esc(Hh[r.h].handle)) + '</h3><textarea id="c-text" maxlength="600" aria-label="Текст записи"></textarea>' +
      '<div class="opts"><label for="c-file" class="small">Фото (необязательно): <input type="file" id="c-file" accept="image/*"></label></div><div class="err" id="c-err" role="alert"></div><div><button class="btn red" type="submit" id="c-go">Опубликовать</button></div></form>';
    $('cform').addEventListener('submit', function (e) {
      e.preventDefault();
      var text = $('c-text').value.trim(), file = $('c-file').files[0], btn = $('c-go'), err = $('c-err');
      if (!text && !file) { err.textContent = 'Напиши что-нибудь или добавь фото.'; return; }
      btn.disabled = true; err.textContent = '';
      (file ? shrink(file, 520, 150000, false) : Promise.resolve('')).then(function (img) {
        return db.collection('posts').add({ from: uid, to: target, text: text.slice(0, 600), img: img, at: Date.now() });
      }).then(function () { $('c-text').value = ''; $('c-file').value = ''; btn.disabled = false; }, function (er) { btn.disabled = false; err.textContent = er && er.message && !er.code ? er.message : errText(er); });
    });
  }

  function register() {
    var h = $('w-handle').value.trim().toLowerCase(), name = $('w-name').value.trim().slice(0, 24), err = $('w-err'), btn = $('w-go');
    if (!/^[a-z0-9]{3,20}$/.test(h)) { err.textContent = 'Ник: от 3 до 20 латинских букв и цифр.'; return; }
    if (!name) { err.textContent = 'Напиши имя.'; return; }
    if (Hh[h] && Hh[h].uid !== uid) { err.textContent = 'Этот ник уже занят.'; return; }
    btn.disabled = true; err.textContent = '';
    var ref = db.doc('handles/' + h);
    ref.acquire({ holder: uid, ttlMs: 5000 }).then(function (l) {
      if (!l.acquired) throw { busy: true };
      return ref.get();
    }).then(function (s) {
      if (s.exists && s.data().uid !== uid) throw { taken: true };
      return ref.set({ uid: uid });
    }).then(function () {
      return db.doc('profiles/' + uid).set({ handle: h, name: name, status: '', about: '', banner: '', av: { hair: 0, eyes: 0, bg: 0 }, photo: '', at: Date.now() });
    }).then(function () { location.hash = 'settings'; flash('Профиль создан! Настрой аватарку.'); },
      function (e) { btn.disabled = false; err.textContent = e && e.taken ? 'Этот ник уже занят.' : e && e.busy ? 'Попробуй ещё раз через секунду.' : errText(e); });
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]'); if (!b) return;
    var act = b.getAttribute('data-act'), id = b.getAttribute('data-id');
    if (act === 'focuscomp') { var t = $('c-text'); if (t) { e.preventDefault(); t.focus(); t.scrollIntoView({ block: 'center' }); } return; }
    if (!db || !uid) { flash('Войди в аккаунт Claude, чтобы это делать.'); return; }
    if (b.disabled) return;
    if (act === 'like') {
      var ref = db.doc('likes/' + id + '_' + uid); b.disabled = true;
      (D.mine[id] ? ref.delete() : ref.set({ post: id, by: uid })).then(function () { b.disabled = false; }, function (er) { b.disabled = false; flash(errText(er)); });
    } else if (act === 'follow') {
      var fr = db.doc('follows/' + uid + '_' + id); b.disabled = true;
      (isFollowing(id) ? fr.delete() : fr.set({ a: uid, b: id })).then(function () { b.disabled = false; }, function (er) { b.disabled = false; flash(errText(er)); });
    } else if (act === 'gift') {
      var kind = b.getAttribute('data-kind'); if (!GIFT[kind]) return; b.disabled = true;
      db.collection('gifts').add({ from: uid, to: id, kind: kind, at: Date.now() }).then(function () { b.disabled = false; flash('Подарок отправлен: ' + GIFT[kind].n); }, function (er) { b.disabled = false; flash(errText(er)); });
    } else if (act === 'block') {
      var was = !!D.blocked[id], br = db.doc('blocks/' + uid + '_' + id); b.disabled = true;
      (was ? br.delete() : br.set({ a: uid, b: id })).then(function () { b.disabled = false; flash(was ? 'Убрано из чёрного списка' : 'Добавлено в чёрный список'); setTimeout(renderComp, 600); }, function (er) { b.disabled = false; flash(errText(er)); });
    } else if (act === 'report') {
      var nx = b.nextElementSibling; if (nx && nx.className === 'rpt') { nx.remove(); return; }
      var sp = document.createElement('span'); sp.className = 'rpt';
      sp.innerHTML = ' ' + ['Спам', 'Оскорбления', 'Неприемлемое', 'Другое'].map(function (t) { return '<button type="button" class="lk" data-act="reportgo" data-kind="' + esc(b.getAttribute('data-kind')) + '" data-id="' + esc(id) + '" data-reason="' + t + '">' + t + '</button>'; }).join(' · ');
      b.after(sp);
    } else if (act === 'reportgo') {
      var kind = b.getAttribute('data-kind'), src = (kind === 'chat' ? chat : posts).filter(function (x) { return x.id === id; })[0];
      if (!src) { flash('Сообщение уже удалено.'); return; }
      var rep = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), kind: kind, ref: id, target: src.from, text: (src.text || '').slice(0, 200) + (src.img ? ' [фото]' : ''), reason: b.getAttribute('data-reason'), at: Date.now() };
      var rr = db.doc('reports/' + uid); b.disabled = true;
      rr.get().then(function (s) { var l = s.exists && Array.isArray((s.data() || {}).list) ? s.data().list.slice() : []; l.push(rep); return rr.set({ list: l.slice(-40) }); })
        .then(function () { flash('Жалоба отправлена администратору.'); if (b.parentNode) b.parentNode.remove(); }, function (er) { b.disabled = false; flash(errText(er)); });
    } else if (act === 'modact') {
      var del = b.getAttribute('data-del') === '1', col = b.getAttribute('data-kind') === 'chat' ? 'chat/' : 'posts/', refid = b.getAttribute('data-ref'); b.disabled = true;
      (del ? db.doc(col + refid).delete() : Promise.resolve()).then(function () { return db.doc('resolved/' + id).set({ at: Date.now() }); })
        .then(function () { b.disabled = false; flash(del ? 'Сообщение удалено, жалоба закрыта.' : 'Жалоба закрыта.'); }, function () { b.disabled = false; flash('Не удалось выполнить.'); });
    } else if (act === 'delpost' || act === 'delchat') {
      if (!b.getAttribute('data-armed')) { b.setAttribute('data-armed', '1'); b.textContent = 'Точно?'; setTimeout(function () { if (b.isConnected) { b.removeAttribute('data-armed'); b.textContent = 'Удалить'; } }, 4000); return; }
      db.doc((act === 'delpost' ? 'posts/' : 'chat/') + id).delete().catch(function () { flash('Не удалось удалить.'); });
    }
  });

  function whereLabel() { var r = route(); return { feed: 'Лента', 'feed-subs': 'Лента', chat: 'Общий чат', pixels: 'Полотно', search: 'Поиск', settings: 'Настройки', welcome: 'Регистрация', u: 'Профиль @' + (r.h || ''), followers: 'Подписчики @' + (r.h || ''), following: 'Подписки @' + (r.h || ''), photos: 'Фото @' + (r.h || '') }[r.v] || ''; }
  function setPresence() { if (room) room.presence({ name: myP ? myP.name : 'Гость', at: whereLabel() }).catch(function () {}); }
  function renderOnline() {
    var n = $('hereN'), box = $('onlinebox');
    if (!room) { n.textContent = '–'; box.textContent = 'Список онлайна здесь недоступен.'; return; }
    var list = [];
    room.peers().forEach(function (p) {
      if (p.kind !== 'viewer') return;
      var pr = p.presence || {}, name = typeof pr.name === 'string' && pr.name.trim() ? pr.name.trim().slice(0, 24) : 'Гость', at = typeof pr.at === 'string' ? pr.at.slice(0, 40) : '';
      list.push('<div><b>' + esc(name) + '</b>' + (p.isMe && p.sameTab ? ' (ты)' : '') + (at ? '<br><span class="small">' + esc(at) + '</span>' : '') + '</div>');
    });
    n.textContent = String(list.length || 1);
    box.innerHTML = list.length ? list.join('') : 'Только ты.';
  }

  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, lastSp = 0, glyphs = ['✦', '♡', '✧', '★'];
  if (!calm) document.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    var now = Date.now(); if (now - lastSp < 70) return; lastSp = now;
    var s = document.createElement('span'); s.className = 'sp'; s.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
    s.style.left = e.clientX + 6 + 'px'; s.style.top = e.clientY + 6 + 'px';
    document.body.appendChild(s); setTimeout(function () { s.remove(); }, 900);
  });

  var cozyOn = false, cozyTimer = null, cb = $('cozy');
  try { cozyOn = localStorage.getItem('pk-cozy') === '1'; } catch (e) {}
  function petal() {
    var s = document.createElement('span'); s.className = 'petal'; s.textContent = ['✿', '❀', '♡'][Math.floor(Math.random() * 3)];
    s.style.left = Math.random() * 100 + 'vw'; s.style.fontSize = 12 + Math.random() * 10 + 'px'; s.style.animationDuration = 7 + Math.random() * 6 + 's';
    document.body.appendChild(s); setTimeout(function () { s.remove(); }, 14000);
  }
  function setCozy(on) {
    cozyOn = on; cb.textContent = 'Уют: ' + (on ? 'вкл' : 'выкл'); cb.setAttribute('aria-pressed', String(on));
    clearInterval(cozyTimer); if (on) cozyTimer = setInterval(petal, 900);
    try { localStorage.setItem('pk-cozy', on ? '1' : '0'); } catch (e) {}
  }
  if (calm) cb.hidden = true; else { cb.addEventListener('click', function () { setCozy(!cozyOn); }); setCozy(cozyOn); }

  document.addEventListener('click', function (e) {
    var s = e.target.closest('.pxs');
    if (s) { pxSel = Number(s.getAttribute('data-col')); document.querySelectorAll('.pxs').forEach(function (b) { b.classList.toggle('on', b === s); }); return; }
    var c = e.target.closest('.pxc'); if (!c) return;
    if (!db || !uid || !myP) { flash('Чтобы рисовать, войди и создай профиль.'); return; }
    if (canWrite === false) { flash('Для рисования нужен доступ участника.'); return; }
    var left = pxMine() + PX_CD - Date.now(); if (left > 0) { flash('Подожди ещё ' + Math.ceil(left / 1000) + ' с.'); return; }
    var k = c.getAttribute('data-p'), prev = pixels[k], now = Date.now();
    pixels[k] = { c: pxSel, by: uid, at: now }; c.style.background = PX_COL[pxSel]; pxTick();
    db.doc('pixels/' + k).set({ c: pxSel, by: uid, at: now }).catch(function () {
      if (prev) pixels[k] = prev; else delete pixels[k];
      $('bottom').innerHTML = bottomHtml(); pxTick(); flash('Не получилось: возможно, ещё не прошла минута.');
    });
  });
  setInterval(pxTick, 1000);

  window.addEventListener('hashchange', function () { renderData(); myKey = myP ? myP.uid : ''; renderComp(); setPresence(); window.scrollTo(0, 0); });
  renderData();

  function startDb() {
    var timer = setTimeout(function () { if (!allGot() && status === 'wait') { status = 'slow'; renderData(); } }, 10000);
    function upd() { if (allGot()) { clearTimeout(timer); status = 'ok'; } renderData(); setPresence(); }
    function fail() { clearTimeout(timer); status = 'err'; renderData(); renderComp(); }
    db.collection('profiles').onSnapshot(function (s) { profiles = s.docs.map(normProfile); got.p = 1; upd(); }, fail);
    db.collection('posts').onSnapshot(function (s) { posts = s.docs.map(normPost); got.o = 1; upd(); }, fail);
    db.collection('follows').onSnapshot(function (s) { follows = s.docs.map(function (d) { var x = d.data() || {}; return { a: String(x.a || ''), b: String(x.b || '') }; }); got.f = 1; upd(); }, fail);
    db.collection('likes').onSnapshot(function (s) { likes = s.docs.map(function (d) { var x = d.data() || {}; return { post: String(x.post || ''), by: String(x.by || '') }; }); got.l = 1; upd(); }, fail);
    db.collection('gifts').onSnapshot(function (s) { gifts = s.docs.map(function (d) { var x = d.data() || {}; return { from: String(x.from || ''), to: String(x.to || ''), kind: GIFT[x.kind] ? x.kind : 'heart', at: Number(x.at) || 0 }; }); got.g = 1; upd(); }, fail);
    db.collection('pixels').onSnapshot(function (s) {
      var m = {}; s.docs.forEach(function (d) { var x = d.data() || {}; m[d.id] = { c: pick(x.c, 16), by: String(x.by || ''), at: Number(x.at) || 0 }; });
      pixels = m; if (route().v === 'pixels') { $('bottom').innerHTML = bottomHtml(); pxTick(); }
    }, function () {});
    startAdmin();
    db.collection('blocks').onSnapshot(function (s) { blocks = s.docs.map(function (d) { var x = d.data() || {}; return { a: String(x.a || ''), b: String(x.b || '') }; }); got.b = 1; upd(); }, fail);
    db.collection('chat').orderBy('at', 'desc').limit(100).onSnapshot(function (s) { chat = s.docs.map(function (d) { var x = d.data() || {}; return { id: d.id, from: String(x.from || ''), text: String(x.text || '').slice(0, 300), at: Number(x.at) || 0 }; }); got.c = 1; upd(); }, fail);
  }

  var C = window.claude;
  if (!C || !C.use) { status = 'nodb'; renderData(); renderOnline(); }
  else {
    C.use('db').then(function (d) { if (!d) { status = 'nodb'; renderData(); return; } db = d; startDb(); renderComp(); }).catch(function () { status = 'nodb'; renderData(); });
    C.use('room').then(function (r) { if (!r) { renderOnline(); return; } room = r; r.onPeers(renderOnline); setPresence(); renderOnline(); }).catch(renderOnline);
    C.use('user').then(function (u) {
      if (!u) return;
      if (u.id) u.id().then(function (v) { uid = v || null; renderData(); renderComp(); }).catch(function () {});
      u.can('data.write').then(function (v) { canWrite = v; renderComp(); }).catch(function () {});
      u.canEdit().then(function (v) { isAdmin = !!v; startAdmin(); renderData(); }).catch(function () {});
    }).catch(function () {});
  }
})();
