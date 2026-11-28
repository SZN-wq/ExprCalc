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
    throw new Error('创建变量扩展必须在非沙盒环境运行：TurboWarp 加载扩展时请勾选“Run extension without sandbox”（无沙盒运行）');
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

  /** 按当前语言挑选文案：中文环境用 zh，其它一律用 en。
   * 注意：函数名用 tr 而不是 t —— 代码里大量 for (const t of targets)，
   * 用 t 会被循环变量遮蔽，导致「t is not a function」。 */
  function tr(zh, en) {
    return isChinese() ? zh : en;
  }

  /**
   * 解析只有两项的菜单值（菜单 value 已改为 true / false）。
   * 兼容三种形态：真正的布尔、字符串 "true"/"false"、以及旧项目中的中文值。
   * truthyKeys / falsyKeys 用来声明各自菜单的旧值语义。
   */
  function parseTwoWay(v, dflt, truthyKeys, falsyKeys) {
    if (v === true) return true;
    if (v === false) return false;
    if (v == null || v === '') return dflt;
    const s = String(v).trim().toLowerCase();
    const yes = ['true', '1', 'yes', 'y', 'on'].concat(truthyKeys);
    const no = ['false', '0', 'no', 'n', 'off'].concat(falsyKeys);
    if (yes.indexOf(s) >= 0) return true;
    if (no.indexOf(s) >= 0) return false;
    return dflt;
  }

  /** SCOPE：true = 当前角色（局部），false = 所有角色（全局）。 */
  function parseScopeLocal(v) {
    return parseTwoWay(v, false, ['当前角色', 'current sprite', 'local', 'sprite'],
      ['所有角色', 'all sprites', 'global']);
  }

  /** CLOUD：true = 是云变量，false = 不是云变量。 */
  function parseCloudFlag(v) {
    return parseTwoWay(v, false, ['是云变量', 'cloud variable', 'cloud', '是'],
      ['不是云变量', 'not a cloud variable', 'normal', '否']);
  }

  /**
   * 创建变量扩展。
   *
   * Scratch 扩展接口本身没有「创建变量」的能力，这里通过访问虚拟机（VM）实现：
   *   - 全局变量（所有角色）→ 舞台 target.createVariable(id, name, '', isCloud)
   *   - 当前角色变量        → 角色 target.createVariable(id, name, '', isCloud)
   * 注意 type 必须是空串（Variable.SCALAR_TYPE），且 VM 上并没有 createVariable。
   * 创建后设置初始值并刷新变量列表；舞台数值框默认不显示，
   * 需要时用「显示变量 …」积木指定位置（x/y）与形式（正常 / 大字 / 滑杆）。
   *
   * 环境要求：TurboWarp / PenguinMod / scratch-gui 等非沙盒环境。
   * 沙盒环境（如部分受限网页内嵌）拿不到 VM，会给出明确提示而不是静默失败。
   */
  class VariableCreator {
    constructor() {
      this.lastError = '';   // 最近一次创建失败的原因（空 = 上次成功或尚未用过）
      this.lastMessage = ''; // 最近的提示信息（静默提示，不再弹窗）
    }

    getInfo() {
      const zh = isChinese();
      return {
        id: 'variableCreator',
        name: zh ? '创建变量' : 'Variable Creator',
        color1: '#7B61FF',
        color2: '#6A4FEF',
        blocks: [
          {
            opcode: 'createVariable',
            blockType: Scratch.BlockType.COMMAND,
            text: zh ? '创建变量 变量名[VARIABLE] 适用于[SCOPE] [CLOUD] 初始值[VALUE]' : 'create variable name [VARIABLE] scope [SCOPE] [CLOUD] initial value [VALUE]',
            arguments: {
              VARIABLE: { type: Scratch.ArgumentType.STRING, defaultValue: '我的变量' },
              SCOPE:    { type: Scratch.ArgumentType.STRING, menu: 'SCOPE', defaultValue: false },
              CLOUD:    { type: Scratch.ArgumentType.STRING, menu: 'CLOUD', defaultValue: false },
              VALUE:    { type: Scratch.ArgumentType.STRING, defaultValue: '0' }
            }
          },
          // 查询积木（只读，不创建变量）
          {
            opcode: 'getAllGlobalVariables',
            blockType: Scratch.BlockType.REPORTER,
            text: zh ? '获取所有全局变量（包括云变量）' : 'all global variables (including cloud)',
            arguments: {}
          },
          {
            opcode: 'getLocalVariablesFor',
            blockType: Scratch.BlockType.REPORTER,
            text: zh ? '获取所有仅适用于[PART]的变量' : 'all variables for [PART] only',
            arguments: {
              PART: { type: Scratch.ArgumentType.STRING, menu: 'PART', defaultValue: '__myself__' }
            }
          },
          {
            opcode: 'getVariableValue',
            blockType: Scratch.BlockType.REPORTER,
            text: zh ? '[VARIABLE]的值' : 'value of [VARIABLE]',
            arguments: {
              VARIABLE: { type: Scratch.ArgumentType.STRING, menu: 'VARIABLE_MENU', defaultValue: '我的变量' }
            }
          },
          {
            opcode: 'isVariableLocal',
            blockType: Scratch.BlockType.BOOLEAN,
            text: zh ? '[VARIABLE]是否仅用于当前角色' : 'is [VARIABLE] for the current sprite only?',
            arguments: {
              VARIABLE: { type: Scratch.ArgumentType.STRING, menu: 'VARIABLE_MENU', defaultValue: '我的变量' }
            }
          },
          {
            opcode: 'isVariableCloud',
            blockType: Scratch.BlockType.BOOLEAN,
            text: zh ? '[VARIABLE]是否为云变量' : 'is [VARIABLE] a cloud variable?',
            arguments: {
              VARIABLE: { type: Scratch.ArgumentType.STRING, menu: 'VARIABLE_MENU', defaultValue: '我的变量' }
            }
          },
          {
            opcode: 'showVariable',
            blockType: Scratch.BlockType.COMMAND,
            // 位置留空 = 交给编辑器自动排列；填写则用舞台左上角为原点的坐标（与 sb3 一致）
            text: zh ? '显示变量 [VARIABLE] 位置 x:[X] y:[Y] 形式[MODE]' : 'show variable [VARIABLE] at x:[X] y:[Y] mode [MODE]',
            arguments: {
              VARIABLE: { type: Scratch.ArgumentType.STRING, menu: 'VARIABLE_MENU', defaultValue: '我的变量' },
              X:        { type: Scratch.ArgumentType.STRING, defaultValue: '' },
              Y:        { type: Scratch.ArgumentType.STRING, defaultValue: '' },
              MODE:     { type: Scratch.ArgumentType.STRING, menu: 'MODE', defaultValue: 'default' }
            }
          },
          {
            opcode: 'hideVariable',
            blockType: Scratch.BlockType.COMMAND,
            text: zh ? '隐藏变量 [VARIABLE]' : 'hide variable [VARIABLE]',
            arguments: {
              VARIABLE: { type: Scratch.ArgumentType.STRING, menu: 'VARIABLE_MENU', defaultValue: '我的变量' }
            }
          },
          {
            opcode: 'setSliderRange',
            blockType: Scratch.BlockType.COMMAND,
            text: zh ? '设置变量 [VARIABLE] 滑杆范围 [MIN] 到 [MAX]' : 'set slider range of [VARIABLE] from [MIN] to [MAX]',
            arguments: {
              VARIABLE: { type: Scratch.ArgumentType.STRING, menu: 'VARIABLE_MENU', defaultValue: '我的变量' },
              MIN:      { type: Scratch.ArgumentType.STRING, defaultValue: '0' },
              MAX:      { type: Scratch.ArgumentType.STRING, defaultValue: '100' }
            }
          },
          {
            opcode: 'getLastMessage',
            blockType: Scratch.BlockType.REPORTER,
            text: zh ? '最近的提示信息' : 'last message',
            arguments: {}
          }
        ],
        menus: {
          SCOPE: [
            { text: zh ? '所有角色' : 'all sprites', value: false },
            { text: zh ? '当前角色' : 'current sprite', value: true }
          ],
          CLOUD: [
            { text: zh ? '是云变量' : 'cloud variable', value: true },
            { text: zh ? '不是云变量' : 'not a cloud variable', value: false }
          ],
          // 数值框形式：对应 MonitorRecord.mode 的三个合法值
          MODE: [
            { text: zh ? '正常显示' : 'normal', value: 'default' },
            { text: zh ? '大字显示' : 'large readout', value: 'large' },
            { text: zh ? '滑杆' : 'slider', value: 'slider' }
          ],
          // 变量名下拉：列出「全局 + 当前角色」已有的变量，便于直接选
          VARIABLE_MENU: {
            items: '_variableMenuItems',
            acceptReporters: true   // 允许拖入表达式，运行时按求值得到的名字查找
          },
          // 角色下拉：列出「自己」与所有其他角色的名字，供「仅适用于某角色的变量」使用
          PART: {
            items: '_partMenuItems',
            acceptReporters: true   // 允许拖入表达式，运行时按求值得到的角色名查找
          }
        }
      };
    }

    // ---- 对外积木 ----

    createVariable(args, util) {
      this.lastError = '';
      // 注意：必须先判 args 本身，不能写成 args && args.X == null（成员访问优先级更高，args 为 undefined 时会抛异常）
      const name = String(args == null || args.VARIABLE == null ? '' : args.VARIABLE).trim();
      const value = String(args == null || args.VALUE == null ? '' : args.VALUE);
      let isGlobal = !parseScopeLocal(args == null ? null : args.SCOPE);
      const isCloud = parseCloudFlag(args == null ? null : args.CLOUD);

      // 云变量只能是全局变量（与 Scratch 原生规则一致）：
      // 若选了「当前角色 + 是云变量」，这里强行改成全局变量来创建。
      const forcedGlobal = !isGlobal && isCloud;
      if (forcedGlobal) isGlobal = true;

      // 云变量：在存储名字前一律加「☁」前缀（与 Scratch 显示一致）。
      // 不管原名字前面有没有「☁」，都照加不误（可能得到「☁☁xxx」）。
      const CLOUD_PREFIX = '☁';
      const finalName = isCloud ? CLOUD_PREFIX + name : name;

      if (name === '') {
        this._fail(tr('变量名不能为空', 'variable name cannot be empty'));
        return;
      }

      const vm = this._findVM();
      if (!vm) {
        this._fail(tr('当前环境不支持创建变量（需要 TurboWarp / PenguinMod / scratch-gui 等非沙盒环境）', 'creating variables is not supported in this environment (needs TurboWarp / PenguinMod / scratch-gui, i.e. a non-sandboxed environment)'));
        return;
      }
      const runtime = vm.runtime || (typeof vm.getTargetForStage === 'function' ? vm : null);
      if (!runtime) {
        this._fail(tr('找不到 Scratch 运行时', 'Scratch runtime not found'));
        return;
      }

      // 「当前角色」= 正在执行这个积木的角色（util.target，非沙盒扩展专供）；
      // 拿不到时退回编辑器当前选中的角色
      let target = null;
      if (!isGlobal) {
        target = (util && util.target) ||
                 vm.editingTarget ||
                 (typeof runtime.getEditingTarget === 'function' ? runtime.getEditingTarget() : null);
        if (!target) {
          this._fail(tr('找不到当前角色（请先在角色列表里选中一个角色）', 'current sprite not found (select a sprite in the sprite list first)'));
          return;
        }
      }

      // 查重：同一作用域内，变量和列表都不能重名（与 Scratch 手动创建规则一致）
      // 注意用 finalName（含可能的「☁」前缀）比对，云变量要和「☁xxx」算同名
      const scopeTargets = isGlobal ? [runtime.getTargetForStage()] : [target];
      for (const t of scopeTargets) {
        if (!t) continue;
        if (t.variables) {
          for (const id in t.variables) {
            if (t.variables[id] && t.variables[id].name === finalName) {
              this._fail(tr('已存在同名变量：', 'a variable with the same name already exists: ') + finalName);
              return;
            }
          }
        }
        if (t.lists) {
          for (const id in t.lists) {
            if (t.lists[id] && t.lists[id].name === finalName) {
              this._fail(tr('已存在同名列表：', 'a list with the same name already exists: ') + finalName);
              return;
            }
          }
        }
      }

      try {
        // 变量归属：全局变量挂在舞台上，局部变量挂在指定角色上
        const owner = isGlobal ? runtime.getTargetForStage() : target;
        if (!owner) {
          this._fail(tr('找不到变量所属的角色', 'the sprite that owns the variable was not found'));
          return;
        }
        const id = this._newId();

        // 官方的创建入口在 Target 上（scratch-vm: engine/target.js 的 createVariable），
        // VM 上并没有 createVariable —— 以前先试 vm.createVariable，结果一直落到兜底分支，
        // 写进去的是普通对象，随后 vm.emitWorkspaceUpdate() 遍历变量拼 XML 时调用
        // v.toXML()，普通对象没有这个方法，就抛出「…toXML is not a function」。
        // 注意 type 必须传空串 ''（Variable.SCALAR_TYPE）；传 'variable' 会被
        // Variable 构造函数拒绝并抛 "Invalid variable type: variable"。
        let created = false;
        if (typeof owner.createVariable === 'function') {
          owner.createVariable(id, finalName, '', isCloud);
          created = !!(owner.variables && owner.variables[id]);
        }
        // 少数宿主把创建入口挂在 VM 上，作为二次尝试。
        // 注意要按作用域分开：vm.createVariable 通常只建全局变量，
        // 若局部变量也走它就会被写到舞台上，污染全局。
        if (!created && isGlobal && typeof vm.createVariable === 'function') {
          vm.createVariable(id, finalName, '', isCloud);
          created = !!(owner.variables && owner.variables[id]);
        }
        if (!created && !isGlobal && typeof vm.createLocalVariable === 'function') {
          // 这类宿主自己决定 id，创建后按名字确认是否成功
          vm.createLocalVariable(finalName, '', isCloud, target.id);
          created = this._hasVariableNamed(owner, finalName);
        }
        // 最后兜底：手写变量对象（必须带 toXML，见 _makeVariable 说明）
        if (!created) {
          owner.variables[id] = this._makeVariable(id, finalName, value, isCloud);
        }

        // 设置初始值：优先按刚生成的 id 定位，拿不到再按名字找
        this._setValueById(owner, id, finalName, value);

        // 云变量的初始值必须额外通知 cloud provider。
        // Target.createVariable() 内部会调 requestCreateVariable(newVariable)，
        // 但那时 Variable 刚构造、value 还是 0；而官方 vm.setVariableValue() 会在
        // 赋值后调 requestUpdateVariable()。这里直接写 .value 会绕过这一步，
        // 结果是本地显示 42、云端 provider 里却是 0。
        // 只在变量确实被建成云变量时才同步（超过 10 个上限会被降级为普通变量）。
        const createdVar = (owner.variables && owner.variables[id]) || null;
        if (createdVar && createdVar.isCloud === true) {
          try {
            const cloudIO = runtime.ioDevices && runtime.ioDevices.cloud;
            if (cloudIO && typeof cloudIO.requestUpdateVariable === 'function') {
              cloudIO.requestUpdateVariable(createdVar.name, value);
            } else if (typeof vm.setVariableValue === 'function') {
              vm.setVariableValue(owner.id, createdVar.id || id, value);
            }
          } catch (e) { /* 云端同步失败不影响本地变量 */ }
        }

        // 默认「只在变量列表里显示」，不创建舞台监视器（数值框）。
        // 变量列表的勾选状态由 runtime._monitorState 决定：没有记录 = 未勾选 = 舞台上不显示。
        // 想显示数值框时，用「显示变量 …」积木显式指定位置和形式。

        // 刷新界面。这里有两个不同的事件，缺一不可：
        //   - workspaceUpdate：积木下拉 / 数据分类里的变量列表（由 <variables> XML 驱动）
        //   - targetsUpdate   ：角色列表与变量面板会重新读取各 target 的变量表
        // 刷新只是 UI 行为，失败也不能影响已经创建成功的变量，所以单独兜住。
        try {
          if (typeof vm.emitWorkspaceUpdate === 'function') vm.emitWorkspaceUpdate();
          else if (typeof runtime.emitWorkspaceUpdate === 'function') runtime.emitWorkspaceUpdate();
          if (typeof vm.emitTargetsUpdate === 'function') vm.emitTargetsUpdate();
        } catch (e) { /* 界面刷新失败，变量本身已创建 */ }

        const made = owner.variables && owner.variables[id];
        if (forcedGlobal) {
          // 提醒用户：原本选的是「当前角色」，但云变量只能全局，已强制改成全局变量
          this._notify(tr('云变量只能是全局变量，已将「', 'cloud variables can only be global; 「') + finalName + tr('」强制创建为全局变量。', '」was created as a global variable.'));
        } else if (isCloud && made && made.isCloud !== true) {
          // 项目不支持云变量（非云项目 / 云变量已达上限）时，官方 API 会静默降级成普通变量
          this._notify(tr('当前项目不支持云变量，已将「', 'cloud variables are not supported in this project; 「') + finalName + tr('」创建为普通变量。', '」was created as a normal variable.'));
        }

      } catch (e) {
        this._fail(tr('创建失败：', 'failed to create: ') + (e && e.message ? e.message : e));
      }
    }

    // ---- 查询积木（只读）----

    /**
     * 获取所有全局变量（含云变量）。
     * 全局变量都挂在舞台（stage）上，云变量也是全局的一种，所以直接遍历舞台变量表。
     */
    getAllGlobalVariables(args, util) {
      const vm = this._findVM();
      if (!vm || !vm.runtime) return [];
      const stage = vm.runtime.getTargetForStage();
      const names = [];
      if (stage && stage.variables) {
        for (const id in stage.variables) {
          const v = stage.variables[id];
          if (v && v.name != null) names.push(v.name);
        }
      }
      return names;
    }

    /**
     * 获取所有仅适用于某个角色的变量（局部变量）。
     * [PART] 菜单：「自己」= 当前执行的角色（__myself__）；其余选项为各角色的名字。
     * 找不到对应角色时返回空数组。
     */
    getLocalVariablesFor(args, util) {
      const vm = this._findVM();
      if (!vm || !vm.runtime) return [];
      const part = String(args == null || args.PART == null ? '' : args.PART).trim();

      let target = null;
      if (part === '__myself__') {
        target = (util && util.target) || vm.editingTarget ||
          (typeof vm.runtime.getEditingTarget === 'function' ? vm.runtime.getEditingTarget() : null);
      } else {
        const targets = vm.runtime.targets || [];
        for (const t of targets) {
          if (t && t.isStage === false && t.name === part) { target = t; break; }
        }
      }
      if (!target) return [];

      const names = [];
      if (target.variables) {
        for (const id in target.variables) {
          const v = target.variables[id];
          if (v && v.name != null) names.push(v.name);
        }
      }
      return names;
    }

    /** [VARIABLE]的值：按名字找回变量，返回它的当前值（找不到返回空）。 */
    getVariableValue(args, util) {
      const name = String(args == null || args.VARIABLE == null ? '' : args.VARIABLE).trim();
      const found = this._findVariable(name, util);
      if (!found) return '';
      return found.variable.value;
    }

    /** [VARIABLE]是否仅用于当前角色：是局部变量（属于某个角色而非舞台）为真，全局为假。找不到为假。 */
    isVariableLocal(args, util) {
      const name = String(args == null || args.VARIABLE == null ? '' : args.VARIABLE).trim();
      const found = this._findVariable(name, util);
      return !!found && found.isLocal;
    }

    /** [VARIABLE]是否为云变量：找到的变量 isCloud 为真。找不到为假。 */
    isVariableCloud(args, util) {
      const name = String(args == null || args.VARIABLE == null ? '' : args.VARIABLE).trim();
      const found = this._findVariable(name, util);
      return !!found && !!found.variable.isCloud;
    }

    /**
     * 变量名下拉项：优先列出当前角色（局部变量），再列舞台（全局变量），
     * 名字后带「（当前角色）」「（全局）」标注作用域，便于区分同名变量。
     * 找不到 VM 或没有任何变量时给一个默认项，保证界面不报错。
     */
    _variableMenuItems() {
      const vm = this._findVM();
      const fallback = [{ text: tr('我的变量', 'my variable'), value: '我的变量' }];
      if (!vm || !vm.runtime) return fallback;

      const stage = vm.runtime.getTargetForStage();
      const current = vm.editingTarget ||
        (typeof vm.runtime.getEditingTarget === 'function' ? vm.runtime.getEditingTarget() : null);

      const items = [];
      const seen = new Set();
      const pushScope = (target, label, labelEn) => {
        if (!target || !target.variables) return;
        for (const id in target.variables) {
          const v = target.variables[id];
          if (v && v.name != null && !seen.has(v.name)) {
            seen.add(v.name);
            items.push({ text: v.name + (isChinese() ? '（' + label + '）' : ' (' + labelEn + ')'), value: v.name });
          }
        }
      };
      pushScope(current, '当前角色', 'current sprite');
      pushScope(stage, '全局', 'global');
      return items.length ? items : fallback;
    }

    /**
     * 角色下拉项：第一项固定为「自己」（值 __myself__，运行时解析为当前执行角色），
     * 其余列出所有非舞台角色的名字，供「仅适用于某角色的变量」挑选。
     */
    _partMenuItems() {
      const vm = this._findVM();
      const items = [{ text: tr('自己', 'myself'), value: '__myself__' }];
      if (!vm || !vm.runtime) return items;
      const targets = vm.runtime.targets || [];
      for (const t of targets) {
        if (t && t.isStage === false && t.name != null) {
          items.push({ text: t.name, value: t.name });
        }
      }
      return items;
    }

    /**
     * 按名字找回变量。解析顺序：先当前角色（局部优先，符合 Scratch 同名遮蔽规则），
     * 再舞台（全局）。返回 { variable, isLocal } 或 null。
     */
    _findVariable(name, util) {
      if (name === '') return null;
      const vm = this._findVM();
      if (!vm || !vm.runtime) return null;
      const stage = vm.runtime.getTargetForStage();
      const current = (util && util.target) || vm.editingTarget ||
        (typeof vm.runtime.getEditingTarget === 'function' ? vm.runtime.getEditingTarget() : null);
      const search = [];
      if (current) search.push({ target: current, isLocal: true });
      if (stage) search.push({ target: stage, isLocal: false });
      for (const s of search) {
        const t = s.target;
        if (!t || !t.variables) continue;
        for (const id in t.variables) {
          const v = t.variables[id];
          if (v && v.name === name) return { variable: v, isLocal: s.isLocal };
        }
      }
      return null;
    }

    // ---- 舞台显示（监视器）----

    /** 显示变量 [VARIABLE] 位置 x:[X] y:[Y] 形式[MODE]。 */
    showVariable(args, util) {
      const rawMode = String(args == null || args.MODE == null ? '' : args.MODE).trim();
      // 旧项目里的「显示变量 [VARIABLE]」积木没有 MODE / X / Y 输入。
      // 这种情况下不要擅自改动已有的显示形式与位置，只把 visible 打开。
      const hasMode = rawMode === 'default' || rawMode === 'large' || rawMode === 'slider';
      const opts = {
        mode: hasMode ? this._parseMode(rawMode) : null,
        hasX: this._hasCoord(args == null ? '' : args.X),
        hasY: this._hasCoord(args == null ? '' : args.Y),
        x: this._parseCoord(args == null ? '' : args.X),
        y: this._parseCoord(args == null ? '' : args.Y)
      };
      this._setVariableVisible(args, util, true, opts);
    }

    /** 隐藏变量 [VARIABLE]：收起数值框，但保留位置 / 形式 / 滑杆范围。 */
    hideVariable(args, util) {
      this._setVariableVisible(args, util, false, null);
    }

    /** 设置变量 [VARIABLE] 滑杆范围 [MIN] 到 [MAX]。 */
    setSliderRange(args, util) {
      const name = String(args == null || args.VARIABLE == null ? '' : args.VARIABLE).trim();
      const found = this._findVariableEntry(name, util);
      if (!found) {
        this._fail(tr('找不到变量：', 'variable not found: ') + name);
        return;
      }
      let min = this._toNumber(args == null ? '' : args.MIN, 0);
      let max = this._toNumber(args == null ? '' : args.MAX, 100);
      if (min > max) { const tmp = min; min = max; max = tmp; }
      const runtime = this._monitorRuntime();
      if (!runtime) return;
      const state = this._monitorState(runtime);
      const exists = !!(state && typeof state.has === 'function' && state.has(found.id));
      if (exists) {
        this._updateMonitor(runtime, new Map([
          ['id', found.id], ['sliderMin', min], ['sliderMax', max], ['isDiscrete', true]
        ]));
      } else {
        // 还没有监视器时建一条隐藏记录，把范围写进项目；
        // 之后「显示变量」选滑杆即可生效，且不会凭空弹出数值框。
        const rec = this._makeMonitorRecord(runtime,
          this._monitorFields(found.owner, found.id, name, found.isLocal, false, {
            sliderMin: min, sliderMax: max
          }));
        try {
          this._ensureMonitorBlock(runtime, rec);
          runtime.requestAddMonitor(rec);
        } catch (e) { /* 建不了只影响范围设置 */ }
      }
      this._refreshUI();
    }

    /** 位置留空 / 非数字 → 不指定（新建时自动排列，已存在时保持原位置）。 */
    _hasCoord(v) {
      const s = String(v == null ? '' : v).trim();
      if (s === '') return false;
      return isFinite(Number(s));
    }

    _parseCoord(v) {
      const s = String(v == null ? '' : v).trim();
      if (s === '') return null;
      const n = Number(s);
      return isFinite(n) ? n : null;
    }

    /** mode 只接受 MonitorRecord 的三个合法值，其余一律按正常显示处理。 */
    _parseMode(v) {
      const s = String(v == null ? '' : v).trim();
      return (s === 'default' || s === 'large' || s === 'slider') ? s : 'default';
    }

    _toNumber(v, dflt) {
      const s = String(v == null ? '' : v).trim();
      if (s === '') return dflt;
      const n = Number(s);
      return isFinite(n) ? n : dflt;
    }

    _setVariableVisible(args, util, visible, opts) {
      const name = String(args == null || args.VARIABLE == null ? '' : args.VARIABLE).trim();
      const found = this._findVariableEntry(name, util);
      if (!found) {
        this._fail(tr('找不到变量：', 'variable not found: ') + name);
        return;
      }
      this._setMonitor(found.owner, found.id, name, found.isLocal, visible, opts);
      this._refreshUI();
    }

    /** 刷新变量列表与勾选框（MONITORS_UPDATE 由 runtime 每帧广播）。 */
    _refreshUI() {
      const vm = this._findVM();
      try {
        if (vm && typeof vm.emitWorkspaceUpdate === 'function') vm.emitWorkspaceUpdate();
        if (vm && typeof vm.emitTargetsUpdate === 'function') vm.emitTargetsUpdate();
      } catch (e) { /* ignore */ }
    }

    /** 按名字找回变量，连同所属角色和 id（监视器要用变量 id）。 */
    _findVariableEntry(name, util) {
      if (name === '') return null;
      const vm = this._findVM();
      if (!vm || !vm.runtime) return null;
      const stage = vm.runtime.getTargetForStage();
      const current = (util && util.target) || vm.editingTarget ||
        (typeof vm.runtime.getEditingTarget === 'function' ? vm.runtime.getEditingTarget() : null);
      return (current && this._variableEntryIn(current, name, true)) ||
             (stage && this._variableEntryIn(stage, name, false)) || null;
    }

    /** 在指定角色的变量表里按名字找，返回 { variable, owner, id, isLocal }。 */
    _variableEntryIn(owner, name, isLocal) {
      if (!owner || !owner.variables) return null;
      for (const id in owner.variables) {
        const v = owner.variables[id];
        if (v && v.name === name) return { variable: v, owner: owner, id: id, isLocal: !!isLocal };
      }
      return null;
    }

    _monitorRuntime() {
      const vm = this._findVM();
      return (vm && vm.runtime) || null;
    }

    _monitorState(runtime) {
      if (!runtime) return null;
      return runtime._monitorState ||
        (typeof runtime.getMonitorState === 'function' ? runtime.getMonitorState() : null);
    }

    /** 新建监视器记录时的完整字段（MonitorRecord 默认值 + 本次指定值）。 */
    _monitorFields(owner, varId, name, isLocal, visible, opts) {
      const targetId = isLocal ? (owner.id || null) : null;
      // 角色名优先用 getName()：scratch-vm 的 Target.name 不一定存在
      const spriteName = targetId
        ? (typeof owner.getName === 'function' ? owner.getName() : (owner.name || null))
        : null;
      const fields = {
        id: varId,
        targetId: targetId,
        spriteName: spriteName,
        opcode: 'data_variable',
        params: { VARIABLE: name },
        value: '',
        mode: 'default',
        sliderMin: 0,
        sliderMax: 100,
        isDiscrete: true,
        x: null, y: null, width: 0, height: 0,
        visible: !!visible
      };
      if (opts) {
        if (opts.mode) fields.mode = opts.mode;
        if (opts.hasX) fields.x = opts.x;
        if (opts.hasY) fields.y = opts.y;
        if (opts.sliderMin != null) fields.sliderMin = opts.sliderMin;
        if (opts.sliderMax != null) fields.sliderMax = opts.sliderMax;
      }
      return fields;
    }

    /**
     * 创建 / 显示 / 隐藏变量监视器。
     * 监视器是 runtime._monitorState 里的独立记录（id = 变量 id），
     * 光把变量写进 target.variables 不会让它出现在舞台上。
     */
    _setMonitor(owner, varId, name, isLocal, visible, opts) {
      const runtime = this._monitorRuntime();
      if (!runtime || !owner || !varId) return;
      const state = this._monitorState(runtime);
      const exists = !!(state && typeof state.has === 'function' && state.has(varId));

      if (!visible) {
        // 只改 visible，位置 / 形式 / 滑杆范围原样保留，下次显示时恢复
        if (exists && typeof runtime.requestHideMonitor === 'function') {
          try { runtime.requestHideMonitor(varId); } catch (e) { /* ignore */ }
        }
        return;
      }

      if (exists) {
        // 已有记录：用官方 requestUpdateMonitor 只覆盖本次指定的字段。
        // mergeWith 会跳过 null/undefined，没指定的字段保持原值。
        const patch = new Map([['id', varId], ['visible', true]]);
        if (opts) {
          if (opts.mode) patch.set('mode', opts.mode);
          if (opts.hasX) patch.set('x', opts.x);
          if (opts.hasY) patch.set('y', opts.y);
          if (opts.sliderMin != null) patch.set('sliderMin', opts.sliderMin);
          if (opts.sliderMax != null) patch.set('sliderMax', opts.sliderMax);
        }
        this._updateMonitor(runtime, patch);
        return;
      }

      if (typeof runtime.requestAddMonitor !== 'function') return;
      const rec = this._makeMonitorRecord(runtime,
        this._monitorFields(owner, varId, name, isLocal, true, opts));
      try {
        this._ensureMonitorBlock(runtime, rec);
        runtime.requestAddMonitor(rec);
      } catch (e) { /* 监视器建不了不影响变量本身 */ }
    }

    /** 局部更新监视器字段；老宿主没有 requestUpdateMonitor 时退回 requestAddMonitor。 */
    _updateMonitor(runtime, patch) {
      if (typeof runtime.requestUpdateMonitor === 'function') {
        try { runtime.requestUpdateMonitor(patch); return; } catch (e) { /* 退回 */ }
      }
      try { runtime.requestAddMonitor(patch); } catch (e) { /* ignore */ }
    }

    /** 监视器取值要用到 monitorBlocks 里的 block，结构与 sb3 反序列化时一致。 */
    _ensureMonitorBlock(runtime, rec) {
      const blocks = runtime.monitorBlocks;
      if (!blocks || typeof blocks.createBlock !== 'function') return;
      if (typeof blocks.getBlock === 'function' && blocks.getBlock(rec.id)) return;
      blocks.createBlock({
        id: rec.id,
        opcode: 'data_variable',
        inputs: {},
        fields: {
          VARIABLE: { name: 'VARIABLE', id: rec.id, variableType: '', value: rec.params.VARIABLE }
        },
        topLevel: true, next: null, parent: null, shadow: false,
        x: 0, y: 0, isMonitored: true, targetId: rec.targetId
      });
    }

    /** 优先复用运行时里真正的 immutable Record，拿不到再退回兼容对象。 */
    _makeMonitorRecord(runtime, fields) {
      const Ctor = this._monitorRecordCtor(runtime);
      if (Ctor) {
        try {
          const rec = new Ctor(fields);
          // 必须确认它真的是 immutable Record：有些宿主反推出的构造器
          // 生成的是普通对象，没有 .get()，requestAddMonitor 会直接抛错。
          if (rec && typeof rec.get === 'function') return rec;
        } catch (e) { /* 退回兼容对象 */ }
      }
      const base = Object.assign({
        id: null, spriteName: null, targetId: null, opcode: null, value: null,
        params: null, mode: 'default', sliderMin: 0, sliderMax: 100,
        isDiscrete: true, x: null, y: null, width: 0, height: 0, visible: true
      }, fields);
      // GUI 有两种读法：monitor.get('visible') 和 monitor.visible，都要支持
      base.get = (k) => base[k];
      base.toJS = () => {
        const o = {};
        for (const k in base) if (typeof base[k] !== 'function') o[k] = base[k];
        return o;
      };
      base.toJSON = base.toJS;
      base.set = (k, v) => {
        const o = base.toJS(); o[k] = v;
        return this._makeMonitorRecord(runtime, o);
      };
      base.mergeWith = (fn, other) => {
        const o = base.toJS();
        if (other && typeof other.forEach === 'function') {
          other.forEach((v, k) => { o[k] = (v === undefined || v === null) ? o[k] : v; });
        }
        return this._makeMonitorRecord(runtime, o);
      };
      return base;
    }

    _monitorRecordCtor(runtime) {
      try {
        const state = runtime._monitorState ||
          (typeof runtime.getMonitorState === 'function' ? runtime.getMonitorState() : null);
        if (state && typeof state.valueSeq === 'function') {
          const first = state.valueSeq().first();
          if (first && typeof first.get === 'function') {
            const Ctor = Object.getPrototypeOf(first).constructor;
            if (typeof Ctor === 'function') return Ctor;
          }
        }
      } catch (e) { /* ignore */ }
      return null;
    }

    // ---- 内部实现 ----

    /**
     * 静默提示：不弹窗，只把信息记到 lastMessage 并输出到控制台。
     * 脚本可用「最近的提示信息」积木取回内容。
     */
    _notify(msg) {
      const text = String(msg == null ? '' : msg);
      this.lastMessage = text;
      if (typeof console !== 'undefined' && console && typeof console.warn === 'function') {
        console.warn('[创建变量] ' + text);
      }
    }

    getLastMessage() {
      return this.lastMessage || '';
    }

    _fail(msg) {
      this.lastError = msg;
      this._notify(msg);
    }

    /** 变量 id：只用字母数字，避免序列化时被当成非法 id。 */
    _newId() {
      return 'v' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    }

    /**
     * 兜底构造一个变量对象。
     * 关键：必须带 toXML(isLocal)。vm.emitWorkspaceUpdate() 会把所有变量
     * 映射成 XML（scratch-vm virtual-machine.js 的 workspaceUpdate），逐个调用
     * v.toXML()；普通对象没有这个方法就会抛「…toXML is not a function」。
     * 优先复用运行时里真正的 Variable 构造函数，拿不到再手写等价对象。
     */
    _makeVariable(id, name, value, isCloud) {
      const Ctor = this._variableCtor();
      if (Ctor) {
        try {
          const v = new Ctor(id, name, '', isCloud);
          v.value = value;
          return v;
        } catch (e) { /* 构造失败就用下面的普通对象 */ }
      }
      const esc = (s) => String(s == null ? '' : s)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
      return {
        id: id,
        name: name,
        type: '',
        value: value,
        isCloud: !!isCloud,
        toXML: function (isLocal) {
          return '<variable type="" id="' + esc(this.id) + '" islocal="' + (isLocal === true) +
            '" iscloud="' + !!this.isCloud + '">' + esc(this.name) + '</variable>';
        }
      };
    }

    /** 从已有变量反推真正的 Variable 构造函数（各宿主打包方式不同，拿不到返回 null）。 */
    _variableCtor() {
      const vm = this._findVM();
      if (!vm || !vm.runtime) return null;
      const fromTarget = (t) => {
        if (!t || !t.variables) return null;
        for (const id in t.variables) {
          const v = t.variables[id];
          if (!v || typeof v.toXML !== 'function') continue;
          const proto = Object.getPrototypeOf(v);
          if (proto && typeof proto.constructor === 'function' && proto.constructor !== Object) {
            return proto.constructor;
          }
        }
        return null;
      };
      let c = fromTarget(vm.runtime.getTargetForStage());
      if (c) return c;
      const targets = vm.runtime.targets || [];
      for (const t of targets) {
        c = fromTarget(t);
        if (c) return c;
      }
      return null;
    }

    /** 该角色上是否已有同名变量（宿主自己生成 id 时用来确认创建结果）。 */
    _hasVariableNamed(owner, name) {
      if (!owner || !owner.variables) return false;
      for (const id in owner.variables) {
        if (owner.variables[id] && owner.variables[id].name === name) return true;
      }
      return false;
    }

    /** 按 id 设初始值；id 找不到（宿主自己另起了 id）再退回按名字找。 */
    _setValueById(owner, id, name, value) {
      if (!owner || !owner.variables) return;
      if (owner.variables[id]) {
        owner.variables[id].value = value;
        return;
      }
      this._setValueByName(owner, name, value);
    }

    _setValueByName(owner, name, value) {
      if (!owner || !owner.variables) return;
      for (const id in owner.variables) {
        if (owner.variables[id] && owner.variables[id].name === name) {
          owner.variables[id].value = value;
          return;
        }
      }
    }

    /**
     * 查找虚拟机。优先用 TurboWarp 非沙盒 API 直接暴露的 Scratch.vm，
     * 其余宿主（PenguinMod 等）暴露方式不同，再逐个候选检查
     * 「有 runtime 且能取到舞台」来判定，找不到返回 null。
     */
    _findVM() {
      const g = (typeof window !== 'undefined' ? window : globalThis);
      const candidates = [
        (Scratch && Scratch.vm) ? Scratch.vm : null,
        g.Scratch, g.vm, g.scratchVm, g.ScratchVM, g.scratchvm, g.scratchVM,
        (g.Scratch && g.Scratch.vm) ? g.Scratch.vm : null,
        (g.scratch && g.scratch.vm) ? g.scratch.vm : null
      ];
      for (const c of candidates) {
        const vm = this._asVM(c);
        if (vm) return vm;
      }
      // 兜底：扫描 window 自身属性（一层），寻找形似 vm 的对象
      try {
        const keys = Object.getOwnPropertyNames(g);
        for (const k of keys) {
          let v;
          try { v = g[k]; } catch { continue; }
          const vm = this._asVM(v);
          if (vm) return vm;
        }
      } catch { /* 沙盒环境禁止访问，忽略 */ }
      return null;
    }

    /** 判断一个对象是否是（或包含）虚拟机。 */
    _asVM(c) {
      if (!c || typeof c !== 'object') return null;
      if (c.runtime && typeof c.runtime.getTargetForStage === 'function') return c;
      if (typeof c.getTargetForStage === 'function' && typeof c.getTargetById === 'function') return c;
      if (c.vm && c.vm.runtime && typeof c.vm.runtime.getTargetForStage === 'function') return c.vm;
      return null;
    }
  }

  const variableCreator = new VariableCreator();
  Scratch.extensions.register(variableCreator);
})(Scratch);
