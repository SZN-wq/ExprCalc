(function(Scratch) {
  'use strict';

  // TurboWarp 默认把本地加载的扩展跑在跨域 iframe 沙盒里，沙盒内访问不到 VM / DOM
  // ——相关积木都会「没有反应」。这里检测沙盒并明确报错，避免静默失败。
  // 判定优先级：
  //   1) 官方标志 Scratch.extensions.unsandboxed（TurboWarp 编辑器与 Packager 打包产物都有）
  //   2) 能拿到 Scratch.vm.runtime 就一定是非沙盒（Packager 会把 vm 挂到 Scratch.vm）
  //   3) 最后才看 DOM 特征。脚本放在 <head> 时 document.body 可能还是 null，
  //      这是正常页面，不能据此判为沙盒，否则打包作品被嵌入 iframe 时会误报。
  const inSandbox = (function () {
    if (Scratch.extensions && typeof Scratch.extensions.unsandboxed === 'boolean') {
      return !Scratch.extensions.unsandboxed;
    }
    try {
      if (Scratch && Scratch.vm && Scratch.vm.runtime) return false;
    } catch (e) { /* ignore */ }
    try {
      if (typeof window === 'undefined' || window.top === window) return false;
      if (window.frameElement !== null) return false;
      const headEmpty = !document.head || document.head.children.length === 0;
      const bodyEmpty = !document.body || document.body.children.length === 0;
      return headEmpty && bodyEmpty;
    } catch (e) {
      return false;
    }
  })();
  if (inSandbox) {
    throw new Error('弹窗扩展必须在非沙盒环境运行：TurboWarp 加载扩展时请勾选“Run extension without sandbox”（无沙盒运行）');
  }

  // ===== 语言（中文 / English）=====
  // 界面语言跟随编辑器：编辑器设为简体中文(zh-cn)或繁体中文(zh-tw)时显示中文，其余显示英文。
  // 取值来源：Scratch.vm.getLocale()（TurboWarp/PenguinMod 提供）；拿不到时退回 navigator.language。
  // getInfo() 会在语言切换时被重新调用，因此这里每次都重新读取当前语言。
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

  function isChinese() {
    return isChineseLocale(currentLocale());
  }

  /** 按当前语言挑选文案：中文环境用 zh，其它一律用 en。 */
  function t(zh, en) {
    return isChinese() ? zh : en;
  }

  /**
   * 弹窗扩展：在页面上显示一个模态浮层，支持四种形态：
   *   - 弹窗（alert）    ：单「确定」按钮
   *   - 确认弹窗（confirm）：「确定」「取消」两个按钮
   *   - 询问弹窗（prompt） ：输入框 + 「确定」「取消」
   *   - 选择弹窗（choice） ：若干选项按钮，点一个即选中
   *
   * 所有「并等待」命令积木都 return Promise，运行时（TurboWarp / PenguinMod）
   * 会停在积木上等用户点击，和 File_Saver 的「加载…并等待」机制一致。
   * 结果通过「用户点了确定？」「弹窗输入文本」「用户选了选项？」「弹窗选择的选项」查询积木读取。
   */
  class Modal {
    constructor() {
      this.modalConfirmed = false;   // 最近一次确认/询问弹窗是否点了「确定」
      this.modalInput = '';          // 最近一次询问弹窗用户输入的文本
      this.modalChose = false;       // 最近一次选择弹窗是否选中了某个选项
      this.modalChoice = '';         // 最近一次选择弹窗选中的选项文本
    }

    getInfo() {
      const zh = isChinese();
      return {
        id: 'modal',
        name: '弹窗 Modal',
        color1: '#FF8C1A',
        blocks: [
          {
            opcode: 'showAlert',
            blockType: Scratch.BlockType.COMMAND,
            text: zh ? '弹窗（标题[TITLE]内容[CONTENT]）并等待' : 'alert (title [TITLE] content [CONTENT]) and wait',
            arguments: {
              TITLE:   { type: Scratch.ArgumentType.STRING, defaultValue: zh ? '提示' : 'Notice' },
              CONTENT: { type: Scratch.ArgumentType.STRING, defaultValue: zh ? '这是一条消息' : 'This is a message' }
            }
          },
          {
            opcode: 'showConfirm',
            blockType: Scratch.BlockType.COMMAND,
            text: zh ? '确认弹窗（标题[TITLE]内容[CONTENT]）并等待' : 'confirm (title [TITLE] content [CONTENT]) and wait',
            arguments: {
              TITLE:   { type: Scratch.ArgumentType.STRING, defaultValue: zh ? '请确认' : 'Please confirm' },
              CONTENT: { type: Scratch.ArgumentType.STRING, defaultValue: zh ? '确定继续吗？' : 'Are you sure you want to continue?' }
            }
          },
          {
            opcode: 'showPrompt',
            blockType: Scratch.BlockType.COMMAND,
            text: zh ? '询问弹窗（标题[TITLE]提示[PROMPT]默认[DEFAULT]）并等待' : 'prompt (title [TITLE] message [PROMPT] default [DEFAULT]) and wait',
            arguments: {
              TITLE:   { type: Scratch.ArgumentType.STRING, defaultValue: zh ? '请输入' : 'Please enter' },
              PROMPT:  { type: Scratch.ArgumentType.STRING, defaultValue: zh ? '你的名字：' : 'Your name: ' },
              DEFAULT: { type: Scratch.ArgumentType.STRING, defaultValue: '' }
            }
          },
          {
            opcode: 'showChoice',
            blockType: Scratch.BlockType.COMMAND,
            text: zh ? '选择弹窗（标题[TITLE]提示[PROMPT]选项[OPTIONS]用|分隔或填数组）并等待' : 'choose (title [TITLE] message [PROMPT] options [OPTIONS] separated by | or an array) and wait',
            arguments: {
              TITLE:   { type: Scratch.ArgumentType.STRING, defaultValue: zh ? '请选择' : 'Please choose' },
              PROMPT:  { type: Scratch.ArgumentType.STRING, defaultValue: zh ? '选一个：' : 'Pick one: ' },
              OPTIONS: { type: Scratch.ArgumentType.STRING, defaultValue: zh ? '选项一|选项二|选项三' : 'option 1|option 2|option 3' }
            }
          },
          {
            opcode: 'isConfirmed',
            blockType: Scratch.BlockType.BOOLEAN,
            text: zh ? '用户点了确定？' : 'user clicked OK?'
          },
          {
            opcode: 'getModalInput',
            blockType: Scratch.BlockType.REPORTER,
            text: zh ? '弹窗输入文本' : 'popup input text'
          },
          {
            opcode: 'isChosen',
            blockType: Scratch.BlockType.BOOLEAN,
            text: zh ? '用户选了选项？' : 'user picked an option?'
          },
          {
            opcode: 'getModalChoice',
            blockType: Scratch.BlockType.REPORTER,
            text: zh ? '弹窗选择的选项' : 'picked option'
          },
          '---',
          {
            opcode: 'info',
            blockType: Scratch.BlockType.LABEL,
            text: zh ? '（弹窗为页面浮层；TurboWarp 需勾选“无沙盒运行”加载，PenguinMod 直接可用）' : '(popups are page overlays; in TurboWarp check "Run extension without sandbox"; works directly in PenguinMod)'
          }
        ]
      };
    }

    // ---- 对外积木 ----

    showAlert(args) {
      const a = args || {};
      return this._open({ title: a.TITLE, message: a.CONTENT, mode: 'alert' })
        .then(() => { this.modalConfirmed = true; });
    }

    showConfirm(args) {
      const a = args || {};
      return this._open({ title: a.TITLE, message: a.CONTENT, mode: 'confirm' })
        .then((ok) => { this.modalConfirmed = !!ok; });
    }

    showPrompt(args) {
      const a = args || {};
      return this._open({
        title: a.TITLE,
        message: a.PROMPT,
        input: String(a.DEFAULT == null ? '' : a.DEFAULT),
        mode: 'prompt'
      }).then((val) => {
        if (val === false) {                 // 点了取消 / 按 Esc / 点背景
          this.modalConfirmed = false;
        } else {
          this.modalConfirmed = true;
          this.modalInput = String(val == null ? '' : val);
        }
      });
    }

    showChoice(args) {
      const a = args || {};
      const options = this._parseOptions(a.OPTIONS);
      // 没有可用选项时不开弹窗，直接按「没选」放行，避免脚本卡在一个没有按钮的空弹窗上
      if (options.length === 0) {
        this.modalChose = false;
        this.modalChoice = '';
        return Promise.resolve(false);
      }
      return this._open({
        title: a.TITLE,
        message: a.PROMPT,
        mode: 'choice',
        options: options
      }).then((val) => {
        if (val === false || val == null) {   // 取消 / Esc / 点背景
          this.modalChose = false;
          this.modalChoice = '';
        } else {
          this.modalChose = true;
          this.modalChoice = String(val);
        }
      });
    }

    isConfirmed() {
      return !!this.modalConfirmed;
    }

    getModalInput() {
      return this.modalInput || '';
    }

    isChosen() {
      return !!this.modalChose;
    }

    getModalChoice() {
      return this.modalChoice || '';
    }

    /**
     * 解析用户填写的选项列表，支持两种形式：
     *   1. JSON 数组字符串，如 '["苹果","香蕉","橘子"]'
     *      → 数组元素原样作为选项（元素内可以包含 |、逗号、换行等任意字符）；
     *   2. 用 "|" 或换行分隔的普通文本，如 '苹果|香蕉|橘子'
     *      → 拆分、去掉每项首尾空格、丢弃空项，不去重。
     * 两种形式都会丢弃解析后为空的选项。
     */
    _parseOptions(str) {
      const s = String(str == null ? '' : str).trim();
      if (s === '') return [];
      // 形如 JSON 数组 → 按数组解析；解析失败再退回竖线分隔
      if (s.charAt(0) === '[') {
        try {
          const arr = JSON.parse(s);
          if (Array.isArray(arr)) {
            return arr
              .map(v => (v != null && typeof v === 'object') ? JSON.stringify(v) : String(v))
              .filter(v => v !== '');
          }
        } catch { /* 不是合法 JSON，走下面的竖线分隔 */ }
      }
      return s
        .split(/\||\n/)
        .map(x => String(x).trim())
        .filter(x => x !== '');
    }

    // ---- 核心实现 ----

    /**
     * 显示一个模态浮层，返回 Promise。
     * @param {object} opt { title, message, input?, options?, mode }
     *   mode 'alert'   → 单「确定」，resolve(true)
     *   mode 'confirm' → 「确定」「取消」，resolve(true/false)
     *   mode 'prompt'  → 输入框 + 「确定」「取消」，确定 resolve(输入文本)，取消 resolve(false)
     *   mode 'choice'  → 若干选项按钮（opt.options），点某个选项 resolve(选项文本)，取消 resolve(false)
     */
    _open(opt) {
      return new Promise((resolve) => {

        // 「并等待」积木的 Promise 绝不能 reject —— reject 会让 Scratch 线程异常终止。
        // 页面环境异常（如打包产物里 DOM 被裁剪）一律按「取消」放行。
        try {
          const backdrop = document.createElement('div');
          backdrop.style.cssText =
            'position:fixed;inset:0;z-index:99999;display:flex;' +
            'align-items:center;justify-content:center;' +
            'background:rgba(0,0,0,.45);font-family:sans-serif;';

          const box = document.createElement('div');
          box.style.cssText =
            'background:#fff;color:#222;border-radius:10px;padding:20px 24px;' +
            'min-width:260px;max-width:420px;box-shadow:0 8px 30px rgba(0,0,0,.3);';

          const h = document.createElement('div');
          h.textContent = opt.title || t('提示', 'Notice');
          h.style.cssText = 'font-size:16px;font-weight:bold;margin-bottom:10px;';
          box.appendChild(h);

          if (opt.message) {
            const msg = document.createElement('div');
            msg.textContent = opt.message;
            msg.style.cssText = 'font-size:14px;line-height:1.5;margin-bottom:18px;white-space:pre-wrap;';
            box.appendChild(msg);
          }

          let inputEl = null;
          if (opt.mode === 'prompt') {
            inputEl = document.createElement('input');
            inputEl.type = 'text';
            inputEl.value = opt.input || '';
            inputEl.style.cssText =
              'width:100%;box-sizing:border-box;padding:8px 10px;font-size:14px;' +
              'border:1px solid #ccc;border-radius:6px;margin-bottom:18px;';
            box.appendChild(inputEl);
          }

          // 选择弹窗：每个选项一个全宽按钮，竖排；选项多时限高滚动
          if (opt.mode === 'choice') {
            const wrap = document.createElement('div');
            wrap.style.cssText =
              'display:flex;flex-direction:column;gap:8px;margin-bottom:16px;' +
              'max-height:50vh;overflow-y:auto;';
            for (const optionText of opt.options) {
              const b = document.createElement('button');
              b.textContent = optionText;
              b.style.cssText =
                'border:1px solid #e0e0e0;background:#f7f7f7;color:#333;border-radius:6px;' +
                'padding:10px 12px;font-size:14px;cursor:pointer;text-align:left;';
              b.onmouseenter = () => { b.style.background = '#FF8C1A'; b.style.color = '#fff'; b.style.borderColor = '#FF8C1A'; };
              b.onmouseleave = () => { b.style.background = '#f7f7f7'; b.style.color = '#333'; b.style.borderColor = '#e0e0e0'; };
              b.onclick = () => close(optionText);
              wrap.appendChild(b);
            }
            box.appendChild(wrap);
          }

          const bar = document.createElement('div');
          bar.style.cssText = 'text-align:right;';

          let done = false;
          const onKey = (e) => {
            if (e.key === 'Escape') {
              close(false);
            } else if (e.key === 'Enter') {
              if (opt.mode === 'confirm') close(true);
              else if (opt.mode === 'prompt' && document.activeElement === inputEl) close(inputEl.value);
            }
          };
          const close = (val) => {
            if (done) return;
            done = true;
            try { window.removeEventListener('keydown', onKey); } catch (e) { /* ignore */ }
            try {
              if (backdrop.parentNode) backdrop.parentNode.removeChild(backdrop);
            } catch (e) { /* ignore */ }
            // 清理失败也一定要 resolve，否则「并等待」会永远卡住
            resolve(val === 'INPUT' ? (inputEl ? inputEl.value : '') : val);
          };

          const mkBtn = (text, primary, val) => {
            const b = document.createElement('button');
            b.textContent = text;
            b.style.cssText = 'border:0;border-radius:6px;padding:8px 16px;margin-left:8px;' +
              'font-size:14px;cursor:pointer;' +
              (primary ? 'background:#FF8C1A;color:#fff;' : 'background:#e6e6e6;color:#333;');
            b.onclick = () => close(val);
            bar.appendChild(b);
          };

          if (opt.mode === 'choice') {
            mkBtn(t('取消', 'Cancel'), false, false);
            backdrop.onclick = (e) => { if (e.target === backdrop) close(false); };
          } else if (opt.mode === 'confirm' || opt.mode === 'prompt') {
            mkBtn(t('取消', 'Cancel'), false, false);
            mkBtn(t('确定', 'OK'), true, opt.mode === 'prompt' ? 'INPUT' : true);
            backdrop.onclick = (e) => { if (e.target === backdrop) close(false); };
          } else {
            mkBtn(t('确定', 'OK'), true, true);
          }

          box.appendChild(bar);
          backdrop.appendChild(box);
          // 先确保弹窗真的挂到了页面上，再注册键盘监听：
          // 若 appendChild 抛错，catch 会 resolve(false)，此时不会留下无人清理的监听器。
          document.body.appendChild(backdrop);
          if (opt.mode !== 'alert') window.addEventListener('keydown', onKey);
          if (opt.mode === 'prompt' && inputEl) inputEl.focus();
        } catch (e) {
          resolve(false);
        }

      });
    }
  }

  Scratch.extensions.register(new Modal());
})(Scratch);
