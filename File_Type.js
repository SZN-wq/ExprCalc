(function(Scratch) {
  'use strict';

  /**
   * File Type —— 根据扩展名 + 文件头魔数识别文件类型
   *
   * 两套识别机制：
   *   1) 扩展名（纯字符串，不需要文件内容，沙盒下可用）
   *   2) 魔数 / magic number（读文件开头的二进制签名，最可靠）
   *
   * 融合策略：调用「文件类型 / 是否是某类」等积木时，
   *   - 若已用「从 data:URL 加载内容…并等待」读入字节 → 优先用魔数判断；魔数未命中再退回该文件名（可选）的扩展名
   *   - 否则 → 仅按传入的文件名扩展名判断
   *
   * 这样能解决一批「只靠扩展名分不清」的多义后缀，例如：
   *   .ts   扩展名=代码，但首字节 00 00 01 BA → 真实是 MPEG 视频流
   *   .obj  扩展名=3D模型，但实为机器码目标文件 → 魔数可区分（无模型签名则按扩展名）
   *   .dat  扩展名=数据，但 00 00 01 BA → VCD 的 MPEG 视频
   *   .jar/.apk/.docx 扩展名=程序，但 PK\x03\x04 → 本质是 ZIP 压缩包
   *
   * 注意：本扩展不自己读文件，内容由 File Saver 等外部以 data:URL 形式喂入，
   *       因此沙盒环境下也能做魔数识别。魔数也不是 100%，
   *       纯文本类、裸二进制流（.bin/.dat）没有签名，仍需回退扩展名。
   */

  // 类别元数据：中文名 + 一句说明
  const CATEGORIES = {
    image:     { zh: '图片',   desc: '图像文件',   examples: ['png', 'jpg', 'jpeg', 'gif', 'bmp', 'webp', 'svg', 'ico', 'tif', 'avif'] },
    audio:     { zh: '音频',   desc: '声音文件',   examples: ['mp3', 'wav', 'ogg', 'flac', 'm4a', 'mid', 'aac', 'opus', 'wma', 'aiff'] },
    video:     { zh: '视频',   desc: '视频文件',   examples: ['mp4', 'mkv', 'webm', 'avi', 'mov', 'flv', 'wmv', 'mpeg', '3gp', 'ogv'] },
    document:  { zh: '文档',   desc: '文档 / 电子书文件', examples: ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'md', 'rtf', 'epub'] },
    archive:   { zh: '压缩包', desc: '压缩 / 打包文件', examples: ['zip', 'rar', '7z', 'tar', 'gz', 'bz2', 'xz', 'zst', 'cab'] },
    code:      { zh: '代码',   desc: '源代码文件', examples: ['js', 'ts', 'py', 'java', 'c', 'cpp', 'html', 'css', 'go', 'rs', 'php', 'json'] },
    executable:{ zh: '程序',   desc: '程序 / 可执行文件', examples: ['exe', 'dll', 'so', 'apk', 'dmg', 'jar', 'msi', 'deb', 'app', 'bin'] },
    font:      { zh: '字体',   desc: '字体文件',   examples: ['ttf', 'otf', 'woff', 'woff2', 'eot'] },
    data:      { zh: '数据',   desc: '数据 / 结构化文件', examples: ['csv', 'json', 'xml', 'yaml', 'sql', 'db', 'sqlite', 'dat', 'parquet'] },
    model:     { zh: '3D模型', desc: '3D 模型文件', examples: ['obj', 'fbx', 'stl', 'gltf', 'glb', 'blend', 'dae', '3ds'] },
    disk:      { zh: '磁盘镜像', desc: '磁盘镜像文件', examples: ['iso', 'img', 'vhd', 'vhdx', 'qcow2', 'vmdk', 'wim'] },
    other:     { zh: '其他',   desc: '未分类文件', examples: [] }
  };

  // 扩展名 → { cat, mime, desc }
  const EXT_MAP = {
    // ===== 图片 =====
    png:  { cat: 'image', mime: 'image/png',            desc: 'PNG 图片' },
    jpg:  { cat: 'image', mime: 'image/jpeg',           desc: 'JPEG 图片' },
    jpeg: { cat: 'image', mime: 'image/jpeg',           desc: 'JPEG 图片' },
    gif:  { cat: 'image', mime: 'image/gif',            desc: 'GIF 动图' },
    bmp:  { cat: 'image', mime: 'image/bmp',            desc: 'BMP 位图' },
    webp: { cat: 'image', mime: 'image/webp',           desc: 'WebP 图片' },
    svg:  { cat: 'image', mime: 'image/svg+xml',        desc: 'SVG 矢量图' },
    ico:  { cat: 'image', mime: 'image/x-icon',         desc: '图标文件' },
    tif:  { cat: 'image', mime: 'image/tiff',           desc: 'TIFF 图片' },
    tiff: { cat: 'image', mime: 'image/tiff',           desc: 'TIFF 图片' },
    avif: { cat: 'image', mime: 'image/avif',           desc: 'AVIF 图片' },
    heic: { cat: 'image', mime: 'image/heic',           desc: 'HEIC 图片' },
    heif: { cat: 'image', mime: 'image/heif',           desc: 'HEIF 图片' },
    jxl:  { cat: 'image', mime: 'image/jxl',            desc: 'JPEG XL 图片' },
    raw:  { cat: 'image', mime: 'image/x-raw',          desc: '相机原始图' },
    cr2:  { cat: 'image', mime: 'image/x-canon-cr2',    desc: '佳能原始图' },
    nef:  { cat: 'image', mime: 'image/x-nikon-nef',    desc: '尼康原始图' },
    arw:  { cat: 'image', mime: 'image/x-sony-arw',     desc: '索尼原始图' },
    psd:  { cat: 'image', mime: 'image/vnd.adobe.photoshop', desc: 'Photoshop 源文件' },
    ai:   { cat: 'image', mime: 'application/postscript', desc: 'AI 矢量图' },
    eps:  { cat: 'image', mime: 'application/postscript', desc: 'EPS 矢量图' },

    // ===== 音频 =====
    mp3:  { cat: 'audio', mime: 'audio/mpeg',           desc: 'MP3 音频' },
    wav:  { cat: 'audio', mime: 'audio/wav',            desc: 'WAV 无损音频' },
    ogg:  { cat: 'audio', mime: 'audio/ogg',            desc: 'OGG 音频' },
    oga:  { cat: 'audio', mime: 'audio/ogg',            desc: 'OGG 音频' },
    opus: { cat: 'audio', mime: 'audio/opus',           desc: 'Opus 音频' },
    flac: { cat: 'audio', mime: 'audio/flac',           desc: 'FLAC 无损音频' },
    m4a:  { cat: 'audio', mime: 'audio/mp4',            desc: 'M4A 音频' },
    aac:  { cat: 'audio', mime: 'audio/aac',            desc: 'AAC 音频' },
    wma:  { cat: 'audio', mime: 'audio/x-ms-wma',       desc: 'WMA 音频' },
    aiff: { cat: 'audio', mime: 'audio/aiff',           desc: 'AIFF 音频' },
    aif:  { cat: 'audio', mime: 'audio/aiff',           desc: 'AIFF 音频' },
    mid:  { cat: 'audio', mime: 'audio/midi',           desc: 'MIDI 音乐' },
    midi: { cat: 'audio', mime: 'audio/midi',           desc: 'MIDI 音乐' },
    amr:  { cat: 'audio', mime: 'audio/amr',            desc: 'AMR 音频' },

    // ===== 视频 =====
    mp4:  { cat: 'video', mime: 'video/mp4',            desc: 'MP4 视频' },
    m4v:  { cat: 'video', mime: 'video/x-m4v',          desc: 'M4V 视频' },
    mov:  { cat: 'video', mime: 'video/quicktime',      desc: 'QuickTime 视频' },
    avi:  { cat: 'video', mime: 'video/x-msvideo',      desc: 'AVI 视频' },
    mkv:  { cat: 'video', mime: 'video/x-matroska',     desc: 'MKV 视频' },
    webm: { cat: 'video', mime: 'video/webm',           desc: 'WebM 视频' },
    flv:  { cat: 'video', mime: 'video/x-flv',          desc: 'FLV 视频' },
    wmv:  { cat: 'video', mime: 'video/x-ms-wmv',       desc: 'WMV 视频' },
    mpg:  { cat: 'video', mime: 'video/mpeg',           desc: 'MPEG 视频' },
    mpeg: { cat: 'video', mime: 'video/mpeg',           desc: 'MPEG 视频' },
    '3gp':{ cat: 'video', mime: 'video/3gpp',           desc: '3GP 视频' },
    '3g2':{ cat: 'video', mime: 'video/3gpp2',          desc: '3G2 视频' },
    ts:   { cat: 'video', mime: 'video/mp2t',           desc: 'TS 视频流' },
    mts:  { cat: 'video', mime: 'video/mp2t',           desc: 'MTS 视频流' },
    m2ts: { cat: 'video', mime: 'video/mp2t',           desc: 'M2TS 视频流' },
    ogv:  { cat: 'video', mime: 'video/ogg',            desc: 'OGV 视频' },
    vob:  { cat: 'video', mime: 'video/x-ms-vob',       desc: 'VOB 视频' },

    // ===== 文档 =====
    pdf:  { cat: 'document', mime: 'application/pdf',   desc: 'PDF 文档' },
    doc:  { cat: 'document', mime: 'application/msword', desc: 'Word 文档' },
    docx: { cat: 'document', mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', desc: 'Word 文档' },
    xls:  { cat: 'document', mime: 'application/vnd.ms-excel', desc: 'Excel 表格' },
    xlsx: { cat: 'document', mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', desc: 'Excel 表格' },
    ppt:  { cat: 'document', mime: 'application/vnd.ms-powerpoint', desc: 'PowerPoint 演示' },
    pptx: { cat: 'document', mime: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', desc: 'PowerPoint 演示' },
    txt:  { cat: 'document', mime: 'text/plain',        desc: '纯文本文件' },
    md:   { cat: 'document', mime: 'text/markdown',     desc: 'Markdown 文档' },
    markdown: { cat: 'document', mime: 'text/markdown', desc: 'Markdown 文档' },
    rtf:  { cat: 'document', mime: 'application/rtf',   desc: 'RTF 文档' },
    odt:  { cat: 'document', mime: 'application/vnd.oasis.opendocument.text', desc: 'ODF 文本' },
    ods:  { cat: 'document', mime: 'application/vnd.oasis.opendocument.spreadsheet', desc: 'ODF 表格' },
    odp:  { cat: 'document', mime: 'application/vnd.oasis.opendocument.presentation', desc: 'ODF 演示' },
    epub: { cat: 'document', mime: 'application/epub+zip', desc: 'EPUB 电子书' },
    mobi: { cat: 'document', mime: 'application/x-mobipocket-ebook', desc: 'MOBI 电子书' },
    azw:  { cat: 'document', mime: 'application/vnd.amazon.ebook', desc: 'Kindle 电子书' },
    azw3: { cat: 'document', mime: 'application/vnd.amazon.ebook', desc: 'Kindle 电子书' },
    tex:  { cat: 'document', mime: 'application/x-tex', desc: 'LaTeX 文档' },
    pages:{ cat: 'document', mime: 'application/x-iwork-pages-sffpages', desc: 'Pages 文档' },
    key:  { cat: 'document', mime: 'application/x-iwork-keynote-sffkey', desc: 'Keynote 演示' },
    numbers:{ cat: 'document', mime: 'application/x-iwork-numbers-sffnumbers', desc: 'Numbers 表格' },
    hwp:  { cat: 'document', mime: 'application/x-hwp', desc: 'Hangul 文档' },

    // ===== 压缩包 =====
    zip:  { cat: 'archive', mime: 'application/zip',     desc: 'ZIP 压缩包' },
    rar:  { cat: 'archive', mime: 'application/vnd.rar', desc: 'RAR 压缩包' },
    '7z': { cat: 'archive', mime: 'application/x-7z-compressed', desc: '7Z 压缩包' },
    tar:  { cat: 'archive', mime: 'application/x-tar',  desc: 'TAR 打包' },
    gz:   { cat: 'archive', mime: 'application/gzip',    desc: 'GZIP 压缩包' },
    tgz:  { cat: 'archive', mime: 'application/gzip',    desc: 'TAR.GZ 压缩包' },
    bz2:  { cat: 'archive', mime: 'application/x-bzip2', desc: 'BZIP2 压缩包' },
    xz:   { cat: 'archive', mime: 'application/x-xz',    desc: 'XZ 压缩包' },
    zst:  { cat: 'archive', mime: 'application/zstd',    desc: 'Zstandard 压缩包' },
    lz4:  { cat: 'archive', mime: 'application/x-lz4',   desc: 'LZ4 压缩包' },
    z:    { cat: 'archive', mime: 'application/x-compress', desc: 'Z 压缩包' },
    lz:   { cat: 'archive', mime: 'application/x-lzip',  desc: 'LZIP 压缩包' },
    cab:  { cat: 'archive', mime: 'application/vnd.ms-cab-compressed', desc: 'CAB 压缩包' },

    // ===== 代码 =====
    js:   { cat: 'code', mime: 'text/javascript',       desc: 'JavaScript 源码' },
    jsx:  { cat: 'code', mime: 'text/jsx',              desc: 'React JSX 源码' },
    mjs:  { cat: 'code', mime: 'text/javascript',       desc: 'ES 模块' },
    cjs:  { cat: 'code', mime: 'text/javascript',       desc: 'CommonJS 模块' },
    ts:   { cat: 'code', mime: 'text/typescript',       desc: 'TypeScript 源码' },
    tsx:  { cat: 'code', mime: 'text/tsx',              desc: 'TSX 源码' },
    py:   { cat: 'code', mime: 'text/x-python',          desc: 'Python 源码' },
    java: { cat: 'code', mime: 'text/x-java',          desc: 'Java 源码' },
    c:    { cat: 'code', mime: 'text/x-c',             desc: 'C 源码' },
    h:    { cat: 'code', mime: 'text/x-c',             desc: 'C 头文件' },
    cpp:  { cat: 'code', mime: 'text/x-c++',           desc: 'C++ 源码' },
    cc:   { cat: 'code', mime: 'text/x-c++',           desc: 'C++ 源码' },
    cxx:  { cat: 'code', mime: 'text/x-c++',           desc: 'C++ 源码' },
    hpp:  { cat: 'code', mime: 'text/x-c++',           desc: 'C++ 头文件' },
    cs:   { cat: 'code', mime: 'text/x-csharp',        desc: 'C# 源码' },
    go:   { cat: 'code', mime: 'text/x-go',            desc: 'Go 源码' },
    rs:   { cat: 'code', mime: 'text/x-rust',          desc: 'Rust 源码' },
    rb:   { cat: 'code', mime: 'text/x-ruby',          desc: 'Ruby 源码' },
    php:  { cat: 'code', mime: 'text/x-php',           desc: 'PHP 源码' },
    swift:{ cat: 'code', mime: 'text/x-swift',         desc: 'Swift 源码' },
    kt:   { cat: 'code', mime: 'text/x-kotlin',        desc: 'Kotlin 源码' },
    kts:  { cat: 'code', mime: 'text/x-kotlin',        desc: 'Kotlin 脚本' },
    m:    { cat: 'code', mime: 'text/x-objectivec',    desc: 'Objective-C 源码' },
    mm:   { cat: 'code', mime: 'text/x-objectivec',    desc: 'Objective-C++ 源码' },
    lua:  { cat: 'code', mime: 'text/x-lua',           desc: 'Lua 源码' },
    pl:   { cat: 'code', mime: 'text/x-perl',          desc: 'Perl 源码' },
    sh:   { cat: 'code', mime: 'text/x-sh',            desc: 'Shell 脚本' },
    bash: { cat: 'code', mime: 'text/x-sh',            desc: 'Bash 脚本' },
    zsh:  { cat: 'code', mime: 'text/x-sh',            desc: 'Zsh 脚本' },
    ps1:  { cat: 'code', mime: 'text/x-powershell',    desc: 'PowerShell 脚本' },
    r:    { cat: 'code', mime: 'text/x-r',             desc: 'R 源码' },
    scala:{ cat: 'code', mime: 'text/x-scala',         desc: 'Scala 源码' },
    dart: { cat: 'code', mime: 'text/x-dart',          desc: 'Dart 源码' },
    html: { cat: 'code', mime: 'text/html',            desc: 'HTML 网页' },
    htm:  { cat: 'code', mime: 'text/html',            desc: 'HTML 网页' },
    css:  { cat: 'code', mime: 'text/css',             desc: 'CSS 样式' },
    scss: { cat: 'code', mime: 'text/x-scss',          desc: 'SCSS 样式' },
    sass: { cat: 'code', mime: 'text/x-sass',          desc: 'Sass 样式' },
    less: { cat: 'code', mime: 'text/x-less',          desc: 'Less 样式' },
    vue:  { cat: 'code', mime: 'text/x-vue',           desc: 'Vue 组件' },
    svelte:{ cat: 'code', mime: 'text/x-svelte',       desc: 'Svelte 组件' },
    asm:  { cat: 'code', mime: 'text/x-asm',           desc: '汇编源码' },
    f:    { cat: 'code', mime: 'text/x-fortran',       desc: 'Fortran 源码' },
    f90:  { cat: 'code', mime: 'text/x-fortran',       desc: 'Fortran 90 源码' },
    pas:  { cat: 'code', mime: 'text/x-pascal',        desc: 'Pascal 源码' },
    vb:   { cat: 'code', mime: 'text/x-vbasic',        desc: 'VB 源码' },
    vbs:  { cat: 'code', mime: 'text/vbscript',        desc: 'VBScript 源码' },
    coffee:{ cat: 'code', mime: 'text/x-coffeescript', desc: 'CoffeeScript 源码' },
    hs:   { cat: 'code', mime: 'text/x-haskell',       desc: 'Haskell 源码' },
    zig:  { cat: 'code', mime: 'text/x-zig',           desc: 'Zig 源码' },
    nim:  { cat: 'code', mime: 'text/x-nim',           desc: 'Nim 源码' },
    jl:   { cat: 'code', mime: 'text/x-julia',         desc: 'Julia 源码' },

    // ===== 程序 / 可执行 =====
    exe:  { cat: 'executable', mime: 'application/x-msdownload', desc: 'Windows 可执行' },
    msi:  { cat: 'executable', mime: 'application/x-msi',  desc: 'Windows 安装包' },
    com:  { cat: 'executable', mime: 'application/x-msdownload', desc: 'DOS 可执行' },
    bat:  { cat: 'executable', mime: 'application/x-bat',  desc: '批处理脚本' },
    cmd:  { cat: 'executable', mime: 'application/x-bat',  desc: '命令脚本' },
    app:  { cat: 'executable', mime: 'application/x-macos-app', desc: 'macOS 应用' },
    apk:  { cat: 'executable', mime: 'application/vnd.android.package-archive', desc: 'Android 安装包' },
    deb:  { cat: 'executable', mime: 'application/x-debian-package', desc: 'Debian 安装包' },
    rpm:  { cat: 'executable', mime: 'application/x-rpm', desc: 'RPM 安装包' },
    dmg:  { cat: 'executable', mime: 'application/x-apple-diskimage', desc: 'macOS 磁盘镜像' },
    jar:  { cat: 'executable', mime: 'application/java-archive', desc: 'Java 包' },
    dll:  { cat: 'executable', mime: 'application/x-msdownload', desc: '动态库' },
    so:   { cat: 'executable', mime: 'application/x-sharedlib', desc: '共享库' },
    dylib:{ cat: 'executable', mime: 'application/x-sharedlib', desc: 'macOS 动态库' },
    bin:  { cat: 'executable', mime: 'application/octet-stream', desc: '二进制文件' },
    elf:  { cat: 'executable', mime: 'application/x-elf', desc: 'ELF 可执行' },
    appimage:{ cat: 'executable', mime: 'application/x-appimage', desc: 'AppImage 程序' },

    // ===== 字体 =====
    ttf:  { cat: 'font', mime: 'font/ttf',              desc: 'TrueType 字体' },
    otf:  { cat: 'font', mime: 'font/otf',              desc: 'OpenType 字体' },
    woff: { cat: 'font', mime: 'font/woff',            desc: 'WOFF 字体' },
    woff2:{ cat: 'font', mime: 'font/woff2',           desc: 'WOFF2 字体' },
    eot:  { cat: 'font', mime: 'application/vnd.ms-fontobject', desc: 'EOT 字体' },
    fon:  { cat: 'font', mime: 'font/ttf',              desc: '位图字体' },

    // ===== 数据 / 结构化 =====
    csv:  { cat: 'data', mime: 'text/csv',              desc: 'CSV 表格数据' },
    tsv:  { cat: 'data', mime: 'text/tab-separated-values', desc: 'TSV 表格数据' },
    json: { cat: 'data', mime: 'application/json',     desc: 'JSON 数据' },
    jsonl:{ cat: 'data', mime: 'application/jsonl',    desc: 'JSONL 数据' },
    ndjson:{ cat: 'data', mime: 'application/jsonl',   desc: 'NDJSON 数据' },
    geojson:{ cat: 'data', mime: 'application/geo+json', desc: 'GeoJSON 数据' },
    xml:  { cat: 'data', mime: 'application/xml',       desc: 'XML 数据' },
    yaml: { cat: 'data', mime: 'application/yaml',      desc: 'YAML 数据' },
    yml:  { cat: 'data', mime: 'application/yaml',      desc: 'YAML 数据' },
    toml: { cat: 'data', mime: 'application/toml',      desc: 'TOML 配置' },
    sql:  { cat: 'data', mime: 'application/sql',       desc: 'SQL 脚本' },
    db:   { cat: 'data', mime: 'application/x-sqlite3', desc: '数据库文件' },
    sqlite:{ cat: 'data', mime: 'application/x-sqlite3', desc: 'SQLite 数据库' },
    sqlite3:{ cat: 'data', mime: 'application/x-sqlite3', desc: 'SQLite 数据库' },
    mdb:  { cat: 'data', mime: 'application/x-msaccess', desc: 'Access 数据库' },
    accdb:{ cat: 'data', mime: 'application/x-msaccess', desc: 'Access 数据库' },
    parquet:{ cat: 'data', mime: 'application/parquet', desc: 'Parquet 数据' },
    dat:  { cat: 'data', mime: 'application/octet-stream', desc: '数据文件' },
    log:  { cat: 'data', mime: 'text/plain',            desc: '日志文件' },
    ini:  { cat: 'data', mime: 'text/plain',            desc: 'INI 配置' },
    cfg:  { cat: 'data', mime: 'text/plain',            desc: '配置文件' },
    conf: { cat: 'data', mime: 'text/plain',            desc: '配置文件' },
    env:  { cat: 'data', mime: 'text/plain',            desc: '环境配置' },
    properties:{ cat: 'data', mime: 'text/plain',       desc: '属性文件' },
    plist:{ cat: 'data', mime: 'application/x-plist',   desc: 'Plist 配置' },

    // ===== 3D 模型 =====
    obj:  { cat: 'model', mime: 'model/obj',            desc: 'OBJ 模型' },
    fbx:  { cat: 'model', mime: 'model/fbx',            desc: 'FBX 模型' },
    stl:  { cat: 'model', mime: 'model/stl',            desc: 'STL 模型' },
    gltf: { cat: 'model', mime: 'model/gltf+json',      desc: 'glTF 模型' },
    glb:  { cat: 'model', mime: 'model/gltf-binary',    desc: 'glTF 二进制' },
    blend:{ cat: 'model', mime: 'application/x-blender', desc: 'Blender 工程' },
    dae:  { cat: 'model', mime: 'model/vnd.collada+xml', desc: 'COLLADA 模型' },
    '3ds':{ cat: 'model', mime: 'application/x-3ds',    desc: '3DS 模型' },
    max:  { cat: 'model', mime: 'application/x-3ds-max', desc: '3ds Max 工程' },
    ma:   { cat: 'model', mime: 'application/x-maya',   desc: 'Maya 工程' },
    mb:   { cat: 'model', mime: 'application/x-maya',   desc: 'Maya 工程' },
    step: { cat: 'model', mime: 'application/step',     desc: 'STEP 模型' },
    stp:  { cat: 'model', mime: 'application/step',     desc: 'STEP 模型' },

    // ===== 磁盘镜像 =====
    iso:  { cat: 'disk', mime: 'application/x-iso9660-image', desc: 'ISO 光盘镜像' },
    img:  { cat: 'disk', mime: 'application/octet-stream', desc: '磁盘镜像' },
    vhd:  { cat: 'disk', mime: 'application/x-vhd',       desc: 'VHD 虚拟盘' },
    vhdx: { cat: 'disk', mime: 'application/x-vhd',       desc: 'VHDX 虚拟盘' },
    qcow2:{ cat: 'disk', mime: 'application/x-qcow',      desc: 'QCOW2 虚拟盘' },
    vmdk: { cat: 'disk', mime: 'application/x-vmdk',      desc: 'VMDK 虚拟盘' },
    wim:  { cat: 'disk', mime: 'application/x-ms-wim',    desc: 'WIM 镜像' }
  };

  /**
   * 魔数签名库。每条：
   *   segs: [{ offset, sig:[字节...] }, ...]  —— sig 用 0-255 数字，'x' 表示通配该字节
   *   cat / mime / desc                       —— 命中后的类型信息
   * 顺序敏感：靠前的条目优先匹配（更具体者放前面）。
   */
  const MAGIC_LIST = [
    // ---- 图片 ----
    { segs: [{ offset: 0, sig: [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A] }],
      cat: 'image', mime: 'image/png', desc: 'PNG 图片（魔数）' },
    { segs: [{ offset: 0, sig: [0xFF, 0xD8, 0xFF] }],
      cat: 'image', mime: 'image/jpeg', desc: 'JPEG 图片（魔数）' },
    { segs: [{ offset: 0, sig: [0x47, 0x49, 0x46, 0x38] }],
      cat: 'image', mime: 'image/gif', desc: 'GIF 图片（魔数）' },
    { segs: [{ offset: 0, sig: [0x42, 0x4D] }],
      cat: 'image', mime: 'image/bmp', desc: 'BMP 位图（魔数）' },
    { segs: [{ offset: 0, sig: [0x00, 0x00, 0x01, 0x00] }],
      cat: 'image', mime: 'image/x-icon', desc: '图标文件（魔数）' },
    { segs: [{ offset: 0, sig: [0x49, 0x49, 0x2A, 0x00] }],
      cat: 'image', mime: 'image/tiff', desc: 'TIFF 图片（魔数）' },
    { segs: [{ offset: 0, sig: [0x4D, 0x4D, 0x00, 0x2A] }],
      cat: 'image', mime: 'image/tiff', desc: 'TIFF 图片（魔数）' },
    { segs: [{ offset: 0, sig: [0x38, 0x42, 0x50, 0x53] }],
      cat: 'image', mime: 'image/vnd.adobe.photoshop', desc: 'Photoshop 源文件（魔数）' },
    // WebP: RIFF....WEBP
    { segs: [{ offset: 0, sig: [0x52, 0x49, 0x46, 0x46] }, { offset: 8, sig: [0x57, 0x45, 0x42, 0x50] }],
      cat: 'image', mime: 'image/webp', desc: 'WebP 图片（魔数）' },

    // ---- 音频 ----
    { segs: [{ offset: 0, sig: [0x49, 0x44, 0x33] }],
      cat: 'audio', mime: 'audio/mpeg', desc: 'MP3 音频（ID3 魔数）' },
    { segs: [{ offset: 0, sig: [0xFF, 0xFB] }],
      cat: 'audio', mime: 'audio/mpeg', desc: 'MP3 音频（帧头魔数）' },
    { segs: [{ offset: 0, sig: [0xFF, 0xF3] }],
      cat: 'audio', mime: 'audio/mpeg', desc: 'MP3 音频（帧头魔数）' },
    { segs: [{ offset: 0, sig: [0xFF, 0xF7] }],
      cat: 'audio', mime: 'audio/mpeg', desc: 'MP3 音频（帧头魔数）' },
    { segs: [{ offset: 0, sig: [0x4F, 0x67, 0x67, 0x53] }],
      cat: 'audio', mime: 'audio/ogg', desc: 'OGG 媒体（魔数）' },
    { segs: [{ offset: 0, sig: [0x66, 0x4C, 0x61, 0x43] }],
      cat: 'audio', mime: 'audio/flac', desc: 'FLAC 音频（魔数）' },
    { segs: [{ offset: 0, sig: [0x4D, 0x54, 0x68, 0x64] }],
      cat: 'audio', mime: 'audio/midi', desc: 'MIDI 音乐（魔数）' },
    // WAV: RIFF....WAVE
    { segs: [{ offset: 0, sig: [0x52, 0x49, 0x46, 0x46] }, { offset: 8, sig: [0x57, 0x41, 0x56, 0x45] }],
      cat: 'audio', mime: 'audio/wav', desc: 'WAV 音频（魔数）' },

    // ---- 视频 ----
    { segs: [{ offset: 0, sig: [0x00, 0x00, 0x01, 0xBA] }],
      cat: 'video', mime: 'video/mpeg', desc: 'MPEG 节目流（魔数，常为 .dat/.vob 真实格式）' },
    { segs: [{ offset: 0, sig: [0x00, 0x00, 0x01, 0xB3] }],
      cat: 'video', mime: 'video/mpeg', desc: 'MPEG 视频（魔数）' },
    // MP4 / MOV / 多数 ISO 基媒体：偏移 4 处为 "ftyp"
    { segs: [{ offset: 4, sig: [0x66, 0x74, 0x79, 0x70] }],
      cat: 'video', mime: 'video/mp4', desc: 'MP4 / MOV 视频（ftyp 魔数）' },
    { segs: [{ offset: 0, sig: [0x1A, 0x45, 0xDF, 0xA3] }],
      cat: 'video', mime: 'video/x-matroska', desc: 'MKV / WebM 视频（EBML 魔数）' },
    { segs: [{ offset: 0, sig: [0x46, 0x4C, 0x56, 0x01] }],
      cat: 'video', mime: 'video/x-flv', desc: 'FLV 视频（魔数）' },
    // AVI: RIFF....AVI
    { segs: [{ offset: 0, sig: [0x52, 0x49, 0x46, 0x46] }, { offset: 8, sig: [0x41, 0x56, 0x49, 0x20] }],
      cat: 'video', mime: 'video/x-msvideo', desc: 'AVI 视频（魔数）' },
    // SWF: 第二字节起固定 57 53
    { segs: [{ offset: 1, sig: [0x57, 0x53] }],
      cat: 'video', mime: 'application/x-shockwave-flash', desc: 'SWF 动画（魔数）' },

    // ---- 文档 ----
    { segs: [{ offset: 0, sig: [0x25, 0x50, 0x44, 0x46] }],
      cat: 'document', mime: 'application/pdf', desc: 'PDF 文档（魔数）' },
    { segs: [{ offset: 0, sig: [0x7B, 0x5C, 0x72, 0x74, 0x66] }],
      cat: 'document', mime: 'application/rtf', desc: 'RTF 文档（魔数）' },
    { segs: [{ offset: 0, sig: [0x25, 0x21, 0x50, 0x53] }],
      cat: 'document', mime: 'application/postscript', desc: 'PostScript / EPS（魔数）' },

    // ---- 压缩包 ----
    { segs: [{ offset: 0, sig: [0x50, 0x4B, 0x03, 0x04] }],
      cat: 'archive', mime: 'application/zip', desc: 'ZIP 压缩包（魔数，含 .jar/.apk/.docx 等）' },
    { segs: [{ offset: 0, sig: [0x50, 0x4B, 0x05, 0x06] }],
      cat: 'archive', mime: 'application/zip', desc: 'ZIP 空压缩包（魔数）' },
    { segs: [{ offset: 0, sig: [0x52, 0x61, 0x72, 0x21, 0x1A, 0x07] }],
      cat: 'archive', mime: 'application/vnd.rar', desc: 'RAR 压缩包（魔数）' },
    { segs: [{ offset: 0, sig: [0x37, 0x7A, 0xBC, 0xAF, 0x27, 0x1C] }],
      cat: 'archive', mime: 'application/x-7z-compressed', desc: '7Z 压缩包（魔数）' },
    { segs: [{ offset: 0, sig: [0x1F, 0x8B] }],
      cat: 'archive', mime: 'application/gzip', desc: 'GZIP 压缩包（魔数）' },
    { segs: [{ offset: 0, sig: [0x42, 0x5A, 0x68] }],
      cat: 'archive', mime: 'application/x-bzip2', desc: 'BZIP2 压缩包（魔数）' },
    { segs: [{ offset: 0, sig: [0xFD, 0x37, 0x7A, 0x58, 0x5A, 0x00] }],
      cat: 'archive', mime: 'application/x-xz', desc: 'XZ 压缩包（魔数）' },
    { segs: [{ offset: 0, sig: [0x28, 0xB5, 0x2F, 0xFD] }],
      cat: 'archive', mime: 'application/zstd', desc: 'Zstandard 压缩包（魔数）' },
    // TAR: 偏移 257 处为 "ustar"
    { segs: [{ offset: 257, sig: [0x75, 0x73, 0x74, 0x61, 0x72] }],
      cat: 'archive', mime: 'application/x-tar', desc: 'TAR 打包（魔数）' },

    // ---- 程序 / 可执行 ----
    { segs: [{ offset: 0, sig: [0x4D, 0x5A] }],
      cat: 'executable', mime: 'application/x-msdownload', desc: 'Windows/DOS 可执行（MZ 魔数）' },
    { segs: [{ offset: 0, sig: [0x7F, 0x45, 0x4C, 0x46] }],
      cat: 'executable', mime: 'application/x-elf', desc: 'ELF 可执行（魔数）' },
    { segs: [{ offset: 0, sig: [0xCF, 0xFA, 0xED, 0xFE] }],
      cat: 'executable', mime: 'application/x-mach-binary', desc: 'macOS Mach-O 可执行（魔数）' },
    { segs: [{ offset: 0, sig: [0xCA, 0xFE, 0xBA, 0xBE] }],
      cat: 'executable', mime: 'application/x-mach-binary', desc: 'Universal Mach-O（魔数）' },
    { segs: [{ offset: 0, sig: [0xFE, 0xED, 0xFA, 0xCF] }],
      cat: 'executable', mime: 'application/x-mach-binary', desc: 'macOS Mach-O 32位（魔数）' },

    // ---- 数据 / 结构化 ----
    { segs: [{ offset: 0, sig: [0x53, 0x51, 0x4C, 0x69, 0x74, 0x65, 0x20, 0x66, 0x6F, 0x72, 0x6D, 0x61, 0x74, 0x33, 0x00] }],
      cat: 'data', mime: 'application/x-sqlite3', desc: 'SQLite 数据库（魔数）' },

    // ---- 磁盘镜像 ----
    // ISO 9660: 原文件偏移 32768 处为 "CD001"；因 contentBytes 只保留
    // 前 506 字节 + 32768 起的签名段（拼在 506 之后），故这里 offset 用 506。
    { segs: [{ offset: 506, sig: [0x43, 0x44, 0x30, 0x30, 0x31] }],
      cat: 'disk', mime: 'application/x-iso9660-image', desc: 'ISO 光盘镜像（魔数）' }
  ];

  class FileType {
    constructor() {
      // 已加载的文件内容（魔数识别用）
      this.contentBytes = null;
      this.contentName = '';
      this.contentLoaded = false;
      this.lastMessage = '';   // 最近的提示信息（静默提示，不再弹窗）
    }

    getInfo() {
      return {
        id: 'filetype',
        name: 'File Type',
        color1: '#FF8C1A',
        menus: {
          FILE_CATEGORY: [
            { text: '图片', value: 'image' },
            { text: '音频', value: 'audio' },
            { text: '视频', value: 'video' },
            { text: '文档', value: 'document' },
            { text: '压缩包', value: 'archive' },
            { text: '代码', value: 'code' },
            { text: '程序', value: 'executable' },
            { text: '字体', value: 'font' },
            { text: '数据', value: 'data' },
            { text: '3D模型', value: 'model' },
            { text: '磁盘镜像', value: 'disk' }
          ],
          FILE_FIELD: [
            { text: '扩展名', value: 'ext' },
            { text: '类型', value: 'type' },
            { text: '英文类型', value: 'typeEn' },
            { text: 'MIME', value: 'mime' },
            { text: '说明', value: 'desc' },
            { text: '依据', value: 'source' }
          ]
        },
        blocks: [
          // ===== 类别参考 =====
          {
            opcode: 'getCategoryExtensions',
            blockType: Scratch.BlockType.REPORTER,
            text: '[CATEGORY]类型的常用扩展名',
            arguments: {
              CATEGORY: { type: Scratch.ArgumentType.STRING, menu: 'FILE_CATEGORY', defaultValue: 'image' }
            }
          },
          '---',
          // ===== 读文件内容（魔数识别）=====
          {
            opcode: 'loadFromDataURL',
            blockType: Scratch.BlockType.COMMAND,
            text: '从 data:URL 加载内容[DATAURL]文件名[FILENAME]并等待',
            arguments: {
              DATAURL: { type: Scratch.ArgumentType.STRING, defaultValue: 'data:image/png;base64,iVBORw0KGgo=' },
              FILENAME: { type: Scratch.ArgumentType.STRING, defaultValue: '' }
            }
          },
          {
            opcode: 'getField',
            blockType: Scratch.BlockType.REPORTER,
            text: '已读取文件的[FIELD]',
            arguments: {
              FIELD: { type: Scratch.ArgumentType.STRING, menu: 'FILE_FIELD', defaultValue: 'type' }
            }
          },
          {
            opcode: 'isKnown',
            blockType: Scratch.BlockType.BOOLEAN,
            text: '已读取文件是已知类型？'
          },
          {
            opcode: 'isCategory',
            blockType: Scratch.BlockType.BOOLEAN,
            text: '已读取文件属于[CATEGORY]类型？',
            arguments: {
              CATEGORY: { type: Scratch.ArgumentType.STRING, menu: 'FILE_CATEGORY', defaultValue: 'image' }
            }
          },
          {
            opcode: 'getLoadedFileName',
            blockType: Scratch.BlockType.REPORTER,
            text: '已读取的文件名'
          },
          {
            opcode: 'isContentLoaded',
            blockType: Scratch.BlockType.BOOLEAN,
            text: '文件内容已读取？'
          },
          {
            opcode: 'getMagicHex',
            blockType: Scratch.BlockType.REPORTER,
            text: '文件魔数（前[N]字节）',
            arguments: {
              N: { type: Scratch.ArgumentType.NUMBER, defaultValue: 16 }
            }
          },
          {
            opcode: 'getLastMessage',
            blockType: Scratch.BlockType.REPORTER,
            text: '最近的提示信息'
          },
          '---',
          {
            opcode: 'info',
            blockType: Scratch.BlockType.LABEL,
            text: '（已读取内容时优先用魔数识别，否则按扩展名）'
          }
        ]
      };
    }

    /**
     * 从输入中取出小写扩展名（不含点）。
     * 支持：完整文件名、带点的扩展名(.png)、不带点的扩展名(png)。
     * 无扩展名或末尾为点（如 "a."）返回空串。
     */
    normalizeExt(input) {
      let s = String(input == null ? '' : input).trim().toLowerCase();
      if (!s) return '';
      if (s.includes('.')) s = s.slice(s.lastIndexOf('.') + 1);
      return s;
    }

    /** 按扩展名查表，返回 { ext, cat, mime, desc } */
    lookupExt(filename) {
      const ext = this.normalizeExt(filename);
      const info = ext && EXT_MAP[ext];
      if (info) {
        return { ext, cat: info.cat, mime: info.mime, desc: info.desc };
      }
      return {
        ext,
        cat: 'other',
        mime: '',
        desc: ext ? ('未知类型 .' + ext) : '无扩展名'
      };
    }

    /**
     * 按魔数签名判断真实类型。
     * @param {Uint8Array} bytes
     * @returns {object|null} { cat, mime, desc }
     */
    detectByMagic(bytes) {
      if (!bytes || bytes.length === 0) return null;
      for (const entry of MAGIC_LIST) {
        let matched = true;
        for (const seg of entry.segs) {
          const { offset, sig } = seg;
          if (bytes.length < offset + sig.length) { matched = false; break; }
          for (let i = 0; i < sig.length; i++) {
            const want = sig[i];
            if (want === 'x') continue;            // 通配
            if (bytes[offset + i] !== want) { matched = false; break; }
          }
          if (!matched) break;
        }
        if (matched) return { cat: entry.cat, mime: entry.mime, desc: entry.desc };
      }
      return null;
    }

    /**
     * 统一解析：已有文件内容 → 优先魔数，否则退回文件名扩展名；
     * 没有内容 → 仅按传入文件名扩展名。
     * 返回 { ext, cat, mime, desc, source }
     */
    resolveType(args) {
      if (this.contentLoaded && this.contentBytes && this.contentBytes.length) {
        const m = this.detectByMagic(this.contentBytes);
        if (m) {
          return {
            ext: this.normalizeExt(this.contentName),
            cat: m.cat, mime: m.mime, desc: m.desc, source: '魔数'
          };
        }
        const r = this.lookupExt(this.contentName);
        r.source = '扩展名';
        return r;
      }
      const r = this.lookupExt(args ? args.FILENAME : '');
      r.source = '扩展名';
      return r;
    }

    /** 菜单：对已读取的文件内容，选信息项返回对应属性（不再手填文件名） */
    getField(args) {
      if (!this.contentLoaded || !this.contentBytes) return '（未读取内容）';
      const field = args.FIELD;
      switch (field) {
        case 'ext':
          return this.normalizeExt(this.contentName) || '(无)';
        case 'type': {
          const { cat } = this.resolveType(args);
          return (CATEGORIES[cat] || CATEGORIES.other).zh;
        }
        case 'typeEn':
          return this.resolveType(args).cat;
        case 'mime': {
          const { mime } = this.resolveType(args);
          return mime || '未知';
        }
        case 'desc':
          return this.resolveType(args).desc;
        case 'source':
          return this.resolveType(args).source;
        default:
          return '';
      }
    }

    /** 已读取文件是否为已知类型（依赖已读内容，不再手填文件名） */
    isKnown(args) {
      if (!this.contentLoaded || !this.contentBytes) return false;
      return this.resolveType(args).cat !== 'other';
    }

    /** 菜单：选中文件类型类别，返回该类常用扩展名（逗号分隔） */
    getCategoryExtensions(args) {
      const cat = CATEGORIES[args.CATEGORY] ? args.CATEGORY : 'other';
      const ex = (CATEGORIES[cat] && CATEGORIES[cat].examples) || [];
      return ex.join(', ');
    }

    /** 菜单：判断已读取文件是否属于指定类别（依赖已读内容，不再手填文件名） */
    isCategory(args) {
      if (!this.contentLoaded || !this.contentBytes) return false;
      const cat = CATEGORIES[args.CATEGORY] ? args.CATEGORY : 'other';
      return this.resolveType(args).cat === cat;
    }

    // ===== 读文件内容（魔数识别）=====
    /**
     * 从 data:URL 解码出字节数组。
     * 支持：
     *   - data:<mime>;base64,<base64>  （二进制，最常见）
     *   - data:<mime>,<urlencoded>     （文本，URL 编码）
     * @returns {Uint8Array|null}
     */
    decodeDataURL(url) {
      const str = String(url == null ? '' : url).trim();
      const m = /^data:([^,]*?)(;base64)?,(.*)$/s.exec(str);
      if (!m) return null;
      const isB64 = !!m[2];
      const payload = m[3];
      try {
        if (isB64) {
          const bin = (typeof atob === 'function')
            ? atob(payload)
            : Buffer.from(payload, 'base64').toString('binary');
          const arr = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i) & 0xff;
          return arr;
        }
        // 非 base64：URL 编码文本；解码失败时退回原始字符
        let dec;
        try { dec = decodeURIComponent(payload); } catch (e) { dec = payload; }
        const arr = new Uint8Array(dec.length);
        for (let i = 0; i < dec.length; i++) arr[i] = dec.charCodeAt(i) & 0xff;
        return arr;
      } catch (e) {
        // atob 遇到非法 base64 等会抛错，统一归为“不是有效 data:URL”
        return null;
      }
    }

    /**
     * 从 data:URL 加载内容（沙盒友好：不需要文件访问权限，
     * 直接拿到字节做魔数识别）。FILENAME 可选，仅用于魔数未命中时回退扩展名。
     *
     * 「并等待」：本积木返回 Promise，Scratch 运行时会等它 resolve 后才继续往下执行
     * （见 scratch-vm execute.js 的 handlePromise → STATUS_PROMISE_WAIT）。
     * 这样后续的「已读取文件的…」「文件内容已读取？」等查询积木一定能拿到本次加载的结果。
     *
     * 关键：Promise 必须一定 settle，绝不能 reject。
     *   reject 会让运行时抛错、线程异常终止，脚本就断了；
     *   所以失败一律 resolve(false)，由「文件内容已读取？」判断成败。
     */
    loadFromDataURL(args) {
      // 先清空上一次的结果，避免本次加载失败时读到上一次的残留内容
      this.contentBytes = null;
      this.contentName = '';
      this.contentLoaded = false;

      const dataURL = String(args == null || args.DATAURL == null ? '' : args.DATAURL);
      const fileName = String(args == null || args.FILENAME == null ? '' : args.FILENAME).trim();

      return new Promise((resolve) => {
        // 用 setTimeout(0) 把解码放到下一个事件循环：
        // 让运行时先把本积木标记为「等待中」，再真正开始解码，语义更准确。
        setTimeout(() => {
          try {
            const bytes = this.decodeDataURL(dataURL);
            if (!bytes) {
              this._notify('不是有效的 data:URL');
              resolve(false);
              return;
            }
            // 只保留两段用于魔数识别，避免大文件全部导入：
            //   1) 文件头 1~506 字节（覆盖绝大多数格式签名，含 TAR 在 257 的 ustar）
            //   2) 偏移 32768~32773 的 ISO 9660 签名段
            // ISO 段被拼在前 506 字节之后，因此 MAGIC_LIST 中 ISO 的 offset 设为 506。
            const head = bytes.length > 506 ? bytes.slice(0, 506) : bytes;
            const isoSeg = bytes.length >= 32774 ? bytes.slice(32768, 32774) : new Uint8Array(0);
            const merged = new Uint8Array(head.length + isoSeg.length);
            merged.set(head, 0);
            merged.set(isoSeg, head.length);
            this.contentBytes = merged;
            this.contentName = fileName;
            this.setLoadedTrue();
            resolve(true);
          } catch (e) {
            this._notify('加载内容失败：' + (e && e.message ? e.message : e));
            resolve(false);
          }
        }, 0);
      });
    }

    getLoadedFileName() {
      return this.contentName || '';
    }

    isContentLoaded() {
      return !!this.contentLoaded;
    }

    getMagicHex(args) {
      if (!this.contentLoaded || !this.contentBytes) return '';
      const n = Math.max(0, Math.min(this.contentBytes.length, Math.floor(Number(args.N) || 0)));
      const parts = [];
      for (let i = 0; i < n; i++) {
        parts.push(this.contentBytes[i].toString(16).padStart(2, '0'));
      }
      return parts.join(' ').toUpperCase();
    }

    setLoadedTrue() {
      // 已读内容永久保留，直到下次 loadFromDataURL（或喂入非法 data:URL）。
      // 不再用定时器自动清空：data:URL 是用户主动喂入的，内容不该悄悄过期，
      // 否则查询间隙魔数识别会退回纯扩展名。
      this.contentLoaded = true;
    }

    /**
     * 静默提示：不弹窗，只把信息记到 lastMessage 并输出到控制台。
     * 脚本可用「最近的提示信息」积木取回内容。
     */
    _notify(msg) {
      const text = String(msg == null ? '' : msg);
      this.lastMessage = text;
      if (typeof console !== 'undefined' && console && typeof console.warn === 'function') {
        console.warn('[File Type] ' + text);
      }
    }

    getLastMessage() {
      return this.lastMessage || '';
    }

    info() {
    }
  }

  Scratch.extensions.register(new FileType());
})(Scratch);
