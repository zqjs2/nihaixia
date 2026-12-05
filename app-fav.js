/* 收藏页 + 启动 */
(function () {
  var root = $('s-fav');

  function render() {
    var list = APP.FAV.list();
    var h = '<div class="hd"><h1>收藏</h1><span class="grow"></span>' +
      '<div class="iconbtn" id="favExport" title="导出收藏"><svg viewBox="0 0 24 24"><path d="M12 4v11M8 11l4 4 4-4"/><path d="M5 19h14"/></svg></div>' +
      '<div class="iconbtn" id="favImport" title="导入收藏"><svg viewBox="0 0 24 24"><path d="M12 16V5M8 9l4-4 4 4"/><path d="M5 19h14"/></svg></div></div>';
    if (!list.length) {
      h += '<div class="empty"><span class="big">☆</span>还没有收藏<br><span style="font-size:12px">在方剂、本草、穴位、条文详情页点右上角书签即可收藏</span></div>';
    } else {
      h += '<div class="meta-line">共 ' + list.length + ' 条 · 存在本机浏览器</div><div class="list">';
      list.forEach(function (f) {
        h += '<div class="lcard" data-fav="' + esc(f.type + '|' + f.title) + '"><div class="lh"><h4>' + esc(f.title) + '</h4>' +
          '<span class="badge gray">' + esc(f.type) + '</span><span class="chev">›</span></div></div>';
      });
      h += '</div>';
    }
    h += '<div class="tail"><div class="btn ghost" id="favClear">清空收藏</div></div>';
    h += '<div class="aboutline"><a href="关于.html">关于本站 · 数据来源与免责声明</a></div>';
    root.innerHTML = h;

    $$('[data-fav]', root).forEach(function (el) {
      el.onclick = function () {
        var p = el.dataset.fav.split('|'), type = p[0], title = p.slice(1).join('|');
        var x = APP.find(type, title);
        if (x) APP.openDetail(x);
        else toast('该条目已不在数据中');
      };
    });
    $('favExport').onclick = exportFav;
    $('favImport').onclick = importFav;
    $('favClear').onclick = function () {
      if (!APP.FAV.list().length) { toast('收藏已是空的'); return; }
      if (!confirm('确定清空全部收藏？此操作不可撤销。')) return;
      try { localStorage.setItem('nihaixia_kb_fav_v2', '{}'); } catch (e) { }
      toast('已清空');
      location.reload();
    };
  }

  function exportFav() {
    var data = APP.FAV.all();
    if (!Object.keys(data).length) { toast('没有可导出的收藏'); return; }
    var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = '倪海厦知识库-收藏-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); if (a.parentNode) a.remove(); }, 500);
    toast('已导出 ' + Object.keys(data).length + ' 条');
  }

  function importFav() {
    var inp = document.createElement('input');
    inp.type = 'file'; inp.accept = '.json,application/json';
    inp.onchange = function () {
      var f = inp.files && inp.files[0]; if (!f) return;
      var r = new FileReader();
      r.onload = function () {
        try {
          var obj = JSON.parse(r.result), cur = APP.FAV.all(), n = 0;
          Object.keys(obj).forEach(function (k) {
            if (!obj[k] || !obj[k].title) return;
            if (!cur[k]) { cur[k] = obj[k]; n++; }
          });
          try { localStorage.setItem('nihaixia_kb_fav_v2', JSON.stringify(cur)); } catch (e) { toast('本地存储不可用'); return; }
          toast('导入完成，新增 ' + n + ' 条');
          setTimeout(function () { location.reload(); }, 700);
        } catch (e) { toast('文件格式不对：' + e.message); }
      };
      r.readAsText(f, 'utf-8');
    };
    inp.click();
  }

  APP.views.fav = render;
  APP.start();
})();