  (function () {
  // 常量集中到 config.js（window.CALC_CONST），此处重新绑定为局部同名变量，下方代码零改动。
  var __C = window.CALC_CONST || {};
  // 小键盘共用实现：已从 keypad.js 注入
  var KP = window.CALC_KEYPAD;
  var calcKeyCfg = KP.keyCfg;

  var CONFIG = __C.CONFIG, SAMPLES = __C.SAMPLES, HIST_KEY = __C.HIST_KEY, HIST_MAX = __C.HIST_MAX, LOG_KEY = __C.LOG_KEY, LOG_MAX = __C.LOG_MAX, ID_LABEL = __C.ID_LABEL, DEDUP = __C.DEDUP, CALC_ROWS = __C.CALC_ROWS, VAR_ROWS = __C.VAR_ROWS, VAR_LETTER_ROWS = __C.VAR_LETTER_ROWS, VAR_VALUE_ROWS = __C.VAR_VALUE_ROWS;

    // ===== 可变共享状态：已从 state.js 注入，S 是统一状态边界 =====
    var S = window.CALC_STATE;

    // 纯格式化函数：已从 format.js 注入
    var pad = window.CALC_FORMAT.pad, fmtStamp = window.CALC_FORMAT.fmtStamp,
        histTime = window.CALC_FORMAT.histTime, logTime = window.CALC_FORMAT.logTime,
        logLine = window.CALC_FORMAT.logLine;

    // ===== 顶层配置：版本号 / 时区 / 下载源集中管理，发版只需改这里 =====
    // 时间格式说明：short=月日；ms=毫秒；tz=时区后缀；file=文件名紧凑格式

    var calc = window.__calc;
    var exprEl = document.getElementById('expr');
    // 逻辑光标：Android WebView 中 readonly+blur 后 DOM 的 selectionStart 会丢失归零，
    // 因此小键盘插入位置一律以这里维护的逻辑光标为准，不依赖 DOM selection。
    
    var resultEl = document.getElementById('result');
    var processEl = document.getElementById('process');
    var warnEl = document.getElementById('warn');
    var varNameEl = document.getElementById('varName');
    var varValEl = document.getElementById('varVal');
    var varListEl = document.getElementById('varList');
    var varCountEl = document.getElementById('varCount');
    var funcNameEl = document.getElementById('funcName');
    var funcParamsEl = document.getElementById('funcParams');
    var funcBodyEl = document.getElementById('funcBody');
    var funcListEl = document.getElementById('funcList');
    var funcCountEl = document.getElementById('funcCount');
    // 变量/函数页共用内置小键盘：所有可用键盘输入的目标框
    var varPadEls = [varNameEl, varValEl, funcNameEl, funcParamsEl, funcBodyEl].filter(Boolean);
    function isVarPadEl(el) { return varPadEls.indexOf(el) >= 0; }
    // 键盘布局与目标标签：名称/参数→字母，数值/表达式→算式
    function varPadMode(el) {
      if (el === funcParamsEl) return 'params';   // 参数：字母键盘 + 末尾逗号
      return (el === varNameEl || el === funcNameEl) ? 'name' : 'value';
    }
    function varPadLabel(el) {
      if (el === varNameEl) return '名称';
      if (el === varValEl) return '数值';
      if (el === funcNameEl) return '函数名';
      if (el === funcParamsEl) return '参数';
      if (el === funcBodyEl) return '表达式';
      return '数值';
    }

    var ex = document.getElementById('examples');
    SAMPLES.forEach(function (s) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = s;
      b.addEventListener('click', function () { exprEl.value = s; S.caretPos = S.caretEnd = s.length; if (typeof autoGrowExpr === 'function') autoGrowExpr(); run(); });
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

    // ===== 历史/日志存储：已从 storage.js 注入 =====
    var __store = window.CALC_STORAGE;
    var histKey = __store.histKey, histLoad = __store.histLoad,
        histSave = __store.histSave, histAdd = __store.histAdd,
        logLoad = __store.logLoad, logSave = __store.logSave,
        logAdd = __store.logAdd,
        cfgLoad = __store.cfgLoad, cfgSave = __store.cfgSave;
    __store.setRenderHist(function () { return renderHist(); });
    // 存储层异常上报：写入一条 ERROR 日志（日志本身也失败则由 storage 内部兜底），不打断当前计算。
    // 日志级别规范：TRACE < DEBUG < INFO < WARN < ERROR < FATAL < CRITICAL
    // 存储层异常按「是否被兜底」定级：降级/读取失败=WARN（操作未中断、有风险），
    // 写入失败=ERROR（操作失败、功能受影响）。TRACE/DEBUG 供将来深度调试用，正常运行不产生。
    function storeLevel(kind, detail) {
      var k = String(kind || ''), d = String(detail || '');
      // 降级 / 读取失败 / 清除失败 / 已兜底到内存缓存：操作未中断、仅存风险 -> WARN
      // 真正的写入失败（如配置写入失败，用户配置丢失）-> ERROR
      if (/降级|读取失败|清除失败/.test(k) || /仅保留内存缓存/.test(d)) return 'WARN';
      return 'ERROR';
    }
    if (typeof __store.setErrorHook === 'function') {
      __store.setErrorHook(function (kind, err, detail) {
        try { __store.logAdd(storeLevel(kind, detail), 'storage', kind, detail || (err && err.message) || ''); } catch (e) {}
      });
    }

    // ===== Issue6：函数 / 变量配置持久化 =====
    // 引擎状态是唯一真相：saveCfg 从引擎读回整张表写入 localStorage；restoreCfg 在启动时回填。
    // 只持久化「值已确定」的条目（value 非空且非 ∅ 的占位），失败条目不写，避免反复恢复脏数据。
    function saveCfg() {
      if (!calc) return;
      try {
        var cfg = { v: 1, vars: [], funcs: [] };
        var vs = readVars();
        for (var i = 0; i < vs.length; i++) {
          if (vs[i].name && vs[i].value) cfg.vars.push({ name: vs[i].name, value: vs[i].value });
        }
        var fs = readFuncs();
        for (var j = 0; j < fs.length; j++) {
          var sig = fs[j];
          var n = sig.slice(0, sig.indexOf('(')).trim();
          var p = sig.slice(sig.indexOf('(') + 1, sig.indexOf(')')).trim();
          var b = sig.slice(sig.indexOf(')') + 1).replace(/^\s*=\s*/, '').trim();
          if (n && p && b) cfg.funcs.push({ name: n, params: p, body: b });
        }
        cfgSave(cfg);
      } catch (e) { logAdd('ERROR', 'storage', '配置保存失败', String((e && e.message) || e)); }
    }
    // 恢复：多轮重试解决「函数/变量互相引用」的顺序问题；每轮只要有进展就继续，最多 8 轮。
    // NaN 分级：单条恢复失败（如 VALUE 暂时算不出、依赖尚未恢复）属预期内、被兜底，
    // 内层试探不记日志（避免刷屏）；只有多轮后仍失败才记一条 WARN，成功记 INFO。
    function restoreCfg() {
      if (!calc) return;
      var cfg = cfgLoad();
      if (!cfg) return;
      try {
        // 脏数据（无名字 / 无值）一次剔除，避免它们在每轮循环里被反复试探。
        var pendingV = (cfg.vars || []).filter(function (o) { return o && o.name && o.value; });
        var pendingF = (cfg.funcs || []).filter(function (o) { return o && o.name && o.params && o.body; });
        var progress = true, round = 0;
        function tryOne(list, apply) {
          var done = Object.create(null), okCount = 0;
          for (var i = 0; i < list.length; i++) {
            // 同一对象可能重复引用；用索引而非 indexOf(o) 规避误判
            try { if (apply(list[i]) === 'ok') { done[i] = 1; okCount++; } } catch (e) {}
          }
          return { rest: list.filter(function (o, i) { return !done[i]; }), ok: okCount };
        }
        while (progress && round < 8 && (pendingV.length || pendingF.length)) {
          progress = false; round++;
          var rv = tryOne(pendingV, function (o) { return calc.setUnknown({ NAME: o.name, VALUE: o.value }); });
          var rf = tryOne(pendingF, function (o) { return calc.defineFunc({ NAME: o.name, PARAMS: o.params, BODY: o.body }); });
          pendingV = rv.rest; pendingF = rf.rest;
          if (rv.ok || rf.ok) progress = true;
        }
        if (pendingV.length || pendingF.length) {
          logAdd('WARN', 'runtime', '配置恢复', '已恢复部分；剩余 ' + pendingV.length + ' 个变量、' + pendingF.length + ' 个函数未能恢复（依赖缺失或定义已失效）');
        } else if ((cfg.vars || []).length || (cfg.funcs || []).length) {
          logAdd('INFO', 'runtime', '配置恢复', '已从本地恢复 ' + ((cfg.vars || []).length) + ' 个变量、' + ((cfg.funcs || []).length) + ' 个函数');
        }
      } catch (e) { logAdd('ERROR', 'runtime', '配置恢复', String((e && e.message) || e)); }
    }

    // 删除历史：按谓词移除记录（删除变量/函数时，撤掉对应的设置/定义记录）。
    // 走 storage 的 histLoad/histSave 以保持内存缓存与 localStorage 同步，再手动触发渲染。
    function histRemove(predicate) {
      var arr = histLoad();
      var kept = arr.filter(function (r) {
        if (predicate(r)) { delete S.histSelected[r.uid]; return false; }
        return true;
      });
      histSave(kept);
      renderHist();
    }
    // 匹配「设置 <名字> = ...」历史（变量），名字按单字母/标识符精确边界
    function isSetVarExpr(expr, name) {
      return new RegExp('^设置\\s*' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*=').test(String(expr == null ? '' : expr));
    }
    // 匹配「定义 <名字>(...)= ...」历史（函数）
    function isDefFuncExpr(expr, name) {
      return new RegExp('^定义\\s*' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*\\(').test(String(expr == null ? '' : expr));
    }

    // 从表达式中识别「用到的已设变量/函数」，生成小字说明：当 x=5, f(t)=t^2+1 时
    function identInExpr(raw, name) {
      return new RegExp('(^|[^A-Za-z_])' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![A-Za-z0-9_])').test(String(raw == null ? '' : raw));
    }
    function funcUsedInExpr(raw, name) {
      return new RegExp('(^|[^A-Za-z_])' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*\\(').test(String(raw == null ? '' : raw));
    }
    // 按「名字(参数)=」签名边界切分引擎返回的函数列表。
    // 引擎用 ', ' 连接多个函数签名，而参数列表与函数体内部也可能含逗号，
    // 直接 split(',') 会把 g(x,y)=... 截断为 g(x。这里只认位于串首或
    // 顶层 ", " 之后、形如 名字(参数)= 的边界，其余逗号保留在函数体内。
    function splitFuncSigs(raw) {
      var s = String(raw == null ? '' : raw);
      if (!s || s === '∅') return [];
      var re = /(?:^|,\s*)([A-Za-z][A-Za-z0-9]*\s*\([^()]*\)\s*=)/g;
      var marks = [], m;
      while ((m = re.exec(s)) !== null) marks.push(m.index + m[0].length - m[1].length);
      if (!marks.length) return [];
      var out = [];
      for (var i = 0; i < marks.length; i++) {
        var end = i + 1 < marks.length ? marks[i + 1] : s.length;
        var sig = s.slice(marks[i], end).replace(/,\s*$/, '').trim();
        if (/^[A-Za-z][A-Za-z0-9]*\s*\(/.test(sig)) out.push(sig);
      }
      return out;
    }

    function collectWhen(raw) {
      if (!calc) return '';
      var parts = [], seen = Object.create(null), vars = [], funcs = [];
      try {
        var us = calc.getUnknown({ NAME: '*' });
        if (us && us !== '∅') String(us).split(',').forEach(function (item) {
          var kv = item.trim().match(/^([A-Za-z?])\s*=\s*(.+)$/);
          if (kv) vars.push({ name: kv[1], sig: kv[1] + '=' + kv[2].trim() });
        });
      } catch (e) {}
      try {
        var fs = calc.getFunc({ NAME: '*' });
        if (fs && fs !== '∅') splitFuncSigs(fs).forEach(function (item) {
          var fm = item.match(/^([A-Za-z]+)\(([^)]*)\)\s*=\s*(.+)$/);
          if (fm) funcs.push({ name: fm[1], params: fm[2].split(',').map(function (x) { return x.trim(); }), body: fm[3], sig: item });
        });
      } catch (e) {}

      function findVar(name) {
        for (var i = 0; i < vars.length; i++) if (vars[i].name === name) return vars[i];
        return null;
      }
      function findFunc(name) {
        for (var i = 0; i < funcs.length; i++) if (funcs[i].name === name) return funcs[i];
        return null;
      }
      function addVar(name) {
        if (!name || seen['v:' + name]) return;
        var v = findVar(name);
        if (v) { seen['v:' + name] = 1; parts.push(v.sig); }
      }
      // 递归展开函数：加入签名，再扫描函数体里引用的函数/变量（参数名不算外部引用）
      function addFunc(name) {
        if (!name || seen['f:' + name]) return;
        var f = findFunc(name);
        if (!f) return;
        seen['f:' + name] = 1;
        parts.push(f.sig);
        scanRefs(f.body, f.params);
      }
      function scanRefs(src, excludeParams) {
        funcs.forEach(function (f) { if (funcUsedInExpr(src, f.name)) addFunc(f.name); });
        vars.forEach(function (v) {
          if (excludeParams && excludeParams.indexOf(v.name) >= 0) return;
          if (identInExpr(src, v.name)) addVar(v.name);
        });
      }
      scanRefs(raw, null);
      return parts.length ? ('当 ' + parts.join(', ') + ' 时') : '';
    }

    // 多选删除状态
    
    // uid -> true
    function renderHist() {
      var list = document.getElementById('histList');
      var cnt = document.getElementById('histCount');
      var tap = document.querySelector('.hist-tap');
      if (!list) return;
      var arr = histLoad();
      var selCount = 0;
      for (var k in S.histSelected) if (S.histSelected[k]) selCount++;
      if (cnt) cnt.textContent = S.histSelectMode ? ('已选 ' + selCount + ' / ' + arr.length + ' 条') : (arr.length + ' 条');
      if (tap) tap.textContent = S.histSelectMode ? '点条目切换勾选 · 再点「确定」删除选中项' : '点任意一条可回填 · 最多保留 200 条 · 存储在本机';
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
        item.className = 'hist-item' + (S.histSelectMode ? ' selecting' : '') + (S.histSelected[rec.uid] ? ' selected' : '');
        var top = document.createElement('div');
        top.className = 'hist-top';
        var left = document.createElement('span');
        left.className = 'hist-topleft';
        if (S.histSelectMode) {
          var box = document.createElement('span');
          box.className = 'hist-check' + (S.histSelected[rec.uid] ? ' on' : '');
          box.textContent = S.histSelected[rec.uid] ? '✓' : '';
          left.appendChild(box);
        }
        var kind = document.createElement('span');
        kind.className = 'hist-kind ' + (rec.kind === 'var' ? 'var' : rec.kind === 'func' ? 'func' : 'calc');
        kind.textContent = rec.kind === 'var' ? '变量' : rec.kind === 'func' ? '函数' : '计算';
        left.appendChild(kind);
        var time = document.createElement('span');
        time.className = 'hist-time';
        time.textContent = histTime(rec.ts);
        top.appendChild(left); top.appendChild(time);
        if (rec.when) {
          var wh = document.createElement('div');
          wh.className = 'hist-when';
          wh.textContent = rec.when;
          item.appendChild(wh);
        }
        var ex2 = document.createElement('div');
        ex2.className = 'hist-expr';
        ex2.textContent = rec.expr || '';
        item.appendChild(top); item.appendChild(ex2);
        if (rec.result) {
          var rs = document.createElement('div');
          rs.className = 'hist-res';
          rs.textContent = '= ' + rec.result;
          item.appendChild(rs);
        }
        item.addEventListener('click', function () {
          if (S.histSelectMode) {
            if (S.histSelected[rec.uid]) delete S.histSelected[rec.uid];
            else S.histSelected[rec.uid] = true;
            renderHist();
          } else {
            histFill(rec);
          }
        });
        list.appendChild(item);
      });
    }
    function resetHistSelect() {
      if (!S.histSelectMode && !Object.keys(S.histSelected).length) return;
      S.histSelectMode = false;
      S.histSelected = {};
      var b = document.getElementById('histDelete');
      if (b) { b.textContent = '删除'; b.classList.remove('confirming'); }
    }
    function histFill(rec) {
      logAdd('INFO', 'op', '历史回填', (rec && rec.expr) ? String(rec.expr) : '');
      if (rec.kind === 'calc' && rec.fill != null) {
        hideIme();
        exprEl.value = rec.fill;
        S.caretPos = S.caretEnd = String(rec.fill).length;
        autoGrowExpr();
        showPage('calc');
        flashTab('已回填');
      } else {
        showPage('var');
      }
    }
    function flashTab(msg) {
      try { showWarn(msg); setTimeout(function () { showWarn(''); }, 900); } catch (e) {}
    }

    // ===== 运行日志：操作审计 + 运行/错误，localStorage 持久化（最多 500 条）=====
    // 每条 { uid, ts, level:'INFO'|'WARN'|'ERROR', cat:'op'|'runtime', action, msg }
    // 日志内存缓存已移入 storage.js。

    var SESSION_START_TS = Date.now();   // 本次打开软件的时间，日志默认从此刻算起
  // ===== 26.2.16 全操作审计：功能级交互统一写入日志 =====
  // 仅记录有业务含义的交互（按钮/页签/筛选/帮助/复制/回代/示例等）；
  // 不逐次记录小键盘单键与逐字输入。已有专用日志的动作按 id 去重，避免重复。
  (function installOpAudit() {
    if (window.__opAuditInstalled) return;
    window.__opAuditInstalled = true;
    // 这些动作已有专门 logAdd，统一审计不再重复记录
    function auditLabel(el) {
      var id = el.id || '';
      if (id && ID_LABEL[id]) return ID_LABEL[id];
      if (el.classList && el.classList.contains('x')) return (el.title || '').indexOf('函数') >= 0 ? '删除函数（标签）' : '删除变量（标签）';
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

    // 导出日志行格式： [YYYY-MM-DD HH:MM:SS.mmm (+0800)] [LEVEL] [TAG] 正文
    function renderLog() {
      var list = document.getElementById('logList');
      var cnt = document.getElementById('logCount');
      if (!list) return;
      var all = logLoad();
      var arr = (S.logScope === 'session')
        ? all.filter(function (r) { return Number(r.ts) >= SESSION_START_TS; })
        : all;
      arr = (S.logFilter === 'all') ? arr : arr.filter(function (r) {
        if (S.logFilter === 'error') return r.level === 'ERROR' || r.level === 'FATAL' || r.level === 'CRITICAL';
        return r.cat === S.logFilter;
      });
      // 时间正序：最早日志排在最前（存储为倒序，仅展示时排序）
      arr = arr.slice().sort(function (a, b) { return (Number(a.ts) - Number(b.ts)) || String(a.uid || '').localeCompare(String(b.uid || '')); });
      if (cnt) cnt.textContent = (S.logScope === 'session' ? '本次 ' : '全部 ') + arr.length + ' 条';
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
      var fname = 'calculator-log-' + fmtStamp(Date.now(), { file: true }) + '.log';
      // APK：打开系统文件选择器让用户自选位置（默认 Download），结果由 __exportResult 回调
      if (window.NativeBridge && typeof window.NativeBridge.exportLog === 'function') {
        try {
          var r = window.NativeBridge.exportLog(fname, text);
          if (r === 'PICKER') return;   // 已发起选择，等待用户保存后回调
          if (r === false) { flashTab('导出已取消'); return; }
        } catch (e) { flashTab('导出失败：' + ((e && e.message) || '未知错误')); logAdd('ERROR', 'op', '导出日志', String((e && e.message) || e)); }
      }
      // 网页：Blob 下载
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
          histRemove(function (r) { return isSetVarExpr(r.expr, o.name); });
          saveCfg();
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
      logAdd('INFO', 'op', '设置变量', name + ' = ' + raw);
      saveCfg();
      varValEl.value = ''; refreshVars(); varNameEl.focus();
    }

    function delVar() {
      if (!calc) return;
      var name = varNameEl.value.trim();
      if (!name) { showWarn('请填写要删除的变量名，或用「清空全部」。'); logAdd('WARN', 'runtime', '删除变量', '未填写变量名'); varNameEl.focus(); return; }
      calc.deleteUnknown({ NAME: name });
      showWarn('');
      histRemove(function (r) { return isSetVarExpr(r.expr, name); });
      logAdd('INFO', 'op', '删除变量', name);
      saveCfg();
      refreshVars();
    }

    function clearVars() {
      if (!calc) return;
      calc.deleteUnknown({ NAME: '*' });
      showWarn('');
      histRemove(function (r) { return /^设置\s/.test(String(r.expr == null ? '' : r.expr)); });
      logAdd('INFO', 'op', '清空变量', '清空全部变量');
      saveCfg();
      refreshVars();
    }

    // ===== 函数面板：定义 / 查询 / 删除自定义函数 =====
    function readFuncs() {
      if (!calc) return [];
      var s = calc.getFunc({ NAME: '*' });
      if (s == null || s === '∅' || s === '') return [];
      return splitFuncSigs(s);
    }

    function refreshFuncs() {
      if (!funcListEl || !funcCountEl) return;
      var fs = readFuncs();
      funcCountEl.textContent = fs.length + ' 个';
      funcListEl.innerHTML = '';
      if (!fs.length) {
        var e = document.createElement('span');
        e.className = 'empty';
        e.textContent = '∅　尚未定义任何函数';
        funcListEl.appendChild(e);
        return;
      }
      fs.forEach(function (sig) {
        var name = sig.slice(0, sig.indexOf('(')).trim();
        var chip = document.createElement('span');
        chip.className = 'chip';
        var t = document.createElement('span'); t.textContent = sig;
        var x = document.createElement('button');
        x.type = 'button'; x.className = 'x'; x.textContent = '×';
        x.title = '删除函数 ' + name;
        x.addEventListener('click', function () {
          calc.deleteFunc({ NAME: name });
          showWarn('');
          histRemove(function (r) { return isDefFuncExpr(r.expr, name); });
          logAdd('INFO', 'op', '删除函数', name);
          saveCfg();
          refreshFuncs();
        });
        chip.appendChild(t); chip.appendChild(x);
        funcListEl.appendChild(chip);
      });
    }

    function setFunc() {
      if (!calc) { showWarn('计算内核未加载。'); return; }
      var name = (funcNameEl ? funcNameEl.value : '').trim();
      var params = (funcParamsEl ? funcParamsEl.value : '').trim();
      var body = (funcBodyEl ? funcBodyEl.value : '').trim();
      if (!name) { showWarn('请先填写函数名。'); logAdd('WARN', 'runtime', '设置函数', '未填写函数名'); if (funcNameEl) funcNameEl.focus(); return; }
      if (!params) { showWarn('请填写参数（如 x 或 x,y）。'); logAdd('WARN', 'runtime', '设置函数', '函数 ' + name + ' 未填写参数'); if (funcParamsEl) funcParamsEl.focus(); return; }
      if (!body) { showWarn('请填写表达式。'); logAdd('WARN', 'runtime', '设置函数', '函数 ' + name + ' 未填写表达式'); if (funcBodyEl) funcBodyEl.focus(); return; }
      var sig = name + '(' + params + ')= ' + body;
      var st = calc.defineFunc({ NAME: name, PARAMS: params, BODY: body });
      if (st === 'badname') {
        showWarn('函数名无效：用单个字母（如 f、g），且不可与内置函数/常量同名。');
        logAdd('ERROR', 'runtime', '设置函数', '函数名「' + name + '」无效');
        funcNameEl.focus(); return;
      }
      if (st === 'badcycle') {
        showWarn('检测到循环依赖：函数 ' + name + ' 的定义会引用到自身，无法定义。');
        logAdd('ERROR', 'runtime', '设置函数', '函数 ' + sig + ' 存在循环依赖');
        return;
      }
      if (st !== 'ok') {
        showWarn('函数定义失败：请检查参数与表达式。');
        logAdd('ERROR', 'runtime', '设置函数', '函数 ' + sig + ' 定义失败');
        return;
      }
      showWarn('');
      logAdd('INFO', 'op', '设置函数', sig);
      saveCfg();
      if (funcBodyEl) funcBodyEl.value = '';
      refreshFuncs();
      if (funcNameEl) funcNameEl.focus();
    }

    function delFunc() {
      if (!calc) return;
      var name = (funcNameEl ? funcNameEl.value : '').trim();
      if (!name) { showWarn('请填写要删除的函数名，或用「清空全部」。'); logAdd('WARN', 'runtime', '删除函数', '未填写函数名'); if (funcNameEl) funcNameEl.focus(); return; }
      calc.deleteFunc({ NAME: name });
      showWarn('');
      histRemove(function (r) { return isDefFuncExpr(r.expr, name); });
      logAdd('INFO', 'op', '删除函数', name);
      saveCfg();
      refreshFuncs();
    }

    function clearFuncs() {
      if (!calc) return;
      calc.deleteFunc({ NAME: '*' });
      showWarn('');
      histRemove(function (r) { return /^定义\s/.test(String(r.expr == null ? '' : r.expr)); });
      logAdd('INFO', 'op', '清空函数', '清空全部函数');
      saveCfg();
      refreshFuncs();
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
          histAdd({ kind: 'calc', expr: raw, result: r, fill: raw, when: collectWhen(raw) });
          // 运行/错误日志：只依赖引擎结构化类型 lastKind 与结果值，不解析中文文案。
          // 引擎对无定义/定义域违规等一律返回 NaN 且 lastKind==='error'，无需正则匹配过程文本。
          var isErr = (kind === 'error' || r === 'NaN');
          if (isErr) {
            // 原因直接用引擎结果串，不解析过程文案（过程文本属自然语言，语种/措辞都可能变）。
            logAdd('ERROR', 'runtime', '计算', '表达式「' + raw + '」计算异常：结果 ' + r);
          } else {
            logAdd('INFO', 'op', '计算', raw + ' = ' + r);
          }
        }).catch(function (e) {
          // 异步拒绝不再静默：显式展示错误、复位结果并写审计日志
          var em = (e && e.message ? e.message : String(e));
          showWarn('计算出错：' + em);
          setText(resultEl, 'NaN');
          resultEl.style.color = 'var(--err)';
          logAdd('ERROR', 'runtime', '计算异常', '表达式「' + raw + '」抛出错误：' + em);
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

    // 复制：优先传统 execCommand（点击同步栈内执行），失败回退 Clipboard API（带 catch）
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
        if (ta.setSelectionRange) { ta.setSelectionRange(0, ta.value.length); }
        ok = document.execCommand('copy');
      } catch (e) { ok = false; }
      document.body.removeChild(ta);
      return ok;
    }
    function copyText(text, btn, label) {
      if (!text || text === '—') return;
      if (legacyCopy(text)) { flash(btn, '已复制', label); return; }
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
      flash(btn, '复制失败，请长按选择', label);
    }

    document.getElementById('go').addEventListener('click', run);
    document.getElementById('varSet').addEventListener('click', setVar);
    document.getElementById('varDel').addEventListener('click', delVar);
    document.getElementById('varClear').addEventListener('click', clearVars);
    if (document.getElementById('funcSet')) document.getElementById('funcSet').addEventListener('click', setFunc);
    if (document.getElementById('funcDel')) document.getElementById('funcDel').addEventListener('click', delFunc);
    if (document.getElementById('funcClear')) document.getElementById('funcClear').addEventListener('click', clearFuncs);
    // 回代用：把结果串里的「纯数值分数」转回小数（结果展示为分数，回代填入小数）。
    // 只转 p/q 且分子前不是 √（避免 √3/2 误转），避免动 π/2、下标等；无理数小数原样保留。
    function fractionToDecimal(s) {
      return String(s == null ? '' : s).replace(/(-?\d+)\s*\/\s*(\d+)/g, function (m, p, q, off, full) {
        // 分子前紧跟 √ 说明是 √3/2 这类根式分数，不转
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
      S.caretPos = S.caretEnd = r.length;
      if (typeof autoGrowExpr === 'function') autoGrowExpr();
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
    if (funcBodyEl) funcBodyEl.addEventListener('keydown', function (e) { if (e.key === 'Enter') setFunc(); });

    // ===== 内置小键盘 =====
    // 布局：固定 5 列，8 行 × 5 列 = 38 键；末行 ( ) 各跨 2 格、, 占 1 格填满。
    // ===== 计算页键位（与变量页同一形式：20 个半格列，每键占 2 格 = 1 键宽）=====
    //   1 2 3 4 5 6 7 8 9 0
    //   + − × ÷ ^ ( ) , . =
    //   x y z k π e ∞ √( || ?
    //   sin cos tan log   （← → ⌫ 在上方辅助行最右，清空已移除）
    // 单个键 → 配置（标签 / 插入串 / 光标偏移 / 样式 / 动作）
    // ===== 表达式框随内容自动长高 =====
    // 先收缩到 auto 再按 scrollHeight 撑开；超过上限（约 42vh）则固定高度并允许框内滚动。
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

    // 让原生光标保持可见：触屏点小键盘按钮后输入框可能失焦，光标随之消失。
    // 内置小键盘模式下 inputmode=none，focus() 不会弹软键盘，只把焦点（和光标）还给输入框。
    function ensureCalcCaretVisible() {
      if (S.calcImeMode) return;                       // 系统键盘模式交给 IME，不抢焦点
      if (document.activeElement === exprEl) return; // 已聚焦，光标本就在闪
      try {
        exprEl.focus();
        exprEl.setSelectionRange(S.caretPos, S.caretEnd);
      } catch (e) {}
    }

    // ===== 输入法与逻辑光标控制（与软件内一致）=====
    function syncCaret() {
      if (S.caretLock) return;
      try {
        var s = exprEl.selectionStart, e = exprEl.selectionEnd;
        if (s != null) { S.caretPos = s; S.caretEnd = e; }
      } catch (err) {}
    }
    function applyCaret(pos) {
      if (pos < 0) pos = 0;
      if (pos > exprEl.value.length) pos = exprEl.value.length;
      S.caretPos = S.caretEnd = pos;
      S.caretLock = true;
      try { exprEl.setSelectionRange(pos, pos); } catch (e) {}
      S.caretLock = false;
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
    
    function vvResetKb() { S.vvKbShown = false; }
    // 进入系统键盘模式的时刻，用于保护期
    // 键盘未弹出时的视口高度基准（取会话内最大值）
    function vvNoteImeEnter() { S.imeEnteredAt = Date.now(); S.vvKbShown = false; S.focusLostAt = 0; S.dismissTriggered = false; }
    function vvH() { var vv = window.visualViewport; return vv ? vv.height : window.innerHeight; }
    function vvSample() { var h = vvH(); if (!S.vvBaseH || h > S.vvBaseH) S.vvBaseH = h; }  // 只增不减
    // 判定键盘是否弹出：多信号 OR，覆盖 adjustResize / adjustPan / 旧内核。
    function vvKeyboardUp() {
      var vv = window.visualViewport;
      vvSample();
      var h = vvH();
      if (S.vvBaseH - h > 120) return true;                    // 相对基准变矮
      if (vv && vv.offsetTop > 80) return true;              // 页面被顶起（adjustPan）
      if (window.innerHeight - h > 120) return true;         // 兼容旧内核
      return false;
    }
    // 统一的「键盘已收起 → 结束输入」检查：事件与轮询都调用它。
    // 输入框首次失去焦点的时刻（输入法收起键常不派发 blur，用轮询 activeElement 兜底）
    // 标记：本次切回是「输入法收起」触发，禁止重新聚焦（否则又把键盘弹起）
    function endImeByDismiss() {
      S.dismissTriggered = true;                 // setImeMode(false) 里据此跳过 wasIme 重新聚焦
      if (S.calcImeMode) calcSetImeMode(false);
      if (S.varImeMode) varSetImeMode(false);
      S.dismissTriggered = false;
    }
    function vvCheckDismiss() {
      if (!S.calcImeMode && !S.varImeMode) return;
      if (Date.now() - S.imeEnteredAt < 400) return;          // 保护期
      var up = vvKeyboardUp();
      if (up) { S.vvKbShown = true; S.focusLostAt = 0; return; } // 键盘仍弹出
      // —— 信号 1：视口从弹出恢复到收起 ——
      if (S.vvKbShown) {
        S.vvKbShown = false;
        endImeByDismiss();
        return;
      }
      // —— 信号 2：焦点离开输入框并持续一段时间（输入法收起键常只让输入框失焦，视口未必变化）——
      var ae = document.activeElement;
      var inField = S.calcImeMode ? (ae === exprEl)
                  : isVarPadEl(ae);
      if (!inField) {
        if (!S.focusLostAt) S.focusLostAt = Date.now();
        else if (Date.now() - S.focusLostAt >= 600) {
          S.focusLostAt = 0;
          endImeByDismiss();
        }
      } else {
        S.focusLostAt = 0;
      }
    }
    (function () {
      vvSample();                                          // 加载时先采一次基准（键盘未弹出）
      var vv = window.visualViewport;
      if (vv) {
        vv.addEventListener('resize', function () {
          vvSample();
          if (vvKeyboardUp()) S.vvKbShown = true;
          vvCheckDismiss();
        });
        vv.addEventListener('scroll', vvCheckDismiss);
      }
      window.addEventListener('resize', function () { vvSample(); vvCheckDismiss(); });
      setInterval(vvCheckDismiss, 300);                    // 兜底轮询
    })();
    // 原生层（APK MainActivity）软键盘状态回调：最可靠的收起信号。
    // 键盘弹出 → true；用户点输入法收起键 → false。收到 false 且确曾弹出过，即结束输入。
    
    window.__nativeImeState = function (up) {
      up = !!up;
      if (up) { S.nativeImeWasUp = true; return; }
      if (!S.nativeImeWasUp) return;                         // 从未报过弹出，忽略（防初始化误判）
      if (!S.calcImeMode && !S.varImeMode) { S.nativeImeWasUp = false; return; }
      if (Date.now() - S.imeEnteredAt < 300) return;         // 保护期
      S.nativeImeWasUp = false;
      endImeByDismiss();
    };
    
    var calcPadModal = document.getElementById('calcPadModal');
    var calcPadIme = document.getElementById('calcPadIme');
    // 输入法按钮恒可见：是否用系统键盘交给用户决定，不再按 UA 隐藏（UA 伪装桌面会误伤有软键盘的设备）
    var calcPadClose = document.getElementById('calcPadClose');
    var calcPadSwitch = document.getElementById('calcPadSwitch');
    function openCalcPad() {
      if (!calcPadModal || S.calcImeMode) return;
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
      var wasIme = S.calcImeMode;              // 切换前状态：区分「从系统键盘切回」与「初始化」
      S.calcImeMode = !!on;
      if (S.calcImeMode) {
        vvNoteImeEnter();
        exprEl.removeAttribute('inputmode');   // 系统键盘模式：允许弹软键盘
        exprEl.removeAttribute('readonly');

        // 小键盘抽屉保持打开：系统软键盘是原生浮层，会直接盖在抽屉上；

        // 收起软键盘后抽屉自然露出，与变量页 varSetImeMode 行为一致。
        try { exprEl.focus(); } catch (e) {}
        // 切系统键盘后把逻辑光标写回，避免聚焦过程把光标重置
        try { exprEl.setSelectionRange(S.caretPos, S.caretEnd); } catch (e) {}
        setTimeout(function () {
          try {
            if (document.activeElement === exprEl &&
                (exprEl.selectionStart !== S.caretPos || exprEl.selectionEnd !== S.caretEnd)) {
              exprEl.setSelectionRange(S.caretPos, S.caretEnd);
            }
          } catch (e) {}
        }, 120);
      } else {
        // 从系统键盘切回：先用真实光标校正逻辑光标，再收起键盘
        try {
          if (document.activeElement === exprEl) {
            var s = exprEl.selectionStart, e2 = exprEl.selectionEnd;
            if (s != null) { S.caretPos = s; S.caretEnd = e2; }
          }
        } catch (e) {}
        exprEl.setAttribute('inputmode', 'none');   // 内置小键盘模式：可编辑（支持外设键盘）+ inputmode=none 阻止软键盘
        exprEl.removeAttribute('readonly');
        try { exprEl.blur(); } catch (e) {}
        // 从系统键盘切回（非初始化）：软键盘收起后重新聚焦，让原生光标接着显示
        // 但若本次是「输入法收起键」自动触发的切回，绝不能重新聚焦——否则又把系统键盘弹起，
        // 表现就是「收起了却没结束输入」。dismissTriggered 由 endImeByDismiss() 置位。
        if (wasIme && !S.dismissTriggered) setTimeout(function () {
          try {
            exprEl.focus();
            exprEl.setSelectionRange(S.caretPos, S.caretEnd);
          } catch (e) {}
        }, 180);
      }
      if (calcPadIme) {
        calcPadIme.textContent = S.calcImeMode ? '小键盘' : '输入法';
        if (S.calcImeMode) calcPadIme.classList.add('on');
        else calcPadIme.classList.remove('on');
      }
      if (calcPadSwitch) calcPadSwitch.hidden = !S.calcImeMode;
      syncInputUI();                          // 系统输入法开/关同步底部菜单
    }
    function hideIme() { if (S.calcImeMode) calcSetImeMode(false); }
    exprEl.addEventListener('click', function () { syncCaret(); openCalcPad(); });
    exprEl.addEventListener('input', function () { syncCaret(); autoGrowExpr(); });
    exprEl.addEventListener('keyup', syncCaret);
    autoGrowExpr();   // 初始高度（含 placeholder）
    window.addEventListener('resize', autoGrowExpr);   // 旋转屏幕后按新上限重算
    // 系统键盘模式下结束输入的判定：
    // 有软键盘的环境（APK）：失焦不结束，等输入法收起（VisualViewport 恢复）才结束；
    // 无软键盘的环境（桌面电脑）：vvKbShown 从未 true → 失焦即结束。
    exprEl.addEventListener('blur', function () {
      if (!S.calcImeMode) return;
      setTimeout(function () {
        if (!S.calcImeMode) return;
        if (Date.now() - S.imeEnteredAt < 500) return;   // 刚进入系统模式的保护期，跳过
        if (document.activeElement === exprEl) return; // 焦点已回来（点回输入框移动光标）
        // 失焦且焦点未回：输入法收起键常只 blur 不改视口，据此结束输入。
        // 无需再看 vvKbShown——视口收起有上面的 VV 检测并行处理，两者任一命中即可。
        calcSetImeMode(false);
      }, 320);
    });
    if (calcPadIme) calcPadIme.addEventListener('click', function () { calcSetImeMode(true); });
    if (calcPadClose) calcPadClose.addEventListener('click', closeCalcPad);
    if (calcPadSwitch) calcPadSwitch.addEventListener('click', function () {
      calcSetImeMode(false);
      openCalcPad();
    });

    // 计算页键盘上下文：插入/动作/按键统一交给 keypad.js
    var calcCtx = {
      el: function () { return exprEl; },
      caret: function () { return { start: S.caretPos, end: S.caretEnd }; },
      clamp: function (len) { if (S.caretPos > len) S.caretPos = S.caretEnd = len; },
      apply: function (pos) { applyCaret(pos); },
      hideIme: function () { hideIme(); },
      action: function (act) { keyAction(act); },
      insert: function (ins, caret) { insertText(ins, caret); },
      letterBtns: function () { return S.calcLetterBtns; },
      shiftBtn: function () { return calcShiftBtn; },
      shift: function () { return S.calcShift; }
    };
    function insertText(ins, caret) { KP.insert(calcCtx, ins, caret); }
    function keyAction(act) { KP.action(calcCtx, act); }

    // ===== 计算页「字母」布局（点击「字母」按钮后切换，按键同变量页）=====
    // false=算式键盘，true=字母键盘
    // 字母大写状态
    // 所有字母键（用于大小写切换刷新键面）
    var calcShiftBtn = null;          // 大写键按钮
    function calcRefreshShift() { KP.refreshShift(calcCtx); }
    // 创建一个计算页按键（含长按连发 + 滚动防误触），挂到 parent。
    // 输入统一由 click 负责（浏览器滚动时不派发 click，天然防误触）；
    // 数字/左右移动/删除按住 0.5 秒后连发；手指滑动超过阈值判定为滚动并取消输入。
    // k 支持：label/text（键面）、act（动作）、ins/caret（插入）、fire（自定义回调，优先）、
    //         repeatable（显式指定连发）、cls（样式）、ch（字母标识，用于大小写切换）。
    function calcMakeKey(parent, k) { return KP.makeKey(parent, k, calcCtx); }
    // 重建计算页小键盘：letter=false → 算式键盘（数字/运算符/函数），letter=true → 字母键盘（同变量页）
    function buildCalcLayout(letter) {
      var grid = document.getElementById('calcPadGrid');
      var aux = document.getElementById('calcPadAux');
      if (!grid) return;
      grid.innerHTML = '';
      if (aux) aux.innerHTML = '';
      S.calcLetterBtns = [];
      calcShiftBtn = null;
      if (letter) {
        // 字母布局：复用变量页 VAR_ROWS（数字行 / qwerty / asdfg / ⇧+zxcvbnm）
        VAR_ROWS.forEach(function (row, ri) {
          var col = row.col;
          row.items.forEach(function (it) {
            if (it === '@shift') {
              calcShiftBtn = calcMakeKey(grid, {
                text: '⇧', cls: 'shift', act: 'shift', repeatable: false,
                fire: function () { S.calcShift = !S.calcShift; calcRefreshShift(); }
              });
              calcShiftBtn.style.gridColumn = col + ' / span 3';
              calcShiftBtn.style.gridRow = String(ri + 1);
              col += 3;
              return;
            }
            var isLetter = /^[a-z]$/.test(it);
            var b = calcMakeKey(grid, {
              text: it, ch: isLetter ? it : null, repeatable: !isLetter,
              fire: function () { insertText(S.calcShift && isLetter ? it.toUpperCase() : it); }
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
            { text: '←', cls: 'ctrl', act: 'left', repeatable: true },
            { text: '→', cls: 'ctrl', act: 'right', repeatable: true },
            { text: '⌫', cls: 'ctrl', act: 'back', repeatable: true }
          ].forEach(function (c) { calcMakeKey(aux, c); });
        }
      } else {
        // 算式键盘：CALC_ROWS 多行（每行键数可不同）
        CALC_ROWS.forEach(function (row, ri) {
          // 每行按键均分 20 个半格列：能整除则等宽（如 10 键×2、4 键×5），
          // 不能整除时前 remainder 个键各多占 1 格，保证整行刚好铺满、不留空。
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
      if (S.calcImeMode) calcSetImeMode(false);   // 先退回内置小键盘模式
      S.calcLetterMode = !S.calcLetterMode;
      S.calcShift = false;
      buildCalcLayout(S.calcLetterMode);
      calcPadLetter.textContent = S.calcLetterMode ? '算式' : '字母';
      if (S.calcLetterMode) calcPadLetter.classList.add('on');
      else calcPadLetter.classList.remove('on');
    });
    // 初始：内置小键盘模式（表达式框 inputmode=none，点它不弹系统键盘）
    calcSetImeMode(false);

    // ===== 变量设置页内置小键盘 =====
    // 只含：字母 a-z、数字 0-9、小数点/负号/?，以及 ← → 移动、删除（clear 动作已不再使用）。
    // 作用于「当前聚焦的输入框」（varName 或 varVal），用独立逻辑光标，不与计算页 exprEl 混用。
    S.varActive = varValEl;
    function varCurrentEl() {
      // 优先取当前真实聚焦的输入框（每次按键动态读，避免 focus 事件在个别环境不派发）
      try {
        var ae = document.activeElement;
        if (isVarPadEl(ae)) { if (ae !== S.varActive) { S.varActive = ae; S.varCaret = S.varCaretEnd = ae.value.length; } return ae; }
      } catch (e) {}
      return S.varActive || varNameEl;
    }
    function varSyncCaret() {
      if (S.varCaretLock) return;
      try {
        var el = varCurrentEl(), s = el.selectionStart, e = el.selectionEnd;
        if (s != null) { S.varCaret = s; S.varCaretEnd = e; }
      } catch (err) {}
    }
    // 让变量框原生光标保持可见（同计算页：触屏点按键后主动把焦点还给输入框）
    function ensureVarCaretVisible() {
      if (S.varImeMode) return;
      var el = varCurrentEl();
      if (!el || document.activeElement === el) return;
      try {
        el.focus();
        el.setSelectionRange(S.varCaret, S.varCaretEnd);
      } catch (e) {}
    }
    function varApplyCaret(pos) {
      var el = varCurrentEl();
      if (pos < 0) pos = 0;
      if (pos > el.value.length) pos = el.value.length;
      S.varCaret = S.varCaretEnd = pos;
      S.varCaretLock = true;
      try { el.setSelectionRange(pos, pos); } catch (e) {}
      S.varCaretLock = false;
      ensureVarCaretVisible();   // 触屏操作后让原生光标保持可见
    }
    // 点击哪个输入框，键盘就作用于哪个；聚焦时同步其真实光标
    function varBindFocus(el) {
      // focus 里不同步光标：Android WebView 刚 focus 时 selectionStart 常为 0，
      // 一同步就把逻辑光标拉回开头（表现为「点小键盘后光标跑到最前」）。
      // 真实位置交给随后的 click / input / keyup 来校。
      el.addEventListener('focus', function () { S.varActive = el; });
      el.addEventListener('click', function () {
        S.varActive = el; varSyncCaret();
        varPadTarget.textContent = varPadLabel(el);
        openVarPad();
      });
      el.addEventListener('touchstart', function () { S.varActive = el; }, { passive: true });
      el.addEventListener('input', varSyncCaret);
      el.addEventListener('keyup', varSyncCaret);
      // 系统输入法模式下结束输入的判定：
      // 有软键盘的环境：失焦不结束，等输入法收起（VisualViewport 恢复）才结束；
      // 无软键盘的环境（桌面电脑）：vvKbShown 从未 true → 失焦即结束。
      el.addEventListener('blur', function () {
        if (!S.varImeMode) return;
        setTimeout(function () {
          if (!S.varImeMode) return;                       // 期间已切回，不再重复
          if (Date.now() - S.imeEnteredAt < 500) return;   // 刚进入系统模式的保护期，跳过
          var ae = document.activeElement;
          if (isVarPadEl(ae)) return;  // 焦点已回到某个输入框
          // 失焦且焦点未回：输入法收起键常只 blur 不改视口，据此结束输入。
          varSetImeMode(false);
        }, 320);
      });
    }
    // ===== 变量页两种输入方式 =====
    // 默认「内置小键盘」：输入框 inputmode=none（阻止软键盘、允许外设键盘），点它聚焦并定位光标，
    // 同时从底部滑出小键盘抽屉；抽屉标题栏的「输入法」切到系统键盘（移除 inputmode
    // + 聚焦 → 弹 IME）并收起抽屉，表单处出现可点的回切提示。
    
    var varPadModal = document.getElementById('varPadModal');
    var varPadTarget = document.getElementById('varPadTarget');
    var varPadIme = document.getElementById('varPadIme');
    // 输入法按钮恒可见：是否用系统键盘交给用户决定，不再按 UA 隐藏（UA 伪装桌面会误伤有软键盘的设备）
    var varPadClose = document.getElementById('varPadClose');
    var varPadSwitch = document.getElementById('varPadSwitch');
    function openVarPad() {
      if (!varPadModal || S.varImeMode) return;      // 系统键盘模式下不弹抽屉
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
    function varSetImeMode(on) {
      var el = varCurrentEl();
      var wasIme = S.varImeMode;                // 区分「从系统键盘切回」与「初始化」
      S.varImeMode = !!on;
      if (S.varImeMode) vvNoteImeEnter();
      varPadEls.forEach(function (x) {
        if (S.varImeMode) { x.removeAttribute('inputmode'); x.removeAttribute('readonly'); }
        else { x.setAttribute('inputmode', 'none'); x.removeAttribute('readonly'); }
      });
      if (varPadSwitch) { if (S.varImeMode) varPadSwitch.hidden = false; else varPadSwitch.hidden = true; }
      if (S.varImeMode) {
        try { el.focus(); } catch (e) {}
        // focus 后把逻辑光标写回，避免打的字插到最前面。键盘弹出过程可能再次重置，故补一次延迟写。
        try { el.setSelectionRange(S.varCaret, S.varCaretEnd); } catch (e) {}
        setTimeout(function () {
          try {
            if (document.activeElement === el &&
                (el.selectionStart !== S.varCaret || el.selectionEnd !== S.varCaretEnd)) {
              el.setSelectionRange(S.varCaret, S.varCaretEnd);
            }
          } catch (e) {}
        }, 120);
      } else {
        // 从系统键盘切回：先用真实光标校正逻辑光标，再 blur
        try {
          if (document.activeElement === el) {
            var s = el.selectionStart, e2 = el.selectionEnd;
            if (s != null) { S.varCaret = s; S.varCaretEnd = e2; }
          }
        } catch (e) {}
        try { el.blur(); } catch (e) {}
        // 从系统键盘切回（非初始化）：软键盘收起后重新聚焦，让原生光标接着显示
        // 输入法收起键自动触发的切回不重新聚焦，否则键盘又被弹起。
        if (wasIme && !S.dismissTriggered) setTimeout(function () {
          try {
            el.focus();
            el.setSelectionRange(S.varCaret, S.varCaretEnd);
          } catch (e) {}
        }, 180);
      }
      syncInputUI();                              // 系统输入法开/关同步底部菜单
    }
    // 点小键盘时收起系统输入法：系统模式下先切回内置模式，再 blur。
    // 之前在这里 focus() 输入框，Android 上会先拉起软键盘、再因按钮夺走焦点而收起，
    // 表现为「弹一下又消失」，且顺带把逻辑光标打乱。
    function varHideIme() {
      if (S.varImeMode) { varSetImeMode(false); return; }
      // 内置小键盘模式：输入框 inputmode=none 已阻止软键盘，无需 blur；
      // 保留焦点以支持外设键盘继续输入。
    }
    varPadEls.forEach(varBindFocus);
    // 变量页键盘上下文：与计算页共用 keypad.js，只换目标输入框/光标状态
    var varCtx = {
      el: function () { return varCurrentEl(); },
      caret: function () { return { start: S.varCaret, end: S.varCaretEnd }; },
      clamp: function (len) { if (S.varCaret > len) S.varCaret = S.varCaretEnd = len; },
      apply: function (pos) { varApplyCaret(pos); },
      hideIme: function () { varHideIme(); },
      action: function (act) { varKeyAction(act); },
      insert: function (ins, caret) { varInsert(ins, caret); },
      letterBtns: function () { return S.varLetterBtns; },
      shiftBtn: function () { return varShiftBtn; },
      shift: function () { return S.varShift; }
    };
    function varInsert(ins, caret) { KP.insert(varCtx, ins, caret); }
    function varKeyAction(act) { KP.action(varCtx, act); }

    // ===== 键位布局（严格按指定格式）=====
    // 网格切成 20 个「半格」列：字母/数字键各占 2 格（= 1 个键宽），
    // 最左边每多 1 个空格就右移 1 格（半个键宽）。
    //   1 2 3 4 5 6 7 8 9 0
    //   q w e r t y u i o p
    //    a s d f g h j k l
    //   [大写] z x c v b n m
    // 「大写」键宽 1.5 个字母键（3 格）：空心 ⇧ 表示当前是小写，点一下切大写，
    // 键面变实心 ⬆（再点切回小写）；字母键面同步在 a / A 之间切换，输入同步。
    
    // 「名称」输入框专用：纯字母简洁版（无数字行），三行 qwerty / asdfg / ⇧+zxcvbnm
    // 「数值或算式」输入框专用：与计算页同源的完整算式键盘（CALC_ROWS，含 x y z k ? 与全部符号）
    var varGrid = document.getElementById('varKeypadGrid');
    var varAux = document.getElementById('varPadAux');
    
    var varShiftBtn = null;
    function varRefreshShift() { KP.refreshShift(varCtx); }
    if (varGrid) {
      function varMakeKey(parent, cfg) { return KP.makeKey(parent, cfg, varCtx); }

      // 按输入目标构建键面：
      //   name  → 纯字母简洁版（VarLetter + 大写键 + 辅助行 . ? ← → ⌫）
      //   value → 与计算页相同的算式键盘（CALC_ROWS + 辅助行 ← → ⌫）
      var varKbMode = '';   // 当前已构建的布局，避免重复重建
      function buildVarKeypad(mode) {
        if (!varGrid || varKbMode === mode) return;
        varKbMode = mode;
        varGrid.innerHTML = '';
        if (varAux) varAux.innerHTML = '';
        S.varLetterBtns = [];
        varShiftBtn = null;
        S.varShift = false;
        if (mode === 'name' || mode === 'params') {
          // ===== 名称/参数：纯字母简洁版（无数字行）；参数模式末行末尾多一个逗号键 =====
          VAR_LETTER_ROWS.forEach(function (row, ri) {
            var col = row.col;
            row.items.forEach(function (it) {
              if (it === '@shift') {
                varShiftBtn = varMakeKey(varGrid, {
                  text: '⇧', cls: 'shift', col: col, span: 3, row: ri + 1, act: 'shift',
                  fire: function () { S.varShift = !S.varShift; varRefreshShift(); }
                });
                col += 3;
                return;
              }
              var isLetter = /^[a-z]$/.test(it);
              varMakeKey(varGrid, {
                text: it, col: col, span: 2, row: ri + 1,
                ch: isLetter ? it : null,
                repeatable: !isLetter,
                fire: function () { varInsert(S.varShift && isLetter ? it.toUpperCase() : it); }
              });
              col += 2;
            });
            // 参数键盘：大小写行（⇧ zxcvbnm）最右边追加逗号键
            if (mode === 'params' && ri === VAR_LETTER_ROWS.length - 1) {
              varMakeKey(varGrid, {
                text: ',', col: col, span: 2, row: ri + 1,
                repeatable: false,
                fire: function () { varInsert(','); }
              });
            }
          });
          varRefreshShift();
          if (varAux) {
            [
              { text: '.', fire: function () { varInsert('.'); } },
              { text: '?', fire: function () { varInsert('?'); } },
              { text: '←', cls: 'ctrl', act: 'left', fire: function () { varKeyAction('left'); }, repeatable: true },
              { text: '→', cls: 'ctrl', act: 'right', fire: function () { varKeyAction('right'); }, repeatable: true },
              { text: '⌫', cls: 'ctrl', act: 'back', fire: function () { varKeyAction('back'); }, repeatable: true }
            ].forEach(function (c) { varMakeKey(varAux, c); });
          }
        } else {
          // ===== 数值/算式：与计算页完全同源的 CALC_ROWS（含字母与全部符号）=====
          // 直接复用 CALC_ROWS：以后计算页增删按键，这里自动同步，不再维护单独的删减版。
          CALC_ROWS.forEach(function (row, ri) {
            // 每行按键均分 20 个半格列，不能整除时前 remainder 个键各多占 1 格。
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
      varPadEls.forEach(function (el) {
        el.addEventListener('click', function () {
          buildVarKeypad(varPadMode(el));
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
    // 两页的 6 个开关函数在状态变化后都调用它，保证菜单与「是否正在输入」始终一致。
    function syncInputUI() {
      var inInput = !!(S.calcImeMode || S.varImeMode ||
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
      // hash 路由：把当前页写进 URL，刷新后能停在本页而非回主页。
      // 用 replaceState 避免 tab 切换把每一页都塞进浏览历史（后退键语义保持正常）。
      try {
        var h = '#home';
        if (isCalc) h = '#calc'; else if (isVar) h = '#var'; else if (isHist) h = '#hist'; else if (isLog) h = '#log';
        if (window.location.hash !== h) window.history.replaceState(null, '', window.location.pathname + window.location.search + h);
      } catch (e) {}
      window.scrollTo(0, 0);
    }
    if (tabHome) tabHome.addEventListener('click', function () { closeVarPad(); closeCalcPad(); showPage('home'); });
    if (tabCalc) tabCalc.addEventListener('click', function () { resetHistSelect(); closeVarPad(); showPage('calc'); });
    if (tabVar) tabVar.addEventListener('click', function () { resetHistSelect(); closeCalcPad(); showPage('var'); });
    if (tabHist) tabHist.addEventListener('click', function () { closeVarPad(); closeCalcPad(); showPage('hist'); });
    if (tabLog) tabLog.addEventListener('click', function () { resetHistSelect(); closeVarPad(); closeCalcPad(); showPage('log'); });
    // 删除按钮：点击进入多选（变「确定」），再点删除选中项
    var histDeleteBtn = document.getElementById('histDelete');
    if (histDeleteBtn) histDeleteBtn.addEventListener('click', function () {
      if (!S.histSelectMode) {
        var arr = histLoad();
        if (!arr.length) { flashTab('暂无记录'); return; }
        S.histSelectMode = true;
        S.histSelected = {};
        histDeleteBtn.textContent = '确定';
        histDeleteBtn.classList.add('confirming');
        renderHist();
        return;
      }
      var sel = S.histSelected;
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
    
    if (histClearBtn) histClearBtn.addEventListener('click', function () {
      // 两段式确认，不依赖 window.confirm
      if (!S.histClearArmed) {
        S.histClearArmed = true;
        histClearBtn.textContent = '⚠ 再点一次确认';
        histClearBtn.classList.add('armed');
        if (S.histClearTimer) clearTimeout(S.histClearTimer);
        S.histClearTimer = setTimeout(function () {
          S.histClearArmed = false;
          histClearBtn.textContent = '清空历史';
          histClearBtn.classList.remove('armed');
        }, 4000);
        return;
      }
      if (S.histClearTimer) clearTimeout(S.histClearTimer);
      S.histClearArmed = false;
      histClearBtn.textContent = '清空历史';
      histClearBtn.classList.remove('armed');
      resetHistSelect();
      histSave([]);
      renderHist();
      logAdd('INFO', 'op', '清空历史', '清空全部历史记录');
      flashTab('历史已清空');
    });
    renderHist();

    // 日志页：筛选 / 导出（日志只读，不提供删除与清空）
    var logFiltersEl = document.getElementById('logFilters');
    if (logFiltersEl) logFiltersEl.addEventListener('click', function (e) {
      var b = e.target.closest('.log-filter');
      if (!b) return;
      S.logFilter = b.getAttribute('data-lv') || 'all';
      Array.prototype.forEach.call(logFiltersEl.querySelectorAll('.log-filter'), function (x) {
        x.classList.toggle('active', x === b);
      });
      renderLog();
    });
    var logScopeEl = document.getElementById('logScope');
    if (logScopeEl) logScopeEl.addEventListener('click', function (e) {
      var b = e.target.closest('.log-scopebtn');
      if (!b) return;
      S.logScope = b.getAttribute('data-scope') || 'session';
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

    // 功能说明弹层（打开时锁定背景滚动，避免滑动穿透到主界面）
    var helpModal = document.getElementById('helpModal');
    
    // 同时打开多个浮层（帮助/小键盘）时，引用计数避免提前解锁
    function lockBodyScroll() {
      if (S.bodyLockCount++ > 0) return;   // 已锁，仅累加
      S.helpScrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
      var b = document.body;
      b.style.position = 'fixed';
      b.style.top = (-S.helpScrollY) + 'px';
      b.style.left = '0';
      b.style.right = '0';
      b.style.width = '100%';
    }
    function unlockBodyScroll() {
      if (S.bodyLockCount === 0) return;
      if (--S.bodyLockCount > 0) return;   // 还有其他浮层，保持锁
      var b = document.body;
      b.style.position = ''; b.style.top = ''; b.style.left = '';
      b.style.right = ''; b.style.width = '';
      window.scrollTo(0, S.helpScrollY);
    }
    function openHelp() { if (helpModal) { helpModal.classList.add('show'); lockBodyScroll(); } }
    function closeHelp() { if (helpModal) { helpModal.classList.remove('show'); unlockBodyScroll(); } }
    var helpBtn = document.getElementById('helpBtn');
    var helpClose = document.getElementById('helpClose');
    if (helpBtn) helpBtn.addEventListener('click', openHelp);
    if (helpClose) helpClose.addEventListener('click', closeHelp);
    // 校验入口固定指向 GitHub Releases 上的在线校验页（地址见顶层 CONFIG）
    var VERIFY_URL = CONFIG.RELEASE_BASE + 'v' + CONFIG.VERSION + '/verify.json';
    var oobLinkInline = document.getElementById('oobLinkInline');
    if (oobLinkInline) { oobLinkInline.setAttribute('href', VERIFY_URL); oobLinkInline.style.visibility = 'visible'; }
    var oobBtn = document.getElementById('oobOpenBtn');
    if (oobBtn) oobBtn.addEventListener('click', function () {
      window.open(VERIFY_URL, '_blank', 'noopener');
    });
    // 下载源统一改为个人网页的 calc/app/ 直链目录：APK、Windows 引导安装器、
    // 安装器的 manifest + 32 个分片都在同一目录。固定版本 26.3.1（与该目录资源一致，
    // 不再依赖滞后的 CONFIG.VERSION）。
    var DL_BASE = 'https://shenzn.de5.net/calc/app/';
    var DL_VER = '26.3.1';
    var APK_URL = DL_BASE + 'ExprCalc_' + DL_VER + '.apk';
    // Windows 小的在线安装器(约5MB)：双击后从同目录下载分片、逐片校验、拼接、整体校验后静默安装
    var EXE_URL = DL_BASE + 'ExprCalc-Setup-Bootstrap.exe';
    // 26.2.3：下载名与物理文件均为带版本号命名
    function __dl(url, fileName) {
      var a = document.createElement('a');
      a.href = url; a.download = fileName; a.rel = 'noopener';
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
    }
    var apkDownloadBtn = document.getElementById('apkDownloadBtn');
    if (apkDownloadBtn) apkDownloadBtn.addEventListener('click', function () {
      __dl(APK_URL, 'ExprCalc_' + DL_VER + '.apk');
    });
    var exeDownloadBtn = document.getElementById('exeDownloadBtn');
    if (exeDownloadBtn) exeDownloadBtn.addEventListener('click', function () {
      __dl(EXE_URL, 'ExprCalc-Setup-Bootstrap.exe');
    });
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
      if (e.key === 'Escape') closeVarPad();
    });

    if (!calc) { showWarn('计算内核 ExprCalc.js 未加载，请确认文件与本页面在同一目录。'); logAdd('FATAL', 'runtime', '启动', '计算内核未加载：核心计算模块不可用，全部计算功能停止'); }
    else logAdd('INFO', 'runtime', '启动', '应用启动，计算内核就绪');
    restoreCfg();
    refreshVars();
    refreshFuncs();
    hideIme();

    // ===== hash 路由启动：刷新后停回上次所在页 =====
    var VALID_PAGES = ['home', 'calc', 'var', 'hist', 'log'];
    function pageFromHash() {
      var h = (window.location.hash || '').replace(/^#/, '');
      return VALID_PAGES.indexOf(h) >= 0 ? h : 'home';
    }
    window.addEventListener('hashchange', function () { showPage(pageFromHash()); });
    var startPage = pageFromHash();
    if (startPage !== 'home') showPage(startPage);
  })();

  // ===== 安装包完整性状态徽章（APK 原生层回调；纯网页环境无签名，保持接口兼容）=====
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
