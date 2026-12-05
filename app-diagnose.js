/* 六经辨证：问答式自测（本地规则引擎，仅学习参考） */
(function () {
  var root = $('s-diag');
  var K = APP.K;
  var STAGES = ['太阳', '阳明', '少阳', '太阴', '少阴', '厥阴'];

  var QS = [
    { id: 'fever', q: '先看发热。<br>你现在最接近哪种情况？', opts: [
      { t: '发热同时怕冷，穿衣盖被仍觉冷', w: { 太阳: 3 } },
      { t: '只发热不怕冷，汗出而热不退', w: { 阳明: 3 } },
      { t: '一阵冷一阵热，交替出现', w: { 少阳: 3 } },
      { t: '不发热，只明显怕冷、手脚凉', w: { 少阴: 3 } },
      { t: '发热口渴、腹满、大便不通', w: { 阳明: 3, 太阳: 1 } },
      { t: '手足厥冷，又见口干咽痛等热象', w: { 厥阴: 3, 少阴: 1 } }
    ] },
    { id: 'sweat', q: '出汗的情况是？', opts: [
      { t: '有汗，汗出后热不退', w: { 太阳: 1, 阳明: 1 } },
      { t: '无汗，皮肤干', w: { 太阳: 3 } },
      { t: '睡后出汗，醒来即止', w: { 少阴: 2 } },
      { t: '大汗淋漓，热而烦渴', w: { 阳明: 3 } },
      { t: '不太出汗也不发热', w: { 太阴: 1 } }
    ] },
    { id: 'head', q: '头与身体的感觉是？', opts: [
      { t: '头项强痛、后颈发紧', w: { 太阳: 3 } },
      { t: '全身骨节烦疼、沉重', w: { 太阳: 2, 少阴: 1 } },
      { t: '头重如裹、身重困倦', w: { 太阴: 2 } },
      { t: '头晕目眩、口苦', w: { 少阳: 2 } },
      { t: '头痛如裂、面红目赤', w: { 阳明: 2 } }
    ] },
    { id: 'mouth', q: '口里的感觉是？', opts: [
      { t: '口苦，早上尤其明显', w: { 少阳: 3 } },
      { t: '口干咽干，想喝水', w: { 少阳: 2, 阳明: 1 } },
      { t: '口中平淡，不渴', w: { 太阴: 2, 少阴: 1 } },
      { t: '口渴喜冷饮，喝很多', w: { 阳明: 3 } },
      { t: '口渴但不想多喝，或饮后不舒', w: { 太阴: 1, 厥阴: 1 } }
    ] },
    { id: 'appetite', q: '胃口与消化如何？', opts: [
      { t: '没胃口，吃不下', w: { 太阴: 2, 少阳: 1 } },
      { t: '能吃但吃完腹胀', w: { 太阴: 3 } },
      { t: '知饥却不想吃', w: { 厥阴: 2 } },
      { t: '呕吐清水或反酸', w: { 太阴: 2, 少阳: 1 } },
      { t: '胃口正常甚至亢进', w: { 阳明: 1 } }
    ] },
    { id: 'stool', q: '大便的情况是？', opts: [
      { t: '便秘，腹部硬满、按之痛', w: { 阳明: 3 } },
      { t: '下利清谷（完谷不化）', w: { 少阴: 3, 太阴: 1 } },
      { t: '大便稀溏、黏腻不爽', w: { 太阴: 3 } },
      { t: '脓血便、里急后重', w: { 厥阴: 3 } },
      { t: '正常', w: {} }
    ] },
    { id: 'urine', q: '小便的情况是？', opts: [
      { t: '小便黄短、量少', w: { 阳明: 1, 少阳: 1 } },
      { t: '小便清长、夜尿多', w: { 少阴: 2 } },
      { t: '小便不利、小腹胀', w: { 太阳: 2, 少阴: 1 } },
      { t: '正常', w: {} }
    ] },
    { id: 'sleep', q: '精神与睡眠？', opts: [
      { t: '但欲寐：总想睡、没精神', w: { 少阴: 3 } },
      { t: '心烦睡不着，越夜越精神', w: { 少阴: 1, 阳明: 1, 厥阴: 1 } },
      { t: '多梦易醒、睡不沉', w: { 少阳: 1, 太阴: 1 } },
      { t: '精神尚可', w: {} }
    ] },
    { id: 'chest', q: '胸胁与胃脘的感觉？', opts: [
      { t: '胸胁苦满，按之不适', w: { 少阳: 3 } },
      { t: '心下痞硬、按之堵', w: { 太阴: 1, 阳明: 1 } },
      { t: '胸闷、气短、喜叹气', w: { 太阳: 1, 太阴: 1 } },
      { t: '没有特别感觉', w: {} }
    ] },
    { id: 'limbs', q: '手脚的温度？', opts: [
      { t: '手足温和', w: { 太阳: 1 } },
      { t: '手足偏凉、怕冷', w: { 少阴: 2, 太阴: 1 } },
      { t: '手足厥冷，冷过肘膝', w: { 厥阴: 2, 少阴: 2 } },
      { t: '手足心发热', w: { 少阴: 1, 阳明: 1 } }
    ] },
    { id: 'pulse', q: '脉象（自己摸或医生说过）？', opts: [
      { t: '浮：轻按即得，重按稍减', w: { 太阳: 3 } },
      { t: '洪大：来势大而有力', w: { 阳明: 3 } },
      { t: '弦：如按琴弦', w: { 少阳: 2, 厥阴: 1 } },
      { t: '沉细无力', w: { 少阴: 3 } },
      { t: '缓弱：来去都慢而软', w: { 太阴: 3 } },
      { t: '不会摸，说不清', w: {} }
    ] },
    { id: 'course', q: '病程与体质？', opts: [
      { t: '初起一两天，怕冷明显', w: { 太阳: 2 } },
      { t: '反复发作、时好时坏', w: { 少阳: 2, 厥阴: 1 } },
      { t: '病程已久、身体虚弱', w: { 少阴: 2, 太阴: 2 } },
      { t: '突发高热', w: { 阳明: 2, 太阳: 1 } }
    ] }
  ];

  var JING_FANG = {
    太阳: ['桂枝汤', '麻黄汤', '桂枝加葛根汤', '葛根汤', '小青龙汤', '大青龙汤', '五苓散'],
    阳明: ['白虎汤', '白虎加人参汤', '大承气汤', '小承气汤', '调胃承气汤', '茵陈蒿汤'],
    少阳: ['小柴胡汤', '大柴胡汤', '柴胡桂枝汤', '柴胡加龙骨牡蛎汤', '四逆散'],
    太阴: ['理中汤', '小建中汤', '桂枝加芍药汤', '厚朴生姜半夏甘草人参汤', '吴茱萸汤'],
    少阴: ['四逆汤', '真武汤', '附子汤', '麻黄附子细辛汤', '黄连阿胶汤', '猪苓汤'],
    厥阴: ['乌梅丸', '当归四逆汤', '白头翁汤', '吴茱萸汤', '温经汤']
  };
  var JING_TI = {
    太阳: '太阳主表，为一身之藩篱。表邪未解，脉浮头项强痛而恶寒，当以汗法解表。',
    阳明: '阳明主里，胃家实。身热汗出、不恶寒反恶热、腹满便秘，当清、当下。',
    少阳: '少阳主半表半里。口苦咽干目眩、胸胁苦满、寒热往来，当和解。',
    太阴: '太阴主脾土。腹满而吐、食不下、自利益甚、时腹自痛，当温中健脾。',
    少阴: '少阴主心肾。脉微细、但欲寐、四肢厥逆，当温经回阳或滋阴清热。',
    厥阴: '厥阴主肝与心包。寒热错杂、手足厥寒、消渴气上撞心，当寒温并用。'
  };

  var st = { step: 0, answers: [], scores: {} };

  function reset() { st = { step: 0, answers: [], scores: {} }; STAGES.forEach(function (s) { st.scores[s] = 0; }); }
  reset();

  function render() {
    var h = '<div class="hd"><h1>六经辨证</h1><span class="grow"></span>' +
      '<div class="iconbtn" id="dgRestart" title="重新开始"><svg viewBox="0 0 24 24"><path d="M4 10a8 8 0 1 1 2.5 8.5"/><path d="M4 4v6h6"/></svg></div></div>' +
      '<div class="meta-line" style="padding-top:0">按《伤寒论》六经提纲自测 · 共 ' + QS.length + ' 问 · 结果仅供学习参考，不构成诊疗建议</div>' +
      '<div class="chat" id="chat"></div><div id="answerArea"></div>';
    root.innerHTML = h;
    $('dgRestart').onclick = function () { reset(); render(); };
    paint();
  }

  function paint() {
    var chat = $('chat'), ans = $('answerArea');
    var msgs = [];
    for (var i = 0; i < st.answers.length; i++) {
      msgs.push('<div class="msg bot"><span class="qno">第 ' + (i + 1) + ' 问</span><br>' + QS[i].q + '</div>');
      msgs.push('<div class="msg me">' + esc(st.answers[i].t) + '</div>');
    }
    if (st.step < QS.length) {
      msgs.push('<div class="msg bot"><span class="qno">第 ' + (st.step + 1) + ' 问</span><br>' + QS[st.step].q + '</div>');
      chat.innerHTML = msgs.join('');
      ans.innerHTML = '<div class="answers">' + QS[st.step].opts.map(function (o, i) {
        return '<span class="chip" data-opt="' + i + '">' + esc(o.t) + '</span>';
      }).join('') + '</div>';
      $$('[data-opt]', ans).forEach(function (el) {
        el.onclick = function () {
          var o = QS[st.step].opts[+el.dataset.opt];
          st.answers.push(o);
          Object.keys(o.w || {}).forEach(function (k) { st.scores[k] = (st.scores[k] || 0) + o.w[k]; });
          st.step++;
          paint();
          $('screens').scrollTop = $('screens').scrollHeight;
        };
      });
    } else {
      chat.innerHTML = msgs.join('') + resultHTML();
      ans.innerHTML = '<div class="tail" style="margin:12px 14px 20px">' +
        '<div class="btn primary" id="dgAgain">重新辨证</div><div class="btn ghost" id="dgSave">保存本次结果</div></div>';
      $('dgAgain').onclick = function () { reset(); render(); };
      $('dgSave').onclick = saveResult;
      $$('.chip[data-fang]', chat).forEach(function (c) {
        c.onclick = function () { var x = APP.find('方剂', c.dataset.fang); if (x) APP.openDetail(x); };
      });
      $$('.chip[data-jing]', chat).forEach(function (c) {
        c.onclick = function () { APP.gotoTab('knowledge'); APP.knowledge && APP.knowledge.gotoSearch(c.dataset.jing + '病'); };
      });
    }
    $('screens').scrollTop = $('screens').scrollHeight;
  }

  function topStage() {
    var best = '太阳', bv = -1;
    STAGES.forEach(function (s) { if ((st.scores[s] || 0) > bv) { bv = st.scores[s] || 0; best = s; } });
    return { stage: best, score: bv };
  }

  function resultHTML() {
    var t = topStage(), stage = t.stage;
    var second = STAGES.filter(function (s) { return s !== stage; }).sort(function (a, b) { return (st.scores[b] || 0) - (st.scores[a] || 0); })[0];
    var fang = (JING_FANG[stage] || []).filter(function (n) { return !!APP.find('方剂', n); }).slice(0, 5);
    var total = STAGES.reduce(function (a, s) { return a + (st.scores[s] || 0); }, 0) || 1;
    var pct = Math.round((st.scores[stage] || 0) / total * 100);
    var bars = STAGES.map(function (s) {
      return '<div class="barCol"><div class="barVal">' + (st.scores[s] || 0) + '</div><div class="bar" style="height:' +
        Math.round((st.scores[s] || 0) / Math.max(1, t.score) * 80 + 4) + 'px"></div><div class="barLab">' + s + '</div></div>';
    }).join('');
    return '<div class="diagres"><h3>倾向：' + stage + '病</h3>' +
      '<p>六经得分最高为<b>' + stage + '</b>（' + (st.scores[stage] || 0) + ' 分，占 ' + pct + '%）' +
      (second && st.scores[second] ? '，其次为' + second + '（' + st.scores[second] + ' 分），有兼证可能' : '') + '。</p>' +
      '<p class="why">' + JING_TI[stage] + '</p>' +
      '<div class="chartBox" style="margin:12px 0 0;background:#fff"><div class="barChart">' + bars + '</div></div>' +
      '<div class="blocktt">常用对应方剂</div><div class="chips">' +
      (fang.length ? fang.map(function (n) { return '<span class="chip" data-fang="' + esc(n) + '">' + esc(n) + '</span>'; }).join('') : '<span class="chip">该经方剂数据缺失</span>') +
      '</div><div class="blocktt">查看</div><div class="chips"><span class="chip" data-jing="' + stage + '">' + stage + '病全部方剂</span></div>' +
      '<p class="why" style="margin-top:12px">提示：本结果由固定问答规则推演，只用于熟悉六经提纲；身体不适请就医，切勿据此自行服药。</p>' +
      '</div>';
  }

  function saveResult() {
    var t = topStage();
    var rec = [];
    try { rec = JSON.parse(localStorage.getItem('nihaixia_kb_diag_v1') || '[]'); } catch (e) { rec = []; }
    var d = new Date(), pad = function (n) { return (n < 10 ? '0' : '') + n; };
    rec.push({ date: d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()), stage: t.stage, sym: '辨证自测（' + t.score + '分）' });
    if (window.lsSet) window.lsSet('nihaixia_kb_diag_v1', rec); else localStorage.setItem('nihaixia_kb_diag_v1', JSON.stringify(rec));
    toast('已保存到「诊断趋势」记录');
  }

  APP.views.diag = render;
})();