/* 核心：数据索引 / 工具函数 / 导航 / 详情渲染 */
(function () {
  var K = window.__KB || {}, T = (K.tools || {}), X = window.__EXTRA || {};
  window.APP = { K: K, T: T, X: X, ALL: [], views: {}, sheets: [] };
  /* T / X 改为动态取值，便于大体积数据（原文、玄学）延迟载入后立刻可用 */
  Object.defineProperty(APP, 'T', { get: function () { return (APP.K && APP.K.tools) || {}; }, configurable: true });
  Object.defineProperty(APP, 'X', { get: function () { return window.__EXTRA || {}; }, configurable: true });

  /* ---------- 基础工具 ---------- */
  window.$ = function (id) { return document.getElementById(id); };
  window.$$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  window.esc = esc;

  function hi(s, term) {
    s = esc(s);
    if (!term) return s;
    var t = esc(term).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    try { return s.replace(new RegExp(t, 'gi'), function (m) { return '<mark>' + m + '</mark>'; }); } catch (e) { return s; }
  }
  window.hi = hi;

  function md(s) {
    var lines = esc(s || '').split('\n'), out = [], inUl = false, inTable = false, tbl = []; var inQuote = false;
    function flushTable() {
      if (!tbl.length) return;
      out.push('<table class="md">' + tbl.map(function (r, i) {
        if (/^\|?[\s:\-|]+\|?$/.test(r)) return '';
        var cells = r.replace(/^\|/, '').replace(/\|$/, '').split('|');
        return '<tr>' + cells.map(function (c) { return (i === 0 ? '<th>' : '<td>') + c.trim() + (i === 0 ? '</th>' : '</td>'); }).join('') + '</tr>';
      }).join('') + '</table>'); tbl = [];
    }
    lines.forEach(function (line) {
      if (/^\s*\|/.test(line)) { if (inUl) { out.push('</ul>'); inUl = false; } inTable = true; tbl.push(line.trim()); return; }
      if (inTable) { flushTable(); inTable = false; }
      if (/^\s*>\s?/.test(line)) { out.push('<blockquote>' + line.replace(/^\s*>\s?/, '') + '</blockquote>'); return; }
      if (/^\s*[-*]\s+/.test(line)) { if (!inUl) { out.push('<ul>'); inUl = true; } out.push('<li>' + line.replace(/^\s*[-*]\s+/, '') + '</li>'); return; }
      if (inUl) { out.push('</ul>'); inUl = false; }
      var m = line.match(/^\s*(#{1,6})\s+(.*)$/);
      if (m) { var lv = Math.min(m[1].length + 2, 5); out.push('<h' + lv + '>' + m[2] + '</h' + lv + '>'); return; }
      if (!line.trim()) { out.push(''); return; }
      out.push('<p>' + line + '</p>');
    });
    if (inUl) out.push('</ul>');
    if (inTable) flushTable();
    return out.join('').replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>').replace(/`([^`\n]+)`/g, '<code>$1</code>');
  }
  window.md = md;

  function field(k, v, term) {
    if (v == null || v === '' || (Array.isArray(v) && !v.length)) return '';
    var val = Array.isArray(v) ? v.map(function (x) { return typeof x === 'object' ? JSON.stringify(x) : x; }).join('\n') : (typeof v === 'object' ? JSON.stringify(v, null, 1) : v);
    return '<div class="sec"><h3>' + esc(k) + '</h3><div class="body">' + md(val) + '</div></div>';
  }
  window.field = field;

  window.toast = function (msg) {
    var t = $('toast'); t.textContent = msg; t.classList.add('on');
    clearTimeout(window.__toastT); window.__toastT = setTimeout(function () { t.classList.remove('on'); }, 1800);
  };

  /* ---------- 本地存储 ---------- */
  function lsGet(k, def) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch (e) { return def; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { toast('本地存储不可用：' + e.message); return false; } }
  window.lsGet = lsGet; window.lsSet = lsSet;

  var FAVKEY = 'nihaixia_kb_fav_v2';
  var favs = lsGet(FAVKEY, {});
  window.FAV = {
    has: function (t, title) { return !!favs[t + '|' + title]; },
    toggle: function (t, title) {
      var k = t + '|' + title;
      if (favs[k]) delete favs[k]; else favs[k] = { type: t, title: title, at: Date.now() };
      lsSet(FAVKEY, favs);
      if (window.APP.views.fav) APP.views.fav();
      return !!favs[k];
    },
    list: function () { return Object.keys(favs).map(function (k) { return favs[k]; }).sort(function (a, b) { return (b.at || 0) - (a.at || 0); }); },
    all: function () { return favs; }
  };
  APP.FAV = window.FAV;

  /* ---------- 检索索引 ---------- */
  var ALL = APP.ALL;
  function add(type, title, obj, extra, tagClass) {
    ALL.push({
      type: type, title: String(title || '未命名'), obj: obj, extra: extra || '', tagClass: tagClass || '',
      text: (title + ' ' + JSON.stringify(obj || {}) + ' ' + (extra || '')).toLowerCase()
    });
  }
  (K.formulas || []).forEach(function (o) { add('方剂', o.name, o, (o.category || '') + ' ' + (o.meridian || '') + ' ' + (o.alias || '')); });
  (K.herbs || []).forEach(function (o) { add('本草', o.name, o, (o.category || '') + ' ' + (o.nature || '')); });
  (K.acupoints || []).forEach(function (o) { add('穴位', o.name, o, (o.meridian || '')); });
  (K.acupuncture || []).forEach(function (o) { add('针灸处方', o.symptom, o, (o.category || '') + ' ' + (o.aliases || []).join(' ')); });
  (K.texts || []).forEach(function (o) { add(o.book || '古籍', o.title, { content: o.content, book: o.book, title: o.title }, o.book || ''); });
  (K.prescriptions || []).forEach(function (c) {
    (c.items || c.entries || []).forEach(function (o) { add('处方', o.name || o.title || '', o, c.name || ''); });
  });

  /* 延迟载入大体积数据（原文 / 玄学）后重建检索索引 */
  APP.reindex = function () {
    ALL.length = 0;
    (K.formulas || []).forEach(function (o) { add('方剂', o.name, o, (o.category || '') + ' ' + (o.meridian || '') + ' ' + (o.alias || '')); });
    (K.herbs || []).forEach(function (o) { add('本草', o.name, o, (o.category || '') + ' ' + (o.nature || '')); });
    (K.acupoints || []).forEach(function (o) { add('穴位', o.name, o, (o.meridian || '')); });
    (K.acupuncture || []).forEach(function (o) { add('针灸处方', o.symptom, o, (o.category || '') + ' ' + (o.aliases || []).join(' ')); });
    (K.texts || []).forEach(function (o) { add(o.book || '古籍', o.title, { content: o.content, book: o.book, title: o.title }, o.book || ''); });
    (K.prescriptions || []).forEach(function (c) {
      (c.items || c.entries || []).forEach(function (o) { add('处方', o.name || o.title || '', o, c.name || ''); });
    });
    return ALL.length;
  };

  /* 按需加载数据脚本：texts 原文 8.8MB / extra 玄学 1.2MB */
  var _lazyMap = { texts: 'data/texts.js?v=20261205', extra: 'data/extra.js?v=20261205' }, _lazyP = {};
  APP.ensure = function (key) {
    if (key === 'texts' && K.texts && K.texts.length) return Promise.resolve(K.texts);
    if (key === 'extra' && window.__EXTRA) return Promise.resolve(window.__EXTRA);
    if (_lazyP[key]) return _lazyP[key];
    _lazyP[key] = new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = _lazyMap[key];
      s.onload = function () { try { APP.reindex(); } catch (e) { } res(key === 'texts' ? K.texts : window.__EXTRA); };
      s.onerror = function () { delete _lazyP[key]; rej(new Error('load ' + key + ' failed')); };
      document.head.appendChild(s);
    });
    return _lazyP[key];
  };
  /* 空闲时后台预取，不阻塞首屏 */
  window.addEventListener('load', function () {
    setTimeout(function () { APP.ensure('texts').catch(function () { }); }, 1500);
    setTimeout(function () { APP.ensure('extra').catch(function () { }); }, 3000);
  });

  APP.find = function (type, title) {
    for (var i = 0; i < ALL.length; i++) if (ALL[i].type === type && ALL[i].title === title) return ALL[i];
    return null;
  };
  APP.search = function (term, filter) {
    term = String(term || '').trim().toLowerCase();
    var pool = ALL.filter(function (x) {
      if (filter && !filter(x)) return false;
      return !term || x.text.indexOf(term) >= 0;
    });
    if (term) pool.sort(function (a, b) {
      var at = a.title.toLowerCase().indexOf(term), bt = b.title.toLowerCase().indexOf(term);
      return (at < 0 ? 99 : at) - (bt < 0 ? 99 : bt);
    });
    return pool;
  };

  function brief(x) {
    var o = x.obj || {};
    if (x.type === '方剂') return (o.indication || '') + (o.components && o.components.length ? '｜组成：' + o.components.map(function (c) { return c.name; }).join('、') : '');
    if (x.type === '本草') return (o.action || '') + '｜' + (o.original || '');
    if (x.type === '穴位') return (o.description || '') + '｜定位：' + (o.location || '');
    if (x.type === '针灸处方') return '取穴：' + (o.acupoints || []).join('、') + (o.aliases && o.aliases.length ? '｜别名：' + o.aliases.join('、') : '');
    if (x.type === '处方') return Object.keys(o).map(function (k) { return k + '：' + o[k]; }).join(' ');
    return String(o.content || '').replace(/[#>*|`]/g, ' ');
  }
  APP.brief = brief;

  /* ---------- 层与导航 ---------- */
  function openSheet(opts) {
    opts = opts || {};
    var layer = document.createElement('section');
    layer.className = 'sheet';
    layer.innerHTML =
      '<div class="bar">' +
      '<div class="back" role="button" aria-label="返回"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></div>' +
      '<h2>' + esc(opts.title || '') + '</h2>' +
      '<div class="acts"></div>' +
      '</div><div class="body"></div>';
    $('layers').appendChild(layer);
    var obj = { el: layer, body: layer.querySelector('.body'), bar: layer.querySelector('.bar'), acts: layer.querySelector('.acts') };
    layer.querySelector('.back').onclick = function () { closeSheet(obj); };
    APP.sheets.push(obj);
    void layer.offsetWidth; /* 强制回流，保证过渡在后台标签页也生效 */
    layer.classList.add('in');
    if (opts.onBuild) opts.onBuild(obj);
    return obj;
  }
  function closeSheet(obj) {
    obj = obj || APP.sheets[APP.sheets.length - 1];
    if (!obj) return;
    var i = APP.sheets.indexOf(obj);
    if (i >= 0) APP.sheets.splice(i, 1);
    obj.el.classList.remove('in');
    setTimeout(function () { if (obj.el.parentNode) obj.el.parentNode.removeChild(obj.el); }, 240);
  }
  APP.openSheet = openSheet; APP.closeSheet = closeSheet;
  APP.closeAll = function () { while (APP.sheets.length) closeSheet(APP.sheets[APP.sheets.length - 1]); };

  function iconBtn(name, path, onClick, active) {
    var b = document.createElement('div');
    b.className = 'act' + (active ? ' on' : '');
    b.setAttribute('title', name); b.setAttribute('role', 'button');
    b.innerHTML = '<svg viewBox="0 0 24 24">' + path + '</svg>';
    b.onclick = onClick;
    return b;
  }
  APP.iconBtn = iconBtn;

  /* ---------- 详情 ---------- */
  function detailHTML(x, term) {
    var o = x.obj || {}, h = '';
    var tags = [];
    if (o.meridian) tags.push(o.meridian);
    if (o.category) tags.push(o.category);
    if (o.nature) tags.push(o.nature);
    if (o.book) tags.push(o.book);
    if (o.attribute) tags.push(o.attribute);
    if (x.type === '本草' && o.flavor) tags.push(o.flavor);
    h += '<div class="hero"><h2>' + esc(x.title) + '</h2>' +
      '<div class="tags">' + tags.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</div></div>';

    if (x.type === '方剂') {
      var cs = o.components || [];
      if (cs.length) h += '<div class="sec"><h3>组成</h3><div class="body">' +
        cs.map(function (c) { return '<div class="comp"><b>' + esc(c.name) + '</b><span>' + esc(c.dosage || '') + (c.role ? ' · ' + esc(c.role) : '') + '</span></div>'; }).join('') + '</div></div>';
      if (o.indication) h += '<div class="sec"><h3>适应证</h3><div class="body">' + md(o.indication) + '</div></div>';
      if (o.contraindication) h += '<div class="sec"><h3>禁忌</h3><div class="callout">' + esc(o.contraindication) + '</div></div>';
      if (o.dosage) h += field('煎服法', o.dosage);
      if (o.explanation) h += '<div class="sec"><h3>倪海厦解读</h3><div class="callout gold">' + esc(o.explanation) + '</div></div>';
      if (o.alias) h += field('别名', o.alias);
      if ((o.keywords || []).length) h += '<div class="sec"><h3>关键词</h3><div class="tag-row">' +
        o.keywords.map(function (k) { return '<span class="chip sm" data-k="' + esc(k) + '">' + esc(k) + '</span>'; }).join('') + '</div></div>';
    } else if (x.type === '本草') {
      h += field('性味归经', [o.nature || o.flavor, (o.meridians || []).join('、')].filter(Boolean).join(' · '));
      h += field('分类', o.category);
      if (o.original) h += '<div class="sec"><h3>《本经》原文</h3><div class="callout green">' + esc(o.original) + '</div></div>';
      h += field('药性解读', o.action);
      h += field('用量', o.dosage);
      h += field('禁忌', o.contraindication);
      h += field('临床笔记', o.clinical_notes);
      h += field('历代注解', o.historical_notes);
      h += field('药物比较', o.herb_comparisons);
    } else if (x.type === '穴位') {
      h += field('经络', o.meridian);
      h += field('定位', o.location);
      h += field('主治', o.description);
      h += field('针刺', o.needling);
      h += field('灸法', o.moxibustion);
      h += field('临床笔记', o.clinicalNotes);
      h += field('禁忌', o.contraindication);
    } else if (x.type === '针灸处方') {
      h += field('类别', o.category);
      if ((o.aliases || []).length) h += field('别名', o.aliases);
      if ((o.acupoints || []).length) h += '<div class="sec"><h3>取穴</h3><div class="body">' +
        o.acupoints.map(function (p) { return '<div class="comp"><b>' + esc(p.name || p) + '</b><span>' + esc(p.method || '') + '</span></div>'; }).join('') + '</div></div>';
      var raw = o.raw || {};
      Object.keys(raw).forEach(function (k) { if (['symptom', 'aliases', 'acupoints'].indexOf(k) < 0) h += field(k, raw[k]); });
    } else if (x.type === '处方') {
      Object.keys(o).forEach(function (k) { if (k !== 'name' && k !== 'title') h += field(k, o[k]); });
    } else {
      h += '<div class="sec"><div class="body reader" style="padding:0">' + md(o.content || '') + '</div></div>';
    }
    return h;
  }
  APP.detailHTML = detailHTML;

  APP.openDetail = function (x) {
    if (!x) { toast('未找到条目'); return; }
    var sheet = openSheet({ title: x.type });
    sheet.body.innerHTML = detailHTML(x);
    var fav = APP.FAV.has(x.type, x.title);
    var b = iconBtn(fav ? '取消收藏' : '收藏', '<path d="M6 4h12v16l-6-4.2L6 20V4Z"/>', function () {
      var on = APP.FAV.toggle(x.type, x.title);
      b.classList.toggle('on', on);
      toast(on ? '已收藏' : '已取消收藏');
    }, fav);
    sheet.acts.appendChild(b);
    // 关键词 chip → 搜索
    $$('.chip[data-k]', sheet.body).forEach(function (c) {
      c.onclick = function () { APP.closeAll(); APP.gotoSearch(c.dataset.k); };
    });
    return sheet;
  };

  /* ---------- tab 切换 ---------- */
  APP.tab = 'knowledge';
  APP.gotoTab = function (name) {
    APP.tab = name;
    $$('.screen').forEach(function (s) { s.classList.toggle('on', s.id === 's-' + name); });
    $$('#tabbar .tab').forEach(function (t) { t.classList.toggle('on', t.dataset.tab === name); });
    if (APP.views[name]) APP.views[name]();
    $('screens').scrollTop = 0;
  };
  $$('#tabbar .tab').forEach(function (t) { t.onclick = function () { APP.gotoTab(t.dataset.tab); }; });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && APP.sheets.length) closeSheet();
  });

  /* 3D 图谱 */
  APP.open3D = function () {
    /* 通过 http/https 访问（GitHub Pages 或本地服务）时，直接用相对路径打开 3D 页面 */
    if (window.location.protocol !== 'file:') {
      window.open('tcm3d/demo/index.html', '_blank');
      return;
    }
    var u = 'http://127.0.0.1:8765/demo/index.html';
    var open = function () { window.open(u, '_blank'); };
    var help = function () {
      var sh = openSheet({ title: '3D 经络穴位图谱' });
      sh.body.innerHTML =
        '<div class="hero"><h2>3D 经络穴位图谱</h2><div class="tags"><span>361 穴</span><span>14 经脉</span><span>真实解剖模型</span></div></div>' +
        '<div class="sec"><h3>还没启动服务</h3><div class="body"><p>3D 图谱是一个独立的三维页面（tcm3d 文件夹），浏览器不允许直接双击打开它的三维模型，需要先起一个本地小服务。</p></div></div>' +
        '<div class="sec"><h3>两步打开</h3><div class="body"><p>1. 打开知识库文件夹，双击 <b>打开3D图谱.bat</b>（会弹出一个黑色服务窗口，别关）。</p>' +
        '<p>2. 浏览器会自动打开三维图谱；没有自动打开的话，再点下面的按钮。</p></div></div>' +
        '<div class="tail"><div class="btn primary" id="d3again">我已启动，重新打开</div></div>' +
        '<div class="sec"><div class="callout">服务地址固定为 http://127.0.0.1:8765 ，只在本机运行，不联网、不上传任何数据。</div></div>';
      var btn = sh.body.querySelector('#d3again');
      btn.onclick = function () {
        if (window.location.protocol === 'file:') { open(); closeSheet(sh); return; }
        try { fetch(u, { mode: 'no-cors', cache: 'no-store' }).then(function () { open(); closeSheet(sh); }).catch(function () { toast('还是连不上，确认黑色窗口还开着'); }); } catch (e) { open(); }
      };
    };
    if (window.location.protocol === 'file:') { help(); return; }
    try {
      var w = window.open('', '_blank');
      fetch(u, { mode: 'no-cors', cache: 'no-store' }).then(function () {
        if (w) { try { w.location.href = u; } catch (e) { } } else { open(); }
      }).catch(function () {
        if (w) { try { w.close(); } catch (e) { } }
        help();
      });
    } catch (e) { help(); }
  };

  APP.start = function () {
    APP.gotoTab('knowledge');
  };
})();