// Electron 渲染进程逻辑：调用 Calculator.js 引擎完成计算与变量设置。
(function () {
  var calc = window.__calc;
  var exprEl = document.getElementById('expr');
  // 逻辑光标：Android WebView 中 readonly+blur 后 DOM 的 selectionStart 会丢失归零，
  // 因此小键盘插入位置一律以这里维护的逻辑光标为准，不依赖 DOM selection。
  var caretPos = 0, caretEnd = 0, caretLock = false;
  var resultEl = document.getElementById('result');
  var processEl = document.getElementById('process');
  var warnEl = document.getElementById('warn');
  var varNameEl = document.getElementById('varName');
  var varValEl = document.getElementById('varVal');
  var varListEl = document.getElementById('varList');
  var varCountEl = document.getElementById('varCount');

  var SAMPLES = [
    '2+3*4', '√(16)', '|3-7|', '2*x = 10', 'x^2 - 4 = 0',
    'x+y=3, 2*x-y=0', '?^2 > 4', 'x^2≤1, x≥0', 'sin(?)=0.5', '3π',
    'log(100)', 'log(8,2)'
  ];
  var ex = document.getElementById('examples');
  SAMPLES.forEach(function (s) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = s;
    b.addEventListener('click', function () { exprEl.value = s; caretPos = caretEnd = s.length; autoGrowExpr(); run(); });
    ex.appendChild(b);
  });

  function showWarn(msg) {
    warnEl.textContent = msg || '';
    warnEl.style.display = msg ? 'block' : 'none';
  }

  function setText(el, txt) {
    var empty = (txt == null || txt === '');
    el.textContent = empty ? '—' : txt;
    el.classList.toggle('empty', empty);
  }

  // ===== 历史记录：localStorage 持久化（最多 200 条）=====
  // 每条 { ts, kind:'calc'|'var', expr, result, fill }
  //   calc: expr=算式原文, result=结果串, fill=回填串
  //   var : expr=“设置 x = …”, result=说明, fill=null
  var HIST_KEY = 'calculator.history.v1';
  var HIST_MAX = 200;
  // APK：优先用原生桥把历史写入应用私有数据目录（/data/data/<包名>/files/calculator_history.json）；
  // 原生桥不可用（如网页版 / 调试环境）时降级到 localStorage。
  function hasNativeHistory() {
    return !!(window.NativeBridge && typeof window.NativeBridge.historyLoad === 'function' &&
      typeof window.NativeBridge.historySave === 'function');
  }
  // 判重规范化：去掉所有空白字符（空格/制表/换行/全角空格），格式差异视为同一表达式
  function histKey(expr) {
    return String(expr == null ? '' : expr).replace(/\s+/g, '');
  }
  function histLoad() {
    var raw = '';
    try {
      if (hasNativeHistory()) {
        raw = window.NativeBridge.historyLoad() || '';
      } else {
        raw = localStorage.getItem(HIST_KEY) || '';
      }
      var arr = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(arr)) return [];
      // 归一化：给旧数据补稳定 uid（ts + index），顺序不变则 uid 稳定
      arr.forEach(function (r, i) { if (r.uid == null) r.uid = String(r.ts) + '_' + i; });
      // 相同表达式（忽略空格/格式）只保留最近一条：数组按时间倒序，第一次出现即最新
      var seen = Object.create(null);
      arr = arr.filter(function (r) {
        var k = histKey(r.expr);
        if (k === '') return true;
        if (seen[k]) return false;
        seen[k] = 1;
        return true;
      });
      return arr;
    } catch (e) { return []; }
  }
  function histSave(arr) {
    try {
      var sliced = arr.length > HIST_MAX ? arr.slice(0, HIST_MAX) : arr;
      var json = JSON.stringify(sliced);
      if (hasNativeHistory()) {
        window.NativeBridge.historySave(json);
      } else {
        localStorage.setItem(HIST_KEY, json);
      }
    } catch (e) { /* 存储不可用时静默降级为仅本次会话 */ }
  }
  function histAdd(rec) {
    var arr = histLoad();
    rec.ts = Date.now();
    rec.uid = String(rec.ts) + '_' + Math.random().toString(36).slice(2, 8);
    // 相同表达式（忽略空格/格式）只保留最近一条：先移除旧的相同表达式记录
    var nk = histKey(rec.expr);
    if (nk !== '') {
      arr = arr.filter(function (r) { return histKey(r.expr) !== nk; });
    }
    arr.unshift(rec);
    histSave(arr);
    renderHist();
  }
  // 多选删除状态
  var histSelectMode = false;
  var histSelected = {};   // uid -> true
  function histTime(ts) {
    try {
      var d = new Date(ts);
      function p(n) { return n < 10 ? '0' + n : '' + n; }
      return p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
    } catch (e) { return ''; }
  }
  function renderHist() {
    var list = document.getElementById('histList');
    var cnt = document.getElementById('histCount');
    var tap = document.querySelector('.hist-tap');
    if (!list) return;
    var arr = histLoad();
    var selCount = 0;
    for (var k in histSelected) if (histSelected[k]) selCount++;
    if (cnt) cnt.textContent = histSelectMode ? ('已选 ' + selCount + ' / ' + arr.length + ' 条') : (arr.length + ' 条');
    if (tap) tap.textContent = histSelectMode ? '点条目切换勾选 · 再点「确定」删除选中项' : '点任意一条可回填 · 最多保留 200 条 · 存储在本机';
    list.innerHTML = '';
    if (!arr.length) {
      var empty = document.createElement('div');
      empty.className = 'hist-empty';
      empty.textContent = '∅　暂无历史记录';
      list.appendChild(empty);
      return;
    }
    arr.forEach(function (rec) {
      var item = document.createElement('div');
      item.className = 'hist-item' + (histSelectMode ? ' selecting' : '') + (histSelected[rec.uid] ? ' selected' : '');
      var top = document.createElement('div');
      top.className = 'hist-top';
      var left = document.createElement('span');
      left.className = 'hist-topleft';
      if (histSelectMode) {
        var box = document.createElement('span');
        box.className = 'hist-check' + (histSelected[rec.uid] ? ' on' : '');
        box.textContent = histSelected[rec.uid] ? '✓' : '';
        left.appendChild(box);
      }
      var kind = document.createElement('span');
      kind.className = 'hist-kind ' + (rec.kind === 'var' ? 'var' : 'calc');
      kind.textContent = rec.kind === 'var' ? '变量' : '计算';
      left.appendChild(kind);
      var time = document.createElement('span');
      time.className = 'hist-time';
      time.textContent = histTime(rec.ts);
      top.appendChild(left); top.appendChild(time);
      var ex = document.createElement('div');
      ex.className = 'hist-expr';
      ex.textContent = rec.expr || '';
      item.appendChild(top); item.appendChild(ex);
      if (rec.result) {
        var rs = document.createElement('div');
        rs.className = 'hist-res';
        rs.textContent = '= ' + rec.result;
        item.appendChild(rs);
      }
      item.addEventListener('click', function () {
        if (histSelectMode) {
          if (histSelected[rec.uid]) delete histSelected[rec.uid];
          else histSelected[rec.uid] = true;
          renderHist();
        } else {
          histFill(rec);
        }
      });
      list.appendChild(item);
    });
  }
  function resetHistSelect() {
    if (!histSelectMode && !Object.keys(histSelected).length) return;
    histSelectMode = false;
    histSelected = {};
    var b = document.getElementById('histDelete');
    if (b) { b.textContent = '删除'; b.classList.remove('confirming'); }
  }
  function histFill(rec) {
    logAdd('INFO', 'op', '历史回填', (rec && rec.expr) ? String(rec.expr) : '');
    if (rec.kind === 'calc' && rec.fill != null) {
      hideIme();
      exprEl.value = rec.fill;
      caretPos = caretEnd = String(rec.fill).length;
      autoGrowExpr();
      showPage('calc');
      flashTab('已回填');
    } else {
      showPage('var');
    }
  }
  function flashTab(msg) {
    // 轻量提示：借用 warn 区短暂显示，不打断计算流程
    try { showWarn(msg); setTimeout(function () { showWarn(''); }, 900); } catch (e) {}
  }
  // 通用信息弹窗：复用 .modal/.sheet 样式，动态创建，避免依赖页面预置元素（两端通用）
  function showInfoDialog(title, message, detail) {
    try {
      var old = document.getElementById('__infoDialog');
      if (old && old.parentNode) old.parentNode.removeChild(old);
      var wrap = document.createElement('div');
      wrap.className = 'modal';
      wrap.id = '__infoDialog';
      var sheet = document.createElement('div');
      sheet.className = 'sheet';
      sheet.style.maxWidth = '380px';
      var hd = document.createElement('div');
      hd.className = 'sheet-hd';
      var h2 = document.createElement('h2');
      h2.style.fontSize = '16px';
      h2.textContent = title || '提示';
      var close = document.createElement('button');
      close.className = 'close';
      close.type = 'button';
      close.setAttribute('aria-label', '关闭');
      close.textContent = '×';
      hd.appendChild(h2);
      hd.appendChild(close);
      var bd = document.createElement('div');
      bd.className = 'sheet-bd';
      bd.style.padding = '20px 22px 24px';
      var p = document.createElement('div');
      p.style.fontSize = '14px';
      p.textContent = message || '';
      bd.appendChild(p);
      if (detail) {
        var d = document.createElement('div');
        d.style.cssText = 'margin-top:10px;font-size:12px;color:var(--muted)';
        d.textContent = detail;
        bd.appendChild(d);
      }
      var ok = document.createElement('button');
      ok.type = 'button';
      ok.textContent = '确定';
      ok.style.cssText = 'display:block;margin:20px auto 0;padding:8px 28px;border:none;border-radius:9px;background:var(--accent);color:#fff;font-size:14px';
      bd.appendChild(ok);
      sheet.appendChild(hd);
      sheet.appendChild(bd);
      wrap.appendChild(sheet);
      document.body.appendChild(wrap);
      function dismiss() {
        wrap.classList.remove('show');
        if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
      }
      close.addEventListener('click', dismiss);
      ok.addEventListener('click', dismiss);
      wrap.addEventListener('click', function (e) { if (e.target === wrap) dismiss(); });
      wrap.classList.add('show');
    } catch (e) { flashTab(title + '：' + message); }
  }

  // ===== 运行日志：操作审计 + 运行/错误（最多 500 条）=====
  // 每条 { uid, ts, level:'INFO'|'WARN'|'ERROR', cat:'op'|'runtime', action, msg }
  // APK：优先用原生桥写入应用私有数据目录，降级到 localStorage。
  var LOG_KEY = 'calculator.log.v1';
  var LOG_MAX = 500;
  var logFilter = 'all';
  var SESSION_START_TS = Date.now();   // 本次打开软件的时间，日志默认从此刻算起
  var logScope = 'session';            // session=仅本次打开 | all=全部历史
  function hasNativeLog() {
    return !!(window.NativeBridge && typeof window.NativeBridge.logLoad === 'function' &&
      typeof window.NativeBridge.logSave === 'function');
  }
  function logLoad() {
    var raw = '';
    try {
      if (hasNativeLog()) raw = window.NativeBridge.logLoad() || '';
      else raw = localStorage.getItem(LOG_KEY) || '';
    } catch (e) { raw = ''; }
    try {
      var arr = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(arr)) return [];
      arr.forEach(function (r, i) { if (r.uid == null) r.uid = String(r.ts) + '_' + i; });
      return arr;
    } catch (e) { return []; }
  }
  function logSave(arr) {
    try {
      var sliced = arr.length > LOG_MAX ? arr.slice(0, LOG_MAX) : arr;
      var json = JSON.stringify(sliced);
      if (hasNativeLog()) window.NativeBridge.logSave(json);
      else localStorage.setItem(LOG_KEY, json);
    } catch (e) {}
  }
  function logAdd(level, cat, action, msg) {
    try {
      var arr = logLoad();
      arr.unshift({
        uid: String(Date.now()) + '_' + Math.random().toString(36).slice(2, 8),
        ts: Date.now(), level: level || 'INFO', cat: cat || 'runtime',
        action: action || '', msg: msg == null ? '' : String(msg)
      });
      logSave(arr);
    } catch (e) {}
  }

  // ===== 26.2.22 全操作审计：功能级交互统一写入日志 =====
  // 仅记录有业务含义的交互（按钮/页签/筛选/帮助/复制/回代/示例等）；
  // 不逐次记录小键盘单键与逐字输入。已有专用日志的动作按 id 去重，避免重复。
  (function installOpAudit() {
    if (window.__opAuditInstalled) return;
    window.__opAuditInstalled = true;
    var ID_LABEL = {
      backResult: '回代', copyResult: '复制结果', copyProcess: '复制过程',
      tabHome: '切换首页', tabCalc: '切换计算页', tabVar: '切换变量页',
      tabHist: '切换历史页', tabLog: '切换日志页',
      helpBtn: '打开帮助', helpClose: '关闭帮助',
      oobOpenBtn: '打开官方校验页',
      calcPadSwitch: '切换表达式计算键盘', calcPadIme: '切换输入法',
      calcPadClose: '关闭表达式计算键盘', calcPadLetter: '切换字母键盘',
      varPadSwitch: '切换变量键盘', varPadIme: '切换输入法',
      varPadClose: '关闭变量键盘'
    };
    // 这些动作已有专门 logAdd，统一审计不再重复记录
    var DEDUP = { go:1, varSet:1, varDel:1, varClear:1, histDelete:1, histClear:1,
                  logExport:1, homeUpdateApp:1, homeUpdateRes:1 };
    function auditLabel(el) {
      var id = el.id || '';
      if (id && ID_LABEL[id]) return ID_LABEL[id];
      if (el.classList && el.classList.contains('x')) return '删除变量（标签）';
      if (el.parentNode && el.parentNode.id === 'examples') return '填入示例';
      if (el.hasAttribute && el.hasAttribute('data-lv')) return '日志筛选';
      if (el.hasAttribute && el.hasAttribute('data-scope')) return '日志范围';
      var s = (el.getAttribute('aria-label') || el.textContent || '').replace(/\s+/g, ' ').trim();
      if (s.length > 24) s = s.slice(0, 24);
      return s ? ('操作：' + s) : '';
    }
    document.addEventListener('click', function (e) {
      try {
        var t = e.target;
        if (!t || t.nodeType !== 1) return;
        var el = t.closest ? t.closest('button,[role="button"],[data-lv],[data-scope]') : null;
        if (!el) return;
        // 小键盘单键属于逐次输入，不算功能级操作
        if (el.classList && (el.classList.contains('kbtn') || el.classList.contains('key'))) return;
        if (DEDUP[el.id || '']) return;
        var act = auditLabel(el);
        if (!act) return;
        var detail = '';
        if (el.classList && el.classList.contains('log-filter')) detail = el.getAttribute('data-lv') || '';
        else if (el.classList && el.classList.contains('log-scopebtn')) detail = el.getAttribute('data-scope') || '';
        else if (el.parentNode && el.parentNode.id === 'examples') detail = (el.textContent || '').trim();
        logAdd('INFO', 'op', act, detail);
      } catch (err) {}
    }, true);
  })();

  function logTime(ts) {
    var d = new Date(ts);
    function p(n) { return n < 10 ? '0' + n : '' + n; }
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' '
      + p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
  }
  // 导出日志行格式： [YYYY-MM-DD HH:MM:SS.mmm (+0800)] [LEVEL] [TAG] 正文
  function logLine(r) {
    var d = new Date(Number(r.ts) || 0);
    function p(n) { return n < 10 ? '0' + n : '' + n; }
    function p3(n) { return n < 10 ? '00' + n : (n < 100 ? '0' + n : '' + n); }
    var ts = d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' '
      + p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds()) + '.' + p3(d.getMilliseconds()) + ' (+0800)';
    return '[' + ts + '] [' + (r.level || 'INFO') + '] [' + (r.cat || 'runtime') + '] '
      + (r.action ? r.action + '：' : '') + (r.msg || '');
  }
  function renderLog() {
    var list = document.getElementById('logList');
    var cnt = document.getElementById('logCount');
    if (!list) return;
    var all = logLoad();
    var arr = (logScope === 'session')
      ? all.filter(function (r) { return Number(r.ts) >= SESSION_START_TS; })
      : all;
    arr = (logFilter === 'all') ? arr : arr.filter(function (r) {
      if (logFilter === 'error') return r.level === 'ERROR';
      return r.cat === logFilter;
    });
    // 时间正序：最早日志排在最前（存储为倒序，仅展示时排序）
    arr = arr.slice().sort(function (a, b) { return (Number(a.ts) - Number(b.ts)) || String(a.uid || '').localeCompare(String(b.uid || '')); });
    if (cnt) cnt.textContent = (logScope === 'session' ? '本次 ' : '全部 ') + arr.length + ' 条';
    list.innerHTML = '';
    if (!arr.length) {
      var em = document.createElement('div');
      em.className = 'log-tip';
      em.style.padding = '36px 10px';
      em.textContent = '暂无日志';
      list.appendChild(em);
      return;
    }
    arr.forEach(function (r) {
      var level = String(r.level || 'INFO');
      var line = document.createElement('div');
      line.className = 'log-line lv-' + level.toLowerCase();
      var ts = document.createElement('span');
      ts.className = 'lg-time';
      ts.textContent = '[' + logTime(r.ts) + '] ';
      var lv = document.createElement('span');
      lv.className = 'lg-lv ' + level;
      lv.textContent = '[' + level + '/' + (r.cat || 'runtime') + '] ';
      var msg = document.createElement('span');
      msg.className = 'lg-msg';
      msg.textContent = (r.action ? r.action + '：' : '') + (r.msg || '');
      line.appendChild(ts); line.appendChild(lv); line.appendChild(msg);
      list.appendChild(line);
    });
  }
  function logExport() {
    var arr = logLoad();
    if (!arr.length) { flashTab('暂无日志'); return; }
    // 时间正序：导出文件按时间从早到晚排列
    arr = arr.slice().sort(function (a, b) { return (Number(a.ts) - Number(b.ts)) || String(a.uid || '').localeCompare(String(b.uid || '')); });
      var lines = arr.map(logLine);
    var text = '表达式计算运行日志\r\n导出时间：' + logTime(Date.now()) + '\r\n共 ' + arr.length + ' 条\r\n'
      + '========================================\r\n' + lines.join('\r\n') + '\r\n';
    var d = new Date();
    function p(n) { return n < 10 ? '0' + n : '' + n; }
    var fname = 'calculator-log-' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate())
      + '-' + p(d.getHours()) + p(d.getMinutes()) + p(d.getSeconds()) + '.log';
    // APK：打开系统文件选择器让用户自选位置（默认 Download），结果由 __exportResult 回调
    if (window.NativeBridge && typeof window.NativeBridge.exportLog === 'function') {
      try {
        var r = window.NativeBridge.exportLog(fname, text);
        if (r === 'PICKER') return;   // 已发起选择，等待用户保存后回调
      } catch (e) {}
    }
    // 降级：Blob 下载
    try {
      var blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url; a.download = fname;
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
      flashTab('已导出 ' + arr.length + ' 条日志');
      logAdd('INFO', 'op', '导出日志', fname);
      renderLog();
    } catch (e) { flashTab('导出失败'); }
  }

  function readVars() {
    if (!calc) return [];
    var s = calc.getUnknown({ NAME: '*' });
    if (s == null || s === '∅' || s === '') return [];
    return String(s).split(',').map(function (pair) {
      var i = pair.indexOf('=');
      if (i < 0) return null;
      return { name: pair.slice(0, i).trim(), value: pair.slice(i + 1).trim() };
    }).filter(function (o) { return o && o.name; });
  }

  function refreshVars() {
    var vars = readVars();
    varCountEl.textContent = vars.length + ' 个';
    varListEl.innerHTML = '';
    if (!vars.length) {
      var e = document.createElement('span');
      e.className = 'empty';
      e.textContent = '∅　尚未设置任何未知数';
      varListEl.appendChild(e);
      return;
    }
    vars.forEach(function (o) {
      var chip = document.createElement('span');
      chip.className = 'chip';
      var name = document.createElement('span'); name.textContent = o.name;
      var eq = document.createElement('span'); eq.className = 'eq'; eq.textContent = '=';
      var val = document.createElement('span'); val.className = 'val'; val.textContent = o.value;
      var x = document.createElement('button');
      x.type = 'button'; x.className = 'x'; x.textContent = '×';
      x.title = '删除变量 ' + o.name;
      x.addEventListener('click', function () {
        calc.deleteUnknown({ NAME: o.name });
        showWarn('');
        histAdd({ kind: 'var', expr: '删除变量 ' + o.name, result: '', fill: null });
        refreshVars();
      });
      chip.appendChild(name); chip.appendChild(eq); chip.appendChild(val); chip.appendChild(x);
      varListEl.appendChild(chip);
    });
  }

  function setVar() {
    if (!calc) { showWarn('计算内核未加载。'); return; }
    var name = varNameEl.value.trim();
    var raw = varValEl.value.trim();
    if (!name) { showWarn('请先填写变量名。'); logAdd('WARN', 'runtime', '设置变量', '未填写变量名'); varNameEl.focus(); return; }
    if (raw === '') { showWarn('请填写数值或算式。'); logAdd('WARN', 'runtime', '设置变量', '变量 ' + name + ' 未填写数值'); varValEl.focus(); return; }
    // VALUE 直接传算式串，由引擎求值（支持整式 / 分式、可引用已设变量）。
    // 引擎返回状态码，据此区分「名字不合法」与「值算不出来」——旧写法用
    // getUnknown 是否为空来判断，会把后者也报成「变量名无效」，误导用户。
    var st = calc.setUnknown({ NAME: name, VALUE: raw });
    if (st === 'badname') {
      showWarn('变量名无效：仅支持单个字母（a-d、f-z、A-Z）或 ?，小写 e 是常量。');
      logAdd('ERROR', 'runtime', '设置变量', '变量名「' + name + '」无效');
      varNameEl.focus(); return;
    }
    if (st !== 'ok') {
      showWarn('算式算不出确定数值：请检查是否用了未设置的变量、除以 0 或非法字符。');
      logAdd('ERROR', 'runtime', '设置变量', '变量 ' + name + ' 的算式「' + raw + '」算不出确定数值');
      varValEl.focus(); return;
    }
    showWarn('');
    histAdd({ kind: 'var', expr: '设置 ' + name + ' = ' + raw, result: '', fill: null });
    logAdd('INFO', 'op', '设置变量', name + ' = ' + raw);
    varValEl.value = ''; refreshVars(); varNameEl.focus();
  }

  function delVar() {
    if (!calc) return;
    var name = varNameEl.value.trim();
    if (!name) { showWarn('请填写要删除的变量名，或用「清空全部」。'); logAdd('WARN', 'runtime', '删除变量', '未填写变量名'); varNameEl.focus(); return; }
    calc.deleteUnknown({ NAME: name });
    showWarn('');
    histAdd({ kind: 'var', expr: '删除变量 ' + name, result: '', fill: null });
    logAdd('INFO', 'op', '删除变量', name);
    refreshVars();
  }

  function clearVars() {
    if (!calc) return;
    calc.deleteUnknown({ NAME: '*' });
    showWarn('');
    histAdd({ kind: 'var', expr: '清空全部变量', result: '', fill: null });
    logAdd('INFO', 'op', '清空变量', '清空全部变量');
    refreshVars();
  }

  function run() {
    if (!calc) { showWarn('计算内核未加载。'); return; }
    var raw = exprEl.value;
    if (!raw || !raw.trim()) {
      showWarn(''); setText(resultEl, ''); setText(processEl, ''); return;
    }
    try {
      var p = calc.storeResult({ EXPRESSION: raw });
      Promise.resolve(p).then(function () {
        var r = calc.getResult();
        var proc = calc.getProcess();
        var kind = calc.lastKind;
        showWarn('');
        setText(resultEl, r);
        resultEl.style.color = (r === 'NaN') ? 'var(--err)' : 'var(--ok)';
        setText(processEl, proc);
        refreshVars();
        histAdd({ kind: 'calc', expr: raw, result: r, fill: raw });
        var isErr = (kind === 'error' || r === 'NaN' || (/无定义|无效|真数须|底数须|无法得到/.test(proc || '')));
        if (isErr) {
          var reason = '';
          var plines = String(proc || '').split('\n');
          for (var pi = 0; pi < plines.length; pi++) {
            if (/因为|∵|须|无定义|无效|无法|错误/.test(plines[pi])) { reason = plines[pi].trim(); break; }
          }
          logAdd('ERROR', 'runtime', '计算', '表达式「' + raw + '」计算异常' + (reason ? '：' + reason : (r === 'NaN' ? '（结果 NaN）' : '')));
        } else {
          logAdd('INFO', 'op', '计算', raw + ' = ' + r);
        }
      });
    } catch (e) {
      var em = (e && e.message ? e.message : String(e));
      showWarn('计算出错：' + em);
      logAdd('ERROR', 'runtime', '计算异常', '表达式「' + raw + '」抛出错误：' + em);
    }
  }

  function flash(btn, msg, label) {
    btn.textContent = msg;
    setTimeout(function () { btn.textContent = label; }, 1200);
  }

  // Android WebView 以 file:///android_asset 加载，属非安全上下文：
  // navigator.clipboard.writeText 可能不存在、抛错或 reject，且无权限。
  // 因此优先用 textarea + execCommand('copy')（必须在点击手势的同步调用栈内执行），
  // 成功即止；失败再回退 Clipboard API（带 catch）；都失败给出明确提示。
  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-9999px';
    ta.style.left = '0';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    var ok = false;
    try {
      ta.focus();
      ta.select();
      if (ta.setSelectionRange) {
        ta.setSelectionRange(0, ta.value.length);
      }
      ok = document.execCommand('copy');
    } catch (e) {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  function copyText(text, btn, label) {
    if (!text || text === '—') return;
    // 1) 传统方式：同步执行，命中绝大多数 WebView
    if (legacyCopy(text)) {
      flash(btn, '已复制', label);
      return;
    }
    // 2) 回退 Clipboard API（可能因权限/安全上下文失败，必须 catch）
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        navigator.clipboard.writeText(text).then(function () {
          flash(btn, '已复制', label);
        }).catch(function () {
          flash(btn, '复制失败，请长按选择', label);
        });
        return;
      } catch (e) { /* 继续走失败提示 */ }
    }
    // 3) 都没有成功
    flash(btn, '复制失败，请长按选择', label);
  }

  document.getElementById('go').addEventListener('click', run);
  document.getElementById('varSet').addEventListener('click', setVar);
  document.getElementById('varDel').addEventListener('click', delVar);
  document.getElementById('varClear').addEventListener('click', clearVars);
  // 回代用：把结果串里的「纯数值分数」转回小数（结果展示为分数，回代填入小数）。
  // 只转 p/q 且分子前不是 √（避免 √3/2 误转），避免动 π/2、下标等；无理数小数原样保留。
  function fractionToDecimal(s) {
    return String(s == null ? '' : s).replace(/(-?\d+)\s*\/\s*(\d+)/g, function (m, p, q, off, full) {
      if (off > 0 && full.charAt(off - 1) === '√') return m;
      var v = Number(p) / Number(q);
      return isFinite(v) ? String(v) : m;
    });
  }
  // 回代：把当前结果文本填入输入框，逻辑光标定位到末尾（可继续用小键盘接着算）
  var backBtn = document.getElementById('backResult');
  if (backBtn) backBtn.addEventListener('click', function () {
    var r = resultEl.textContent;
    if (!r || r === '—') { flash(this, '无结果', '回代'); return; }
    r = fractionToDecimal(r);
    hideIme();
    exprEl.value = r;
    caretPos = caretEnd = r.length;
    autoGrowExpr();
    flash(this, '已回代', '回代');
  });
  document.getElementById('copyResult').addEventListener('click', function () {
    copyText(resultEl.textContent, this, '复制');
  });
  document.getElementById('copyProcess').addEventListener('click', function () {
    copyText(processEl.textContent, this, '复制');
  });
  exprEl.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); run(); }
    // Shift+Enter 保留默认换行，多行输入；换行符会被内核当作空白容忍
  });
  varNameEl.addEventListener('keydown', function (e) { if (e.key === 'Enter') setVar(); });
  varValEl.addEventListener('keydown', function (e) { if (e.key === 'Enter') setVar(); });

  // ===== 内置小键盘 =====
  // 每项：label 显示文字，ins 插入文本，caret 光标相对插入末尾的偏移（负数=回退），cls 样式类，act 特殊动作
  // 布局：固定 5 列，按用户指定顺序 8 行 × 5 列 = 38 键；末行 ( ) 各跨 2 格、, 占 1 格填满。
  // ===== 计算页键位（与变量页同一形式：20 个半格列，每键占 2 格 = 1 键宽）=====
  //   1 2 3 4 5 6 7 8 9 0
  //   + − × ÷ ^ ( ) , . =
  //   x y z k π e ∞ √( || ?
  //   sin cos tan log   （← → ⌫ 在上方辅助行最右，清空已移除）
  var CALC_ROWS = [
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
    ['+', '−', '×', '÷', '^', '(', ')', ',', '.', '='],
    ['x', 'y', 'z', 'k', 'π', 'e', '∞', '√(', '||', '?'],
    ['sin', 'cos', 'tan', 'log', '⌈⌉', '⌊⌋'],
    ['E(', 'SCR(', '<', '>', '≤', '≥', '≠'],
    ['∧', '∨', '∪', '∩', ';', '%', '°']
  ];
  // 单个键 → 配置（标签 / 插入串 / 光标偏移 / 样式 / 动作）
  function calcKeyCfg(it) {
    if (it === '←') return { label: '←', act: 'left', cls: 'ctrl' };
    if (it === '→') return { label: '→', act: 'right', cls: 'ctrl' };
    if (it === '⌫') return { label: '⌫', act: 'back', cls: 'ctrl' };
    if (it === '清空') return { label: '清空', act: 'clear', cls: 'ctrl' };
    if (it === '√(') return { label: '√(', ins: '√()', caret: -1, cls: 'fn' };
    if (it === '||') return { label: '||', ins: '||', caret: -1, cls: 'fn' };
    // 期望 E(...) 与 SCRATCH 变量引用 SCR(...)：补右括号并把光标放进括号内。
    if (it === 'E(' || it === 'SCR(')
      return { label: it, ins: it + ')', caret: -1, cls: 'fn' };
    if (it === 'sin' || it === 'cos' || it === 'tan' || it === 'log')
      return { label: it, ins: it + '()', caret: -1, cls: 'fn' };
    // 向上/向下取整：插入成对数学记号并把光标放到中间（与 √( ) 一致）
    if (it === '⌈⌉') return { label: '⌈⌉', ins: '⌈⌉', caret: -1, cls: 'fn' };
    if (it === '⌊⌋') return { label: '⌊⌋', ins: '⌊⌋', caret: -1, cls: 'fn' };
    if (it === 'π' || it === 'e' || it === '∞') return { label: it, ins: it, cls: 'const' };
    if ('+−×÷^(),.=<>≤≥≠∧∨∪∩%°;'.indexOf(it) !== -1) return { label: it, ins: it, cls: 'op' };
    return { label: it, ins: it };
  }
  // ===== 输入法控制 =====
  // Android WebView 中输入框一旦 get focus 就会弹系统软键盘。
  // 因此输入框默认 readonly，只有用户「主动点击输入框」时才临时解除 readonly 并聚焦，
  // 让软键盘弹出；点击内置小键盘按钮时保持 readonly 且主动失焦，软键盘不会弹出。
  // 表达式框随内容自动长高：先收缩到 auto 再按 scrollHeight 撑开；
  // 超过上限（约 42vh）则固定高度并允许框内滚动。
  function autoGrowExpr() {
    if (!exprEl) return;
    try {
      exprEl.style.height = 'auto';
      var h = exprEl.scrollHeight;
      var max = Math.round(window.innerHeight * 0.42);
      if (h > max) { exprEl.style.height = max + 'px'; exprEl.style.overflowY = 'auto'; }
      else { exprEl.style.height = h + 'px'; exprEl.style.overflowY = 'hidden'; }
    } catch (e) {}
  }
  // 把逻辑光标同步到 DOM，并顺带刷新逻辑光标（防止用户用系统键盘直接编辑后不同步）
  function syncCaret() {
    if (caretLock) return;
    try {
      var s = exprEl.selectionStart, e = exprEl.selectionEnd;
      if (s != null) { caretPos = s; caretEnd = e; }
    } catch (err) {}
  }
  // 让原生光标保持可见：触屏点小键盘按钮后输入框可能失焦，光标随之消失。
  // 内置小键盘模式下 inputmode=none，focus() 不会弹软键盘，只把焦点（和光标）还给输入框。
  function ensureCalcCaretVisible() {
    if (calcImeMode) return;
    if (document.activeElement === exprEl) return;
    try {
      exprEl.focus();
      exprEl.setSelectionRange(caretPos, caretEnd);
    } catch (e) {}
  }
  function applyCaret(pos) {
    if (pos < 0) pos = 0;
    if (pos > exprEl.value.length) pos = exprEl.value.length;
    caretPos = caretEnd = pos;
    caretLock = true;
    try { exprEl.setSelectionRange(pos, pos); } catch (e) {}
    caretLock = false;
    autoGrowExpr();            // 小键盘插入/删除后随内容自动长高
    ensureCalcCaretVisible();  // 触屏操作后让原生光标保持可见
  }
  // ===== 计算页两种输入方式（与变量页一致）=====
  // 默认内置小键盘：表达式框 inputmode=none（阻止软键盘、允许外设键盘），点它聚焦并定位光标，
  // 同时从底部滑出小键盘抽屉；抽屉标题栏的「输入法」切到系统键盘（移除 inputmode）并收起抽屉，
  // 表单处出现可点的回切提示；无虚拟键盘时失焦即结束输入，有则等输入法收起。
  // ===== 软键盘能力检测 =====
  // 移动设备（含 Android WebView、手机/平板浏览器）有虚拟软键盘；
  // 桌面电脑没有软键盘，「输入法」按钮无意义（点了也没软键盘可弹），故隐藏。
  function hasSoftKeyboard() {
    var ua = navigator.userAgent || '';
    return /Android|iPhone|iPad|iPod|Mobile|Windows Phone|Silk|Kindle|BlackBerry|Opera Mini/i.test(ua);
  }
  // ===== 系统输入法收起检测（VisualViewport 动态基准）=====
  // 不能用 innerHeight-vv.height 判断：adjustResize 下两者同步缩小，差值≈0 会漏判。
  // 改用「会话内观测到的最大 vv.height」作键盘未弹出基准，当前高度明显低于基准即键盘弹出。
  var vvKbShown = false;
  function vvResetKb() { vvKbShown = false; }
  var imeEnteredAt = 0;                 // 进入系统键盘模式的时刻，用于保护期
  var vvBaseH = 0;                      // 键盘未弹出时的视口高度基准（取会话内最大值）
  function vvNoteImeEnter() { imeEnteredAt = Date.now(); vvKbShown = false; focusLostAt = 0; dismissTriggered = false; }
  function vvH() { var vv = window.visualViewport; return vv ? vv.height : window.innerHeight; }
  function vvSample() { var h = vvH(); if (!vvBaseH || h > vvBaseH) vvBaseH = h; }  // 只增不减
  // 判定键盘是否弹出：多信号 OR，覆盖 adjustResize / adjustPan / 旧内核。
  function vvKeyboardUp() {
    var vv = window.visualViewport;
    vvSample();
    var h = vvH();
    if (vvBaseH - h > 120) return true;                    // 相对基准变矮
    if (vv && vv.offsetTop > 80) return true;              // 页面被顶起（adjustPan）
    if (window.innerHeight - h > 120) return true;         // 兼容旧内核
    return false;
  }
  // 统一的「键盘已收起 → 结束输入」检查：事件与轮询都调用它。
  var focusLostAt = 0;   // 输入框首次失去焦点的时刻（输入法收起键常不派发 blur，用轮询 activeElement 兜底）
  var dismissTriggered = false;  // 标记：本次切回是「输入法收起」触发，禁止重新聚焦（否则又把键盘弹起）
  function endImeByDismiss() {
    dismissTriggered = true;                 // setImeMode(false) 里据此跳过 wasIme 重新聚焦
    if (calcImeMode) calcSetImeMode(false);
    if (varImeMode) varSetImeMode(false);
    dismissTriggered = false;
  }
  function vvCheckDismiss() {
    if (!calcImeMode && !varImeMode) return;
    if (Date.now() - imeEnteredAt < 400) return;          // 保护期
    var up = vvKeyboardUp();
    if (up) { vvKbShown = true; focusLostAt = 0; return; } // 键盘仍弹出
    // —— 信号 1：视口从弹出恢复到收起 ——
    if (vvKbShown) {
      vvKbShown = false;
      endImeByDismiss();
      return;
    }
    // —— 信号 2：焦点离开输入框并持续一段时间（输入法收起键常只让输入框失焦，视口未必变化）——
    var ae = document.activeElement;
    var inField = calcImeMode ? (ae === exprEl)
                : (ae === varNameEl || ae === varValEl);
    if (!inField) {
      if (!focusLostAt) focusLostAt = Date.now();
      else if (Date.now() - focusLostAt >= 600) {
        focusLostAt = 0;
        endImeByDismiss();
      }
    } else {
      focusLostAt = 0;
    }
  }
  (function () {
    vvSample();                                          // 加载时先采一次基准（键盘未弹出）
    var vv = window.visualViewport;
    if (vv) {
      vv.addEventListener('resize', function () {
        vvSample();
        if (vvKeyboardUp()) vvKbShown = true;
        vvCheckDismiss();
      });
      vv.addEventListener('scroll', vvCheckDismiss);
    }
    window.addEventListener('resize', function () { vvSample(); vvCheckDismiss(); });
    setInterval(vvCheckDismiss, 300);                    // 兜底轮询
  })();
  // 原生层（APK MainActivity）软键盘状态回调：最可靠的收起信号。
  var nativeImeWasUp = false;
  window.__nativeImeState = function (up) {
    up = !!up;
    if (up) { nativeImeWasUp = true; return; }
    if (!nativeImeWasUp) return;                         // 从未报过弹出，忽略（防初始化误判）
    if (!calcImeMode && !varImeMode) { nativeImeWasUp = false; return; }
    if (Date.now() - imeEnteredAt < 300) return;         // 保护期
    nativeImeWasUp = false;
    endImeByDismiss();
  };
  var calcImeMode = false;
  var calcPadModal = document.getElementById('calcPadModal');
  var calcPadIme = document.getElementById('calcPadIme');
  // 输入法按钮恒可见：是否用系统键盘交给用户决定，不再按 UA 隐藏（UA 伪装桌面会误伤有软键盘的设备）
  var calcPadClose = document.getElementById('calcPadClose');
  var calcPadSwitch = document.getElementById('calcPadSwitch');
  function openCalcPad() {
    if (!calcPadModal || calcImeMode) return;
    if (calcPadModal.classList.contains('show')) return;   // 已打开不重复加锁
    calcPadModal.classList.add('show');
    calcPadModal.setAttribute('aria-hidden', 'false');
    lockBodyScroll();                       // 抽屉弹出锁主界面滚动，防止滑动小键盘带动主界面
    syncInputUI();                          // 输入开始 → 隐藏底部菜单
  }
  function closeCalcPad() {
    if (!calcPadModal) return;
    if (!calcPadModal.classList.contains('show')) return;   // 未打开时不重复解锁
    calcPadModal.classList.remove('show');
    calcPadModal.setAttribute('aria-hidden', 'true');
    unlockBodyScroll();
    syncInputUI();                          // 输入结束 → 恢复底部菜单
  }
  function calcSetImeMode(on) {
    var wasIme = calcImeMode;              // 切换前状态：区分「从系统键盘切回」与「初始化」
    calcImeMode = !!on;
    if (calcImeMode) {
      vvNoteImeEnter();
      exprEl.removeAttribute('inputmode');   // 系统键盘模式：允许弹软键盘
      exprEl.removeAttribute('readonly');
      // 小键盘抽屉保持打开：系统软键盘是原生浮层，会直接盖在抽屉上；
      // 收起软键盘后抽屉自然露出。与变量页 varSetImeMode 行为一致。
      try { exprEl.focus(); } catch (e) {}
      // 切系统键盘后把逻辑光标写回，避免聚焦过程把光标重置
      try { exprEl.setSelectionRange(caretPos, caretEnd); } catch (e) {}
      setTimeout(function () {
        try {
          if (document.activeElement === exprEl &&
              (exprEl.selectionStart !== caretPos || exprEl.selectionEnd !== caretEnd)) {
            exprEl.setSelectionRange(caretPos, caretEnd);
          }
        } catch (e) {}
      }, 120);
    } else {
      // 从系统键盘切回：先用真实光标校正逻辑光标，再收起键盘
      try {
        if (document.activeElement === exprEl) {
          var s = exprEl.selectionStart, e2 = exprEl.selectionEnd;
          if (s != null) { caretPos = s; caretEnd = e2; }
        }
      } catch (e) {}
      exprEl.setAttribute('inputmode', 'none');   // 内置小键盘模式：可编辑（支持外设键盘）+ inputmode=none 阻止软键盘
      exprEl.removeAttribute('readonly');
      try { exprEl.blur(); } catch (e) {}
      // 从系统键盘切回（非初始化）：软键盘收起后重新聚焦，让原生光标接着显示
      // 输入法收起键自动触发的切回不重新聚焦，否则键盘又被弹起。
      if (wasIme && !dismissTriggered) setTimeout(function () {
        try {
          exprEl.focus();
          exprEl.setSelectionRange(caretPos, caretEnd);
        } catch (e) {}
      }, 180);
    }
    if (calcPadIme) {
      calcPadIme.textContent = calcImeMode ? '小键盘' : '输入法';
      if (calcImeMode) calcPadIme.classList.add('on');
      else calcPadIme.classList.remove('on');
    }
    if (calcPadSwitch) calcPadSwitch.hidden = !calcImeMode;
    syncInputUI();                          // 系统输入法开/关同步底部菜单
  }
  function hideIme() { if (calcImeMode) calcSetImeMode(false); }
  // 点表达式框 → 弹出内置小键盘（不聚焦，不弹系统键盘）
  exprEl.addEventListener('click', function () { syncCaret(); openCalcPad(); });
  // 用户直接编辑输入框时，把 DOM 光标回写逻辑光标
  exprEl.addEventListener('input', function () { syncCaret(); autoGrowExpr(); });
  exprEl.addEventListener('keyup', syncCaret);
  autoGrowExpr();   // 初始高度（含 placeholder）
  window.addEventListener('resize', autoGrowExpr);   // 旋转屏幕后按新上限重算
  // 系统键盘模式下结束输入的判定：
  // 有软键盘的环境（APK）：失焦不结束，等输入法收起（VisualViewport 恢复）才结束；
  // 无软键盘的环境（桌面电脑）：vvKbShown 从未 true → 失焦即结束。
  exprEl.addEventListener('blur', function () {
    if (!calcImeMode) return;
    setTimeout(function () {
      if (!calcImeMode) return;
      if (Date.now() - imeEnteredAt < 500) return;   // 刚进入系统模式的保护期，跳过
      if (document.activeElement === exprEl) return; // 焦点已回来（点回输入框移动光标）
      // 失焦且焦点未回：输入法收起键常只 blur 不改视口，据此结束输入。
      calcSetImeMode(false);
    }, 320);
  });
  if (calcPadIme) calcPadIme.addEventListener('click', function () { calcSetImeMode(true); });
  if (calcPadClose) calcPadClose.addEventListener('click', closeCalcPad);
  if (calcPadSwitch) calcPadSwitch.addEventListener('click', function () {
    calcSetImeMode(false);
    openCalcPad();
  });

  function insertText(ins, caret) {
    var v = exprEl.value;
    if (caretPos > v.length) caretPos = caretEnd = v.length;
    var start = caretPos, end = caretEnd;
    exprEl.value = v.slice(0, start) + ins + v.slice(end);
    var pos = start + ins.length + (caret || 0);
    applyCaret(pos);
    // 不聚焦输入框，避免弹出系统软键盘
  }
  function keyAction(act) {
    var v = exprEl.value;
    if (caretPos > v.length) caretPos = caretEnd = v.length;
    var start = caretPos, end = caretEnd;
    if (act === 'back') {
      if (start === end && start > 0) { exprEl.value = v.slice(0, start - 1) + v.slice(end); start = start - 1; }
      else if (start !== end) { exprEl.value = v.slice(0, start) + v.slice(end); }
      applyCaret(start);
    } else if (act === 'clear') {
      exprEl.value = '';
      applyCaret(0);
    } else if (act === 'left' || act === 'right') {
      var p = act === 'left' ? Math.max(0, start - 1) : Math.min(v.length, start + 1);
      applyCaret(p);
    }
    // 不聚焦输入框，避免弹出系统软键盘
  }
  // ===== 计算页「字母」布局（点击「字母」按钮后切换，按键同变量页）=====
  var calcLetterMode = false;       // false=算式键盘，true=字母键盘
  var calcShift = false;            // 字母大写状态
  var calcLetterBtns = [];          // 所有字母键（用于大小写切换刷新键面）
  var calcShiftBtn = null;          // 大写键按钮
  function calcRefreshShift() {
    calcLetterBtns.forEach(function (b) {
      var c = b.getAttribute('data-ch');
      b.textContent = calcShift ? c.toUpperCase() : c;
    });
    if (calcShiftBtn) {
      calcShiftBtn.textContent = calcShift ? '\u2B06\uFE0E' : '\u21E7';
      if (calcShift) calcShiftBtn.classList.add('on');
      else calcShiftBtn.classList.remove('on');
    }
  }
  // 创建一个计算页按键（含长按连发 + 滚动防误触），挂到 parent。
  // 输入统一由 click 负责（浏览器滚动时不派发 click，天然防误触）；
  // 数字/左右移动/删除按住 0.5 秒后连发；手指滑动超过阈值判定为滚动并取消输入。
  // k 支持：label/text（键面）、act（动作）、ins/caret（插入）、fire（自定义回调，优先）、
  //         repeatable（显式指定连发）、cls（样式）、ch（字母标识，用于大小写切换）。
  function calcMakeKey(parent, k) {
    var b = document.createElement('button');
    b.type = 'button';
    b.tabIndex = -1;   // 不参与 Tab 键导航
    b.className = 'kbtn' + (k.cls ? ' ' + k.cls : '');
    b.textContent = k.label != null ? k.label : (k.text || '');
    if (k.act) b.setAttribute('data-act', k.act);
    if (k.ch) { b.setAttribute('data-ch', k.ch); calcLetterBtns.push(b); }
    // 阻止按钮点击夺走输入框焦点（mousedown preventDefault 不影响 click），保留焦点支持外设键盘
    b.addEventListener('mousedown', function (e) { e.preventDefault(); });
    var repeatable = k.repeatable != null ? k.repeatable :
      ((k.act === 'left' || k.act === 'right' || k.act === 'back') ||
       !!(k.ins && /^[0-9]$/.test(k.ins)));
    var holdTimer = null, repeatTimer = null;
    var startX = 0, startY = 0, scrolled = false, longFired = false;
    var MOVE_SLOP = 10;
    function doKey() {
      if (k.fire) k.fire();
      else if (k.act) keyAction(k.act);
      else insertText(k.ins, k.caret);
    }
    function stopRepeat() {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
      if (repeatTimer) { clearInterval(repeatTimer); repeatTimer = null; }
    }
    b.addEventListener('pointerdown', function (e) {
      hideIme();
      startX = e.clientX; startY = e.clientY;
      scrolled = false; longFired = false;
      if (repeatable) {
        holdTimer = setTimeout(function () {
          if (scrolled) return;
          longFired = true;
          doKey();
          repeatTimer = setInterval(function () { if (!scrolled) doKey(); }, 90);
        }, 500);
      }
    });
    b.addEventListener('pointermove', function (e) {
      if (longFired) return; // 已进入连发，手抖不再中断
      if (Math.abs(e.clientX - startX) > MOVE_SLOP ||
          Math.abs(e.clientY - startY) > MOVE_SLOP) {
        scrolled = true;
        stopRepeat();
      }
    });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) {
      b.addEventListener(ev, function () {
        if (ev === 'pointercancel') scrolled = true; // 触摸滚动被浏览器接管
        stopRepeat();
      });
    });
    // 真正的点击才输入一个；滚动 / 已长按连发过则跳过；键盘激活（detail 为 0）照常
    b.addEventListener('click', function (e) {
      if (e.detail === 0) { doKey(); return; }
      if (scrolled || longFired) return;
      doKey();
    });
    parent.appendChild(b);
    return b;
  }
  // 重建计算页小键盘：letter=false → 算式键盘（数字/运算符/函数），letter=true → 字母键盘（同变量页）
  function buildCalcLayout(letter) {
    var grid = document.getElementById('calcPadGrid');
    var aux = document.getElementById('calcPadAux');
    if (!grid) return;
    grid.innerHTML = '';
    if (aux) aux.innerHTML = '';
    calcLetterBtns = [];
    calcShiftBtn = null;
    if (letter) {
      // 字母布局：复用变量页 VAR_ROWS（数字行 / qwerty / asdfg / ⇧+zxcvbnm）
      VAR_ROWS.forEach(function (row, ri) {
        var col = row.col;
        row.items.forEach(function (it) {
          if (it === '@shift') {
            calcShiftBtn = calcMakeKey(grid, {
              text: '\u21E7', cls: 'shift', act: 'shift', repeatable: false,
              fire: function () { calcShift = !calcShift; calcRefreshShift(); }
            });
            calcShiftBtn.style.gridColumn = col + ' / span 3';
            calcShiftBtn.style.gridRow = String(ri + 1);
            col += 3;
            return;
          }
          var isLetter = /^[a-z]$/.test(it);
          var b = calcMakeKey(grid, {
            text: it, ch: isLetter ? it : null, repeatable: !isLetter,
            fire: function () { insertText(calcShift && isLetter ? it.toUpperCase() : it); }
          });
          b.style.gridColumn = col + ' / span 2';
          b.style.gridRow = String(ri + 1);
          col += 2;
        });
      });
      calcRefreshShift();
      // 辅助行：普通键 . ? 在左，控制键 ← → ⌫ 排在最右
      if (aux) {
        [
          { text: '.', fire: function () { insertText('.'); } },
          { text: '?', fire: function () { insertText('?'); } },
          { text: '\u2190', cls: 'ctrl', act: 'left', repeatable: true },
          { text: '\u2192', cls: 'ctrl', act: 'right', repeatable: true },
          { text: '\u232B', cls: 'ctrl', act: 'back', repeatable: true }
        ].forEach(function (c) { calcMakeKey(aux, c); });
      }
    } else {
      // 算式键盘：CALC_ROWS 四行
      CALC_ROWS.forEach(function (row, ri) {
        // 每行均分 20 个半格列：能整除则等宽，不能整除时前 remainder 个键各多占 1 格。
        var span = Math.floor(20 / row.length);
        var remainder = 20 - span * row.length;
        var col = 1;
        row.forEach(function (it, ci) {
          var k = calcKeyCfg(it);
          var cur = span + (ci < remainder ? 1 : 0);
          var b = calcMakeKey(grid, k);
          b.style.gridColumn = col + ' / span ' + cur;
          b.style.gridRow = String(ri + 1);
          col += cur;
        });
      });
      // 辅助行（键盘上方）：← → ⌫ 控制键排在最右（清空已移除）
      if (aux) {
        ['←', '→', '⌫'].forEach(function (it) {
          calcMakeKey(aux, calcKeyCfg(it));
        });
      }
    }
  }
  // 初始：算式键盘
  buildCalcLayout(false);
  // 「字母」按钮：切换算式键盘 ↔ 字母键盘
  var calcPadLetter = document.getElementById('calcPadLetter');
  if (calcPadLetter) calcPadLetter.addEventListener('click', function () {
    if (calcImeMode) calcSetImeMode(false);   // 先退回内置小键盘模式
    calcLetterMode = !calcLetterMode;
    calcShift = false;
    buildCalcLayout(calcLetterMode);
    calcPadLetter.textContent = calcLetterMode ? '\u7B97\u5F0F' : '\u5B57\u6BCD';
    if (calcLetterMode) calcPadLetter.classList.add('on');
    else calcPadLetter.classList.remove('on');
  });
  // 初始：内置小键盘模式（表达式框 inputmode=none，点它不弹系统键盘）
  calcSetImeMode(false);

  // ===== 变量设置页内置小键盘 =====
  // 只含：字母 a-z、数字 0-9、小数点/负号/?，以及 ← → 移动、删除（clear 动作已不再使用）。
  // 作用于「当前聚焦的输入框」（varName 或 varVal），用独立逻辑光标，不与计算页 exprEl 混用。
  var varActive = varValEl, varCaret = 0, varCaretEnd = 0, varCaretLock = false;
  function varCurrentEl() {
    // 优先取当前真实聚焦的输入框（每次按键动态读，避免 focus 事件在个别环境不派发）
    try {
      var ae = document.activeElement;
      if (ae === varNameEl || ae === varValEl) { if (ae !== varActive) { varActive = ae; varCaret = varCaretEnd = ae.value.length; } return ae; }
    } catch (e) {}
    return varActive || varNameEl;
  }
  function varSyncCaret() {
    if (varCaretLock) return;
    try {
      var el = varCurrentEl(), s = el.selectionStart, e = el.selectionEnd;
      if (s != null) { varCaret = s; varCaretEnd = e; }
    } catch (err) {}
  }
  // 让变量框原生光标保持可见（同计算页：触屏点按键后主动把焦点还给输入框）
  function ensureVarCaretVisible() {
    if (varImeMode) return;
    var el = varCurrentEl();
    if (!el || document.activeElement === el) return;
    try {
      el.focus();
      el.setSelectionRange(varCaret, varCaretEnd);
    } catch (e) {}
  }
  function varApplyCaret(pos) {
    var el = varCurrentEl();
    if (pos < 0) pos = 0;
    if (pos > el.value.length) pos = el.value.length;
    varCaret = varCaretEnd = pos;
    varCaretLock = true;
    try { el.setSelectionRange(pos, pos); } catch (e) {}
    varCaretLock = false;
    ensureVarCaretVisible();   // 触屏操作后让原生光标保持可见
  }
  // 点击哪个输入框，键盘就作用于哪个；聚焦时同步其真实光标
  // ===== 变量页两种输入方式 =====
  // 默认「内置小键盘」：输入框 readonly，点它只定位光标、不弹系统键盘，
  // 同时从底部滑出小键盘抽屉；抽屉标题栏的「输入法」切到系统键盘（移除 readonly
  // + 聚焦 → 弹 IME）并收起抽屉，表单处出现可点的回切提示。
  var varImeMode = false;
  var varPadModal = document.getElementById('varPadModal');
  var varPadTarget = document.getElementById('varPadTarget');
  var varPadIme = document.getElementById('varPadIme');
  // 输入法按钮恒可见：是否用系统键盘交给用户决定，不再按 UA 隐藏（UA 伪装桌面会误伤有软键盘的设备）
  var varPadClose = document.getElementById('varPadClose');
  var varPadSwitch = document.getElementById('varPadSwitch');
  function openVarPad() {
    if (!varPadModal || varImeMode) return;      // 系统键盘模式下不弹抽屉
    if (varPadModal.classList.contains('show')) return;   // 已打开不重复加锁
    varPadModal.classList.add('show');
    varPadModal.setAttribute('aria-hidden', 'false');
    lockBodyScroll();                           // 抽屉弹出锁主界面滚动，防止滑动小键盘带动主界面
    syncInputUI();                              // 输入开始 → 隐藏底部菜单
  }
  function closeVarPad() {
    if (!varPadModal) return;
    if (!varPadModal.classList.contains('show')) return;   // 未打开时不重复解锁
    varPadModal.classList.remove('show');
    varPadModal.setAttribute('aria-hidden', 'true');
    unlockBodyScroll();
    syncInputUI();                              // 输入结束 → 恢复底部菜单
  }
  function varBindFocus(el) {
    // focus 里不同步光标：Android WebView 刚 focus 时 selectionStart 常为 0，
    // 一同步就把逻辑光标拉回开头（表现为「点小键盘后光标跑到最前」）。
    // 真实位置交给随后的 click / input / keyup 来校。
    el.addEventListener('focus', function () { varActive = el; });
    el.addEventListener('click', function () {
      varActive = el; varSyncCaret();
      varPadTarget.textContent = (el === varNameEl ? '名称' : '数值');
      openVarPad();
    });
    el.addEventListener('touchstart', function () { varActive = el; }, { passive: true });
    el.addEventListener('input', varSyncCaret);
    el.addEventListener('keyup', varSyncCaret);
    // 系统输入法模式下结束输入的判定：
    // 有软键盘的环境：失焦不结束，等输入法收起（VisualViewport 恢复）才结束；
    // 无软键盘的环境（桌面电脑）：vvKbShown 从未 true → 失焦即结束。
    el.addEventListener('blur', function () {
      if (!varImeMode) return;
      setTimeout(function () {
        if (!varImeMode) return;                       // 期间已切回，不再重复
        if (Date.now() - imeEnteredAt < 500) return;   // 刚进入系统模式的保护期，跳过
        var ae = document.activeElement;
        if (ae === varNameEl || ae === varValEl) return;  // 焦点已回到某个输入框
        // 失焦且焦点未回：输入法收起键常只 blur 不改视口，据此结束输入。
        varSetImeMode(false);
      }, 320);
    });
  }
  // ===== 变量页两种输入方式 =====
  // 默认「内置小键盘」：输入框 inputmode=none（阻止软键盘、允许外设键盘），点它聚焦并定位光标；
  // 点键盘上的「输入法」切到系统键盘（移除 inputmode + 聚焦 → 弹 IME），
  // 键面随之变「小键盘」，再点切回。
  var varImeMode = false;
  function varSetImeMode(on) {
    var el = varCurrentEl();
    var wasIme = varImeMode;                // 区分「从系统键盘切回」与「初始化」
    varImeMode = !!on;
    [varNameEl, varValEl].forEach(function (x) {
      if (varImeMode) { x.removeAttribute('inputmode'); x.removeAttribute('readonly'); }
      else { x.setAttribute('inputmode', 'none'); x.removeAttribute('readonly'); }
    });
    if (varPadSwitch) { if (varImeMode) varPadSwitch.hidden = false; else varPadSwitch.hidden = true; }
    if (varImeMode) {
      vvNoteImeEnter();
      try { el.focus(); } catch (e) {}
      // focus 后把逻辑光标写回，避免打的字插到最前面。键盘弹出过程可能再次重置，故补一次延迟写。
      try { el.setSelectionRange(varCaret, varCaretEnd); } catch (e) {}
      setTimeout(function () {
        try {
          if (document.activeElement === el &&
              (el.selectionStart !== varCaret || el.selectionEnd !== varCaretEnd)) {
            el.setSelectionRange(varCaret, varCaretEnd);
          }
        } catch (e) {}
      }, 120);
    } else {
      // 从系统键盘切回：先用真实光标校正逻辑光标，再 blur
      try {
        if (document.activeElement === el) {
          var s = el.selectionStart, e2 = el.selectionEnd;
          if (s != null) { varCaret = s; varCaretEnd = e2; }
        }
      } catch (e) {}
      try { el.blur(); } catch (e) {}
      // 从系统键盘切回（非初始化）：软键盘收起后重新聚焦，让原生光标接着显示
      // 输入法收起键自动触发的切回不重新聚焦，否则键盘又被弹起。
      if (wasIme && !dismissTriggered) setTimeout(function () {
        try {
          el.focus();
          el.setSelectionRange(varCaret, varCaretEnd);
        } catch (e) {}
      }, 180);
    }
    syncInputUI();                              // 系统输入法开/关同步底部菜单
  }
  // 点小键盘时收起系统输入法：系统模式下先切回内置模式，再 blur。
  function varHideIme() {
    if (varImeMode) { varSetImeMode(false); return; }
    // 内置小键盘模式：输入框 inputmode=none 已阻止软键盘，无需 blur；
    // 保留焦点以支持外设键盘继续输入。
  }
  varBindFocus(varNameEl);
  varBindFocus(varValEl);
  function varInsert(ins, caret) {
    var el = varCurrentEl(), v = el.value;
    if (varCaret > v.length) varCaret = varCaretEnd = v.length;
    var start = varCaret, end = varCaretEnd;
    el.value = v.slice(0, start) + ins + v.slice(end);
    varApplyCaret(start + ins.length + (caret || 0));
  }
  function varKeyAction(act) {
    var el = varCurrentEl(), v = el.value;
    if (varCaret > v.length) varCaret = varCaretEnd = v.length;
    var start = varCaret, end = varCaretEnd;
    if (act === 'back') {
      if (start === end && start > 0) { el.value = v.slice(0, start - 1) + v.slice(end); start -= 1; }
      else if (start !== end) { el.value = v.slice(0, start) + v.slice(end); }
      varApplyCaret(start);
    } else if (act === 'clear') {
      el.value = ''; varApplyCaret(0);
    } else if (act === 'left' || act === 'right') {
      var p = act === 'left' ? Math.max(0, start - 1) : Math.min(v.length, start + 1);
      varApplyCaret(p);
    }
  }
  // ===== 键位布局（严格按指定格式）=====
  // 网格切成 20 个「半格」列：字母/数字键各占 2 格（= 1 个键宽），
  // 最左边每多 1 个空格就右移 1 格（半个键宽）。
  //   1 2 3 4 5 6 7 8 9 0
  //   q w e r t y u i o p
  //    a s d f g h j k l
  //   [大写] z x c v b n m
  // 「大写」键宽 1.5 个字母键（3 格）：空心 ⇧ 表示当前是小写，点一下切大写，
  // 键面变实心 ⬆（再点切回小写）；字母键面同步在 a / A 之间切换，输入同步。
  var varShift = false;
  var VAR_ROWS = [
    { items: '1234567890'.split(''), col: 1 },                // 数字行，贴左
    { items: 'qwertyuiop'.split(''), col: 1 },                // 第一排字母，贴左
    { items: 'asdfghjkl'.split(''), col: 2 },                 // 前空 1 格 → 右移半键
    { items: ['@shift'].concat('zxcvbnm'.split('')), col: 1 }  // 大写键 1.5 键 + z..m
  ];
  // 「名称」输入框专用：纯字母简洁版（无数字行），三行 qwerty / asdfg / ⇧+zxcvbnm
  var VAR_LETTER_ROWS = [
    { items: 'qwertyuiop'.split(''), col: 1 },
    { items: 'asdfghjkl'.split(''), col: 2 },
    { items: ['@shift'].concat('zxcvbnm'.split('')), col: 1 }
  ];
  // 「数值或算式」输入框专用：算式键盘去掉 x y z k ? 五键（计算页 CALC_ROWS 不受影响）
  var VAR_VALUE_ROWS = [
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
    ['+', '−', '×', '÷', '^', '(', ')', ',', '.', '='],
    ['π', 'e', '∞', '√(', '||'],
    ['sin', 'cos', 'tan', 'log', '⌈⌉', '⌊⌋', ';']
  ];
  var varGrid = document.getElementById('varKeypadGrid');
  var varAux = document.getElementById('varPadAux');
  var varLetterBtns = [];
  var varShiftBtn = null;
  function varRefreshShift() {
    varLetterBtns.forEach(function (b) {
      var c = b.getAttribute('data-ch');
      b.textContent = varShift ? c.toUpperCase() : c;
    });
    if (varShiftBtn) {
      varShiftBtn.textContent = varShift ? '⬆\uFE0E' : '⇧';
      if (varShift) varShiftBtn.classList.add('on');
      else varShiftBtn.classList.remove('on');
    }
  }
  if (varGrid) {
    // 建一个按键并挂上「点击插入 / 长按连发 / 滑动取消」的处理
    function varMakeKey(parent, cfg) {
      var b = document.createElement('button');
      b.type = 'button';
      b.tabIndex = -1;   // 不参与 Tab 键导航
      b.className = 'kbtn' + (cfg.cls ? ' ' + cfg.cls : '');
      b.textContent = cfg.text;
      if (cfg.col) {
        b.style.gridColumn = cfg.col + ' / span ' + cfg.span;
        b.style.gridRow = String(cfg.row);
      }
      if (cfg.ch) { b.setAttribute('data-ch', cfg.ch); varLetterBtns.push(b); }
      if (cfg.act) b.setAttribute('data-act', cfg.act);
      // 阻止按钮点击夺走输入框焦点（mousedown preventDefault 不影响 click），保留焦点支持外设键盘
      b.addEventListener('mousedown', function (e) { e.preventDefault(); });

      var holdTimer = null, repeatTimer = null;
      var sx = 0, sy = 0, scrolled = false, longFired = false;
      var SLOP = 10;
      function stopRepeat() {
        if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
        if (repeatTimer) { clearInterval(repeatTimer); repeatTimer = null; }
      }
      b.addEventListener('pointerdown', function (e) {
        // 只收起系统输入法，不聚焦输入框（聚焦会弹键盘 + 打乱逻辑光标）。
        // 也不用 preventDefault：它会吞掉后续 click，按键就不响应了。
        varHideIme();
        sx = e.clientX; sy = e.clientY; scrolled = false; longFired = false;
        if (cfg.repeatable) {
          holdTimer = setTimeout(function () {
            if (scrolled) return;
            longFired = true;
            cfg.fire();
            repeatTimer = setInterval(function () { if (!scrolled) cfg.fire(); }, 90);
          }, 500);
        }
      });
      b.addEventListener('pointermove', function (e) {
        if (longFired) return;
        if (Math.abs(e.clientX - sx) > SLOP || Math.abs(e.clientY - sy) > SLOP) {
          scrolled = true; stopRepeat();
        }
      });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) {
        b.addEventListener(ev, function () { if (ev === 'pointercancel') scrolled = true; stopRepeat(); });
      });
      b.addEventListener('click', function (e) {
        if (e.detail === 0) { cfg.fire(); return; }   // 键盘 Enter / Space
        if (scrolled || longFired) return;
        cfg.fire();
      });
      parent.appendChild(b);
      return b;
    }

    // 按输入目标构建键面：
    //   name  → 纯字母简洁版（VarLetter + 大写键 + 辅助行 . ? ← → ⌫）
    //   value → 与计算页相同的算式键盘（CALC_ROWS + 辅助行 ← → ⌫）
    var varKbMode = '';   // 当前已构建的布局，避免重复重建
    function buildVarKeypad(mode) {
      if (!varGrid || varKbMode === mode) return;
      varKbMode = mode;
      varGrid.innerHTML = '';
      if (varAux) varAux.innerHTML = '';
      varLetterBtns = [];
      varShiftBtn = null;
      varShift = false;
      if (mode === 'name') {
        // ===== 名称：纯字母简洁版（无数字行）=====
        VAR_LETTER_ROWS.forEach(function (row, ri) {
          var col = row.col;
          row.items.forEach(function (it) {
            if (it === '@shift') {
              varShiftBtn = varMakeKey(varGrid, {
                text: '⇧', cls: 'shift', col: col, span: 3, row: ri + 1, act: 'shift',
                fire: function () { varShift = !varShift; varRefreshShift(); }
              });
              col += 3;
              return;
            }
            var isLetter = /^[a-z]$/.test(it);
            varMakeKey(varGrid, {
              text: it, col: col, span: 2, row: ri + 1,
              ch: isLetter ? it : null,
              repeatable: !isLetter,
              fire: function () { varInsert(varShift && isLetter ? it.toUpperCase() : it); }
            });
            col += 2;
          });
        });
        varRefreshShift();
        if (varAux) {
          [
            { text: '.', fire: function () { varInsert('.'); } },
            { text: '?', fire: function () { varInsert('?'); } },
            { text: '←', cls: 'ctrl', act: 'left', fire: function () { varKeyAction('left'); }, repeatable: true },
            { text: '→', cls: 'ctrl', act: 'right', fire: function () { varKeyAction('right'); }, repeatable: true },
            { text: '\u232B', cls: 'ctrl', act: 'back', fire: function () { varKeyAction('back'); }, repeatable: true }
          ].forEach(function (c) { varMakeKey(varAux, c); });
        }
      } else {
        // ===== 数值/算式：算式键位（已去掉 x y z k ?）=====
        VAR_VALUE_ROWS.forEach(function (row, ri) {
          // 每行均分 20 个半格列（与计算页一致），避免新增键后撑破网格。
          var span = Math.floor(20 / row.length);
          var remainder = 20 - span * row.length;
          var col = 1;
          row.forEach(function (it, ci) {
            var k = calcKeyCfg(it);
            var cur = span + (ci < remainder ? 1 : 0);
            varMakeKey(varGrid, {
              text: k.label, cls: k.cls, col: col, span: cur, row: ri + 1,
              repeatable: (k.act === 'left' || k.act === 'right' || k.act === 'back') ||
                          !!(k.ins && /^[0-9]$/.test(k.ins)),
              fire: function () {
                if (k.act) varKeyAction(k.act);
                else varInsert(k.ins, k.caret);
              }
            });
            col += cur;
          });
        });
        if (varAux) {
          ['←', '→', '⌫'].forEach(function (it) {
            var k = calcKeyCfg(it);
            varMakeKey(varAux, {
              text: k.label, cls: k.cls, act: k.act, repeatable: true,
              fire: function () { varKeyAction(k.act); }
            });
          });
        }
      }
    }
    // 点击输入框时按目标切换键面（名称→字母简洁版，数值→算式键盘）
    [varNameEl, varValEl].forEach(function (el) {
      el.addEventListener('click', function () {
        buildVarKeypad(el === varNameEl ? 'name' : 'value');
      });
    });
    // 初始构建：数值框（算式键盘）
    buildVarKeypad('value');
    // 初始：内置小键盘模式（输入框 readonly，点它不弹系统键盘）
    varSetImeMode(false);
    // 抽屉的「输入法」：收起抽屉 → 切系统键盘；标题栏 × 关闭抽屉
    if (varPadIme) varPadIme.addEventListener('click', function () {
      closeVarPad();
      varSetImeMode(true);
    });
    if (varPadClose) varPadClose.addEventListener('click', closeVarPad);
    // 系统键盘模式下的回切入口
    if (varPadSwitch) varPadSwitch.addEventListener('click', function () {
      varSetImeMode(false);
      openVarPad();
    });
  }

  // 输入状态 → 底部菜单显隐：抽屉弹出或系统输入法激活时隐藏菜单，停止输入后恢复。
  function syncInputUI() {
    var inInput = !!(calcImeMode || varImeMode ||
      (calcPadModal && calcPadModal.classList.contains('show')) ||
      (varPadModal && varPadModal.classList.contains('show')));
    document.body.classList.toggle('inputting', inInput);
  }

  // 底部导航：首页 / 计算 / 变量设置 / 历史 / 日志 五个菜单切换
  var tabbar = document.getElementById('tabbar');
  var tabHome = document.getElementById('tabHome');
  var tabCalc = document.getElementById('tabCalc');
  var tabVar = document.getElementById('tabVar');
  var tabHist = document.getElementById('tabHist');
  var tabLog = document.getElementById('tabLog');
  var pageHome = document.getElementById('pageHome');
  var pageCalc = document.getElementById('pageCalc');
  var pageVar = document.getElementById('pageVar');
  var pageHist = document.getElementById('pageHist');
  var pageLog = document.getElementById('pageLog');
  function showPage(which) {
    var isHome = (which === 'home'), isCalc = (which === 'calc'), isVar = (which === 'var'), isHist = (which === 'hist'), isLog = (which === 'log');
    if (tabHome) tabHome.classList.toggle('active', isHome);
    if (tabCalc) tabCalc.classList.toggle('active', isCalc);
    if (tabVar) tabVar.classList.toggle('active', isVar);
    if (tabHist) tabHist.classList.toggle('active', isHist);
    if (tabLog) tabLog.classList.toggle('active', isLog);
    if (pageHome) pageHome.classList.toggle('active', isHome);
    if (pageCalc) pageCalc.classList.toggle('active', isCalc);
    if (pageVar) pageVar.classList.toggle('active', isVar);
    if (pageHist) pageHist.classList.toggle('active', isHist);
    if (pageLog) pageLog.classList.toggle('active', isLog);
    if (tabbar) tabbar.setAttribute('data-active', which);
    if (isHist) renderHist();
    if (isLog) renderLog();
    window.scrollTo(0, 0);
  }
  if (tabHome) tabHome.addEventListener('click', function () { closeVarPad(); closeCalcPad(); showPage('home'); });
  if (tabCalc) tabCalc.addEventListener('click', function () { resetHistSelect(); closeVarPad(); showPage('calc'); });
  if (tabVar) tabVar.addEventListener('click', function () { resetHistSelect(); closeCalcPad(); showPage('var'); });
  if (tabHist) tabHist.addEventListener('click', function () { closeVarPad(); closeCalcPad(); showPage('hist'); });
  if (tabLog) tabLog.addEventListener('click', function () { resetHistSelect(); closeVarPad(); closeCalcPad(); showPage('log'); });
  // 删除按钮：点击进入多选（变「确定」），再点删除选中项；与「清空历史」两段式互不干扰
  var histDeleteBtn = document.getElementById('histDelete');
  if (histDeleteBtn) histDeleteBtn.addEventListener('click', function () {
    if (!histSelectMode) {
      var arr = histLoad();
      if (!arr.length) { flashTab('暂无记录'); return; }
      histSelectMode = true;
      histSelected = {};
      histDeleteBtn.textContent = '确定';
      histDeleteBtn.classList.add('confirming');
      renderHist();
      return;
    }
    // 确定：删除选中项
    var sel = histSelected;
    var kept = histLoad().filter(function (r) { return !sel[r.uid]; });
    var removed = 0;
    for (var k in sel) if (sel[k]) removed++;
    histSave(kept);
    resetHistSelect();
    renderHist();
    if (removed) logAdd('INFO', 'op', '删除历史', '删除 ' + removed + ' 条历史记录');
    flashTab(removed ? ('已删除 ' + removed + ' 条') : '未选中任何记录');
  });
  var histClearBtn = document.getElementById('histClear');
  var histClearArmed = false, histClearTimer = null;
  if (histClearBtn) histClearBtn.addEventListener('click', function () {
    // 两段式确认，不依赖 window.confirm（WebView 未配 WebChromeClient 时 confirm 恒返回 false）
    if (!histClearArmed) {
      histClearArmed = true;
      histClearBtn.textContent = '⚠ 再点一次确认';
      histClearBtn.classList.add('armed');
      if (histClearTimer) clearTimeout(histClearTimer);
      histClearTimer = setTimeout(function () {
        histClearArmed = false;
        histClearBtn.textContent = '清空历史';
        histClearBtn.classList.remove('armed');
      }, 4000);
      return;
    }
    if (histClearTimer) clearTimeout(histClearTimer);
    histClearArmed = false;
    histClearBtn.textContent = '清空历史';
    histClearBtn.classList.remove('armed');
    resetHistSelect();
    histSave([]);
    renderHist();
    logAdd('INFO', 'op', '清空历史', '清空全部历史记录');
    flashTab('历史已清空');
  });
  // 初始化：渲染一次历史列表（当前可能为空）
  renderHist();

  // 日志页：筛选 / 导出（日志只读，不提供删除与清空）
  var logFiltersEl = document.getElementById('logFilters');
  if (logFiltersEl) logFiltersEl.addEventListener('click', function (e) {
    var b = e.target.closest('.log-filter');
    if (!b) return;
    logFilter = b.getAttribute('data-lv') || 'all';
    Array.prototype.forEach.call(logFiltersEl.querySelectorAll('.log-filter'), function (x) {
      x.classList.toggle('active', x === b);
    });
    renderLog();
  });
  var logScopeEl = document.getElementById('logScope');
  if (logScopeEl) logScopeEl.addEventListener('click', function (e) {
    var b = e.target.closest('.log-scopebtn');
    if (!b) return;
    logScope = b.getAttribute('data-scope') || 'session';
    Array.prototype.forEach.call(logScopeEl.querySelectorAll('.log-scopebtn'), function (x) {
      x.classList.toggle('active', x === b);
    });
    renderLog();
  });
  var logExportBtn = document.getElementById('logExport');
  if (logExportBtn) logExportBtn.addEventListener('click', logExport);
  renderLog();

  // APK 文件选择器保存完成后的回调（由原生层注入调用）
  window.__exportResult = function (ok, name) {
    if (ok) { flashTab('已导出：' + name); logAdd('INFO', 'op', '导出日志', name); }
    else { flashTab('已取消导出'); }
    renderLog();
  };

  // 自动更新：下载进度弹窗（由原生层注入调用）
  (function () {
    var modal = document.getElementById('updateProgressModal');
    var bar = document.getElementById('updBar');
    var pctEl = document.getElementById('updPct');
    var sizeEl = document.getElementById('updSize');
    var nameEl = document.getElementById('updFileName');
    function fmtMB(b) { return (b / 1048576).toFixed(1) + ' MB'; }
    // 开始下载：显示弹窗，重置进度
    window.__updateDownloadStart = function (label) {
      try {
        if (bar) bar.style.width = '0%';
        if (pctEl) pctEl.textContent = '0%';
        if (sizeEl) sizeEl.textContent = '';
        if (nameEl) nameEl.textContent = label || '正在下载更新包…';
        if (modal) modal.classList.add('show');
      } catch (e) {}
    };
    // 进度更新：percent 0-100，loaded/total 为字节数
    window.__updateProgress = function (percent, loaded, total) {
      try {
        var p = Math.max(0, Math.min(100, Math.round(percent || 0)));
        if (bar) bar.style.width = p + '%';
        if (pctEl) pctEl.textContent = p + '%';
        if (sizeEl) {
          sizeEl.textContent = (total && total > 0)
            ? (fmtMB(loaded) + ' / ' + fmtMB(total))
            : fmtMB(loaded);
        }
      } catch (e) {}
    };
    // 下载完成/失败：关闭弹窗
    window.__updateDownloadEnd = function () {
      try { if (modal) modal.classList.remove('show'); } catch (e) {}
    };
  })();

  // 自动更新失败回调（由原生层注入调用）；先关掉进度弹窗
  window.__updateFail = function (msg) {
    try { if (window.__updateDownloadEnd) window.__updateDownloadEnd(); } catch (e) {}
    try { logAdd('WARN', 'runtime', '自动更新', msg); renderLog(); } catch (e) {}
  };

  // 计算内核热更新结果回调（由原生层注入调用；下次启动生效）
  window.__jsUpdateResult = function (ok, detail) {
    try {
      if (ok) logAdd('INFO', 'runtime', '内核热更新', '已下载校验通过 ' + detail + '，下次启动生效');
      else logAdd('WARN', 'runtime', '内核热更新', detail + '，继续使用当前内核');
      renderLog();
    } catch (e) {}
  };

  // 资源版本号显示格式化：10位秒级时间戳 -> 北京时间 yyyy-mm-dd hh:mm:ss；历史四段版本保持原样。
  // 只用于界面显示与日志文案，不改动原生层返回的版本字符串（比较/账本/签名仍用原始值）。
  window.fmtResVer = function (v) {
    var s = String(v == null ? '' : v);
    if (/^\d{10}$/.test(s)) {
      var d = new Date(parseInt(s, 10) * 1000 + 8 * 3600 * 1000);
      function p2(n) { return n < 10 ? '0' + n : '' + n; }
      return d.getUTCFullYear() + '-' + p2(d.getUTCMonth() + 1) + '-' + p2(d.getUTCDate()) +
             ' ' + p2(d.getUTCHours()) + ':' + p2(d.getUTCMinutes()) + ':' + p2(d.getUTCSeconds());
    }
    return s;
  };
  // 资源包更新结果回调（由原生层注入调用；下次启动生效）
  window.__resUpdateResult = function (ok, detail) {
    try {
      if (ok) {
        logAdd('INFO', 'runtime', '资源更新', '已下载校验通过 ' + window.fmtResVer(detail) + '，下次启动生效');
        var el = document.getElementById('homeResVer'); if (el && detail) el.textContent = window.fmtResVer(detail);
      } else {
        logAdd('WARN', 'runtime', '资源更新', detail + '，继续使用当前资源');
      }
      renderLog();
    } catch (e) {}
  };

  // 首页"更新管理"（26.2.3：本体应用内自动更新 + 资源应用内更新 + 自动更新开关 + 操作日志）
  // 软件本体：有 checkAppUpdate 桥则走应用内自动更新链（检查→校验→下载→安装，最新时原生弹窗）；
  //           无桥（网页预览）降级为打开下载页。资源包：走原生 ResLoader 桥，失败降级下载页。
  (function () {
    function btn(id) { return document.getElementById(id); }
    function hasNative(fn) {
      return !!(window.NativeBridge && typeof window.NativeBridge[fn] === 'function');
    }
    // 下载页地址分段拼接，避免明文长链被静态定位
    var DL_BASE = 'https://github.com/SZN-wq/ExprCalc/releases/download/v26.2.23/';
    var APK_URL = DL_BASE + 'ExprCalc_26.2.23.apk';
    function openDownload() {
      var opened = false;
      try {
        if (hasNative('openVerifySite')) { window.NativeBridge.openVerifySite(APK_URL); opened = true; }
      } catch (e) {}
      if (!opened) { try { window.open(APK_URL, '_blank'); } catch (e) {} }
    }
    function setResVer(v) {
      try { var rel = btn('homeResVer'); if (rel && v) rel.textContent = window.fmtResVer(v); } catch (e) {}
    }
    // ---- 自动更新开关（默认开启，状态存 localStorage）----
    var AUTO_KEY = 'autoUpdateEnabled';
    function autoEnabled() {
      try { var v = localStorage.getItem(AUTO_KEY); return v === null ? true : v === '1'; }
      catch (e) { return true; }
    }
    function setAutoEnabled(on) {
      try { localStorage.setItem(AUTO_KEY, on ? '1' : '0'); } catch (e) {}
    }
    // 发起软件本体检查（runAppCheck 供开关自动触发与手动点击共用）
    function runAppCheck(source) {
      try { logAdd('INFO', 'op', '软件更新', source + '检查更新'); renderLog(); } catch (e) {}
      if (hasNative('checkAppUpdate')) {
        try {
          window.NativeBridge.checkAppUpdate(source === '手动');
          flashTab('正在检查软件本体更新…');
        } catch (e) {
          try { logAdd('WARN', 'runtime', '软件更新', '检查异常：' + (e.message || e)); renderLog(); } catch (e2) {}
          flashTab('软件更新检查异常，正在打开下载页');
          openDownload();
        }
      } else {
        flashTab('当前为网页预览 · 正在打开下载页');
        openDownload();
      }
    }
    // 资源包检查（供开关自动触发与手动点击共用）
    function runResCheck(source, resBtn) {
      try { logAdd('INFO', 'op', '资源更新', source + '检查更新'); renderLog(); } catch (e) {}
      if (!hasNative('checkResUpdate')) {
        flashTab('当前为网页预览 · 应用内更新请在 APK 中使用，正在打开下载页');
        openDownload();
        return;
      }
      var old = resBtn ? resBtn.textContent : '';
      if (resBtn) { resBtn.textContent = '检查中…'; try { resBtn.disabled = true; } catch (e) {} }
      setTimeout(function () {
        var r = '';
        try { r = window.NativeBridge.checkResUpdate() || ''; } catch (e) { r = '桥调用异常'; }
        if (resBtn) { try { resBtn.disabled = false; resBtn.textContent = old; } catch (e) {} }
        if (r.indexOf('updated|') === 0) {
          var v = r.slice(8); setResVer(v);
          flashTab('资源包 ' + window.fmtResVer(v) + ' 已下载校验通过并存档，下次启动生效');
          try { logAdd('INFO', 'op', '资源更新', '已下载校验通过 ' + window.fmtResVer(v)); renderLog(); } catch (e) {}
        } else if (r.indexOf('baseline|') === 0) {
          var bv = r.slice(9);
          var bvf = window.fmtResVer(bv);
          flashTab('资源已是最新 (' + bvf + ')');
          // 手动点击检查时明确弹窗提示已是最新；不让用户"点了没反应"
          if (source === '手动') {
            showInfoDialog('已是最新版本', '当前资源包已是最新版本，无需更新。', '当前资源版本：' + bvf + '（' + bv + '）');
          }
          try { logAdd('INFO', 'op', '资源更新', '已是最新版本 ' + bvf); renderLog(); } catch (e) {}
        } else {
          flashTab('资源更新：' + r);
          try { logAdd('WARN', 'runtime', '资源更新', r); renderLog(); } catch (e) {}
        }
      }, 50);
    }
    // 启动时从原生读取本地已应用的资源版本
    if (hasNative('getResVersion')) {
      try { setResVer(window.NativeBridge.getResVersion() || '26.2.1.1'); } catch (e) {}
    }
    // 软件本体：应用内自动更新（手动点击）
    var appBtn = btn('homeUpdateApp');
    if (appBtn) appBtn.addEventListener('click', function () { runAppCheck('手动'); });
    // 资源包：应用内更新（手动点击）
    var resBtn = btn('homeUpdateRes');
    if (resBtn) resBtn.addEventListener('click', function () { runResCheck('手动', resBtn); });
    // 自动更新开关
    var sw = btn('autoUpdateSwitch');
    if (sw) {
      try { sw.checked = autoEnabled(); } catch (e) {}
      sw.addEventListener('change', function () {
        var on = !!sw.checked;
        setAutoEnabled(on);
        try { logAdd('INFO', 'op', '自动更新', on ? '已开启自动更新' : '已关闭自动更新'); renderLog(); } catch (e) {}
        flashTab(on ? '自动更新已开启：启动时自动检查软件与资源' : '自动更新已关闭：仅可通过更新管理手动更新');
      });
    }
    // 自动更新开启时，启动延时自动检查软件本体与资源包（错峰，避免并发争用）
    if (autoEnabled() && hasNative('checkAppUpdate')) {
      setTimeout(function () { runAppCheck('自动'); }, 2500);
      setTimeout(function () { runResCheck('自动', null); }, 5000);
    }
  })();

  // 功能说明弹层：打开 / 关闭（按钮、×、遮罩、ESC）；打开时锁定背景滚动，避免滑动穿透到主界面
  var helpModal = document.getElementById('helpModal');
  var helpScrollY = 0;
  var bodyLockCount = 0;   // 同时打开多个浮层（帮助/小键盘）时，引用计数避免提前解锁
  function lockBodyScroll() {
    if (bodyLockCount++ > 0) return;   // 已锁，仅累加
    helpScrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
    var b = document.body;
    b.style.position = 'fixed';
    b.style.top = (-helpScrollY) + 'px';
    b.style.left = '0';
    b.style.right = '0';
    b.style.width = '100%';
  }
  function unlockBodyScroll() {
    if (bodyLockCount === 0) return;
    if (--bodyLockCount > 0) return;   // 还有其他浮层，保持锁
    var b = document.body;
    b.style.position = ''; b.style.top = ''; b.style.left = '';
    b.style.right = ''; b.style.width = '';
    window.scrollTo(0, helpScrollY);
  }
  function openHelp() { if (helpModal) { helpModal.classList.add('show'); lockBodyScroll(); } }
  function closeHelp() { if (helpModal) { helpModal.classList.remove('show'); unlockBodyScroll(); } }
  var helpBtn = document.getElementById('helpBtn');
  var helpClose = document.getElementById('helpClose');
  if (helpBtn) helpBtn.addEventListener('click', openHelp);
  if (helpClose) helpClose.addEventListener('click', closeHelp);
  if (helpModal) {
    helpModal.addEventListener('click', function (e) {
      if (e.target === helpModal) closeHelp();
    });
    // 遮罩与标题栏上的滑动不穿透；仅正文 .sheet-bd 内允许滚动
    helpModal.addEventListener('touchmove', function (e) {
      var bd = helpModal.querySelector('.sheet-bd');
      if (bd && bd.contains(e.target)) return;
      e.preventDefault();
    }, { passive: false });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && helpModal && helpModal.classList.contains('show')) closeHelp();
  });

  if (!calc) { showWarn('计算内核 Calculator.js 未加载，请确认文件与本页面在同一目录。'); logAdd('ERROR', 'runtime', '启动', '计算内核未加载'); }
  else logAdd('INFO', 'runtime', '启动', '应用启动，计算内核就绪');
  refreshVars();
  // 不在加载时聚焦输入框，避免一打开页面就弹出系统软键盘
  hideIme();
})();

// ===== 安装包完整性状态徽章（由原生层 checkIntegrity 回调）=====
// 原生层已用官方私钥指纹校验并弹出警告；这里只在页脚显示一个状态标识。
window.__integrityResult = function (ok, fingerprint) {
  try {
    var badge = document.getElementById('integrityBadge');
    if (!badge) return;
    badge.style.display = 'inline-block';
    if (ok) {
      badge.className = 'integrity-badge ok';
      badge.textContent = '✓ 官方签名已验证';
      badge.title = '签名证书 SHA-256：' + fingerprint + '\n与官方一致，安装包未被修改。';
    } else {
      badge.className = 'integrity-badge bad';
      badge.textContent = '⚠ 签名异常';
      badge.title = '签名证书 SHA-256：' + fingerprint + '\n与官方不一致，安装包可能已被修改！';
    }
  } catch (e) {}
};

// ===== 第二份独立混淆的官方指纹（环形交叉校验：原生 dex 持第一份，JS 持这一份）=====
// 编码方式：官方指纹先按字符反转，再逐字节异或 0x5E，最后 base64。
// 改包者若只替换其中一处，两侧期望值将不一致 → 被原生层发现。
window.__appExpectedCert = function () {
  try {
    var bin = atob('bGdsZ286ZmZramo6b2dmZ247Om1saTtvbmpqP2Y8aGxmZmtvbT9obmxvbWs6bTpsZm9raD87bWZpPGtoaj1sbA==');
    var s = '';
    for (var i = 0; i < bin.length; i++) s += String.fromCharCode(bin.charCodeAt(i) ^ 0x5E);
    return s.split('').reverse().join('');
  } catch (e) { return ''; }
};

// ===== 自动联网校验结果（原生层 checkIntegrity 联网校准后回调）=====
// source: 'online'=以在线端点为准（权威）; 'offline'=无网/失败，降级离线校验
// 这是最终权威显示：联网成功后覆盖之前 __integrityResult 的离线徽章。
window.__verifyResult = function (source, ok, fingerprint) {
  try {
    var badge = document.getElementById('integrityBadge');
    if (!badge) return;
    badge.style.display = 'inline-block';
    var online = (source === 'online');
    var srcLabel = online ? '在线校验' : '离线校验';
    var srcIcon = online ? '🌐' : '📴';
    if (ok) {
      badge.className = 'integrity-badge ok';
      badge.textContent = srcIcon + ' ' + srcLabel + '通过';
      badge.title = '校验来源：' + srcLabel + (online ? '（权威，官方在线指纹比对）' : '（未联网，使用内置基准降级校验）')
                  + '\n签名证书 SHA-256：' + fingerprint;
    } else {
      badge.className = 'integrity-badge bad';
      badge.textContent = '⚠ 签名异常（' + srcLabel + '）';
      badge.title = '校验来源：' + srcLabel + '\n签名与官方不符，安装包可能已被修改！\n实际指纹：' + fingerprint;
    }
  } catch (e) {}
};

// ===== 带外核对：现场凭证 + 系统浏览器打开官方校验页 =====
// 现场指纹来自原生层读取的真实签名（NativeBridge.getCertSha256），App 内 JS 无法伪造系统 API 返回值。
// 校验页地址分段拼接，降低被静态篡改定位的概率。
(function () {
  // 分享码以异或字节数组存储，运行时还原，源码/dex 中无明文
  var SHARE_ENC = [127, 60, 102, 125, 114, 35, 7, 97, 112, 88];
  var SHARE_KEY = [0x3C, 0x6B, 0x51, 0x2E];
  var share = '';
  for (var si = 0; si < SHARE_ENC.length; si++) share += String.fromCharCode(SHARE_ENC[si] ^ SHARE_KEY[si % SHARE_KEY.length]);
  var VERIFY_URL = 'https://github.com/SZN-wq/ExprCalc/releases/download/v26.2.23/verify.json';
  function fmt(fp) {
    if (!fp || fp.length < 16) return fp || '（无法读取）';
    var s = fp.replace(/[^0-9a-fA-F]/g, '').toLowerCase();
    return s.replace(/(.{8})/g, '$1 ').trim();
  }
  function initOob() {
    // 运行时填充校验页展示地址（源码无分享码明文）
    var urlText = document.getElementById('oobUrlText');
    if (urlText) urlText.textContent = VERIFY_URL;
    var oobLink = document.getElementById('oobLinkInline');
    if (oobLink) { oobLink.setAttribute('href', VERIFY_URL); oobLink.style.visibility = 'visible'; }
    var fpEl = document.getElementById('oobFp');
    var tsEl = document.getElementById('oobTs');
    if (tsEl) {
      try { tsEl.textContent = new Date().toLocaleString('zh-CN', { hour12: false }); }
      catch (e) { tsEl.textContent = new Date().toString(); }
    }
    if (fpEl) {
      var fp = '';
      try { if (window.NativeBridge && window.NativeBridge.getCertSha256) fp = window.NativeBridge.getCertSha256() || ''; } catch (e) {}
      fpEl.textContent = fmt(fp);
    }
    var btn = document.getElementById('oobOpenBtn');
    if (btn) btn.addEventListener('click', function () {
      var opened = false;
      try {
        if (window.NativeBridge && window.NativeBridge.openVerifySite) {
          window.NativeBridge.openVerifySite(VERIFY_URL);
          opened = true;
        }
      } catch (e) {}
      if (!opened) {
        try { window.open(VERIFY_URL, '_blank'); } catch (e) {}
      }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initOob);
  else initOob();
})();
