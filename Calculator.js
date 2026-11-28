(function (Scratch) {
  'use strict';

  // ===== 语言（中文 / English）=====
  // 积木文案跟随编辑器 locale：中文环境显示中文，其余显示英文。
  // 沙盒化扩展（Web Worker）常拿不到 Scratch.vm / navigator，此时 locale 为空 →
  // 自动采用「中文（English）」双语对照文案，让中英文用户都能读懂，无需手动选择语言。
  // getInfo() 会在语言切换时被重新调用，因此每次都重新读取当前 locale。
  const isChineseLocale = (loc) => {
    const s = String(loc == null ? '' : loc).toLowerCase();
    return s === 'zh' || s === 'zh-cn' || s === 'zh-tw' || s.indexOf('zh-') === 0 || s.indexOf('zh_') === 0;
  };

  function currentLocale() {
    try {
      const vm = (typeof Scratch !== 'undefined' && Scratch.vm) || null;
      if (vm && typeof vm.getLocale === 'function') {
        const loc = String(vm.getLocale() || '');
        if (loc) return loc;
      }
    } catch (e) { /* 取不到就退回 navigator */ }
    try {
      if (typeof navigator !== 'undefined' && navigator.language) return String(navigator.language);
    } catch (e) { /* ignore */ }
    return '';
  }

  /**
   * 按当前语言挑选积木文案，共三种情形：
   *   · 能获取到 locale 且为中文 → zh（中文）
   *   · 能获取到 locale 且非中文 → en（英文）
   *   · locale 拿不到（空串，沙盒化扩展常见）→ bi，即「中文（English）」双语对照形式
   * bi 由每个调用点显式给出，不能简单地把 zh/en 拼起来：文案里带 [占位符]，
   * 直接拼接会让同一占位符出现两次，Scratch 会渲染成两个参数框而报错。
   * 未提供 bi 时，退化成 zh（en）拼接（仅适用于不含占位符的文案，如扩展名）。
   */
  function t(zh, en, bi) {
    const loc = currentLocale();
    if (!loc) return bi || (zh + '（' + en + '）');
    return isChineseLocale(loc) ? zh : en;
  }

  // ===== 结果值里的「无语言」符号 =====
  // 返回值不跟随 locale：解集里的自然语言词一律改用数学符号，
  // 于是既没有中/英/双语差异，也不会像英文单词那样在回代时被当成未定义标识符。
  // 输出统一用下面的规范写法；同类语义的其它符号写法由 OR_WRITES / AND_WRITES 一并识别。
  const SYM_EMPTY = '∅';     // 无解 / 空集
  const SYM_ALL   = ' ∈ ℝ';  // 为任意实数（前缀接变量名 → ? ∈ ℝ）
  const SYM_OR    = ' ∨ ';   // 或：单变量多段解集的析取（规范输出）
  const SYM_AND   = ' ∧ ';   // 且：多变量逐变量范围的合取（规范输出）

  // 「或」「且」的等价符号写法全部保留：输入 / 回代一律认，语义相同。
  //   · 或：∨（逻辑或）、∪（并集）、;（引擎里多组解的分隔，天然是「或」）
  //   · 且：∧（逻辑且）、∩（交集）
  //   · ,（逗号）不列入识别：它是引擎原生的「且」——不等式组求交 / 方程组联立都靠它，
  //     短路回显会破坏 x+y=3,2*x-y=0 这类正常求解，因此照常进入解析。
  const OR_WRITES  = ['∨', '∪', ';'];
  const AND_WRITES = ['∧', '∩'];

  /**
   * 算式求值：仅支持 + - * / 与括号（以及一元负号、小数、科学计数法）。
   * 不使用 eval —— 自带 词法分析 + 递归下降 解析器，任何非法输入都转为 NaN，
   * 不会执行任意代码、不会抛未捕获异常。
   *
   * 同步支持中文全角符号：（）×÷＋－ 会被归一化为半角后再解析。
   * 中括号 [] 与 大括号 {}（含全角 ［］ ｛｝）视为与 () 等价的分组符号，
   * 在归一化阶段统一转为 ()，因此三种括号可自由嵌套。
   *
   * 隐式乘法：相邻因子之间可省略 *，词法阶段自动补齐（见 insertImplicitMul）：
   *   2x → 2*x、2(x+1) → 2*(x+1)、(x+1)(x-1) → (x+1)*(x-1)、
   *   3π → 3*π、2sin(π/2) → 2*sin(π/2)、x y → x*y、2? → 2*?。
   *   连续字母按单字母未知数逐个拆开：xy → x*y、2xy → 2*x*y、xyz → x*y*z。
   *   函数名 / 多字母常量别名（sin cos tan sqrt abs pi inf）由 isReservedId() 整体保留，
   *   函数名后紧跟 ( 仍是函数调用（sin(x) 不变）；科学计数法 1e3 已是单个数字，不受影响。
   *
   * 函数调用：√(表达式) 求平方根（如 √(9)=3），|式子| 求绝对值（如 |-3|=3）；
   * 旧写法 sqrt(...) / abs(...) 完全兼容，两种记法可混用（输入侧归一化、输出侧统一显示为数学符号）。
   * 函数表注册在 FUNCTIONS，新增函数（如 sin / cos / tan）只要登记一行即可被解析。三角函数使用弧度。
   *
   * 常量：π / e / ∞（别名 pi / inf）直接作为数值参与运算，例如 2*π、e^2、1/∞。
   * 未知数：只支持 [a-d f-z A-Z] 的单字母 + ? 求解占位符；小写 e 已被常量 /
   *   科学计数法指数占用，不作未知数（大写 E 仍是未知数）。连续字母按隐式乘法拆开，
   *   故 xy 是 x*y 而非一个叫「xy」的变量。算式里的标识符先按常量、再按未知数（变量）
   *   解析，例如 2*x（x 由「设置未知数」积木赋值，该积木只接受上述合法单字母名）。
   *   函数名「只在后方有括号时」才当作函数，否则同名标识符会退化为常量 / 未知数（见 parseFactor）。
   *
   * 变量管理三件套：设置未知数（setUnknown）写入、查询变量（getUnknown）读回、
   *   删除变量（deleteUnknown）移除，三者共用 isUnknownName() 的合法名校验
   *   （只认 [a-d f-z A-Z] 单字母与 ?）。查询返回该变量当前数值（未设置 / 非法名返回空串），
   *   可直接回接「计算」或「转成布尔值」；删除只动 unknowns，不碰「过程 / 结果」的计算状态。
   *   两者都支持 NAME 填 * / all / 全部 表示「全部变量」：查询得到按名字排序的
   *   x=5, y=3 清单（一个都没有则 ∅），删除清空全部。空串不算通配，避免误清空。
   *
   * 未知数有两种状态：
   *   ① 已被「设置未知数」赋过值 → 按该数值代入（保持原样）。
   *   ② 未被赋值 → 按「整式」或「方程」处理：
   *      · 整式（无 =）：符号化简并按降序排列，以字符串返回，如 x + 2*x + 3*x^2 → 3*x^2 + 3*x；
   *        仅支持 + - * /(除以常量) ^(非负整数次幂) 与常量/未知数；变量作函数参数、含根号
   *        或变量相除等则非整式，返回 NaN。
   *      · 方程（含 =）：以该未知数为目标数值求解，列出所有解，结果以「变量=值」形式返回，
   *        如 2*? = 10 → '?=5'，2*x = 10 → 'x=5'，x^2 = 4 → 'x=2,x=-2'（全部根）。
   * 解方程（? 或未赋值未知数）：等式中若出现 ? 则以 ? 为求解目标（单变量牛顿法 + 二分兜底），
   * 也可直接写未赋值的命名未知数（如 2*x = 10 → 'x=5'）。多个未知数用逗号分隔组成方程组，
   * 如 x+y=3, 2*x-y=0 → 'x=1,y=2'；方程组若有多个解，用分号 ; 区隔，如 'x=1,y=2;x=3,y=4'。
   * 方程个数须等于未知数个数，否则无法唯一解（NaN）。
   * 三角方程（如 sin(?)=0.5、cos(2*x)=0、tan(?)=1）采用「符号通解」：
   *   先识别 func(线性表达式) = 常数 的形式，再做反三角函数 + 周期推导，
   *   返回带整数参数 k 的通解（即所有周期解），如 sin(?)=0.5 → '? = π/6 + 2kπ ; ? = 5π/6 + 2kπ'。
   *   仅支持单未知数单方程、且三角函数内部为「未知数的一次式（可含 π/e/数值常量）」，
   *   其余超越/混合情形退回数值法（只给部分实根）。
   * 不等式（< > <= >= !=，以及全角 ＜ ＞ ≤ ≦ ≥ ≧ ≠）：单未知数时求「解集区间」，
   *   支持单个不等式、连不等式（1 < ? < 5）、逗号分隔的不等式组（求交集），
   *   结果用 > ≥ < ≤ 表示，如 ? > 1 → '? > 1'，?^2 <= 4 → '-2 ≤ ? ≤ 2'，
   *   ?^2 > 4 → '? < -2 ∨ ? > 2'，恒真 → '? ∈ ℝ'，无解 → '∅'。
   *   特殊退化：解集收缩为单点时用「? = 值」表示，如 ?^2 <= 0 或 0 ≤ ? ≤ 0 → '? = 0'（不写成 0 ≤ ? ≤ 0）。
   *   含 sqrt 的不等式会自动补上「定义域边界」作为临界点（√(?) ≤ 3 → '0 ≤ ? ≤ 9'，不再把 ?<0 算进去）。
   *   含三角函数的不等式有无限多个周期区间，暂不支持（NaN）。
   *   含未赋值变量的函数式（如 |x|、sin(x)）不是整式：返回规范化后的原式（显示为 |x| 等），不再一律 NaN。
   * 多未知数不等式（组）：输出「逐变量范围」的三角分解，外层变量常数区间、内层变量边界可依赖外层，
   *   变量之间用「∧」连接（与单变量多区间的「∨」语义不同），如
   *   x^2+y^2 ≤ 1, x ≥ 0, y ≥ 0 → '0 ≤ x ≤ 1 ∧ 0 ≤ y ≤ √(1 - x^2)'；
   *   x+y ≤ 1, x ≥ 0, y ≥ 0 → '0 ≤ x ≤ 1 ∧ 0 ≤ y ≤ 1 - x'；
   *   x^2+y^2 ≤ 0 → 'x = 0 ∧ y = 0'（退化单点沿用「变量 = 值」）。
   *   边界表达式统一用 √() / |式子| 与计算器记法（*、^），可直接回代到「计算」积木。
   *   实现为「受限符号消元 + 数值自检」：按变量顺序逐个消去其后的变量（存在量词投影），
   *   解出每个变量的上下界表达式，再用数千个采样点校验推导范围与原不等式组判定完全一致，
   *   含 |变量| 时，若约束里明确给出该变量符号（如 x ≥ 0）会先化简成 x / -x 再消元（自检仍用原约束验证）。
   *   任何一步不适用（含交叉项 xy、根式作用于变量、无法推断符号的 |变量|、多元 !=、变量数 > 4、自检不通过）
   *   一律退回 NaN，绝不输出未经验证的结果。
   * 无 ? 且无非赋值未知数时，关系式为真假判断（= 相等、> 大于等，返回 true / false）。
   * 计算、解方程、解不等式合并在「计算」这一个积木里，无需单独的积木。
   *
   * 「转接器」积木（布尔型 / 六边形）：把任意值转成标准布尔值，便于把「计算」等积木的
   *   输出（数值 / 布尔 / 字符串）直接接进「如果…那么」等条件插槽。规则见 toBooleanValue()：
   *   0 / -0 / NaN / 空串 / 'false' / '假' / 「∅」/「无解」等语义空结果 → false，
   *   其余（含负数、小数、±∞、非空字符串、解集 / 区间 / 恒真结果）→ true；
   *   纯数值字符串按数值语义判断。仅做「值 → 布尔」映射，不对字符串再求值算式。
   *   它是类型转换工具、非算术运算符，故排在积木列表里「运算符」区之前，保证运算符永远在最后。
   *
   * 两套输入输出方式并存：
   *   1) 「按返回值」：计算 [EXPRESSION] 等积木，输入表达式、直接返回结果（原有积木，全部保留）。
   *   2) 「状态式」（对齐 File_Type.js）：一个命令积木「计算 [EXPRESSION] 并等待」执行一次
   *      计算并把结果与计算过程暂存进扩展内部状态，后面只跟两个输出积木：
   *        · 「过程」= 解答题式计算过程：解：原式 → 逐步推导 → ∴ 结论 → 答：结论，每步一行；
   *        · 「结果」= 规范结果串，与「计算 [EXPRESSION]」完全一致、可原样回代。
   *      输入与输出分离，无需把多套符号塞进同一个返回值；命令积木返回 Promise 保证顺序。
   *      「过程」由 describeProcess() 生成：复用纯算术求值器算中间值，绝不改动求解引擎；
   *      含两边同减 / 同除、移项标准化、分界点、逐段真实代入求 f(x)、回代验证、比较式
   *      逐步代入求左右值、已赋值纯算式逐步代入求值等真实步骤；「∴ 结论」恒等于
   *      「结果」积木 / compute、可原样回代；「答：」由 answerByType() 按题型写成
   *      自然语言结论（几何不等式组另给完整结论），不再原样抄写符号结果串。
   *
   * 「过程」只列解答题的计算步骤，不写「依据」「证明状态」等元信息标注：
   *   解：原式 → 逐步推导（移项标准化、分界点、逐段真实代入、回代验证等）→ ∴ 结论 → 答：结论。
   *   「答」是解答题的固定收尾，标签跟随 locale，且按题型换成该题型该有的文字：
   *   算式说「值为…」、整式说「化简为…」、方程说「解为…」、不等式说「解为…，即 x 取…
   *   的一切实数」、不等式组说「解为…」、恒真说「恒成立」、比较式说「成立 / 不成立」、错误说
   *   「计算无定义」；统一措辞规则：只有结果无解（∅）才写「解集为」，其余一律写「解为」；
   *   结论本身仍是同一结果串，自然语言补述由 solutionPhrase() 生成。
   *   几何不等式组（圆盘 ∩ 正交半平面）另有更完整的解答题结论。
   *   不等式统一按解答题推导：一元一次不等式由 linearSolution() 用 parsePoly 系数走经典
   *   初等变形（两边同减 / 同除、负数变号、保留未化简算式），系数算出的边界与关系符
   *   必须和结果串吻合才启用；识别不了就由 univariateIneqLines() 走列表法——移项成
   *   f(x) 与 0 比较 → 定分界点 → 逐段代入给出 f(x) 的真实差值与符号（组则逐条给真实
   *   数值比较）→ 合并成立各段；恒真同样先标准化，再由 Sturm 列全的零点分段复核；
   *   空集（∅）改走 emptySolution() 的极简范式：解：∅ → 综上 → 因此解集 → ∴ → 答，
   *   不列移项 / 分界点 / 逐段代入（解集为空，这些推导对结论没有增量）。
   *   多元不等式组另有一套真实还原的几何推导：逐条解释 → 合并象限 → 取交集 → 命名 →
   *   范围 → 答；由 ineqGeometry() 严格识别，识别不了就逐条解释约束 + 取交集 + 写范围，
   *   不编造消元。
   *   比较式（未知数已由「设置未知数」赋值，引擎据此判真假）按初等解答题写：
   *   「解：」独占一行 →「当 x=5 时，」→ 原式 → 代入已知值 → 左右两边同步逐步算出
   *   数值 → 比较成立与否 → ∴ → 答。每步数值都来自 reduceArithmetic() 的真实单步归约；
   *   紧凑记法省略数字与变量间的乘号（3x），但数字与数字之间保留（3*5）；
   *   纯数字比较式没有代入行，负数代入到幂底数或运算符后补括号以消除 -2^2 / 3*-2 的歧义。
   *   纯算式（无等号 / 大小于号）且未知数已赋值时按解答题写：「解：」独占一行 →
   *   「当 x=5 时，」→ 原式（紧凑记法）→ 代入已知值 → 每行以 = 递降逐步算出数值
   *   （=2*5+1 → =10+1 → =11）→ ∴ → 答；逐步状态同样来自 reduceArithmetic() 的真实
   *   单步归约，末行与「结果」串同值。
   *   设置未知数后，若式子仍按方程 / 整式（还含未赋值变量）求解或化简，过程里也要
   *   补一行「当 x=1 时，」交代已知条件，与纯算式 / 比较式统一为「解：」独占一行 →
   *   抬头 → 原式 → 该题型本来的移项 / 化简 / 求解步骤。其中整式改写「= 代入式」：
   *   把已知值真正代进去，纯乘积的因子按「数字在前 → 常量（π / e / ∞）居中 →
   *   未知数最后」重排并省略乘号（xyz 且 x=5 → =5yz，πxy 且 x=5 → =5πy），
   *   由 handwriteSubstitute() 生成；不再列「各项 / 合并同类项」，∴ 行仍是可回代的
   *   规范结果串。已赋值变量由 assignedVars() 从整条式子扫出；全是未赋值变量时
   *   不写该行、整式仍走「列各项 → 合并同类项」，空集（∅）仍保留极简 5 行范式。
   *   Sturm 实根计数模块（polyCoefs1 / sturmChain / sturmRealRootCount /
   *   polynomialCompleteness）仅用于内部判定恒真时能否列出有限个区间测试点（空集不再需要），
   *   是纯函数，只读等式 tokens 与 parsePoly 多项式，不写入 ctx、不参与求解，
   *   也不出现在「过程」输出里，故 compute /「结果」的返回值恒不受影响。
   *
   * 语言（仅影响积木文案 t() 与「过程」的步骤标签）：跟随编辑器 locale，中文环境显示中文、
   *   其余显示英文；locale 拿不到时（沙盒化扩展常缺 Scratch.vm / navigator）自动采用
   *   「中文（English）」双语对照文案，中英文用户都能读懂，无需任何手动设置积木。
   *   双语文案由每个调用点显式给出，保证 [占位符] 只出现一次（否则 Scratch 会渲染成两个参数框）。
   *   「结果」值完全不使用自然语言：无解 → ∅、恒真 → ? ∈ ℝ、多段解集用 ∨、多变量用 ∧，
   *   因此无论哪种语言（含双语 / 拿不到 locale），结果值都一模一样，且可原样回代。
   *   连接符保留多种等价写法：「或」认 ∨ / ∪ / ;，「且」认 ∧ / ∩ / ,（逗号本就是引擎的
   *   不等式组求交 / 方程组联立分隔符）。输出统一用 ∨ / ∧，其余写法作为等价输入保留。
   */
  /** 判定结果属于哪一类；raw 是引擎原始返回，text 是规范显示串。仅「过程」分档判定用。 */
  function classifyResult(raw, text) {
    if (typeof raw === 'boolean') return 'boolean';
    if (typeof raw === 'number') return Number.isNaN(raw) ? 'error' : 'number';
    const s = String(text);
    if (s === '∅' || s === '{}' || s === 'Ø' || s === 'ø') return 'empty';
    if (s.indexOf('∈ ℝ') !== -1) return 'any';
    if (/[<≤>≥∨∪∧∩]/.test(s)) return 'interval';
    if (s.indexOf('=') !== -1) return 'solution';
    return 'polynomial';
  }

  /**
   * 「过程」积木：按解答题格式输出计算过程。
   *   解：原式 → 逐步推导（移项标准化 / 分界点 / 逐段真实代入 / 回代验证 / 几何解释）→ ∴ → 答
   * 每步独占一行（用 \n 分行），放进「说 ( ) 秒」气泡或列表时逐行显示。
   * 一元一次不等式按经典初等变形输出（解：独占一行 → 两边同减 / 同除 → 化简 → ∴ → 答）；
   * 二次 / 非线性不等式移项成 f(x) 与 0 比较，再按分界点分段、逐点给出 f(x) 的真实差值；
   * 多元不等式组识别为圆盘 ∩ 正交半平面时给出几何推导，否则逐条解释约束后取交集。
   * 比较式（未知数已赋值）由 comparisonLines() 先代入已知值，再左右同步逐步求值后比较。
   * 已赋值纯算式由 arithmeticLines() 代入后逐行以 = 递降求值（=2*5+1 → =10+1 → =11）。
   * 无解（空集 ∅）走极简范式：由 emptySolution() 直接以「解：∅」开头，跳过移项 /
   * 分界点 / 逐段代入（解集为空，这些推导对结论没有增量），只留综上 → 因此解集 → ∴ → 答。
   * 末行「答」由 answerByType() 按题型给文字结论，单个不等式再由 solutionPhrase()
   * 补一句「即 x 取…的一切实数」（几何题另给完整结论）；结论仍全部来自引擎真实结果串，
   * 不因文字包装而改变。
   *
   * 这是一套独立模块，绝不改动求解引擎：复用同级的 tokenize / markUnary / parse
   * （纯算术求值器）算中间值，不重跑 evalArithmetic 的方程 / 不等式求解。
   * 每一步要么由 parse 真实算出，要么直接取自引擎已给出的最终结果串，
   * 不编造推导式；生成失败时退回最小解答题格式，数值行为零风险。
   *
   * 只有步骤说明文字跟随 locale（t()），算式与结论串始终是跨语言符号；
   * 「∴ 结论」恒等于「结果」积木 / compute、可原样回代；「答：」按题型写成自然语言
   * 结论，文字里的结论部分仍取自同一结果串，故不改变任何数值行为。
   */
  /** 从结果串里抽取「根 / 临界点」：独立的数值 / π 项，去重、限量。 */
  function extractKeyPoints(text) {
    const s = String(text == null ? '' : text);
    // 先剔除非「根 / 临界点」的数字：周期项系数 2kπ、指数 x^2、函数下标等。
    const clean = s
      .replace(/\d*\s*k\s*π/g, ' ')      // 2kπ / kπ 的系数
      .replace(/\^\s*\d+/g, ' ');        // x^2 之类的幂指数
    const re = /-?\d*\.?\d+\s*\/\s*\d+|-?\d*\s*π\s*\/\s*\d+|-?π\s*\/\s*\d+|-?\d+(?:\.\d+)?|-?π/g;
    const hit = clean.match(re);
    const out = [];
    if (!hit) return out;
    for (const tok of hit) {
      const v = tok.replace(/\s+/g, '');
      if (v && out.indexOf(v) === -1) out.push(v);
      if (out.length >= 8) break;
    }
    return out;
  }

  /** 数值显示串：整数 / 有限小数原样，非有限用 NaN / ∞。 */
  function numStr(v) {
    if (typeof v !== 'number') return String(v);
    if (Number.isNaN(v)) return 'NaN';
    if (v === Infinity) return '∞';
    if (v === -Infinity) return '-∞';
    return String(clean(v));
  }

  const OP_TEXT = { '<=': '≤', '>=': '≥', '!=': '≠' };
  const opStr = (op) => OP_TEXT[op] || op;

  /** 把归一化后的算式再换成数学记法（sqrt( → √(、abs( → |…|、<= → ≤）。 */
  function prettyExpr(s) {
    return toMathNotation(String(s).replace(/<=/g, '≤').replace(/>=/g, '≥').replace(/!=/g, '≠'));
  }

  /** token 数组 → 可读算式：二元运算符两侧留空格，一元负号 / 函数名不留。 */
  function fmtTokens(tokens) {
    let out = '', prev = null;
    for (const tk of tokens) {
      let piece, cat;
      if (tk.t === 'num') { piece = tk.s != null ? tk.s : numStr(tk.v); cat = 'num'; }
      else if (tk.t === 'id') { piece = tk.v; cat = 'id'; }
      else if (tk.t === '?') { piece = '?'; cat = 'id'; }   // 未知数是「变量」，不是运算符
      else if (tk.t === 'u-') { piece = '-'; cat = 'un'; }
      else if (tk.t === '(') { piece = '('; cat = 'open'; }
      else if (tk.t === ')') { piece = ')'; cat = 'close'; }
      else if (tk.t === ',') { piece = ','; cat = 'comma'; }
      else { piece = tk.t; cat = 'op'; }
      let need = false;
      if (cat === 'op') need = true;
      else if (cat === 'num' || cat === 'id') {
        need = (prev === 'num' || prev === 'id' || prev === 'close' || prev === 'op' || prev === 'comma');
      } else if (cat === 'open') {
        need = (prev === 'num' || prev === 'close' || prev === 'op');
      }
      if (need && out && out.charAt(out.length - 1) !== ' ') out += ' ';
      out += piece;
      if (cat === 'op' || cat === 'comma') out += ' ';
      prev = cat;
    }
    return prettyExpr(out.trim());
  }

  /** 按顶层 +/- 把 token 序列拆成「项」（括号内的 +/- 不拆，负号归属后一项）。 */
  function splitAdditiveTerms(tokens) {
    const parts = [];
    let cur = [], depth = 0;
    for (const tk of tokens) {
      if (tk.t === '(') depth++;
      else if (tk.t === ')') depth--;
      if (depth === 0 && (tk.t === '+' || tk.t === '-') && cur.length) {
        parts.push(cur);
        cur = (tk.t === '-') ? [{ t: 'u-' }] : [];
        continue;
      }
      cur.push(tk);
    }
    if (cur.length) parts.push(cur);
    return parts;
  }

  /**
   * 算术逐步归约：每轮把「最高优先级且两侧都已是数值」的子式换成它的值，
   * 记一行「= 新算式」。优先级与引擎一致：函数 / 括号 → 幂（右结合）→
   * 一元负 → 乘除 → 加减。含未知数或无法求值时停止，交回上层处理。
   */
  function reduceArithmetic(tokens, ctx) {
    const ts = tokens.map((tk) => ({ t: tk.t, v: tk.v, s: tk.s }));
    const steps = [];
    const numTok = (v, s) => { const o = { t: 'num', v: v }; if (s != null) o.s = s; return o; };
    const valueOf = (sub) => { try { return clean(parse(sub, ctx)); } catch (e) { return null; } };
    const collapse = (i, len) => {
      const v = valueOf(ts.slice(i, i + len));
      if (v === null || Number.isNaN(v)) return false;
      // 只在「显示串真的变了」时记一步：常量替换、u- 折叠等肉眼无变化的
      // 步骤不记，否则会出现两行一模一样的「= -4」。
      const before = fmtTokens(ts);
      ts.splice(i, len, numTok(v));
      const after = fmtTokens(ts);
      if (before !== after) steps.push('= ' + after);
      return true;
    };
    const findBin = (ops, rightmost, skipUnary) => {
      const hits = [];
      for (let i = 0; i + 2 < ts.length; i++) {
        if (ts[i].t !== 'num' || ops.indexOf(ts[i + 1].t) < 0 || ts[i + 2].t !== 'num') continue;
        if (skipUnary && i > 0 && ts[i - 1].t === 'u-') continue;
        hits.push(i);
      }
      return hits.length ? (rightmost ? hits[hits.length - 1] : hits[0]) : -1;
    };

    for (let iter = 0; iter < 24; iter++) {
      if (ts.length === 1 && ts[0].t === 'num') break;
      let done = false;

      // ① 函数调用 id ( num )：括号内已归约成单个数
      for (let i = 0; i + 3 < ts.length; i++) {
        if (ts[i].t === 'id' && ts[i + 1].t === '(' && ts[i + 2].t === 'num' && ts[i + 3].t === ')') {
          done = collapse(i, 4); break;
        }
      }
      if (done) continue;

      // ② 常量 π / e / ∞ → 数值 token（显示仍保留原符号，不产生可见步骤）
      for (let i = 0; i < ts.length; i++) {
        if (ts[i].t === 'id' && Object.prototype.hasOwnProperty.call(CONSTANTS, ts[i].v) &&
            !(ts[i + 1] && ts[i + 1].t === '(')) {
          const nm = ts[i].v;
          ts.splice(i, 1, numTok(CONSTANTS[nm], nm));
          done = true; break;
        }
      }
      if (done) continue;

      // ③ 去括号 ( num )（前面不是函数名）
      for (let i = 0; i + 2 < ts.length; i++) {
        if (ts[i].t === '(' && ts[i + 1].t === 'num' && ts[i + 2].t === ')' &&
            !(i > 0 && ts[i - 1].t === 'id')) {
          const inner = ts[i + 1];
          const before = fmtTokens(ts);
          ts.splice(i, 3, numTok(inner.v, inner.s));
          const after = fmtTokens(ts);
          if (before !== after) steps.push('= ' + after);
          done = true; break;
        }
      }
      if (done) continue;

      // ④ 幂（右结合取最右）；不跳过 u- 前缀，保证 -2^2 = -4
      let p = findBin(['^'], true, false);
      if (p >= 0) { if (collapse(p, 3)) continue; return { steps: steps, ok: false }; }

      // ⑤ 一元负 u- num
      let u = -1;
      for (let i = 0; i + 1 < ts.length; i++) {
        if (ts[i].t === 'u-' && ts[i + 1].t === 'num') { u = i; break; }
      }
      if (u >= 0) { if (collapse(u, 2)) continue; return { steps: steps, ok: false }; }

      // ⑥ 乘除 → ⑦ 加减（从左到右；跳过 u- 前缀的左操作数，避免 -2+3 被误算成 -(2+3)）
      p = findBin(['*', '/'], false, true);
      if (p < 0) p = findBin(['+', '-'], false, true);
      if (p >= 0) { if (collapse(p, 3)) continue; return { steps: steps, ok: false }; }
      break;   // 含未知数 / 无法继续归约
    }
    return {
      steps: steps,
      ok: ts.length === 1 && ts[0].t === 'num',
      final: (ts.length === 1 && ts[0].t === 'num') ? clean(ts[0].v) : null
    };
  }

  /** 结果串里的数值写法（2 / -2 / π/6 / √(2)）→ number；不能则 NaN。 */
  function toNumericValue(raw) {
    const s = String(raw).trim();
    if (!s) return NaN;
    const direct = Number(s);
    if (Number.isFinite(direct)) return direct;
    try { return clean(parse(markUnary(tokenize(normalize(s))), { unknowns: {} })); }
    catch (e) { return NaN; }
  }

  // 下标序号：同一未知数的多个解用下标区分（x₁=-2, x₂=2）。
  // 只用 Unicode 下标数字 ₀-₉，支持多位数（x₁₀ → 第 10 个解）。
  const SUB_DIGITS = '₀₁₂₃₄₅₆₇₈₉';
  const SUB_RE = /[₀-₉]+/;
  /** 序号 → 下标字符串（1→₁，10→₁₀）。 */
  function toSubscript(n) {
    return String(n).split('').map((ch) => SUB_DIGITS[+ch]).join('');
  }
  /** 带下标的解名 → 基名（x₁→x，?₂→?，用于代入检验时映射回原变量）。 */
  function stripSubscript(name) {
    return String(name).replace(SUB_RE, '');
  }
  /** 结果串里是否含下标解名（判定为「结果串」用于原样回代）。 */
  function hasSubscriptName(text) {
    return SUB_RE.test(String(text));
  }

  /** 结果串 → [{ name, raw, num }]；兼容 x=-2,x=2 与 x=-2,2 两种写法。
   *  也兼容带下标的解名（x₁=-2, x₂=2）：name 保留下标用于显示，检验时再剥离。 */
  function parseSolutions(text) {
    const out = [];
    let lastName = null;
    for (const seg of String(text).split(/[,;，；]/)) {
      const part = seg.trim();
      if (!part) continue;
      const m = part.match(/^([?][₀-₉]*|[a-zA-Z][a-zA-Z0-9₀-₉]*)\s*=\s*(.+)$/);
      if (m) {
        lastName = m[1];
        out.push({ name: lastName, raw: m[2].trim(), num: toNumericValue(m[2]) });
      } else if (lastName && Number.isFinite(toNumericValue(part))) {
        out.push({ name: lastName, raw: part, num: toNumericValue(part) });
      }
    }
    return out;
  }

  /** 把解列表按「变量名重复即开新组」切成若干组，用于逐个解回代检验。
   *  带下标的解名（x₁/x₂）按基名 x 归组并按序填入，使 x₁=-2,x₂=2 分成两组
   *  {x:-2}、{x:2}；方程组每组下标一致（x₁,y₁ / x₂,y₂）也能正确归组。 */
  function solutionMaps(sols) {
    const maps = [];
    let cur = {};
    for (const s of sols) {
      const base = stripSubscript(s.name);
      if (Object.prototype.hasOwnProperty.call(cur, base)) { maps.push(cur); cur = {}; }
      cur[base] = s.num;
    }
    if (Object.keys(cur).length) maps.push(cur);
    return maps;
  }

  /** 把关系式 tokens 里的未知数替换成数值。 */
  function replVar(tokens, map, ctx) {
    return tokens.map((tk) => {
      if (tk.t === '?' && Object.prototype.hasOwnProperty.call(map, '?')) return { t: 'num', v: map['?'] };
      if (tk.t === 'id' && Object.prototype.hasOwnProperty.call(map, tk.v) &&
          !Object.prototype.hasOwnProperty.call(CONSTANTS, tk.v) &&
          !(ctx && ctx.unknowns && Object.prototype.hasOwnProperty.call(ctx.unknowns, tk.v))) {
        return { t: 'num', v: map[tk.v] };
      }
      return tk;
    });
  }

  /** 代入一组数值，检验某个关系式是否成立（parse 真实计算，绝不编造）。 */
  function verifyEq(eq, map, ctx) {
    try {
      const lv = parse(replVar(eq.left, map, ctx), ctx);
      const rv = parse(replVar(eq.right, map, ctx), ctx);
      return { ok: ineqSatisfied(eq.op, clean(lv - rv)), left: lv, right: rv };
    } catch (e) { return null; }
  }

  /** 结果串里的区间边界数值（升序去重；π 项折算成数值便于取测试点）。 */
  function boundaryNums(text) {
    const out = [];
    for (const tok of extractKeyPoints(text)) {
      const v = toNumericValue(tok);
      if (Number.isFinite(v) && out.indexOf(v) === -1) out.push(v);
    }
    return out.sort((a, b) => a - b);
  }

  /**
   * 按分界点把实数轴分段，各取一个测试点代入所有关系式（parse 真实计算），
   * 生成解答题式的「逐段代入」行数组（首行为步骤标题）。
   * 单约束给出 f(x) = 左式 − 右式 的真实差值与符号；多约束逐条给出真实数值比较。
   * 定义域外的点得到 NaN，自动判为不成立；边界点单独检验，避免「全是 ✗ 却得出 ? = 0」。
   * 所有数字都来自 verifyEq()，过程只做展示，不参与求解、不改动结果值。
   */
  function intervalTest(eqs, name, bs, W, ctx) {
    if (!bs || !bs.length) return [];
    const span = Math.max(1, Math.abs(bs[0]) * 0.5, Math.abs(bs[bs.length - 1]) * 0.5);
    const probes = [], labels = [];
    probes.push(bs[0] - span);              labels.push(name + ' < ' + numStr(bs[0]));
    for (let i = 0; i < bs.length; i++) {
      probes.push(bs[i]);                  labels.push(name + ' = ' + numStr(bs[i]));
      if (i + 1 < bs.length) {
        probes.push((bs[i] + bs[i + 1]) / 2);
        labels.push(numStr(bs[i]) + ' < ' + name + ' < ' + numStr(bs[i + 1]));
      }
    }
    probes.push(bs[bs.length - 1] + span);
    labels.push(name + ' > ' + numStr(bs[bs.length - 1]));

    const multi = eqs.length > 1;
    const marks = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨', '⑩'];
    const head  = tri(['，取 ', ', take ', ', take ']);
    const colon = tri(['：', ': ', ': ']);
    const sep   = tri([' ；', ' ; ', ' ; ']);
    const undef = tri(['无定义', 'undefined', '无定义 (Undefined)']);
    // 过程展示用的数值：长小数截到 6 位；截断后变 0 会与符号矛盾时保留原值。
    const showNum = (v) => {
      const s = numStr(v);
      if (!Number.isFinite(v) || !/\./.test(s)) return s;
      const frac = s.split('.')[1];
      if (frac.length <= 6) return s;
      const r = Number(v.toFixed(6));
      return r === 0 ? s : String(r);
    };
    const okTxt = multi
      ? tri(['不等式组成立', 'the system holds', '不等式组成立 (Holds)'])
      : tri(['不等式成立', 'the inequality holds', '不等式成立 (Holds)']);
    const noTxt = multi
      ? tri(['不等式组不成立', 'the system does not hold', '不等式组不成立 (Fails)'])
      : tri(['不等式不成立', 'the inequality does not hold', '不等式不成立 (Fails)']);

    const lines = [tri([
      '按分界点划分数轴，逐段取点代入检验（真实计算）：',
      'Split the number line at these points and test one sample in each part:',
      '按分界点划分数轴并逐段取点代入 (Test intervals)：'
    ])];
    for (let i = 0; i < probes.length; i++) {
      const map = {}; map[name] = probes[i];
      // 边界点本身已在标签里写明取值，不再重复「取 x = …」；开区间才给测试点。
      const sample = bs.indexOf(probes[i]) !== -1
        ? '' : head + name + ' = ' + numStr(probes[i]);
      const parts = [];
      let ok = true;
      for (let j = 0; j < eqs.length; j++) {
        const eq = eqs[j], r = verifyEq(eq, map, ctx);
        const tag = multi ? (marks[j] || (j + 1) + '.') + ' ' : '';
        if (!r) { ok = false; parts.push(tag + undef); continue; }
        if (!r.ok) ok = false;
        if (multi) {
          // 文字版：左边 = … ，右边 = … ，成立/不成立（去掉 ✓/✗ 符号）
          parts.push(tag + '左边 = ' + showNum(clean(r.left)) + '，右边 = ' +
                     showNum(clean(r.right)) + '，' + (r.ok ? W.holds : W.fails));
        } else {
          const d = clean(r.left - r.right);
          const bad = Number.isNaN(d);
          const sg = bad ? '' : (d > 0 ? ' > 0' : d < 0 ? ' < 0' : '');
          parts.push('f(' + numStr(probes[i]) + ') = ' +
                     (bad ? undef : showNum(d) + sg) + '，' + (r.ok ? W.holds : W.fails));
        }
      }
      lines.push('  ' + labels[i] + sample + colon +
                 parts.join(sep) + ' → ' + (ok ? okTxt : noTxt));
    }
    return lines;
  }

  /** 依据输入 / 结果判定这次计算属于哪一类求解（决定走哪套解答题步骤）。 */
  /** 是否有「顶层」逗号（不在任何括号/绝对值内）：log(x,y)=3 的逗号在函数内，不算方程组分隔。 */
  function hasTopLevelComma(str) {
    const s = String(str == null ? '' : str);
    let depth = 0;
    for (const ch of s) {
      if (ch === '(' || ch === '[' || ch === '{') depth++;
      else if (ch === ')' || ch === ']' || ch === '}') { if (depth > 0) depth--; }
      else if ((ch === ',' || ch === '，') && depth === 0) return true;
    }
    return false;
  }

  function processType(src, text, kind) {
    if (kind === 'error') return 'error';
    if (kind === 'empty' || kind === 'any' || kind === 'interval') {
      return hasTopLevelComma(src) ? 'ineqSystem' : 'inequality';
    }
    if (kind === 'polynomial') return 'polynomial';
    if (kind === 'boolean') return 'comparison';
    const hasIneq = /[<><≤≥≦≧＜＞≠]/.test(src) || /(?:<=|>=|!=)/.test(src);
    if (hasIneq) return hasTopLevelComma(src) ? 'ineqSystem' : 'inequality';
    if (kind === 'solution' || /[=＝]/.test(src)) {
      if (String(text).indexOf('kπ') !== -1) return 'trigEquation';
      return hasTopLevelComma(src) ? 'equationSystem' : 'equation';
    }
    return 'arithmetic';
  }

  // ===== Sturm 实根计数：为「过程」的恒真复核提供已列全的零点（空集已走极简范式） =====
  // 只对一元整式生效：L - R 交给 parsePoly 得符号多项式，再用 Sturm 序列精确数出
  // (-∞, +∞) 上的互异实根个数，与引擎实际使用的数值求根个数比对。
  // 仅用于过程内部的测试点选取，不写入输出文本、绝不参与求解，
  // 绝不改变 结果 / 计算 的返回值。
  // ±∞ 处的符号用首项系数解析求得（sign(lc)·(-1)^deg），避免大数代入的浮点溢出；
  // 任何一步数值不稳都返回 null，此时不列区间测试点。

  /** 一元整式 → 系数数组 [c0..cn]；含其它变量 / 非整数幂 / 次数>12 / 零多项式 → null。 */
  function polyCoefs1(p, name) {
    const cs = [];
    for (const t of p.terms) {
      const keys = Object.keys(t.v);
      let d = 0;
      if (keys.length === 1 && keys[0] === name) {
        d = t.v[name];
        if (!Number.isInteger(d) || d < 1 || d > 12) return null;
      } else if (keys.length !== 0) return null;
      if (!Number.isFinite(t.c)) return null;
      cs[d] = (cs[d] || 0) + t.c;
    }
    if (cs.length === 0) return null;
    const out = [];
    for (let i = 0; i < cs.length; i++) out.push(cs[i] || 0);
    while (out.length > 1 && Math.abs(out[out.length - 1]) < 1e-12) out.pop();
    if (out.length === 1 && Math.abs(out[0]) < 1e-12) return null;   // 恒等式：不发证
    return out.every((c) => Number.isFinite(c)) ? out : null;
  }

  /** 构造 Sturm 链（浮点系数，带容差截断）。 */
  function sturmChain(a0) {
    const trim = (a) => {
      const r = a.slice();
      const scale = Math.max.apply(null, [1].concat(r.map(Math.abs)));
      while (r.length > 1 && Math.abs(r[r.length - 1]) < 1e-10 * scale) r.pop();
      return r;
    };
    const deriv = (a) => (a.length <= 1 ? [0] : a.slice(1).map((c, i) => c * (i + 1)));
    // 多项式长除取余：余式次数必须严格小于除式，否则判为数值不稳。
    const rem = (A, B) => {
      const db = B.length - 1, lb = B[db];
      if (db < 1 || !Number.isFinite(lb) || Math.abs(lb) < 1e-14) return null;
      const r = A.slice();
      for (let k = r.length - 1 - db; k >= 0; k--) {
        const c = r[k + db] / lb;
        if (!Number.isFinite(c)) return null;
        for (let j = 0; j <= db; j++) r[k + j] -= c * B[j];
      }
      const cut = r.slice(0, Math.min(r.length, db));
      return trim(cut.length ? cut : [0]);
    };
    const chain = [trim(a0.slice())];
    if (chain[0].length <= 1) return chain;
    chain.push(trim(deriv(chain[0])));
    for (let guard = 0; guard < 16; guard++) {
      const B = chain[chain.length - 1];
      if (B.length <= 1) break;
      const r = rem(chain[chain.length - 2], B);
      if (!r || r.every((c) => Math.abs(c) < 1e-12)) break;
      const neg = trim(r.map((c) => -c));
      if (!neg.length || neg.every((c) => Math.abs(c) < 1e-12)) break;
      chain.push(neg);
    }
    return chain;
  }

  /** Sturm 定理：V(-∞) - V(+∞) = 互异实根个数；不确定时返回 null。 */
  function sturmRealRootCount(coefs) {
    const chain = sturmChain(coefs);
    if (chain.length < 2) return coefs.length > 1 ? 1 : 0;
    const signInf = (a, neg) => {
      const d = a.length - 1, lc = a[d];
      if (!Number.isFinite(lc) || lc === 0) return 0;
      let s = lc > 0 ? 1 : -1;
      if (neg && d % 2 === 1) s = -s;
      return s;
    };
    const V = (neg) => {
      let last = 0, cnt = 0;
      for (const a of chain) {
        const s = signInf(a, neg);
        if (!s) continue;
        if (last && s !== last) cnt++;
        last = s;
      }
      return cnt;
    };
    const n = V(true) - V(false);
    return Number.isInteger(n) && n >= 0 ? n : null;
  }

  /** parsePoly 只认 id token；把等式里独立的 {t:'?'} 映射成同名的符号变量。 */
  function asPolyTokens(toks) {
    return toks.map((tk) => (tk && tk.t === '?' ? { t: 'id', v: '?' } : tk));
  }

  /**
   * 一元整式的零点核对结果：{ degree, sturm, found, roots, complete }。
   * found / roots 取自引擎真实使用的 findRealRoots，complete 表示「零点已列全」可信；
   * 非整式（含根号 / 三角 / 变量在分母等）或数值不稳一律返回 null（诚实降级）。
   */
  function polynomialCompleteness(eq, name, ctx) {
    try {
      const p = polySub(parsePoly(asPolyTokens(eq.left), ctx),
                        parsePoly(asPolyTokens(eq.right), ctx));
      const cs = polyCoefs1(p, name);
      if (!cs) return null;
      const sturm = sturmRealRootCount(cs);
      if (sturm == null) return null;
      // snapRoot 吸附近零 / 近整数噪声（如 ?^2≥0 的 -2.9e-7 → 0），使检验点可读。
      const roots = findRealRoots(eq.left, eq.right, ctx, name).map(snapRoot);
      return { degree: cs.length - 1, sturm: sturm, found: roots.length,
               roots: roots, complete: sturm === roots.length };
    } catch (e) { return null; }
  }

  /**
   * 在零点隔离出的每个区间（含边界点）代入一次，返回各段是否满足。
   * 仅当零点已由 Sturm 序列列全时使用：多项式连续 ⇒ 每段内符号不变，
   * 于是有限个测试点即可复核恒真，而不是随机采样。
   */
  function intervalVerdict(eqs, name, roots, ctx) {
    if (!roots || !roots.length) return null;
    // 与 intervalTest 采用完全相同的分段与测试点，保证「显示的检验」与「判定」一一对应。
    const span = Math.max(1, Math.abs(roots[0]) * 0.5, Math.abs(roots[roots.length - 1]) * 0.5);
    const probes = [roots[0] - span];
    for (let i = 0; i < roots.length; i++) {
      probes.push(roots[i]);
      if (i + 1 < roots.length) probes.push((roots[i] + roots[i + 1]) / 2);
    }
    probes.push(roots[roots.length - 1] + span);
    return probes.map((p) => {
      const map = {}; map[name] = p;
      return eqs.every((eq) => { const r = verifyEq(eq, map, ctx); return r && r.ok; });
    });
  }

  /* ===== 多元不等式组：解答题式推导 =====
   * 解答题范式：逐条解释 → 合并半平面 → 与圆取交集 → 几何命名 → 范围表示 → ∴ → 答。
   * 只在能严格识别的几何模式上复现：变量名恰为 x、y，且约束全都是
   * 「x^2+y^2 ≤/< c（c > 0）」与「x、y 与 0 的大小约束」。任何识别不了的约束
   * 一律不套几何话术，改走通用分支（逐条列约束 + 取交集 + 范围），绝不编造消元过程。
   * 结论始终取自引擎真实返回值 out，本层只负责把结论写成解答题的样子。 */

  /** 三语文案挑选：每个调用点显式给 zh / en / 双语三份。 */
  function tri(a) { return t(a[0], a[1], a[2]); }

  // ===== 标准答题格式文案（解 / 设元 / 检验 / 所以）=====
  // 依据《数学计算题标准答题格式》改造；所有结论措辞一律取引擎真实结果串 out，不重算、不编造。

  /**
   * 「所以」句：替换原「∴ <结果>」行作为解答题的推导结论。
   * out 恒等于 getResult()，故本句内嵌完整结果串，用户仍可从过程末尾读到结果。
   * 口径延续：仅无解（empty）写「解集」，其余一律「解」。error 型返回 null（由调用方兜底）。
   */
  function soSentence(type, kind, out, cmpOk) {
    const S = String(out == null ? '' : out).trim();
    if (type === 'error') return null;
    if (kind === 'empty') return tri([
      '所以原方程（组）无解，解集为 ' + S + '。',
      'Therefore there is no solution; the solution set is ' + S + '.',
      '所以 (Therefore)：无解，解集为 ' + S + '。'
    ]);
    if (kind === 'any') return tri([
      '所以原不等式恒成立，解为 ' + S + '。',
      'Therefore the inequality holds for all real numbers; the solution is ' + S + '.',
      '所以 (Therefore)：恒成立，解为 ' + S + '。'
    ]);
    if (type === 'equation') return tri([
      '所以原方程的解为 ' + S + '。',
      'Therefore the solution of the equation is ' + S + '.',
      '所以 (Therefore)：原方程的解为 ' + S + '。'
    ]);
    if (type === 'equationSystem') return tri([
      '所以原方程组的解为 ' + S + '。',
      'Therefore the solution of the system of equations is ' + S + '.',
      '所以 (Therefore)：原方程组的解为 ' + S + '。'
    ]);
    if (type === 'trigEquation') return tri([
      '所以原方程的通解为 ' + S + '。',
      'Therefore the general solution of the equation is ' + S + '.',
      '所以 (Therefore)：原方程的通解为 ' + S + '。'
    ]);
    if (type === 'inequality') return tri([
      '所以原不等式的解为 ' + S + '。',
      'Therefore the solution of the inequality is ' + S + '.',
      '所以 (Therefore)：原不等式的解为 ' + S + '。'
    ]);
    if (type === 'ineqSystem') return tri([
      '所以原不等式组的解为 ' + S + '。',
      'Therefore the solution of the system of inequalities is ' + S + '.',
      '所以 (Therefore)：原不等式组的解为 ' + S + '。'
    ]);
    if (type === 'arithmetic') return tri([
      '所以原式的值为 ' + S + '。',
      'Therefore the value of the expression is ' + S + '.',
      '所以 (Therefore)：原式的值为 ' + S + '。'
    ]);
    if (type === 'polynomial') return tri([
      '所以原式化简为 ' + S + '。',
      'Therefore the expression simplifies to ' + S + '.',
      '所以 (Therefore)：原式化简为 ' + S + '。'
    ]);
    if (type === 'comparison') {
      if (cmpOk === true) return tri([
        '所以该比较式成立。', 'Therefore the comparison holds.', '所以 (Therefore)：该比较式成立。'
      ]);
      if (cmpOk === false) return tri([
        '所以该比较式不成立。', 'Therefore the comparison does not hold.', '所以 (Therefore)：该比较式不成立。'
      ]);
      return tri([
        '所以比较结果为 ' + S + '。', 'Therefore the comparison result is ' + S + '.', '所以 (Therefore)：比较结果为 ' + S + '。'
      ]);
    }
    return tri([
      '所以结果为 ' + S + '。', 'Therefore the result is ' + S + '.', '所以 (Therefore)：结果为 ' + S + '。'
    ]);
  }

  /**
   * 「设元」行：仅对真实检测到的未知数字母生成（names 由 collectUnknowns 得到，
   * 已排除已赋值变量），纯算术 / 比较式 / 已赋值题 names 为空 → 返回 null，绝不编造。
   */
  function setUnknownLine(names) {
    if (!names || !names.length) return null;
    const zh = names.join('、'), en = names.join(', ');
    return tri([
      '设未知数为 ' + zh + '。',
      'Let the unknown' + (names.length > 1 ? 's' : '') + ' be ' + en + '.',
      '设未知数为 (Let the unknown be) ' + zh + '。'
    ]);
  }

  /**
   * 代入后的左边算式：用 replVar 把关系式左边里的未知数换成真实解，再 fmtTokens 紧凑化，
   * 乘号换成 ×，得到文档示例里的「3×5+5」这种代入数值过程。真实代入、不编造。
   */
  function substitutedLeft(eq, map, ctx) {
    try {
      const tokens = replVar(eq.left, map, ctx);
      return fmtTokens(tokens).replace(/\s*\*\s*/g, '×').replace(/\s+/g, '');
    } catch (e) { return ''; }
  }

  /**
   * 方程回代检验「文档式」：按《数学计算题标准答题格式》示例1，写成独占一行
   * 「检验：把 x = 5 代入原方程，左边 = 3×5+5 = 20 = 右边，成立。」，含真实代入数值过程。
   * r = { ok, left, right }；eq/map/ctx 用于生成代入算式 sub（缺失时只显示左右值）。
   */
  function checkEqText(label, r, isSystem, eq, map, ctx) {
    const L = numStr(clean(r.left)), R = numStr(clean(r.right));
    const what = isSystem ? '原方程组' : '原方程';
    const whatEn = isSystem ? 'the system of equations' : 'the original equation';
    const sub = (eq && map) ? substitutedLeft(eq, map, ctx) : '';
    const leftShow = sub && sub !== L ? (sub + ' = ' + L) : L;
    if (r.ok) return tri([
      '检验：把 ' + label + ' 代入' + what + '，左边 = ' + leftShow + ' = 右边，成立。',
      'Check: substitute ' + label + ' into ' + whatEn + ': left = ' + leftShow + ' = right, holds.',
      '检验 (Check)：把 ' + label + ' 代入 (Substitute) ' + what + '：左边 = ' + leftShow + ' = 右边，成立 (Holds)。'
    ]);
    return tri([
      '检验：把 ' + label + ' 代入' + what + '，左边 = ' + leftShow + '，右边 = ' + R + '，不成立。',
      'Check: substitute ' + label + ' into ' + whatEn + ': left = ' + leftShow + ', right = ' + R + ', does not hold.',
      '检验 (Check)：把 ' + label + ' 代入 (Substitute) ' + what + '：左边 = ' + leftShow + '，右边 = ' + R + '，不成立 (Fails)。'
    ]);
  }

  /**
   * 分式方程验根（通用回退分支专用）：从方程两侧 token 中提取所有「含未知数的分母」，
   * 用引擎真实的 replVar + parse 代入该组解计算分母值，生成文档要求的验根文字
   * （《数学计算题标准答题格式》示例4：「检验：当 x=2 时，x(x−1)=2≠0，所以 x=2 是原方程的解」）。
   * 非分式方程（无含未知数的分母）返回 null；分母值实际算得 0 时如实提示增根。
   * 全程只做展示，所有数值来自真实求值，绝不编造。
   */
  function fractionCheckText(eq, map, ctx) {
    // 取 / 后紧跟的一个「分母因子」：括号组整体，或单个 id/num（可带 ^指数）。
    const takeFactor = (tokens, start) => {
      if (start >= tokens.length) return null;
      const t0 = tokens[start];
      let end;
      if (t0.t === '(') {
        let depth = 0; end = start;
        for (let k = start; k < tokens.length; k++) {
          if (tokens[k].t === '(') depth++;
          else if (tokens[k].t === ')') { depth--; if (depth === 0) { end = k + 1; break; } }
        }
        if (depth !== 0) return null;
      } else if (t0.t === 'num' || t0.t === 'id') {
        end = start + 1;
        if (tokens[end] && tokens[end].t === '^') { end++; if (tokens[end]) end++; }
      } else return null;
      return [start, end];
    };
    const dens = [];
    for (const side of [eq.left, eq.right]) {
      if (!side) continue;
      for (let i = 0; i < side.length; i++) {
        if (side[i].t === '/') {
          const f = takeFactor(side, i + 1);
          if (f) dens.push(side.slice(f[0], f[1]));
        }
      }
    }
    // 只验含未知数的分母；纯常数分母（如 /2）不构成增根风险，跳过以免噪声。
    const varDens = dens.filter((d) => d.some((t) => t.t === 'id'));
    if (!varDens.length) return null;
    const items = [];
    let zero = false;
    for (const d of varDens) {
      let v;
      try { v = clean(parse(replVar(d, map, ctx), ctx)); } catch (e) { continue; }
      const txt = fmtTokens(d).replace(/\s*\*\s*/g, '×').replace(/\s+/g, '').replace(/-/g, '−');
      items.push(txt + ' = ' + numStr(v));
      if (!Number.isFinite(v) || Math.abs(v) < 1e-12) zero = true;
    }
    if (!items.length) return null;
    const label = Object.keys(map).map((k) => k + ' = ' + numStr(map[k])).join(' , ');
    const dtext = items.join('，');
    if (!zero) return tri([
      '检验：当 ' + label + ' 时，分母 ' + dtext + ' ≠ 0，故 ' + label + ' 是原方程的解。',
      'Check: at ' + label + ', denominator ' + dtext + ' ≠ 0, so ' + label + ' is a solution of the original equation.',
      '检验 (Check)：当 ' + label + ' 时，分母 ' + dtext + ' ≠ 0，故 ' + label + ' 是原方程的解 (Solution)。'
    ]);
    return tri([
      '检验：当 ' + label + ' 时，分母 ' + dtext + '，故 ' + label + ' 是增根，舍去。',
      'Check: at ' + label + ', denominator ' + dtext + ', so ' + label + ' is extraneous and discarded.',
      '检验 (Check)：当 ' + label + ' 时，分母 ' + dtext + '，故 ' + label + ' 是增根 (Extraneous)，舍去。'
    ]);
  }

  /** 展示用紧凑化：去掉 ^ 与加减号两侧空格，让 x ^ 2 + y ^ 2 显示为 x^2+y^2。 */
  function tightMath(s) {
    return String(s).replace(/\s*\^\s*/g, '^').replace(/\s*([+\-])\s*/g, '$1').trim();
  }
  function disp(tokens) { return tightMath(fmtTokens(tokens)); }
  /** 结果串 → 解答题里的「范围」写法：且号换成逗号（引擎同样认逗号）。 */
  function rangeMath(out) {
    return tightMath(String(out).replace(/ ∧ /g, ', ')).replace(/,(?=\S)/g, ', ');
  }

  /** 识别「圆盘 ∩ 两个过原点的正交半平面」；识别不了返回 null。 */
  function ineqGeometry(eqs, names) {
    if (!eqs || eqs.length < 2) return null;
    const nm = names.slice().sort();
    if (nm.length !== 2 || nm[0] !== 'x' || nm[1] !== 'y') return null;
    const FLIP = { '≤': '≥', '≥': '≤', '<': '>', '>': '<', '=': '=', '≠': '≠' };
    const circleSide = (s) => s === 'x^2+y^2' || s === 'y^2+x^2' ||
                              s === 'x²+y²' || s === 'y²+x²';
    const asNum = (s) => /^-?\d+(?:\.\d+)?$/.test(s) ? Number(s) : null;
    let circle = null;
    const hp = {}, texts = [];
    for (const eq of eqs) {
      const L = disp(eq.left), R = disp(eq.right), op = opStr(eq.op);
      const text = L + ' ' + op + ' ' + R;
      texts.push(text);
      const Ln = asNum(L), Rn = asNum(R);
      // 圆盘：x^2+y^2 ≤ c / c ≥ x^2+y^2（c > 0），只认有界的 ≤ / <
      if (circleSide(L) && Rn !== null && Rn > 0 && (op === '≤' || op === '<')) {
        if (circle) return null;
        circle = { c: Rn, closed: op === '≤', text };
        continue;
      }
      if (circleSide(R) && Ln !== null && Ln > 0 && (op === '≥' || op === '>')) {
        if (circle) return null;
        circle = { c: Ln, closed: op === '≥', text };
        continue;
      }
      // 半平面：x / y 与 0 比较，兼容 0 ≤ x 这类反向写法
      let axis = null, dir = null;
      if ((L === 'x' || L === 'y') && Rn === 0) { axis = L; dir = op; }
      else if ((R === 'x' || R === 'y') && Ln === 0) { axis = R; dir = FLIP[op]; }
      if (axis && (dir === '≥' || dir === '≤' || dir === '>' || dir === '<')) {
        if (hp[axis]) return null;
        hp[axis] = { axis, dir, strict: dir === '>' || dir === '<', text };
        continue;
      }
      return null;   // 有识别不了的约束 → 不启用几何描述
    }
    if (!circle || !hp.x || !hp.y) return null;
    const xPos = hp.x.dir === '≥' || hp.x.dir === '>';
    const yPos = hp.y.dir === '≥' || hp.y.dir === '>';
    const r = Math.sqrt(circle.c);
    return {
      circle, hp, texts,
      quadrant: xPos ? (yPos ? 1 : 4) : (yPos ? 2 : 3),
      radiusText: Number.isInteger(r) ? String(r) : '√' + numStr(circle.c),
      unit: circle.c === 1,
      strictAxes: hp.x.strict || hp.y.strict
    };
  }

  /** 方位短语：[zh, en, 双语]。 */
  function halfPlanePos(h) {
    if (h.axis === 'x') {
      if (h.dir === '≥') return ['y 轴右侧或 y 轴上', 'on or to the right of the y-axis', 'y 轴右侧或轴上 (right of / on y-axis)'];
      if (h.dir === '>') return ['y 轴右侧（不含 y 轴）', 'strictly to the right of the y-axis', 'y 轴右侧、不含 y 轴 (right of y-axis)'];
      if (h.dir === '≤') return ['y 轴左侧或 y 轴上', 'on or to the left of the y-axis', 'y 轴左侧或轴上 (left of / on y-axis)'];
      return ['y 轴左侧（不含 y 轴）', 'strictly to the left of the y-axis', 'y 轴左侧、不含 y 轴 (left of y-axis)'];
    }
    if (h.dir === '≥') return ['x 轴上方或 x 轴上', 'on or above the x-axis', 'x 轴上方或轴上 (above / on x-axis)'];
    if (h.dir === '>') return ['x 轴上方（不含 x 轴）', 'strictly above the x-axis', 'x 轴上方、不含 x 轴 (above x-axis)'];
    if (h.dir === '≤') return ['x 轴下方或 x 轴上', 'on or below the x-axis', 'x 轴下方或轴上 (below / on x-axis)'];
    return ['x 轴下方（不含 x 轴）', 'strictly below the x-axis', 'x 轴下方、不含 x 轴 (below x-axis)'];
  }

  const QUADRANT_NAME = [null,
    ['第一象限', 'the first quadrant'],
    ['第二象限', 'the second quadrant'],
    ['第三象限', 'the third quadrant'],
    ['第四象限', 'the fourth quadrant']];

  /** 几何形状名：[zh, en]。 */
  function shapeName(g) {
    const q = QUADRANT_NAME[g.quadrant];
    return [
      (g.unit ? '单位圆' : '半径为 ' + g.radiusText + ' 的圆') + '在' + q[0] + '内的四分之一圆盘',
      'the quarter disk of ' + (g.unit ? 'the unit circle' : 'the circle with radius ' + g.radiusText) + ' in ' + q[1]
    ];
  }

  /** 几何题的解答题推导行（不含「解：」「∴」「答：」）。 */
  function geometryLines(g, out) {
    const A = g.circle.text, Bx = g.hp.x.text, By = g.hp.y.text;
    const r = g.radiusText, sh = shapeName(g);
    const setTxt = '{(x,y) | ' + g.texts.join(' , ') + '}';
    const rng = rangeMath(out);
    const bnd = g.circle.closed
      ? ['（包括边界）', ' (including the boundary)', '（含边界 / incl. boundary）']
      : ['（不包括边界）', ' (excluding the boundary)', '（不含边界 / excl. boundary）'];
    // 第一象限可精确说「正半轴」，其余象限统一说「坐标轴」，避免把负半轴说成正半轴。
    const ax = g.strictAxes
      ? ['（不包括坐标轴）', ' (excluding the axes)', '（不含坐标轴 / excl. axes）']
      : g.quadrant === 1
        ? ['（包括坐标轴正半轴）', ' (including the positive axes)', '（含坐标轴正半轴 / incl. positive axes）']
        : ['（包括坐标轴）', ' (including the axes)', '（含坐标轴 / incl. axes）'];
    const half = (h) => {
      const p = halfPlanePos(h);
      return tri([
        '由不等式 ' + h.text + ' 可知，点 (x,y) 在 ' + p[0] + '。',
        'From ' + h.text + ', the point (x,y) lies ' + p[1] + '.',
        '由不等式 ' + h.text + ' 可知 (From ' + h.text + ')：点 (x,y) 在 ' + p[2] + '。'
      ]);
    };
    return [
      tri(g.circle.closed ? [
        '由不等式 ' + A + ' 及圆的定义（x²+y² 是点 (x,y) 到原点距离的平方）可知，点 (x,y) 在以原点 (0,0) 为圆心、半径为 ' + r + ' 的圆内或圆上。',
        'From ' + A + ' and the definition of a circle (x²+y² is the squared distance to the origin), (x,y) lies inside or on the circle centered at (0,0) with radius ' + r + '.',
        '由不等式 ' + A + ' 及圆的定义 (Definition of circle)：点 (x,y) 在半径 ' + r + ' 的圆内或圆上 (inside or on)。'
      ] : [
        '由不等式 ' + A + ' 及圆的定义（x²+y² 是点 (x,y) 到原点距离的平方）可知，点 (x,y) 在以原点 (0,0) 为圆心、半径为 ' + r + ' 的圆内（不含圆周）。',
        'From ' + A + ' and the definition of a circle (x²+y² is the squared distance to the origin), (x,y) lies strictly inside the circle centered at (0,0) with radius ' + r + '.',
        '由不等式 ' + A + ' 及圆的定义 (Definition of circle)：点 (x,y) 在半径 ' + r + ' 的圆内、不含圆周 (strictly inside)。'
      ]),
      half(g.hp.x),
      half(g.hp.y),
      tri([
        '因此，同时满足 ' + Bx + ' 和 ' + By + ' 的点在' + QUADRANT_NAME[g.quadrant][0] + ax[0] + '。',
        'Therefore, points satisfying both ' + Bx + ' and ' + By + ' lie in ' + QUADRANT_NAME[g.quadrant][1] + ax[1] + '.',
        '因此 (Therefore)：同时满足 ' + Bx + ' 和 ' + By + ' 的点在' + QUADRANT_NAME[g.quadrant][0] + ' (' + QUADRANT_NAME[g.quadrant][1] + ')' + ax[2] + '。'
      ]),
      tri([
        '再与 ' + A + ' 取交集，得不等式组的解为：' + setTxt,
        'Intersecting with ' + A + ' gives the solution: ' + setTxt,
        '再与 ' + A + ' 取交集 (Intersect)，得解 (solution)：' + setTxt
      ]),
      tri([
        '即' + sh[0] + bnd[0] + '。',
        'That is, ' + sh[1] + bnd[1] + '.',
        '即 (That is)：' + sh[0] + bnd[2] + '。'
      ]),
      tri([
        '其范围可表示为：' + rng,
        'Its range can be written as: ' + rng,
        '其范围可表示为 (Range)：' + rng
      ])
    ];
  }

  /** 「答」行：自然语言结论 + 与 ∴ 一致的规范范围；非无解结果按统一规则写「解为」。 */
  function geometryAnswer(g, out) {
    const sh = shapeName(g), rng = rangeMath(out);
    return tri([
      '原不等式组的解为' + sh[0] + (g.circle.closed ? '（含边界）' : '（不含边界）') + '，即 ' + rng + '。',
      'The solution is ' + sh[1] + (g.circle.closed ? ' (including the boundary)' : ' (excluding the boundary)') + ', namely ' + rng + '.',
      '原不等式组的解为 (Solution)：' + sh[0] + (g.circle.closed ? '（含边界）' : '（不含边界）') + '，即 ' + rng + '。'
    ]);
  }

  /** 关系式 → 「左式 − 右式」的紧凑写法（数字不套多余括号，右式为 0 时省略 − 0）。 */
  function fExprText(eq) {
    const tidy = (s) => String(s).replace(/\s*\*\s*/g, '*').replace(/\s*\/\s*/g, '/');
    const L = tidy(disp(eq.left)), R = disp(eq.right);
    if (R === '0') return L;
    return L + ' - ' + tidy(/^-?\d+(?:\.\d+)?$/.test(R) ? R : '(' + R + ')');
  }

  /** 一元一次式 → [常数项, 一次项系数]；二次及以上 / 含其它变量 / 非整式 → null。 */
  function linearCoefs(tokens, name, ctx) {
    let p;
    try { p = parsePoly(tokens, ctx); } catch (e) { return null; }
    if (!p || !Array.isArray(p.terms)) return null;
    let c0 = 0, c1 = 0;
    for (const t of p.terms) {
      const keys = Object.keys(t.v || {});
      if (keys.length === 0) c0 += t.c;
      else if (keys.length === 1 && keys[0] === name && t.v[name] === 1) c1 += t.c;
      else return null;
    }
    return Number.isFinite(c0) && Number.isFinite(c1) ? [clean(c0), clean(c1)] : null;
  }

  /** 单变量简单解集 → 「x 取…的一切实数」的 [zh, en, 双语]；无法严格解析时返回 null。 */
  function solutionPhrase(out) {
    const S = String(out == null ? '' : out).trim();
    if (!S || S === '∅' || S.indexOf('∈') !== -1 || /[∧∩,，]/.test(S)) return null;
    const REL = { '≥': 'ge', '≤': 'le', '>': 'gt', '<': 'lt', '=': 'eq' };
    const FLIP = { gt: 'lt', lt: 'gt', ge: 'le', le: 'ge', eq: 'eq' };
    const PH = {
      gt: ['大于', 'greater than'], lt: ['小于', 'less than'],
      ge: ['不小于', 'at least'], le: ['不大于', 'at most'], eq: ['等于', 'equal to']
    };
    const valOk = (v) => /^-?(?:\d+(?:\.\d+)?|π(?:\/\d+)?|\d*√\d+)$/.test(String(v).replace(/\s/g, ''));
    const parsed = [];
    for (const s of S.split(/\s*(?:∨|∪|;)\s*/).filter(Boolean)) {
      const t = s.trim();
      const m2 = /^(.+?)\s*(≤|≥|<|>)\s*([A-Za-z?][A-Za-z0-9_]*)\s*(≤|≥|<|>)\s*(.+)$/.exec(t);
      if (m2) {
        const A = m2[1].trim(), B = m2[5].trim();
        if (!valOk(A) || !valOk(B)) return null;
        parsed.push({ nm: m2[3], pieces: [[FLIP[REL[m2[2]]], A], [REL[m2[4]], B]] });
        continue;
      }
      const m1 = /^([A-Za-z?][A-Za-z0-9_]*)\s*(≤|≥|<|>|=)\s*(.+)$/.exec(t);
      if (m1 && valOk(m1[3])) { parsed.push({ nm: m1[1], pieces: [[REL[m1[2]], m1[3].trim()]] }); continue; }
      const m1r = /^(.+?)\s*(≤|≥|<|>|=)\s*([A-Za-z?][A-Za-z0-9_]*)$/.exec(t);
      if (m1r && valOk(m1r[1])) { parsed.push({ nm: m1r[3], pieces: [[FLIP[REL[m1r[2]]], m1r[1].trim()]] }); continue; }
      return null;
    }
    if (!parsed.length) return null;
    const nm = parsed[0].nm;
    if (parsed.some((p) => p.nm !== nm)) return null;
    if (parsed.length === 1 && parsed[0].pieces.length === 1 && parsed[0].pieces[0][0] === 'eq') {
      const v = parsed[0].pieces[0][1];
      return [nm + ' 只能取 ' + v, nm + ' can only be ' + v,
              nm + ' 只能取 ' + v + ' (can only be ' + v + ')'];
    }
    const zh = parsed.map((p) => p.pieces.map((q) => PH[q[0]][0] + ' ' + q[1]).join(' 且'));
    const en = parsed.map((p) => p.pieces.map((q) => PH[q[0]][1] + ' ' + q[1]).join(' and '));
    return [
      nm + ' 取' + zh.join(' 或') + ' 的一切实数',
      nm + ' can be any real number ' + en.join(' or '),
      nm + ' 取' + zh.join(' 或') + ' 的一切实数 (any real number ' + en.join(' or ') + ')'
    ];
  }

  /**
   * 一元一次不等式的经典解答题步骤（不含「解：」「∴」「答」）：
   *   两边同时减去常数 → 保留未化简算式 → 化简 → 两边同除系数（负数变号）→ 结论。
   * 系数由 parsePoly 真实解析，每一步的算式都由系数构造；只有算出的边界值与关系符
   * 都与引擎结果串一致时才启用，否则返回 null 交回 f(x) 列表法，绝不编造。
   */
  function linearSolution(eq, name, out, ctx) {
    const L = linearCoefs(eq.left, name, ctx), R = linearCoefs(eq.right, name, ctx);
    if (!L || !R) return null;
    const aL = L[1], bL = L[0], aR = R[1], bR = R[0];
    const a = clean(aL - aR);
    if (!Number.isFinite(a) || Math.abs(a) < 1e-12) return null;
    const op = opStr(eq.op);
    const FLIPOP = { '<': '>', '>': '<', '≤': '≥', '≥': '≤' };
    const op2 = a < 0 ? FLIPOP[op] : op;
    if (!op2) return null;
    const v = clean((bR - bL) / a);
    if (!Number.isFinite(v)) return null;
    const S = String(out == null ? '' : out).trim();
    if (/[∨∪∧∩,，]/.test(S)) return null;
    // 边界必须是纯数字（π / √ 等符号边界不套用初等解法，避免与 ∴ 行的写法不一致）。
    const tail = S.replace(/^.*?[≤≥<>=]\s*/, '').trim();
    if (!/^-?\d+(?:\.\d+)?$/.test(tail)) return null;
    const bs = boundaryNums(S);
    if (bs.length !== 1 || Math.abs(bs[0] - v) > 1e-9) return null;
    if (((/(≤|≥|<|>|=)/.exec(S) || [])[1]) !== op2) return null;

    const num = (x) => numStr(clean(x)).replace(/-/g, '−');
    const coef = (c, nm) => Math.abs(c - 1) < 1e-12 ? nm
      : Math.abs(c + 1) < 1e-12 ? '−' + nm : num(c) + nm;
    const lines = [];
    const rightRaw = bL > 0 ? num(bR) + ' − ' + num(bL)
                   : bL < 0 ? num(bR) + ' + ' + num(-bL) : num(bR);
    if (aR === 0 && bL !== 0) {
      const act = bL > 0 ? '减去 ' + num(bL) : '加上 ' + num(-bL);
      const actEn = bL > 0 ? 'Subtract ' + num(bL) + ' from both sides'
                           : 'Add ' + num(-bL) + ' to both sides';
      lines.push(tri([
        '两边同时' + act + '，得：',
        actEn + ':',
        '两边同时' + act + ' (Both sides)：'
      ]));
      lines.push(coef(aL, name) + ' ' + op + ' ' + rightRaw);
      lines.push(coef(a, name) + ' ' + op + ' ' + num(bR - bL));
    } else if (aR !== 0) {
      lines.push(tri([
        '移项并合并同类项，得：',
        'Move the terms in ' + name + ' to the left and combine:',
        '移项并合并同类项 (Rearrange)：'
      ]));
      lines.push(coef(a, name) + ' ' + op + ' ' + num(bR - bL));
    }
    // aR = 0 且 bL = 0 时原式已是最简，无需再抄一遍，直接做除法（若有）。
    if (Math.abs(a - 1) > 1e-12) {
      const inv = clean(1 / a);
      const niceInv = Number.isFinite(inv) && Math.abs(inv - Math.round(inv)) < 1e-9 && Math.abs(inv) > 1;
      const mul = niceInv;
      const k = niceInv ? inv : a;
      const dir = k < 0;
      const act = (mul ? '两边同时乘以 ' : '两边同时除以 ') + num(k) +
                  (dir ? '（负数，不等号方向改变）' : '（正数，不等号方向不变）') + '，得：';
      const actEn = (mul ? 'Multiply both sides by ' : 'Divide both sides by ') + num(k) +
                    (dir ? ' (negative, reverse the inequality sign)' : ' (positive, the sign stays)') + ':';
      lines.push(tri([act, actEn,
        (mul ? '两边同时乘以 ' : '两边同时除以 ') + num(k) +
        '（' + (dir ? '变号 / reverse' : '不变号 / sign stays') + '）：']));
      lines.push(name + ' ' + op2 + ' ' + num(v));
    }
    return { lines: lines };
  }

  /**
   * 一元一次方程的「文档式逐步移项」：严格复现《数学计算题标准答题格式》示例1
   *   3x + 5 = 20  →  3x = 20 − 5  →  3x = 15  →  x = 5
   * 系数由 linearCoefs 真实解析、每一步算式都由系数构造；仅当算出的解与引擎结果串
   * 完全一致时才启用，否则返回 null 交回「移项标准化 / 解得」通用分支，绝不编造。
   * 只处理 ax + b = c（右边无未知数、关系符为 =）的最简一元一次方程，其余题型不套用。
   */
  function linearEquationSteps(eq, name, out, ctx) {
    if (!eq || eq.op !== '=') return null;
    const L = linearCoefs(eq.left, name, ctx), R = linearCoefs(eq.right, name, ctx);
    if (!L || !R) return null;
    const aL = L[1], bL = L[0], aR = R[1], bR = R[0];
    if (Math.abs(aR) > 1e-12) return null;          // 右边含未知数 → 交回通用分支
    const a = clean(aL);
    if (!Number.isFinite(a) || Math.abs(a) < 1e-12) return null;
    const v = clean((bR - bL) / a);
    if (!Number.isFinite(v)) return null;
    // 结果串必须是单个 name=数值（允许下标名），且与真实解吻合，避免与 ∴/结果行打架。
    const S = String(out == null ? '' : out).trim();
    const sols = parseSolutions(S);
    if (sols.length !== 1) return null;
    if (stripSubscript(sols[0].name) !== stripSubscript(name)) return null;
    if (!Number.isFinite(sols[0].num) || Math.abs(sols[0].num - v) > 1e-9) return null;

    // 移项链里的减号统一用文档字形 −（U+2212），与示例「20 − 5」一致。
    const num = (x) => numStr(clean(x)).replace(/-/g, '−');
    const coef = (c) => Math.abs(c - 1) < 1e-12 ? name
      : Math.abs(c + 1) < 1e-12 ? '−' + name : num(c) + name;
    const lines = [];
    // 左边有常数项时才有「移项 / 合并」两步：把常数移到右边变号，再算出净值。
    // 左边无常数项（如 4x=12）则跳过这两步，避免写出与原式重复的算式。
    if (Math.abs(bL) > 1e-12) {
      const sign = bL > 0 ? ' − ' : ' + ';
      lines.push(coef(a) + ' = ' + num(bR) + sign + num(Math.abs(bL)));
      lines.push(coef(a) + ' = ' + num(bR - bL));
    }
    // 「系数化为 1」：系数为 +1 时移项/合并末行已是解、跳过；否则（含 −1）显式写出解。
    if (Math.abs(a - 1) > 1e-12) {
      lines.push(name + ' = ' + num(v));
    }
    return { lines: lines };
  }

  /**
   * 一元二次方程 ax²+bx+c=0 的「判别式 + 求根公式」过程（文档示例2）。
   * 仅当：单方程单未知数、op 为 =、左减右是次数恰为 2 的一元整式、a/b/c 均为有限数、
   * 且由求根公式算出的根与引擎结果串 out 完全吻合时启用；否则返回 null 交回通用分支。
   * 所有系数 / Δ / 根都来自 parsePoly 与结果串，绝不编造。
   */
  function quadraticSteps(eq, name, out, ctx) {
    if (!eq || eq.op !== '=') return null;
    let cs = null;
    try {
      const p = polySub(parsePoly(asPolyTokens(eq.left), ctx),
                        parsePoly(asPolyTokens(eq.right), ctx));
      cs = polyCoefs1(p, name);
    } catch (e) { cs = null; }
    if (!cs || cs.length !== 3) return null;            // 必须恰为二次： [c, b, a]
    const c = clean(cs[0]), b = clean(cs[1]), a = clean(cs[2]);
    if (!Number.isFinite(a) || Math.abs(a) < 1e-12) return null;
    if (!Number.isFinite(b) || !Number.isFinite(c)) return null;
    const delta = clean(b * b - 4 * a * c);
    if (!Number.isFinite(delta)) return null;

    // 结果串解析：必须是单未知数的 1~2 个数值解。
    const sols = parseSolutions(String(out == null ? '' : out).trim());
    if (sols.length < 1 || sols.length > 2) return null;
    if (sols.some((s) => stripSubscript(s.name) !== stripSubscript(name) || !Number.isFinite(s.num))) return null;
    const roots = sols.map((s) => s.num).sort((x, y) => x - y);

    // 用求根公式真实算根并与结果串核对（容差 1e-6），避免过程与结果串打架。
    const fmtReq = [];
    const num = (x) => numStr(clean(x)).replace(/-/g, '−');
    if (delta > 1e-12) {
      const sq = Math.sqrt(delta);
      const r1 = clean((-b + sq) / (2 * a)), r2 = clean((-b - sq) / (2 * a));
      const rr = [r1, r2].sort((x, y) => x - y);
      if (rr.length !== roots.length || rr.some((v, i) => Math.abs(v - roots[i]) > 1e-6)) return null;
      fmtReq.push({ sq: sq, ddesc: '> 0', cnt: 'two' });
    } else if (Math.abs(delta) <= 1e-12) {
      const r = clean(-b / (2 * a));
      if (roots.length !== 1 || Math.abs(r - roots[0]) > 1e-6) return null;
      fmtReq.push({ sq: 0, ddesc: '', cnt: 'one' });
    } else {
      // Δ<0 无实根 → 结果串应为空 / NaN / ∅，不走本格式。
      return null;
    }

    const lines = [];
    // 「这里 a = …，b = …，c = …。」
    lines.push(tri([
      '这里 a = ' + num(a) + '，b = ' + num(b) + '，c = ' + num(c) + '。',
      'Here a = ' + num(a) + ', b = ' + num(b) + ', c = ' + num(c) + '.',
      '这里 (Here) a = ' + num(a) + '，b = ' + num(b) + '，c = ' + num(c) + '。'
    ]));
    // 「Δ = b² − 4ac = … = … > 0，」（Δ=0 时比较描述为空，避免「= 0 = 0」重复）
    const b2 = clean(b * b), fourac = clean(4 * a * c);
    const sub4 = fourac < 0 ? ('+ ' + num(-fourac)) : ('− ' + num(fourac));
    const cmp = fmtReq[0].ddesc ? (' ' + fmtReq[0].ddesc) : '';
    lines.push(tri([
      'Δ = b² − 4ac = (' + num(b) + ')² − 4×' + num(a) + '×' + num(c) +
        ' = ' + num(b2) + ' ' + sub4 + ' = ' + num(delta) + cmp + '，',
      'Δ = b² − 4ac = (' + num(b) + ')² − 4×' + num(a) + '×' + num(c) +
        ' = ' + num(b2) + ' ' + sub4 + ' = ' + num(delta) + cmp + ',',
      'Δ = b² − 4ac = (' + num(b) + ')² − 4×' + num(a) + '×' + num(c) +
        ' = ' + num(b2) + ' ' + sub4 + ' = ' + num(delta) + cmp + '，'
    ]));
    // 根的个数说明。
    lines.push(tri([
      fmtReq[0].cnt === 'two' ? '方程有两个不相等的实数根。' : '方程有两个相等的实数根。',
      fmtReq[0].cnt === 'two' ? 'The equation has two distinct real roots.' : 'The equation has two equal real roots.',
      (fmtReq[0].cnt === 'two' ? '有两个不等实根 (two distinct roots)' : '有两个相等实根 (equal roots)') + '。'
    ]));
    // 「由求根公式 x = (−b ± √Δ) / (2a)，得」
    lines.push(tri([
      '由求根公式 x = (−b ± √Δ) / (2a)，得',
      'By the quadratic formula x = (−b ± √Δ) / (2a), we get',
      '求根公式 (Quadratic formula) x = (−b ± √Δ) / (2a)，得'
    ]));
    // 「x = (5 ± √1) / 2 = (5 ± 1) / 2」
    const negB = clean(-b);
    const denom = clean(2 * a);
    const sqText = Math.abs(fmtReq[0].sq - Math.round(fmtReq[0].sq)) < 1e-12
      ? num(Math.round(fmtReq[0].sq)) : '√' + num(delta);
    lines.push('x = (' + num(negB) + ' ± √' + num(delta) + ') / ' + num(denom) +
               ' = (' + num(negB) + ' ± ' + sqText + ') / ' + num(denom));
    // 收尾的「所以 x₁ = …，x₂ = …。」由 buildSteps 通用收尾 soSentence 输出（用户要求统一所以句、不加答句）。
    return { lines: lines };
  }

  /**
   * 二元一次方程 ax+by=c 的系数：返回 [a, b, c]（对应 names[0], names[1], 常数右端）。
   * 用 parsePoly 真实解析；含二次项 / 交叉项 / 其它变量 / 未知数在分母一律 null。
   */
  function linearCoefs2(tokens, names, ctx) {
    let p;
    try { p = parsePoly(asPolyTokens(tokens), ctx); } catch (e) { return null; }
    const A = { c0: 0 }, n0 = names[0], n1 = names[1];
    A[n0] = 0; A[n1] = 0;
    for (const tm of p.terms) {
      const keys = Object.keys(tm.v);
      if (keys.length === 0) { A.c0 += tm.c; continue; }
      if (keys.length === 1 && keys[0] === n0 && tm.v[n0] === 1) { A[n0] += tm.c; continue; }
      if (keys.length === 1 && keys[0] === n1 && tm.v[n1] === 1) { A[n1] += tm.c; continue; }
      return null;
    }
    return [clean(A[n0]), clean(A[n1]), clean(A.c0)];  // [x系数, y系数, 常数项]；移项 c = 右常数 − 左常数
  }

  /**
   * 二元一次方程组的「加减消元」过程（文档示例3）：
   *   ① 2x + y = 7 / ② x − y = 2
   *   ① + ②，消去 y，得 / 3x = 9 / x = 3
   *   把 x = 3 代入 ②，得 / 3 − y = 2 / y = 1
   *   检验：… / 所以方程组的解为 …
   * 仅当两条方程都是二元一次、消元系数成整数倍、且结果与结果串吻合时启用；否则 null。
   */
  function systemElimSteps(eqs, names, out, ctx) {
    if (!eqs || eqs.length !== 2 || names.length !== 2) return null;
    if (eqs.some((e) => e.op !== '=')) return null;
    const E1 = linearCoefs2(eqs[0].left, names, ctx), E2 = linearCoefs2(eqs[1].left, names, ctx);
    const R1 = linearCoefs2(eqs[0].right, names, ctx), R2 = linearCoefs2(eqs[1].right, names, ctx);
    if (!E1 || !E2 || !R1 || !R2) return null;
    // 移项到 ax + by = c：左系数 - 右系数，常数 = 右常数 - 左常数。
    const a1 = clean(E1[0] - R1[0]), b1 = clean(E1[1] - R1[1]), c1 = clean(R1[2] - E1[2]);
    const a2 = clean(E2[0] - R2[0]), b2 = clean(E2[1] - R2[1]), c2 = clean(R2[2] - E2[2]);
    if (![a1, b1, c1, a2, b2, c2].every(Number.isFinite)) return null;
    const n0 = names[0], n1 = names[1];
    // 结果串解析：必须是 n0=?,n1=? 单组解。
    const sols = parseSolutions(String(out == null ? '' : out).trim());
    if (sols.length !== 2) return null;
    const map = {};
    for (const s of sols) map[stripSubscript(s.name)] = s.num;
    if (!Number.isFinite(map[n0]) || !Number.isFinite(map[n1])) return null;
    const chk = (a, b, c) => Math.abs(a * map[n0] + b * map[n1] - c) < 1e-6;
    if (!chk(a1, b1, c1) || !chk(a2, b2, c2)) return null;

    const num = (x) => numStr(clean(x)).replace(/-/g, '−');
    const gcd = (x, y) => { x = Math.abs(Math.round(x)); y = Math.abs(Math.round(y)); while (y) { const r = x % y; x = y; y = r; } return x || 1; };
    // 项显示：系数 1 省略、数字与变量间不留空格、首项不带 +。
    const atom = (coef, nm) => (Math.abs(Math.abs(coef) - 1) < 1e-12 ? '' : num(Math.abs(coef))) + nm;
    const term = (coef, nm, first) => {
      if (Math.abs(coef) < 1e-12) return '';
      const lead = first ? (coef < 0 ? '−' : '') : (coef < 0 ? ' − ' : ' + ');
      return lead + atom(coef, nm);
    };
    const eqText = (a, b, c) => (term(a, n0, true) + term(b, n1, false) + ' = ' + num(c)).trim();

    // 消元：先尝试消去 n1（用 b 系数）；若两式 b 系数都为 0 则改消 n0（用 a 系数）。
    const ka1 = (Math.abs(b1) > 1e-12 || Math.abs(b2) > 1e-12) ? b1 : a1;
    const ka2 = (Math.abs(b1) > 1e-12 || Math.abs(b2) > 1e-12) ? b2 : a2;
    const elimName = (Math.abs(b1) > 1e-12 || Math.abs(b2) > 1e-12) ? n1 : n0;
    if (Math.abs(ka1) < 1e-12 || Math.abs(ka2) < 1e-12) return null;
    const g = gcd(ka1, ka2);
    let m1 = clean(ka2 / g), m2 = clean(-ka1 / g);
    if (m1 < 0) { m1 = -m1; m2 = -m2; }               // 让第一式系数为正，显示更自然
    const ma = clean(m1 * ((elimName === n1) ? a1 : b1) + m2 * ((elimName === n1) ? a2 : b2));
    let mc = clean(m1 * c1 + m2 * c2);
    if (Math.abs(ma) < 1e-12) return null;
    let coefA = ma;
    if (coefA < 0) { coefA = -coefA; mc = -mc; }       // x 系数为负时整式变号
    const keepName = (elimName === n1) ? n0 : n1;
    const opWord = (mid) => mid === '+' ? '加' : '减';
    const m1txt = Math.abs(m1 - 1) < 1e-12 ? '' : num(m1) + '×';
    const m2txt = Math.abs(m2) < 1e-12 ? '' : (Math.abs(Math.abs(m2) - 1) < 1e-12 ? '' : num(Math.abs(m2)) + '×');

    const lines = [];
    lines.push('① ' + eqText(a1, b1, c1));
    lines.push('② ' + eqText(a2, b2, c2));
    const elimLine = '① ' + (m2 === 0 ? '' : (m2 < 0 ? '− ' : '+ ') + m2txt + '②') + '，消去 ' + elimName + '，得';
    lines.push(tri([
      elimLine,
      elimLine.replace('①', 'Eq.①').replace('②', 'Eq.②').replace('，消去', ', eliminate').replace('，得', ', get'),
      elimLine
    ]));
    lines.push(atom(coefA, keepName) + ' = ' + num(mc));
    lines.push(keepName + ' = ' + num(clean(mc / coefA)));
    // 回代到另一条方程求被消去的未知数：把 ② 里 keepName 换成数值，其它项与常数原样。
    const kp = map[keepName];
    const elimCoef = (elimName === n1) ? b2 : a2;       // ②里 elimName 的系数
    const knownCoef = (keepName === n0) ? a2 : b2;      // ②里 keepName 的系数
    const knownPart = clean(knownCoef * kp);
    lines.push(tri([
      '把 ' + keepName + ' = ' + num(kp) + ' 代入 ②，得',
      'Substitute ' + keepName + ' = ' + num(kp) + ' into Eq.②, get',
      '把 (Substitute) ' + keepName + ' = ' + num(kp) + ' 代入 ②，得'
    ]));
    const backLead = elimCoef < 0 ? ' − ' : ' + ';
    lines.push(num(knownPart) + backLead + atom(elimCoef, elimName) + ' = ' + num(c2));
    lines.push(elimName + ' = ' + num(map[elimName]));
    // 检验行（文档示例3：代入①）
    const r1 = verifyEq(eqs[0], map, ctx);
    if (r1) {
      lines.push(tri([
        '检验：代入①，' + substitutedLeft(eqs[0], map, ctx) + ' = ' + num(r1.left) + '，成立。',
        'Check: substitute into Eq.①, ' + substitutedLeft(eqs[0], map, ctx) + ' = ' + num(r1.left) + ', holds.',
        '检验 (Check)：代入①，' + substitutedLeft(eqs[0], map, ctx) + ' = ' + num(r1.left) + '，成立。'
      ]));
    }
    return { lines: lines };
  }

  // ===== 三角函数「角度制特殊角」求值的过程（文档示例5）=====
  // 只识别 sin/cos/tan 作用于是特殊角（0/30/45/60/90/… 度）的情况，用精确值表生成
  //   ∵ sin30° = 1/2，cos60° = 1/2，tan45° = 1
  //   ∴ 原式 = 2×(1/2) + 3×(1/2) − 1
  //          = 3/2
  // 识别不了（非特殊角 / 含未知数 / 嵌套）返回 null，交回通用算术过程，绝不编造。

  /** 特殊角精确值：键为「函数|角度（度）」，值为 {exact 文本, num 数值}。 */
  const SPECIAL_TRIG = (function () {
    const T = {};
    const table = {
      sin: { 0: '0', 30: '1/2', 45: '√2/2', 60: '√3/2', 90: '1', 180: '0', 270: '−1', 360: '0' },
      cos: { 0: '1', 30: '√3/2', 45: '√2/2', 60: '1/2', 90: '0', 180: '−1', 270: '0', 360: '1' },
      tan: { 0: '0', 30: '√3/3', 45: '1', 60: '√3', 180: '0', 360: '0' }
    };
    for (const fn of Object.keys(table)) {
      for (const deg of Object.keys(table[fn])) {
        let num;
        try {
          num = fn === 'sin' ? Math.sin(deg * Math.PI / 180)
              : fn === 'cos' ? Math.cos(deg * Math.PI / 180)
              : Math.tan(deg * Math.PI / 180);
        } catch (e) { num = NaN; }
        T[fn + '|' + deg] = { exact: table[fn][deg], num: clean(Math.abs(num) < 1e-12 ? 0 : num) };
      }
    }
    return T;
  })();

  /** 从原始表达式里提取所有 sin/cos/tan(角度°) 调用；出现无法识别的角度返回 null。 */
  function scanTrigDegrees(expr) {
    const found = [];
    const seenRaw = {};
    const add = (m) => {
      if (seenRaw[m[0]]) return;
      seenRaw[m[0]] = true;
      const fn = m[1], deg = Number(m[2]);
      const key = fn + '|' + deg;
      if (!Object.prototype.hasOwnProperty.call(SPECIAL_TRIG, key)) return;
      found.push({ fn: fn, deg: deg, exact: SPECIAL_TRIG[key].exact, num: SPECIAL_TRIG[key].num, raw: m[0] });
    };
    // 带括号写法 sin(30°)：先按整体匹配并整段移除，剩下的再匹配无括号写法 sin30°。
    const work = String(expr);
    const re = /(sin|cos|tan)\s*\(\s*(-?\d+(?:\.\d+)?)\s*°\s*\)/g;
    let m;
    while ((m = re.exec(work)) !== null) add(m);
    const rest = work.replace(re, '');
    const re2 = /(sin|cos|tan)\s*(-?\d+(?:\.\d+)?)\s*°/g;
    while ((m = re2.exec(rest)) !== null) add(m);
    return found.length ? found : null;
  }

  /** 数值 → 可读文本：能化小分数就写分数，否则十进制。 */
  function fracText(x) {
    const r = approxRational(x, 1e-9);
    if (r) {
      if (r.q === 1) return String(r.p);
      return (r.p < 0 ? '−' : '') + Math.abs(r.p) + '/' + r.q;
    }
    return numStr(clean(x));
  }

  // ===== 展示层「有理数化分数」=====
  // 设计要点：引擎内部（求解、回代验证、过程生成）一律用小数，绝不改动；
  // 只在对外展示出口（getResult / getProcess / compute）把小数文本里的有理数
  // 换成分数。这样 parseSolutions 等仍能解析 out（Number("0.333...") 有效），
  // 而用户看到的结果与过程都是分数；回代时 UI 再把分数转回小数填入输入框。
  // 无理数（π、√2、e 等无限不循环小数）用连分数判定：分母≤1000 且误差<1e-9
  // 仍找不到有理逼近者视为无理，保留小数。

  /**
   * 连分数判定：若 |x| 是「简洁有理数」（分母 ≤ 1000、误差 < 1e-9）返回 {p,q}，
   * 否则 null（视为无理数 / 无限不循环小数）。整数也返回 null（无需化分数）。
   */
  function strongRational(x) {
    if (!Number.isFinite(x) || Number.isInteger(x)) return null;
    const ax = Math.abs(x);
    const tol = 1e-9, maxDen = 1000;
    let p0 = 0, q0 = 1, p1 = 1, q1 = 0, v = ax;
    for (let i = 0; i < 40; i++) {
      const a = Math.floor(v);
      const p2 = a * p1 + p0, q2 = a * q1 + q0;
      if (q2 > maxDen) break;
      if (Math.abs(p2 / q2 - ax) < tol) return { p: p2, q: q2 };
      p0 = p1; q0 = q1; p1 = p2; q1 = q2;
      const fr = v - a;
      if (fr < 1e-14) break;
      v = 1 / fr;
    }
    return null;
  }

  /**
   * 文本里的小数 token → 分数。仅匹配带小数点的数（含 ASCII - / U+2212 负号），
   * 整数、符号（π、√、k）、下标都不动。无理数小数原样保留。
   */
  function fractionizeText(s) {
    return String(s == null ? '' : s).replace(/([-−]?)(\d+\.\d+)/g, (m, sign, digits) => {
      const r = strongRational(Number(digits));
      if (!r) return m;
      if (r.q === 1) return sign + r.p;
      return sign + r.p + '/' + r.q;
    });
  }

  /** compute 的单个返回值：有理数小数→分数串；整数 / 无理数 / 非数值保持原值。 */
  function fractionizeValue(r) {
    if (typeof r === 'string') return fractionizeText(r);
    if (typeof r === 'number' && Number.isFinite(r)) {
      const s = fractionizeText(String(r));
      return s === String(r) ? r : s;
    }
    return r;
  }

  /** 把精确值分数串（如 1/2、√3/2）转成参与化简的数值，供逐步计算展示。 */
  function exactToNum(s) {
    s = String(s).replace(/−/g, '-');
    if (s.indexOf('√') === -1 && s.indexOf('/') !== -1) {
      const parts = s.split('/');
      return clean(Number(parts[0]) / Number(parts[1]));
    }
    const m = /^(√\d+)\/(\d+)$/.exec(s);
    if (m) return clean(Math.sqrt(Number(m[1].slice(1))) / Number(m[2]));
    if (/^√\d+$/.test(s)) return clean(Math.sqrt(Number(s.slice(1))));
    const v = Number(s);
    return Number.isFinite(v) ? v : NaN;
  }

  /**
   * 三角角度求值的过程行（文档示例5）。仅在表达式只由特殊角三角值 + 四则运算 + 括号
   * 构成、且结果串与用精确值算出的值吻合时启用；否则返回 null。
   */
  function trigDegreeLines(expr, out) {
    const hits = scanTrigDegrees(expr);
    if (!hits) return null;
    // 表达式里不能含 ° 之外的未知数 / 非三角函数调用（避免误套）。
    if (/[a-zA-Z?]/.test(expr.replace(/sin|cos|tan|deg/gi, ''))) return null;
    const lines = [];
    // ∵ 行：去重后列出每个特殊角的精确值。
    const seen = {};
    const because = [];
    for (const h of hits) {
      const key = h.fn + '|' + h.deg;
      if (seen[key]) continue;
      seen[key] = true;
      because.push(h.fn + h.deg + '° = ' + h.exact);
    }
    // 用 tri 拼∵行（三种语言只是符号差异，中文用∵/∴，英文用 since/therefore）
    lines.push(tri([
      '∵ ' + because.join('，'),
      'Since ' + because.join(', '),
      '∵ (Since) ' + because.join('，')
    ]));
    // ∴ 原式行：把每个 sin(30°) 替换成 (精确值) 的文本，乘号写成 ×。
    let subst = expr;
    for (const h of hits) {
      const rep = '(' + h.exact + ')';
      subst = subst.split(h.raw).join(rep);
    }
    subst = tightMath(subst.replace(/\*/g, '×').replace(/\s+/g, ''));
    lines.push(tri([
      '∴ 原式 = ' + subst,
      'Therefore the expression = ' + subst,
      '∴ 原式 (Expr) = ' + subst
    ]));
    // 收尾的「答：原式的值为 …」由 buildSteps 通用收尾统一输出（文档示例5只有答句）。
    return { lines: lines };
  }

  // ===== 对数 log(x, y)：互化 log(x,y)=z ⟺ x=y^z（y>0、y≠1、x>0）=====

  /**
   * 从 token 数组提取所有 log(...) 调用的参数 token 组。
   * 返回 [{ args:[真数token组, 底数token组?], start, end }]；args[0]=真数，args[1]=底数（单参数 log 时缺席）。
   * 只做结构扫描，不求值、不抛错。
   */
  function extractLogCalls(tokens) {
    const out = [];
    if (!Array.isArray(tokens)) return out;
    for (let i = 0; i < tokens.length - 1; i++) {
      if (tokens[i].t === 'id' && tokens[i].v === 'log' && tokens[i + 1].t === '(') {
        // 从第一个参数（i+2）开始扫描；depth 统计参数内部的嵌套括号。
        let depth = 0, j = i + 2, partStart = i + 2;
        const parts = [];
        for (; j < tokens.length; j++) {
          const tk = tokens[j];
          if (tk.t === '(') depth++;
          else if (tk.t === ')') {
            if (depth === 0) { parts.push(tokens.slice(partStart, j)); break; }  // 匹配的结束括号
            depth--;
          } else if (tk.t === ',' && depth === 0) {
            parts.push(tokens.slice(partStart, j));
            partStart = j + 1;
          }
        }
        out.push({ args: parts, start: i, end: j });
        i = j;
      }
    }
    return out;
  }

  /** 对 token 组求值（用于 log 参数）；失败返回 NaN。 */
  function evalLogArg(argTokens, ctx) {
    try { return parse(argTokens, ctx); } catch (e) { return NaN; }
  }

  /**
   * 诊断表达式里 log 调用的定义域问题：'arg'(真数≤0) / 'base'(底数≤0) / 'base1'(底数=1)。
   * 只对参数是可求有限常数的调用判定；含未知数/符号的跳过。全合法或无 log 返回 null。
   */
  function logDomainIssue(tokens, ctx) {
    for (const c of extractLogCalls(tokens)) {
      const a = c.args;
      if (!a.length) continue;
      const x = evalLogArg(a[0], ctx);
      const base = a.length >= 2 ? evalLogArg(a[1], ctx) : 10;
      if (!Number.isFinite(x) || !Number.isFinite(base)) continue;
      if (x <= 0) return 'arg';
      if (base <= 0) return 'base';
      if (Math.abs(base - 1) < 1e-12) return 'base1';
    }
    return null;
  }

  /**
   * 纯数值 log 求值的互化推导过程（仿 trigDegreeLines）。
   * 展示：设 log(x,y)=z ⟹ x=y^z ⟹ 求解 z。仅在单一 log 调用、参数有限、无其它未知数时启用。
   */
  function logLines(expr, out, ctx) {
    let ts;
    try { ts = markUnary(tokenize(normalize(expr))); } catch (e) { return null; }
    const calls = extractLogCalls(ts);
    if (calls.length !== 1) return null;
    // 除 log 调用自身外不得含其它字母标识符 / 未知数（避免对 log(x,2) 之类误套）
    const outside = ts.filter((_, i) => i < calls[0].start || i > calls[0].end);
    if (outside.some((tk) => tk.t === 'id' || tk.t === '?')) return null;
    const a = calls[0].args;
    if (a.length < 1 || a.length > 2) return null;
    const x = evalLogArg(a[0], ctx);
    const base = a.length === 2 ? evalLogArg(a[1], ctx) : 10;
    if (!Number.isFinite(x) || !Number.isFinite(base)) return null;
    const xTxt = fmtTokens(a[0]);
    const baseTxt = a.length === 2 ? fmtTokens(a[1]) : '10';
    const z = Number(out);
    if (!Number.isFinite(z)) return null;
    const lines = [];
    lines.push(tri([
      '设 log(' + xTxt + ', ' + baseTxt + ') = z',
      'Let log(' + xTxt + ', ' + baseTxt + ') = z',
      '设 log(' + xTxt + ', ' + baseTxt + ') = z (Let)'
    ]));
    lines.push(tri([
      '由 log(x,y) = z 得 x = y^z，即 ' + baseTxt + '^z = ' + xTxt,
      'From log(x,y) = z we get x = y^z, i.e. ' + baseTxt + '^z = ' + xTxt,
      '由 log(x,y)=z ⟹ x=y^z，即 (Then) ' + baseTxt + '^z = ' + xTxt
    ]));
    if (Number.isInteger(z) && Math.abs(z) < 100) {
      lines.push(tri([
        '即 ' + baseTxt + '^z = ' + baseTxt + '^' + z + '，解得 z = ' + z,
        'i.e. ' + baseTxt + '^z = ' + baseTxt + '^' + z + ', so z = ' + z,
        '即 z = ' + z + ' (Solve)'
      ]));
    } else {
      lines.push(tri([
        '解得 z = ' + numStr(z),
        'Solving gives z = ' + numStr(z),
        '解得 (Solve) z = ' + numStr(z)
      ]));
    }
    return { lines: lines };
  }

  /**
   * 对数方程的互化推导行：识别 log(A,B)=C（log 可在等式任一侧），
   * 按 log(x,y)=z ⟹ x=y^z 输出「A = B^C」的等价方程说明。
   * 只对单方程、单侧恰含一个 log 调用、另一侧重对数的情形启用，返回行数组。
   */
  function logEquationLine(eqs, ctx) {
    if (!eqs || eqs.length !== 1) return null;
    const eq = eqs[0];
    const lc = extractLogCalls(eq.left), rc = extractLogCalls(eq.right);
    let call, other;
    if (lc.length === 1 && rc.length === 0) { call = lc[0]; other = eq.right; }
    else if (rc.length === 1 && lc.length === 0) { call = rc[0]; other = eq.left; }
    else return null;
    const a = call.args;
    if (a.length < 1 || a.length > 2) return null;
    const xTxt = fmtTokens(a[0]);
    const baseTxt = a.length === 2 ? fmtTokens(a[1]) : '10';
    const cTxt = fmtTokens(other);
    return [tri([
      '由 log(x,y) = z ⟹ x = y^z，原方程化为 ' + xTxt + ' = ' + baseTxt + '^(' + cTxt + ')',
      'From log(x,y) = z ⟹ x = y^z, the equation becomes ' + xTxt + ' = ' + baseTxt + '^(' + cTxt + ')',
      '由 log(x,y)=z ⟹ x=y^z，化为 (Then) ' + xTxt + ' = ' + baseTxt + '^(' + cTxt + ')'
    ])];
  }

  /**
   * 分析「对数指数恒等式」：a^(log(M,a)) 或 a^(log(M,a)+log(N,a)+…)
   * 依据 a^log(a,M)=M 与 同底对数相加 log(M,a)+log(N,a)=log(M·N,a)，
   * 可统一化简为各真数之积 M·N·…。
   * 命中条件：底数 a 可求有限常数且 a>0、a≠1；指数每个 log 的底数等于 a；每个真数为常数或符号均可。
   * 返回 { a, baseTxt, mantissas:[token数组] }；否则 null。
   */
  function analyzeLogPower(tokens, ctx) {
    if (!Array.isArray(tokens)) return null;
    // 顶层必须恰有一个 '^'
    let caret = -1, depth = 0;
    for (let i = 0; i < tokens.length; i++) {
      const tk = tokens[i].t;
      if (tk === '(') depth++;
      else if (tk === ')') depth--;
      else if (tk === '^' && depth === 0) { if (caret !== -1) return null; caret = i; }
    }
    if (caret < 1 || caret >= tokens.length - 1) return null;
    const baseTks = tokens.slice(0, caret);
    const baseVal = evalLogArg(baseTks, ctx);
    if (!Number.isFinite(baseVal) || baseVal <= 0 || Math.abs(baseVal - 1) < 1e-12) return null;
    const baseTxt = fmtTokens(baseTks);

    // 指数部分：剥掉包裹整个指数的一层括号，再按顶层 '+' 切成若干项
    let exp = tokens.slice(caret + 1);
    while (exp.length >= 2 && exp[0].t === '(' && exp[exp.length - 1].t === ')') {
      let d = 0, covers = true;
      for (let i = 0; i < exp.length; i++) {
        if (exp[i].t === '(') d++;
        else if (exp[i].t === ')') { d--; if (d === 0 && i !== exp.length - 1) { covers = false; break; } }
      }
      if (!covers) break;
      exp = exp.slice(1, -1);
    }
    const terms = [];
    let cur = [], d = 0;
    for (const tk of exp) {
      if (tk.t === '(') d++;
      else if (tk.t === ')') d--;
      if (tk.t === '+' && d === 0) { terms.push(cur); cur = []; }
      else cur.push(tk);
    }
    if (cur.length) terms.push(cur);
    if (!terms.length) return null;

    const mantissas = [];
    for (const term of terms) {
      const calls = extractLogCalls(term);
      if (calls.length !== 1 || calls[0].start !== 0 || calls[0].end !== term.length - 1) return null;
      const a = calls[0].args;
      if (a.length < 1 || a.length > 2) return null;
      const mTks = a[0];
      if (!mTks.length) return null;
      const bVal = a.length === 2 ? evalLogArg(a[1], ctx) : 10;   // log(M) 默认底 10
      if (!Number.isFinite(bVal) || Math.abs(bVal - baseVal) > 1e-9) return null;
      mantissas.push(mTks);
    }
    return { a: baseVal, baseTxt: baseTxt, mantissas: mantissas };
  }

  /** 把 analyzeLogPower 命中的恒等式化简成「M*N*…」的结果 token，未命中返回 null。 */
  function simplifyLogPower(tokens, ctx) {
    const info = analyzeLogPower(tokens, ctx);
    if (!info) return null;
    const out = [];
    for (let i = 0; i < info.mantissas.length; i++) {
      if (i) out.push({ t: '*' });
      out.push({ t: '(' });
      for (const tk of info.mantissas[i]) out.push(tk);
      out.push({ t: ')' });
    }
    return out;
  }

  /** 对数指数恒等式的计算过程：a^(log(M,a)+log(N,a)) → M·N 的推导行。 */
  function logPowerLines(expr, out, ctx) {
    let ts;
    try { ts = markUnary(tokenize(normalize(expr))); } catch (e) { return null; }
    const info = analyzeLogPower(ts, ctx);
    if (!info) return null;
    const mTxts = info.mantissas.map((m) => fmtTokens(m));
    const prod = mTxts.join(' × ');
    const lines = [];
    lines.push(tri([
      '由 a^log(a,M) = M，及同底对数相加 log(a,M) + log(a,N) = log(a,M·N)：',
      'By a^log(a,M) = M and log(a,M) + log(a,N) = log(a,M·N):',
      '由 a^log(a,M)=M，同底对数相加 (Identity)：'
    ]));
    if (mTxts.length > 1) {
      lines.push(tri([
        '∴ 指数 log(' + mTxts.join(') + log(') + ', ' + info.baseTxt + ') = log(' + prod + ', ' + info.baseTxt + ')',
        '∴ exponent log(' + mTxts.join(') + log(') + ', ' + info.baseTxt + ') = log(' + prod + ', ' + info.baseTxt + ')',
        '∴ 指数合并 (Combine) = log(' + prod + ', ' + info.baseTxt + ')'
      ]));
    }
    lines.push(tri([
      '∴ 原式 = ' + info.baseTxt + '^log(' + prod + ', ' + info.baseTxt + ') = ' + prod,
      '∴ the expression = ' + info.baseTxt + '^log(' + prod + ', ' + info.baseTxt + ') = ' + prod,
      '∴ 原式 (Expr) = ' + prod
    ]));
    return { lines: lines };
  }

  /** 关系符的口语读法：[zh, en]，用于逐条解释约束时直译、不编造推导。 */
  function relPhrase(op) {
    const P = {
      '≤': ['不超过', 'is at most'],      '≥': ['不小于', 'is at least'],
      '<': ['小于', 'is less than'],      '>': ['大于', 'is greater than'],
      '=': ['等于', 'equals'],            '≠': ['不等于', 'is not equal to']
    };
    return P[op] || ['满足', 'satisfies'];
  }

  /**
   * 一元不等式（组）的解答题推导：
   *   移项化为 f(x) 与 0 比较 → 定出分界点 → 逐段真实代入求 f(x) → 合并成立各段。
   * f(x) 表达式由原关系式直接构造，分界点来自结果串边界，所有代入数值来自 verifyEq()；
   * 结论区间原样取自结果串 out，绝不改动求解结果，也不编造因式分解等中间形态。
   */
  function univariateIneqLines(eqs, name, bs, out, W, ctx) {
    const multi = eqs.length > 1;
    const marks = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨', '⑩'];
    const lines = [];
    if (multi) {
      const std = eqs.map((eq, i) =>
        (marks[i] || (i + 1) + '.') + ' ' + fExprText(eq) + ' ' + opStr(eq.op) + ' 0');
      lines.push(tri([
        '移项，把各不等式化为标准形式：' + std.join(' ；') + '。',
        'Rearrange each inequality into standard form: ' + std.join(' ; ') + '.',
        '移项化为标准形式 (Standard form)：' + std.join(' ；') + '。'
      ]));
    } else {
      const eq = eqs[0];
      lines.push(tri([
        '移项，化为标准形式：记 f(' + name + ') = ' + fExprText(eq) +
          '，则原不等式即 f(' + name + ') ' + opStr(eq.op) + ' 0。',
        'Rearrange into standard form: let f(' + name + ') = ' + fExprText(eq) +
          '; the inequality becomes f(' + name + ') ' + opStr(eq.op) + ' 0.',
        '移项化为标准形式 (Standard form)：记 f(' + name + ') = ' + fExprText(eq) +
          '，原不等式即 f(' + name + ') ' + opStr(eq.op) + ' 0。'
      ]));
    }

    // 分界点用结果串边界；只有「单约束且每个边界都是 f(x)=0 的真实零点」时才说「令 f=0 解得」。
    const mapAt = (v) => { const m = {}; m[name] = v; return m; };
    let isRoots = false;
    if (!multi && bs.length) {
      isRoots = bs.every((b) => {
        const r = verifyEq(eqs[0], mapAt(b), ctx);
        return r && Math.abs(clean(r.left - r.right)) < 1e-6;
      });
    }
    const pts = bs.map((b) => name + ' = ' + numStr(b)).join(' , ');
    lines.push(isRoots ? tri([
      '令 f(' + name + ') = 0，解得临界点 ' + pts + '。',
      'Setting f(' + name + ') = 0 gives the critical points ' + pts + '.',
      '令 f(' + name + ') = 0 得临界点 (Critical points)：' + pts + '。'
    ]) : tri([
      (multi ? '由各约束确定分界点 ' : '由对应方程与定义域确定分界点 ') + pts + '。',
      'The boundaries are ' + pts + '.',
      '确定分界点 (Boundaries)：' + pts + '。'
    ]));

    for (const line of intervalTest(eqs, name, bs, W, ctx)) lines.push(line);
    lines.push(tri([
      '把成立的各段合并，得 ' + out + '。',
      'Combining the valid parts gives ' + out + '.',
      '合并成立各段 (Combine)：' + out + '。'
    ]));
    return lines;
  }

  /** 非几何的多元不等式组：逐条解释约束 → 取交集 → 解集 → 范围，不编造消元推导。 */
  function genericIneqLines(eqs, names, out) {
    const all = eqs.map((eq) => disp(eq.left) + ' ' + opStr(eq.op) + ' ' + disp(eq.right));
    const vars = names.length ? names.join(',') : 'x,y';
    const setTxt = '{(' + vars + ') | ' + all.join(' , ') + '}';
    const rng = rangeMath(out);
    const marks = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨', '⑩'];
    const lines = [tri([
      '解此不等式组，(' + vars + ') 须同时满足下列 ' + eqs.length + ' 个约束：',
      'To solve the system, (' + vars + ') must satisfy all ' + eqs.length + ' constraints below:',
      '解此不等式组 (System)：(' + vars + ') 须同时满足下列约束。'
    ])];
    all.forEach((s, i) => {
      const eq = eqs[i], p = relPhrase(opStr(eq.op));
      const L = disp(eq.left), R = disp(eq.right);
      const m = marks[i] || (i + 1) + '.';
      lines.push(tri([
        '由不等式 ' + m + ' ' + s + ' 可知：' + L + ' ' + p[0] + ' ' + R + '。',
        'From ' + m + ' ' + s + ': ' + L + ' ' + p[1] + ' ' + R + '.',
        '由不等式 ' + m + ' ' + s + ' 可知 (From)：' + L + ' ' + p[0] + ' ' + R + '。'
      ]));
    });
    lines.push(tri([
      '同时满足上述各约束，取它们对应区域的交集，得解：' + setTxt,
      'Satisfying all constraints at once means taking their intersection; the solution is: ' + setTxt,
      '取各约束的交集 (Intersect)，得解 (solution)：' + setTxt
    ]));
    lines.push(tri([
      '即各约束的公共部分，其范围可表示为：' + rng,
      'That is the common part of all constraints; its range can be written as: ' + rng,
      '即公共部分 (Common part)，其范围可表示为 (Range)：' + rng
    ]));
    return lines;
  }

  /**
   * 「答」句按题型变化：不再把结论串原样抄一遍，而是用该题型该有的自然语言描述结论。
   * 结论本身仍取自引擎结果串 out（纯符号、跨语言），答句只是给它包一层文字；
   * ∴ 行依旧恒等于 out、可原样回代。单个不等式由 solutionPhrase() 再补一句
   * 「即 x 取…的一切实数」；几何不等式组由 geometryAnswer() 单独给完整结论。
   */
  function answerByType(type, kind, out, cmpOk) {
    const S = String(out == null ? '' : out).trim();
    const A = (zh, en, bi) => tri([zh, en, bi]);
    // 恒真 / 空集优先：不区分方程与不等式，避免说错题型。
    // 答句措辞统一：只有「结果无解（∅）」才写「解集为」，其余一律写「解为」。
    if (kind === 'any') return A(
      '该式对任意实数恒成立，解为 ' + S + '。',
      'The condition holds for all real numbers; the solution is ' + S + '.',
      '对任意实数恒成立 (All reals)，解为 ' + S + '。');
    if (kind === 'empty') return A(
      '该式无解，解集为空集 ' + S + '。',
      'There is no solution; the solution set is empty (' + S + ').',
      '无解 (No solution)，解集为空集 ' + S + '。');
    if (type === 'error') return A(
      '该式计算无定义，无法得到结果。',
      'The expression is undefined; no result can be obtained.',
      '计算无定义 (Undefined)，无法得到结果。');
    if (type === 'arithmetic') return A(
      '原式的值为 ' + S + '。',
      'The value of the expression is ' + S + '.',
      '原式的值为 (Value)：' + S + '。');
    if (type === 'comparison') {
      if (cmpOk === true) return A(
        '该比较式成立，结果为真。',
        'The comparison holds; the result is true.',
        '该比较式成立 (holds)，结果为真 (true)。');
      if (cmpOk === false) return A(
        '该比较式不成立，结果为假。',
        'The comparison does not hold; the result is false.',
        '该比较式不成立 (does not hold)，结果为假 (false)。');
      return A(
        '比较结果为 ' + S + '。',
        'The comparison yields ' + S + '.',
        '比较结果为 (Result)：' + S + '。');
    }
    if (type === 'polynomial') return A(
      '原式化简为 ' + S + '。',
      'The expression simplifies to ' + S + '.',
      '原式化简为 (Simplifies to)：' + S + '。');
    if (type === 'trigEquation') return A(
      '方程的通解为 ' + S + '。',
      'The general solution of the equation is ' + S + '.',
      '方程的通解为 (General solution)：' + S + '。');
    if (type === 'equationSystem') return A(
      '方程组的解为 ' + S + '。',
      'The solution of the system of equations is ' + S + '.',
      '方程组的解为 (System solution)：' + S + '。');
    if (type === 'equation') return A(
      '方程的解为 ' + S + '。',
      'The solution of the equation is ' + S + '.',
      '方程的解为 (Solution)：' + S + '。');
    if (type === 'ineqSystem') return A(
      '不等式组的解为 ' + S + '。',
      'The solution of the system of inequalities is ' + S + '.',
      '不等式组的解为 (System solution)：' + S + '。');
    if (type === 'inequality') {
      // 解答题的「答」：结论后补一句自然语言解释（x 取…的一切实数）。
      const ph = solutionPhrase(S);
      if (ph) return A(
        '不等式的解为 ' + S + '，即 ' + ph[0] + '。',
        'The solution of the inequality is ' + S + ', i.e. ' + ph[1] + '.',
        '不等式的解为 (Solution)：' + S + '，即 (i.e.) ' + ph[2] + '。');
      return A(
        '不等式的解为 ' + S + '。',
        'The solution of the inequality is ' + S + '.',
        '不等式的解为 (Solution)：' + S + '。');
    }
    return A(
      '结果为 ' + S + '。',
      'The result is ' + S + '.',
      '结果为 (Result)：' + S + '。');
  }

  /**
   * 无解（空集 ∅）的解答题过程：结论直接写在「解：」之后，不再罗列移项标准化、
   * 分界点、逐段代入等中间推导 —— 解集为空，这些步骤对结论没有增量。
   * 结论、「∴」与「答」全部取自引擎真实结果串 out，∴ 行恒等于结果、可原样回代。
   * buildSteps() 的正常路径与 describeProcess() 的异常兜底共用本函数，保证一致。
   */
  function emptySolution(out, nm, type, kind, cmpOk) {
    const solve = t('解：', 'Solution: ', '解 (Solution)：');
    const answer = t('答：', 'Answer: ', '答 (Answer)：');
    return [
      solve + out,
      tri([
        '综上，不存在实数 ' + nm + ' 使其成立，故原不等式（组）无解。',
        'In no part does the condition hold, so there is no real solution for ' + nm + '.',
        '综上 (No solution)：无解。'
      ]),
      tri([
        '因此解集为 ' + out + '。',
        'Hence the solution set is ' + out + '.',
        '因此解集为 (Solution set)：' + out + '。'
      ]),
      soSentence(type, kind, out, cmpOk) || ('∴ ' + out),
      answer + answerByType(type, kind, out, cmpOk)
    ];
  }

  /**
   * 比较式解答题用的紧凑记法：去掉运算符两侧空格；数字与单个变量之间的乘号
   * 按手写习惯省略（3*x → 3x），但数字与数字之间必须保留（3*5 不能写成 35）。
   * 函数名（后面是字母或括号）不会误判为变量，2*sin(x) 保持原样。
   */
  function cmpStr(s) {
    return String(s)
      // 过程展示用的数值：长小数截到 6 位；截断后变 0 会与符号矛盾时保留原值。
      .replace(/(\d+\.\d{7,})/g, (m) => {
        const r = Number(Number(m).toFixed(6));
        return r === 0 ? m : String(r);
      })
      .replace(/\s*([*/^+\-])\s*/g, '$1')
      .replace(/(\d)\*([A-Za-z?])(?![A-Za-z0-9_(])/g, '$1$2')
      .trim();
  }

  /** 关系式中出现过的「已赋值未知数」（按出现顺序去重），供「当 x=5 时」使用。 */
  function assignedVars(eq, ctx) {
    const u = (ctx && ctx.unknowns) || {};
    const found = [];
    const scan = (tokens) => {
      for (let i = 0; i < tokens.length; i++) {
        const tk = tokens[i];
        let name = null;
        if (tk.t === '?') name = '?';
        else if (tk.t === 'id' &&
                 !Object.prototype.hasOwnProperty.call(CONSTANTS, tk.v) &&
                 !(tokens[i + 1] && tokens[i + 1].t === '(')) name = tk.v;
        if (!name || !Object.prototype.hasOwnProperty.call(u, name)) continue;
        const val = Number(u[name]);
        if (Number.isFinite(val) && !found.some((a) => a.name === name)) {
          found.push({ name: name, val: val });
        }
      }
    };
    scan(eq.left); scan(eq.right);
    return found;
  }

  /** 把关系式 tokens 里的已赋值变量换成数值 token（常量与函数名不动）。 */
  function substituteAssigned(tokens, ctx) {
    const u = (ctx && ctx.unknowns) || {};
    return tokens.map((tk, i) => {
      let name = null;
      if (tk.t === '?') name = '?';
      else if (tk.t === 'id' &&
               !Object.prototype.hasOwnProperty.call(CONSTANTS, tk.v) &&
               !(tokens[i + 1] && tokens[i + 1].t === '(')) name = tk.v;
      if (name && Object.prototype.hasOwnProperty.call(u, name)) {
        const val = Number(u[name]);
        if (Number.isFinite(val)) {
          // 负数代入到「幂底数」或「紧跟运算符」的位置时补括号，避免 -2^2 被读成
          // -(2^2)，以及 3*-2、5--2、-(-2) 连写歧义；求值仍用真实数值。
          const nxt = tokens[i + 1], prv = tokens[i - 1];
          const needParen = val < 0 && (
            (nxt && nxt.t === '^') ||
            (prv && (prv.t === 'u-' || ['+', '-', '*', '/', '^'].indexOf(prv.t) !== -1))
          );
          if (needParen) return { t: 'num', v: val, s: '(' + numStr(val) + ')' };
          return { t: 'num', v: val };
        }
      }
      return tk;
    });
  }

  /**
   * 一边表达式的「逐步求值状态」：[代入后的初始式, 每算一步后的式子, …]。
   * 复用 reduceArithmetic() 的真实单步归约，只取它的可见步骤，绝不编造中间值。
   */
  function reduceStates(tokens, ctx) {
    const states = [cmpStr(fmtTokens(tokens))];
    let red;
    try { red = reduceArithmetic(tokens, ctx); } catch (e) { return states; }
    for (const s of red.steps) {
      const v = cmpStr(String(s).replace(/^=\s*/, ''));
      if (v !== states[states.length - 1]) states.push(v);
    }
    return states;
  }

  /** 「当 x=5 时，」抬头：已赋值变量的解答题起始行，中 / 英 / 双语各一份。 */
  function assignedWhen(assigned) {
    const pair = assigned.map((a) => a.name + '=' + numStr(a.val)).join('，');
    const pairEn = assigned.map((a) => a.name + ' = ' + numStr(a.val)).join(', ');
    return tri([
      '当' + pair + '时，',
      'When ' + pairEn + ',',
      '当' + pair + '时 (When ' + pairEn + ')，'
    ]);
  }

  /** 纯算式 tokens 里出现过的已赋值未知数（复用关系式版本的扫描逻辑）。 */
  function assignedInTokens(tokens, ctx) {
    return assignedVars({ left: tokens, right: [] }, ctx);
  }

  /** 关系式组里出现过的已赋值未知数（跨各约束按出现顺序去重），供符号题抬头使用。 */
  function assignedInEquations(eqs, ctx) {
    const found = [];
    for (const eq of (eqs || [])) {
      for (const a of assignedVars(eq, ctx)) {
        if (!found.some((b) => b.name === a.name)) found.push(a);
      }
    }
    return found;
  }

  /**
   * 纯算式（无等号 / 大小于号）且变量已赋值的解答题过程：
   * 当 x=5 时 → 原式（紧凑记法）→ 代入 → 逐步算出数值，每行以 = 递降。
   * 逐步状态全部来自 reduceArithmetic() 的真实单步归约，绝不编造中间值。
   */
  function arithmeticLines(ts, ctx, out) {
    const lines = [];
    const assigned = assignedInTokens(ts, ctx);
    if (assigned.length) lines.push(assignedWhen(assigned));
    lines.push(cmpStr(fmtTokens(ts)));                       // 2x+1
    const states = reduceStates(substituteAssigned(ts, ctx), ctx);
    // cmpStr 会把长小数截到 6 位；末行改用引擎真实结果串，保证 = 末行与 ∴ 行同值。
    // 只在末行已是纯数字（即确实归约到底）时替换，未归约完的中间式原样保留。
    const last = states[states.length - 1];
    const numeric = /^-?\d+(?:\.\d+)?$/;
    if (out !== '' && numeric.test(last) && numeric.test(out)) {
      states[states.length - 1] = out;
    }
    for (const s of states) lines.push('=' + s);            // =2*5+1 / =10+1 / =11
    return lines;
  }

  /**
   * 「数字在前，常量在中间，未知数在最后」的展示规则：
   * 只认顶层全是 * 的纯乘积，拆成因子后按 数字(num) → 常量(π / e / ∞ 及别名)
   * → 未知数(单字母 / ?) 重排。含 + - / ^ 括号 / 函数等结构时返回 null，
   * 绝不强行重排，避免改动算式语义（由调用方退回通用紧凑记法）。
   */
  function pureProductFactors(tokens) {
    if (!tokens || !tokens.length) return null;
    const fs = [];
    let expect = true;
    for (const tk of tokens) {
      if (expect) {
        if (tk.t === 'num' || tk.t === '?' || tk.t === 'id') { fs.push(tk); expect = false; continue; }
        return null;
      }
      if (tk.t === '*') { expect = true; continue; }
      return null;
    }
    return expect ? null : fs;
  }

  /** 省略「变量 * 变量」之间的乘号；数字 * 数字、函数前的 * 由 cmpStr 保留。 */
  function tightenVarMul(s) {
    return String(s).replace(/([A-Za-z?π∞])\*([A-Za-z?π∞])(?![A-Za-z0-9_(])/g, '$1$2');
  }

  /**
   * 代入后的手写紧凑式：把已赋值变量换成数值，纯乘积按「数字 → 常量 → 未知数」
   * 重排因子并省略乘号（xyz 且 x=5 → 5yz，πxy 且 x=5 → 5πy）；数字因子先合并
   * （2xy 且 x=5 → 10y）。非纯乘积退回 cmpStr + 省略变量间乘号，只作展示、
   * 不参与求值，∴ 行仍是可回代的规范结果串。
   */
  function handwriteSubstitute(tokens, ctx) {
    const ts = substituteAssigned(tokens, ctx);
    const fs = pureProductFactors(ts);
    if (!fs) return tightenVarMul(cmpStr(fmtTokens(ts)));
    const nums = [], consts = [], vars = [];
    for (const f of fs) {
      if (f.t === 'num') nums.push(f);
      else if (f.t === 'id' && Object.prototype.hasOwnProperty.call(CONSTANTS, f.v)) consts.push(f);
      else vars.push(f);
    }
    const parts = [];
    if (nums.length) {
      let v = 1;
      for (const f of nums) v *= Number(f.v);
      const s = numStr(clean(v));
      parts.push(v < 0 ? '(' + s + ')' : s);
    }
    for (const f of consts) parts.push(fmtTokens([f]));
    for (const f of vars) parts.push(fmtTokens([f]));
    return parts.join('') || tightenVarMul(cmpStr(fmtTokens(ts)));
  }

  /**
   * 比较式（未知数已赋值 → 判断真假）的解答题过程：
   * 当 x=5 时 → 原式 → 代入 → 左右两边同步逐步算出数值 → 比较成立与否。
   * 左右步数不同时按轮对齐，先算完的一边保持其最终值，正是手写解题的写法。
   */
  function comparisonLines(eq, r, ctx, W) {
    const op = opStr(eq.op);
    const lines = [];
    const assigned = assignedVars(eq, ctx);
    if (assigned.length) lines.push(assignedWhen(assigned));
    lines.push(cmpStr(fmtTokens(eq.left)) + op + cmpStr(fmtTokens(eq.right)));
    const L = reduceStates(substituteAssigned(eq.left, ctx), ctx);
    const R = reduceStates(substituteAssigned(eq.right, ctx), ctx);
    const n = Math.max(L.length, R.length);
    for (let i = 0; i < n; i++) {
      const row = L[Math.min(i, L.length - 1)] + op + R[Math.min(i, R.length - 1)];
      if (row !== lines[lines.length - 1]) lines.push(row);   // 纯数字式不与原式重复
    }
    if (r) lines.push(r.ok ? W.holds : W.fails);
    return lines;
  }

  /** 解答题式步骤分发：返回整段过程文本（每步一行）。 */
  function buildSteps(src, text, kind, type, ctx) {
    const W = {
      solve: t('解：', 'Solution: ', '解 (Solution)：'),
      answer:t('答：', 'Answer: ', '答 (Answer)：'),
      orig:  t('原式', 'Expression', '原式 (Expr)'),
      items: t('各项：', 'Terms: ', '各项 (Terms)：'),
      shift: t('移项，得 ', 'Rearrange: ', '移项 (Rearrange)：'),
      solveR:t('解得 ', 'Solve: ', '解得 (Solve)：'),
      elim:  t('逐个消元求解，得 ', 'Solve by elimination: ', '消元 (Eliminate)：'),
      check: t('代入检验：', 'Substitute & check:', '检验 (Check)：'),
      union: t('综合各约束，得 ', 'Combine constraints: ', '综合 (Combine)：'),
      prin:  t('一个周期内的主值为 ', 'Principal values in one period: ', '主值 (Principal)：'),
      // 周期由结果串里的 k 项真实判定：sin/cos 为 2kπ，tan 为 kπ；不再硬编码 2π。
      period: (p) => t('由周期性（周期 ' + p + '），得通解',
                       'By periodicity (period ' + p + '), the general solution',
                       '周期性通解（周期 ' + p + '） / Periodic (' + p + ')'),
      comb:  t('合并同类项并降幂排列，得 ', 'Combine like terms & sort by degree: ', '合并同类项 (Combine)：'),
      undef: t('计算无定义', 'undefined', '计算无定义 (Undefined)'),
      holds: t('成立', 'holds', '成立 (Holds)'),
      fails: t('不成立', 'does not hold', '不成立 (Fails)')
    };
    const expr = String(src == null ? '' : src).trim();
    const out = String(text == null ? '' : text).trim();
    const lines = [];
    let answerText = null;   // 几何不等式组单独给完整结论；其余由 answerByType() 按题型生成
    let cmpOk = null;        // 比较式是否成立（供「答」句判断真假）
    let eqs = null, names = [], ts = null;
    try { ts = markUnary(tokenize(normalize(expr))); } catch (e) { ts = null; }
    if (ts) {
      try { eqs = splitEquations(ts); } catch (e) { eqs = null; }
      if (eqs) { try { names = collectUnknowns(eqs, ctx); } catch (e) { names = []; } }
    }
    const relText = (eq) => fmtTokens(eq.left) + ' ' + opStr(eq.op) + ' ' + fmtTokens(eq.right);

    // 无解（空集 ∅）：按解答题范式以结论直接开头，跳过移项标准化 / 分界点 /
    // 逐段代入；「综上 → 因此解集 → ∴ → 答」由 emptySolution() 统一给出。
    if (kind === 'empty') {
      return emptySolution(out, names[0] || 'x', type, kind, cmpOk).join('\n');
    }

    // 纯算式且含已赋值变量：改用「当 x=5 时 → 代入 → 逐步求值」的解答题格式。
    // 仅在结果为有限数值时启用；含未赋值变量 / 非数值结果仍走原来的单步算术过程。
    const assignedArith = (type === 'arithmetic' && ts && out !== '' &&
      Number.isFinite(Number(out)) && assignedInTokens(ts, ctx).length > 0);

    // 一元一次不等式：改用经典「两边同减 / 同除 → 化简」解法；识别不了或结果与系数
    // 不吻合时 linearSolution() 返回 null，自动退回 f(x) 列表法，绝不编造中间步骤。
    const lin = (type === 'inequality' && eqs && eqs.length === 1 &&
                 names.length === 1 && kind !== 'any' && kind !== 'empty')
      ? linearSolution(eqs[0], names[0], out, ctx) : null;

    // 设置未知数后仍按符号求解 / 化简的题型（还含未赋值变量，结果不是纯数值或真假）：
    // 补一行「当 x=1 时，」交代已知条件，抬头与纯算式 / 比较式统一为「解：」独占一行。
    // 空集（∅）已在上方由 emptySolution() 走极简 5 行，不插抬头。
    const symbolicTypes = (type === 'equation' || type === 'equationSystem' ||
                           type === 'polynomial' || type === 'inequality' || type === 'ineqSystem');
    const symbolicAssigned = symbolicTypes
      ? ((eqs && eqs.length) ? assignedInEquations(eqs, ctx)
                             : (ts ? assignedInTokens(ts, ctx) : []))
      : [];
    const whenSymbolic = symbolicAssigned.length > 0;

    // 解方程类（例1/例2）严格按文档：不写设元行——题目已给出方程，无需「设未知数」。
    // 仅不等式类（文档未给示例，沿用既有设元口径）保留设元；names 已排除已赋值变量，
    // 纯算术 / 比较式 / 已赋值题自动不加，绝不编造。
    const eqSolve = (type === 'equation' || type === 'equationSystem' || type === 'trigEquation');
    const setLineTypes = (type === 'inequality' || type === 'ineqSystem');
    const setLine = setLineTypes ? setUnknownLine(names) : null;

    // 三角特殊角求值（文档示例5）：识别成功则「解：」独占一行，原式由 trigDegreeLines 输出。
    const trigEval = (type === 'arithmetic' && !assignedArith) ? trigDegreeLines(expr, out) : null;
    // 对数求值：用 log(x,y)=z ⟹ x=y^z 展示互化推导，原式行由 logLines 输出。
    const logEval = (type === 'arithmetic' && !assignedArith && !trigEval) ? logLines(expr, out, ctx) : null;
    // 对数指数恒等式求值（a^(log(M,a)+log(N,a)) → M·N）：过程用恒等式推导行。
    const logPowEval = (type === 'polynomial' && !whenSymbolic) ? logPowerLines(expr, out, ctx) : null;

    // 解方程类、一元一次不等式、比较式、已赋值纯算式、含已赋值变量的符号题、
    // 三角特殊角求值 / 对数求值 / 对数指数恒等式都用「解：」独占一行的解答题抬头；
    // 比较式 / 已赋值算式 / 三角求值 / 对数求值 / 恒等式的原式行由各自 Lines() 输出，避免重复。
    const baseSplit = !!lin || type === 'comparison' || assignedArith || whenSymbolic || eqSolve || !!trigEval || !!logEval || !!logPowEval;
    if (baseSplit) {
      lines.push(W.solve.trim());
      if (setLine) lines.push(setLine);
      if (whenSymbolic) {
        lines.push(assignedWhen(symbolicAssigned));
        lines.push(expr);
      } else if ((lin || eqSolve) && !trigEval && !logEval && !logPowEval) {
        lines.push(expr);
      }
      // trigEval / logEval / logPowEval / comparison / assignedArith：原式行由各自 Lines() 输出，此处不重复
    } else if (setLine) {
      // 原本单行抬头，因要加设元行而拆成三行：解：/ 设元 / 原式。
      lines.push(W.solve.trim());
      lines.push(setLine);
      lines.push((ts && type === 'arithmetic') ? (W.orig + ' = ' + fmtTokens(ts)) : expr);
    } else {
      lines.push(W.solve + ((ts && type === 'arithmetic') ? (W.orig + ' = ' + fmtTokens(ts)) : expr));
    }

    // 内部数据源：仅「一元单约束整式」能由 Sturm 序列拿到已列全的零点，
    // 供恒真列出有限个区间测试点；不写入过程文本，也不改变任何求解结果。
    const cert = (eqs && eqs.length === 1 && names.length === 1 &&
                  (type === 'equation' || type === 'inequality'))
      ? polynomialCompleteness(eqs[0], names[0], ctx) : null;

    if (type === 'arithmetic') {
      if (trigEval) {
        for (const line of trigEval.lines) lines.push(line);
      } else if (logEval) {
        for (const line of logEval.lines) lines.push(line);
      } else if (assignedArith) {
        for (const line of arithmeticLines(ts, ctx, out)) lines.push(line);
      } else if (ts) {
        const r = reduceArithmetic(ts, ctx);
        if (r.ok && r.steps.length) for (const s of r.steps) lines.push(s);
        else if (r.ok) lines.push('= ' + numStr(r.final));
      }
    } else if (type === 'comparison') {
      if (eqs && eqs.length === 1) {
        const r = verifyEq(eqs[0], {}, ctx);
        if (r) cmpOk = r.ok;
        for (const line of comparisonLines(eqs[0], r, ctx, W)) lines.push(line);
      } else {
        lines.push(expr);   // 解析异常时至少保留原式，不向外抛错
      }
    } else if (type === 'polynomial') {
      if (logPowEval && logPowEval.lines.length) {
        // 对数指数恒等式：用 a^log(a,M)=M 与同底对数相加的推导行。
        for (const line of logPowEval.lines) lines.push(line);
      } else if (whenSymbolic && ts) {
        // 设置未知数后仍是整式：写「= 代入式」把已知值真正代进去，因子按
        // 数字 → 常量 → 未知数排列（见 handwriteSubstitute），不再列「各项 / 合并同类项」。
        // 若代入式与结果的紧凑写法不同，再补一行结果式，让 = 末行与 ∴ 行语义一致。
        const sub = handwriteSubstitute(ts, ctx);
        lines.push('=' + sub);
        const res = tightenVarMul(cmpStr(out));
        if (res && res !== sub) lines.push('=' + res);
      } else {
        if (ts) {
          const terms = splitAdditiveTerms(ts);
          if (terms.length > 1) lines.push(W.items + terms.map(fmtTokens).join(' , '));
        }
        lines.push(W.comb + out);
      }
    } else if (type === 'trigEquation') {
      const sols = parseSolutions(out);
      const prin = sols.map((s) => s.raw.replace(/\s*\+\s*\d*\s*k\s*π\s*$/, '').trim()).filter(Boolean);
      if (prin.length) lines.push(W.prin + prin.join(' , '));
      const kterm = /\d*\s*k\s*π/.exec(out);
      const per = kterm && kterm[0].replace(/\s/g, '').indexOf('2kπ') !== -1 ? '2π' : 'π';
      lines.push(W.period(per));
    } else if (type === 'equation' || type === 'equationSystem') {
      // 文档示例1式「逐步移项」：单方程单未知数且为 ax+b=c 时真实生成
      //   3x + 5 = 20 → 3x = 20 − 5 → 3x = 15 → x = 5
      // 识别不了（多解 / 方程组 / 非线性 / 含赋值变量等）一律交回通用分支，绝不编造。
      const le = (type === 'equation' && eqs && eqs.length === 1 && names.length === 1)
        ? linearEquationSteps(eqs[0], names[0], out, ctx) : null;
      // 一元二次方程：判别式 + 求根公式（文档示例2），命中后不写验根行（示例2用判别式判定根）。
      const qe = (!le && type === 'equation' && eqs && eqs.length === 1 && names.length === 1)
        ? quadraticSteps(eqs[0], names[0], out, ctx) : null;
      // 二元一次方程组：加减消元（文档示例3），命中后用它自己的检验行。
      const sy = (type === 'equationSystem' && eqs && eqs.length === 2 && names.length === 2)
        ? systemElimSteps(eqs, names, out, ctx) : null;
      if (le && le.lines && le.lines.length) {
        for (const line of le.lines) lines.push(line);
      } else if (qe && qe.lines && qe.lines.length) {
        for (const line of qe.lines) lines.push(line);
      } else if (sy && sy.lines && sy.lines.length) {
        for (const line of sy.lines) lines.push(line);
      } else {
        // 对数方程：先用 log(x,y)=z ⟹ x=y^z 写互化行，再列移项标准化。
        const logEqLine = logEquationLine(eqs, ctx);
        if (logEqLine) for (const line of logEqLine) lines.push(line);
        if (eqs && eqs.length) {
          lines.push(W.shift + eqs.map((eq) =>
            '(' + fmtTokens(eq.left) + ') - (' + fmtTokens(eq.right) + ') = 0').join(' ; '));
        }
        const solsG = parseSolutions(out);
        if (solsG.length) {
          lines.push((type === 'equationSystem' ? W.elim : W.solveR) +
                     solsG.map((s) => s.name + ' = ' + s.raw).join(' , '));
        }
      }
      const sols = parseSolutions(out);
      // 逐个解回代检验（文档式单行：检验：把 x = 5 代入原方程，左边 = 3×5+5 = 20 = 右边，成立。）
      // 只对数值解，且限制组数避免长串；一元二次（判别式格式）不写验根行。
      const maps = solutionMaps(sols.filter((s) => Number.isFinite(s.num)));
      if (!qe && !sy && eqs && eqs.length && maps.length && maps.length <= 4) {
        const isSystem = eqs.length > 1;
        for (const map of maps) {
          const label = Object.keys(map).map((k) => k + ' = ' + numStr(map[k])).join(' , ');
          for (const eq of eqs) {
            const r = verifyEq(eq, map, ctx);
            if (r) lines.push(checkEqText(label, r, isSystem, eq, map, ctx));
            // 分式方程验根（文档示例4）：分母含未知数时，用真实代入值核对其 ≠ 0。
            // 方程组走自己的消元分支，此处只验单方程，避免重复输出。
            if (!isSystem && le == null) {
              const fc = fractionCheckText(eq, map, ctx);
              if (fc) lines.push(fc);
            }
          }
        }
      }
    } else if (type === 'inequality' || type === 'ineqSystem') {
      const nm = names[0] || 'x';
      if (kind === 'any') {
        // 空集已在 buildSteps 开头由 emptySolution() 单独输出，这里只处理恒真。
        // 单约束先给出 f 的定义，让逐段代入里的 f(x) 有出处（多约束走数值比较，不需要）。
        if (eqs && eqs.length === 1) {
          const eq = eqs[0];
          lines.push(tri([
            '移项，化为标准形式：记 f(' + nm + ') = ' + fExprText(eq) +
              '，则原不等式即 f(' + nm + ') ' + opStr(eq.op) + ' 0。',
            'Rearrange into standard form: let f(' + nm + ') = ' + fExprText(eq) +
              '; the inequality becomes f(' + nm + ') ' + opStr(eq.op) + ' 0.',
            '移项化为标准形式 (Standard form)：记 f(' + nm + ') = ' + fExprText(eq) +
              '，原不等式即 f(' + nm + ') ' + opStr(eq.op) + ' 0。'
          ]));
        }
        // 整式且零点已由 Sturm 序列列全时，用有限个区间测试点复核（真实代入）。
        if (cert && cert.complete && eqs && names.length === 1) {
          const v = intervalVerdict(eqs, names[0], cert.roots, ctx);
          if (v && v.every(Boolean)) {
            const rt = cert.roots.map((b) => nm + ' = ' + numStr(b)).join(' , ');
            lines.push(tri([
              (eqs.length === 1 ? '以方程 f(' + nm + ') = 0 的根为分界点：' : '以各约束的临界点为分界点：') + rt + '。',
              'Using the roots as boundaries: ' + rt + '.',
              '以根为分界点 (Boundaries)：' + rt + '。'
            ]));
            for (const line of intervalTest(eqs, names[0], cert.roots, W, ctx)) lines.push(line);
          }
        }
        lines.push(tri([
          '综上，无论 ' + nm + ' 取何实数，代入后均成立，故原不等式（组）恒成立。',
          'In every part the condition holds, so it is true for all real values of ' + nm + '.',
          '综上 (All reals)：恒成立。'
        ]));
        lines.push(      tri([
        '因此解为 ' + out + '。',
        'Hence the solution is ' + out + '.',
        '因此解为 (Solution)：' + out + '。'
      ]));
  } else {
        const bs = boundaryNums(out);
        if (names.length === 1 && eqs && eqs.length && bs.length) {
          // 一元一次不等式走经典初等解法；其余（二次、根式、分式等）走 f(x) 列表法。
          if (lin) for (const line of lin.lines) lines.push(line);
          else for (const line of univariateIneqLines(eqs, names[0], bs, out, W, ctx)) lines.push(line);
        } else if (eqs && eqs.length > 1) {
          // 多元：按解答题格式逐条解释 → 取交集 → 范围。能严格识别的圆盘 ∩ 正交
          // 半平面给出几何推导；其余只解释真实约束，绝不编造符号消元的中间步骤。
          const geo = ineqGeometry(eqs, names);
          if (geo) {
            for (const line of geometryLines(geo, out)) lines.push(line);
            answerText = geometryAnswer(geo, out);
          } else {
            for (const line of genericIneqLines(eqs, names, out)) lines.push(line);
          }
        } else {
          // 无数值边界（含参 / 非数值解）：只列真实约束 + 综合结论，不编造。
          if (eqs && eqs.length) lines.push(tri([
            '原不等式（组）的约束条件为：' + eqs.map(relText).join(' ; '),
            'The constraints are: ' + eqs.map(relText).join(' ; '),
            '约束条件 (Constraints)：' + eqs.map(relText).join(' ; ')
          ]));
          lines.push(W.union + out);
        }
      }
    } else if (type === 'error') {
      // 对数定义域：给出「真数 >0、底数 >0 且 ≠1」的具体违背原因，而非笼统的「无定义」。
      const domIssue = ts ? logDomainIssue(ts, ctx) : null;
      if (domIssue === 'arg') {
        lines.push(tri([
          '∵ 对数 log(x,y) 要求真数 x > 0，此处真数不大于 0',
          'Since log(x,y) requires argument x > 0, but the argument here is not positive',
          '∵ 真数须 > 0 (Argument must be > 0)'
        ]));
      } else if (domIssue === 'base') {
        lines.push(tri([
          '∵ 对数 log(x,y) 要求底数 y > 0，此处底数不大于 0',
          'Since log(x,y) requires base y > 0, but the base here is not positive',
          '∵ 底数须 > 0 (Base must be > 0)'
        ]));
      } else if (domIssue === 'base1') {
        lines.push(tri([
          '∵ 对数 log(x,y) 要求底数 y ≠ 1，此处底数等于 1',
          'Since log(x,y) requires base y ≠ 1, but the base here equals 1',
          '∵ 底数须 ≠ 1 (Base must not be 1)'
        ]));
      }
      lines.push(W.undef);
    }

    // 推导结论：用「所以」句替换原 ∴ 行（内嵌完整结果串 out，恒等于「结果」，仍可原样回代）。
    const so = soSentence(type, kind, out, cmpOk);
    if (so) lines.push(so);
    // 通用书写模板（资料库《数学计算题标准答题格式》）：所有题型（含解方程类）在
    // 「所以…」句之后统一以「答：…」收尾（第6步「作答」）。几何不等式组另由 geometryAnswer()
    // 给出完整结论；答句措辞由 answerByType() 按题型生成，结果同样本自 out，恒可回代。
    lines.push(W.answer + (answerText || answerByType(type, kind, out, cmpOk)));
    return lines.join('\n');
  }

  function describeProcess(src, text, kind, ctx) {
    const expr = String(src == null ? '' : src).trim();
    const out = String(text == null ? '' : text).trim();
    const type = processType(expr, out, kind);
    // 通用书写模板（资料库《数学计算题标准答题格式》）：题目行抄录原始算式，独占一行，
    // 后接解答。题目即用户输入的算式本身，不编造题干。三语与全文一致。
    const title = t('题目：', 'Problem: ', '题目 (Problem)：') + expr;
    let body;
    try {
      body = buildSteps(expr, out, kind, type, ctx);
    } catch (e) {
      // 步骤生成失败时退回最小解答题格式，答句仍按题型生成，绝不向外抛错、
      // 绝不改动结果值；无解仍复用 emptySolution() 的极简 5 行，保持一致。
      if (kind === 'empty') body = emptySolution(out, 'x', type, kind, null).join('\n');
      else {
        const soFallback = soSentence(type, kind, out, null) || ('∴ ' + out);
        body = t('解：', 'Solution: ', '解 (Solution)：') + expr +
               '\n' + soFallback + '\n' + t('答：', 'Answer: ', '答 (Answer)：') +
               answerByType(type, kind, out, null);
      }
    }
    return title + '\n' + body;
  }

  // ===== 最简 π 整式的「代入数值」呈现 =====
  // 合不拢的 π 整式（如 π^31 + 667*π^11）化简后仍是符号，对用户没有直观意义。
  // 这类结果若不含未知数，可把 π≈3.14159… 代入算出数值。这里只负责「显示层」：
  // 结果区给数值串（可原样回代），过程区补一段「代入 π≈… → 求值 → 结果」的推导。
  // 求值核心 evaluate/compute 完全不动，其余题型零影响。

  /** 数值 → 可读显示串：大数用 a×10^n（可回代），其余用 clean 后的小数。 */
  function polyNumText(v) {
    if (!Number.isFinite(v)) return numStr(v);
    const av = Math.abs(v);
    if (av !== 0 && (av >= 1e8 || av < 1e-6)) {
      // 科学计数法：尾数去掉浮点噪声，保留最多 10 位有效数字；×10^n 引擎可回代。
      let m = v.toExponential(10);
      const parts = /^(-?)(\d+)\.(\d+)e([+-])(\d+)$/.exec(m);
      if (parts) {
        const digits = (parts[2] + parts[3]).replace(/0+$/, '');
        const mant = digits.length > 11 ? digits.slice(0, 11) : digits;
        const body = mant[0] + (mant.length > 1 ? '.' + mant.slice(1) : '');
        const exp = parseInt(parts[5], 10) * (parts[4] === '-' ? -1 : 1);
        return parts[1] + body + '×10^' + exp;
      }
      return m;
    }
    return String(clean(v));
  }

  /**
   * 符号串里是否存在「顶层二元 + / -」（即多个项相加减，合并不拢）。
   * 跳过括号 / 指数内部；串首或紧跟运算符的 + - 视为一元符号，不算项分隔。
   * 例如 "π^31 + 667*π^11"、"-π^2 + π"、"π^2 + 3π + 1" 为 true；
   *     "2π"、"π^3"、"5π/6"、"-π" 为 false（合拢成单项）。
   */
  function hasTopLevelAddSub(s) {
    let depth = 0, exp = false;
    let prevVal = false;   // 前一个有效字符是否是「值」的结尾（可后接二元运算符）
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (c === '(' || c === '[' || c === '{') { depth++; prevVal = false; continue; }
      if (c === ')' || c === ']' || c === '}') { depth--; prevVal = true; continue; }
      if (c === '^') { exp = true; prevVal = false; continue; }
      if (/[ \t]/.test(c)) continue;
      if ((c === '+' || c === '-') && depth === 0 && !exp && prevVal) return true;
      exp = false;
      // 数字 / 字母 / π / ∞ / ? 视为值的组成部分或结尾
      prevVal = /[0-9a-zA-Zπ∞?]/.test(c);
    }
    return false;
  }

  /**
   * 判定「合不拢的 π 整式」并给出数值呈现信息。
   * 条件：① 化简结果串里出现 π；② 含顶层二元加减（多个项，合并不拢——
   * 这样单一幂 π^5、单项 2π 等合拢结果保持符号，保住符号化简成果）；
   * ③ 代入常量后能算出有限数值（toNumericValue 对含未知数的整式返回 NaN，
   * 天然排除 x*π+π 之类）。返回 { symbol, numeric, subLines } 或 null。
   */
  function polyNumericInfo(symbolText) {
    const sym = String(symbolText == null ? '' : symbolText).trim();
    // 只处理含 π 的结果；含 e / √ / 其它符号的结果引擎本就已数值化，不会走到这里。
    if (sym.indexOf('π') === -1) return null;
    if (!hasTopLevelAddSub(sym)) return null;              // 合拢成单项 → 保持符号
    const v = toNumericValue(sym);
    if (!Number.isFinite(v)) return null;                 // 含未知数等 → 不数值化
    const numeric = polyNumText(v);
    if (numeric === sym) return null;                     // 没有产生新信息
    const piApprox = String(Math.PI);                     // 3.141592653589793
    const subLines = tri([
      '原式已为最简整式。代入 π≈' + piApprox + '，得：',
      'The expression is already simplest. Substituting π≈' + piApprox + ', we get:',
      '原式已为最简整式。代入 π≈' + piApprox + '，得 (Substitute)：'
    ]) + '\n= ' + numeric;
    return { symbol: sym, numeric: numeric, subLines: subLines };
  }

  // ===== 变量管理：合法名与「全部」通配（三个积木共用，保证规则一致）=====
  /** 未知数合法名：[a-d f-z A-Z] 单字母或 ? 求解占位符（小写 e 已被常量 / 科学计数法占用）。 */
  function isUnknownName(name) {
    return /^(?:[?]|[a-df-zA-Z])$/.test(String(name == null ? '' : name).trim());
  }

  /** 「全部变量」的通配写法：* / all（不区分大小写）/ 全部。空串不算，避免误清空。 */
  function isAllVarsMark(name) {
    const s = String(name == null ? '' : name).trim();
    return s === '*' || s.toLowerCase() === 'all' || s === '全部';
  }

  class Calculator {
    constructor() {
      // 未知数（变量）存储：由「设置变量」积木写入，计算算式时按名读取。
      this.unknowns = {};
      // 「状态式」输入输出的内部状态（对齐 File_Type.js）：
      // 「计算并等待」积木把一次计算的结果与计算过程存进来，后续「过程」「结果」两个积木读取。
      this.resultReady = false;   // 是否已执行过一次计算
      this.lastExpr = '';         // 原始算式
      this.lastRaw = NaN;         // 引擎原始返回（number / boolean / string / NaN）
      this.lastText = '';         // 规范显示串（∨ ∧ + √() + | |）
      this.lastKind = 'error';    // 结果类型（供「过程」判定用）
      this.lastProcess = '';      // 计算过程（解：原式 → 逐步推导 → ∴ 结论 → 答：结论，每步一行）
    }

    getInfo() {
      return {
        id: 'calculator',
        name: t('计算器', 'Calculator', '计算器（Calculator）'),
        color1: '#5C9CF0',
        color2: '#3F7FD6',
        color3: '#2E63AD',
        blocks: [
          {
        // 统一入口：算术 / 常量 / 未知数（整式化简）/ 方程求解（含 ? 或未赋值未知数）
        // 全部走同一个引擎，故无需单独的「解方程」积木。
        opcode: 'compute',
        blockType: Scratch.BlockType.REPORTER,
        text: t('计算 [EXPRESSION]', 'calculate [EXPRESSION]', '计算（Calculate） [EXPRESSION]'),
        arguments: {
          EXPRESSION: {
            type: Scratch.ArgumentType.STRING,
            defaultValue: '1 + 2 ^ 3',
            acceptReporters: true
          }
        }
      },
          {
            // 变量赋值积木：NAME 为单字母（如 x）→ 绑定数值；NAME 为整式 / 分式（如
            // x+1/x）→ 整体代入绑定，计算时把目标式里与之相等的子树整体替换成 VALUE。
            // VALUE 可为数值或整式 / 分式，故用 STRING 类型、可接 reporter。纯命令积木。
            opcode: 'setUnknown',
            blockType: Scratch.BlockType.COMMAND,
            text: t('设置变量 [NAME] 为 [VALUE]', 'set [NAME] to [VALUE]', '设置变量（Set Variable） [NAME] 为 [VALUE]'),
            arguments: {
              NAME:  { type: Scratch.ArgumentType.STRING, defaultValue: 'x' },
              VALUE: { type: Scratch.ArgumentType.STRING, defaultValue: '0', acceptReporters: true }
            }
          },
          {
            // 查询变量：读回 setUnknown 写入的当前数值，可直接回接「计算」或「转成布尔值」。
            // NAME 填 * / all / 全部 时改为列出全部已设变量的清单（按名字排序，空则 ∅）。
            // 它是变量管理工具、不是算术运算符，故与 setUnknown 同区，排在「运算符」区之前。
            opcode: 'getUnknown',
            blockType: Scratch.BlockType.REPORTER,
            text: t('查询变量 [NAME]', 'value of variable [NAME]', '查询变量（Get Variable） [NAME]'),
            arguments: {
              NAME: { type: Scratch.ArgumentType.STRING, defaultValue: 'x' }
            }
          },
          {
            // 删除变量：移除 setUnknown 写入的绑定，之后该标识符重新变成未赋值未知数。
            // NAME 填 * / all / 全部 时清空全部变量。纯命令积木，不返回业务值，
            // 也不改动「过程 / 结果」的计算状态（状态式 I/O 与变量表相互独立）。
            opcode: 'deleteUnknown',
            blockType: Scratch.BlockType.COMMAND,
            text: t('删除变量 [NAME]', 'delete variable [NAME]', '删除变量（Delete Variable） [NAME]'),
            arguments: {
              NAME: { type: Scratch.ArgumentType.STRING, defaultValue: 'x' }
            }
          },
          {
            // 「转接器」积木：把任意值（数值 / 布尔 / 字符串，可直接接「计算」等 reporter 的输出）
            // 统一转换成标准布尔值。BOOLEAN 类型是六边形，可直接插入「如果…那么」等条件插槽，
            // 因此充当「数值 / 字符串 → 布尔」的转接桥。它是类型转换工具、不是算术运算符，
            // 故排在「运算符」区之前，保证运算符积木永远在最后。
            opcode: 'toBoolean',
            blockType: Scratch.BlockType.BOOLEAN,
            text: t('把 [VALUE] 转成布尔值', 'convert [VALUE] to boolean', '把 [VALUE] 转成布尔值（To Boolean）'),
            arguments: {
              VALUE: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: '1',
                acceptReporters: true
              }
            }
          },
          '---',
      // ===== 「状态式」输入输出（对齐 File_Type.js）：命令积木执行，后面只跟「过程」「结果」两个输出 =====
          {
            // 命令积木：执行一次计算，把结果与计算过程暂存到扩展内部状态；本身不返回业务值。
            // 后续「过程」「结果」两个积木读取这份状态，输入与输出分离，且顺序固定。
            opcode: 'storeResult',
            blockType: Scratch.BlockType.COMMAND,
            text: t('计算 [EXPRESSION] 并等待', 'compute [EXPRESSION] and wait', '计算（Compute） [EXPRESSION] 并等待（Wait）'),
            arguments: {
              EXPRESSION: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: '?^2 > 4',
                acceptReporters: true
              }
            }
          },
          {
            // 解答题式计算过程：移项 / 临界点 / 区间检验 / 回代验证，每步一行（标签跟随 locale）。
            opcode: 'getProcess',
            blockType: Scratch.BlockType.REPORTER,
            text: t('过程', 'process', '过程（Process）')
          },
          {
            // 最终结果：与「计算 [EXPRESSION]」返回值完全一致的规范符号串，可原样回代。
            opcode: 'getResult',
            blockType: Scratch.BlockType.REPORTER,
            text: t('结果', 'result', '结果（Result）')
          },
          '---',
      // ===== 以下均为「运算符」积木，统一排在最后（新增运算照此办理）=====
          {
        // 幂运算的「独占积木」。新增运算都按同一模式：先在引擎语法里加规则，
        // 再视需要补一个这样的独立积木（之后加新运算照此办理）。
        opcode: 'power',
        blockType: Scratch.BlockType.REPORTER,
        text: t('幂 [BASE] ^ [EXPONENT]', '[BASE] ^ [EXPONENT]', '幂（Power） [BASE] ^ [EXPONENT]'),
        arguments: {
          BASE:     { type: Scratch.ArgumentType.NUMBER, defaultValue: 2 },
          EXPONENT: { type: Scratch.ArgumentType.NUMBER, defaultValue: 10 }
        }
      },
      {
        // 平方根的「独占积木」。引擎已支持 √(...) / sqrt(...) 两种记法，这里再补一个独立积木，
        // 与 power 同一模式（新增函数：先在 FUNCTIONS 登记，再视需要补积木）。
        // opcode 仍为 sqrt（旧函数标识），仅显示文字换成数学符号 √，保证已有脚本兼容。
        opcode: 'sqrt',
        blockType: Scratch.BlockType.REPORTER,
        text: t('平方根 √ [NUMBER]', '√ [NUMBER]', '平方根（Square Root） √ [NUMBER]'),
        arguments: {
          NUMBER: { type: Scratch.ArgumentType.NUMBER, defaultValue: 9 }
        }
      },
      {
        // 绝对值的「独占积木」。引擎已支持 |式子| / abs(...) 两种记法，这里再补一个独立积木，
        // 与 sqrt / power 同一模式（新增函数：先在 FUNCTIONS 登记，再视需要补积木）。
        // opcode 仍为 abs（旧函数标识），仅显示文字换成 |式子|，保证已有脚本兼容。
        opcode: 'abs',
        blockType: Scratch.BlockType.REPORTER,
        text: t('绝对值 | [NUMBER] |', '| [NUMBER] |', '绝对值（Absolute） | [NUMBER] |'),
        arguments: {
          NUMBER: { type: Scratch.ArgumentType.NUMBER, defaultValue: -5 }
        }
      },
      {
        // 正弦的独立积木：sin(NUMBER)（弧度）。与 sqrt / abs 同一模式。
        opcode: 'sin',
        blockType: Scratch.BlockType.REPORTER,
        text: t('正弦 sin [NUMBER]', 'sin [NUMBER]', '正弦（Sine） sin [NUMBER]'),
        arguments: {
          NUMBER: { type: Scratch.ArgumentType.NUMBER, defaultValue: 0 }
        }
      },
      {
        // 余弦的独立积木：cos(NUMBER)（弧度）。与 sqrt / abs 同一模式。
        opcode: 'cos',
        blockType: Scratch.BlockType.REPORTER,
        text: t('余弦 cos [NUMBER]', 'cos [NUMBER]', '余弦（Cosine） cos [NUMBER]'),
        arguments: {
          NUMBER: { type: Scratch.ArgumentType.NUMBER, defaultValue: 0 }
        }
      },
      {
        // 正切的独立积木：tan(NUMBER)（弧度）。与 sqrt / abs 同一模式。
        opcode: 'tan',
        blockType: Scratch.BlockType.REPORTER,
        text: t('正切 tan [NUMBER]', 'tan [NUMBER]', '正切（Tangent） tan [NUMBER]'),
        arguments: {
          NUMBER: { type: Scratch.ArgumentType.NUMBER, defaultValue: 0 }
        }
      },
      {
        // 对数的独立积木：log(NUMBER, BASE)，BASE 留空 / 0 表示默认底 10（常用对数 lg）。
        opcode: 'log',
        blockType: Scratch.BlockType.REPORTER,
        text: t('对数 log [NUMBER] 底 [BASE]', 'log [NUMBER] base [BASE]',
                '对数（Log） log [NUMBER] 底 [BASE]'),
        arguments: {
          NUMBER: { type: Scratch.ArgumentType.NUMBER, defaultValue: 100 },
          BASE: { type: Scratch.ArgumentType.NUMBER, defaultValue: 10 }
        }
      }
    ]
  };
}

    /**
     * 计算算式，返回数字 / 布尔 / 解集字符串（出错或除以 0 时返回 NaN）。
     * 入参可能是字符串，也可能是被 reporter 直接喂进来的数字/布尔，统一 String 化。
     * 字符串结果里的 sqrt(...) / abs(...) 统一显示为 √() / |式子|（见 toMathNotation）；
     * 解集默认符号化（∅ / ∈ ℝ / ∨ / ∧），不随语言变化；「或」「且」的等价符号写法同样可回代。
     */
    /**
     * 单次求值：normalize → 引擎 → 兜底 → 显示记法。
     * 「按返回值」的 compute 与「状态式」的 storeResult 共用，保证两者结果完全一致。
     */
    evaluate(expr) {
      const raw = String(expr == null ? '' : expr);
      let r;
      try {
        r = evalArithmetic(raw, this);
      } catch (e) {
        r = NaN;
      }
      // 「且」允许用逗号写（如 0 ≤ x ≤ 1, 0 ≤ y ≤ √(1 - x^2)）。逗号本身是引擎的
      // 不等式组 / 方程组分隔符，多数情况能照常求解；只有带根式边界等不适用符号消元的
      // 结果串会退回 NaN，此时原样回显，避免把合法结果误判成无解。
      if (typeof r === 'number' && Number.isNaN(r) &&
          raw.indexOf(',') !== -1 && /[√|∨∧∪∩∈∅]/.test(raw)) {
        return toMathNotation(raw.trim());
      }
      // 只转换字符串结果；数字与布尔原样返回。
      return typeof r === 'string' ? toMathNotation(r) : r;
    }

    compute(args) {
      const expr = args == null || args.EXPRESSION == null ? '' : args.EXPRESSION;
      // 对外返回值做「有理数化分数」；内部求值仍用小数，绝不改动。
      return fractionizeValue(this.evaluate(expr));
    }

    // ===== 「状态式」输入输出（对齐 File_Type.js）=====
    //
    // 「计算 [EXPRESSION] 并等待」是命令积木：执行一次计算，把结果与计算过程暂存到实例状态。
    // 它后面只跟两个输出积木：「过程」取计算过程、「结果」取规范结果串。
    // 与「计算 [EXPRESSION]」的「输入即返回」互补，输入输出分离，且不必把多套符号塞进一个返回值。

    /**
     * 命令积木：计算并暂存。先清空上一次状态，避免失败时读到残留。
     * 返回 Promise 并一定 resolve（绝不 reject）：Scratch 运行时会等它完成后才执行后续积木，
     * 因此紧跟其后的「过程」「结果」读到的必定是本次结果（同 File_Type 的「并等待」）。
     * 计算本身是同步的，故用 Promise.resolve，不依赖 setTimeout，沙盒 Worker 下同样安全。
     */
    storeResult(args) {
      const expr = args == null || args.EXPRESSION == null ? '' : args.EXPRESSION;
      const raw = String(expr);
      this.resultReady = false;
      this.lastExpr = raw;
      this.lastRaw = NaN;
      this.lastText = '';
      this.lastKind = 'error';
      this.lastProcess = '';
      try {
        const r = this.evaluate(raw);
        this.lastRaw = r;
        // 内部显示串保持小数：过程生成（parseSolutions 等）必须能 Number() 解析数值。
        const displayText = (typeof r === 'string') ? r
          : numStr(r);   // 非有限数用数学记法：±Infinity → ±∞（numStr 已统一处理 NaN/±∞）
        this.lastKind = classifyResult(r, displayText);
        const rawProcess = describeProcess(raw, displayText, this.lastKind, this);
        // 最简 π 整式：结果区给代入后的数值，过程区补「代入 π≈… → 求值 → 结果」。
        // 仅当化简结果是 polynomial 且能算出确定数值时触发；单一幂 π^5、单项 2π
        // 等引擎已直接给出数值（kind=number），不进此分支，保持原有符号化简行为。
        const polyInfo = (this.lastKind === 'polynomial')
          ? polyNumericInfo(displayText) : null;
        if (polyInfo) {
          this.lastText = polyInfo.numeric;
          // 在「合并同类项…」行之后插入代入求值；把结论句里的符号串换成数值。
          const lines = rawProcess.split('\n');
          const out = [];
          for (const line of lines) {
            if (line.indexOf(polyInfo.symbol) !== -1 &&
                (/化简为|simplifies to/.test(line))) {
              // 结论行：数值是代入 π 近似值的结果，措辞用「的值约为 / ≈」更准确。
              let fixed = line.split(polyInfo.symbol).join(polyInfo.numeric);
              fixed = fixed.replace(/化简为/g, '的值约为').replace(/化简 \(Simplify\)/g, '的值约为')
                           .replace(/simplifies to/g, 'is approximately');
              out.push(fixed);
            } else {
              out.push(line);
            }
            // 在「合并同类项并降幂排列，得 …」之后补代入行（只插一次）。
            if (polyInfo.subLines && line.indexOf(polyInfo.symbol) !== -1 &&
                /合并同类项|Combine like terms/.test(line) &&
                out.indexOf(polyInfo.subLines) === -1) {
              out.push(polyInfo.subLines);
            }
          }
          this.lastProcess = out.join('\n');
        } else {
          // 只在对外出口把有理数小数换成分数；内部 raw / kind / 过程解析全用小数。
          this.lastText = fractionizeText(displayText);
          this.lastProcess = fractionizeText(rawProcess);
        }
        this.resultReady = true;
      } catch (e) {
        // 求值已在 evaluate 内吞掉异常返回 NaN；此处仅兜底，绝不向外抛错。
        this.lastText = 'NaN';
        this.lastProcess = fractionizeText(describeProcess(raw, 'NaN', 'error', this));
      }
      return Promise.resolve(this.resultReady);
    }

    /** 「过程」积木：解答题式计算过程，每步独占一行（\n 分行）；未计算过时返回空串。 */
    getProcess() {
      return this.resultReady ? (this.lastProcess || '') : '';
    }

    /** 「结果」积木：规范结果串，与「计算 [EXPRESSION]」一致、可原样回代；未计算过时返回空串。 */
    getResult() {
      return this.resultReady ? (this.lastText || '') : '';
    }

    /**
     * 「转接器」积木（BOOLEAN 六边形）：把输入值转成标准布尔值，
     * 以便把「计算」等 reporter 输出的数值 / 布尔 / 字符串接进 Scratch 的条件插槽。
     * 输入通常是别的积木的输出（acceptReporters），也可能是直接填的字面值。
     * 具体映射见 toBooleanValue()；任何异常都退回 false，绝不抛错。
     */
    toBoolean(args) {
      try {
        const v = args == null ? undefined : args.VALUE;
        return toBooleanValue(v);
      } catch (e) {
        return false;
      }
    }

    /**
     * 幂运算的独立积木：base ^ exponent。
     * 直接 Math.pow 后走 clean() 收敛浮点误差，与引擎里 ^ 的取整行为一致。
     */
    power(args) {
      try {
        const base = Number(args == null ? null : args.BASE);
        const exp = Number(args == null ? null : args.EXPONENT);
        if (!Number.isFinite(base) || !Number.isFinite(exp)) return NaN;
        const r = Math.pow(base, exp);
        return Number.isFinite(r) ? clean(r) : NaN;
      } catch (e) {
        return NaN;
      }
    }

    /**
     * 平方根的独立积木：sqrt(NUMBER)。
     * 直接 Math.sqrt 后走 clean() 收敛浮点误差，与引擎里 sqrt(...) 的取整行为一致。
     * 负数 / 非数字返回 NaN。
     */
    sqrt(args) {
      try {
        const x = Number(args == null ? null : args.NUMBER);
        if (!Number.isFinite(x)) return NaN;
        const r = Math.sqrt(x);
        return Number.isFinite(r) ? clean(r) : NaN;
      } catch (e) {
        return NaN;
      }
    }

    /**
     * 绝对值的独立积木：abs(NUMBER)。
     * 直接 Math.abs 后走 clean() 收敛浮点误差，与引擎里 abs(...) 的取整行为一致。
     */
    abs(args) {
      try {
        const x = Number(args == null ? null : args.NUMBER);
        if (!Number.isFinite(x)) return NaN;
        return Number.isInteger(x) ? Math.abs(x) : clean(Math.abs(x));
      } catch (e) {
        return NaN;
      }
    }

    /**
     * 正弦的独立积木：sin(NUMBER)（弧度）。
     * 直接 Math.sin 后走 clean() 收敛浮点误差，与引擎里 sin(...) 的取整行为一致。
     */
    sin(args) {
      try {
        const x = Number(args == null ? null : args.NUMBER);
        if (!Number.isFinite(x)) return NaN;
        const r = Math.sin(x);
        return Number.isFinite(r) ? clean(r) : NaN;
      } catch (e) {
        return NaN;
      }
    }

    /**
     * 余弦的独立积木：cos(NUMBER)（弧度）。
     * 直接 Math.cos 后走 clean() 收敛浮点误差，与引擎里 cos(...) 的取整行为一致。
     */
    cos(args) {
      try {
        const x = Number(args == null ? null : args.NUMBER);
        if (!Number.isFinite(x)) return NaN;
        const r = Math.cos(x);
        return Number.isFinite(r) ? clean(r) : NaN;
      } catch (e) {
        return NaN;
      }
    }

    /**
     * 正切的独立积木：tan(NUMBER)（弧度）。
     * 直接 Math.tan 后走 clean() 收敛浮点误差，与引擎里 tan(...) 的取整行为一致；
     * 无定义点（如 π/2）Math.tan 会溢出，这里判为非有限值返回 NaN。
     */
    tan(args) {
      try {
        const x = Number(args == null ? null : args.NUMBER);
        if (!Number.isFinite(x)) return NaN;
        // 极点守卫：cos 趋近 0 时数学上无定义，Math.tan 会溢出极大数，故判 NaN。
        if (Math.abs(Math.cos(x)) < 1e-12) return NaN;
        const r = Math.tan(x);
        return Number.isFinite(r) ? clean(r) : NaN;
      } catch (e) {
        return NaN;
      }
    }

    /**
     * 对数的独立积木：log(NUMBER, BASE)。BASE 留空 / 0 表示默认底 10（常用对数 log(x)）。
     * 定义域：真数 >0、底 >0 且底≠1，否则 NaN。与引擎里 log(...) 的行为一致。
     */
    log(args) {
      try {
        const x = Number(args == null ? null : args.NUMBER);
        let base = Number(args == null ? null : args.BASE);
        if (!Number.isFinite(base) || base === 0) base = 10;   // 留空 / 0 → 默认底 10
        if (!Number.isFinite(x) || x <= 0 || base <= 0 || Math.abs(base - 1) < 1e-12) return NaN;
        const r = Math.log(x) / Math.log(base);
        return Number.isFinite(r) ? clean(r) : NaN;
      } catch (e) {
        return NaN;
      }
    }

    /**
     * 变量赋值：把名字 NAME 绑定到一个数值，存入 this.unknowns。
     *   · NAME 仅支持单字母（a-d、f-z、A-Z）或 ?（小写 e 是常量，不作未知数）。
     *   · VALUE 可为数值或算式（整式 / 分式，可引用已设变量，如 1/2+1/3、x+3）：
     *     引擎求出其数值后存入；求值失败 / 非有限数则忽略，保持原值稳定。
     * 之后 计算 积木里的同名标识符会读取此值。命令积木，无返回值。
     */
    setUnknown(args) {
      try {
        const name = String((args == null ? '' : args.NAME) || '').trim();
        // 返回状态串，供调用方区分失败原因（积木本身是 COMMAND，不使用返回值）：
        //   'ok'       写入成功
        //   'badname'  名字不是单字母 / ?（如整式、多字母、e、函数名）
        //   'badvalue' 值算不出确定数值（空、非法字符、未设变量、除以 0）
        if (!isUnknownName(name)) return 'badname';
        if (!this.unknowns) this.unknowns = {};
        // VALUE 求值：支持算式（整式 / 分式），可引用已设变量；求出数值后存入。
        // 纯数值（如 5）也走同一条路——evaluate('5') = 5。失败 / 非有限数不写入。
        const valExpr = String((args == null ? null : args.VALUE) == null ? '' : args.VALUE).trim();
        if (valExpr === '') return 'badvalue';
        let v;
        try { v = this.evaluate(valExpr); } catch (e) { return 'badvalue'; }
        if (typeof v !== 'number' || !Number.isFinite(v)) return 'badvalue';
        this.unknowns[name] = v;
        return 'ok';
      } catch (e) {
        return 'badvalue';
      }
    }

    /**
     * 查询变量：读回「设置变量」写入的当前值。
     *   · NAME 为合法未知数名 → 返回该数值（number），可直接回接「计算」或「转成布尔值」；
     *     未设置或名字非法 → 返回空串 ''（不返回 NaN，避免污染 reporter 输出）。
     *   · NAME 为 * / all / 全部 → 返回按名字排序的「x=5, y=3」清单；一个都没有则 ∅。
     * 全程只读 unknowns，绝不改动求解结果或状态式 I/O 的计算状态。
     */
    getUnknown(args) {
      try {
        const raw = args == null ? null : args.NAME;
        const name = String(raw == null ? '' : raw).trim();
        if (!this.unknowns) this.unknowns = {};
        if (isAllVarsMark(name)) {
          const keys = Object.keys(this.unknowns).sort();
          if (!keys.length) return SYM_EMPTY;
          // 清单用于展示，数值一并按「有理数化分数、无理数留小数」规则输出，
          // 避免 5/6 显示成 0.833333333333 这类截断失真。
          return keys.map((k) => k + '=' + String(fractionizeValue(this.unknowns[k]))).join(', ');
        }
        if (!isUnknownName(name) ||
            !Object.prototype.hasOwnProperty.call(this.unknowns, name)) return '';
        return this.unknowns[name];
      } catch (e) {
        return '';
      }
    }

    /**
     * 删除变量：移除「设置变量」写入的绑定，之后该标识符重新成为未赋值未知数。
     *   · NAME 为 * / all / 全部 → 清空全部变量；
     *   · 合法单字母名 → 删掉该键；非法名字（多字母 / e / π / 函数名）直接忽略。
     * 只动 unknowns，不碰 resultReady / lastText / lastProcess 等计算状态，
     * 因此删变量不会让已经算出的「过程」「结果」失效。
     */
    deleteUnknown(args) {
      try {
        const raw = args == null ? null : args.NAME;
        const name = String(raw == null ? '' : raw).trim();
        if (!this.unknowns) this.unknowns = {};
        if (isAllVarsMark(name)) { this.unknowns = {}; return; }
        if (!isUnknownName(name)) return;
        delete this.unknowns[name];
      } catch (e) { /* 忽略非法入参，保持状态稳定 */ }
    }

    /**
     * 说明：计算与解方程已合并进同一个「计算」积木，上式引擎（evalArithmetic）对有 ?
     * 或未赋值未知数的等式会自动做数值求解，故不再单独提供 solve 方法。
     */
  }

  // ============ 以下为纯函数算式引擎（不依赖 Scratch，便于单测）============

  /**
   * 数学符号记法 → 引擎函数调用（输入侧，两遍扫描）。
   *   第一遍 |式子| → abs(式子)：竖线的开/闭由「前一个非空白字符是否为操作数结尾」判定，
   *           前面是数字/字母/右括号则闭合，前面是运算符、左括号或另一根竖线则开启（允许嵌套）。
   *           不配对则放弃整串转换，交由 tokenize 报错（compute 返回 NaN）。
   *   第二遍 √(...) → sqrt(...)：也支持省略括号的 √9 / √π / √abs(-3)。
   *           因第一遍已把 |...| 变成 abs(...)，√|-3| 会先成 √abs(-3) 再成 sqrt(abs(-3))，
   *           不会把 √ 与 abs 拼成错误的标识符。
   * 旧的 sqrt(...) / abs(...) 写法原样保留，两种记法可自由混用（兼容旧函数）。
   */
  function expandMathNotation(s) {
    const isOperandEnd = (c) => !!c && /[0-9a-zA-Zπ∞?.)]/.test(c);
    let stage = s;

    // 第一遍：|式子| → abs(式子)
    if (s.indexOf('|') >= 0) {
      const out = [];
      let depth = 0, prev = '';
      for (let i = 0; i < s.length; i++) {
        const c = s[i];
        if (c === '|') {
          if (depth > 0 && isOperandEnd(prev)) { out.push(')'); depth--; }
          else { out.push('abs('); depth++; }
          prev = c;
          continue;
        }
        out.push(c);
        if (!/\s/.test(c)) prev = c;
      }
      if (depth !== 0) return s;
      stage = out.join('');
    }

    if (stage.indexOf('√') < 0) return stage;

    // 第二遍：√(...) → sqrt(...)
    const out2 = [];
    for (let i = 0; i < stage.length; i++) {
      if (stage[i] !== '√') { out2.push(stage[i]); continue; }
      let j = i + 1;
      while (j < stage.length && /\s/.test(stage[j])) j++;
      if (stage[j] === '(') { out2.push('sqrt'); continue; }   // 括号原样保留 → sqrt(...)
      if (j >= stage.length) { out2.push('sqrt'); continue; }
      let k = j;
      if (stage[k] === '-' || stage[k] === '+') k++;              // 可选一元符号
      if (stage[k] === '(') {                                     // 分组：吞到匹配的右括号
        let d = 0;
        while (k < stage.length) {
          if (stage[k] === '(') d++;
          else if (stage[k] === ')') { d--; k++; if (d === 0) break; continue; }
          k++;
        }
      } else if (/[0-9.]/.test(stage[k] || '')) {                 // 数字（含小数、科学计数法）
        while (k < stage.length && /[0-9.]/.test(stage[k])) k++;
        if ((stage[k] === 'e' || stage[k] === 'E') && /[0-9+\-]/.test(stage[k + 1] || '')) {
          k += 2;
          while (k < stage.length && /[0-9]/.test(stage[k])) k++;
        }
      } else {                                                    // 标识符 / 常量 / 函数调用
        while (k < stage.length && /[a-zA-Zπ∞]/.test(stage[k])) k++;
        if (stage[k] === '(') {
          let d = 0;
          while (k < stage.length) {
            if (stage[k] === '(') d++;
            else if (stage[k] === ')') { d--; k++; if (d === 0) break; continue; }
            k++;
          }
        }
      }
      if (k > j) { out2.push('sqrt(' + stage.slice(j, k) + ')'); i = k - 1; }
      else out2.push('sqrt');
    }
    return out2.join('');
  }

  /**
   * 引擎函数调用 → 数学符号记法（输出侧，只作用于字符串结果）。
   *   sqrt(...) → √(...)
   *   abs(...)  → |...|        （括号配对后递归处理内部，支持嵌套）
   * 内部仍用 sqrt / abs 作为函数名与积木 opcode；输出统一换成数学符号。
   * 因输入侧 expandMathNotation 认识 √() / |...|，输出可原样回代，旧函数写法也照常可用。
   */
  function toMathNotation(s) {
    let out = '', i = 0;
    while (i < s.length) {
      if (s.startsWith('sqrt(', i)) { out += '√('; i += 5; continue; }
      if (s.startsWith('abs(', i)) {
        let d = 1, j = i + 4;
        while (j < s.length && d > 0) {
          if (s[j] === '(') d++;
          else if (s[j] === ')') d--;
          j++;
        }
        if (d === 0) { out += '|' + toMathNotation(s.slice(i + 4, j - 1)) + '|'; i = j; continue; }
      }
      out += s[i]; i++;
    }
    return out;
  }

  /**
   * 「语义空结果」文本：引擎在「恒假 / 无解 / 空集」时返回的符号 / 字符串
   * （如 计算 ?^2 < 0 → '∅'）。它们虽是非空字符串，但语义上表示
   * 「没有任何满足条件的解」，转接成布尔时应为 false，而非按 truthy 判 true。
   * 首列为符号化结果，其余为兼容旧结果 / 手工输入 / 英文环境保留的同义写法；
   * 统一按小写比较（中文与符号不受影响）。
   * 注意：解集、区间、恒真结果（'? ∈ ℝ' 等）不在此列，仍为 true。
   */
  const EMPTY_RESULTS = new Set([
    '∅', '{}', 'ø',                     // 空集符号（'Ø' 小写后即 'ø'，一并覆盖）
    '无解', '无实数解', '空集', '恒假',    // 兼容旧版中文结果与手工输入
    'no solution', 'no real solution', 'empty set'
  ]);

  /**
   * 「转接器」：把任意值转换为标准布尔值 true / false。
   * 规则（对齐 Scratch 原生 Cast.toBoolean 语义，并对数值字符串做数值化判断）：
   *   · 已是布尔值           → 原样返回
   *   · 数字                 → 0 / -0 / NaN → false；其余（含负数、小数、±∞）→ true
   *   · 空值 null/undefined  → false
   *   · 字符串（先 trim）    → '' / 'false' / '假' / 'nan' → false；
   *                            'true' / '真' → true；
   *                            语义空结果（'∅' / '无解' / '空集' / '恒假' …）→ false；
   *                            形如数值（'0'、'0.0'、'-0'、'2'、'1e3'…）→ 按数值规则；
   *                            其它非空字符串（解集 'x=2'、区间 '? > 1'、恒真 '? ∈ ℝ' 等）→ true
   *   · 其它对象             → true
   * 说明：这里只做「值 → 布尔」的映射，不再对字符串做算式求值；若要判断算式，
   * 请先用「计算」积木求值，再把结果接进本积木。NaN 统一视为 false，不会抛异常。
   */
  function toBooleanValue(v) {
    if (typeof v === 'boolean') return v;
    if (typeof v === 'number') return !Number.isNaN(v) && v !== 0;
    if (v == null) return false;
    if (typeof v === 'string') {
      const s = v.trim();
      if (s === '') return false;                       // 空串
      const low = s.toLowerCase();
      if (low === 'false' || low === 'nan' || s === '假') return false;
      if (low === 'true' || s === '真') return true;
      // 小写形式覆盖英文别名，原串覆盖大小写敏感的符号（如 'Ø'.toLowerCase() === 'ø'）
      if (EMPTY_RESULTS.has(low) || EMPTY_RESULTS.has(s)) return false;  // ∅ / 恒假 / 无解 / 空集：语义为假
      // 纯数值字符串按数值语义（'0' / '0.0' / '-0' → false，'2' / '-3' → true）
      const n = Number(s);
      if (!Number.isNaN(n)) return n !== 0;
      return true;                                     // 其余非空字符串：truthy
    }
    return true;
  }

  /** 把中文全角符号、各种 dash、不同括号归一化为标准 ASCII 算式，再展开数学符号记法（√() / |式子|）。 */
  /**
   * 角度制展开：把角度符号 °（及 deg）按 N° = N·π/180 换成弧度表达式。
   * 放在 normalize 里、tokenize 之前，使求值 / 过程生成 / 回代三条链拿到同一套 token。
   * 转换后 sin30° → sin(30*π/180)（sin 紧跟 ( 被识别为函数调用）；
   * sin(30°) → sin((30*π/180))；2sin30° → 2sin(30*π/180)；90° → (90*π/180)。
   */
  function expandDegrees(s) {
    return s
      .replace(/(\d+(?:\.\d+)?)\s*°/g, '($1*π/180)')
      .replace(/(\d+(?:\.\d+)?)\s*deg\b/gi, '($1*π/180)');
  }

  function normalize(src) {
    const s = expandDegrees(String(src))
      .replace(/[\(（［【｛\[{]/g, '(')   // 所有「开括号」统一为 (
      .replace(/[\)）］】｝\]\}]/g, ')')   // 所有「闭括号」统一为 )
      .replace(/[×]/g, '*')
      .replace(/[÷]/g, '/')
      .replace(/[＋]/g, '+')
      .replace(/[−–—]/g, '-')   // 普通连字符、en-dash、em-dash 一律当减号
      .replace(/[＝]/g, '=')     // 全角等号
      .replace(/[？]/g, '?')     // 全角问号（等式占位）
      .replace(/[＜]/g, '<')     // 全角小于
      .replace(/[＞]/g, '>')     // 全角大于
      .replace(/[≤≦]/g, '<=')   // 全角小于等于
      .replace(/[≥≧]/g, '>=')   // 全角大于等于
      .replace(/[≠]/g, '!=')     // 全角不等于
      .replace(/[＾]/g, '^')     // 全角幂符号
      .replace(/[０-９]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xFEE0))  // 全角数字
      .replace(/[｜∣]/g, '|');  // 全角 / 数学竖线统一为 |
    return expandMathNotation(s);
  }

  /**
   * 多字母关键字：FUNCTIONS 的函数名（sin / cos / tan / sqrt / abs）+
   * CONSTANTS 的多字母别名（pi / inf）。词法层遇到连续字母串时整体保留，
   * 避免被「相邻字母即相乘」规则拆成单字母相乘而使函数 / 常量失效。
   * 单字符常量 e / π / ∞ 逐字符拆分后仍是单字符 id，parse 时照常命中 CONSTANTS，
   * 故不在此登记；小写 e 因命中 CONSTANTS 也不会被 collectUnknowns 当作未知数。
   */
  function isReservedId(w) {
    if (Object.prototype.hasOwnProperty.call(FUNCTIONS, w)) return true;
    return w.length > 1 && Object.prototype.hasOwnProperty.call(CONSTANTS, w);
  }

  /**
   * 词法分析：拆成 num / id / 运算符 / 括号 token，并在末尾统一补齐「隐式乘法」的 *。
   * 补齐逻辑见 insertImplicitMul()；放在这里是为了让所有调用点（求值 / 过程生成 /
   * 数值字符串转换）拿到同一套 token，避免「算的是一套、显示的是另一套」。
   *
   * 未知数仅支持 [a-d f-z A-Z] 的单字母（小写 e 已作为常量 / 科学计数法指数，
   * 不作为未知数；? 是匿名求解占位符，单独成 token）。连续字母串除已知多字母
   * 关键字外，一律逐字符拆成单字母 id，由 insertImplicitMul 补 *：xy → x*y。
   */
  function tokenize(src) {
    const tokens = [];
    const n = src.length;
    let i = 0;
    while (i < n) {
      const c = src[i];
      if (c === ' ' || c === '\t' || c === '\n' || c === '\r' || c === '\f') { i++; continue; }

      // 数字：支持小数（.5 / 5. / 3.14）与科学计数法（1e3 / 2.5E-2）
      if ((c >= '0' && c <= '9') || c === '.') {
        let j = i;
        while (j < n && ((src[j] >= '0' && src[j] <= '9') || src[j] === '.')) j++;
        if (j < n && (src[j] === 'e' || src[j] === 'E')) {
          let k = j + 1;
          if (k < n && (src[k] === '+' || src[k] === '-')) k++;
          if (k < n && src[k] >= '0' && src[k] <= '9') { k++; while (k < n && src[k] >= '0' && src[k] <= '9') k++; j = k; }
        }
        const numStr = src.slice(i, j);
        const num = Number(numStr);
        if (!isFinite(num)) throw new Error('bad number: ' + numStr);
        tokens.push({ t: 'num', v: num });
        i = j;
        continue;
      }

      if (c === '(' || c === ')' || c === '+' || c === '-' || c === '*' || c === '/' ||
          c === '^' || c === '=' || c === '?' || c === ',') {
        tokens.push({ t: c });
        i++;
        continue;
      }

      // 比较运算符（多为双字符，需先判断后一位）：< > <= >= !=
      if (c === '<' || c === '>') {
        if (src[i + 1] === '=') { tokens.push({ t: c + '=' }); i += 2; continue; }
        tokens.push({ t: c }); i++; continue;
      }
      if (c === '!') {
        if (src[i + 1] === '=') { tokens.push({ t: '!=' }); i += 2; continue; }
        throw new Error('unexpected character: !');
      }

      // 标识符：连续字母 / π / ∞ 先读成一个「字母串」。
      // 未知数只支持 [a-d f-z A-Z] 的单字母（小写 e 是常量、也是科学计数法指数，
      // 不作未知数；π ∞ 是常量；? 是匿名求解占位符，单独成 token）。
      // 已知多字母关键字（函数名 sin/cos/tan/sqrt/abs、常量别名 pi/inf）整体保留；
      // 其余字母串逐字符拆成单字母 id，交由 insertImplicitMul 在相邻因子间补 *，
      // 于是 xy → x*y、2xy → 2*x*y、xyz → x*y*z。
      if ((c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z') || c === 'π' || c === '∞') {
        let j = i;
        while (j < n && ((src[j] >= 'a' && src[j] <= 'z') || (src[j] >= 'A' && src[j] <= 'Z') || src[j] === 'π' || src[j] === '∞')) j++;
        const run = src.slice(i, j);
        if (isReservedId(run)) {
          tokens.push({ t: 'id', v: run });            // 函数 / 多字母常量：整体保留
        } else {
          for (const ch of run) tokens.push({ t: 'id', v: ch });   // 其余：逐字母拆分
        }
        i = j;
        continue;
      }

      throw new Error('unexpected character: ' + c);
    }
    return insertImplicitMul(tokens);
  }

  /** 把一元负号标记出来：出现在开头、或其它运算符 / 左括号之后的 - 视为一元。 */
  function markUnary(tokens) {
    const out = [];
    for (let i = 0; i < tokens.length; i++) {
      const tk = tokens[i];
      const REL = ['<', '>', '<=', '>=', '!='];
      if (tk.t === '-' && (i === 0 || REL.includes(tokens[i - 1].t) || ['+', '-', '*', '/', '(', '^', ',', '='].includes(tokens[i - 1].t))) {
        out.push({ t: 'u-' });
      } else {
        out.push(tk);
      }
    }
    return out;
  }

  /**
   * 常量表：算式里直接可用的数学常量。别名也在此登记（pi / inf）。
   * 解析到 id token 且其后没有 ( 时，先查这张表；命中即作为数值返回。
   */
  const CONSTANTS = {
    'π': Math.PI,
    'pi': Math.PI,
    'e': Math.E,
    '∞': Infinity,
    'inf': Infinity
  };

  /**
   * 函数表：所有「函数的独立积木 / 函数调用」的实现都在这里登记。
   * 新增函数（例如 sin / abs）只需在此加一行，引擎的 id(...) 调用即自动支持，
   * 再视需要补一个对应的独立积木即可（与 power、sqrt 同一模式）。
   * 约定：每个函数接收参数数组，返回数字（非法时返回 NaN）。
   * ±∞ 按数学语义处理：abs(±∞)=∞、sqrt(+∞)=∞、sqrt(-∞)=NaN，不再一律把非有限入参判非法。
   */
  const FUNCTIONS = {
    sqrt: (args) => {
      if (!Array.isArray(args) || args.length !== 1 || Number.isNaN(args[0])) return NaN;
      // 只排除 NaN：负数由 Math.sqrt 自行给 NaN；+∞ 应得 +∞（不能再一律用 isFinite 拦截）。
      return Math.sqrt(args[0]);
    },
    abs: (args) => {
      if (!Array.isArray(args) || args.length !== 1 || Number.isNaN(args[0])) return NaN;
      // ±∞ → +∞（Math.abs 原生支持），不再把非有限入参一律判非法。
      return Math.abs(args[0]);
    },
    // 三角函数：统一使用弧度（与 Math 一致）。tan(π/2) 之类无定义点返回 NaN。
    sin: (args) => {
      if (!Array.isArray(args) || args.length !== 1 || !Number.isFinite(args[0])) return NaN;
      const r = Math.sin(args[0]);
      return Number.isFinite(r) ? r : NaN;
    },
    cos: (args) => {
      if (!Array.isArray(args) || args.length !== 1 || !Number.isFinite(args[0])) return NaN;
      const r = Math.cos(args[0]);
      return Number.isFinite(r) ? r : NaN;
    },
    tan: (args) => {
      if (!Array.isArray(args) || args.length !== 1 || !Number.isFinite(args[0])) return NaN;
      // 极点守卫：tan = sin/cos，当 cos 趋近 0（即 x 接近 π/2 + kπ）时数学上无定义，
      // 而 Math.tan 在此处会因浮点误差返回一个极大值，故显式判 NaN。
      if (Math.abs(Math.cos(args[0])) < 1e-12) return NaN;
      const r = Math.tan(args[0]);
      return Number.isFinite(r) ? r : NaN;
    },
    // 对数：log(x) 默认以 10 为底（常用对数 lg）；log(x, base) 指定底数。
    // 定义域：真数 x>0、底数 base>0 且 base≠1，否则数学上无定义 → NaN。
    log: (args) => {
      if (!Array.isArray(args) || args.length < 1 || args.length > 2) return NaN;
      const x = args[0], base = args.length === 2 ? args[1] : 10;
      if (!Number.isFinite(x) || !Number.isFinite(base)) return NaN;
      if (x <= 0 || base <= 0 || Math.abs(base - 1) < 1e-12) return NaN;
      const r = Math.log(x) / Math.log(base);
      return Number.isFinite(r) ? r : NaN;
    }
  };

  /**
   * 隐式乘法：在相邻的两个「可相乘因子」之间补一个 * token。
   * 由 tokenize() 在返回前统一调用，因此 evalArithmetic、过程生成（buildSteps）、
   * 数值字符串转换（toNumericValue）三处，以及将来新增的调用点，都拿到同一套 token。
   *
   * 触发条件：左 token 是「值结尾」(num / id / ) / ?)，右 token 是「值开头」(num / id / ( / ?)。
   *   2x → 2*x          2(x+1) → 2*(x+1)       (x+1)(x-1) → (x+1)*(x-1)
   *   3π → 3*π          2sin(π/2) → 2*sin(π/2)  x y → x*y        2? → 2*?
   *   xy / 2xy → x*y / 2*x*y（词法层已把连续字母拆成单字母因子，这里逐个补 *）
   * 唯一例外：左 id 是 FUNCTIONS 里登记的函数名且右为 ( —— 这是函数调用，不能补乘号。
   *   sin(x) / sqrt(9) / abs(-3) 保持原样；而 x(x+1) 里的 x 不是函数，会补成 x*(x+1)。
   *
   * 不破坏的既有语法：
   *   · 科学计数法 1e3 / 2.5E-2 在词法阶段已是单个 num token，不会被拆开；
   *   · 函数 / 多字母常量名（sin cos tan sqrt abs pi inf）由 isReservedId() 整体保留；
   *   · 一元负号由 markUnary 在本步之后处理，补入的 * 不会干扰其判定（2*-3 仍为 2×(-3)）；
   *   · 关系符、逗号、^ 两侧不会同时构成「值对」，故不会误补。
   */
  function insertImplicitMul(tokens) {
    const isEnd = (t) => !!t && (t.t === 'num' || t.t === 'id' || t.t === ')' || t.t === '?');
    const isStart = (t) => !!t && (t.t === 'num' || t.t === 'id' || t.t === '(' || t.t === '?');
    const out = [];
    for (let i = 0; i < tokens.length; i++) {
      const prev = i > 0 ? tokens[i - 1] : null;
      const cur = tokens[i];
      if (prev && isEnd(prev) && isStart(cur)) {
        const isCall = prev.t === 'id' && cur.t === '(' &&
          Object.prototype.hasOwnProperty.call(FUNCTIONS, prev.v);
        if (!isCall) out.push({ t: '*' });
      }
      out.push(cur);
    }
    return out;
  }

  /**
   * 递归下降解析 + 求值（仅做算术，不含 = 等式判断）。
   * 优先级（从低到高）：+ -  →  * /  →  一元 ±  →  ^  →  括号 / 数字 / 函数调用
   *   () [] {} 在归一化后均视为同一种括号，可任意嵌套，如 (2*[3+{4-1}])。
   *   函数调用 id(expr) 作为因子，可嵌套、可置于算式任意位置，如 sqrt(1+2*4)、abs(-3)+1。
   *   即 ^ 比一元负号更紧：-2^2 = -(2^2) = -4（数学常规）。
   *   ^ 为右结合：2^3^2 = 2^(3^2) = 512。
   *   常量与未知数也是因子：id 后无 ( 时查 CONSTANTS，再查 ctx.unknowns，都不命中则未定义。
   */
  function parse(tokens, ctx) {
    let pos = 0;
    const peek = () => tokens[pos];
    const next = () => tokens[pos++];

    function parseExpr() {
      let value = parseTerm();
      while (peek() && (peek().t === '+' || peek().t === '-')) {
        const op = next().t;
        const rhs = parseTerm();
        value = op === '+' ? value + rhs : value - rhs;
      }
      return value;
    }

    function parseTerm() {
      let value = parseUnary();
      while (peek() && (peek().t === '*' || peek().t === '/')) {
        const op = next().t;
        const rhs = parseUnary();
        if (op === '*') value = value * rhs;
        else {
          if (rhs === 0) return NaN;        // 除以 0：直接判 NaN
          value = value / rhs;
        }
      }
      return value;
    }

    // 一元 ± 比 ^ 更松：-2^2 = -4；但指数本身允许一元负号（2^-1 = 0.5）
    function parseUnary() {
      const tk = peek();
      if (!tk) throw new Error('unexpected end of expression');
      if (tk.t === 'u-') { next(); return -parseUnary(); }
      if (tk.t === '+') { next(); return parseUnary(); }   // 一元正号：忽略
      return parsePow();
    }

    function parsePow() {
      const v = parseFactor();
      // 右结合：指数是 parseUnary，可接一元负号
      if (peek() && peek().t === '^') {
        next();
        return Math.pow(v, parseUnary());
      }
      return v;
    }

    function parseFactor() {
      const tk = peek();
      if (!tk) throw new Error('unexpected end of expression');
      if (tk.t === '(') {
        next();
        const val = parseExpr();
        const close = next();
        if (!close || close.t !== ')') throw new Error('missing right parenthesis');
        return val;
      }
      // 标识符：函数 / 常量 / 未知数 都从这里进入。
      // 关键规则：函数「只在后方有括号时生效」——id 后紧跟 ( 才是函数调用，
      // 否则按 常量 或 未知数 处理；都不匹配则视为未定义（交由上层转 NaN）。
      if (tk.t === 'id') {
        const name = next().v;
        const open = peek();
        if (open && open.t === '(') {
          next();
          const args = [parseExpr()];
          // 双参数函数（如 log(x, base)）：逗号在括号深层由 splitEquations 完整保留，
          // parseExpr 遇到逗号会停下，这里读到逗号就再解析一个参数。
          while (peek() && peek().t === ',') {
            next();
            args.push(parseExpr());
          }
          const close = next();
          if (!close || close.t !== ')') throw new Error('missing ) in ' + name);
          const fn = FUNCTIONS[name];
          if (!fn) throw new Error('unknown function: ' + name);
          return fn(args);
        }
        if (Object.prototype.hasOwnProperty.call(CONSTANTS, name)) return CONSTANTS[name];
        if (ctx && ctx.unknowns && Object.prototype.hasOwnProperty.call(ctx.unknowns, name)) {
          return Number(ctx.unknowns[name]);
        }
        throw new Error('unknown identifier: ' + name);
      }
      if (tk.t === 'num') { next(); return tk.v; }
      throw new Error('unexpected token');
    }

    if (tokens.length === 0) throw new Error('empty expression');
    const result = parseExpr();
    if (pos < tokens.length) throw new Error('trailing tokens');
    return result;
  }

  /** 清理浮点误差（0.1 + 0.2 → 0.3），保留 12 位有效数字；整数与 NaN/Infinity 原样返回。 */
  function clean(r) {
    if (Number.isFinite(r) && !Number.isInteger(r)) return Math.round(r * 1e12) / 1e12;
    return r;
  }

  /** 浮点容差比较，避免 0.1+0.2 与 0.3 被判不等；同时兼容 Infinity === Infinity。 */
  function approxEqual(a, b) {
    if (a === b) return true;          // Infinity === Infinity 为 true；NaN === NaN 仍为 false
    return Math.abs(a - b) < 1e-9;
  }

  // ============ 符号化（整式）引擎：未赋值未知数按多项式化简、降序排列 ============

  /** 判断某标识符是否为「未赋值未知数」：既非函数名、也非常量、也未在 ctx.unknowns 中赋值。 */
  function isUnassignedName(name, ctx) {
    if (Object.prototype.hasOwnProperty.call(FUNCTIONS, name)) return false;  // 函数名
    if (Object.prototype.hasOwnProperty.call(CONSTANTS, name)) return false;  // 常量（e / pi / inf / π / ∞）
    if (ctx && ctx.unknowns && Object.prototype.hasOwnProperty.call(ctx.unknowns, name)) return false; // 已赋值
    return true;
  }
  function hasUnassignedVar(tokens, ctx) {
    return tokens.some((tk) => tk.t === 'id' && isUnassignedName(tk.v, ctx));
  }
  /** 统计 tokens 中 π / pi 出现次数（含别名）。用于「一个算式出现多个 π 时保留 π 符号」。 */
  function countPiTokens(tokens) {
    let n = 0;
    for (const tk of tokens) {
      if (tk.t === 'id' && (tk.v === 'π' || tk.v === 'pi')) n++;
    }
    return n;
  }
  function findUnassignedVar(tokens, ctx) {
    for (const tk of tokens) {
      if (tk.t === 'id' && isUnassignedName(tk.v, ctx)) return tk.v;
    }
    return null;
  }

  /**
   * 用顶层逗号把算式切成若干个片段；每个片段再按顶层关系符切成若干「项」，
   * 相邻两项之间构成一个 {left, right, op}（op 为 '=' / '<' / '>' / '<=' / '>=' / '!=' 之一）。
   *
   * · 单个关系符：如 ? > 1 → 1 个 {left, right, op}
   * · 连不等式 / 连等式：如 0 ≤ ? ≤ 0 → 拆成 (0 ≤ ?) 与 (? ≤ 0) 两个片段，求交集即 ? = 0；
   *   1 < ? < 5 → (1 < ?) 与 (? < 5)，求交集即 1 < ? < 5
   *
   * 若任一片段不含关系符（说明是纯算式 / 整式，而非方程或不等式）→ 返回 null，交由算术分支处理。
   * 括号深度跟踪保证只在最外层切分，如 (1,2)=3 中的逗号不切分、关系符也只在最外层识别，
   * 如 (x < 3) > 2 不会把内层 < 当作顶层关系符。
   */
  function splitEquations(tokens) {
    const REL = ['<', '>', '<=', '>=', '!=', '='];
    const commaSegs = [];
    let depth = 0, seg = [];
    for (const tk of tokens) {
      if (tk.t === '(') depth++;
      else if (tk.t === ')') depth--;
      if (tk.t === ',' && depth === 0) { commaSegs.push(seg); seg = []; }
      else seg.push(tk);
    }
    commaSegs.push(seg);

    const eqs = [];
    for (const cs of commaSegs) {
      // 收集该片段内所有「顶层」关系符的位置与类型
      const rels = [];   // { idx, op }
      let d2 = 0;
      for (let i = 0; i < cs.length; i++) {
        const tk = cs[i];
        if (tk.t === '(') d2++;
        else if (tk.t === ')') d2--;
        else if (d2 === 0 && REL.includes(tk.t)) rels.push({ idx: i, op: tk.t });
      }
      if (rels.length === 0) return null;   // 纯算式 → 交回算术分支

      // 按关系符把片段切成 rels.length + 1 项，相邻两项两两成式（连不等式自动展开）
      const parts = [];
      let start = 0;
      for (const rel of rels) { parts.push(cs.slice(start, rel.idx)); start = rel.idx + 1; }
      parts.push(cs.slice(start));
      for (let k = 0; k < rels.length; k++) {
        eqs.push({ left: parts[k], right: parts[k + 1], op: rels[k].op });
      }
    }
    return eqs;
  }

  /** 收集所有参与求解的未知数（? 与未赋值命名的），按首次出现顺序去重。 */
  function collectUnknowns(eqs, ctx) {
    const names = [];
    const seen = new Set();
    const add = (name) => { if (!seen.has(name)) { seen.add(name); names.push(name); } };
    for (const eq of eqs) {
      for (const tk of eq.left.concat(eq.right)) {
        if (tk.t === '?') add('?');
        else if (tk.t === 'id' && isUnassignedName(tk.v, ctx)) add(tk.v);
      }
    }
    return names;
  }

  // 多项式表示：{ terms: [ { c: 系数(数值), v: { 变量名: 指数(≥1整数) } } ] }；常数项 v = {}。
  function polyFromNum(c) { return { terms: [{ c: c, v: {} }] }; }
  function polyVar(name) { const v = {}; v[name] = 1; return { terms: [{ c: 1, v: v }] }; }
  function polyIsConst(p) { return p.terms.every((t) => Object.keys(t.v).length === 0); }
  function polyValue(p) { return p.terms.reduce((s, t) => s + t.c, 0); }
  function polyDegree(v) { let d = 0; for (const k in v) d += v[k]; return d; }
  function polyKey(v) {
    const keys = Object.keys(v).sort();
    if (keys.length === 0) return '';
    return keys.map((k) => k + (v[k] === 1 ? '' : '^' + v[k])).join('*');
  }
  function polyMergeVars(a, b) {
    const out = {};
    for (const k in a) out[k] = (out[k] || 0) + a[k];
    for (const k in b) out[k] = (out[k] || 0) + b[k];
    return out;
  }
  function polyCombine(terms) {
    const map = new Map();
    for (const t of terms) {
      if (t.c === 0) continue;
      const key = polyKey(t.v);
      const cur = map.get(key);
      if (cur === undefined) map.set(key, { c: t.c, v: t.v });
      else cur.c += t.c;
    }
    const out = [];
    for (const val of map.values()) if (val.c !== 0) out.push(val);
    return out;
  }
  function polyAdd(a, b) { return { terms: polyCombine(a.terms.concat(b.terms)) }; }
  function polyNeg(a) { return { terms: a.terms.map((t) => ({ c: -t.c, v: t.v })) }; }
  function polySub(a, b) { return polyAdd(a, polyNeg(b)); }
  function polyMul(a, b) {
    const terms = [];
    for (const ta of a.terms) for (const tb of b.terms) {
      terms.push({ c: ta.c * tb.c, v: polyMergeVars(ta.v, tb.v) });
    }
    return { terms: polyCombine(terms) };
  }
  function polyPow(base, n) {
    if (!Number.isInteger(n) || n < 0) throw new Error('non-integer power');
    let r = polyFromNum(1);
    for (let i = 0; i < n; i++) r = polyMul(r, base);
    return r;
  }

  /**
   * 把算式解析为一个多项式对象（含未赋值未知数时保持符号形式）。
   * 仅支持整式语法：+ - * /(除以常量) ^(非负整数次幂) 与 常量/未知数/函数(参数为常量时)。
   * 否则（变量作函数参数、含根号/负次幂/变量相除等）抛错，交由调用方转为 NaN。
   *
   * symbolicFunctions=true 时例外：函数参数含变量不再抛错，而是递归化简该参数里的整式，
   * 并把整个函数当作一个「符号原子」变量返回（如 sin(x+x) → 原子 sin(2*x)）。
   * 仅供整式化简主入口使用；默认 false，保证方程 / 不等式求解器等既有调用点行为完全不变。
   */
  function parsePoly(tokens, ctx, piAsSymbol, symbolicFunctions) {
    let pos = 0;
    const peek = () => tokens[pos];
    const next = () => tokens[pos++];

    function parseExpr() {
      let value = parseTerm();
      while (peek() && (peek().t === '+' || peek().t === '-')) {
        const op = next().t;
        const rhs = parseTerm();
        value = op === '+' ? polyAdd(value, rhs) : polySub(value, rhs);
      }
      return value;
    }
    function parseTerm() {
      let value = parseUnary();
      while (peek() && (peek().t === '*' || peek().t === '/')) {
        const op = next().t;
        const rhs = parseUnary();
        if (op === '*') value = polyMul(value, rhs);
        else {
          // 除以常量才属于整式；除以变量（或含变量的式子）则非整式
          if (!polyIsConst(rhs)) throw new Error('not a polynomial: divide by variable');
          const d = polyValue(rhs);
          if (d === 0) throw new Error('divide by zero');
          value = { terms: polyCombine(value.terms.map((t) => ({ c: t.c / d, v: t.v }))) };
        }
      }
      return value;
    }
    function parseUnary() {
      const tk = peek();
      if (!tk) throw new Error('unexpected end');
      if (tk.t === 'u-') { next(); return polyNeg(parseUnary()); }
      if (tk.t === '+') { next(); return parseUnary(); }
      return parsePow();
    }
    function parsePow() {
      const v = parseFactor();
      if (peek() && peek().t === '^') {
        next();
        const exp = parseUnary();
        // 指数必须是非负整数常量（整式要求）
        if (!polyIsConst(exp) || !Number.isInteger(polyValue(exp)) || polyValue(exp) < 0) {
          throw new Error('not a polynomial: non-integer power');
        }
        return polyPow(v, polyValue(exp));
      }
      return v;
    }
    function parseFactor() {
      const tk = peek();
      if (!tk) throw new Error('unexpected end');
      if (tk.t === '(') {
        next();
        const val = parseExpr();
        const close = next();
        if (!close || close.t !== ')') throw new Error('missing )');
        return val;
      }
      if (tk.t === 'id') {
        const name = next().v;
        const open = peek();
        if (open && open.t === '(') {
          // 函数调用：参数须为常量（否则非整式）；支持逗号分隔的多参数（如 log(x, base)）。
          next();
          const argsPoly = [parseExpr()];
          while (peek() && peek().t === ',') { next(); argsPoly.push(parseExpr()); }
          const close = next();
          if (!close || close.t !== ')') throw new Error('missing ) in ' + name);
          const fn = FUNCTIONS[name];
          if (!fn) throw new Error('unknown function: ' + name);
          if (argsPoly.every(polyIsConst)) {
            return polyFromNum(fn(argsPoly.map(polyValue)));   // 全常量参数：照旧直接算值
          }
          // 参数含未赋值变量：
          if (symbolicFunctions) {
            // 符号模式：递归化简每个参数里的整式，再把整个函数当作一个「符号原子」变量。
            // 这样 sin(x+x) → 原子 sin(2*x)，内部同类项被合并；多个相同原子还能继续合并，
            // 如 sin(x+x)+sin(x+x) → 2*sin(2*x)。abs / sqrt 由 toMathNotation 显示为 |…| / √(…)。
            const argStrs = argsPoly.map((p) => formatPoly(p, piAsSymbol));
            return polyVar(name + '(' + argStrs.join(',') + ')');
          }
          throw new Error('not a polynomial: function of variable');   // 默认模式：非整式，抛错
        }
        // 「多个 π 原样保留」模式：π / pi 当作符号变量 π（而非数值常量），
        // 让 π+π、π/6+π/3 这类算式化简成 2*π、1/2*π 的符号结果，而不是小数。
        if (piAsSymbol && (name === 'π' || name === 'pi')) return polyVar('π');
        if (Object.prototype.hasOwnProperty.call(CONSTANTS, name)) return polyFromNum(CONSTANTS[name]);
        if (ctx && ctx.unknowns && Object.prototype.hasOwnProperty.call(ctx.unknowns, name)) {
          return polyFromNum(Number(ctx.unknowns[name]));
        }
        return polyVar(name);   // 未赋值标识符 → 符号变量
      }
      if (tk.t === 'num') { next(); return polyFromNum(tk.v); }
      throw new Error('unexpected token: ' + tk.t);
    }

    if (tokens.length === 0) throw new Error('empty expression');
    return parseExpr();
  }

  /**
   * 把多项式格式化为「降序排列」的计算器记法字符串，如 3*x^2 + 3*x。
   * piRational=true 时，对只含 π 的项把系数有理化，输出 π/2、13π/6、5π 等紧凑记法
   * （用于「多个 π 原样保留」，避免出现 0.5*π、2.166666666667*π 这类浮点系数）。
   */
  function formatPoly(p, piRational) {
    let terms = polyCombine(p.terms);
    if (terms.length === 0) return '0';
    // 排序：总次数降序；同次数按变量键降序（字典序反向），保证输出确定性。
    terms.sort((a, b) => {
      const da = polyDegree(a.v), db = polyDegree(b.v);
      if (da !== db) return db - da;
      const ka = polyKey(a.v), kb = polyKey(b.v);
      return ka < kb ? 1 : (ka > kb ? -1 : 0);
    });
    const parts = [];
    terms.forEach((term, idx) => {
      const neg = term.c < 0;
      const ac = Math.abs(term.c);
      const vk = Object.keys(term.v).sort();
      let body;
      // 只含 π 的项 + piRational：把系数有理化成 π/2、13π/6、5π 等紧凑记法。
      if (piRational && vk.length === 1 && vk[0] === 'π' && term.v['π'] === 1) {
        body = formatPiCoeff(ac);
      } else if (vk.length === 0) {
        body = formatCoeff(ac);
      } else {
        const varPart = vk.map((k) => k + (term.v[k] === 1 ? '' : '^' + term.v[k])).join('*');
        body = (ac === 1) ? varPart : (formatCoeff(ac) + '*' + varPart);
      }
      const prefix = (idx === 0) ? (neg ? '-' : '') : (neg ? ' - ' : ' + ');
      parts.push(prefix + body);
    });
    return parts.join('');
  }

  /** 系数格式化：收敛浮点误差后输出，整数不加小数点。 */
  function formatCoeff(x) {
    if (!Number.isFinite(x)) return String(x);
    return String(clean(x));
  }

  /** π 项系数（正值）→ 紧凑 π 记法：1→π、0.5→π/2、13/6→13π/6、5→5π；符号由调用方前缀处理。 */
  function formatPiCoeff(ac) {
    if (!Number.isFinite(ac)) return formatCoeff(ac) + '*π';
    if (ac < 1e-12) return '0';
    const frac = approxRational(ac, 1e-8) || { p: Math.round(ac * 1e12) / 1e12, q: 1 };
    const { p, q } = frac;
    if (q === 1) return (p === 1) ? 'π' : (formatCoeff(p) + 'π');
    if (p === 1) return 'π/' + q;
    return p + 'π/' + q;
  }

  /**
   * 把 ? 占位符替换成给定数值 t 后求值（用于数值解方程）。
   * ? 在解析器里本不被当作数字处理，这里临时换成 num token 再 parse。
   * solveVar 为 '?' 时替换 ?；为变量名时替换该标识符（用于未赋值未知数的方程求解）。
   */
  function evalWithSub(tokens, t, ctx, solveVar) {
    const sub = tokens.map((tk) => {
      if (solveVar === '?') return tk.t === '?' ? { t: 'num', v: t } : tk;
      if (tk.t === 'id' && tk.v === solveVar) return { t: 'num', v: t };
      return tk;
    });
    return parse(sub, ctx);
  }

  /** 牛顿法求 f 的根（高精度收敛，残差 < 1e-13）；收敛则返回解，否则返回 null。 */
  function newton(f, x0) {
    let x = x0;
    for (let i = 0; i < 300; i++) {
      const fx = f(x);
      if (!Number.isFinite(fx)) return null;
      if (Math.abs(fx) < 1e-13) return x;
      const h = 1e-7;
      const df = (f(x + h) - f(x - h)) / (2 * h);
      if (!Number.isFinite(df) || df === 0) return null;
      x = x - fx / df;
      if (!Number.isFinite(x)) return null;
    }
    const fx = f(x);
    return (fx != null && Math.abs(fx) < 1e-10) ? x : null;
  }

  /** 在区间 [-1e6, 1e6] 扫描符号变化并二分求根（高精度）；找不到返回 null。 */
  function bisectSearch(f) {
    const lo = -1e6, hi = 1e6, N = 40000;
    let prevX = lo, prevF = f(lo);
    for (let i = 1; i <= N; i++) {
      const x = lo + ((hi - lo) * i) / N;
      const fx = f(x);
      if (!Number.isFinite(fx)) { prevX = x; prevF = fx; continue; }
      if (Math.abs(fx) < 1e-12) return x;
      if (Number.isFinite(prevF) && prevF * fx < 0) {
        let a = prevX, b = x, fa = prevF, fb = fx;
        for (let k = 0; k < 120; k++) {
          const m = (a + b) / 2, fm = f(m);
          if (!Number.isFinite(fm)) break;
          if (Math.abs(fm) < 1e-12) return m;
          if (fa * fm < 0) { b = m; fb = fm; } else { a = m; fa = fm; }
        }
        return (a + b) / 2;
      }
      prevX = x; prevF = fx;
    }
    return null;
  }

  /**
   * 把收敛到极近 0 或极近某整数（重根、数值误差）的根吸附到精确值，
   * 避免出现 x=-2.9e-7、x=2.000000016 这类噪声结果。
   */
  function snapRoot(r) {
    if (!Number.isFinite(r)) return r;
    if (Math.abs(r) < 1e-6) return 0;            // 重根/数值误差导致的近零噪声
    const ri = Math.round(r);
    if (Math.abs(r - ri) < 1e-6) return ri;      // 接近整数（如 2.0000003）吸附到整数
    return r;
  }

  /**
   * 单变量方程求 ALL 实根，返回「变量=值」字符串数组（如 ['x=2','x=-2']），无解返回 null。
   * 牛顿法从多个初值 + 扫描二分收集所有实根，去重后全部列出（满足「写出所有的解」）。
   */
  function solveEquationAll(L, R, ctx, varName) {
    const f = (t) => {
      try {
        const lv = evalWithSub(L, t, ctx, varName);
        const rv = evalWithSub(R, t, ctx, varName);
        if (!Number.isFinite(lv) || !Number.isFinite(rv)) return NaN;
        return lv - rv;
      } catch (e) {
        return NaN;
      }
    };
    const candidates = [];
    const starts = [-1e4, -1e2, -10, -1, -0.5, -0.1, 0.1, 0.5, 1,
                    1.2, 1.5, 2, 3, 5, 8, 10, 1e2, 1e4];
    for (const s of starts) {
      const r = newton(f, s);
      if (r != null) candidates.push(r);
    }
    const b = bisectSearch(f);
    if (b != null) candidates.push(b);

    const good = candidates.filter((r) => Number.isFinite(r) && Math.abs(f(r)) < 1e-6);
    if (good.length === 0) return null;
    const uniq = [];
    for (const r of good) {
      if (!uniq.some((u) => Math.abs(u - r) < 1e-6)) uniq.push(r);
    }
    uniq.sort((a, b) => a - b);
    // 多个解时用下标区分同一个未知数的各个解：x₁=-2, x₂=2；单个解不加下标（x=5）。
    return uniq.map((v, i) =>
      (uniq.length > 1 ? varName + toSubscript(i + 1) : varName) + '=' + clean(snapRoot(v)));
  }

  /** 把多个未知数一次性替换为给定数值后再求值（用于方程组求解）。 */
  function evalWithMap(tokens, map, ctx) {
    const sub = tokens.map((tk) => {
      if (tk.t === '?') return Object.prototype.hasOwnProperty.call(map, '?') ? { t: 'num', v: map['?'] } : tk;
      if (tk.t === 'id' && Object.prototype.hasOwnProperty.call(map, tk.v)) return { t: 'num', v: map[tk.v] };
      return tk;
    });
    return parse(sub, ctx);
  }

  /** 给定未知数向量 v，求出每个方程的残差（左 - 右）数组；任一不收敛返回 null。 */
  function sysResidual(eqs, names, v, ctx) {
    const map = {};
    for (let i = 0; i < names.length; i++) map[names[i]] = v[i];
    const out = [];
    for (const eq of eqs) {
      try {
        const lv = evalWithMap(eq.left, map, ctx);
        const rv = evalWithMap(eq.right, map, ctx);
        if (!Number.isFinite(lv) || !Number.isFinite(rv)) return null;
        out.push(lv - rv);
      } catch (e) {
        return null;
      }
    }
    return out;
  }

  /** 解线性方程组 A x = b（高斯消元 + 部分主元）。奇异或维数不符返回 null。 */
  function solveLinear(A, b) {
    const n = b.length;
    const M = A.map((row, i) => row.slice().concat(b[i]));
    for (let col = 0; col < n; col++) {
      let piv = -1;
      for (let r = col; r < n; r++) if (Math.abs(M[r][col]) > 1e-12) { piv = r; break; }
      if (piv < 0) return null;
      const tmp = M[col]; M[col] = M[piv]; M[piv] = tmp;
      const d = M[col][col];
      for (let j = col; j <= n; j++) M[col][j] /= d;
      for (let r = 0; r < n; r++) {
        if (r === col) continue;
        const f = M[r][col];
        if (f === 0) continue;
        for (let j = col; j <= n; j++) M[r][j] -= f * M[col][j];
      }
    }
    return M.map((row) => row[n]);
  }

  /** 多元牛顿法：从初值 v0 迭代，收敛返回解向量，否则 null。带步长衰减以稳定收敛。 */
  function newtonSys(eqs, names, ctx, v0) {
    let v = v0.slice();
    const U = names.length;
    const h = 1e-6;
    for (let iter = 0; iter < 300; iter++) {
      const r = sysResidual(eqs, names, v, ctx);
      if (r == null) return null;
      let curNorm = Math.sqrt(r.reduce((s, x) => s + x * x, 0));
      if (curNorm < 1e-13) return v;
      // 雅可比矩阵（有限差分）
      const J = [];
      for (let i = 0; i < r.length; i++) {
        const row = [];
        for (let j = 0; j < U; j++) {
          const vp = v.slice(); vp[j] += h;
          const vm = v.slice(); vm[j] -= h;
          const rp = sysResidual(eqs, names, vp, ctx);
          const rm = sysResidual(eqs, names, vm, ctx);
          if (rp == null || rm == null) return null;
          row.push((rp[i] - rm[i]) / (2 * h));
        }
        J.push(row);
      }
      const delta = solveLinear(J, r.map((x) => -x));
      if (delta == null) return null;
      // 步长衰减：若新残差反而变大则减半，避免发散
      let step = 1;
      let guard = 0;
      let nv = v.map((x, i) => x + step * delta[i]);
      let nRes = sysResidual(eqs, names, nv, ctx);
      while (nRes != null && Math.sqrt(nRes.reduce((s, x) => s + x * x, 0)) > curNorm && guard < 25) {
        step *= 0.5;
        nv = v.map((x, i) => x + step * delta[i]);
        nRes = sysResidual(eqs, names, nv, ctx);
        guard++;
      }
      if (nRes == null || !nv.every(Number.isFinite)) return null;
      v = nv;
    }
    const r = sysResidual(eqs, names, v, ctx);
    return (r != null && Math.sqrt(r.reduce((s, x) => s + x * x, 0)) < 1e-10) ? v : null;
  }

  /** 生成方程组求解的多组初值向量。 */
  function genStarts(U) {
    const base = [-10, -1, -0.5, 0.5, 1, 10];
    if (U <= 3) {
      const out = [];
      const rec = (acc) => {
        if (acc.length === U) { out.push(acc.slice()); return; }
        for (const b of base) rec(acc.concat(b));
      };
      rec([]);
      return out;
    }
    const out = [];
    for (let k = 0; k < 200; k++) {
      const v = [];
      for (let j = 0; j < U; j++) v.push(base[Math.floor(Math.random() * base.length)]);
      out.push(v);
    }
    return out;
  }

  /**
   * 方程组求 ALL 解（方程数 = 未知数个数）。返回「变量=值,变量=值」字符串数组
   * （每个解一个串，多个解之间以 ; 区分），无解返回 null。
   * 牛顿法从多组初值出发，收集所有收敛到的不同解向量（满足「写出所有的解」）。
   */
  function solveSystemAll(eqs, names, ctx) {
    const starts = genStarts(names.length);
    const sols = [];
    for (const s of starts) {
      const sol = newtonSys(eqs, names, ctx, s);
      if (sol == null) continue;
      const r = sysResidual(eqs, names, sol, ctx);
      if (r == null || Math.sqrt(r.reduce((a, x) => a + x * x, 0)) >= 1e-6) continue;
      if (!sols.some((ex) => ex.every((v, i) => Math.abs(v - sol[i]) < 1e-6))) sols.push(sol);
    }
    if (sols.length === 0) return null;
    // 多组解时用组号下标区分同一个未知数的各个解：
    //   x₁=-1,y₁=-2 ; x₂=-1,y₂=2 ; ...；单组解不加下标（x=1,y=2）。
    return sols.map((v, gi) =>
      formatSolution(names, v.map(snapRoot), sols.length > 1 ? toSubscript(gi + 1) : ''));
  }

  /** 把未知数列表与解向量格式化为「变量=值」形式，多个未知数以逗号分割。
   *  sub 非空时给每个变量名加组号下标。 */
  function formatSolution(names, values, sub) {
    return names.map((n, i) => n + (sub || '') + '=' + clean(values[i])).join(',');
  }

  // ============ 不等式求解模块：识别单未知数单不等式，返回解集区间 ============

  /** 判断 token 序列里是否出现 sin/cos/tan 函数调用（因三角函数周期，其不等式有无限多个解区间，暂不支持）。 */
  function tokensContainTrig(tokens) {
    return tokens.some((tk) => tk.t === 'id' && (tk.v === 'sin' || tk.v === 'cos' || tk.v === 'tan'));
  }

  /**
   * 求 f(var) = 左 - 右 的全部实零点（数值法：牛顿 + 扫描二分 + 多初值），按升序去重返回数值数组。
   * 与 solveEquationAll 共享同样的求根逻辑，只是这里直接返回数值（供不等式划区间使用）。
   * 扫描范围 [-1e6, 1e6]；超出此范围的根无法枚举（已知限制）。
   */
  function findRealRoots(L, R, ctx, varName) {
    const f = (t) => {
      try {
        const lv = evalWithSub(L, t, ctx, varName);
        const rv = evalWithSub(R, t, ctx, varName);
        if (!Number.isFinite(lv) || !Number.isFinite(rv)) return NaN;
        return lv - rv;
      } catch (e) { return NaN; }
    };
    const candidates = [];
    const starts = [-1e4, -1e2, -10, -1, -0.5, -0.1, 0.1, 0.5, 1,
                    1.2, 1.5, 2, 3, 5, 8, 10, 1e2, 1e4];
    for (const s of starts) {
      const r = newton(f, s);
      if (r != null) candidates.push(r);
    }
    const b = bisectSearch(f);
    if (b != null) candidates.push(b);
    const good = candidates.filter((r) => Number.isFinite(r) && Math.abs(f(r)) < 1e-6);
    if (good.length === 0) return [];
    const uniq = [];
    for (const r of good) {
      if (!uniq.some((u) => Math.abs(u - r) < 1e-6)) uniq.push(r);
    }
    uniq.sort((a, b) => a - b);
    return uniq;
  }

  /**
   * 采样扫描补充两类临界点（用「密集采样 + 二分细化」，结果由 snapRoot 吸附）：
   *   ① 定义域边界：h 从 NaN ↔ 有定义 的跳变点。典型如 √(?) ≤ 3 的 0 —— 缺了它，
   *      (-∞, 9] 会被误判成整体满足（正确解集 0 ≤ ? ≤ 9）。
   *   ② 变号零点：牛顿法在 sqrt 这类分段定义的函数上容易漏根（如 √(4-?²) ≤ 1 的 ±√3），
   *      故逐区间检测 h 的符号翻转并二分求根，作为 findRealRoots 的补充。
   * 只把 NaN 视为无定义；±∞ 不产生伪边界，且变号检测要求两端均为有限数。
   * 网格 = [-1e4,1e4] 粗网(步长 20) + [-10,10] 细网(步长 0.02)。
   */
  function scanCriticalPoints(hFuncs) {
    const pts = [];
    for (let i = -500; i <= 500; i++) pts.push(i * 20);
    for (let i = -500; i <= 500; i++) pts.push(i * 0.02);
    pts.sort((a, b) => a - b);
    const raw = (k, t) => hFuncs[k](t);
    const isUndef = (v) => Number.isNaN(v);
    const defined = (t) => {
      for (let k = 0; k < hFuncs.length; k++) if (isUndef(raw(k, t))) return false;
      return true;
    };
    const out = [];
    const add = (v) => { if (!out.some((u) => Math.abs(u - v) < 1e-6)) out.push(v); };

    // ① 定义域边界
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      if (b - a <= 0) continue;
      const da = defined(a), db = defined(b);
      if (da === db) continue;
      let lo = a, hi = b;
      for (let k = 0; k < 80; k++) {
        const m = (lo + hi) / 2;
        if (defined(m) === da) lo = m; else hi = m;
        if (hi - lo < 1e-12) break;
      }
      add((lo + hi) / 2);
    }

    // ② 变号零点（按每个不等式分别扫描）
    for (let k = 0; k < hFuncs.length; k++) {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        if (b - a <= 0) continue;
        const va = raw(k, a), vb = raw(k, b);
        if (isUndef(va) || isUndef(vb)) continue;
        if (!Number.isFinite(va) || !Number.isFinite(vb)) continue;
        if (!((va < 0 && vb > 0) || (va > 0 && vb < 0))) continue;
        let lo = a, hi = b;
        const negAtA = va < 0;
        for (let it = 0; it < 80; it++) {
          const m = (lo + hi) / 2;
          const vm = raw(k, m);
          if (isUndef(vm) || !Number.isFinite(vm)) { hi = m; continue; }
          if ((vm < 0) === negAtA) lo = m; else hi = m;
          if (hi - lo < 1e-12) break;
        }
        add((lo + hi) / 2);
      }
    }
    return out;
  }

  /**
   * 是否需要「定义域 / 变号」扫描：只有含 sqrt（负数无定义）、abs（折点）、tan（极点）
   * 或除法（0/0）时才有必要。纯多项式不等式靠 findRealRoots 已足够，跳过扫描避免无谓开销。
   */
  function needsDomainScan(eqs) {
    for (const eq of eqs) {
      for (const tk of eq.left.concat(eq.right)) {
        if (tk.t === 'id' && (tk.v === 'sqrt' || tk.v === 'abs' || tk.v === 'tan')) return true;
        if (tk.t === '/') return true;
      }
    }
    return false;
  }

  /** 端点数值格式化（收敛浮点误差并吸附到整数/零，与方程结果风格一致）。 */
  function fmtNum(x) {
    return String(clean(snapRoot(x)));
  }

  /**
   * 把单个解集区间格式化为人读字符串：
   *   · 两端无限            → 『? ∈ ℝ』
   *   · 单端无限（右有界） → 『? < 1』 / 『? ≤ 1』
   *   · 单端无限（左有界） → 『? > 1』 / 『? ≥ 1』
   *   · 有界区间            → 『-1 < ? < 1』、『-1 ≤ ? ≤ 1』等
   * aIncl / bIncl 表示端点（若有限且为根）是否因 ≥/≤ 而闭合（退化成单点时由调用方改用 『? = 0』）。
   */
  function fmtInterval(a, b, aIncl, bIncl, varName) {
    if (a === -Infinity && b === Infinity) return varName + SYM_ALL;
    // 只有上界：? < b / ? ≤ b（b 闭合用 ≤）
    if (a === -Infinity) return varName + ' ' + (bIncl ? '≤' : '<') + ' ' + fmtNum(b);
    // 只有下界：? > a / ? ≥ a（a 闭合用 ≥）
    if (b === Infinity) return varName + ' ' + (aIncl ? '≥' : '>') + ' ' + fmtNum(a);
    // 有界：a < ? < b、a ≤ ? ≤ b 等（左侧 a 与 ? 比用 </≤，右侧 ? 与 b 比用 </≤）
    const leftSym = aIncl ? '≤' : '<';
    const rightSym = bIncl ? '≤' : '<';
    return fmtNum(a) + ' ' + leftSym + ' ' + varName + ' ' + rightSym + ' ' + fmtNum(b);
  }

  /**
   * 判定 h = 左 - 右 是否满足关系符 op。容差 ZERO 用于吸收「零点」处的浮点残差：
   * 临界点上 h ≈ 0，此时 >=/<=/= 成立、>/</!= 不成立，与数学语义一致。
   * NaN 与所有比较均为 false；Infinity 依原生比较正常处理。
   */
  function ineqSatisfied(op, h) {
    const ZERO = 1e-5;
    switch (op) {
      case '>':  return h > ZERO;
      case '<':  return h < -ZERO;
      case '>=': return h > -ZERO;
      case '<=': return h < ZERO;
      case '!=': return Math.abs(h) > ZERO;
      case '=':  return Math.abs(h) < ZERO;
      default:   return false;
    }
  }

  /**
   * 单未知数不等式（组）求解：把每个不等式移项成 h_i(var) = 左 - 右，
   * 收集所有 h_i 的实零点作为临界点，将实数轴切分为「开区间 + 临界点」，逐段测试「是否同时满足全部不等式」，
   * 再把连续满足的开区间合并为解集区间并格式化。
   *
   *   · 单个不等式：? > 1 → ? > 1；?^2 ≤ 4 → -2 ≤ ? ≤ 2；?^2 > 4 → ? < -2 或 ? > 2
   *   · 不等式组（逗号分隔，求交集）：? > 0, ? < 5 → 0 < ? < 5
   *   · 连不等式：1 < ? < 5 → 0 等价于上面（由 splitEquations 拆成两项）
   *   · 恒真 / 恒假：? ∈ ℝ / ∅
   *   · 退化单点（解集只是一个点，如 ?^2 ≤ 0 或 0 ≤ ? ≤ 0）：直接写 『? = 0』，而不是 『0 ≤ ? ≤ 0』
   *
 * 临界点 = 各 h_i 的零点 + 定义域边界 + 扫描补到的变号零点。含 sqrt 时负数域 h 为 NaN，
 * 该区间自动判为不满足，故 √(?) ≤ 3 得 0 ≤ ? ≤ 9 而非 ? ≤ 9。
 * 含三角函数则解集是无限多个周期区间，无法有限枚举 → 返回 null（调用方退回 NaN）。
 * 多未知数的不等式组描述的是二维区域，不在本求解器范围（由调用方直接返回 NaN）。
 */
  function solveInequalities(eqs, ctx, varName) {
    // 三角不等式暂不支持
    for (const eq of eqs) {
      if (tokensContainTrig(eq.left) || tokensContainTrig(eq.right)) return null;
    }
    // 每个不等式对应的 h_i(x)
    const hFuncs = eqs.map((eq) => (t) => {
      try {
        const lv = evalWithSub(eq.left, t, ctx, varName);
        const rv = evalWithSub(eq.right, t, ctx, varName);
        if (Number.isNaN(lv) || Number.isNaN(rv)) return NaN;
        return lv - rv;
      } catch (e) { return NaN; }
    });
    const allSatisfied = (t) => {
      for (let k = 0; k < eqs.length; k++) {
        if (!ineqSatisfied(eqs[k].op, hFuncs[k](t))) return false;
      }
      return true;
    };

    // 收集所有临界点：牛顿/二分求得的零点 + 扫描得到的「定义域边界」与「变号零点」，
    // 再吸附到整数/零后升序去重。无定义区间的 h 为 NaN → 自动判为不满足。
    let crit = [];
    for (const eq of eqs) crit = crit.concat(findRealRoots(eq.left, eq.right, ctx, varName));
    if (needsDomainScan(eqs)) crit = crit.concat(scanCriticalPoints(hFuncs));
    crit.sort((a, b) => a - b);
    const uniqCrit = [];
    for (const r of crit) {
      const s = snapRoot(r);
      if (!uniqCrit.some((u) => Math.abs(u - s) < 1e-6)) uniqCrit.push(s);
    }
    crit = uniqCrit;

    const bounds = [-Infinity].concat(crit).concat([Infinity]);
    const M = crit.length + 1;                    // 开区间个数

    // 开区间 (bounds[i], bounds[i+1]) 是否满足全部不等式
    const openSat = [];
    for (let i = 0; i < M; i++) {
      const a = bounds[i], b = bounds[i + 1];
      let mid;
      if (a === -Infinity && b === Infinity) mid = 0;
      else if (a === -Infinity) mid = b - 1;
      else if (b === Infinity) mid = a + 1;
      else mid = (a + b) / 2;
      openSat.push(allSatisfied(mid));
    }
    // 临界点 bounds[j]（1..crit.length）是否满足全部不等式（决定是否闭合端点 / 孤立点）
    const nodeSat = new Array(bounds.length).fill(false);
    for (let j = 1; j <= crit.length; j++) nodeSat[j] = allSatisfied(crit[j - 1]);

    // 合并连续满足的开区间（仅当中间临界点也满足时才可跨过），端点按临界点满足与否决定闭合
    const segs = [];
    let i = 0;
    while (i < M) {
      if (!openSat[i]) { i++; continue; }
      let j = i;
      while (j + 1 < M && openSat[j + 1] && nodeSat[j + 1]) j++;
      const a = bounds[i], b = bounds[j + 1];
      const aIncl = (i > 0) && nodeSat[i];
      const bIncl = (j + 1 <= crit.length) && nodeSat[j + 1];
      segs.push({ a, b, aIncl, bIncl });
      i = j + 1;
    }
    // 孤立满足点：两侧开区间都不满足、但该临界点满足 → 解集退化为单点
    const points = [];
    for (let j = 1; j <= crit.length; j++) {
      if (nodeSat[j] && !openSat[j - 1] && !openSat[j]) points.push(crit[j - 1]);
    }

    const items = [];
    for (const s of segs) items.push({ pos: s.a, str: fmtInterval(s.a, s.b, s.aIncl, s.bIncl, varName) });
    for (const r of points) items.push({ pos: r, str: varName + ' = ' + fmtNum(r) });
    items.sort((p, q) => (p.pos < q.pos ? -1 : (p.pos > q.pos ? 1 : 0)));
    if (items.length === 0) return SYM_EMPTY;
    return items.map((it) => it.str).join(SYM_OR);
  }

  // ============ 多元不等式组：逐变量范围（受限符号消元 + 数值自检）============
  //
  // 目标：把含多个未知数的不等式（组）表示成「外层变量的常数范围 + 内层变量依赖外层变量的
  // 边界」，例如 x^2+y^2 ≤ 1, x ≥ 0, y ≥ 0 → 『0 ≤ x ≤ 1 ∧ 0 ≤ y ≤ √(1 - x^2)』（模块内部用 sqrt(，由 compute 统一转成 √）。
  // 思路：按变量顺序，先依次「消去」其后的变量（把含该变量的约束投影成不含它的必要条件），
  // 得到只含前 i 个变量的约束集，再从中解出第 i 个变量的上下界表达式（可含更早的变量）。
  //
  // 限制（任何一条不满足即退回 NaN，由调用方返回 NaN，绝不编造结果）：
  //   · 每个约束移项后关于被处理变量至多二次；二次时不得含一次项、且二次项系数须为正常数；
  //     一次项系数也须为常数（保证能判断不等号方向）。
  //   · 变量数 2..4；多元组不支持 !=。
  //   · 含 |变量| 时先用约束里的符号信息化简（见 simplifyAbsBySign）；无法推断符号则退回 NaN。
  //   · 投影是「存在量词消去」的保守近似，故最后必须过数值自检：
  //     推导出的范围与原不等式组在大量采样点上判定完全一致才输出。

  function polyScale(p, s) {
    return { terms: polyCombine(p.terms.map((t) => ({ c: t.c * s, v: t.v }))) };
  }
  /** 用 env（变量名→数值）求多项式值；表达式里不该出现的变量缺失即返回 NaN。 */
  function polyEvaluate(p, env) {
    let sum = 0;
    for (const t of p.terms) {
      let m = t.c;
      for (const k in t.v) {
        const x = env[k];
        if (!Number.isFinite(x)) return NaN;
        m *= Math.pow(x, t.v[k]);
      }
      sum += m;
    }
    return sum;
  }
  /** 边界表达式：{ k:'poly'|'sqrt'|'negsqrt', p: 多项式, strict }。√ 内为负则无定义（返回 NaN）。 */
  function exprValue(e, env) {
    const v = polyEvaluate(e.p, env);
    if (!Number.isFinite(v)) return NaN;
    if (e.k === 'poly') return v;
    if (v < 0) return NaN;
    const s = Math.sqrt(v);
    return e.k === 'sqrt' ? s : -s;
  }
  function exprPoly(e) { return e.k === 'poly' ? e.p : null; }

  /** 约束统一为 { P, strict }，表示 P < 0 / P ≤ 0（P = 左 - 右 移项后的多项式）。 */
  function toConstraints(eqs, ctx) {
    const out = [];
    for (const eq of eqs) {
      let L, R;
      try { L = parsePoly(eq.left, ctx); R = parsePoly(eq.right, ctx); }
      catch (e) { return null; }
      const d = polySub(L, R);
      switch (eq.op) {
        case '<=': out.push({ P: d, strict: false }); break;
        case '>=': out.push({ P: polyNeg(d), strict: false }); break;
        case '<':  out.push({ P: d, strict: true }); break;
        case '>':  out.push({ P: polyNeg(d), strict: true }); break;
        case '=':  out.push({ P: d, strict: false }, { P: polyNeg(d), strict: false }); break;
        default:   return null;   // != 在多元组暂不支持
      }
    }
    return out;
  }

  /** 把 P 按变量 v 拆成 a·v² + b·v + C；返回 { deg, a, C } 或 null（不支持的形式）。 */
  function splitByVar(P, v) {
    const c0 = [], c1 = [], c2 = [];
    for (const t of P.terms) {
      const e = t.v[v] || 0;
      const rest = {};
      for (const k in t.v) if (k !== v) rest[k] = t.v[k];
      const nt = { c: t.c, v: rest };
      if (e === 0) c0.push(nt);
      else if (e === 1) c1.push(nt);
      else if (e === 2) c2.push(nt);
      else return null;
    }
    const C = { terms: polyCombine(c0) };
    if (c2.length) {
      if (c1.length) return null;                 // 一般二次（含一次项）不支持
      const A = { terms: polyCombine(c2) };
      if (!polyIsConst(A)) return null;           // 二次项系数须为常数
      const a = polyValue(A);
      if (!(a > 0)) return null;                  // a<0 是「v² ≥ W」两段解，不支持
      return { deg: 2, a, C };
    }
    if (c1.length) {
      const A = { terms: polyCombine(c1) };
      if (!polyIsConst(A)) return null;           // 一次项系数须为常数
      const a = polyValue(A);
      if (a === 0) return { deg: 0, a: 0, C };
      return { deg: 1, a, C };
    }
    return { deg: 0, a: 0, C };
  }

  /** 由「关于 v 的约束」解出 v 的下界 / 上界表达式（可含其它变量）。 */
  function boundsFrom(constraints, v) {
    const lo = [], hi = [];
    for (const c of constraints) {
      const s = splitByVar(c.P, v);
      if (!s || s.deg === 0) { if (!s) return null; else continue; }
      const strict = c.strict;
      if (s.deg === 1) {
        // a·v + C ≤ 0  →  v ≤ -C/a (a>0) / v ≥ -C/a (a<0)
        const b = { k: 'poly', p: polyScale(s.C, -1 / s.a), strict };
        if (s.a > 0) hi.push(b); else lo.push(b);
      } else {
        // a·v² + C ≤ 0 (a>0) → v² ≤ -C/a = W → -√W ≤ v ≤ √W
        const W = polyScale(s.C, -1 / s.a);
        hi.push({ k: 'sqrt', p: W, strict });
        lo.push({ k: 'negsqrt', p: W, strict });
      }
    }
    return { lo, hi };
  }

  /**
   * 消去变量 v：把含 v 的约束投影为「存在 v 满足」的必要条件（不含 v），
   * 不含 v 的约束原样保留。返回新约束集或 null（不支持）。
   */
  function projectOut(constraints, v) {
    const kept = [], lo = [], hi = [], Ws = [];
    for (const c of constraints) {
      const s = splitByVar(c.P, v);
      if (!s) return null;
      if (s.deg === 0) { kept.push(c); continue; }
      if (s.deg === 1) {
        const b = { k: 'poly', p: polyScale(s.C, -1 / s.a), strict: c.strict };
        if (s.a > 0) hi.push(b); else lo.push(b);
      } else {
        Ws.push({ p: polyScale(s.C, -1 / s.a), strict: c.strict });   // W：v² ≤ W
      }
    }
    const made = [];
    const le = (P, strict) => made.push({ P, strict: !!strict });
    // ① 二次型定义域：W ≥ 0 即 -W ≤ 0（严格性沿用原约束）
    for (const W of Ws) le(polyNeg(W.p), W.strict);
    // ② 线性下界 l 与线性上界 u：须 l ≤ u，即 l - u ≤ 0
    for (const l of lo) for (const u of hi) {
      const lp = exprPoly(l), up = exprPoly(u);
      if (lp && up) le(polySub(lp, up), l.strict || u.strict);
    }
    // ③ 二次型 W 与非负常数线性下界 l：须 l² ≤ W，即 l² - W ≤ 0
    for (const l of lo) {
      const lp = exprPoly(l);
      if (!lp || !polyIsConst(lp)) continue;
      const lv = polyValue(lp);
      if (lv < 0) continue;
      for (const W of Ws) le(polySub(polyFromNum(lv * lv), W.p), l.strict || W.strict);
    }
    return kept.concat(made);
  }

  function eliminateVars(constraints, vars) {
    let cur = constraints;
    for (const v of vars) {
      const nxt = projectOut(cur, v);
      if (!nxt) return null;
      cur = nxt;
    }
    return cur;
  }

  /** 表达式里出现的变量名必须都落在 allowed（更早的变量）中，否则无法写成逐变量范围。 */
  function exprsOnlyVars(exprs, allowed) {
    for (const e of exprs) {
      for (const t of e.p.terms) for (const k in t.v) {
        if (!allowed.has(k)) return false;
      }
    }
    return true;
  }

  /** 求某个变量在给定 env（前序变量取值）下的数值边界；任一候选无定义则返回 null。 */
  function rangeBoundsAt(r, env) {
    let lo = -Infinity, hi = Infinity, loS = false, hiS = false;
    for (const e of r.allLo) {
      const v = exprValue(e, env);
      if (!Number.isFinite(v)) return null;
      if (v > lo) { lo = v; loS = !!e.strict; }
    }
    for (const e of r.allHi) {
      const v = exprValue(e, env);
      if (!Number.isFinite(v)) return null;
      if (v < hi) { hi = v; hiS = !!e.strict; }
    }
    return { lo, hi, loS, hiS };
  }

  /**
   * 在多个候选中挑「支配者」（恒最大下界 / 恒最小上界）；无法确定则返回失败。
   * 采样时前序变量只取「已推导出的范围内」的值——逐变量范围本就是在这个前提下成立的，
   * 否则像 0 与 -x 两个下界（已知 x ∈ [0,1]）会被误判成谁也不支配。
   */
  function pickDominant(cands, isLo, prevRanges) {
    // 投影常产生重复约束（如 x²-1≤0 出现两次），先按「表达式 + 严格性」去重，
    // 否则并列候选会被误判为「无唯一支配者」。
    const seen = new Set(), uniq = [];
    for (const e of cands) {
      const key = exprToStr(e) + '|' + !!e.strict;
      if (!seen.has(key)) { seen.add(key); uniq.push(e); }
    }
    cands = uniq;
    if (cands.length === 0) return { ok: true, expr: null };   // 无界
    if (cands.length === 1) return { ok: true, expr: cands[0] };

    const fracs = [0, 0.25, 0.5, 0.75, 1];
    let envs = [{}];
    for (const pr of prevRanges) {
      const nxt = [];
      for (const e of envs) {
        const b = rangeBoundsAt(pr, e);
        if (!b) continue;
        let lo = Number.isFinite(b.lo) ? Math.max(b.lo, -6) : -6;
        let hi = Number.isFinite(b.hi) ? Math.min(b.hi, 6) : 6;
        if (lo > hi) continue;
        for (const f of fracs) {
          const c = Object.assign({}, e);
          c[pr.name] = lo + (hi - lo) * f;
          nxt.push(c);
        }
      }
      envs = nxt;
      if (envs.length > 2000) break;
    }
    if (envs.length === 0) envs = [{}];
    let best = null, wins = 0;
    for (const cand of cands) {
      let dominates = true, valid = 0;
      for (const env of envs) {
        const cv = exprValue(cand, env);
        if (!Number.isFinite(cv)) continue;
        valid++;
        for (const o of cands) {
          if (o === cand) continue;
          const ov = exprValue(o, env);
          if (!Number.isFinite(ov)) continue;
          if (isLo ? (cv < ov - 1e-9) : (cv > ov + 1e-9)) { dominates = false; break; }
        }
        if (!dominates) break;
      }
      if (dominates && valid > 0) { best = cand; wins++; }
    }
    if (wins !== 1 || !best) return { ok: false };
    return { ok: true, expr: best };
  }

  /** 边界表达式的友好显示：常数项前置（sqrt(1 - x^2) 而非 sqrt(-x^2 + 1)）。模块内仍用 sqrt() 记法，由 compute 统一显示为 √()，故输出仍可回代。 */
  function formatExprPoly(p) {
    const terms = polyCombine(p.terms);
    const rest = { terms: terms.filter((t) => Object.keys(t.v).length > 0) };
    const c = terms.filter((t) => Object.keys(t.v).length === 0).reduce((s, t) => s + t.c, 0);
    const rs = formatPoly(rest);
    if (rs === '0') return formatCoeff(c);
    if (c === 0) return rs;
    if (rs.charAt(0) === '-') return formatCoeff(c) + ' - ' + rs.slice(1).trim();
    return formatCoeff(c) + ' + ' + rs;
  }
  function exprToStr(e) {
    if (e.k === 'poly') return formatExprPoly(e.p);
    // 内部 sqrt() 记法：常数化简（sqrt(1) → 1，-sqrt(4) → -2），否则保留根式；显示时由 toMathNotation 转成 √()
    if (polyIsConst(e.p)) {
      const v = polyValue(e.p);
      if (v >= 0) {
        const r = Math.sqrt(v);
        const s = Number.isInteger(r) ? String(r) : String(clean(r));
        return (e.k === 'negsqrt' && r !== 0 ? '-' : '') + s;   // -sqrt(0) 不写成 -0
      }
    }
    return (e.k === 'negsqrt' ? '-' : '') + 'sqrt(' + formatExprPoly(e.p) + ')';
  }
  /** 表达式是否为数值常数；是则返回其值，否则 null（用于识别退化单点）。 */
  function exprNumericConst(e) {
    if (!polyIsConst(e.p)) return null;
    const v = polyValue(e.p);
    if (e.k === 'poly') return v;
    if (v < 0) return null;
    const r = Math.sqrt(v);
    return e.k === 'sqrt' ? r : -r;
  }
  /** 把多项式里的某个变量替换成常数（用于前序变量已确定为单点时的显示化简）。 */
  function polySubstConst(p, name, val) {
    const terms = [];
    for (const t of p.terms) {
      let c = t.c;
      const v = {};
      for (const k in t.v) {
        if (k === name) c *= Math.pow(val, t.v[k]);
        else v[k] = t.v[k];
      }
      terms.push({ c, v });
    }
    return { terms: polyCombine(terms) };
  }
  function substExpr(e, subst) {
    let p = e.p;
    for (const k in subst) p = polySubstConst(p, k, subst[k]);
    return { k: e.k, p, strict: e.strict };
  }

  /**
   * 数值自检：推导出的逐变量范围必须与原不等式组判定一致。
   * ① 全空间随机点：两者真假必须相同；② 在推导范围内取点：必须真的满足原不等式组
   * （防止投影漏掉约束导致范围偏大）。任一处不符即判定失败，调用方退回 NaN。
   */
  function rangesSelfCheck(eqs, names, ranges, ctx) {
    let seed = 20240607;
    const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    const EPS = 1e-9;
    // 精确关系判定（自检用多项式直接求值，无求根残差，故用极小容差），
    // 与下方 rangeTruth 的 EPS 保持一致，避免严格不等式在边界附近误判。
    const relCheck = (op, h) => {
      switch (op) {
        case '<=': return h <= EPS;
        case '>=': return h >= -EPS;
        case '<':  return h < -EPS;
        case '>':  return h > EPS;
        case '=':  return Math.abs(h) < EPS;
        case '!=': return Math.abs(h) > EPS;
        default:   return false;
      }
    };
    const origTruth = (env) => {
      for (const eq of eqs) {
        let lv, rv;
        try { lv = evalWithMap(eq.left, env, ctx); rv = evalWithMap(eq.right, env, ctx); }
        catch (e) { return false; }
        if (!relCheck(eq.op, lv - rv)) return false;
      }
      return true;
    };
    const rangeTruth = (env) => {
      for (const r of ranges) {
        const b = rangeBoundsAt(r, env);
        if (!b) return false;
        const x = env[r.name];
        if (b.loS ? !(x > b.lo + EPS) : !(x >= b.lo - EPS)) return false;
        if (b.hiS ? !(x < b.hi - EPS) : !(x <= b.hi + EPS)) return false;
      }
      return true;
    };
    // ① 全空间随机点
    for (let s = 0; s < 4000; s++) {
      const env = {};
      for (const v of names) env[v] = -6 + 12 * rnd();
      if (origTruth(env) !== rangeTruth(env)) return false;
    }
    // ② 推导范围内取点，必须满足原不等式组
    for (let s = 0; s < 1200; s++) {
      const env = {};
      for (const r of ranges) {
        const b = rangeBoundsAt(r, env);
        if (!b) return false;
        const lo = Math.max(b.lo, -6), hi = Math.min(b.hi, 6);
        if (lo > hi) return false;
        env[r.name] = lo + (hi - lo) * rnd();
      }
      if (!origTruth(env)) return false;
    }
    return true;
  }

  /** 多元不等式组主入口：返回逐变量范围字符串，或 null（不适用 / 自检失败）。 */
  /**
   * 多元不等式组的「绝对值化简」：若约束集明确限定某变量非负（x ≥ 0 / 0 ≤ x / x > 0 等），
   * 把其它约束里的 |x| 换成 x；限定非正则换成 -x。于是 |x|+|y| ≤ 1, x ≥ 0, y ≥ 0
   * 可转成普通多项式组交给符号消元。推导结果仍由 rangesSelfCheck 用「原始约束」验证，
   * 化简假设若不成立会被自检拦下（退回 NaN），绝不输出错误答案。
   * 无法推断符号的 |变量| 保持原样，toConstraints 会因此诚实退回 NaN。
   */
  function simplifyAbsBySign(eqs, names) {
    const sign = {};
    const side = (toks) => {
      if (!toks || toks.length !== 1) return null;
      const t = toks[0];
      if (t.t === 'id' && names.indexOf(t.v) >= 0) return { type: 'var', name: t.v };
      if (t.t === 'num' && t.v === 0) return { type: 'zero' };
      return null;
    };
    for (const eq of eqs) {
      const L = side(eq.left), R = side(eq.right);
      if (!L || !R) continue;
      let s = 0;
      if (L.type === 'var' && R.type === 'zero') {
        if (eq.op === '>=' || eq.op === '>') s = 1;
        else if (eq.op === '<=' || eq.op === '<') s = -1;
      } else if (L.type === 'zero' && R.type === 'var') {
        if (eq.op === '<=' || eq.op === '<') s = 1;
        else if (eq.op === '>=' || eq.op === '>') s = -1;
      }
      if (s !== 0) {
        const name = L.type === 'var' ? L.name : R.name;
        if (!Object.prototype.hasOwnProperty.call(sign, name)) sign[name] = s;
        else if (sign[name] !== s) sign[name] = 0;   // 约束冲突 → 不推断
      }
    }
    const replaceSide = (toks) => {
      const out = [];
      for (let i = 0; i < toks.length; i++) {
        if (toks[i].t === 'id' && toks[i].v === 'abs' &&
            toks[i + 1] && toks[i + 1].t === '(' &&
            toks[i + 2] && toks[i + 2].t === 'id' && sign[toks[i + 2].v] &&
            toks[i + 3] && toks[i + 3].t === ')') {
          const v = toks[i + 2].v;
          if (sign[v] === 1) out.push({ t: 'id', v: v });
          else out.push({ t: 'u-' }, { t: 'id', v: v });
          i += 3;
          continue;
        }
        out.push(toks[i]);
      }
      return out;
    };
    return eqs.map((eq) => ({ left: replaceSide(eq.left), right: replaceSide(eq.right), op: eq.op }));
  }

  function solveMultiVarRanges(eqs, names, ctx) {
    const n = names.length;
    if (n < 2 || n > 4) return null;
    const work = simplifyAbsBySign(eqs, names);   // 推导用化简后的系统
    const base = toConstraints(work, ctx);
    if (!base) return null;

    const ranges = [];
    for (let i = 0; i < n; i++) {
      const sys = eliminateVars(base, names.slice(i + 1));   // 消去其后的全部变量
      if (!sys) return null;
      const b = boundsFrom(sys, names[i]);
      if (!b) return null;
      const allowed = new Set(names.slice(0, i));
      if (!exprsOnlyVars(b.lo.concat(b.hi), allowed)) return null;
      const dLo = pickDominant(b.lo, true, ranges);
      const dHi = pickDominant(b.hi, false, ranges);
      if (!dLo.ok || !dHi.ok) return null;
      ranges.push({ name: names[i], lo: dLo.expr, hi: dHi.expr, allLo: b.lo, allHi: b.hi });
    }
    if (!rangesSelfCheck(eqs, names, ranges, ctx)) return null;
    return formatRanges(ranges);
  }

  /** 把逐变量范围格式化，多个变量用「∧」连接（单变量多区间用「∨」，二者语义不同）。 */
  function formatRanges(ranges) {
    const parts = [];
    const subst = {};   // 已确定为单点的前序变量 → 常数，用于化简后续变量的边界表达式
    for (const r of ranges) {
      const lo = r.lo ? substExpr(r.lo, subst) : null;
      const hi = r.hi ? substExpr(r.hi, subst) : null;
      if (!lo && !hi) { parts.push(r.name + SYM_ALL); continue; }
      const loS = lo ? exprToStr(lo) : null, hiS = hi ? exprToStr(hi) : null;
      // 退化单点（上下界相同且非严格）→ 用「变量 = 值」表示，与一元不等式规则一致
      if (lo && hi && loS === hiS && !lo.strict && !hi.strict) {
        parts.push(r.name + ' = ' + loS);
        const cv = exprNumericConst(lo);
        if (cv !== null) subst[r.name] = cv;
        continue;
      }
      if (lo && hi) parts.push(loS + (lo.strict ? ' < ' : ' ≤ ') + r.name + (hi.strict ? ' < ' : ' ≤ ') + hiS);
      else if (lo) parts.push(r.name + (lo.strict ? ' > ' : ' ≥ ') + loS);
      else parts.push(r.name + (hi.strict ? ' < ' : ' ≤ ') + hiS);
      // 若本变量虽写成区间但上下界数值相同，也登记为单点
      const lv = lo ? exprNumericConst(lo) : null, hv = hi ? exprNumericConst(hi) : null;
      if (lv !== null && hv !== null && Math.abs(lv - hv) < 1e-12) subst[r.name] = (lv + hv) / 2;
    }
    return parts.join(SYM_AND);
  }

  // ============ 三角方程「符号通解」模块：识别 func(线性) = 常数，返回带参数 k 的周期解 ============

  /** 判断 tokens 是否正好是一个三角函数调用 sin(...) / cos(...) / tan(...)，是则返回 {fn, inner}，否则 null。 */
  function parseTrigCall(tokens) {
    if (!tokens || tokens.length < 3) return null;
    if (tokens[0].t !== 'id') return null;
    const name = tokens[0].v;
    if (name !== 'sin' && name !== 'cos' && name !== 'tan') return null;
    if (tokens[1].t !== '(') return null;
    if (tokens[tokens.length - 1].t !== ')') return null;
    // 找到与 tokens[1] 匹配的右括号，且必须正好落在末尾（不能有调用之外的多余 token）
    let depth = 0, closeIdx = -1;
    for (let i = 1; i < tokens.length; i++) {
      if (tokens[i].t === '(') depth++;
      else if (tokens[i].t === ')') { depth--; if (depth === 0) { closeIdx = i; break; } }
    }
    if (closeIdx !== tokens.length - 1) return null;
    return { fn: name, inner: tokens.slice(2, closeIdx) };
  }

  /** 判断 tokens 是否为「常数表达式」：不含 ? 且不含未赋值未知数（可含数值、π/e/∞、常量函数）。 */
  function isConstantExpr(tokens, ctx) {
    for (const tk of tokens) {
      if (tk.t === '?') return false;
      if (tk.t === 'id' && isUnassignedName(tk.v, ctx)) return false;
    }
    return true;
  }

  /**
   * 提取表达式里某未知数的一次式系数：若 expr 形如 a*var + b（a、b 为数值常量，可含 π/e），
   * 返回 {a, b}；否则返回 null（非一次式 / 含其它未赋值变量 / 求值失败）。
   * 做法：分别代入 var=0/1/2 求值，用 0→b、1→a+b 推出 a，再用 2 验证确为线性。
   */
  function extractLinear(tokens, varName, ctx) {
    const evalAt = (t) => {
      try {
        const v = evalWithSub(tokens, t, ctx, varName);
        return Number.isFinite(v) ? v : null;
      } catch (e) { return null; }
    };
    const b = evalAt(0), v1 = evalAt(1), v2 = evalAt(2);
    if (b == null || v1 == null || v2 == null) return null;
    const a = v1 - b;
    if (Math.abs(a * 2 + b - v2) > 1e-6) return null;   // 第三点不满足线性 → 退化为 null
    return { a: a, b: b };
  }

  /** 把一个数近似为「小整数比」p/q（q≤16，误差 < tol），命中返回 {p, q}，否则 null。 */
  function approxRational(x, tol) {
    for (let q = 1; q <= 16; q++) {
      const p = Math.round(x * q);
      if (p === 0) { if (Math.abs(x) < tol) return { p: 0, q: 1 }; continue; }
      if (Math.abs(p / q - x) < tol) return { p: p, q: q };
    }
    return null;
  }

  /** 把数值格式化为「π 的有理数倍」记法：0.5236→π/6、2.618→5π/6、无法识别则退回十进制。 */
  function formatPiTerm(x) {
    if (!Number.isFinite(x)) return String(x);
    if (Math.abs(x) < 1e-12) return '0';
    const ratio = x / Math.PI;
    const ri = Math.round(ratio);
    if (Math.abs(ratio - ri) < 1e-9) {
      if (ri === 0) return '0';
      if (ri === 1) return 'π';
      if (ri === -1) return '-π';
      return ri + 'π';
    }
    const frac = approxRational(ratio, 1e-9);
    if (frac) {
      const { p, q } = frac;
      if (q === 1) {
        if (p === 1) return 'π';
        if (p === -1) return '-π';
        return p + 'π';
      }
      if (p === 1) return 'π/' + q;
      if (p === -1) return '-π/' + q;
      return p + 'π/' + q;
    }
    return String(clean(x));
  }

  /** 把周期幅度格式化为 k 项（不含符号）：幅度 = |m·π|，输出 2kπ / kπ / (2/3)kπ 等。 */
  function formatKTerm(periodMag) {
    const ratio = periodMag / Math.PI;   // = |2/a|（sin/cos）或 |1/a|（tan）
    const ri = Math.round(ratio);
    if (Math.abs(ratio - ri) < 1e-9) {
      if (ri === 0) return 'k';
      if (ri === 1) return 'kπ';
      return ri + 'kπ';
    }
    const frac = approxRational(ratio, 1e-9);
    if (frac) {
      const { p, q } = frac;
      if (q === 1) return (p === 1 ? 'kπ' : p + 'kπ');
      if (p === 1) return '(1/' + q + ')kπ';
      return '(' + p + '/' + q + ')kπ';
    }
    return clean(ratio) + 'kπ';
  }

  /**
   * 由「反三角主值 principal（即 u = a·var + b 的值）」构造单族通解的基值字符串：
   * 优先用更优雅的写法——当主值本身是好看的 π 分数、而平移量 b/a 为普通常量（非 π 倍数）时，
   * 写成「π/6 - 1」而非十进制 -0.476；其余情形（全 π 或全小数）直接格式化 (principal - b)/a。
   */
  function buildBaseStr(principal, a, b) {
    const pTerm = formatPiTerm(principal / a);
    const offset = b / a;
    if (pTerm.indexOf('π') >= 0 && Math.abs(offset) > 1e-12) {
      const offStr = formatPiTerm(offset);
      if (offStr.indexOf('π') < 0) {             // 主值=π分数、平移=普通常量 → 符号拆分
        if (offset > 0) return pTerm + ' - ' + clean(offset);
        return pTerm + ' + ' + clean(-offset);
      }
    }
    return formatPiTerm(principal / a - offset);  // 全 π 或全小数：直接格式化基值
  }

  /**
   * 三角方程符号通解：识别 func(线性(var)) = 常数 的形式，返回带整数参数 k 的全部周期解字符串，
   * 形如 '? = π/6 + 2kπ ; ? = 5π/6 + 2kπ'；不适用（非三角 / 非一次式 / |c|>1 无实根 / 多未知数）返回 null，
   * 交由调用方退回数值法或 NaN。c 可为数值或含 π/e/常量的常数表达式（如 sin(?)=sin(π/6) 也支持）。
   */
  function solveTrigEquation(L, R, ctx, varName) {
    // 确定哪一侧是三角函数调用、哪一侧是常数
    let fn = null, arg = null, cSide = null;
    const TL = parseTrigCall(L), CR = isConstantExpr(R, ctx);
    if (TL && CR) { fn = TL.fn; arg = TL.inner; cSide = R; }
    else {
      const TR = parseTrigCall(R), CL = isConstantExpr(L, ctx);
      if (TR && CL) { fn = TR.fn; arg = TR.inner; cSide = L; }
    }
    if (!fn) return null;

    // 右侧常数（c）必须为有限实数
    let c;
    try { c = parse(cSide, ctx); } catch (e) { return null; }
    if (!Number.isFinite(c)) return null;

    // 提取三角函数内部的「未知数一次式」a*var + b
    const lin = extractLinear(arg, varName, ctx);
    if (!lin || Math.abs(lin.a) < 1e-12) return null;   // a=0 说明未知数不在其中
    const a = lin.a, b = lin.b;

    // 由反三角函数给出每个分支的「主值」，再换算到 var 上：var = (raw - b) / a
    let rawBases = [];
    if (fn === 'sin') {
      if (c < -1 || c > 1) return null;          // 无实根
      const s = Math.asin(c);
      rawBases.push(s, Math.PI - s);
    } else if (fn === 'cos') {
      if (c < -1 || c > 1) return null;
      const s = Math.acos(c);
      rawBases.push(s, -s);
    } else { // tan
      rawBases.push(Math.atan(c));
    }
    const bases = rawBases.map((s) => (s - b) / a);

    // 周期幅度（取正）：sin/cos 为 2π/|a|（变量 x 的周期），tan 为 π/|a|
    const periodMag = (fn === 'tan') ? Math.abs(Math.PI / a) : Math.abs(2 * Math.PI / a);
    // 内部主值 u = a·x+b 的自然周期：sin/cos 为 2π，tan 为 π（用于把主值归约到最简代表元）
    const uPeriod = (fn === 'tan') ? Math.PI : 2 * Math.PI;

    // 把各基值规整到 [0, periodMag) 用于「同解族去重」（消除 sin=1 / cos=0 等重合分支，以及 π 与 -π 等价）；
    // 用 floor 取模（而非 round），确保代表元落在 [0, period) 内，得到标准正角形式（如 5π/6 而非 -7π/6）。
    const norm = [];
    for (let bb of bases) {
      const k = Math.floor(bb / periodMag);
      const nb = bb - k * periodMag;
      if (!norm.some((x) => Math.abs(x - nb) < 1e-9)) norm.push(nb);
    }
    if (norm.length === 0) return null;

    const kterm = formatKTerm(periodMag);
    const fams = norm.map((nb) => {
      // 由规整后的基值还原内部主值 u，再按 u 的自然周期归约到 (-uPeriod/2, uPeriod/2]，
      // 得到最简「主值代表元」，避免 13π/6 这类越界写法（13π/6 ≡ π/6）。
      let principal = a * nb + b;
      let guard = 0;
      while ((principal > uPeriod / 2 || principal <= -uPeriod / 2) && guard++ < 100) {
        if (principal > uPeriod / 2) principal -= uPeriod;
        else principal += uPeriod;
      }
      const bs = buildBaseStr(principal, a, b);
      return varName + ' = ' + (bs === '0' ? kterm : bs + ' + ' + kterm);
    });
    return fams.join(' ; ');
  }

  /**
   * 对外主入口：归一化 → 分词 → 一元标记 → 求值。
   * 任何解析错误都会向上抛，由 compute() / power() 捕获为 NaN 或 false。
   *
   * 算式 = ：
   *   - 含 ? 或未赋值命名未知数 → 当方程求解；列出所有解，结果以「变量=值」形式返回
   *     （如 2*?=10 → '?=5'，2*x=10 → 'x=5'，x^2=4 → 'x=2,x=-2'）。
   *   - 方程组：用逗号分隔多个等式（如 x+y=3, 2*x-y=0），求解后多未知数以逗号分割
   *     （如 'x=1,y=2'）；若有多个解则用分号区隔（如 'x=1,y=2;x=3,y=4'）。
   *     方程个数必须等于未知数个数，否则无法唯一求解（NaN）。
   *   - 无未赋值未知数的等式 → 真假判断（左 = 右，返回 true / false）。
   * 不含 = 的算式：
   *   - 含未赋值未知数 → 按整式符号化简并降序排列返回字符串；否则照常数值计算。
   */
  function evalArithmetic(src, ctx) {
    // 结果串回代：「或」「且」各有多种等价符号写法，全部保留、都能原样回代。
    //   · 或：∨ / ∪ / ;       · 且：∧ / ∩
    //   · ,（逗号）不短路：它是引擎原生的「且」（不等式组求交、方程组联立），
    //     若一并回显会破坏 x+y=3,2*x-y=0 这类正常求解。
    // 结果串不是算式，直接原样回显，避免被 tokenize 当成非法字符而误报 NaN。
    // 绝不做「∨ → ,」这类映射：逗号是「且」，会把「或」错译成交集。
    // 引擎新算出的结果统一用规范写法 ∨ / ∧，其余写法作为等价输入保留。
    const raw = String(src).trim();
    // kπ：三角周期通解只有一组解时不含 ;（如 tan(?)=1 → '? = π/4 + kπ'），
    // 也要一并短路，否则会被当成含 k 的方程求解而退化成 NaN；补 * 后尤其不能让它进解析。
    // 但若用户已用「设置未知数」给 k 赋了值（如 k=1），kπ 就是一个待代入的普通表达式，
    // 不再是通解结果串——此时必须放行进入正常解析，让 parse() 从 ctx.unknowns 读到 k 的值。
    // 判定只看小写 k：通解参数固定写作小写 k（formatKTerm），大写 K 不是通解记号。
    const kAssigned = !!(ctx && ctx.unknowns &&
      Object.prototype.hasOwnProperty.call(ctx.unknowns, 'k'));
    const isResultText =
      raw === SYM_EMPTY || raw === '{}' ||
      raw.indexOf('∅') !== -1 || raw.indexOf('∈') !== -1 ||
      (raw.indexOf('kπ') !== -1 && !kAssigned) ||
      // 带下标的多解结果串（x₁=-2,x₂=2）：下标不是合法 token，必须原样回显，
      // 否则 tokenize 会报错。方程组 x₁,y₁ ; x₂,y₂ 也靠这里的下标判定短路。
      hasSubscriptName(raw) ||
      OR_WRITES.some((m) => raw.indexOf(m) !== -1) ||
      AND_WRITES.some((m) => raw.indexOf(m) !== -1);
    // k 已赋值时，含「或 / 且」分隔符的复合结果串（如
    //   ? = π/6 + 2kπ ; ? = 5π/6 + 2kπ）不再是纯通解回显：逐段代入 k 后拼回。
    // 分隔符（; ∨ ∪ ∧ ∩）不是合法算式 token，不能整串放行进 tokenize，必须逐段求值。
    // 任何一段代入失败（NaN / 仍含未代入的 k）就退回原样回显，绝不破坏方程组 /
    // 不等式组这类本就该原样回代的结果串（它们即使 k 已赋值也不含 k，逐段值不变 → 保持原样）。
    const RESULT_SEP_RE = /[∨∪;∧∩]/;
    if (isResultText && kAssigned && RESULT_SEP_RE.test(raw)) {
      const pieces = raw.split(/([∨∪;∧∩])/);
      const outParts = [];
      let ok = true;
      for (const piece of pieces) {
        const seg = piece.trim();
        if (seg === '' || RESULT_SEP_RE.test(seg)) { outParts.push(piece); continue; }
        const v = evalArithmetic(seg, ctx);
        let s;
        if (typeof v === 'string') s = v;
        else if (typeof v === 'number' && !Number.isNaN(v)) s = String(v);
        else { ok = false; break; }
        // 代入后仍残留小写 k → 视为未完全代入，放弃本次替换、整串原样回显。
        if (s.indexOf('k') !== -1) { ok = false; break; }
        outParts.push(piece.replace(seg, s));
      }
      if (ok) {
        const out = outParts.join('');
        if (out !== raw) return out;
      }
    }
    if (isResultText) return raw;
    const normalized = normalize(src);
    let tokens;
    try {
      tokens = markUnary(tokenize(normalized));
    } catch (e) {
      // 关系式里出现非法字符（如 5=x、5>x）→ 当作不成立；纯算式 → NaN
      return /[=<>]/.test(normalized) ? false : NaN;
    }

    const eqs = splitEquations(tokens);
    if (eqs !== null) {
      // 这是等式 / 不等式 / 方程组 / 不等式组
      const names = collectUnknowns(eqs, ctx);

      // 没有未知可解 → 当作真假判断：每个关系式的左右应满足该关系符
      // （= / != 用 approxEqual 兼容 Infinity；其余用 ineqSatisfied，NaN 一律判不成立）
      if (names.length === 0) {
        for (const eq of eqs) {
          let lv, rv;
          try { lv = parse(eq.left, ctx); } catch (e) { return false; }
          try { rv = parse(eq.right, ctx); } catch (e) { return false; }
          if (Number.isNaN(lv) || Number.isNaN(rv)) return false;
          let ok;
          if (eq.op === '=') ok = approxEqual(lv, rv);
          else if (eq.op === '!=') ok = !approxEqual(lv, rv);
          else ok = ineqSatisfied(eq.op, lv - rv);
          if (!ok) return false;
        }
        return true;
      }

      // 含不等式 / 不等号（任一 op ≠ '='）：
      //   · 单未知数 → 一元区间求解器（列出全部解区间）
      //   · 多未知数 → 逐变量范围（受限符号消元 + 数值自检），不适用 / 自检不过一律 NaN
      if (eqs.some((eq) => eq.op !== '=')) {
        if (names.length === 1) {
          const res = solveInequalities(eqs, ctx, names[0]);
          return res == null ? NaN : res;
        }
        const res = solveMultiVarRanges(eqs, names, ctx);
        return res == null ? NaN : res;
      }

      const E = eqs.length, U = names.length;
      // 单个未知数（单个方程）→ 先尝试三角方程「符号通解」（返回带 k 的周期解），
      // 不适用再退回数值法（列出该方程的全部实根，多个根用逗号分割）。
      if (E === 1 && U === 1) {
        const trig = solveTrigEquation(eqs[0].left, eqs[0].right, ctx, names[0]);
        if (trig != null) return trig;
        const arr = solveEquationAll(eqs[0].left, eqs[0].right, ctx, names[0]);
        return arr == null ? NaN : arr.join(',');
      }
      // 方程组（方程数 = 未知数个数）→ 列出全部解，每个解「变量=值」用逗号分割，多个解之间用 ; 区分
      if (E === U && U >= 2) {
        const arr = solveSystemAll(eqs, names, ctx);
        return arr == null ? NaN : arr.join(';');
      }
      // 方程数 ≠ 未知数个数 → 无法唯一求解
      return NaN;
    }

    // 无 = → 当作「整式」：若出现未赋值未知数则符号化简并降序排列输出，否则照常数值计算。
    // 同一个算式里出现多个 π 时，把 π 当符号变量一起化简，让 π+π、π/6+π/3 保留 π 符号。
    const piAsSymbol = countPiTokens(tokens) >= 2;
    if (hasUnassignedVar(tokens, ctx)) {
      // 对数指数恒等式：a^(log(M,a)+log(N,a)) → M·N（依据 a^log(a,M)=M、同底对数相加）。
      // 命中后对化简结果 token 再做一次符号求值，得到 x*y 等规范串；失败则继续原流程。
      try {
        const simpTks = simplifyLogPower(tokens, ctx);
        if (simpTks) {
          const p2 = parsePoly(simpTks, ctx, piAsSymbol);
          if (polyIsConst(p2)) return clean(polyValue(p2));
          return formatPoly(p2, piAsSymbol);
        }
      } catch (e) { /* 化简结果非整式 → 交回原流程 */ }
      try {
        const p = parsePoly(tokens, ctx, piAsSymbol);
        if (polyIsConst(p)) return clean(polyValue(p));   // 变量恰好抵消 → 数值
        return formatPoly(p, piAsSymbol);                 // 否则降序字符串（多个 π 时 π 项有理化）
      } catch (e) {
        // 「函数作用于未赋值变量」不是普通整式，但可能是可化简的符号表达式（如 |x+x|、sin(x+x)）。
        // 用符号模式重试：把函数内部整式递归化简后作为符号原子保留，
        // 于是 sin(x+x) → sin(2*x)、|x+x| → |2*x|，且函数间同类项也能合并。
        if (e && e.message === 'not a polynomial: function of variable') {
          try {
            const sp = parsePoly(tokens, ctx, piAsSymbol, true);
            if (polyIsConst(sp)) return clean(polyValue(sp));
            return formatPoly(sp, piAsSymbol);
          } catch (e2) {
            // 符号化简仍失败（如 sqrt 作用于变量等真非整式）→ 退回规范化原式，不误报 NaN。
            return normalized;
          }
        }
        // 其余非整式（非整数次幂、变量相除、语法残缺等）仍诚实退回 NaN。
        return NaN;
      }
    }

    // 只有多个 π、没有其它未赋值未知数：也走符号化简以保留 π。
    // 仅当确为整式时采用；非整式（如 sin(π)+π）退回下方正常数值计算，绝不误报 NaN。
    if (piAsSymbol) {
      try {
        const p = parsePoly(tokens, ctx, true);
        if (polyIsConst(p)) return clean(polyValue(p));   // π 恰好抵消（π-π）→ 数值 0
        return formatPoly(p, true);
      } catch (e) { /* 非整式 → 正常数值计算 */ }
    }

    return clean(parse(tokens, ctx));
  }

  Scratch.extensions.register(new Calculator());
})(Scratch);
