/* 知识库：六经 / 方剂 / 本草 / 针灸 / 内经 / 伤寒 / 搜索 */
(function () {
  var K = APP.K, T = APP.T;
  var root = $('s-knowledge');
  var kTab = 'liujing';
  var state = { q: '', jing: '全部', cat: '全部', acuSub: 'rx', acuQ: '', acuCat: '', textBook: '' };

  var ICONS = {
    liujing: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.4 4 5.6 4 9s-1.4 6.6-4 9c-2.6-2.4-4-5.6-4-9s1.4-6.6 4-9Z"/></svg>',
    fangji: '<svg viewBox="0 0 24 24"><rect x="4" y="7" width="16" height="12" rx="2"/><path d="M9 7V5a3 3 0 0 1 6 0v2M4 12h16"/></svg>',
    bencao: '<svg viewBox="0 0 24 24"><path d="M12 20V9M12 9c0-3 2.5-5 6-5 0 3.5-2.5 6-6 6M12 12c0-2.5-2-4.5-5-4.5 0 2.5 2 5 5 5"/></svg>',
    zhenjiu: '<svg viewBox="0 0 24 24"><path d="M4 20 20 4M8 4l12 12M4 8l12 12"/></svg>',
    neijing: '<svg viewBox="0 0 24 24"><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5v-13Z"/><path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5A1.5 1.5 0 0 0 20 18.5v-13Z"/></svg>',
    shanghan: '<svg viewBox="0 0 24 24"><path d="M6 3h9l4 4v14H6V3Z"/><path d="M15 3v4h4M9 12h7M9 16h7"/></svg>',
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/></svg>'
  };

  /* ---------- 六经元数据 ---------- */
  var LIUJING = [
    { name: '太阳病', wx: '寒水 · 膀胱·小肠', mai: '脉浮，头项强痛而恶寒', shi: '巳至未（上午9点-下午1点）', glyph: '☀',
      fang: ['桂枝汤', '麻黄汤', '桂枝加葛根汤', '大青龙汤', '小青龙汤', '葛根汤', '麻杏石甘汤'], chips: ['脉浮', '头项强痛', '恶寒', '发热'] },
    { name: '阳明病', wx: '燥金 · 胃·大肠', mai: '脉洪大，身热汗出，不恶寒反恶热', shi: '申至戌（下午3点-晚上9点）', glyph: '☲',
      fang: ['白虎汤', '白虎加人参汤', '大承气汤', '小承气汤', '调胃承气汤', '茵陈蒿汤', '竹叶石膏汤'], chips: ['脉洪大', '身热汗出', '不恶寒', '反恶热'] },
    { name: '少阳病', wx: '风木 · 胆·三焦', mai: '脉弦，口苦咽干目眩', shi: '寅至辰（凌晨3点-上午9点）', glyph: '☴',
      fang: ['小柴胡汤', '大柴胡汤', '柴胡桂枝汤', '柴胡加龙骨牡蛎汤', '柴胡桂枝干姜汤', '柴胡加芒硝汤', '四逆散'], chips: ['脉弦', '口苦', '咽干', '目眩'] },
    { name: '太阴病', wx: '湿土 · 脾·肺', mai: '脉缓弱，腹满而吐，食不下，自利益甚', shi: '亥至丑（晚上9点-凌晨3点）', glyph: '☷',
      fang: ['理中汤', '桂枝加芍药汤', '桂枝加大黄汤', '厚朴生姜半夏甘草人参汤', '小建中汤', '吴茱萸汤', '大黄附子汤'], chips: ['脉缓弱', '腹满而吐', '食不下', '自利益甚'] },
    { name: '少阴病', wx: '君火/寒水 · 心·肾', mai: '脉微细，但欲寐', shi: '子至寅（晚上11点-凌晨5点）', glyph: '☵',
      fang: ['四逆汤', '真武汤', '附子汤', '麻黄附子细辛汤', '黄连阿胶汤', '猪苓汤', '桃花汤'], chips: ['脉微细', '但欲寐', '四肢厥逆', '下利清谷'] },
    { name: '厥阴病', wx: '风木/相火 · 肝·心包', mai: '脉弦或微欲绝，寒热错杂', shi: '丑至卯（凌晨1点-早上7点）', glyph: '☳',
      fang: ['乌梅丸', '当归四逆汤', '吴茱萸汤', '白头翁汤', '麻黄升麻汤', '干姜黄芩黄连人参汤', '温经汤'], chips: ['脉弦', '手足厥寒', '寒热错杂', '消渴'] }
  ];

  /* ---------- 节气 ---------- */
  var TERMS = ['小寒', '大寒', '立春', '雨水', '惊蛰', '春分', '清明', '谷雨', '立夏', '小满', '芒种', '夏至', '小暑', '大暑', '立秋', '处暑', '白露', '秋分', '寒露', '霜降', '立冬', '小雪', '大雪', '冬至'];
  var TERM_DEG = { 立春: 315, 雨水: 330, 惊蛰: 345, 春分: 0, 清明: 15, 谷雨: 30, 立夏: 45, 小满: 60, 芒种: 75, 夏至: 90, 小暑: 105, 大暑: 120, 立秋: 135, 处暑: 150, 白露: 165, 秋分: 180, 寒露: 195, 霜降: 210, 立冬: 225, 小雪: 240, 大雪: 255, 冬至: 270, 小寒: 285, 大寒: 300 };
  var TERM_RANGE = { 小寒: '1月5-7日', 大寒: '1月20-21日', 立春: '2月3-5日', 雨水: '2月18-20日', 惊蛰: '3月5-7日', 春分: '3月20-22日', 清明: '4月4-6日', 谷雨: '4月19-21日', 立夏: '5月5-7日', 小满: '5月20-22日', 芒种: '6月5-7日', 夏至: '6月21-22日', 小暑: '7月6-8日', 大暑: '7月22-24日', 立秋: '8月7-9日', 处暑: '8月22-24日', 白露: '9月7-9日', 秋分: '9月22-24日', 寒露: '10月8-9日', 霜降: '10月23-24日', 立冬: '11月7-8日', 小雪: '11月22-23日', 大雪: '12月6-8日', 冬至: '12月21-23日' };

  function seasonNow() {
    var now = new Date(), year = now.getFullYear(), list = [];
    try {
      var lunar = Solar.fromDate(now).getLunar(), tbl = lunar.getJieQiTable();
      Object.keys(tbl).forEach(function (k) {
        if (TERMS.indexOf(k) < 0) return;
        var s = tbl[k]; if (!s) return;
        var d = new Date(s.getYear(), s.getMonth() - 1, s.getDay());
        list.push({ name: k, date: d });
      });
    } catch (e) { }
    if (!list.length) {
      // 兜底：按典型日期推算
      TERMS.forEach(function (t) {
        var r = TERM_RANGE[t].match(/(\d+)月(\d+)/); if (!r) return;
        var m = +r[1], d = +r[2];
        [year - 1, year, year + 1].forEach(function (y) { list.push({ name: t, date: new Date(y, m - 1, d) }); });
      });
    }
    list = list.filter(function (x) { return x.date.getFullYear() === year - 1 || x.date.getFullYear() === year || x.date.getFullYear() === year + 1; });
    list.sort(function (a, b) { return a.date - b.date; });
    var today = new Date(year, now.getMonth(), now.getDate()), cur = null, next = null;
    list.forEach(function (x) {
      if (x.date <= today) cur = x;
      if (x.date > today && !next) next = x;
    });
    if (!cur) cur = list[0];
    if (!next) next = list[0];
    var days = Math.round((next.date - today) / 86400000);
    return { cur: cur, next: next, days: days };
  }

  /* ---------- 通用渲染 ---------- */
  function header(title, withSeasonTitle) {
    return '<div class="hd"><h1>' + esc(title) + '</h1><span class="grow"></span>' +
      '<div class="iconbtn" id="kb3d" title="3D 经络穴位图谱"><svg viewBox="0 0 24 24"><path d="M12 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z"/><path d="M12 9v6M6 13l6 2 6-2M8 21l4-6 4 6"/></svg></div></div>';
  }

  function navRow(cur) {
    var items = [['liujing', '六经'], ['fangji', '方剂'], ['bencao', '本草'], ['zhenjiu', '针灸'], ['neijing', '内经'], ['shanghan', '伤寒'], ['search', '搜索']];
    return '<div class="navrow">' + items.map(function (x) {
      return '<div class="navitem' + (cur === x[0] ? ' on' : '') + '" data-ktab="' + x[0] + '">' + ICONS[x[0]] + '<span>' + x[1] + '</span></div>';
    }).join('') + '</div>';
  }

  function searchBar(placeholder, id) {
    return '<div class="searchbar">' + ICONS.search + '<input id="' + (id || 'kbq') + '" placeholder="' + esc(placeholder) + '" value="' + esc(state.q) + '" autocomplete="off"></div>';
  }

  function cardItem(x, term, badge) {
    return '<div class="lcard" data-title="' + esc(x.title) + '" data-type="' + esc(x.type) + '">' +
      '<div class="lh"><h4>' + hi(x.title, term) + '</h4>' + (badge ? '<span class="badge">' + esc(badge) + '</span>' : '') + '<span class="chev">›</span></div>' +
      '<div class="tagline">' + esc([x.obj && x.obj.meridian, x.obj && x.obj.category, x.obj && x.obj.meridian ? '' : x.type].filter(Boolean).join(' · ')) + '</div>' +
      '<p>' + hi(APP.brief(x).slice(0, 110), term) + '</p></div>';
  }

  function bindCards(container) {
    $$('.lcard', container).forEach(function (el) {
      el.onclick = function () {
        var x = APP.find(el.dataset.type, el.dataset.title);
        if (x) APP.openDetail(x);
      };
    });
  }

  /* ---------- 六经首页 ---------- */
  function renderLiujing() {
    var s = seasonNow();
    var solarData = (T.solar || []).filter(function (x) { return x.term === s.cur.name; })[0];
    var h = header('知识库') + navRow('liujing');
    h += '<div class="season" id="seasonCard"><div class="ico">❄</div><div class="txt">' +
      '<h3>当前节气 · ' + esc(s.cur.name) + '</h3>' +
      '<p>约 ' + (TERM_RANGE[s.cur.name] || '') + ' · 太阳黄经 ' + (TERM_DEG[s.cur.name] || '') + '°<br>24 节气健康知识 · 倪师节气养生解析</p>' +
      '</div><div class="far">距' + esc(s.next.name) + ' ' + s.days + ' 天 ›</div></div>';

    h += '<div class="tool" id="home3d" style="margin-top:12px"><div class="tile b" style="font-size:14px;font-weight:700;letter-spacing:.5px">3D</div>' +
      '<div class="tt"><b>3D 经络穴位图谱</b><span>361 穴 · 14 经脉 · 真实解剖模型，可旋转缩放</span></div><div class="chev">›</div></div>';

    h += '<div class="jxgrid">';
    LIUJING.forEach(function (j, i) {
      var fang = j.fang.filter(function (n) { return !!APP.find('方剂', n); });
      h += '<div class="jx" data-jx="' + i + '">' +
        '<div class="top"><div class="glyph">' + j.glyph + '</div><div><h3>' + j.name + '</h3>' +
        '<div class="sub">' + esc(j.wx) + '</div>' +
        '<div class="line"><b>核心脉证</b>：' + esc(j.mai) + '</div>' +
        '<div class="line" style="margin-top:2px;color:#8A7361">欲解时：' + esc(j.shi) + '</div></div><div class="arrow">⌄</div></div>' +
        '<div class="more"><div class="blocktt">核心脉证</div><div class="chips">' +
        j.chips.map(function (c) { return '<span class="chip sm" data-k="' + esc(c) + '">' + esc(c) + '</span>'; }).join('') +
        '</div><div class="blocktt">常用方剂（' + fang.length + '）</div><div class="chips">' +
        fang.map(function (n) { return '<span class="chip" data-fang="' + esc(n) + '">' + esc(n) + '</span>'; }).join('') +
        '</div><div class="detail-link" data-jxmore="' + i + '">查看详情 ›</div></div></div>';
    });
    h += '</div>';
    h += '<div class="aboutline"><a href="关于.html">关于本站 · 数据来源与免责声明</a></div>';
    root.innerHTML = h;

    $('kb3d') && ($('kb3d').onclick = APP.open3D);
    $('home3d') && ($('home3d').onclick = APP.open3D);
    $$('.navitem', root).forEach(function (n) { n.onclick = function () { kTab = n.dataset.ktab; state.q = ''; render(); }; });
    $('seasonCard').onclick = function () {
      if (!solarData) { toast('未找到该节气数据'); return; }
      openSolar(solarData);
    };
    $$('.jx', root).forEach(function (card) {
      card.onclick = function (e) {
        var more = e.target.closest('[data-jxmore]'), chip = e.target.closest('[data-k]'), fang = e.target.closest('[data-fang]');
        if (more) { openJing(+more.dataset.jxmore); return; }
        if (chip) { gotoSearch(chip.dataset.k); return; }
        if (fang) { var x = APP.find('方剂', fang.dataset.fang); if (x) APP.openDetail(x); return; }
        card.classList.toggle('open');
      };
    });
  }

  function openSolar(x) {
    var sh = APP.openSheet({ title: x.term });
    sh.body.innerHTML = '<div class="hero"><h2>' + esc(x.term) + '</h2><div class="tags"><span>二十四节气</span><span>太阳黄经 ' + (TERM_DEG[x.term] || '') + '°</span></div></div>' +
      field('气候与起居', x.health) + field('物候', x.phenology) + field('每日调养', x.dailyRegimen) +
      field('食疗方', x.dietRecipe) + field('倪师解析', x.niShi);
  }

  function openJing(i) {
    var j = LIUJING[i];
    var list = (K.formulas || []).filter(function (f) { return (f.meridian || '').indexOf(j.name.replace('病', '')) >= 0; });
    var sh = APP.openSheet({ title: j.name });
    sh.body.innerHTML = '<div class="hero"><h2>' + j.name + '</h2><div class="tags"><span>' + esc(j.wx) + '</span><span>欲解时 ' + esc(j.shi) + '</span></div></div>' +
      '<div class="sec"><h3>核心脉证</h3><div class="callout gold">' + esc(j.mai) + '</div></div>' +
      '<div class="meta-line" style="padding-left:18px">该经相关方剂 ' + list.length + ' 首</div>' +
      '<div class="list">' + list.map(function (f) {
        return '<div class="lcard" data-title="' + esc(f.name) + '" data-type="方剂"><div class="lh"><h4>' + esc(f.name) + '</h4><span class="chev">›</span></div>' +
          '<div class="tagline">' + esc([f.meridian, f.category].filter(Boolean).join(' · ')) + '</div><p>' + esc((f.indication || '').slice(0, 90)) + '</p></div>';
      }).join('') + '</div>';
    bindCards(sh.body);
  }

  /* ---------- 方剂 ---------- */
  function renderFangji() {
    var cats = {};
    (K.formulas || []).forEach(function (f) { if (f.category) cats[f.category] = (cats[f.category] || 0) + 1; });
    var catList = Object.keys(cats).sort(function (a, b) { return cats[b] - cats[a]; }).slice(0, 14);
    var jings = ['全部', '太阳', '阳明', '少阳', '太阴', '少阴', '厥阴'];
    var h = header('知识库') + navRow('fangji');
    h += searchBar('搜索方剂名、适应证、药物组成…');
    h += '<div class="filterrow">' + jings.map(function (j) {
      return '<span class="chip' + (state.jing === j ? ' on' : '') + '" data-jing="' + j + '">' + (j === '全部' ? '全部' : j) + '</span>';
    }).join('') + '</div>';
    h += '<div class="filterrow" style="padding-top:6px">' + ['全部'].concat(catList).map(function (c) {
      return '<span class="chip sm' + (state.cat === c ? ' on' : '') + '" data-cat="' + esc(c) + '">' + esc(c) + '</span>';
    }).join('') + '</div>';

    var pool = (K.formulas || []).filter(function (f) {
      if (state.jing !== '全部' && (f.meridian || '').indexOf(state.jing) < 0) return false;
      if (state.cat !== '全部' && f.category !== state.cat) return false;
      if (!state.q) return true;
      var t = (f.name + ' ' + (f.indication || '') + ' ' + (f.components || []).map(function (c) { return c.name; }).join(' ') + ' ' + (f.explanation || '')).toLowerCase();
      return t.indexOf(state.q.toLowerCase()) >= 0;
    });
    h += '<div class="meta-line">共 ' + pool.length + ' 首方剂' + (state.jing !== '全部' || state.cat !== '全部' ? '（已筛选）' : '') + '</div>';
    h += '<div class="list">' + pool.slice(0, 300).map(function (f) {
      return '<div class="lcard" data-title="' + esc(f.name) + '" data-type="方剂"><div class="lh"><h4>' + hi(f.name, state.q) + '</h4><span class="chev">›</span></div>' +
        '<div class="tagline">' + esc([f.meridian, f.category].filter(Boolean).join(' · ')) + '</div>' +
        '<p>' + hi((f.indication || '').slice(0, 110), state.q) + '</p></div>';
    }).join('') + '</div>';
    if (!pool.length) h += '<div class="empty"><span class="big">☰</span>没有匹配的方剂</div>';
    root.innerHTML = h;

    $('kb3d') && ($('kb3d').onclick = APP.open3D);
    $$('.navitem', root).forEach(function (n) { n.onclick = function () { kTab = n.dataset.ktab; state.q = ''; render(); }; });
    var inp = $('kbq');
    inp.oninput = function () { state.q = this.value; renderFangji(); var i2 = $('kbq'); i2.focus(); i2.setSelectionRange(i2.value.length, i2.value.length); };
    $$('[data-jing]', root).forEach(function (c) { c.onclick = function () { state.jing = c.dataset.jing; renderFangji(); }; });
    $$('[data-cat]', root).forEach(function (c) { c.onclick = function () { state.cat = c.dataset.cat; renderFangji(); }; });
    bindCards(root);
  }

  /* ---------- 本草 ---------- */
  function renderBencao() {
    var cats = {};
    (K.herbs || []).forEach(function (o) { if (o.category) cats[o.category] = (cats[o.category] || 0) + 1; });
    var catList = Object.keys(cats).sort(function (a, b) { return cats[b] - cats[a]; }).slice(0, 12);
    var h = header('知识库') + navRow('bencao');
    h += searchBar('搜索本草名、性味、主治…');
    h += '<div class="filterrow">' + ['全部'].concat(catList).map(function (c) {
      return '<span class="chip sm' + (state.cat === c ? ' on' : '') + '" data-cat="' + esc(c) + '">' + esc(c) + '</span>';
    }).join('') + '</div>';
    var pool = (K.herbs || []).filter(function (o) {
      if (state.cat !== '全部' && o.category !== state.cat) return false;
      if (!state.q) return true;
      return (o.name + ' ' + (o.nature || '') + ' ' + (o.action || '') + ' ' + (o.original || '') + ' ' + (o.clinical_notes || '')).toLowerCase().indexOf(state.q.toLowerCase()) >= 0;
    });
    h += '<div class="meta-line">共 ' + pool.length + ' 味本草</div>';
    h += '<div class="list">' + pool.slice(0, 300).map(function (o) {
      return '<div class="lcard" data-title="' + esc(o.name) + '" data-type="本草"><div class="lh"><h4>' + hi(o.name, state.q) + '</h4><span class="chev">›</span></div>' +
        '<div class="tagline">' + esc([o.nature, (o.meridians || []).join('、')].filter(Boolean).join(' · ')) + '</div>' +
        '<p>' + hi((o.action || o.original || '').slice(0, 110), state.q) + '</p></div>';
    }).join('') + '</div>';
    if (!pool.length) h += '<div class="empty"><span class="big">🌿</span>没有匹配的本草</div>';
    root.innerHTML = h;

    $('kb3d') && ($('kb3d').onclick = APP.open3D);
    $$('.navitem', root).forEach(function (n) { n.onclick = function () { kTab = n.dataset.ktab; state.q = ''; render(); }; });
    var inp = $('kbq');
    inp.oninput = function () { state.q = this.value; renderBencao(); var i2 = $('kbq'); i2.focus(); i2.setSelectionRange(i2.value.length, i2.value.length); };
    $$('[data-cat]', root).forEach(function (c) { c.onclick = function () { state.cat = c.dataset.cat; renderBencao(); }; });
    bindCards(root);
  }

  /* ---------- 针灸 ---------- */
  function renderZhenjiu() {
    var subs = [['rx', '穴位处方'], ['pen', '透针透穴'], ['pts', '穴位讲解'], ['ear', '耳穴']];
    var h = header('知识库') + navRow('zhenjiu');
    h += '<div class="filterrow" style="padding-top:2px">' + subs.map(function (s) {
      return '<span class="chip' + (state.acuSub === s[0] ? ' on' : '') + '" data-sub="' + s[0] + '">' + s[1] + '</span>';
    }).join('') + '</div>';
    h += searchBar(state.acuSub === 'pts' ? '搜索穴位名、经络、主治…' : state.acuSub === 'ear' ? '搜索耳穴名、编号…' : '搜索症状或穴位…');
    var q = state.q.trim().toLowerCase();
    var rows = [];

    if (state.acuSub === 'rx') {
      var cats = (T.acuCats || []);
      h += '<div class="filterrow" style="padding-top:6px">' + ['全部'].concat(cats.map(function (c) { return c.name; })).map(function (c) {
        return '<span class="chip sm' + (state.acuCat === c ? ' on' : '') + '" data-acucat="' + esc(c) + '">' + esc(c) + '</span>';
      }).join('') + '</div>';
      cats.forEach(function (c) {
        if (state.acuCat && state.acuCat !== '全部' && c.name !== state.acuCat) return;
        (c.entries || []).forEach(function (e) {
          var t = (e.symptom + ' ' + (e.aliases || []).join(' ') + ' ' + (e.acupoints || []).map(function (p) { return p.name; }).join(' ')).toLowerCase();
          if (q && t.indexOf(q) < 0) return;
          rows.push({ key: e.symptom, cat: c.name, brief: (e.acupoints || []).map(function (p) { return p.name; }).join('、'), obj: e });
        });
      });
      h += '<div class="meta-line">共 ' + rows.length + ' 条配穴</div>';
      h += '<div class="list">' + rows.slice(0, 200).map(function (r) {
        return '<div class="lcard" data-rx="' + esc(r.key) + '" data-cat="' + esc(r.cat) + '"><div class="lh"><h4>' + hi(r.key, state.q) + '</h4>' +
          (r.cat === '急救' ? '<span class="badge">系统配穴</span>' : '') + '<span class="chev">›</span></div>' +
          '<div class="tagline">' + esc(r.cat) + '</div><p>' + hi(r.brief || '—', state.q) + '</p></div>';
      }).join('') + '</div>';
    } else if (state.acuSub === 'pen') {
      rows = (T.penetration || []).filter(function (x) {
        return !q || (x.name + ' ' + (x.indications || []).join(' ') + ' ' + (x.source || '')).toLowerCase().indexOf(q) >= 0;
      });
      h += '<div class="meta-line">共 ' + rows.length + ' 组透针法</div>';
      h += '<div class="list">' + rows.map(function (x) {
        return '<div class="lcard" data-pen="' + esc(x.name) + '"><div class="lh"><h4>' + hi(x.name, state.q) + '</h4><span class="chev">›</span></div>' +
          '<p>' + hi((x.indications || []).join('、'), state.q) + '</p></div>';
      }).join('') + '</div>';
    } else if (state.acuSub === 'pts') {
      rows = (K.acupoints || []).filter(function (o) {
        return !q || (o.name + ' ' + (o.meridian || '') + ' ' + (o.description || '') + ' ' + (o.location || '')).toLowerCase().indexOf(q) >= 0;
      });
      h += '<div class="meta-line">共 ' + rows.length + ' 个穴位</div>';
      h += '<div class="list">' + rows.slice(0, 300).map(function (o) {
        return '<div class="lcard" data-title="' + esc(o.name) + '" data-type="穴位"><div class="lh"><h4>' + hi(o.name, state.q) + '</h4><span class="chev">›</span></div>' +
          '<div class="tagline">' + esc(o.meridian || '') + '</div><p>' + hi((o.location || o.description || '').slice(0, 100), state.q) + '</p></div>';
      }).join('') + '</div>';
    } else {
      var pts = ((T.ear || {}).points) || [];
      rows = pts.filter(function (o) { return !q || (o.name + ' ' + (o.code || '') + ' ' + (o.indication || '')).toLowerCase().indexOf(q) >= 0; });
      h += '<div class="meta-line">共 ' + rows.length + ' 个耳穴 · GB/T 13734-2008</div>';
      h += '<div class="list">' + rows.map(function (o) {
        return '<div class="lcard" data-ear="' + esc(o.name) + '"><div class="lh"><h4>' + hi(o.name, state.q) + '</h4><span class="chev">›</span></div>' +
          '<div class="tagline">' + esc([o.code, o.region].filter(Boolean).join(' · ')) + '</div><p>' + hi((o.indication || '').slice(0, 100), state.q) + '</p></div>';
      }).join('') + '</div>';
    }
    root.innerHTML = h;

    $('kb3d') && ($('kb3d').onclick = APP.open3D);
    $$('.navitem', root).forEach(function (n) { n.onclick = function () { kTab = n.dataset.ktab; state.q = ''; render(); }; });
    var inp = $('kbq');
    inp.oninput = function () { state.q = this.value; renderZhenjiu(); var i2 = $('kbq'); i2.focus(); i2.setSelectionRange(i2.value.length, i2.value.length); };
    $$('[data-sub]', root).forEach(function (c) { c.onclick = function () { state.acuSub = c.dataset.sub; renderZhenjiu(); }; });
    $$('[data-acucat]', root).forEach(function (c) { c.onclick = function () { state.acuCat = c.dataset.acucat; renderZhenjiu(); }; });
    bindCards(root);

    $$('[data-rx]', root).forEach(function (el) {
      el.onclick = function () {
        var e = null;
        (T.acuCats || []).forEach(function (c) { if (c.name !== el.dataset.cat) return; (c.entries || []).forEach(function (x) { if (x.symptom === el.dataset.rx) e = x; }); });
        if (e) APP.openDetail({ type: '针灸处方', title: e.symptom, obj: e });
      };
    });
    $$('[data-pen]', root).forEach(function (el) {
      el.onclick = function () {
        var x = (T.penetration || []).filter(function (y) { return y.name === el.dataset.pen; })[0];
        if (!x) return;
        var sh = APP.openSheet({ title: x.name });
        sh.body.innerHTML = '<div class="hero"><h2>' + esc(x.name) + '</h2><div class="tags"><span>透针透穴</span></div></div>' +
          field('主治', (x.indications || []).join('、')) + field('说明与配穴', x.source) + field('临床心得', x.clinicalInsight) + field('医案', x.medicalCase);
      };
    });
    $$('[data-ear]', root).forEach(function (el) {
      el.onclick = function () {
        var o = (((T.ear || {}).points) || []).filter(function (y) { return y.name === el.dataset.ear; })[0];
        if (!o) return;
        var sh = APP.openSheet({ title: o.name });
        sh.body.innerHTML = '<div class="hero"><h2>' + esc(o.name) + '</h2><div class="tags"><span>' + esc(o.code || '') + '</span><span>' + esc(o.region || '') + '</span></div></div>' +
          field('定位', o.location) + field('主治', o.indication) + field('拼音', o.pinyin);
      };
    });
  }

  /* ---------- 内经速查（脏象 / 望诊 / 脉诊） ---------- */
  var njTab = 'zang';

  function renderNeijing() {
    var NJ = window.NJ;
    if (!NJ) { root.innerHTML = '<div class="empty">内经速查数据未加载</div>'; return; }
    var h = header('知识库') + navRow('neijing');
    h += '<div class="hd" style="padding:4px 18px 0"><h1 style="font-size:20px">黄帝内经 · 速查</h1></div>';
    h += '<div class="filterrow" style="padding-top:6px">' + [['zang', '脏象'], ['wang', '望诊'], ['mai', '脉诊']].map(function (x) {
      return '<span class="chip' + (njTab === x[0] ? ' on' : '') + '" data-njtab="' + x[0] + '">' + x[1] + '</span>';
    }).join('') + '</div>';

    if (njTab === 'zang') {
      h += '<div class="callout green" style="margin:8px 14px 12px">《灵兰秘典论》以官职喻十二脏：主明则下安，以此养生则寿。</div>';
      NJ.zang.forEach(function (z, i) {
        h += '<div class="jx" data-njz="' + i + '"><div class="top">' +
          '<div class="glyph" style="font-size:15px;border-radius:50%;background:#FBEBDE;width:30px;height:30px">' + esc(z.n) + '</div>' +
          '<div><h3 style="font-size:16px">' + esc(z.guan) + '</h3><div class="sub">' + esc(z.sub) + '</div></div>' +
          '<div class="arrow">⌄</div></div>' +
          '<div class="more"><div class="chips">' + z.chips.map(function (c) { return '<span class="chip sm" data-k="' + esc(c.replace(/^[^ ]+ /, '')) + '">' + esc(c) + '</span>'; }).join('') + '</div>' +
          '<div class="line" style="margin-top:12px;line-height:1.85">' + esc(z.txt) + '</div>' +
          '<div class="tagline" style="margin-top:8px">出处：' + esc(z.src) + '</div></div></div>';
      });
    } else if (njTab === 'wang') {
      h += '<div class="callout green" style="margin:8px 14px 12px">' + esc(NJ.wang.intro) + '</div>';
      h += '<div class="sechead" style="margin-top:6px"><span class="dot">✦</span>五色 · 正常与病色</div>';
      NJ.wang.colors.forEach(function (c) {
        h += '<div class="lcard" style="cursor:default"><div class="lh">' +
          '<span style="width:20px;height:20px;border-radius:50%;flex:0 0 auto;background:' + c.c + '"></span>' +
          '<h4>' + esc(c.n + ' · ' + c.o) + '</h4></div>' +
          '<div class="tagline" style="color:#3E7A63;margin-top:6px">正常：' + esc(c.ok) + '</div>' +
          '<div class="tagline" style="color:#C0392B">病色：' + esc(c.bad) + '</div>' +
          '<p style="-webkit-line-clamp:3">' + esc(c.note) + '</p>' +
          '<div class="tagline" style="margin-top:6px;opacity:.75">出处：' + esc(c.src) + '</div></div>';
      });
      h += '<div class="sechead"><span class="dot">✦</span>舌诊要点</div><div class="lcard" style="cursor:default;padding:6px 15px">' +
        NJ.wang.tongue.map(function (t) {
          return '<div class="comp" style="display:block"><b>' + esc(t[0]) + '</b> <span style="display:block;text-align:left;margin-top:2px">' + esc(t[1]) + '　' + esc(t[2]) + '</span></div>';
        }).join('') + '</div>';
      h += '<div class="sechead"><span class="dot">✦</span>目与唇</div><div class="lcard" style="cursor:default;padding:6px 15px">' +
        NJ.wang.eye.map(function (t) {
          return '<div class="comp" style="display:block"><b>' + esc(t[0]) + '</b> <span style="display:block;text-align:left;margin-top:2px">' + esc(t[1]) + '　' + esc(t[2]) + '</span></div>';
        }).join('') + '</div>';
    } else {
      h += '<div class="callout green" style="margin:8px 14px 12px">' + esc(NJ.mai.intro) + '</div>';
      h += '<div class="lcard" style="cursor:default"><div class="lh"><h4>平人脉标准</h4></div><p style="-webkit-line-clamp:6">' + esc(NJ.mai.ping) + '</p></div>';
      h += '<div class="sechead"><span class="dot">✦</span>常见脉象与主病</div>';
      NJ.mai.list.forEach(function (m) {
        h += '<div class="lcard" style="cursor:default"><div class="lh"><h4 style="color:var(--accent)">' + esc(m[0]) + '脉</h4></div>' +
          '<div class="tagline">手感：' + esc(m[1]) + '</div>' +
          '<p style="-webkit-line-clamp:2">主病：' + esc(m[2]) + '　' + esc(m[3]) + '</p></div>';
      });
      h += '<div class="sec"><div class="callout">脉要合四诊：单凭一脉不下结论。倪师讲脉，重在「脉证合参」，脉与证相反时，多从证舍脉。</div></div>';
    }

    h += '<div class="tool" id="njText" style="margin-top:16px"><div class="tile g">📖</div><div class="tt"><b>《素问》全文</b><span>73 篇原文 · 可搜索关键词</span></div><div class="chev">›</div></div>';
    root.innerHTML = h;

    $('kb3d') && ($('kb3d').onclick = APP.open3D);
    $$('.navitem', root).forEach(function (n) { n.onclick = function () { kTab = n.dataset.ktab; state.q = ''; render(); }; });
    $$('[data-njtab]', root).forEach(function (c) { c.onclick = function () { njTab = c.dataset.njtab; renderNeijing(); }; });
    $$('.jx', root).forEach(function (card) {
      card.onclick = function (e) {
        var chip = e.target.closest('[data-k]');
        if (chip) { gotoSearch(chip.dataset.k); return; }
        card.classList.toggle('open');
      };
    });
    $('njText') && ($('njText').onclick = function () {
      renderBookPage('neijing', ['黄帝内经'], '黄帝内经', '《素问》全文 ' + bookEntries(['黄帝内经']).length + ' 篇 · 可搜索关键词');
    });
  }

  /* ---------- 内经 / 伤寒（原文阅读） ---------- */
  function bookEntries(books) {
    return (K.texts || []).filter(function (t) { return books.indexOf(t.book) >= 0; });
  }

  function renderBookPage(cur, books, title, sub) {
    if (!(K.texts || []).length) {
      root.innerHTML = header('知识库') + navRow(cur) +
        '<div class="empty">原文数据载入中…<br><span style="font-size:12px">首次访问需下载约 9 MB，之后会缓存在浏览器里</span></div>';
      if (APP.ensure) APP.ensure('texts').then(function () { renderBookPage(cur, books, title, sub); },
        function () { toast('原文数据下载失败，请检查网络后刷新'); });
      return;
    }
    var list = bookEntries(books);
    var h = header('知识库') + navRow(cur);
    h += '<div class="hd" style="padding:2px 18px 4px"><h1 style="font-size:19px">' + esc(title) + '</h1></div>';
    if (sub) h += '<div class="meta-line">' + esc(sub) + '</div>';
    h += searchBar('搜索原文关键词，如：经脉、太阳、桂枝…');
    var q = state.q.trim();
    if (q) {
      var hits = list.filter(function (t) { return (t.title + ' ' + t.content).indexOf(q) >= 0; });
      h += '<div class="meta-line">命中 ' + hits.length + ' 篇</div><div class="list">' + hits.slice(0, 120).map(function (t) {
        var i = t.content.indexOf(q), a = Math.max(0, i - 40);
        return '<div class="lcard" data-book="' + esc(t.book) + '" data-title="' + esc(t.title) + '"><div class="lh"><h4>' + hi(t.title, q) + '</h4><span class="chev">›</span></div>' +
          '<div class="tagline">' + esc(t.book) + '</div><p>' + hi((a > 0 ? '…' : '') + t.content.slice(a, a + 110), q) + '</p></div>';
      }).join('') + '</div>';
    } else {
      h += '<div class="list">' + list.map(function (t) {
        return '<div class="lcard" data-book="' + esc(t.book) + '" data-title="' + esc(t.title) + '"><div class="lh"><h4>' + esc(t.title) + '</h4><span class="chev">›</span></div>' +
          '<div class="tagline">' + esc(t.book) + ' · ' + t.content.length + ' 字</div></div>';
      }).join('') + '</div>';
    }
    root.innerHTML = h;

    $('kb3d') && ($('kb3d').onclick = APP.open3D);
    $$('.navitem', root).forEach(function (n) { n.onclick = function () { kTab = n.dataset.ktab; state.q = ''; render(); }; });
    var inp = $('kbq');
    inp.oninput = function () { state.q = this.value; renderBookPage(cur, books, title, sub); var i2 = $('kbq'); i2.focus(); i2.setSelectionRange(i2.value.length, i2.value.length); };
    $$('.lcard', root).forEach(function (el) {
      el.onclick = function () { openReader(el.dataset.book, el.dataset.title); };
    });
  }

  function openReader(book, title) {
    var t = (K.texts || []).filter(function (x) { return x.book === book && x.title === title; })[0];
    if (!t) return;
    var sh = APP.openSheet({ title: title });
    sh.body.innerHTML = '<div class="hero"><h2>' + esc(title) + '</h2><div class="tags"><span>' + esc(book) + '</span><span>' + t.content.length + ' 字</span></div></div>' +
      '<div class="sec"><div class="body reader" style="padding:0">' + md(t.content) + '</div></div>';
  }

  /* ---------- 全局搜索 ---------- */
  function renderSearch() {
    if (!(K.texts || []).length && APP.ensure && !state._txtPending) {
      state._txtPending = true;
      APP.ensure('texts').then(function () { state._txtPending = false; if (kTab === 'search') render(); },
        function () { state._txtPending = false; });
    }
    var h = header('知识库') + navRow('search');
    h += searchBar('搜索方剂 / 本草 / 穴位 / 条文 / 医案，如：桂枝、合谷、失眠');
    var q = state.q.trim();
    if (!q) {
      h += '<div class="meta-line">共收录 ' + APP.ALL.length + ' 条 · 输入关键词开始检索</div>';
      h += '<div class="sechead"><span class="dot">✦</span>试试这些</div><div class="chips" style="padding:0 18px">' +
        ['桂枝汤', '麻黄', '合谷', '失眠', '少阳', '太阳病'].map(function (k) { return '<span class="chip" data-k="' + k + '">' + k + '</span>'; }).join('') + '</div>';
    } else {
      var pool = APP.search(q).slice(0, 200);
      h += '<div class="meta-line">匹配 ' + APP.search(q).length + ' 条' + (APP.search(q).length > 200 ? '（显示前 200）' : '') + '</div>';
      h += '<div class="list">' + pool.map(function (x) {
        return '<div class="lcard" data-title="' + esc(x.title) + '" data-type="' + esc(x.type) + '"><div class="lh"><h4>' + hi(x.title, q) + '</h4>' +
          '<span class="badge gray">' + esc(x.type) + '</span><span class="chev">›</span></div>' +
          '<p>' + hi(APP.brief(x).slice(0, 110), q) + '</p></div>';
      }).join('') + '</div>';
    }
    root.innerHTML = h;
    $('kb3d') && ($('kb3d').onclick = APP.open3D);
    $$('.navitem', root).forEach(function (n) { n.onclick = function () { kTab = n.dataset.ktab; state.q = ''; render(); }; });
    var inp = $('kbq');
    inp.oninput = function () { state.q = this.value; renderSearch(); var i2 = $('kbq'); i2.focus(); i2.setSelectionRange(i2.value.length, i2.value.length); };
    $$('.chip[data-k]', root).forEach(function (c) { c.onclick = function () { state.q = c.dataset.k; renderSearch(); }; });
    bindCards(root);
  }

  function gotoSearch(term) {
    kTab = 'search'; state.q = term || ''; APP.gotoTab('knowledge'); render();
  }
  APP.gotoSearch = gotoSearch;

  /* ---------- 渲染入口 ---------- */
  function render() {
    if (kTab === 'liujing') renderLiujing();
    else if (kTab === 'fangji') renderFangji();
    else if (kTab === 'bencao') renderBencao();
    else if (kTab === 'zhenjiu') renderZhenjiu();
    else if (kTab === 'neijing') renderNeijing();
    else if (kTab === 'shanghan') renderShanghan();
    else renderSearch();
  }

  function renderShanghan() {
    if (!(K.texts || []).length && APP.ensure && !state._txtPending) {
      state._txtPending = true;
      APP.ensure('texts').then(function () { state._txtPending = false; if (kTab === 'shanghan') render(); },
        function () { state._txtPending = false; });
    }
    var sh = bookEntries(['伤寒论']), jg = bookEntries(['金匮要略']);
    var h = header('知识库') + navRow('shanghan');
    h += '<div class="hd" style="padding:2px 18px 4px"><h1 style="font-size:19px">伤寒 · 金匮</h1></div>';
    if (!(K.texts || []).length) {
      h += '<div class="callout gold" style="margin:6px 14px 14px">原文数据载入中…（首次访问需下载约 9 MB，下载完会自动显示篇数）</div>';
    } else {
      h += '<div class="callout gold" style="margin:6px 14px 14px">《人纪·伤寒论》《人纪·金匮要略》倪师讲稿全文：伤寒 ' + sh.length + ' 篇，金匮 ' + jg.length + ' 篇。条文里的方剂名可直接点开详情。属传统文化参考，非医疗建议。</div>';
    }
    h += '<div class="tool" data-book-open="伤寒论"><div class="tile">🩺</div><div class="tt"><b>伤寒论</b><span>六经辨证 · ' + sh.length + ' 篇（宋本条文 + 六经附录）</span></div><div class="chev">›</div></div>';
    h += '<div class="tool" data-book-open="金匮要略"><div class="tile b">📜</div><div class="tt"><b>金匮要略</b><span>杂病辨证 · ' + jg.length + ' 篇</span></div><div class="chev">›</div></div>';
    h += '<div class="tool" data-book-open="古籍原文"><div class="tile g">📚</div><div class="tt"><b>古籍原文</b><span>灵枢 / 针灸大成 · 全文阅读</span></div><div class="chev">›</div></div>';
    root.innerHTML = h;
    $('kb3d') && ($('kb3d').onclick = APP.open3D);
    $$('.navitem', root).forEach(function (n) { n.onclick = function () { kTab = n.dataset.ktab; state.q = ''; render(); }; });
    $$('[data-book-open]', root).forEach(function (el) {
      el.onclick = function () {
        var b = el.dataset.bookOpen;
        if (b === '古籍原文') { var sh2 = APP.openSheet({ title: '古籍原文' }); sh2.body.innerHTML = '<div class="list" id="gdl"></div>'; renderGdList(sh2.body); return; }
        openBookList(b);
      };
    });
  }

  function renderGdList(container) {
    var list = bookEntries(['黄帝内经', '针灸讲义']);
    container.querySelector('#gdl').innerHTML = list.map(function (t) {
      return '<div class="lcard" data-book="' + esc(t.book) + '" data-title="' + esc(t.title) + '"><div class="lh"><h4>' + esc(t.title) + '</h4><span class="chev">›</span></div><div class="tagline">' + esc(t.book) + '</div></div>';
    }).join('');
    $$('.lcard', container).forEach(function (el) { el.onclick = function () { openReader(el.dataset.book, el.dataset.title); }; });
  }

  function openBookList(book) {
    var list = bookEntries([book]);
    var sh = APP.openSheet({ title: book });
    sh.body.innerHTML = '<div class="searchbar" style="margin:8px 14px 10px"><input id="bq" placeholder="在' + esc(book) + '中搜索条文…"></div>' +
      '<div class="meta-line">共 ' + list.length + ' 篇</div><div class="list" id="blist"></div>';
    function draw(q) {
      var r = list.filter(function (t) { return !q || (t.title + ' ' + t.content).indexOf(q) >= 0; });
      sh.body.querySelector('#blist').innerHTML = r.map(function (t) {
        return '<div class="lcard" data-book="' + esc(t.book) + '" data-title="' + esc(t.title) + '"><div class="lh"><h4>' + hi(t.title, q) + '</h4><span class="chev">›</span></div>' +
          '<div class="tagline">' + t.content.length + ' 字</div></div>';
      }).join('') || '<div class="empty">没有匹配的条文</div>';
      $$('.lcard', sh.body).forEach(function (el) { el.onclick = function () { openReader(el.dataset.book, el.dataset.title); }; });
    }
    draw('');
    var bq = sh.body.querySelector('#bq');
    bq.oninput = function () { draw(this.value.trim()); };
  }

  APP.views.knowledge = render;
  APP.knowledge = { render: render, gotoSearch: gotoSearch, openAcu: function () { kTab = 'zhenjiu'; state.q = ''; APP.gotoTab('knowledge'); render(); } };
})();