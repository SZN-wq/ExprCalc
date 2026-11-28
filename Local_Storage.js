(function(Scratch) {
  'use strict';

  // =====================================================================
  // 本地存储扩展（独立扩展，与 File Saver / File Type / showModal / 创建变量
  // 等所有现有扩展完全无关）：
  //   - 不 require / import 任何现有扩展，不读它们的 localStorage 键，
  //     不共享任何全局状态，数据库名与 id 都是本扩展独有的。
  //   - 不用 localStorage：它只有 5~10MB 配额，且是同步 API，
  //     写入大字符串会阻塞主线程甚至直接超限抛错，根本装不下 GB 级数据。
  //   - 用 IndexedDB：异步、容量按磁盘剩余空间分配（可达到数 GB），
  //     并且把每条数据切成固定大小的「块」存成独立记录。
  //
  // 为什么「分块」是 GB 级数据不崩溃的关键：
  //   1) 内存里只放「元信息索引」（每个键一条：长度 / 块数 / 命名空间），
  //      数据块永远留在 IndexedDB，不缓存在 JS 里 —— 内存占用与总数据量无关。
  //   2) 写入走「追加写入」，脚本每次只喂一小段；内部把它接到最后一块后面，
  //      按块切分后分批提交事务，批与批之间让出事件循环，不长时间卡住 UI。
  //      一次调用的内存 = 这次传入的那一小段 + 一个块，不随累计总量增长。
  //   3) 整值读取有硬上限（MAX_READ），超过就拒绝并提示改用「读取第 N 块」，
  //      绝不把 2GB 一次性读进内存。
  //   4) 删除 / 清空用 IndexedDB 原生 keyRange 批量删，不把记录读进内存。
  //   5) 所有操作返回 Promise 且**永不 reject**，失败只写静默提示；
  //      数据库打开也带超时兜底，任何环境异常都不会让脚本挂起或中断。
  //
  // 隔离方式：只由「设置命名空间」积木决定，不做项目指纹、页面地址、
  // 项目积木声明扫描等任何自动推断。默认档为空串，脚本开头放一个
  // 「设置命名空间 …」积木即可把不同作品 / 不同存档彻底分开。
  // =====================================================================

  // ===== 语言（中文 / English）=====
  // 与项目里其它扩展保持同一套判断：编辑器界面为简体/繁体中文时显示中文，
  // 其余一律英文。getInfo() 在切换语言时会被重新调用，所以每次都重读。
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

  /** 函数名用 tr 而不是 t：代码里有 for (const t of ...) 之类的循环变量会遮蔽 t。 */
  function tr(zh, en) {
    return isChinese() ? zh : en;
  }

  // ===== 存储结构与常量 =====
  // 数据库名带扩展专属前缀，与其它扩展 / 网页自身的库完全隔开。
  const DB_NAME = 'tw_localstorage_ext_v1';
  const DB_VERSION = 1;
  const STORE_CHUNKS = 'chunks';   // 无 keyPath，out-of-line key = 块 id
  const STORE_META = 'meta';       // 无 keyPath，out-of-line key = 键 id

  // 每块字符数。64K 字符 ≈ 128KB（UTF-16），2GB ≈ 3 万块，单条记录很小。
  const CHUNK_SIZE = 64 * 1024;
  // 每个事务最多写多少块。分批提交，避免一个巨型事务拖垮浏览器。
  const BATCH = 16;
  // 单次整值 / 范围读取的字符上限。超过一律拒绝，防止把 GB 级数据读进内存。
  const MAX_READ = 8 * 1024 * 1024;
  // 单次写入的字符上限，与 MAX_READ 对称。一次性塞大字符串会让整坨数据
  // 同时驻留内存（源字符串 + 拼接副本 + structured clone 临时副本），
  // 失去「内存有界」的保证；同步切片阶段还会长时间钉住主线程。
  // 超过就静默拒绝并提示改用「追加写入」分批喂，把坑在扩展层面拦住。
  const MAX_WRITE = 8 * 1024 * 1024;
  // 内存元信息索引上限。超出后停止预加载并提示，保证内存有界。
  const MAX_INDEX = 50000;
  // 数据库打开超时（毫秒）。防止 onblocked / 环境异常导致 Promise 永远不 settle。
  const OPEN_TIMEOUT = 10000;

  /**
   * 键 id 用 JSON 数组字符串，保证命名空间 / 键名里的任意字符（含分隔符、
   * 中文、引号）都不会造成前缀冲突：合法 JSON 数组一定以 ']' 结尾，
   * 所以 id + '#' 不可能是另一个 id 的前缀。
   */
  function idOf(ns, key) {
    return JSON.stringify([String(ns == null ? '' : ns), String(key == null ? '' : key)]);
  }

  /** 块序号补齐到 12 位，保证字符串字典序 = 数值序，方便 keyRange 范围查询。 */
  function chunkKey(id, i) {
    return id + '#' + String(i).padStart(12, '0');
  }

  /** 覆盖某个键全部块的范围。 */
  function chunkRange(id) {
    const lower = id + '#';
    return IDBKeyRange.bound(lower, lower + '\uffff');
  }

  /** 覆盖 [from, to] 这几块的范围。 */
  function chunkRangeBetween(id, from, to) {
    return IDBKeyRange.bound(chunkKey(id, from), chunkKey(id, to) + '\uffff');
  }

  /**
   * 数据块实际所在的「分区 id」。
   * 覆盖写入会把新块先落到独立临时分区，成功后只把 meta 里的 blockId
   * 指过去；老数据没有 blockId 字段，视为与键 id 相同（向后兼容）。
   */
  function blocksOf(m) {
    return m ? (m.blockId ? String(m.blockId) : m.id) : null;
  }

  /**
   * 生成唯一的临时分区 id。
   * 前缀用 '!'（0x21，字典序小于 '#'=0x23），所以临时块的 key 一定落在
   * chunkRange(id) 的 [id+'#', id+'#\uffff'] 之外 —— 删旧块绝不会误删临时块，
   * 反之亦然。
   */
  function tempBlockId(id, seq) {
    return id + '!t' + seq + '!' + Date.now().toString(36);
  }

  const num = (v, dflt) => {
    const n = Number(v);
    return isFinite(n) ? n : dflt;
  };

  class LocalStorageExtension {
    constructor() {
      this._namespace = '';        // 当前命名空间，空串 = 默认档（唯一隔离维度）
      this._index = new Map();     // 键 id -> { id, ns, key, length, chunks, updated }
      this._db = null;             // IDBDatabase
      this._dbOk = false;          // 数据库是否可用
      this._ready = false;         // 索引是否已加载完
      this._indexTruncated = false;
      this._lastOk = false;        // 上次「操作」是否成功（写 / 删 / 清空）
      this._readOk = false;        // 上次「读取」是否成功
      this._lastRead = '';         // 读取结果寄存器（供同步 reporter 取回）
      this._queue = Promise.resolve();  // 写操作串行链（见 _serialize）
      this._tmpSeq = 0;                // 临时分区序号，保证每次导入的临时 id 唯一
      this._orphans = [];              // 上次导入未走完、遗留下来的临时分区 id
      // 构造时就开始打开数据库并加载索引；公开积木会先 await 它。
      // catch 兜住一切，绝不产生未处理的 rejection。
      this._readyPromise = this._boot().catch(() => { this._ready = true; });
    }

    getInfo() {
      const zh = isChinese();
      return {
        id: 'localstorage',
        name: zh ? '本地存储' : 'Local Storage',
        color1: '#0FBD8C',
        color2: '#0B9E76',
        color3: '#087A5B',
        blocks: [
          // ---- 说明：放工具箱最开头 ----
          // 每个要点独立成一个 LABEL 项（每项一行、不含 \n），不依赖平台换行支持；
          // 段与段之间用 --- 分隔，保留「分段」结构。
          {
            opcode: 'namespaceLabel',
            blockType: Scratch.BlockType.LABEL,
            text: zh ? '当前命名空间：留空为默认档；' : 'current namespace: empty = default;',
            arguments: {}
          },
          {
            opcode: 'namespaceLabel2',
            blockType: Scratch.BlockType.LABEL,
            text: zh ? '用「设置命名空间」切换' : 'use "set namespace" to switch',
            arguments: {}
          },
          '---',
          {
            opcode: 'namespaceLabel3',
            blockType: Scratch.BlockType.LABEL,
            text: zh ? '重启后回到默认档' : 'resets to default on restart',
            arguments: {}
          },
          '---',
          // ---- 命名空间：唯一的隔离维度 ----
          {
            opcode: 'setNamespace',
            blockType: Scratch.BlockType.COMMAND,
            text: zh ? '设置命名空间 [NAMESPACE]' : 'set namespace [NAMESPACE]',
            arguments: {
              NAMESPACE: { type: Scratch.ArgumentType.STRING, defaultValue: '' }
            }
          },
          {
            opcode: 'getNamespace',
            blockType: Scratch.BlockType.REPORTER,
            text: zh ? '当前命名空间（空为默认档）' : 'current namespace (empty = default)',
            arguments: {}
          },
          {
            opcode: 'listNamespaces',
            blockType: Scratch.BlockType.REPORTER,
            text: zh ? '所有命名空间' : 'all namespaces',
            arguments: {}
          },
          {
            opcode: 'clearNamespace',
            blockType: Scratch.BlockType.COMMAND,
            text: zh ? '清空命名空间 [NAMESPACE] 并等待' : 'clear namespace [NAMESPACE] and wait',
            arguments: {
              NAMESPACE: { type: Scratch.ArgumentType.STRING, defaultValue: '' }
            }
          },
          '---',
          // ---- 写入 ----
          {
            opcode: 'writeValue',
            blockType: Scratch.BlockType.COMMAND,
            text: zh ? '将 [DATA] 写入键 [KEY] 并等待' : 'write [DATA] to key [KEY] and wait',
            arguments: {
              KEY:  { type: Scratch.ArgumentType.STRING, defaultValue: 'data' },
              DATA: { type: Scratch.ArgumentType.STRING, defaultValue: 'Hello world' }
            }
          },
          {
            // 与 writeValue 同为覆盖语义，但内部边切边写、逐批让出主线程，
            // 不受单次 8M 上限约束。适合「大字符串已经在手里」的场景。
            opcode: 'writeBigValue',
            blockType: Scratch.BlockType.COMMAND,
            text: zh ? '覆盖写入大数据 [DATA] 到键 [KEY] 并等待'
                     : 'overwrite key [KEY] with big [DATA] and wait',
            arguments: {
              KEY:  { type: Scratch.ArgumentType.STRING, defaultValue: 'data' },
              DATA: { type: Scratch.ArgumentType.STRING, defaultValue: 'Hello world' }
            }
          },
          {
            opcode: 'appendValue',
            blockType: Scratch.BlockType.COMMAND,
            // 流式入口：循环调用、每次喂一小段，就能累计到 GB 级而不涨内存
            text: zh ? '将 [DATA] 追加到键 [KEY] 并等待' : 'append [DATA] to key [KEY] and wait',
            arguments: {
              KEY:  { type: Scratch.ArgumentType.STRING, defaultValue: 'data' },
              DATA: { type: Scratch.ArgumentType.STRING, defaultValue: 'Hello' }
            }
          },
          {
            opcode: 'deleteValue',
            blockType: Scratch.BlockType.COMMAND,
            text: zh ? '删除键 [KEY] 并等待' : 'delete key [KEY] and wait',
            arguments: {
              KEY: { type: Scratch.ArgumentType.STRING, defaultValue: 'data' }
            }
          },
          '---',
          // ---- 读取（异步命令 + 同步结果寄存器）----
          {
            opcode: 'readValue',
            blockType: Scratch.BlockType.COMMAND,
            text: zh ? '读取键 [KEY] 并等待' : 'read key [KEY] and wait',
            arguments: {
              KEY: { type: Scratch.ArgumentType.STRING, defaultValue: 'data' }
            }
          },
          {
            opcode: 'readChunk',
            blockType: Scratch.BlockType.COMMAND,
            text: zh ? '读取键 [KEY] 的第 [INDEX] 块（从0开始）并等待'
                     : 'read chunk [INDEX] (0-based) of key [KEY] and wait',
            arguments: {
              KEY:   { type: Scratch.ArgumentType.STRING, defaultValue: 'data' },
              INDEX: { type: Scratch.ArgumentType.NUMBER, defaultValue: 0 }
            }
          },
          {
            opcode: 'getReadText',
            blockType: Scratch.BlockType.REPORTER,
            text: zh ? '读取的内容' : 'read text',
            arguments: {}
          },
          {
            opcode: 'isReadSuccess',
            blockType: Scratch.BlockType.BOOLEAN,
            text: zh ? '读取成功？' : 'read succeeded?',
            arguments: {}
          },
          '---',
          // ---- 元信息（同步，全部来自内存索引，不碰数据块）----
          {
            opcode: 'hasKey',
            blockType: Scratch.BlockType.BOOLEAN,
            text: zh ? '键 [KEY] 是否存在？' : 'does key [KEY] exist?',
            arguments: {
              KEY: { type: Scratch.ArgumentType.STRING, defaultValue: 'data' }
            }
          },
          {
            opcode: 'getValueLength',
            blockType: Scratch.BlockType.REPORTER,
            text: zh ? '键 [KEY] 的长度（字符）' : 'length of key [KEY] (characters)',
            arguments: {
              KEY: { type: Scratch.ArgumentType.STRING, defaultValue: 'data' }
            }
          },
          {
            opcode: 'listKeys',
            blockType: Scratch.BlockType.REPORTER,
            text: zh ? '当前命名空间的所有键名' : 'all keys in current namespace',
            arguments: {}
          },
          '---',
          {
            opcode: 'isLastOpSuccess',
            blockType: Scratch.BlockType.BOOLEAN,
            text: zh ? '上次操作成功？' : 'last operation succeeded?',
            arguments: {}
          },
          '---',
          {
            opcode: 'info',
            blockType: Scratch.BlockType.LABEL,
            text: zh ? '写入：单次上限 8M；' : 'write: caps at 8M per call;',
            arguments: {}
          },
          {
            opcode: 'info2',
            blockType: Scratch.BlockType.LABEL,
            text: zh ? '更大数据用「覆盖写入大数据」' : 'bigger: use "overwrite with big data"',
            arguments: {}
          },
          {
            opcode: 'info3',
            blockType: Scratch.BlockType.LABEL,
            text: zh ? '或循环「追加写入」分批喂' : 'or loop "append" in batches',
            arguments: {}
          },
          '---',
          {
            opcode: 'info4',
            blockType: Scratch.BlockType.LABEL,
            text: zh ? '读取：整读上限 8MB；' : 'read: full read caps at 8MB;',
            arguments: {}
          },
          {
            opcode: 'info5',
            blockType: Scratch.BlockType.LABEL,
            text: zh ? '更大请用「读取第N块」' : 'larger: use "read chunk"',
            arguments: {}
          }
        ]
      };
    }

    // ================= 环境与索引 =================

    /** 打开（或升级）数据库。永不 reject：任何失败都 resolve(null)。 */
    _openDB() {
      return new Promise((resolve) => {
        let settled = false;
        const done = (db) => { if (!settled) { settled = true; resolve(db); } };
        let idb = null;
        try {
          idb = (typeof indexedDB !== 'undefined') ? indexedDB : null;
          // IDBKeyRange 是范围删除 / 范围读取的基础，缺了就判为环境不可用
          if (typeof IDBKeyRange === 'undefined') idb = null;
        } catch (e) { idb = null; }   // 沙盒 iframe 的 opaque origin 会在这里抛 SecurityError
        if (!idb) { done(null); return; }

        const timer = setTimeout(() => done(null), OPEN_TIMEOUT);
        let req;
        try { req = idb.open(DB_NAME, DB_VERSION); } catch (e) { clearTimeout(timer); done(null); return; }
        req.onupgradeneeded = () => {
          try {
            const db = req.result;
            if (!db.objectStoreNames.contains(STORE_CHUNKS)) db.createObjectStore(STORE_CHUNKS);
            if (!db.objectStoreNames.contains(STORE_META)) db.createObjectStore(STORE_META);
          } catch (e) { /* 升级失败会在 onsuccess/onerror 里体现 */ }
        };
        req.onsuccess = () => { clearTimeout(timer); done(req.result || null); };
        req.onerror = () => { clearTimeout(timer); done(null); };
        req.onblocked = () => { clearTimeout(timer); done(null); };
      });
    }

    /**
     * 把一个 IndexedDB 事务包成 Promise。fn 内部只**同步**发起请求
     * （IndexedDB 事务在控制权交还事件循环后会自动提交，绝不能在 fn 里 await）。
     * 永不 reject：失败 resolve(false)。
     */
    _tx(storeNames, mode, fn) {
      return new Promise((resolve) => {
        const db = this._db;
        if (!db) { resolve(false); return; }
        let settled = false;
        const done = (ok) => { if (!settled) { settled = true; resolve(!!ok); } };
        let tx;
        try { tx = db.transaction(storeNames, mode); } catch (e) { done(false); return; }
        tx.oncomplete = () => done(true);
        tx.onerror = () => done(false);
        tx.onabort = () => done(false);
        try { fn(tx, done); } catch (e) {
          try { tx.abort(); } catch (e2) { /* ignore */ }
          done(false);
        }
      });
    }

    /** 启动时把 meta 一次性装进内存索引（每条只有几十字节，上限 MAX_INDEX 条）。 */
    _loadIndex() {
      return new Promise((resolve) => {
        const db = this._db;
        if (!db) { resolve(); return; }
        let tx, req;
        try {
          tx = db.transaction(STORE_META, 'readonly');
          req = tx.objectStore(STORE_META).openCursor();
        } catch (e) { resolve(); return; }
        let settled = false;
        let count = 0;
        const finish = () => { if (!settled) { settled = true; resolve(); } };
        req.onsuccess = (e) => {
          const c = e.target && e.target.result;
          if (!c || count >= MAX_INDEX) {
            if (c && count >= MAX_INDEX) this._indexTruncated = true;
            finish();
            return;
          }
          try {
            const m = c.value;
            // staging 记录是「上次导入没走完」留下的临时区，不是用户数据：
            // 不进索引、不进命名空间列表、也不占 MAX_INDEX 名额。
            if (m && m.staging === true) {
              if (m.id) this._orphans.push(m.id);
            } else if (m && m.id) {
              this._index.set(m.id, m);
              count++;
            }
          } catch (err) { /* 单条坏数据跳过 */ }
          c.continue();
        };
        req.onerror = finish;
        tx.onerror = finish;
        tx.onabort = finish;
      });
    }

    async _boot() {
      this._db = await this._openDB();
      this._dbOk = !!this._db;
      if (!this._dbOk) {
        // 不抛错：沙盒 iframe / 隐私模式 / 禁用 IndexedDB 时扩展仍正常注册，
        // 只是所有读写静默失败，积木不会变成失效块，脚本也不会中断。
        this._notify(tr('当前环境无法使用 IndexedDB：请勾选“无沙盒运行”，或改用支持本地存储的浏览器',
                        'IndexedDB is unavailable: enable "Run extension without sandbox" or use a browser that allows local storage'));
        this._ready = true;
        return;
      }
      try { await this._loadIndex(); } catch (e) { /* 索引加载失败只影响同步查询 */ }
      // 上次进程在「导入临时区」中途就没了，残留的临时块与 staging 记录
      // 在这里清掉。正式数据一直没被动过，所以清理纯属垃圾回收。
      try { await this._cleanupOrphans(); } catch (e) { /* 清理失败不影响启动 */ }
      this._ready = true;
      if (this._indexTruncated) {
        this._notify(tr('键数量超过索引上限 ' + MAX_INDEX + '，部分键未列入下拉与列表',
                        'key count exceeded the index limit of ' + MAX_INDEX + '; some keys are not listed'));
      }
    }

    /** 清理上次崩溃 / 中途失败遗留的临时分区（块 + staging 记录）。 */
    async _cleanupOrphans() {
      const ids = this._orphans.slice();
      this._orphans.length = 0;
      for (const tid of ids) {
        await this._tx([STORE_CHUNKS, STORE_META], 'readwrite', (tx) => {
          tx.objectStore(STORE_CHUNKS).delete(chunkRange(tid));
          tx.objectStore(STORE_META).delete(tid);
        });
        await this._yield();
      }
    }

    _ensureReady() { return this._readyPromise || Promise.resolve(); }

    /**
     * 把「写」操作串行化，保证同一时刻只有一个写在跑。
     *
     * 追加写入是「读最后一块 → 补齐 → 写新块 → 改 meta」的多步事务，
     * 中间有多个 await。Scratch 里两个角色脚本可能在同一帧并行调用同一个
     * 积木，若不串行，两次追加会读到同一个旧 meta、写出冲突的块序号，
     * 后一次覆盖前一次，数据悄悄丢失。串行链让每次追加都能看到前一次
     * 刚写完的结果。读操作不改动数据，无需进队列。
     *
     * 关键：链本身永不 reject —— 单个操作失败也不能把后面的操作全卡死。
     */
    _serialize(fn) {
      const run = this._queue.then(fn, fn);
      // 链本身永不 reject，单个操作失败不能把后面的操作全卡死
      this._queue = run.then(() => undefined, () => undefined);
      // 返回给积木的 Promise 也兜住异常：扩展约定「命令积木永不 reject」，
      // 抛错会中断脚本，所以这里转成静默提示 + resolve(false)
      return run.catch((err) => {
        try {
          this._notify(tr('操作失败：', 'operation failed: ') +
            (err && err.message ? err.message : String(err)));
        } catch (e) { /* ignore */ }
        return false;
      });
    }

    /** 让出一次宏任务，避免连续大批事务把主线程钉死。 */
    _yield() {
      return new Promise((resolve) => {
        if (typeof setTimeout === 'function') setTimeout(resolve, 0);
        else Promise.resolve().then(resolve);
      });
    }

    // ================= 静默提示 =================

    /** 静默提示：只写控制台，不弹窗。失败原因不向脚本暴露（用「上次操作成功？」判断成败）。 */
    _notify(msg) {
      const text = String(msg == null ? '' : msg);
      if (typeof console !== 'undefined' && console && typeof console.warn === 'function') {
        console.warn('[本地存储] ' + text);
      }
    }

    isLastOpSuccess() { return !!this._lastOk; }
    isReadSuccess() { return !!this._readOk; }

    /** 统一收口：设置操作结果 + 失败时给静默提示，返回可继续用的布尔。 */
    _result(ok, failMsg) {
      this._lastOk = !!ok;
      if (!ok && failMsg) this._notify(failMsg);
      return !!ok;
    }

    // ================= 参数解析 =================

    _keyOf(args) {
      return String(args == null || args.KEY == null ? '' : args.KEY);
    }

    _meta(ns, key) {
      return this._index.get(idOf(ns, key)) || null;
    }

    // ================= 命名空间（唯一隔离维度）=================

    _normalizeNs(v) {
      return String(v == null ? '' : v).trim();
    }

    setNamespace(args) {
      this._namespace = this._normalizeNs(args == null ? '' : args.NAMESPACE);
      // 纯内存切换，不做任何自动记忆 / 推断；重启后回到默认档，
      // 脚本开头放一个「设置命名空间」积木即可，符合「只以积木隔离」。
      this._result(true);
    }

    getNamespace() { return this._namespace; }

    /**
     * 所有命名空间 = 默认档（空串，恒在）+ 索引里所有含数据的档。
     * 直接从权威索引 _index 实时推导，不另存内存集合：
     *   - 默认档永远算一个，列表不会是空数组；
     *   - 只「设置」过但没写数据的档不会凭空出现，删光 / 清空后立刻消失，
     *     与「重启时从 meta 重建」的结果完全一致。
     */
    listNamespaces() {
      const set = new Set(['']);
      for (const m of this._index.values()) {
        if (m && m.ns) set.add(m.ns);
      }
      return Array.from(set).sort();
    }

    /** 清空某个命名空间下的所有键（块 + 元信息），逐个键用原生 keyRange 删。 */
    clearNamespace(args) {
      // 目标档来自参数，在调用瞬间解析并快照；与写操作串行，避免边删边写
      const ns = this._normalizeNs(args == null ? '' : args.NAMESPACE);
      return this._serialize(() => this._clearNamespaceImpl(ns));
    }

    async _clearNamespaceImpl(ns) {
      await this._ensureReady();
      if (!this._dbOk) return this._result(false, tr('存储不可用，无法清空命名空间', 'storage unavailable; could not clear namespace'));
      const doomed = [];
      for (const m of this._index.values()) {
        if (m && m.ns === ns) doomed.push(m);
      }
      if (doomed.length === 0) return this._result(true);
      let allOk = true;
      for (const m of doomed) {
        const ok = await this._tx([STORE_CHUNKS, STORE_META], 'readwrite', (tx) => {
          tx.objectStore(STORE_CHUNKS).delete(chunkRange(blocksOf(m)));
          tx.objectStore(STORE_META).delete(m.id);
        });
        if (!ok) { allOk = false; break; }
        this._index.delete(m.id);
        await this._yield();
      }
      return this._result(allOk, allOk ? '' : tr('清空命名空间失败', 'failed to clear namespace'));
    }

    // ================= 内部：块的读写 =================

    /** 读单个块，永不 reject；读不到返回 null。 */
    _getChunk(id, i) {
      return new Promise((resolve) => {
        const db = this._db;
        if (!db) { resolve(null); return; }
        let tx, req;
        try {
          tx = db.transaction(STORE_CHUNKS, 'readonly');
          req = tx.objectStore(STORE_CHUNKS).get(chunkKey(id, i));
        } catch (e) { resolve(null); return; }
        let settled = false;
        const done = (v) => { if (!settled) { settled = true; resolve(v); } };
        req.onsuccess = () => done(req.result == null ? null : String(req.result));
        req.onerror = () => done(null);
        tx.onabort = () => done(null);
      });
    }

    /**
     * 按范围读取若干块并按顺序拼成字符串。
     * 用游标逐块取（不 getAll 整个库），调用方已用 MAX_READ 限制总量。
     */
    _getChunks(id, from, to) {
      return new Promise((resolve) => {
        const db = this._db;
        if (!db || from > to) { resolve(null); return; }
        let tx, req;
        try {
          tx = db.transaction(STORE_CHUNKS, 'readonly');
          req = tx.objectStore(STORE_CHUNKS).openCursor(chunkRangeBetween(id, from, to));
        } catch (e) { resolve(null); return; }
        let settled = false;
        const parts = [];
        const done = (v) => { if (!settled) { settled = true; resolve(v); } };
        req.onsuccess = (e) => {
          const c = e.target && e.target.result;
          if (!c) { done(parts.join('')); return; }
          parts.push(c.value == null ? '' : String(c.value));
          c.continue();
        };
        req.onerror = () => done(null);
        tx.onerror = () => done(null);
        tx.onabort = () => done(null);
      });
    }

    /** 写入元信息（长度 / 块数），同时更新内存索引。 */
    _putMeta(m) {
      return this._tx([STORE_META], 'readwrite', (tx) => {
        tx.objectStore(STORE_META).put(m, m.id);
      });
    }

    /** 读一条 meta 记录（用于取回事先保存的期望大小）。 */
    _getMetaRecord(k) {
      return new Promise((resolve) => {
        const db = this._db;
        if (!db) { resolve(null); return; }
        let tx, req;
        try {
          tx = db.transaction(STORE_META, 'readonly');
          req = tx.objectStore(STORE_META).get(k);
        } catch (e) { resolve(null); return; }
        let settled = false;
        const done = (v) => { if (!settled) { settled = true; resolve(v); } };
        req.onsuccess = () => done(req.result || null);
        req.onerror = () => done(null);
        tx.onabort = () => done(null);
      });
    }

    /**
     * 校验临时分区：读回「事先保存的期望大小」，再用游标逐块统计实际
     * 字符数 / 块数 / 序号连续性。游标流式，内存里始终只有一块。
     * 返回 ok=false 时绝不覆盖。
     */
    async _verifyStage(tmpId) {
      const rec = await this._getMetaRecord(tmpId);
      if (!rec || rec.staging !== true) return { ok: false, expected: null, actual: 0 };
      const expected = rec.expected;
      const want = Math.ceil(expected / CHUNK_SIZE);
      const stat = await new Promise((resolve) => {
        const db = this._db;
        if (!db) { resolve(null); return; }
        let tx, req;
        try {
          tx = db.transaction(STORE_CHUNKS, 'readonly');
          req = tx.objectStore(STORE_CHUNKS).openCursor(chunkRange(tmpId));
        } catch (e) { resolve(null); return; }
        let settled = false;
        let actual = 0, count = 0, next = 0, sequential = true;
        const done = (v) => { if (!settled) { settled = true; resolve(v); } };
        req.onsuccess = (e) => {
          const c = e.target && e.target.result;
          if (!c) { done({ actual: actual, count: count, sequential: sequential }); return; }
          const k = String(c.key);
          const h = k.lastIndexOf('#');
          const idx = h >= 0 ? Number(k.slice(h + 1)) : NaN;
          if (!isFinite(idx) || idx !== next) sequential = false;
          next++;
          actual += (c.value == null ? 0 : String(c.value).length);
          count++;
          c.continue();
        };
        req.onerror = () => done(null);
        tx.onerror = () => done(null);
        tx.onabort = () => done(null);
      });
      if (!stat) return { ok: false, expected: expected, actual: 0 };
      return {
        ok: stat.actual === expected && stat.count === want && stat.sequential,
        expected: expected, actual: stat.actual,
        count: stat.count, want: want
      };
    }

    /** 丢弃临时分区：块 + staging 记录一起删，不影响正式数据。 */
    async _discardStage(tmpId) {
      await this._tx([STORE_CHUNKS, STORE_META], 'readwrite', (tx) => {
        tx.objectStore(STORE_CHUNKS).delete(chunkRange(tmpId));
        tx.objectStore(STORE_META).delete(tmpId);
      });
    }

    /**
     * 只有校验通过才会走到这里：一个事务里原子完成「meta 指针切换 +
     * 删除 staging 记录」。事务提交 = 新数据生效；事务失败 = 旧 meta
     * 原封不动。旧块在切换成功后才删，删失败只是残留垃圾，不影响正确性。
     */
    async _commitStage(id, tmpId, ns, key, expected, chunks, oldBlockId) {
      const m = {
        id: id, ns: ns, key: key, blockId: tmpId,
        length: expected, chunks: chunks, updated: Date.now()
      };
      const ok = await this._tx([STORE_META], 'readwrite', (tx) => {
        const st = tx.objectStore(STORE_META);
        st.put(m, id);
        st.delete(tmpId);
      });
      if (!ok) return null;
      this._index.set(id, m);
      if (oldBlockId && oldBlockId !== tmpId) {
        await this._tx([STORE_CHUNKS], 'readwrite', (tx) => {
          tx.objectStore(STORE_CHUNKS).delete(chunkRange(oldBlockId));
        });
      }
      return m;
    }

    /**
     * 覆盖写入的两阶段提交：
     *   ① 把「要导入文本的大小」先写进 staging 记录（持久化，不只是内存变量）
     *   ② 新数据全部导入独立临时分区，期间一行旧数据都不动
     *   ③ 读回期望大小，与临时分区里逐块统计出的实际大小比对
     *   ④ 只有完全相等才覆盖 —— 覆盖 = 一次原子 meta 指针切换
     * 任何一步失败或大小不等，都只丢弃临时区，原有数据原封不动。
     */
    async _stageOverwrite(ns, key, data) {
      const id = idOf(ns, key);
      const str = String(data == null ? '' : data);
      const expected = str.length;
      const wantChunks = Math.ceil(expected / CHUNK_SIZE);
      const tmpId = tempBlockId(id, ++this._tmpSeq);
      const oldMeta = this._meta(ns, key);
      const oldBlockId = oldMeta ? blocksOf(oldMeta) : id;

      // ① 先保存期望大小
      const staged = await this._tx([STORE_META], 'readwrite', (tx) => {
        tx.objectStore(STORE_META).put({
          id: tmpId, staging: true, expected: expected, chunks: wantChunks,
          forId: id, ns: ns, key: key, ts: Date.now()
        }, tmpId);
      });
      if (!staged) {
        return this._result(false, tr('写入失败：无法创建临时区，原有数据已保留',
                                      'write failed: could not create staging area; original data preserved'));
      }

      // ② 导入临时分区：边切边写、批间让出主线程，旧数据完全不动
      let importOk = true;
      for (let b = 0; b < wantChunks; b += BATCH) {
        const end = Math.min(b + BATCH, wantChunks);
        const batch = [];
        for (let i = b; i < end; i++) batch.push(str.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE));
        const ok = await this._tx([STORE_CHUNKS], 'readwrite', (tx) => {
          const st = tx.objectStore(STORE_CHUNKS);
          for (let j = 0; j < batch.length; j++) st.put(batch[j], chunkKey(tmpId, b + j));
        });
        if (!ok) { importOk = false; break; }
        batch.length = 0;
        await this._yield();
      }
      if (!importOk) {
        await this._discardStage(tmpId);
        return this._result(false, tr('导入未完成，未覆盖，原有数据已保留',
                                      'import did not complete; not overwritten, original data preserved'));
      }

      // ③ 读回校验：临时区实际大小必须等于事先保存的期望大小
      const v = await this._verifyStage(tmpId);
      if (!v.ok) {
        await this._discardStage(tmpId);
        const exp = v.expected == null ? expected : v.expected;
        return this._result(false, tr(
          '导入数据大小不符（实际 ' + v.actual + ' / 期望 ' + exp + ' 字符），未覆盖，原有数据已保留',
          'imported size mismatch (got ' + v.actual + ' / expected ' + exp + ' chars); not overwritten, original data preserved'));
      }

      // ④ 校验通过，才真正覆盖
      const m = await this._commitStage(id, tmpId, ns, key, expected, wantChunks, oldBlockId);
      if (!m) {
        await this._discardStage(tmpId);
        return this._result(false, tr('覆盖失败，未切换，原有数据已保留',
                                      'overwrite failed; not switched, original data preserved'));
      }
      return this._result(true);
    }

    /**
     * 写入 / 追加的核心。
     * append=true 时先把「最后一块」读出来（≤ CHUNK_SIZE），接到新数据前面，
     * 从那一块的序号开始重写 —— 这样块始终按 CHUNK_SIZE 对齐，空间不浪费，
     * 且内存里同时只有「最后一块 + 本次传入的这一小段」。
     */
    /**
     * 追加写入：把新数据接到当前分区末尾。
     * 覆盖写入不在这里 —— 它走 _stageOverwrite 的两阶段提交。
     * 块定位用 blocksOf(meta)：覆盖成功后 meta 会指向新的临时分区，
     * 追加必须跟着写到同一个分区，否则数据会分裂。
     */
    async _appendData(ns, key, data) {
      const id = idOf(ns, key);
      const str = String(data == null ? '' : data);

      if (str.length > MAX_WRITE) {
        return this._result(false, tr(
          '单次写入过大（' + str.length + ' 字符），上限 ' + MAX_WRITE + '，请循环使用「追加写入」分批喂',
          'single write too large (' + str.length + ' chars); limit is ' + MAX_WRITE +
            ', loop "append" in small pieces instead'));
      }

      const meta = this._meta(ns, key);
      const bid = meta ? blocksOf(meta) : id;
      let startIdx = 0;
      let carry = '';
      if (meta && meta.chunks > 0) {
        const lastIdx = meta.chunks - 1;
        const last = await this._getChunk(bid, lastIdx);
        if (last != null && last.length < CHUNK_SIZE) {
          carry = last;
          startIdx = lastIdx;         // 重写这一块：把它补满
        } else if (last != null) {
          startIdx = meta.chunks;     // 最后一块已写满，从新的一块开始
        } else {
          return this._result(false, tr('追加失败：读不到已有数据块', 'append failed: could not read existing chunk'));
        }
      }

      // 空追加也走完整流程，保证 append 到不存在的键会建出空值键
      const buf = carry + str;
      const pieces = [];
      for (let p = 0; p < buf.length; p += CHUNK_SIZE) {
        pieces.push(buf.slice(p, p + CHUNK_SIZE));
      }

      // 分批提交事务：每批 BATCH 块，批间让出事件循环
      for (let b = 0; b < pieces.length; b += BATCH) {
        const batch = pieces.slice(b, b + BATCH);
        const base = startIdx + b;
        const ok = await this._tx([STORE_CHUNKS], 'readwrite', (tx) => {
          const st = tx.objectStore(STORE_CHUNKS);
          for (let j = 0; j < batch.length; j++) st.put(batch[j], chunkKey(bid, base + j));
        });
        if (!ok) return this._result(false, tr('写入失败：存储空间可能不足', 'write failed: storage may be full'));
        await this._yield();
      }

      const newLength = (meta ? meta.length : 0) + str.length;
      const newChunks = startIdx + pieces.length;
      const m = {
        id: id, ns: ns, key: key, blockId: bid,
        length: newLength, chunks: newChunks, updated: Date.now()
      };
      const ok = await this._putMeta(m);
      if (!ok) return this._result(false, tr('写入失败：无法保存元信息', 'write failed: could not save metadata'));
      this._index.set(id, m);
      return this._result(true);
    }

    // 「覆盖写入大数据」与「写入」共用 _stageOverwrite 两阶段提交：
    // 区别只在前者跳过 MAX_WRITE 单次上限，两者都同样受失败还原保护。

    // ================= 写入积木 =================
    // 所有写操作都进 _serialize 串行链，并且「命名空间在积木被调用的瞬间
    // 就快照下来」：排队期间用户若切了档，这次操作仍然落在调用时的档上，
    // 不会出现「前半段写 A 档、后半段 prune B 档」的错位。

    writeValue(args) {
      const ns = this._namespace;
      return this._serialize(() => this._writeValueImpl(ns, args));
    }

    async _writeValueImpl(ns, args) {
      await this._ensureReady();
      const key = this._keyOf(args);
      if (key === '') return this._result(false, tr('键名不能为空', 'key cannot be empty'));
      if (!this._dbOk) return this._result(false, tr('存储不可用，无法写入', 'storage unavailable; could not write'));
      const data = args == null || args.DATA == null ? '' : args.DATA;
      const str = String(data);
      // 单次上限在此拦截：在建临时区之前拒绝，连 staging 记录都不写
      if (str.length > MAX_WRITE) {
        return this._result(false, tr(
          '单次写入过大（' + str.length + ' 字符），上限 ' + MAX_WRITE + '，请循环使用「追加写入」分批喂',
          'single write too large (' + str.length + ' chars); limit is ' + MAX_WRITE +
            ', loop "append" in small pieces instead'));
      }
      return this._stageOverwrite(ns, key, str);
    }

    writeBigValue(args) {
      const ns = this._namespace;
      return this._serialize(() => this._writeBigValueImpl(ns, args));
    }

    async _writeBigValueImpl(ns, args) {
      await this._ensureReady();
      const key = this._keyOf(args);
      if (key === '') return this._result(false, tr('键名不能为空', 'key cannot be empty'));
      if (!this._dbOk) return this._result(false, tr('存储不可用，无法写入', 'storage unavailable; could not write'));
      const data = args == null || args.DATA == null ? '' : args.DATA;
      // 不检查 MAX_WRITE：这个积木就是为「一次性交进来的大字符串」准备的
      return this._stageOverwrite(ns, key, String(data));
    }

    appendValue(args) {
      const ns = this._namespace;
      return this._serialize(() => this._appendValueImpl(ns, args));
    }

    async _appendValueImpl(ns, args) {
      await this._ensureReady();
      const key = this._keyOf(args);
      if (key === '') return this._result(false, tr('键名不能为空', 'key cannot be empty'));
      if (!this._dbOk) return this._result(false, tr('存储不可用，无法追加', 'storage unavailable; could not append'));
      const data = args == null || args.DATA == null ? '' : args.DATA;
      return this._appendData(ns, key, data);
    }

    deleteValue(args) {
      const ns = this._namespace;
      return this._serialize(() => this._deleteValueImpl(ns, args));
    }

    async _deleteValueImpl(ns, args) {
      await this._ensureReady();
      const key = this._keyOf(args);
      if (!this._dbOk) return this._result(false, tr('存储不可用，无法删除', 'storage unavailable; could not delete'));
      const id = idOf(ns, key);
      const meta = this._meta(ns, key);
      const bid = meta ? blocksOf(meta) : id;   // 覆盖切换后块在临时分区里
      const ok = await this._tx([STORE_CHUNKS, STORE_META], 'readwrite', (tx) => {
        tx.objectStore(STORE_CHUNKS).delete(chunkRange(bid));
        tx.objectStore(STORE_META).delete(id);
      });
      if (!ok) return this._result(false, tr('删除失败', 'delete failed'));
      this._index.delete(id);
      return this._result(true);
    }

    // ================= 读取积木 =================

    /** 统一设置读取结果寄存器。ok=false 时清空内容，避免误读到上一次的值。 */
    _readResult(ok, text, failMsg) {
      this._readOk = !!ok;
      this._lastRead = ok ? (text == null ? '' : text) : '';
      if (!ok && failMsg) this._notify(failMsg);
      return !!ok;
    }

    getReadText() { return this._lastRead || ''; }

    // 读取也走同一条串行链：否则可能撞上某个写操作「块已写、meta 未更新」
    // 的中间态，读到新旧混合的数据。命名空间同样在调用瞬间快照。
    readValue(args) {
      const ns = this._namespace;
      return this._serialize(() => this._readValueImpl(ns, args));
    }

    async _readValueImpl(ns, args) {
      await this._ensureReady();
      const key = this._keyOf(args);
      const meta = this._meta(ns, key);
      if (!meta) return this._readResult(false, '', tr('键不存在：', 'key not found: ') + key);
      if (meta.length === 0) return this._readResult(true, '');
      if (meta.length > MAX_READ) {
        return this._readResult(false, '',
          tr('数据过大（' + meta.length + ' 字符），整读上限 ' + MAX_READ + '，请用「读取第N块」分段读取',
             'data too large (' + meta.length + ' chars); full read caps at ' + MAX_READ + ', loop "read chunk"'));
      }
      if (!this._dbOk) return this._readResult(false, '', tr('存储不可用，无法读取', 'storage unavailable; could not read'));
      const text = await this._getChunks(blocksOf(meta), 0, meta.chunks - 1);
      if (text == null) return this._readResult(false, '', tr('读取失败', 'read failed'));
      return this._readResult(true, text);
    }

    readChunk(args) {
      const ns = this._namespace;
      return this._serialize(() => this._readChunkImpl(ns, args));
    }

    async _readChunkImpl(ns, args) {
      await this._ensureReady();
      const key = this._keyOf(args);
      const meta = this._meta(ns, key);
      if (!meta) return this._readResult(false, '', tr('键不存在：', 'key not found: ') + key);
      const i = Math.floor(num(args == null ? 0 : args.INDEX, 0));
      if (i < 0 || i >= meta.chunks) {
        return this._readResult(false, '', tr('块序号超出范围', 'chunk index out of range'));
      }
      if (!this._dbOk) return this._readResult(false, '', tr('存储不可用，无法读取', 'storage unavailable; could not read'));
      // 走范围读取以复用同一套游标逻辑，且天然受控（最多 1 块）
      const text = await this._getChunks(blocksOf(meta), i, i);
      if (text == null) return this._readResult(false, '', tr('读取失败', 'read failed'));
      return this._readResult(true, text);
    }

    // ================= 元信息积木（同步）=================

    hasKey(args) {
      // 空值键也有一条 meta 记录，同样算「存在」
      return !!this._meta(this._namespace, this._keyOf(args));
    }

    getValueLength(args) {
      const meta = this._meta(this._namespace, this._keyOf(args));
      return meta ? meta.length : 0;
    }

    listKeys() {
      const out = [];
      for (const m of this._index.values()) {
        if (m && m.ns === this._namespace) out.push(m.key);
      }
      return out;
    }

  }

  Scratch.extensions.register(new LocalStorageExtension());
})(Scratch);
