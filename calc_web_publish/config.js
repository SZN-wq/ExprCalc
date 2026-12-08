/* ExprCalc 网页版 - 纯配置/常量集中地（原属 app.js IIFE，原样搬出） */
(function () {
  var CONFIG = {
      VERSION: '26.3.1',
      TZ: '+0800', // 日志导出的固定时区标识（浏览器本地时间按此时区标注）
      RELEASE_BASE: 'https://github.com/SZN-wq/calculator/releases/download/'
    };
  var SAMPLES = [
      '2+3*4', '√(16)', '|3-7|', '2*x = 10', 'x^2 - 4 = 0',
      'x+y=3, 2*x-y=0', '?^2 > 4', 'x^2≤1, x≥0', 'sin(?)=0.5', '3π',
      'log(100)', 'log(8,2)'
    ];
  var HIST_KEY = 'calculator.history.v1';
  var HIST_MAX = 200;
  var LOG_KEY = 'calculator.log.v1';
  var LOG_MAX = 500;
  var CFG_KEY = 'calculator.config.v1'; // Issue6：函数/变量配置持久化键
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
  var DEDUP = { go:1, varSet:1, varDel:1, varClear:1, histDelete:1, histClear:1,
                  logExport:1, homeUpdateApp:1, homeUpdateRes:1 };
  var CALC_ROWS = [
      ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
      ['+', '−', '×', '÷', '^', '(', ')', ',', '.', '='],
      ['x', 'y', 'z', 'k', 'π', 'e', '∞', '√(', '||', '?'],
      ['sin', 'cos', 'tan', 'log', '⌈⌉', '⌊⌋'],
      ['E(', 'SCR(', '<', '>', '≤', '≥', '≠'],
      ['∧', '∨', '∪', '∩', ';', '%', '°']
    ];
  var VAR_ROWS = [
      { items: '1234567890'.split(''), col: 1 },                // 数字行，贴左
      { items: 'qwertyuiop'.split(''), col: 1 },                // 第一排字母，贴左
      { items: 'asdfghjkl'.split(''), col: 2 },                 // 前空 1 格 → 右移半键
      { items: ['@shift'].concat('zxcvbnm'.split('')), col: 1 }  // 大写键 1.5 键 + z..m
    ];
  var VAR_LETTER_ROWS = [
      { items: 'qwertyuiop'.split(''), col: 1 },
      { items: 'asdfghjkl'.split(''), col: 2 },
      { items: ['@shift'].concat('zxcvbnm'.split('')), col: 1 }
    ];
  var VAR_VALUE_ROWS = [
      ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
      ['+', '−', '×', '÷', '^', '(', ')', ',', '.', '='],
      ['π', 'e', '∞', '√(', '||'],
      ['sin', 'cos', 'tan', 'log']
    ];

  window.CALC_CONST = {
    CONFIG: CONFIG,
    SAMPLES: SAMPLES,
    HIST_KEY: HIST_KEY,
    HIST_MAX: HIST_MAX,
    LOG_KEY: LOG_KEY,
    LOG_MAX: LOG_MAX,
    CFG_KEY: CFG_KEY,
    ID_LABEL: ID_LABEL,
    DEDUP: DEDUP,
    CALC_ROWS: CALC_ROWS,
    VAR_ROWS: VAR_ROWS,
    VAR_LETTER_ROWS: VAR_LETTER_ROWS,
    VAR_VALUE_ROWS: VAR_VALUE_ROWS,
  };
})();
