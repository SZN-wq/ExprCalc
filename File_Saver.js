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
    throw new Error('文件扩展必须在非沙盒环境运行：TurboWarp 加载扩展时请勾选“Run extension without sandbox”（无沙盒运行）');
  }

  // ===== 语言（中文 / English）=====
  // 界面语言跟随编辑器：编辑器设为简体中文(zh-cn)或繁体中文(zh-tw)时显示中文，其余显示英文。
  // 取值来源：Scratch.vm.getLocale()（TurboWarp/PenguinMod 提供）；拿不到时退回 navigator.language。
  // 注意：getInfo() 会在语言切换时被重新调用（vm.setLocale → refreshBlocks），
  // 因此这里每次都重新读取当前语言，切换编辑器语言后积木文字会自动刷新。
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

  /**
   * 按当前语言挑选文案：中文环境用 zh，其它一律用 en。
   * @param {string} zh 中文文案
   * @param {string} en 英文文案
   */
  function t(zh, en) {
    return isChinese() ? zh : en;
  }

  /**
   * 解析「只有两项」的布尔菜单值。
   * 菜单 value 现在是 true / false，运行时可能拿到三种形态：
   *   - 真正的布尔 true / false（新项目）
   *   - 字符串 "true" / "false"（部分宿主把 field 序列化成字符串）
   *   - 旧的中文「是」/「否」（旧项目里已摆好的积木）
   * 另外兼容 1/0、yes/no、on/off。识别不了时返回 dflt。
   */
  function parseBoolArg(v, dflt) {
    if (v == null || v === '') return dflt;
    if (v === true) return true;
    if (v === false) return false;
    const s = String(v).trim().toLowerCase();
    if (s === 'true' || s === '1' || s === 'yes' || s === 'y' || s === 'on' || s === '是') return true;
    if (s === 'false' || s === '0' || s === 'no' || s === 'n' || s === 'off' || s === '否') return false;
    return dflt;
  }

  class FileSaver {
    constructor() {
      this.loadedText = '';
      this.loadedJSON = {};
      this.loadedJSONMulti = false;  // 最近一次 JSON 加载是否为多选（多选时 loadedJSON 是数组）
      this.loadedArray = [];
      this.loadedCSV = '';
      this.loadedBinary = '';
      this.loadedDataURL = '';
      this.localStorageKey = 'filesaver_localstorage';
      this.loadedTextName = '';
      this.loadedJSONName = '';
      this.loadedArrayName = '';
      this.loadedCSVName = '';
      this.loadedBinaryName = '';
      this.loadedDataURLName = '';
      this.loadedLocalStorage = '';
      this.loadedLocalStorageKey = '';
      this.loadSuccess = false;   // 最近一次「加载并等待」是否成功（不会自动过期）
      this.loadCancelled = false; // 最近一次加载是否被「用户取消」（点了选择框的取消/关闭）
      this.lastMessage = '';      // 最近的提示信息（静默提示，不再弹窗）
    }

    getInfo() {
      const zh = isChinese();
      return {
        id: 'filesaver',
        name: 'File Saver',
        color1: '#4C97FF',
        menus: {
          BOOL: [
            { text: zh ? '是' : 'Yes', value: true },
            { text: zh ? '否' : 'No', value: false }
          ]
        },
        blocks: [
          {
            opcode: 'saveFile',
            blockType: Scratch.BlockType.COMMAND,
            text: zh ? '将文本[TEXT]保存为文件[FILENAME]' : 'save text [TEXT] to file [FILENAME]',
            arguments: {
              TEXT: { type: Scratch.ArgumentType.STRING, defaultValue: 'Hello world' },
              FILENAME: { type: Scratch.ArgumentType.STRING, defaultValue: 'hello.txt' }
            }
          },
          {
            opcode: 'loadFile',
            blockType: Scratch.BlockType.COMMAND,
            text: zh ? '加载文本文件（限定扩展名[EXTENSION]强制校验[FORCE]多选[MULTI]）并等待'
                     : 'load text file (extension [EXTENSION] force check [FORCE] multi [MULTI]) and wait',
            arguments: {
              EXTENSION: { type: Scratch.ArgumentType.STRING, defaultValue: '' },
              FORCE: { type: Scratch.ArgumentType.STRING, menu: 'BOOL', defaultValue: true },
              MULTI: { type: Scratch.ArgumentType.STRING, menu: 'BOOL', defaultValue: false }
            }
          },
          {
            opcode: 'getLoadedText',
            blockType: Scratch.BlockType.REPORTER,
            text: zh ? '加载的文件文本' : 'loaded file text'
          },
          {
            opcode: 'getLoadedTextName',
            blockType: Scratch.BlockType.REPORTER,
            text: zh ? '加载的文本文件名' : 'loaded text file name'
          },
          '---',
          {
            opcode: 'saveJSON',
            blockType: Scratch.BlockType.COMMAND,
            text: zh ? '将 JSON [TEXT]保存为文件[FILENAME]' : 'save JSON [TEXT] to file [FILENAME]',
            arguments: {
              TEXT: { type: Scratch.ArgumentType.STRING, defaultValue: '{"name":"Siah"}' },
              FILENAME: { type: Scratch.ArgumentType.STRING, defaultValue: 'data.json' }
            }
          },
          {
            opcode: 'loadJSONFile',
            blockType: Scratch.BlockType.COMMAND,
            text: zh ? '加载 JSON 文件（多选[MULTI]）并等待' : 'load JSON file (multi [MULTI]) and wait',
            arguments: {
              MULTI: { type: Scratch.ArgumentType.STRING, menu: 'BOOL', defaultValue: false }
            }
          },
          {
            opcode: 'getLoadedJSON',
            blockType: Scratch.BlockType.REPORTER,
            text: zh ? '加载的 JSON 文本' : 'loaded JSON text'
          },
          {
            opcode: 'getKeyFromJSON',
            blockType: Scratch.BlockType.REPORTER,
            text: zh ? '加载的 JSON 中键[KEY]的值' : 'value of key [KEY] in loaded JSON',
            arguments: {
              KEY: { type: Scratch.ArgumentType.STRING, defaultValue: 'name' }
            }
          },
          {
            opcode: 'getLoadedJSONName',
            blockType: Scratch.BlockType.REPORTER,
            text: zh ? '加载的 JSON 文件名' : 'loaded JSON file name'
          },
          '---',
          {
            opcode: 'saveArray',
            blockType: Scratch.BlockType.COMMAND,
            text: zh ? '将数组[TEXT]保存为 JSON 文件[FILENAME]' : 'save array [TEXT] to JSON file [FILENAME]',
            arguments: {
              TEXT: { type: Scratch.ArgumentType.STRING, defaultValue: '["a","b","c"]' },
              FILENAME: { type: Scratch.ArgumentType.STRING, defaultValue: 'array.json' }
            }
          },
          {
            opcode: 'loadArrayFile',
            blockType: Scratch.BlockType.COMMAND,
            text: zh ? '加载 JSON 数组文件（多选[MULTI]）并等待' : 'load JSON array file (multi [MULTI]) and wait',
            arguments: {
              MULTI: { type: Scratch.ArgumentType.STRING, menu: 'BOOL', defaultValue: false }
            }
          },
          {
            opcode: 'getLoadedArray',
            blockType: Scratch.BlockType.REPORTER,
            text: zh ? '加载的数组文本' : 'loaded array text'
          },
          {
            opcode: 'getArrayValue',
            blockType: Scratch.BlockType.REPORTER,
            text: zh ? '加载数组中索引[INDEX]处的值' : 'value at index [INDEX] in loaded array',
            arguments: {
              INDEX: { type: Scratch.ArgumentType.NUMBER, defaultValue: 0 }
            }
          },
          {
            opcode: 'getLoadedArrayName',
            blockType: Scratch.BlockType.REPORTER,
            text: zh ? '加载的数组文件名' : 'loaded array file name'
          },
          '---',
          {
            opcode: 'saveCSV',
            blockType: Scratch.BlockType.COMMAND,
            text: zh ? '将 CSV [TEXT]保存为文件[FILENAME]' : 'save CSV [TEXT] to file [FILENAME]',
            arguments: {
              TEXT: { type: Scratch.ArgumentType.STRING, defaultValue: 'a,b,c\n1,2,3' },
              FILENAME: { type: Scratch.ArgumentType.STRING, defaultValue: 'data.csv' }
            }
          },
          {
            opcode: 'loadCSVFile',
            blockType: Scratch.BlockType.COMMAND,
            text: zh ? '加载 CSV 文件（多选[MULTI]）并等待' : 'load CSV file (multi [MULTI]) and wait',
            arguments: {
              MULTI: { type: Scratch.ArgumentType.STRING, menu: 'BOOL', defaultValue: false }
            }
          },
          {
            opcode: 'getLoadedCSV',
            blockType: Scratch.BlockType.REPORTER,
            text: zh ? '加载 CSV 文本' : 'loaded CSV text'
          },
          {
            opcode: 'getLoadedCSVName',
            blockType: Scratch.BlockType.REPORTER,
            text: zh ? '加载的 CSV 文件名' : 'loaded CSV file name'
          },
          '---',
          {
            opcode: 'saveBinary',
            blockType: Scratch.BlockType.COMMAND,
            text: zh ? '将 base64 [TEXT]保存为文件[FILENAME]' : 'save base64 [TEXT] to file [FILENAME]',
            arguments: {
              TEXT: { type: Scratch.ArgumentType.STRING, defaultValue: 'SGVsbG8=' },
              FILENAME: { type: Scratch.ArgumentType.STRING, defaultValue: 'file.bin' }
            }
          },
          {
            opcode: 'loadBinaryFile',
            blockType: Scratch.BlockType.COMMAND,
            text: zh ? '加载文件（base64）（限定扩展名[EXTENSION]强制校验[FORCE]多选[MULTI]）并等待'
                     : 'load file (base64) (extension [EXTENSION] force check [FORCE] multi [MULTI]) and wait',
            arguments: {
              EXTENSION: { type: Scratch.ArgumentType.STRING, defaultValue: '' },
              FORCE: { type: Scratch.ArgumentType.STRING, menu: 'BOOL', defaultValue: true },
              MULTI: { type: Scratch.ArgumentType.STRING, menu: 'BOOL', defaultValue: false }
            }
          },
          {
            opcode: 'getLoadedBinary',
            blockType: Scratch.BlockType.REPORTER,
            text: zh ? '加载 base64' : 'loaded base64'
          },
          {
            opcode: 'getLoadedBinaryName',
            blockType: Scratch.BlockType.REPORTER,
            text: zh ? '加载的二进制文件名' : 'loaded binary file name'
          },
          '---',
          {
            opcode: 'saveDataURL',
            blockType: Scratch.BlockType.COMMAND,
            text: zh ? '将 data:URL [DATAURL]保存为文件[FILENAME]' : 'save data:URL [DATAURL] to file [FILENAME]',
            arguments: {
              DATAURL: { type: Scratch.ArgumentType.STRING, defaultValue: 'data:text/plain;base64,SGVsbG8=' },
              FILENAME: { type: Scratch.ArgumentType.STRING, defaultValue: 'file.txt' }
            }
          },
          {
            opcode: 'loadDataURLFile',
            blockType: Scratch.BlockType.COMMAND,
            text: zh ? '加载文件（data:URL）（限定扩展名[EXTENSION]强制校验[FORCE]多选[MULTI]）并等待'
                     : 'load file (data:URL) (extension [EXTENSION] force check [FORCE] multi [MULTI]) and wait',
            arguments: {
              EXTENSION: { type: Scratch.ArgumentType.STRING, defaultValue: '' },
              FORCE: { type: Scratch.ArgumentType.STRING, menu: 'BOOL', defaultValue: true },
              MULTI: { type: Scratch.ArgumentType.STRING, menu: 'BOOL', defaultValue: false }
            }
          },
          {
            opcode: 'getLoadedDataURL',
            blockType: Scratch.BlockType.REPORTER,
            text: zh ? '加载的 data:URL' : 'loaded data:URL'
          },
          {
            opcode: 'getLoadedDataURLName',
            blockType: Scratch.BlockType.REPORTER,
            text: zh ? '加载的 data:URL 文件名' : 'loaded data:URL file name'
          },
          '---',
          {
            opcode: 'saveToLocalStorage',
            blockType: Scratch.BlockType.COMMAND,
            text: zh ? '将文本[TEXT]保存到本地存储键[KEY]' : 'save text [TEXT] to local storage key [KEY]',
            arguments: {
              TEXT: { type: Scratch.ArgumentType.STRING, defaultValue: 'Hello world' },
              KEY: { type: Scratch.ArgumentType.STRING, defaultValue: 'mydata' }
            }
          },
          {
            opcode: 'loadFromLocalStorage',
            blockType: Scratch.BlockType.COMMAND,
            text: zh ? '从本地存储键[KEY]加载文本' : 'load text from local storage key [KEY]',
            arguments: {
              KEY: { type: Scratch.ArgumentType.STRING, defaultValue: 'mydata' }
            }
          },
          {
            opcode: 'getLoadedLocalStorage',
            blockType: Scratch.BlockType.REPORTER,
            text: zh ? '加载本地存储文本' : 'loaded local storage text'
          },
          '---',
          {
            opcode: 'isLoadSuccess',
            blockType: Scratch.BlockType.BOOLEAN,
            text: zh ? '文件成功加载？' : 'file loaded successfully?'
          },
          {
            opcode: 'isUserCancelled',
            blockType: Scratch.BlockType.BOOLEAN,
            text: zh ? '用户取消？' : 'user cancelled?'
          },
          {
            opcode: 'getLastMessage',
            blockType: Scratch.BlockType.REPORTER,
            text: zh ? '最近的提示信息' : 'last message'
          },
          '---',
          {
            opcode: 'info',
            blockType: Scratch.BlockType.LABEL,
            text: zh ? '（注意：必须在非沙盒环境下运行）' : '(note: must run in an unsandboxed environment)'
          }
        ]
      };
    }

    /**
     * 静默提示：不弹窗，只把信息记到 lastMessage 并输出到控制台。
     * 脚本可用「最近的提示信息」积木取回内容。
     */
    _notify(msg) {
      const text = String(msg == null ? '' : msg);
      this.lastMessage = text;
      if (typeof console !== 'undefined' && console && typeof console.warn === 'function') {
        console.warn('[File Saver] ' + text);
      }
    }

    getLastMessage() {
      return this.lastMessage || '';
    }

    saveFile(args) {
      const blob = new Blob([args.TEXT], { type: 'text/plain' });
      this.downloadBlob(blob, args.FILENAME);
    }

    loadFile(args) {
      const multi = this.parseMulti(args && args.MULTI);
      return this.loadFileWithCallback('.txt', args && args.EXTENSION, (results) => {
        // 多选时每个文件的内容与文件名各占一行
        // 文件内部自带的换行转义成字面量 "\n"，保证「每行一个文件」
        this.loadedText = results.map(r => multi ? this.escapeNewlines(r.data) : r.data).join('\n');
        this.loadedTextName = results.map(r => multi ? this.escapeNewlines(r.name) : r.name).join('\n');
      }, false, false, this.parseForce(args && args.FORCE), multi);
    }

    getLoadedText() {
      return this.loadedText;
    }

    getLoadedTextName() {
      return this.loadedTextName || '';
    }

    saveJSON(args) {
      try {
        const json = JSON.stringify(JSON.parse(args.TEXT), null, 2);
        const blob = new Blob([json], { type: 'application/json' });
        this.downloadBlob(blob, args.FILENAME);
      } catch {
        this._notify(t('无效的 JSON，无法保存', 'invalid JSON, cannot save'));
      }
    }

    loadJSONFile(args) {
      const multi = this.parseMulti(args && args.MULTI);
      return this.loadFileWithCallback('.json', '', (results) => {
        const parsed = [];
        for (const r of results) {
          try {
            parsed.push(JSON.parse(r.data));
          } catch {
            this._notify(t('JSON 解析失败：', 'JSON parse failed: ') + r.name);
            this.loadedJSON = {};
            this.loadedJSONMulti = false;
            return false;
          }
        }
        // 解析全部成功后才写入文件名，避免失败时残留这次的文件名
        this.loadedJSONName = results.map(r => multi ? this.escapeNewlines(r.name) : r.name).join('\n');
        // 单选时保持原样（一个对象）；多选时把每个文件的对象放进一个数组
        this.loadedJSON = (multi && parsed.length > 1) ? parsed : parsed[0];
        this.loadedJSONMulti = !!(multi && parsed.length > 1);
        return true;
      }, false, false, true, multi);
    }

    getLoadedJSON() {
      return JSON.stringify(this.loadedJSON);
    }

    getKeyFromJSON(args) {
      // 统一的值格式化：对象/数组序列化成 JSON 字符串（否则会变成 "[object Object]"）
      const fmt = (v) => {
        if (v == null) return '';
        if (typeof v === 'object') {
          try { return JSON.stringify(v); } catch { return String(v); }
        }
        return String(v);
      };
      // 多选时每个文件一行，值内的换行转义成字面量 "\n"，保证「每行一个文件」
      if (this.loadedJSONMulti && Array.isArray(this.loadedJSON)) {
        return this.loadedJSON.map(o => {
          const v = (o && typeof o === 'object') ? o[args && args.KEY] : undefined;
          return this.escapeNewlines(fmt(v));
        }).join('\n');
      }
      return fmt(this.loadedJSON ? this.loadedJSON[args && args.KEY] : '');
    }

    getLoadedJSONName() {
      return this.loadedJSONName || '';
    }

    saveArray(args) {
      try {
        const arr = JSON.parse(args.TEXT);
        if (!Array.isArray(arr)) throw new Error();
        const blob = new Blob([JSON.stringify(arr, null, 2)], { type: 'application/json' });
        this.downloadBlob(blob, args.FILENAME);
      } catch {
        this._notify(t('无效的 JSON 数组，无法保存', 'invalid JSON array, cannot save'));
      }
    }

    loadArrayFile(args) {
      const multi = this.parseMulti(args && args.MULTI);
      return this.loadFileWithCallback('.json', '', (results) => {
        const merged = [];
        for (const r of results) {
          let arr;
          try {
            arr = JSON.parse(r.data);
          } catch {
            this._notify(t('JSON 解析失败：', 'JSON parse failed: ') + r.name);
            this.loadedArray = [];
            return false;
          }
          if (!Array.isArray(arr)) {
            this._notify(t('JSON 不是数组：', 'JSON is not an array: ') + r.name);
            this.loadedArray = [];
            return false;
          }
          // 多选时把所有文件的数组拼接成一个
          // 注意：不能用 merged.push(...arr)，元素过多（数百万级）会触发调用栈上限 RangeError，
          // 且该异常会被上层 catch 静默吞掉，用户只会看到加载失败却查不到原因
          for (const item of arr) merged.push(item);
        }
        // 解析全部成功后才写入文件名，避免失败时残留这次的文件名
        this.loadedArrayName = results.map(r => multi ? this.escapeNewlines(r.name) : r.name).join('\n');
        this.loadedArray = merged;
        return true;
      }, false, false, true, multi);
    }

    getLoadedArray() {
      return JSON.stringify(this.loadedArray);
    }

    getArrayValue(args) {
      const i = Math.floor(args.INDEX);
      return this.loadedArray[i] ?? '';
    }

    getLoadedArrayName() {
      return this.loadedArrayName || '';
    }

    saveCSV(args) {
      const blob = new Blob([args.TEXT], { type: 'text/csv' });
      this.downloadBlob(blob, args.FILENAME);
    }

    loadCSVFile(args) {
      const multi = this.parseMulti(args && args.MULTI);
      return this.loadFileWithCallback('.csv', '', (results) => {
        // 多选时文件内部自带的换行转义成字面量 "\n"，保证「每行一个文件」
        this.loadedCSV = results.map(r => multi ? this.escapeNewlines(r.data) : r.data).join('\n');
        this.loadedCSVName = results.map(r => multi ? this.escapeNewlines(r.name) : r.name).join('\n');
      }, false, false, true, multi);
    }

    getLoadedCSV() {
      return this.loadedCSV;
    }

    getLoadedCSVName() {
      return this.loadedCSVName || '';
    }

    saveBinary(args) {
      try {
        const binaryString = atob(args.TEXT);
        const len = binaryString.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }
        const blob = new Blob([bytes], { type: 'application/octet-stream' });
        this.downloadBlob(blob, args.FILENAME);
      } catch {
        this._notify(t('无效的 base64 字符串，无法保存', 'invalid base64 string, cannot save'));
      }
    }

    loadBinaryFile(args) {
      const multi = this.parseMulti(args && args.MULTI);
      return this.loadFileWithCallback('', args && args.EXTENSION, (results) => {
        this.loadedBinaryName = results.map(r => multi ? this.escapeNewlines(r.name) : r.name).join('\n');
        this.loadedBinary = results.map(r => this.binaryStringToBase64(r.data)).join('\n');
      }, true, false, this.parseForce(args && args.FORCE), multi);
    }

    /**
     * 二进制字符串 → base64。
     * 分块编码时块长必须是 3 的倍数：3 字节恰好编码成 4 个 base64 字符，
     * 这样分块边界不会落在编码单元中间，拼接结果与整体编码完全一致。
     * （32768 不是 3 的倍数，会导致每个分块各自补 "=" 而拼出错误结果。）
     */
    binaryStringToBase64(binary) {
      const str = String(binary == null ? '' : binary);
      const CHUNK = 0x7E00;                    // 32256 = 3 × 10752
      let result = '';
      for (let i = 0; i < str.length; i += CHUNK) {
        result += btoa(str.substring(i, i + CHUNK));
      }
      return result;
    }

    /**
     * ArrayBuffer → 二进制字符串，分块用 String.fromCharCode 避免超大数组触发调用栈上限。
     */
    arrayBufferToBinaryString(buffer) {
      const bytes = new Uint8Array(buffer);
      const CHUNK = 0x7E00;                    // 32256
      let result = '';
      for (let i = 0; i < bytes.length; i += CHUNK) {
        result += String.fromCharCode.apply(null, bytes.subarray(i, i + CHUNK));
      }
      return result;
    }

    getLoadedBinary() {
      return this.loadedBinary;
    }

    getLoadedBinaryName() {
      return this.loadedBinaryName || '';
    }

    saveDataURL(args) {
      return new Promise((resolve) => {
        let dataURL;
        try {
          dataURL = String(args.DATAURL == null ? '' : args.DATAURL);
        } catch {
          this._notify(t('无效的 data:URL，无法保存', 'invalid data:URL, cannot save'));
          resolve();
          return;
        }
        fetch(dataURL)
          .then(res => {
            if (!res.ok) throw new Error('bad status');
            return res.blob();
          })
          .then(blob => {
            this.downloadBlob(blob, args.FILENAME);
            resolve();
          })
          .catch(() => {
            this._notify(t('无效的 data:URL，无法保存', 'invalid data:URL, cannot save'));
            resolve();
          });
      });
    }

    loadDataURLFile(args) {
      const multi = this.parseMulti(args && args.MULTI);
      return this.loadFileWithCallback('', args && args.EXTENSION, (results) => {
        this.loadedDataURL = results.map(r => r.data).join('\n');
        this.loadedDataURLName = results.map(r => multi ? this.escapeNewlines(r.name) : r.name).join('\n');
      }, false, true, this.parseForce(args && args.FORCE), multi);
    }

    getLoadedDataURL() {
      return this.loadedDataURL || '';
    }

    getLoadedDataURLName() {
      return this.loadedDataURLName || '';
    }

    saveToLocalStorage(args) {
      try {
        localStorage.setItem(args.KEY, args.TEXT);
      } catch {
        this._notify(t('本地存储保存失败', 'failed to save to local storage'));
      }
    }

    /** localStorage 是同步 API，本来就「等」，只需记录成功与否（不存在取消这回事） */
    loadFromLocalStorage(args) {
      try {
        const raw = localStorage.getItem(args.KEY);
        if (raw === null) {
          // 键不存在：视为加载失败，不能算「成功」
          this.loadedLocalStorage = '';
          this.loadedLocalStorageKey = '';
          this.loadSuccess = false;
          this.loadCancelled = false;
          return;
        }
        this.loadedLocalStorage = raw;
        this.loadedLocalStorageKey = args.KEY;
        this.loadSuccess = true;
      } catch {
        this._notify(t('本地存储读取失败', 'failed to read from local storage'));
        this.loadedLocalStorage = '';
        this.loadedLocalStorageKey = '';
        this.loadSuccess = false;
      }
      this.loadCancelled = false;
    }

    getLoadedLocalStorage() {
      return this.loadedLocalStorage || '';
    }

    /**
     * 最近一次「加载并等待」是否成功。
     * 与旧的「文件加载完成？」不同：这个值不会 2 秒后自动过期，
     * 因为加载积木已经会等待了，不需要用过期标志去判断“刚加载完”。
     * 结果：加载成功 → 真；用户取消 / 扩展名不符 / 读取或解析失败 → 假。
     */
    isLoadSuccess() {
      return !!this.loadSuccess;
    }

    /**
     * 最近一次加载是否被用户取消。
     * 只在「用户主动放弃选择」时为真：点了选择框的取消/关闭，或按了 Esc。
     * 扩展名不符、读取失败、JSON 解析失败等属于失败但「不是取消」，这里返回假。
     *
     * 与「文件成功加载？」的关系：
     *   成功      → 成功=真，取消=假
     *   用户取消  → 成功=假，取消=真
     *   其他失败  → 成功=假，取消=假
     */
    isUserCancelled() {
      return !!this.loadCancelled;
    }

    downloadBlob(blob, filename) {
      // 保存类积木是普通命令积木，抛错会直接中断脚本；这里全程兜住，
      // 失败时只记一条静默提示（打包作品里 DOM 被裁剪、blob URL 被禁用等情况）。
      let url = null;
      try {
        url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.style.display = 'none';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        // 浏览器实际发起下载是异步的，立即 revoke 会导致
        // 部分浏览器（尤其 Firefox）取不到数据、下载 0 字节。
        // 延迟释放，此时下载早已开始。
        setTimeout(() => URL.revokeObjectURL(url), 10000);
        url = null; // 交给定时器负责释放
      } catch (e) {
        if (url) {
          try { URL.revokeObjectURL(url); } catch (e2) { /* ignore */ }
        }
        this._notify(t('文件保存失败', 'failed to save file'));
      }
    }

    /**
     * 生成文件选择框的 accept。
     *
     * @param {string} defaultAccept 该积木默认的类型，如 '.txt'
     * @param {string} extension     用户在积木里填写的限定扩展名
     * @returns {string} 如 '.jpg,.png'；不限制时返回 defaultAccept
     */
    buildAccept(defaultAccept, extension) {
      const exts = this.parseExtensions(extension);
      if (exts.length === 0) return defaultAccept || '';
      return exts.map(e => '.' + e).join(',');
    }

    /**
     * 把文本里的真实换行符替换成字面量 "\n"（反斜杠 + n 两个字符）。
     *
     * 用途：多选加载时，若一个文件内部本来带换行，拼接后就会占多行，
     * 导致「每行一个文件」的对应关系被破坏。把换行转义成 "\n" 后，
     * 每个文件的内容就严格只占一行，行数 = 文件数。
     *
     * 同时处理 Windows 的 \r\n 与旧 Mac 的 \r，统一转成 \n。
     */
    escapeNewlines(text) {
      return String(text == null ? '' : text)
        .replace(/\r\n/g, '\\n')
        .replace(/\r/g, '\\n')
        .replace(/\n/g, '\\n');
    }

    /**
     * 解析用户填写的限定扩展名，返回小写的扩展名数组（不含点）。
     *
     * 规则：
     *   - 空字符串                  → []，表示不限制
     *   - 含 ","                    → 按逗号拆成多个扩展名，如 'jpg,png' → ['jpg','png']
     *   - 每个片段先去掉首尾空格    → 'jpg , png' → ['jpg','png']
     *   - 不再要求必须带 "."        → 'jpg' 与 '.jpg' 都得到 'jpg'
     *   - 带点的取最后一个点之后    → 'a.b.txt' → 'txt'
     *   - 自动去重、丢弃空片段
     */
    parseExtensions(extension) {
      const str = String(extension == null ? '' : extension).trim();
      if (str === '') return [];
      const out = [];
      for (const raw of str.split(',')) {
        const part = String(raw).trim();          // 去掉 "," 前后的空格
        if (part === '') continue;
        // 不再要求带点：无点则整段就是扩展名
        const idx = part.lastIndexOf('.');
        const ext = (idx >= 0 ? part.slice(idx + 1) : part).trim().toLowerCase();
        if (ext && !out.includes(ext)) out.push(ext);   // 去重
      }
      return out;
    }

    /**
     * 解析「强制校验」下拉（是 / 否，value 为 true / false）。
     * 缺省按「是」，这样老项目里没有这个参数的积木不会改变行为。
     */
    parseForce(force) {
      return parseBoolArg(force, true);
    }

    /**
     * 解析「多选」下拉（是 / 否，value 为 true / false）。
     * 缺省按「否」，这样老项目里没有这个参数的积木不会改变行为。
     */
    parseMulti(multi) {
      return parseBoolArg(multi, false);
    }

    /**
     * 读取单个文件为 Promise（文本 / 二进制字符串 / data:URL）。
     * 失败时 reject，并在错误对象上挂 fileName 便于提示。
     */
    readFileAs(file, isBinary, returnDataURL) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (event) => {
          let result = event.target.result;
          // readAsBinaryString 已废弃，改用 ArrayBuffer；这里转回二进制字符串以兼容后续逻辑
          if (isBinary && result instanceof ArrayBuffer) {
            result = this.arrayBufferToBinaryString(result);
          }
          resolve(result);
        };
        reader.onerror = () => {
          const err = new Error('读取文件失败');
          err.fileName = file.name;
          reject(err);
        };
        if (returnDataURL) {
          reader.readAsDataURL(file);
        } else if (isBinary) {
          reader.readAsArrayBuffer(file);
        } else {
          reader.readAsText(file);
        }
      });
    }

    /**
     * 打开文件选择框并读取内容，返回 Promise。
     *
     * Scratch 扩展里方法返回 Promise 时，运行时会「等待」其 resolve 后才继续执行脚本，
     * 因此这些加载积木虽然仍是命令积木，效果就是「加载……并等待」。
     *
     * 关键：必须保证 Promise 一定 settle，否则选择框异常时脚本会永远卡住。
     *   - 正常选择并读完                      → resolve(true)
     *   - 用户取消（input 的 cancel 事件）    → resolve(false)（标记为取消）
     *   - 不支持 cancel 事件的老浏览器        → 用「窗口失焦后重新获得焦点」兜底判定已取消
     *   - 扩展名不符 / 读取失败 / 解析失败    → resolve(false)
     *   - 选择框始终没弹出（如沙盒拦截）      → 10 分钟安全网兜底，按「其他失败」放行
     * 永不 reject：避免报错中断脚本，改由「文件成功加载？」积木查询结果。
     *
     * @param {string}   accept        该积木默认的 accept，如 '.txt'
     * @param {string}   extension     用户填写的限定扩展名
     * @param {Function} callback      (results) => boolean，results 为 [{name, data}] 数组（按选择顺序），
     *                                 返回 false 表示处理失败
     * @param {boolean}  isBinary      是否按二进制字符串读取
     * @param {boolean}  returnDataURL 是否读取为 data:URL
     * @param {boolean}  force         是否强制校验扩展名（默认 true）
     *                                 true  = 选中后校验，不符则提示并撤回
     *                                 false = 只把 accept 当选择框的筛选提示，不做检测与撤回
     * @param {boolean}  multi         是否允许多选（默认 false）
     *                                 true  = 选择框可框选多个文件，逐个校验并读取
     * @returns {Promise<boolean>} 是否加载成功
     */
    loadFileWithCallback(accept, extension, callback, isBinary = false, returnDataURL = false, force = true, multi = false) {
      return new Promise((resolve) => {
        let settled = false;
        let hangTimeout = null;   // 兜底安全网：防止选择框始终没弹出时脚本永远卡死

        // 每次开始新加载都先清掉上一次的结果，避免读到旧值
        // （否则加载失败时旧内容会残留，脚本可能把上一次的数据当成这次的结果）
        this.loadSuccess = false;
        this.loadCancelled = false;
        this.loadedText = '';
        this.loadedJSON = {};
        this.loadedJSONMulti = false;
        this.loadedArray = [];
        this.loadedCSV = '';
        this.loadedBinary = '';
        this.loadedDataURL = '';
        this.loadedTextName = '';
        this.loadedJSONName = '';
        this.loadedArrayName = '';
        this.loadedCSVName = '';
        this.loadedBinaryName = '';
        this.loadedDataURLName = '';

        let dialogOpened = false;   // 选择框是否已弹出
        let blurred = false;        // 弹出后窗口是否失焦（用于兜底判定）
        let selected = false;       // 是否已选中文件（选中后就该安心等读取，不能再判为取消）

        // 兜底：选择框弹出 → 窗口失焦 → 关掉后重新获得焦点，若 change 没触发则视为取消。
        // 注意：必须在定时器真正触发时再查一次 selected。
        // 因为选中大文件后 FileReader 可能要读好几秒，若在这期间贸然判为取消，
        // 会导致「文件其实读进来了，但 文件成功加载？ 却是 false」。
        const onBlur = () => {
          if (dialogOpened) blurred = true;
        };
        const onFocus = () => {
          if (!dialogOpened || !blurred || selected) return;
          setTimeout(() => {
            if (!selected) finish(false, true);
          }, 300);
        };

        /**
         * @param {boolean} ok        是否加载成功
         * @param {boolean} cancelled 是否属于「用户取消」（与扩展名不符、读取失败等区分开）
         */
        const finish = (ok, cancelled = false) => {
          if (settled) return;
          settled = true;
          if (hangTimeout) clearTimeout(hangTimeout);
          window.removeEventListener('focus', onFocus);
          window.removeEventListener('blur', onBlur);
          this.loadSuccess = !!ok;
          this.loadCancelled = !!cancelled;   // 供「用户取消？」积木查询
          resolve(!!ok);
        };

        let input;
        try {
          input = document.createElement('input');
          input.type = 'file';
          const finalAccept = this.buildAccept(accept, extension);
          if (finalAccept) input.accept = finalAccept;
          input.multiple = !!multi;   // 多选：允许在选择框里框选多个文件
        } catch (e) {
          finish(false);
          return;
        }

        // 现代浏览器（Chrome 113+ / Firefox 118+）在选择框被取消时触发 cancel 事件，
        // 交给它处理即可；焦点兜底只在「不支持 cancel 事件」的老浏览器启用，
        // 否则用户只是切走应用又切回来，就会被误判为「已取消」。
        const supportsCancel = ('oncancel' in input);
        if (supportsCancel) {
          input.addEventListener('cancel', () => finish(false, true));
        } else {
          window.addEventListener('blur', onBlur);
          window.addEventListener('focus', onFocus);
        }

        input.onchange = (e) => {
          const files = Array.prototype.slice.call(e.target.files || []);
          if (files.length === 0) {
            // change 触发却没拿到文件，按取消处理
            finish(false, true);
            return;
          }

          // 已经选中文件：此后只等 FileReader 的结果，禁用焦点兜底，避免误判为取消
          selected = true;

          const requiredExts = this.parseExtensions(extension);

          // 强制校验：accept 只是筛选提示，用户仍可切换到“所有文件”，
          // 所以选中后要再查一次；若积木上选了「强制校验 否」，则跳过这一步。
          // 多选时逐个校验，只要有任意一个不符就整批撤回。
          if (force && requiredExts.length) {
            const bad = [];
            for (const f of files) {
              const idx = f.name.lastIndexOf('.');
              const actualExt = idx > 0 ? f.name.slice(idx + 1).toLowerCase() : '';
              if (actualExt === '' || !requiredExts.includes(actualExt)) bad.push(f.name);
            }
            if (bad.length > 0) {
              this._notify(t('文件扩展名不符，只允许 ', 'file extension mismatch, only ') + requiredExts.map(e => '.' + e).join('、') + ' ' + t('文件：', 'files: ') + bad.join('、'));
              finish(false);
              return;
            }
          }

          // 逐个读取所有选中的文件。不使用 Promise.all 一票否决：
          // 先收集每个文件的读取结果，最后把「所有」失败的文件名列全再整批撤回，
          // 避免只提示第一个失败文件、其余失败信息丢失。
          Promise.all(files.map(f =>
            this.readFileAs(f, isBinary, returnDataURL)
              .then(data => ({ ok: true, name: f.name, data: data }))
              .catch(() => ({ ok: false, name: f.name }))
          )).then(outcomes => {
            const failedNames = outcomes.filter(o => !o.ok).map(o => o.name);
            if (failedNames.length > 0) {
              this._notify(t('读取文件失败：', 'failed to read file: ') + failedNames.join('、'));
              finish(false);
              return;
            }
            const results = outcomes.map(o => ({ name: o.name, data: o.data }));
            let ok = true;
            try {
              ok = callback(results) !== false;
            } catch (err) {
              ok = false;
            }
            finish(ok);
          });
        };

        hangTimeout = setTimeout(() => {
          // 已选中文件（selected=true）说明正在等 FileReader 读取，
          // 超大文件读取完全可能超过 10 分钟，此时贸然判失败会复现
          // 「内容其实读进来了，但 文件成功加载？=假」的竞态，所以这种情况继续等。
          if (!settled && !selected) finish(false);   // 安全网：三个信号一个都没来时，按「其他失败」放行脚本
        }, 600000);

        try {
          input.click();
        } catch (e) {
          finish(false);
          return;
        }
        dialogOpened = true;
      });
    }

    info() {
    }
  }

  Scratch.extensions.register(new FileSaver());
})(Scratch);
