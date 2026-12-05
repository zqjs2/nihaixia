/* 工具：工具列表 / 工具运行层 / 本地补做的六个工具 / __KBUI 适配 */
(function () {
  var K = APP.K, T = APP.T;
  var root = $('s-tools');
  var body = null, curTool = 0;

  var WF = [{ '两': 15.625, '铢': 0.65, '斤': 248, '石': 29760, '钱': 1.5625 }, { '两': 37.5, '斤': 600, '钱': 3.75 }, { '两': 13.75, '铢': 0.573, '斤': 220 }];
  var VF = { '升': 200, '合': 20, '圭': 0.5, '撮': 2 }, LF = { '尺': 23.1, '寸': 2.31 };
  var SPECIAL_V = [['半夏', '一升', '130g'], ['蜀椒', '一升', '50g'], ['吴茱萸', '一升', '50g'], ['五味子', '一升', '50g'], ['虻虫', '一升', '16g'], ['葶苈子', '一升', '60g']];
  var SPECIAL_C = [['附子（大者）', '1枚', '20~30g'], ['附子（中者）', '1枚', '15g'], ['强乌头（小者）', '1枚', '3g'], ['强乌头（大者）', '1枚', '5~6g'], ['杏仁（大者）', '10枚', '4g'], ['枳实', '1枚', '14.4g'], ['瓜蒌', '1枚', '46g'], ['栀子', '10枚', '15g'], ['石膏（鸡蛋大）', '1枚', '约40g'], ['厚朴', '1尺', '约30g'], ['竹叶', '一握', '约12g']];

  var TOOLS = [
    { g: '中医区', n: '针灸图解', ico: '🧭', tile: '', d: '按症状取穴、透针透穴、穴位讲解、耳穴' },
    { g: '中医区', n: '剂量换算', ico: '⚖️', d: '古代度量衡（两/升/铢）→ 现代克数' },
    { g: '中医区', n: '诊断趋势', ico: '📈', d: '六经传变可视化、健康变化追踪' },
    { g: '中医区', n: '时辰开穴', ico: '🕐', d: '纳子 / 纳甲 / 灵龟 / 飞腾四法开穴' },
    { g: '中医区', n: '五运六气', ico: '🌐', d: '岁运 / 司天在泉 / 客气六步 / 客主加临' },
    { g: '中医区', n: '重症临床', ico: '🩺', d: '血癌/红斑狼疮/脑瘤/肾衰竭/乳癌/肝癌 · 倪师重症思路' },
    { g: '中医区', n: '医案库', ico: '🗂', d: '全量结构化医案 · 按诊断/方剂/结果检索' },
    { g: '中医区', n: '古籍原文', ico: '📚', d: '灵枢 / 针灸大成 · 原文全文阅读' },
    { g: '中医区', n: '节气养生', ico: '🌾', d: '24 节气起居、食疗与倪师解析' },
    { g: '玄学区', n: '天纪讲义', ico: '🌌', tile: 'p', d: '天机道 / 紫微星曜 / 相术 / 堪舆原文' },
    { g: '玄学区', n: '紫微排盘', ico: '✨', tile: 'p', d: '十二宫 / 主星 / 四化 / 大限' },
    { g: '玄学区', n: '八字排盘', ico: '🎴', tile: 'p', d: '四柱 / 十神 / 纳音 / 藏干' },
    { g: '玄学区', n: '易经六十四卦', ico: '☯', tile: 'g', d: '时间 / 数字 / 手动起卦，卦辞爻辞' },
    { g: '玄学区', n: '每日黄历', ico: '📅', tile: 'g', d: '建除 / 彭祖百忌 / 冲煞 / 宜忌' },
    { g: '玄学区', n: '玉匣灵兆', ico: '🔥', tile: 'p', d: '面热眼跳耳鸣心惊 · 十二时辰兆占' },
    { g: '玄学区', n: '周公解梦', ico: '🌙', tile: 'p', d: '412 条梦境条目检索' },
    { g: '玄学区', n: '小儿关煞', ico: '🧒', tile: 'g', d: '按生辰查关煞与化解' },
    { g: '玄学区', n: '三山国王灵签', ico: '🎋', tile: 'g', d: '祖庙 92 签，求签与签谱检索' },
    { g: '玄学区', n: '小六壬', ico: '🤚', tile: 'g', d: '时间起课，六宫顺数' },
    { g: '玄学区', n: '梅花易数', ico: '🌸', tile: 'p', d: '时间 / 数字 / 随机起卦，体用生克' },
    { g: '玄学区', n: '称骨算命', ico: '⚖', tile: 'g', d: '生辰骨重与称骨歌诀' },
    { g: '玄学区', n: '受生债', ico: '📖', tile: 'p', d: '禄库 / 五斗受生经查询' },
    { g: '玄学区', n: '黄帝四季歌', ico: '🍃', tile: 'g', d: '出生季节与时辰定黄帝部位' },
    { g: '玄学区', n: '我的命盘库', ico: '💾', tile: 'p', d: '保存在本机的排盘记录' }
  ];

  /* ---------- 工具列表页 ---------- */
  function renderTools() {
    var h = '<div class="hd"><h1>实用工具</h1><span class="grow"></span>' +
      '<div class="iconbtn" id="t3d" title="3D 经络穴位图谱"><svg viewBox="0 0 24 24"><path d="M12 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z"/><path d="M12 9v6M6 13l6 2 6-2M8 21l4-6 4 6"/></svg></div></div>';
    ['中医区', '玄学区'].forEach(function (g) {
      h += '<div class="sechead"><span class="dot">✦</span>' + g + (g === '玄学区' ? ' · 民俗文化参考' : '') + '</div>';
      TOOLS.filter(function (t) { return t.g === g; }).forEach(function (t) {
        h += '<div class="tool" data-tool="' + esc(t.n) + '"><div class="tile ' + (t.tile || '') + '">' + t.ico + '</div>' +
          '<div class="tt"><b>' + esc(t.n) + '</b><span>' + esc(t.d) + '</span></div><div class="chev">›</div></div>';
      });
    });
    h += '<div class="sechead"><span class="dot">✦</span>三维</div>' +
      '<div class="tool" data-3d="1"><div class="tile b" style="font-size:14px;font-weight:700;letter-spacing:.5px">3D</div><div class="tt"><b>3D 经络穴位图谱</b><span>361 穴 · 14 经脉 · 真实解剖模型（需先运行 打开3D图谱.bat）</span></div><div class="chev">›</div></div>';
    root.innerHTML = h;
    $('t3d').onclick = APP.open3D;
    $$('[data-tool]', root).forEach(function (el) { el.onclick = function () { openTool(el.dataset.tool); }; });
    $$('[data-3d]', root).forEach(function (el) { el.onclick = APP.open3D; });
  }

  /* ---------- 工具运行层 ---------- */
  function openTool(name) {
    if (name === '针灸图解') { APP.knowledge.openAcu(); return; }
    if (name === '节气养生') { /* 走自定义实现 */ }
    /* 玄学区依赖的 extra 数据体积较大，按需载入 */
    var needX = ['天纪讲义', '易经六十四卦', '周公解梦', '小儿关煞', '三山国王灵签', '每日黄历', '玉匣灵兆',
      '小六壬', '梅花易数', '称骨算命', '受生债', '黄帝四季歌', '紫微排盘', '八字排盘', '我的命盘库'];
    if (needX.indexOf(name) >= 0 && !window.__EXTRA && APP.ensure) {
      var sh0 = APP.openSheet({ title: name });
      sh0.body.innerHTML = '<div class="empty">玄学数据载入中…<br><span style="font-size:12px">首次打开需下载约 1 MB，稍候自动显示</span></div>';
      APP.ensure('extra').then(function () { APP.closeSheet(sh0); openTool(name); },
        function () { sh0.body.innerHTML = '<div class="empty">载入失败，请检查网络后重试</div>'; });
      return;
    }
    var sh = APP.openSheet({ title: name });
    sh.body.innerHTML = '<div id="toolBody"></div>';
    body = sh.body.querySelector('#toolBody');
    var names = window.__TOOL_NAMES || [];
    var i = names.indexOf(name);
    if (i < 0) {
      // 不在工具扩展清单里：走本地实现
      legacy(name);
    } else {
      runTool(i);
    }
  }

  function runTool(i) {
    var names = window.__TOOL_NAMES || [], nm = names[i];
    curTool = i;
    if (!body) body = $('toolBody');
    if (!body) return;
    body.innerHTML = '';
    var r = (window.__TOOL_RENDERERS || {})[nm];
    if (r) { try { r(); } catch (e) { body.innerHTML = '<div class="empty">该工具运行出错：' + esc(e.message) + '</div>'; } return; }
    legacy(nm);
  }

  /* ---------- __KBUI 适配（供 工具扩展.js 调用） ---------- */
  window.__KBUI = {
    get tbody() {
      var s = APP.sheets[APP.sheets.length - 1];
      if (s && s.body) { var b = s.body.querySelector('#toolBody'); if (b) return b; }
      return document.getElementById('toolBody');
    },
    esc: window.esc, field: window.field, md: window.md, hi: window.hi, K: K, T: T,
    goto: function (i) { runTool(i); },
    renderTool: function () { runTool(curTool); }
  };

  /* ---------- 本地补做的工具 ---------- */
  function shell(title, hintHtml) {
    body.innerHTML = (hintHtml ? '<p class="toolHint">' + hintHtml + '</p>' : '');
    return body;
  }

  function legacy(name) {
    if (name === '剂量换算') return toolDose();
    if (name === '节气养生') return toolSolar();
    if (name === '医案库') return toolCases();
    if (name === '重症临床') return toolCritical();
    if (name === '古籍原文') return toolClassic();
    body.innerHTML = '<div class="empty">该工具暂未接入</div>';
  }

  /* 剂量换算 */
  function toolDose() {
    var h = '<p class="toolHint">古代剂量折算现代单位。汉制依倪海厦讲义：1两=15.625g；台制 1两=37.5g；唐制 1两≈13.75g。仅供学习参考。</p>' +
      '<div class="doseRow"><select id="dStd"><option>汉制</option><option>台制</option><option>唐制</option></select>' +
      '<select id="dType"><option value="w">重量</option><option value="v">容量</option><option value="l">长度</option></select>' +
      '<select id="dUnit"></select><input id="dVal" type="number" value="1" min="0" step="any"><button id="dGo">换算</button></div>' +
      '<div class="doseResult" id="dRes">结果</div>' +
      '<div class="chartTitle">特殊药物 · 容量→重量</div><table class="special"><tr><th>药物</th><th>古量</th><th>折合</th></tr>' +
      SPECIAL_V.map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td><td>' + r[2] + '</td></tr>'; }).join('') + '</table>' +
      '<div class="chartTitle">特殊药物 · 个数/长度→重量</div><table class="special"><tr><th>药物</th><th>古量</th><th>折合</th></tr>' +
      SPECIAL_C.map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td><td>' + r[2] + '</td></tr>'; }).join('') + '</table>';
    body.innerHTML = h;
    function fillUnits() {
      var t = $('dType').value, opts;
      if (t === 'w') opts = Object.keys(WF[['汉制', '台制', '唐制'].indexOf($('dStd').value)]);
      else if (t === 'v') opts = Object.keys(VF);
      else opts = Object.keys(LF);
      $('dUnit').innerHTML = opts.map(function (u) { return '<option>' + u + '</option>'; }).join('');
    }
    function calc() {
      var v = parseFloat($('dVal').value), u = $('dUnit').value, s = $('dStd').value;
      if (!(v > 0)) { $('dRes').textContent = '请输入有效数值'; return; }
      var r;
      if ($('dType').value === 'w') r = (v * WF[['汉制', '台制', '唐制'].indexOf(s)][u]).toFixed(3).replace(/\.?0+$/, '') + ' 克';
      else if ($('dType').value === 'v') r = (v * VF[u]).toFixed(2).replace(/\.?0+$/, '') + ' 毫升';
      else r = (v * LF[u]).toFixed(2).replace(/\.?0+$/, '') + ' 厘米';
      $('dRes').textContent = v + ' ' + u + '（' + s + '） = ' + r;
    }
    fillUnits(); calc();
    $('dStd').onchange = function () { fillUnits(); calc(); };
    $('dType').onchange = function () { fillUnits(); calc(); };
    $('dUnit').onchange = calc; $('dVal').oninput = calc; $('dGo').onclick = calc;
  }

  /* 节气养生 */
  function toolSolar() {
    var list = T.solar || [];
    body.innerHTML = '<p class="toolHint">24 节气养生：气候、起居、饮食、穴位与倪师解析。点卡片看全文。</p><div class="termGrid" id="termGrid"></div>';
    var grid = $('termGrid');
    grid.innerHTML = list.map(function (x, i) {
      return '<div class="termCard" data-i="' + i + '"><b>' + esc(x.term) + '</b><span>' + esc((x.health || '').slice(0, 34)) + '…</span></div>';
    }).join('');
    $$('.termCard', grid).forEach(function (el) {
      el.onclick = function () {
        var x = list[+el.dataset.i];
        body.innerHTML = '<button id="extBack">← 返回节气列表</button>' +
          '<div class="hero"><h2>' + esc(x.term) + '</h2><div class="tags"><span>二十四节气</span></div></div>' +
          field('气候与起居', x.health) + field('物候', x.phenology) + field('每日调养', x.dailyRegimen) +
          field('食疗方', x.dietRecipe) + field('倪师解析', x.niShi);
        $('extBack').onclick = function () { toolSolar(); };
      };
    });
  }

  /* 医案库：输入框只建一次，只重绘列表（修复失焦） */
  function toolCases() {
    var all = T.cases || [];
    body.innerHTML = '<p class="toolHint">倪师医案库：共 ' + all.length + ' 例，可按诊断、方剂、病机、症状检索。</p>' +
      '<div class="searchbar"><input id="caseQ" placeholder="搜索医案，如：肝癌、失眠、桂枝…" autocomplete="off"><span id="caseCount" style="font-size:11.5px;color:var(--muted)"></span></div>' +
      '<div id="caseList"></div>';
    var listEl = $('caseList'), countEl = $('caseCount');
    var RENDER_MAX = 200;
    function draw(q) {
      q = String(q || '').trim().toLowerCase();
      var res = !q ? all : all.filter(function (c) { return JSON.stringify(c).toLowerCase().indexOf(q) >= 0; });
      countEl.textContent = '匹配 ' + res.length + ' 条';
      listEl.innerHTML = res.slice(0, RENDER_MAX).map(function (c, i) {
        return '<div class="toolCard" data-i="' + i + '"><h4>' + esc([c.date, c.patient, c.diagnosis].filter(Boolean).join(' · ')) + '</h4>' +
          '<p>' + esc((c.etiology || c.result || '').slice(0, 100)) + '</p></div>';
      }).join('') || '<div class="empty">没有匹配的医案</div>';
      $$('.toolCard', listEl).forEach(function (el) {
        el.onclick = function () { showCase(res[+el.dataset.i], q); };
      });
    }
    function showCase(c, q) {
      if (!c) return;
      var names = { id: '序号', date: '日期', patient: '患者', diagnosis: '主要诊断', etiology: '病机', western: '西医背景', formula: '方剂剂量', acupuncture: '针灸', principle: '治法', result: '疗程结果', advice: '生活医嘱', comment: '倪师观点', exam: '四诊记录' };
      var h = '<button id="caseBack">← 返回医案列表</button><div class="hero"><h2>' + esc(c.diagnosis || '医案') + '</h2>' +
        '<div class="tags">' + [c.date, c.patient].filter(Boolean).map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</div></div>';
      Object.keys(names).forEach(function (k) { if (c[k]) h += field(names[k], c[k]); });
      body.innerHTML = h;
      $('caseBack').onclick = function () { draw(q); };
    }
    var tm;
    $('caseQ').oninput = function () { var v = this.value; clearTimeout(tm); tm = setTimeout(function () { draw(v); }, 150); };
    draw('');
  }

  /* 重症临床 */
  function toolCritical() {
    var list = T.critical || [];
    body.innerHTML = '<p class="toolHint">闭门课 · 重症临床：血癌、红斑狼疮、脑瘤、肾衰竭、乳癌、肝癌等，倪师重症思路整理。仅供学习参考。</p>' +
      list.map(function (x, i) { return '<div class="toolCard" data-i="' + i + '"><h4>' + esc(x.title) + '</h4><p>' + esc((x.content || '').replace(/[#>*]/g, '').slice(0, 80)) + '…</p></div>'; }).join('');
    $$('.toolCard', body).forEach(function (el) {
      el.onclick = function () {
        var x = list[+el.dataset.i];
        body.innerHTML = '<button id="critBack">← 返回列表</button><div class="hero"><h2>' + esc(x.title) + '</h2><div class="tags"><span>闭门课</span></div></div>' +
          '<div class="sec"><div class="body reader" style="padding:0">' + md(x.content) + '</div></div>';
        $('critBack').onclick = toolCritical;
      };
    });
  }

  /* 古籍原文 */
  function toolClassic() {
    var list = T.classics || [];
    body.innerHTML = '<p class="toolHint">古籍原文：灵枢、针灸大成全文，可搜索关键词。</p>' +
      '<div class="searchbar"><input id="clQ" placeholder="搜索原文，如：黄帝、针、经脉…" autocomplete="off"><span id="clCount" style="font-size:11.5px;color:var(--muted)"></span></div>' +
      '<div class="toolsTabs" id="clTabs"></div><div id="classicText"></div>';
    var cur = 0;
    $('clTabs').innerHTML = list.map(function (x, i) { return '<button data-i="' + i + '" class="' + (i === 0 ? 'on' : '') + '">' + esc(x.title) + '</button>'; }).join('');
    function draw(idx, f) {
      var x = list[idx] || {}, t = x.content || '';
      var pos = f ? t.toLowerCase().indexOf(f.toLowerCase()) : -1;
      var view = t;
      if (pos >= 0) { var a = Math.max(0, pos - 1200); view = (a > 0 ? '…' : '') + t.slice(a, pos + 2600) + '…'; }
      $('classicText').innerHTML = view ? hi(view, f || '') : '<div class="empty">无匹配</div>';
      $('clCount').textContent = pos >= 0 ? '已定位到关键词' : '全文共 ' + t.length + ' 字';
    }
    $$('#clTabs button').forEach(function (b) {
      b.onclick = function () {
        cur = +b.dataset.i;
        $$('#clTabs button').forEach(function (y) { y.classList.remove('on'); });
        b.classList.add('on'); draw(cur, $('clQ').value.trim());
      };
    });
    var tm;
    $('clQ').oninput = function () { var v = this.value; clearTimeout(tm); tm = setTimeout(function () { draw(cur, v.trim()); }, 200); };
    draw(0, '');
  }

  APP.views.tools = renderTools;
  APP.tools = { open: openTool };
})();