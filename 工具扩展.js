/* 倪海厦本地知识库 · 工具扩展（全部离线） */
(function(){
  var X=window.__EXTRA||{};
  function ui(){return window.__KBUI}
  function B(){return ui().tbody}
  function E(s){return ui().esc(s)}
  function F(k,v){return ui().field(k,v)}
  function M(s){return ui().md(s)}
  function G(id){return document.getElementById(id)}
  function set(html){B().innerHTML=html;B().scrollTop=0}
  function go(name){var i=window.__TOOL_NAMES.indexOf(name);if(i>=0)ui().goto(i)}
  function live(id,fn){var el=G(id);if(!el)return;var t;el.oninput=function(){var v=this.value;clearTimeout(t);t=setTimeout(function(){fn(v);if(el&&el.focus)el.focus()},200)}}
  function backTo(name){set('<button id="extBack">← 返回</button>');G('extBack').onclick=function(){go(name)};B().scrollTop=0}
  function prependBack(name,html){set('<button id="extBack">← 返回</button>'+html);G('extBack').onclick=function(){go(name)};B().scrollTop=0}
  function today(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
  function nowHM(){var d=new Date();return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')}
  function ymd(dt){return dt.getFullYear()+'-'+String(dt.getMonth()+1).padStart(2,'0')+'-'+String(dt.getDate()).padStart(2,'0')}
  function parts(s){var a=String(s).split('-');return [+a[0],+a[1]||1,+a[2]||1]}
  function solarOf(dstr,tstr){var d=parts(dstr),t=String(tstr||'00:00').split(':');return Solar.fromYmdHms(d[0],d[1],d[2],+t[0]||0,+t[1]||0,0)}
  function dateRow(dstr,tstr){return '<div class="doseRow"><label>公历日期 <input id="extDate" type="date" value="'+E(dstr||today())+'"></label><label>时间 <input id="extTime" type="time" value="'+E(tstr||nowHM())+'"></label><button id="extRun">计算</button></div>'}
  function bindDate(fn){G('extRun').onclick=function(){fn(G('extDate').value,G('extTime').value)}}
  var GAN='甲乙丙丁戊己庚辛壬癸'.split(''), ZHI='子丑寅卯辰巳午未申酉戌亥'.split('');
  var WX=['木','火','土','金','水'];
  function wi(x){return WX.indexOf(x)}
  function sheng(a,b){return wi(a)>=0&&wi(b)>=0&&(wi(a)+1)%5===wi(b)}
  function ke(a,b){return wi(a)>=0&&wi(b)>=0&&(wi(a)+2)%5===wi(b)}

  var NAMES=['工具总览','针灸图解','剂量换算','诊断趋势','时辰开穴','五运六气','重症临床','医案库','古籍原文','节气养生','天纪讲义','紫微排盘','八字排盘','易经六十四卦','每日黄历','玉匣灵兆','周公解梦','小儿关煞','三山国王灵签','小六壬','梅花易数','称骨算命','受生债','黄帝四季歌','我的命盘库'];
  var ZONES=[
    {n:'中医区',items:[['针灸图解','按症状取穴、透针透穴、穴位解说、耳穴'],['剂量换算','古代两钱铢升 → 现代克数'],['诊断趋势','六经传变记录与健康变化追踪'],['时辰开穴','纳子 / 纳甲 / 灵龟 / 飞腾四法'],['五运六气','岁运、司天在泉、客气六步、客主加临'],['重症临床','血癌 / 红斑狼疮 / 尿毒症等倪师重症思路'],['医案库','结构化医案，按诊断、方剂、结果检索'],['古籍原文','灵枢、针灸大成全文阅读'],['节气养生','24 节气起居、食疗与倪师解析']]},
    {n:'玄学区 · 民俗文化参考',items:[['天纪讲义','天机道 / 紫微星曜 / 相术 / 堪舆原文'],['紫微排盘','十二宫 / 主星 / 四化 / 大限'],['八字排盘','四柱 / 十神 / 纳音 / 藏干'],['易经六十四卦','时间 / 数字 / 手动起卦，卦辞爻辞'],['每日黄历','建除 / 彭祖百忌 / 冲煞 / 宜忌'],['玉匣灵兆','面热眼跳耳鸣心惊 · 十二时辰兆占'],['周公解梦','412 条梦境条目检索'],['小儿关煞','按生辰查关煞与化解'],['三山国王灵签','祖庙 92 签，求签与签谱检索'],['小六壬','时间起课，六宫顺数'],['梅花易数','时间 / 数字 / 随机起卦，体用生克'],['称骨算命','生辰骨重与称骨歌诀'],['受生债','禄库 / 五斗受生经查询'],['黄帝四季歌','出生季节与时辰定黄帝部位'],['我的命盘库','保存在本机的排盘记录']]}
  ];

  function toolHome(){
    var h='<p class="toolHint">全部工具离线可用。数据与记录只存在这台电脑，不上传网络。</p>';
    ZONES.forEach(function(z){
      h+='<div class="zoneTitle">'+E(z.n)+'</div><div class="termGrid">';
      z.items.forEach(function(it){h+='<div class="termCard" data-go="'+E(it[0])+'"><b>'+E(it[0])+'</b><span>'+E(it[1])+'</span></div>'});
      h+='</div>';
    });
    set(h);
    Array.prototype.forEach.call(B().querySelectorAll('[data-go]'),function(el){el.onclick=function(){go(el.dataset.go)}});
  }

  // ===== 诊断趋势 =====
  var DKEY='nihaixia_kb_diag_v1', STAGES=['太阳','阳明','少阳','太阴','少阴','厥阴'];
  function diagLoad(){try{return JSON.parse(localStorage.getItem(DKEY)||'[]')}catch(e){return []}}
  function diagSave(a){try{localStorage.setItem(DKEY,JSON.stringify(a))}catch(e){alert('保存失败：'+e.message)}}
  function toolDiag(){
    var rec=diagLoad();
    var h='<p class="toolHint">在本地记录六经辨证与健康变化，数据只存浏览器。仅作学习记录，不构成诊疗结论。</p>'+
      '<div class="doseRow"><label>日期 <input id="dgDate" type="date" value="'+today()+'"></label>'+
      '<label>六经 <select id="dgStage">'+STAGES.map(function(s){return '<option>'+s+'</option>'}).join('')+'</select></label>'+
      '<label>症状 <input id="dgSym" placeholder="如：恶寒、发热"></label><button id="dgAdd">添加记录</button></div>'+
      '<div id="dgChart" class="chartBox"></div><div id="dgList"></div>';
    set(h);
    var counts=[0,0,0,0,0,0];rec.forEach(function(r){var i=STAGES.indexOf(r.stage);if(i>=0)counts[i]++});
    var mx=Math.max.apply(null,counts)||1;
    G('dgChart').innerHTML='<div class="chartTitle">六经分布（共 '+rec.length+' 条）</div><div class="barChart">'+
      STAGES.map(function(s,i){return '<div class="barCol"><div class="barVal">'+counts[i]+'</div><div class="bar" style="height:'+(counts[i]/mx*90+4)+'px"></div><div class="barLab">'+s+'</div></div>'}).join('')+'</div>';
    G('dgList').innerHTML=rec.length?'<div class="chartTitle">最近记录</div>'+rec.slice(-30).reverse().map(function(r,i){
      return '<div class="toolCard"><h4>'+E(r.date)+' · '+E(r.stage)+' <button class="delRec" data-i="'+(rec.length-1-i)+'" style="float:right">删除</button></h4><p>'+E(r.sym||'—')+'</p></div>'
    }).join(''):'<div class="empty">还没有记录</div>';
    G('dgAdd').onclick=function(){
      var d=G('dgDate').value||today(),s=G('dgStage').value,y=G('dgSym').value.trim();
      rec.push({date:d,stage:s,sym:y});diagSave(rec);toolDiag();
    };
    Array.prototype.forEach.call(B().querySelectorAll('.delRec'),function(b){b.onclick=function(){rec.splice(+b.dataset.i,1);diagSave(rec);toolDiag()}});
  }

  // ===== 时辰开穴 =====
  var NAJIA=[
    [['窍阴','胆经','井'],['前谷','小肠经','荥'],['陷谷','胃经','输'],['阳溪','大肠经','经'],['委中','膀胱经','合'],['液门','三焦经','纳三焦']],
    [['大敦','肝经','井'],['少府','心经','荥'],['太白','脾经','输'],['经渠','肺经','经'],['阴谷','肾经','合'],['劳宫','心包经','纳包络']],
    [['少泽','小肠经','井'],['内庭','胃经','荥'],['三间','大肠经','输'],['昆仑','膀胱经','经'],['阳陵泉','胆经','经'],['中渚','三焦经','纳三焦']],
    [['少冲','心经','井'],['大都','脾经','荥'],['太渊','肺经','输'],['复溜','肾经','经'],['曲泉','肝经','合'],['大陵','心包经','纳包络']],
    [['厉兑','胃经','井'],['二间','大肠经','荥'],['束骨','膀胱经','输'],['阳辅','胆经','经'],['小海','小肠经','合'],['支沟','三焦经','纳三焦']],
    [['隐白','脾经','井'],['鱼际','肺经','荥'],['太溪','肾经','输'],['中封','肝经','经'],['少海','心经','合'],['间使','心包经','纳包络']],
    [['商阳','大肠经','井'],['通谷','膀胱经','荥'],['临泣','胆经','输'],['阳谷','小肠经','经'],['足三里','胃经','合'],['天井','三焦经','纳三焦']],
    [['少商','肺经','井'],['然谷','肾经','荥'],['太冲','肝经','输'],['灵道','心经','经'],['阴陵泉','脾经','合'],['曲泽','心包经','纳包络']],
    [['至阴','膀胱经','井'],['侠溪','胆经','输'],['后溪','小肠经','输'],['解溪','胃经','经'],['曲池','大肠经','合'],['关冲','三焦经','纳三焦']],
    [['涌泉','肾经','井'],['行间','肝经','荥'],['神门','心经','输'],['商丘','脾经','经'],['尺泽','肺经','合'],['中冲','心包经','纳包络']]
  ];
  var YUAN=['丘墟','太冲','腕骨','神门','冲阳','太白','合谷','太渊','京骨','太溪'];
  var LG_DG=[10,9,8,7,2,10,9,7,8,7], LG_DZ=[7,10,8,8,10,7,7,10,9,9,10,7];
  var LG_HG=[9,8,7,6,5,9,8,7,6,5], LG_HZ=[9,8,7,6,5,4,9,8,7,6,5,4];
  var LG_GUA={1:['坎','申脉','阳跷'],2:['坤','照海','阴跷'],3:['震','外关','阳维'],4:['巽','临泣','带脉'],5:['坤','照海','阴跷'],6:['乾','公孙','冲脉'],7:['兑','后溪','督脉'],8:['艮','内关','阴维'],9:['离','列缺','任脉']};
  var LG_PD={'公孙':'内关','内关':'公孙','后溪':'申脉','申脉':'后溪','临泣':'外关','外关':'临泣','列缺':'照海','照海':'列缺'};
  var FT={0:['乾','公孙'],8:['乾','公孙'],1:['坤','申脉'],9:['坤','申脉'],2:['艮','内关'],3:['兑','照海'],4:['坎','临泣'],5:['离','列缺'],6:['震','外关'],7:['巽','后溪']};
  var ZI_WU=[['子','胆','丘墟'],['丑','肝','太冲'],['寅','肺','太渊'],['卯','大肠','合谷'],['辰','胃','冲阳'],['巳','脾','太白'],['午','心','神门'],['未','小肠','腕骨'],['申','膀胱','京骨'],['酉','肾','太溪'],['戌','心包','大陵'],['亥','三焦','阳池']];
  function najiaMap(){
    var m={},z0=[10,9,8,7,6,5,4,3,2,11];
    for(var r=0;r<10;r++){
      var st=(2*z0[r]-1+24)%24;
      for(var i=0;i<6;i++){
        var z=(z0[r]+2*i)%12,g=(r+2*i)%10,clock=(st+4*i)%24;
        var dg=(clock>=23||clock<st)?(r+1)%10:r,pt=NAJIA[r][i];
        m[dg+','+g+','+z]={point:pt[0],meridian:pt[1],type:pt[2],yuan:pt[2]==='输'?YUAN[r]:''};
      }
    }
    return m;
  }
  var NJM=najiaMap();
  function toolOpen(){
    var h='<p class="toolHint">按时取穴四法：纳子归经、纳甲开穴、灵龟八法、飞腾八法。干支以公历时间推算，子时按 23:00 换日。</p>'+dateRow()+'<div id="opOut"></div>';
    set(h);bindDate(function(d,t){calcOpen(d,t)});calcOpen(G('extDate').value,G('extTime').value);
  }
  function calcOpen(dstr,tstr){
    var s=solarOf(dstr,tstr),l=s.getLunar();
    var dg=GAN.indexOf(l.getDayGan()),dz=ZHI.indexOf(l.getDayZhi()),hg=GAN.indexOf(l.getTimeGan()),hz=ZHI.indexOf(l.getTimeZhi());
    var zi=ZI_WU[hz];
    var nj=NJM[dg+','+hg+','+hz]||NJM[((dg+5)%10)+','+hg+','+hz];
    var db=LG_DG[dg]+LG_DZ[dz],hb=LG_HG[hg]+LG_HZ[hz],sum=db+hb,div=(dg%2===0)?9:6,rem=sum%div||div;
    var eff=rem,note='';
    if(rem===5){eff=2;note='余数 5：按中宫寄坤取照海。'}
    var gua=LG_GUA[eff],ft=FT[hg];
    var card=function(t,c){return '<div class="toolCard"><h4>'+t+'</h4><p>'+c+'</p></div>'};
    G('opOut').innerHTML='<div class="doseResult">'+E(l.toString())+'　日'+E(l.getDayInGanZhi())+'　时'+E(l.getTimeInGanZhi())+'</div>'+
      card('纳子法','当前 '+E(zi[0])+' 时，气血归 '+E(zi[1])+' 经，原穴 '+E(zi[2]))+
      card('纳甲法'+(NJM[dg+','+hg+','+hz]?'':'（合日互用）'),nj?E(nj.point)+' · '+E(nj.meridian)+' · '+E(nj.type)+(nj.yuan?'（返本还原：'+E(nj.yuan)+'）':''):'此时无正开穴')+
      card('灵龟八法','日基数 '+db+'，时基数 '+hb+'，和 '+sum+'，'+(dg%2===0?'阳':'阴')+'日除以 '+div+' 余 '+rem+' → '+E(gua[0])+'卦，主穴 '+E(gua[1])+'（'+E(gua[2])+'），配穴 '+E(LG_PD[gua[1]])+E(note))+
      card('飞腾八法','时干 '+E(GAN[hg])+' → '+E(ft[0])+'卦，取穴 '+E(ft[1]));
  }

  // ===== 五运六气 =====
  var SI={'子':['少阴君火','火'],'午':['少阴君火','火'],'丑':['太阴湿土','土'],'未':['太阴湿土','土'],'寅':['少阳相火','火'],'申':['少阳相火','火'],'卯':['阳明燥金','金'],'酉':['阳明燥金','金'],'辰':['太阳寒水','水'],'戌':['太阳寒水','水'],'巳':['厥阴风木','木'],'亥':['厥阴风木','木']};
  var QIXU=['厥阴风木','少阴君火','太阴湿土','少阳相火','阳明燥金','太阳寒水'];
  var YUNG={甲:'土',己:'土',乙:'金',庚:'金',丙:'水',辛:'水',丁:'木',壬:'木',戊:'火',癸:'火'};
  var ZWX={子:'水',丑:'土',寅:'木',卯:'木',辰:'土',巳:'火',午:'火',未:'土',申:'金',酉:'金',戌:'土',亥:'水'};
  function toolYunqi(){
    set('<p class="toolHint">按年份推算岁运、司天在泉与六步客气。运气学说是中医经典内容，推算结果供学习参考。</p><div class="doseRow"><label>年份 <input id="yqYear" type="number" value="'+new Date().getFullYear()+'" min="1900" max="2100"></label><button id="yqGo">推算</button></div><div id="yqOut"></div>');
    function calc(){
      var y=+G('yqYear').value||new Date().getFullYear(),gi=(y-4)%10,zi=(y-4)%12;
      if(gi<0)gi+=10;if(zi<0)zi+=12;
      var g=GAN[gi],z=ZHI[zi],yun=YUNG[g],tai=gi%2===0,st=SI[z],si=st[0],siw=st[1];
      var sq=QIXU.indexOf(si),zai=QIXU[(sq+3)%6],keqi=[];
      for(var i=0;i<6;i++)keqi.push(QIXU[((sq-2+i)%6+6)%6]);
      var zhu=QIXU.slice(),zyun=[yun,WX[(wi(yun)+1)%5],WX[(wi(yun)+2)%5],WX[(wi(yun)+3)%5],WX[(wi(yun)+4)%5]];
      var tag=[];if(wi(yun)===wi(siw))tag.push('天符');if(wi(yun)===wi(ZWX[z])&&['子','午','卯','酉'].indexOf(z)<0)tag.push('岁会');
      if(tai&&ke(yun,siw))tag.push('平气（太过被司天所克）');if(!tai&&(wi(yun)===wi(siw)||sheng(siw,yun)))tag.push('平气');
      var stepRow=function(arr,labels){return '<table class="special"><tr><th>'+labels[0]+'</th><th>一步</th><th>二步</th><th>三步</th><th>四步</th><th>五步</th><th>六步</th></tr><tr><td>'+labels[1]+'</td>'+arr.map(function(x){return '<td>'+E(x)+'</td>'}).join('')+'</tr></table>'};
      G('yqOut').innerHTML='<div class="doseResult">'+y+' 年 · '+E(g+z)+'　岁运 '+E(yun)+(tai?'太过':'不及')+'　司天 '+E(si)+'　在泉 '+E(zai)+'</div>'+
        '<div class="field"><div class="k">综合标记</div><div class="v">'+E(tag.join('、')||(tai?'岁运太过':'岁运不及'))+'　天符：岁运与司天同气；岁会：岁运与年支五行同气。</div></div>'+
        '<div class="field"><div class="k">主运五步</div><div class="v">'+E(['木','火','土','金','水'].map(function(x,i){return x+((i%2===0)?'太':'少')}).join(' → '))+'</div></div>'+
        '<div class="field"><div class="k">客运五步</div><div class="v">'+E(zyun.map(function(x,i){return x+((i%2===0)?'太':'少')}).join(' → '))+'</div></div>'+
        stepRow(zhu,['主气六步','固定'])+stepRow(keqi,['客气六步','轮转'])+'<p class="toolHint">客气以司天落三之气排布；初之气起于大寒，六步各主约六十日。</p>';
    }
    G('yqGo').onclick=calc;calc();
  }

  // ===== 天纪讲义 =====
  function toolTianji(){
    var list=X.tianji||[];
    set('<p class="toolHint">倪师《天纪》口述讲义原文，10 篇。民俗文化参考，非医疗建议。</p><div class="toolCard" id="tjAll"><h4>全部讲义</h4><p>依次阅读 10 篇原文</p></div>'+
      list.map(function(x,i){return '<div class="toolCard" data-i="'+i+'"><h4>'+E(x.title)+'</h4><p>'+E(x.subtitle||x.group)+'</p></div>'}).join(''));
    function open(i){var x=list[i];prependBack('天纪讲义','<h2>'+E(x.title)+'</h2><div class="meta">'+E(x.group)+' · '+E(x.subtitle||'')+'</div>'+M(x.content||'（原文未取到）'))}
    G('tjAll').onclick=function(){var i=0;function next(){if(i>=list.length){go('天纪讲义');return}var x=list[i++];prependBack('天纪讲义','<h2>'+E(x.title)+'</h2><div class="meta">'+E(x.group)+'</div>'+M(x.content||'')+'<button id="tjNext" style="margin-top:18px">下一篇 →</button>');G('tjNext').onclick=next}next()};
    Array.prototype.forEach.call(B().querySelectorAll('[data-i]'),function(el){el.onclick=function(){open(+el.dataset.i)}});
  }

  // ===== 紫微排盘 =====
  function timeIndex(h){return h>=23||h<1?0:Math.ceil(h/2)}
  function toolZiwei(){
    set('<p class="toolHint">紫微斗数排盘（iztro 引擎，MIT 许可，完全本地）。十二宫 / 主星 / 四化 / 大限，民俗文化参考。</p>'+dateRow()+
      '<div class="doseRow"><label>性别 <select id="zwSex"><option>男</option><option>女</option></select></label><button id="zwSave">保存到命盘库</button></div><div id="zwOut"></div>');
    var chart=null;
    function calc(dstr,tstr){
      var t=String(tstr||'00:00').split(':');
      chart=window.iztro.astro.bySolar(dstr,timeIndex(+t[0]||0),G('zwSex').value,true,'zh-CN');
      var h='<div class="doseResult">'+E(chart.solarDate)+' · '+E(chart.lunarDate)+' · '+E(chart.timeRange)+' · 命宫'+E(chart.earthlyBranchOfSoulPalace)+' · 身宫'+E(chart.earthlyBranchOfBodyPalace)+'</div><div class="palaceGrid">';
      chart.palaces.forEach(function(p){
        var stars=p.majorStars.concat(p.minorStars).map(function(s){return E(s.name)+(s.brightness?' '+E(s.brightness):'')+(s.mutagen?'【'+E(s.mutagen)+'】':'')});
        h+='<div class="palace"><div class="pHead">'+E(p.name)+(p.isBodyPalace?' · 身宫':'')+' <small>'+E(p.heavenlyStem)+E(p.earthlyBranch)+'</small></div><div class="pBody">'+E(stars.join('、')||'—')+'</div><div class="pFoot">大限 '+E(p.decadal&&p.decadal.range||'')+'</div></div>';
      });
      h+='</div>';G('zwOut').innerHTML=h;
    }
    bindDate(function(d,t){calc(d,t)});calc(G('extDate').value,G('extTime').value);
    G('zwSave').onclick=function(){if(!chart)return;var a=chartLoad();a.push({type:'紫微',date:G('extDate').value,time:G('extTime').value,sex:G('zwSex').value,text:chart.solarDate+' '+chart.lunarDate+' 命宫'+chart.earthlyBranchOfSoulPalace});chartSave(a);alert('已保存到命盘库')};
  }

  // ===== 八字排盘 =====
  function toolBazi(){
    set('<p class="toolHint">八字排盘（lunar-javascript，MIT 许可）：四柱、十神、纳音、藏干，全部本地计算。民俗文化参考。</p>'+dateRow()+'<div class="doseRow"><button id="bzSave">保存到命盘库</button></div><div id="bzOut"></div>');
    var result=null;
    function calc(dstr,tstr){
      var s=solarOf(dstr,tstr),l=s.getLunar(),b=l.getEightChar();
      var pillars=[['年柱',b.getYear(),l.getYearNaYin(),l.getBaZiShiShenGan()[0],l.getBaZiShiShenZhi()[0]],
        ['月柱',b.getMonth(),l.getMonthNaYin(),l.getBaZiShiShenGan()[1],l.getBaZiShiShenZhi()[1]],
        ['日柱',b.getDay(),l.getDayNaYin(),'日主',l.getBaZiShiShenZhi()[2]],
        ['时柱',b.getTime(),l.getTimeNaYin(),l.getBaZiShiShenGan()[3],l.getBaZiShiShenZhi()[3]]];
      result={type:'八字',date:dstr,time:tstr,text:pillars.map(function(p){return p[0]+' '+p[1]}).join(' / ')};
      G('bzOut').innerHTML='<div class="doseResult">'+E(l.toString())+' · 生肖 '+E(l.getYearShengXiao())+' · 节气 '+E(l.getJieQi())+'</div>'+
        '<table class="special"><tr><th></th><th>年柱</th><th>月柱</th><th>日柱</th><th>时柱</th></tr>'+
        ['干支','纳音','天干十神','地支十神'].map(function(label,i){return '<tr><td>'+label+'</td>'+pillars.map(function(p){return '<td>'+E(p[i+1]||'')+'</td>'}).join('')+'</tr>'}).join('')+'</table>'+
        '<p class="toolHint">日主为 '+E(b.getDay().charAt(0))+'。十神按日主生克关系推算，藏干十神取地支本气。</p>';
    }
    bindDate(function(d,t){calc(d,t)});calc(G('extDate').value,G('extTime').value);
    G('bzSave').onclick=function(){if(!result)return;var a=chartLoad();a.push(result);chartSave(a);alert('已保存到命盘库')};
  }
  var CKEY='nihaixia_kb_charts_v1';
  function chartLoad(){try{return JSON.parse(localStorage.getItem(CKEY)||'[]')}catch(e){return []}}
  function chartSave(a){try{localStorage.setItem(CKEY,JSON.stringify(a))}catch(e){alert('保存失败：'+e.message)}}
  function toolCharts(){
    var a=chartLoad();
    set('<p class="toolHint">保存在本机的排盘记录，不上传。</p>'+(a.length?a.map(function(x,i){return '<div class="toolCard"><h4>'+E(x.type)+' · '+E(x.date)+' '+E(x.time||'')+' <button class="delChart" data-i="'+i+'" style="float:right">删除</button></h4><p>'+E(x.text)+'</p></div>'}).join(''):'<div class="empty">还没有保存的命盘</div>'));
    Array.prototype.forEach.call(B().querySelectorAll('.delChart'),function(b){b.onclick=function(){a.splice(+b.dataset.i,1);chartSave(a);toolCharts()}});
  }

  // ===== 易经六十四卦 =====
  var TRI=['乾','兑','离','震','巽','坎','艮','坤'];
  var GUA={
    '乾':[1,10,13,25,44,6,33,12],'兑':[43,58,49,17,28,47,31,45],'离':[14,38,30,21,50,64,56,35],
    '震':[34,54,55,51,32,40,62,16],'巽':[9,61,37,42,57,59,53,20],'坎':[5,60,63,3,48,29,39,8],
    '艮':[26,41,22,27,18,4,52,23],'坤':[11,19,36,24,46,7,15,2]
  };
  var TRIW={'乾':4,'兑':3,'离':3,'震':2,'巽':2,'坎':1,'艮':1,'坤':0};
  function yijingByNo(n){return (X.yijing||[]).filter(function(x){return x.n===n})[0]}
  function toolYijing(){
    set('<p class="toolHint">易经六十四卦：时间起卦、数字起卦、手动起卦。卦辞爻辞与倪师人间道整理原文，共 64 卦。</p>'+
      '<div class="toolsTabs" id="yjTabs" style="padding:0 0 10px;border:none;background:none"><button data-m="time" class="on">时间起卦</button><button data-m="num">数字起卦</button><button data-m="hand">手动选卦</button></div><div id="yjForm"></div><div id="yjOut"></div>');
    var mode='time';
    function form(){
      if(mode==='time'){
        G('yjForm').innerHTML=dateRow()+'<div class="doseRow"><button id="yjCalc">起卦</button></div>';
        G('yjCalc').onclick=function(){var s=solarOf(G('extDate').value,G('extTime').value),l=s.getLunar();var zn=ZHI.indexOf(l.getTimeZhi()),m=+l.getMonth(),d=+l.getDay(),yn=ZHI.indexOf(l.getYearZhi());var a=(yn+m+d)%8,b=(yn+m+d+zn+1)%8,c=(yn+m+d+zn+1)%6;showGua(a,b,c)};
      }else if(mode==='num'){
        G('yjForm').innerHTML='<div class="doseRow"><label>上卦数 <input id="yjN1" type="number" min="1" value="7"></label><label>下卦数 <input id="yjN2" type="number" min="1" value="3"></label><button id="yjCalc">起卦</button></div>';
        G('yjCalc').onclick=function(){var a=(+G('yjN1').value-1)%8,b=(+G('yjN2').value-1)%8,c=(+G('yjN1').value + +G('yjN2').value)%6||6;showGua(a,b,c)};
      }else{
        G('yjForm').innerHTML='<div class="doseRow"><label>上卦 <select id="yjU">'+TRI.map(function(x){return '<option>'+x+'</option>'}).join('')+'</select></label><label>下卦 <select id="yjD">'+TRI.map(function(x){return '<option>'+x+'</option>'}).join('')+'</select></label><label>动爻 <select id="yjM">'+[1,2,3,4,5,6].map(function(x){return '<option>'+x+'</option>'}).join('')+'</select></label><button id="yjCalc">查看</button></div>';
        G('yjCalc').onclick=function(){showGua(TRI.indexOf(G('yjU').value),TRI.indexOf(G('yjD').value),+G('yjM').value)};
      }
    }
    function showGua(a,b,m){
      var up=TRI[a],dn=TRI[b],no=GUA[up][b],g=yijingByNo(no);
      var ti=m<=3?TRIW[dn]:TRIW[up],yong=m<=3?TRIW[up]:TRIW[dn],rel='';
      if(ti===yong)rel='体用比和 · 诸事顺遂';else if(ke(ti,yong))rel='体克用 · 吉';else if(ke(yong,ti))rel='用克体 · 凶';else if(sheng(ti,yong))rel='体生用 · 有耗失';else rel='用生体 · 有进益';
      G('yjOut').innerHTML='<div class="doseResult">第 '+no+' 卦 · '+E(g?g.name:up+dn)+'　上'+E(up)+'下'+E(dn)+'　动爻 '+m+'</div><div class="field"><div class="k">体用</div><div class="v">体卦 '+E(m<=3?dn:up)+'　用卦 '+E(m<=3?up:dn)+'　'+E(rel)+'</div></div>'+M(g?g.content:'未找到卦辞');
      B().scrollTop=0;
    }
    Array.prototype.forEach.call(G('yjTabs').querySelectorAll('button'),function(b){b.onclick=function(){mode=b.dataset.m;Array.prototype.forEach.call(G('yjTabs').querySelectorAll('button'),function(x){x.classList.remove('on')});b.classList.add('on');form();G('yjOut').innerHTML=''}});
    form();
  }

  // ===== 每日黄历 =====
  function toolAlmanac(){
    set('<p class="toolHint">每日黄历：建除十二神、彭祖百忌、冲煞、宜忌。民俗文化参考。</p>'+dateRow()+'<div id="alOut"></div>');
    function calc(dstr){
      var s=solarOf(dstr,'12:00'),l=s.getLunar();
      var card=function(t,c){return '<div class="toolCard"><h4>'+t+'</h4><p>'+E(c||'—')+'</p></div>'};
      G('alOut').innerHTML='<div class="doseResult">'+E(dstr)+' · '+E(l.toString())+' · '+E(l.getWeekInChinese())+'</div>'+
        card('干支',l.getYearInGanZhi()+'年 '+l.getMonthInGanZhi()+'月 '+l.getDayInGanZhi()+'日')+
        card('建除十二神',l.getZhiXing())+card('冲煞',l.getDayChongDesc()+'　'+l.getDaySha())+
        card('彭祖百忌','天干：'+l.getPengZuGan()+'　地支：'+l.getPengZuZhi())+
        card('宜',(l.getDayYi()||[]).join('、'))+card('忌',(l.getDayJi()||[]).join('、'))+
        card('节气',l.getJieQi()||'非节气日')+card('生肖冲',l.getDayChongShengXiao());
    }
    bindDate(function(d){calc(d)});calc(G('extDate').value);
  }

  // ===== 玉匣灵兆 =====
  function toolOmen(){
    var om=X.omens||[],sp=X.omenSpecial||[];
    set('<p class="toolHint">《玉匣记》十二时辰身体兆占与特殊兆占。民俗文化参考。</p><div class="doseRow"><label>占法 <select id="omSel">'+om.map(function(x,i){return '<option value="'+i+'">'+E(x.name)+'</option>'}).join('')+'</select></label><label>时辰 <select id="omHour">'+ZHI.map(function(z,i){return '<option value="'+i+'">'+z+'时</option>'}).join('')+'</select></label><button id="omGo">查看占断</button></div><div id="omOut"></div><div class="chartTitle">特殊兆占</div>'+sp.map(function(x,i){return '<div class="toolCard" data-s="'+i+'"><h4>'+E(x.name)+'</h4><p>'+E(x.target)+'</p></div>'}).join(''));
    function calc(){var o=om[+G('omSel').value],h=+G('omHour').value;G('omOut').innerHTML='<div class="doseResult">'+E(o.name)+' · '+E(ZHI[h])+'时</div><div class="field"><div class="k">占断</div><div class="v">'+E(o.duanByHour[h]||'—')+'</div></div><div class="field"><div class="k">占法对象</div><div class="v">'+E(o.target)+'</div></div>'}
    G('omGo').onclick=calc;calc();
    Array.prototype.forEach.call(B().querySelectorAll('[data-s]'),function(el){el.onclick=function(){var x=sp[+el.dataset.s];prependBack('玉匣灵兆','<h2>'+E(x.name)+'</h2><div class="meta">'+E(x.target)+'</div>'+M(x.body))}});
  }

  // ===== 周公解梦 =====
  function toolDream(){
    var list=X.dream||[];
    set('<p class="toolHint">周公解梦 '+list.length+' 条，按关键词、梦境或分类检索。民俗文化参考，解读为潜意识映射。</p>'+
      '<div class="searchbar" style="padding:0 0 10px;border:none;background:none"><input id="drQ" placeholder="输入梦境，如：蛇、水、飞行、牙齿…"><span id="drCount"></span></div><div id="drList"></div>');
    function draw(q){q=String(q||'').trim().toLowerCase();
      var r=list.filter(function(x){return !q||((x.keyword||'')+(x.dream||'')+(x.interpretation||'')+(x.category||'')).toLowerCase().indexOf(q)>=0});
      G('drCount').textContent='匹配 '+r.length+' 条'+(r.length>200?'（显示前 200）':'');
      G('drList').innerHTML=r.slice(0,200).map(function(x,i){return '<div class="toolCard" data-i="'+i+'"><h4>'+E(x.dream||x.keyword)+' <small style="font-weight:400;color:var(--muted)">'+E(x.category)+' · '+E(x.auspicious)+'</small></h4><p>'+E((x.interpretation||'').slice(0,120))+'</p></div>'}).join('')||'<div class="empty">无匹配</div>';
      Array.prototype.forEach.call(G('drList').querySelectorAll('[data-i]'),function(el){el.onclick=function(){var x=r[+el.dataset.i];prependBack('周公解梦','<h2>'+E(x.dream)+'</h2><div class="meta">'+E(x.category)+' / '+E(x.subcategory)+' · '+E(x.auspicious)+'</div>'+F('关键词',x.keyword)+F('解读',x.interpretation)+F('来源',x.source))}});
    }
    live('drQ',draw);draw('');
  }

  // ===== 小儿关煞 =====
  var GS_SEASON={'寅':'春','卯':'春','辰':'春','巳':'夏','午':'夏','未':'夏','申':'秋','酉':'秋','戌':'秋','亥':'冬','子':'冬','丑':'冬'};
  function ruleOf(s){try{var k=(s.match(/kind:\s*GuanshaRuleKind\.(\w+)/)||[])[1]||'';var t=(s.match(/table:\s*(\{.*?\})\s*[,)]/)||[])[1]||'{}';var r={kind:k};try{r.table=Function('return '+t)()}catch(e){r.table={}}var u=(s.match(/useDayZhi:\s*(true|false)/)||[])[1];r.useDayZhi=u!=='false';return r}catch(e){return {kind:'',table:{}}}}
  function toolGuansha(){
    set('<p class="toolHint">小儿关煞 '+((X.guansha||[]).length)+' 条，按生辰查犯关与化解。民俗文化参考，儿童健康请咨询正规医疗机构。</p>'+dateRow()+'<div id="gsOut"></div>');
    function calc(dstr,tstr){
      var s=solarOf(dstr,tstr),l=s.getLunar();
      var yg=l.getYearGan(),yz=l.getYearZhi(),mg=l.getMonthGan(),mz=l.getMonthZhi(),dg=l.getDayGan(),dz=l.getDayZhi(),hz=l.getTimeZhi(),ny=l.getYearNaYin();
      var hit=[],all=X.guansha||[];
      all.forEach(function(x){
        var r=ruleOf(x.rule||''),ok=false,tab=r.table||{};
        function has(k){var v=tab[k];return Array.isArray(v)&&v.indexOf(hz)>=0}
        if(r.kind==='yearZhiShiZhi')ok=has(yz);
        else if(r.kind==='monthZhiShiZhiSeason')ok=has(GS_SEASON[mz]);
        else if(r.kind==='monthZhiShiZhi')ok=has(mz);
        else if(r.kind==='ganShiZhi')ok=Object.keys(tab).some(function(k){return k.indexOf(yg)>=0||k.indexOf(dg)>=0?tab[k].indexOf(hz)>=0:false});
        else if(r.kind==='nayinShiZhi')ok=Object.keys(tab).some(function(k){return ny.indexOf(k.replace('纳音',''))>=0&&tab[k].indexOf(hz)>=0});
        else if(r.kind==='sanHeJu')ok=Object.keys(tab).some(function(k){return (k.indexOf(yz)>=0)&&tab[k].indexOf(hz)>=0});
        if(ok)hit.push(x);
      });
      G('gsOut').innerHTML='<div class="doseResult">'+E(yg+yz)+'年 '+E(mg+mz)+'月 '+E(dg+dz)+'日 '+E(hz)+'时 · 检出 '+hit.length+' 条</div>'+
        (hit.length?hit.map(function(x){return '<div class="toolCard"><h4>'+E(x.name)+' <small style="font-weight:400;color:var(--muted)">'+E(x.severity)+'</small></h4><p>'+E(x.jue||'')+'</p><p>犯者忌：'+E((x.fanZheJi||[]).join('、'))+'</p><p>化解：'+E((x.huaJie||[]).join('、'))+'</p></div>'}).join(''):'<div class="empty">未检出可自动判定的关煞（复合规则请查完整列表）</div>')+
        '<div class="chartTitle">全部关煞（点击展开）</div><div id="gsAll">'+all.map(function(x,i){return '<div class="toolCard" data-i="'+i+'"><h4>'+E(x.name)+'</h4><p>'+E(x.category)+' · '+E(x.severity)+'</p></div>'}).join('')+'</div>';
      Array.prototype.forEach.call(G('gsAll').querySelectorAll('[data-i]'),function(el){el.onclick=function(){var x=all[+el.dataset.i];prependBack('小儿关煞','<h2>'+E(x.name)+'</h2><div class="meta">别名：'+E((x.aliases||[]).join('、'))+' · '+E(x.severity)+'</div>'+F('类别',x.category)+F('口诀',x.jue)+F('犯者忌',(x.fanZheJi||[]).join('、'))+F('化解',(x.huaJie||[]).join('、'))+F('查法',x.rule))}});
    }
    bindDate(function(d,t){calc(d,t)});calc(G('extDate').value,G('extTime').value);
  }

  // ===== 三山国王灵签 =====
  function toolLingqian(){
    var list=X.lingqian||[];
    set('<p class="toolHint">三山国王祖庙 92 签签谱。可求签或按签号、签题检索。民俗文化参考。</p><div class="doseRow"><button id="lqDraw">求一签</button><span id="lqNum">点击求签</span></div>'+
      '<div class="searchbar" style="padding:0 0 10px;border:none;background:none"><input id="lqQ" placeholder="搜索签号或签题，如：第一签、大吉"><span id="lqCount"></span></div><div id="lqList"></div>');
    function show(x){G('lqNum').textContent='求得第 '+x.id+' 签';prependBack('三山国王灵签','<div class="doseResult">第 '+x.id+' 签 · '+E(x.luck)+'</div><h2>'+E(x.title)+'</h2>'+F('签诗',x.verse))}
    G('lqDraw').onclick=function(){show(list[Math.floor(Math.random()*list.length)])};
    function draw(q){q=String(q||'').trim().toLowerCase();var r=list.filter(function(x){return !q||(x.id+' '+x.title+' '+x.verse).toLowerCase().indexOf(q)>=0});
      G('lqCount').textContent='匹配 '+r.length+' 签';
      G('lqList').innerHTML=r.map(function(x,i){return '<div class="toolCard" data-i="'+i+'"><h4>第 '+x.id+' 签 · '+E(x.title)+'</h4><p>'+E(x.luck)+' · '+E((x.verse||'').replace(/\n/g,' '))+'</p></div>'}).join('');
      Array.prototype.forEach.call(G('lqList').querySelectorAll('[data-i]'),function(el){el.onclick=function(){show(r[+el.dataset.i])}});
    }
    live('lqQ',draw);draw('');
  }

  // ===== 小六壬 =====
  var LR=['大安','留连','速喜','赤口','小吉','空亡'];
  var LRTEXT={'大安':'身不动时，属木青龙，凡事主迟缓、谋事可成、求人易见。','留连':'卒未归时，属水玄武，事多迟滞、宜守不宜进。','速喜':'人即至时，属火朱雀，主喜事临门、消息快至。','赤口':'官事凶时，属金白虎，主口舌是非、宜谨慎。','小吉':'人来喜时，属木六合，主和合、求财有利。','空亡':'音信稀时，属土勾陈，主事不成、有始无终。'};
  function toolLiuren(){
    set('<p class="toolHint">小六壬：月上起日、日上起时，六宫顺数。民俗文化参考。</p>'+dateRow()+'<div id="lrOut"></div>');
    function calc(dstr,tstr){
      var s=solarOf(dstr,tstr),l=s.getLunar(),m=+l.getMonth(),d=+l.getDay(),hz=ZHI.indexOf(l.getTimeZhi());
      var mi=(m-1)%6,di=(mi+d-1)%6,hi=(di+hz)%6;
      G('lrOut').innerHTML='<div class="doseResult">日宫 '+LR[di]+' · 时宫 '+LR[hi]+'</div><div class="field"><div class="k">时宫断语</div><div class="v">'+E(LRTEXT[LR[hi]])+'</div></div><p class="toolHint">起法：正月起大安顺数至生月，从该宫起初一数至生日，再从日宫起子时数至生时。</p>';
    }
    bindDate(function(d,t){calc(d,t)});calc(G('extDate').value,G('extTime').value);
  }

  // ===== 梅花易数 =====
  function toolMeihua(){
    set('<p class="toolHint">梅花易数：时间 / 数字 / 随机起卦，体用生克。民俗文化参考。</p>'+
      '<div class="toolsTabs" id="mhTabs" style="padding:0 0 10px;border:none;background:none"><button data-m="time" class="on">时间起卦</button><button data-m="num">数字起卦</button><button data-m="rand">随机起卦</button></div><div id="mhForm"></div><div id="mhOut"></div>');
    var mode='time';
    function form(){
      if(mode==='time'){G('mhForm').innerHTML=dateRow()+'<div class="doseRow"><button id="mhGo">起卦</button></div>';G('mhGo').onclick=function(){var s=solarOf(G('extDate').value,G('extTime').value),l=s.getLunar(),yn=ZHI.indexOf(l.getYearZhi()),m=+l.getMonth(),d=+l.getDay(),zn=ZHI.indexOf(l.getTimeZhi());var n=yn+m+d+zn+1;show((yn+m+d)%8,n%8,n%6||6)}}
      else if(mode==='num'){G('mhForm').innerHTML='<div class="doseRow"><label>上卦数 <input id="mhA" type="number" value="7" min="1"></label><label>下卦数 <input id="mhB" type="number" value="3" min="1"></label><button id="mhGo">起卦</button></div>';G('mhGo').onclick=function(){var a=+G('mhA').value,b=+G('mhB').value;show((a-1)%8,(b-1)%8,(a+b)%6||6)}}
      else{G('mhForm').innerHTML='<div class="doseRow"><button id="mhGo">随机起卦</button></div>';G('mhGo').onclick=function(){show(Math.floor(Math.random()*8),Math.floor(Math.random()*8),1+Math.floor(Math.random()*6))}}
    }
    function show(a,b,m){
      var up=TRI[a],dn=TRI[b],no=GUA[up][b],g=yijingByNo(no),ti=m<=3?dn:up,yong=m<=3?up:dn,rel='';
      if(TRIW[ti]===TRIW[yong])rel='体用比和，百事顺遂。';else if(ke(TRIW[ti],TRIW[yong]))rel='体克用，诸事吉。';else if(ke(TRIW[yong],TRIW[ti]))rel='用克体，诸事凶。';else if(sheng(TRIW[ti],TRIW[yong]))rel='体生用，有耗失之患。';else rel='用生体，有进益之喜。';
      G('mhOut').innerHTML='<div class="doseResult">'+E(g?g.name:up+dn)+'　上'+E(up)+'下'+E(dn)+'　动爻 '+m+'</div><div class="field"><div class="k">体用关系</div><div class="v">体卦 '+E(ti)+'（'+E(TRIW[ti])+'）　用卦 '+E(yong)+'（'+E(TRIW[yong])+'）　'+E(rel)+'</div></div>'+M(g?g.content:'');
    }
    Array.prototype.forEach.call(G('mhTabs').querySelectorAll('button'),function(b){b.onclick=function(){mode=b.dataset.m;Array.prototype.forEach.call(G('mhTabs').querySelectorAll('button'),function(x){x.classList.remove('on')});b.classList.add('on');form();G('mhOut').innerHTML=''}});
    form();
  }

  // ===== 称骨算命 =====
  function toolChenggu(){
    var d=X.chenggu||{tables:{},poems:{}};
    set('<p class="toolHint">袁天罡称骨算命：按农历年月日时取骨重，对照称骨歌诀。民俗文化参考。</p>'+dateRow()+'<div id="cgOut"></div>');
    function calc(ds,ts){
      var s=solarOf(ds,ts),l=s.getLunar(),t=d.tables||{},yg=l.getYearInGanZhi(),lm=+l.getMonth(),ld=+l.getDay(),hz=l.getTimeZhi();
      var yq=(t.year&&t.year[yg]&&t.year[yg].qian)||0,mq=(t.month&&t.month[lm]&&t.month[lm].qian)||0,dq=(t.day&&t.day[ld]&&t.day[ld].qian)||0,hq=(t.hour&&t.hour[hz]&&t.hour[hz].qian)||0;
      var total=yq+mq+dq+hq,liang=Math.floor(total/10),qian=total%10,poem=(d.poems||{})[liang+'_'+qian];
      G('cgOut').innerHTML='<div class="doseResult">农历 '+E(l.toString())+' · '+E(hz)+'时 · 共 '+liang+' 两 '+qian+' 钱</div>'+
        '<table class="special"><tr><th>年</th><th>月</th><th>日</th><th>时</th></tr><tr><td>'+E(yg)+' '+yq+'钱</td><td>'+lm+'月 '+mq+'钱</td><td>'+ld+'日 '+dq+'钱</td><td>'+E(hz)+' '+hq+'钱</td></tr></table>'+
        (poem?'<h2 style="color:var(--red)">'+E(poem.title)+'</h2>'+F('称骨歌',poem.poem)+F('解读',poem.detail):'<div class="empty">未找到对应歌诀</div>');
    }
    bindDate(function(x,y){calc(x,y)});calc(G('extDate').value,G('extTime').value);
  }

  // ===== 受生债 =====
  function toolShousheng(){
    set('<div class="toolsTabs" id="ssTabs" style="padding:0 0 10px;border:none;background:none"><button data-k="luku" class="on">禄库受生经</button><button data-k="wudou">五斗金章受生经</button></div>'+dateRow()+'<div id="ssOut"></div>');
    var kind='luku';
    function calc(ds,ts){
      var s=solarOf(ds,ts),l=s.getLunar(),z=l.getYearZhi(),g=l.getYearGan(),sx=l.getYearShengXiao(),h='';
      if(kind==='luku'){
        var a=(X.luku&&X.luku.tables)||{},w=a.twelve_warehouses&&(a.twelve_warehouses[sx]||a.twelve_warehouses[z]),y=a.twelve_yuanchen&&(a.twelve_yuanchen[sx]||a.twelve_yuanchen[z]);
        h='<div class="doseResult">生肖 '+E(sx)+' · '+(w?E(w.label):'—')+'</div>'+F('本命元辰',y&&y.label)+F('曹官','姓'+E(w&&w.official_surname||''));
      }else{
        var b=(X.wudou&&X.wudou.tables)||{},key='';['甲乙','丙丁','戊己','庚辛','壬癸'].forEach(function(k){if(k.indexOf(g)>=0)key=k});
        var f=b.five_dou&&b.five_dou[key],k=b.twelve_kushen&&(b.twelve_kushen[z]||b.twelve_kushen[sx]);
        h='<div class="doseResult">'+E(g)+'年 · '+E(z)+'肖</div>'+F('五斗本命钱',f&&f.label)+F('十二库神',k&&k.label);
      }
      h+='<p class="toolHint">本数据仅作道教文献与民俗文化研究，不构成任何科学依据或生活决策建议。</p>';
      G('ssOut').innerHTML=h;
    }
    bindDate(function(d,t){calc(d,t)});calc(G('extDate').value,G('extTime').value);
    Array.prototype.forEach.call(G('ssTabs').querySelectorAll('button'),function(b){b.onclick=function(){kind=b.dataset.k;Array.prototype.forEach.call(G('ssTabs').querySelectorAll('button'),function(x){x.classList.remove('on')});b.classList.add('on');calc(G('extDate').value,G('extTime').value)}});
  }

  // ===== 黄帝四季歌 =====
  function toolSiji(){
    var d=X.siji||{tables:{}},seasonOf=function(m){return m>=1&&m<=3?'春':m>=4&&m<=6?'夏':m>=7&&m<=9?'秋':'冬'};
    set('<p class="toolHint">轩辕黄帝四季歌：按农历出生季节与时辰定黄帝部位。民俗文化参考。</p>'+dateRow()+'<div id="sjOut"></div>');
    function calc(ds){
      var l=solarOf(ds,'12:00').getLunar(),se=seasonOf(+l.getMonth()),hz=l.getTimeZhi();
      var lookup=(d.tables&&d.tables.part_lookup&&d.tables.part_lookup[se])||{},part=lookup[hz]||'—',poem=(d.tables&&d.tables.part_poems&&d.tables.part_poems[part])||{};
      G('sjOut').innerHTML='<div class="doseResult">'+E(l.toString())+' · '+E(se)+'季 · '+E(hz)+'时 → 黄帝'+E(part)+'</div>'+F('歌诀',poem.poem)+F('标题',poem.title)+F('解读',poem.interpretation)+'<p class="toolHint">本数据仅作民俗文化研究，不构成科学依据或生活决策建议。</p>';
    }
    bindDate(function(x){calc(x)});calc(G('extDate').value);
  }

  window.__TOOL_NAMES=NAMES;
  window.__TOOL_RENDERERS={
    '工具总览':toolHome,'诊断趋势':toolDiag,'时辰开穴':toolOpen,'五运六气':toolYunqi,'天纪讲义':toolTianji,
    '紫微排盘':toolZiwei,'八字排盘':toolBazi,'易经六十四卦':toolYijing,'每日黄历':toolAlmanac,'玉匣灵兆':toolOmen,
    '周公解梦':toolDream,'小儿关煞':toolGuansha,'三山国王灵签':toolLingqian,'小六壬':toolLiuren,'梅花易数':toolMeihua,
    '称骨算命':toolChenggu,'受生债':toolShousheng,'黄帝四季歌':toolSiji,'我的命盘库':toolCharts
  };
})();
