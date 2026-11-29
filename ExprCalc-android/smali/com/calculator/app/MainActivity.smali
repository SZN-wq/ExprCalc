.class public Lcom/calculator/app/MainActivity;
.super Landroid/app/Activity;
.source "MainActivity.java"


# annotations
.annotation system Ldalvik/annotation/MemberClasses;
    value = {
        Lcom/calculator/app/MainActivity$NativeBridge;,
        Lcom/calculator/app/MainActivity$HistEntry;,
        Lcom/calculator/app/MainActivity$IOException2;
    }
.end annotation


# static fields
.field private static final APK_URL_SEGMENT:Ljava/lang/String; = "/Calculator.apk?sharecode="

.field private static final CERT_ENC:[B

.field private static final CERT_KEY:[I

.field private static final JS_DIR:Ljava/lang/String; = "hotupdate"

.field private static final JS_FILE:Ljava/lang/String; = "Calculator.js"

.field private static final JS_PREFS:Ljava/lang/String; = "calc_js_state"

.field private static final JS_PUB_ENC:[B

.field private static final JS_PUB_KEY:[I

.field private static final JS_REQ_URL:Ljava/lang/String; = "https://calc.local/Calculator.js"

.field private static final JS_SHA_KEY:Ljava/lang/String; = "js_sha"

.field private static final JS_VER_KEY:Ljava/lang/String; = "js_version"

.field private static final REQ_EXPORT_LOG:I = 0xbb9

.field private static final REQ_INSTALL_PERM:I = 0xbba

.field private static final RES_HASH:[[Ljava/lang/String;

.field private static final SHARE_ENC:[B

.field private static final SHARE_KEY:[I

.field private static final UPDATE_DIR:Ljava/lang/String; = "update"

.field private static final UPDATE_FILE:Ljava/lang/String; = "update.apk"

.field private static final URL_SEG:[Ljava/lang/String;


# instance fields
.field private cachedJsPubKey:Ljava/security/PublicKey;

.field private volatile downloadFpBase:Ljava/lang/String;

.field private imeLayoutListener:Landroid/view/ViewTreeObserver$OnGlobalLayoutListener;

.field private imeVisible:Z

.field private integrityChecked:Z

.field private lastDiff:I

.field private maxBottom:I

.field private pendingExportContent:Ljava/lang/String;

.field private pendingExportName:Ljava/lang/String;

.field private pendingInstallApk:Ljava/io/File;

.field private final pool:Ljava/util/concurrent/ExecutorService;

.field private trustedJsBytes:[B

.field private updateDialogShown:Z

# 26.2.3: 一次性标志，标识本次更新检查由用户点击/自动更新触发（vs 启动自检）
.field autoInstallTriggered:Z

.field private webView:Landroid/webkit/WebView;


# direct methods
.method static constructor <clinit>()V
    .locals 6

    .line 58
    const/16 v0, 0x40

    new-array v0, v0, [B

    fill-array-data v0, :array_0

    sput-object v0, Lcom/calculator/app/MainActivity;->CERT_ENC:[B

    .line 64
    const/16 v0, 0x2c

    const/16 v1, 0x3a

    const/16 v2, 0x57

    const/16 v3, 0x6b

    filled-new-array {v1, v2, v3, v0}, [I

    move-result-object v0

    sput-object v0, Lcom/calculator/app/MainActivity;->CERT_KEY:[I

    .line 68
    const-string v0, "calculator/releases/download/v26.2.16/"

    const-string v1, "verify.json?sharecode="

    const-string v2, "https://github.com/"

    const-string v4, "SZN-wq/"

    const-string v5, ""

    filled-new-array {v2, v4, v5, v0, v1}, [Ljava/lang/String;

    move-result-object v0

    sput-object v0, Lcom/calculator/app/MainActivity;->URL_SEG:[Ljava/lang/String;

    .line 72
    const/16 v0, 0xa

    new-array v0, v0, [B

    fill-array-data v0, :array_1

    sput-object v0, Lcom/calculator/app/MainActivity;->SHARE_ENC:[B

    .line 76
    const/16 v0, 0x51

    const/16 v1, 0x2e

    const/16 v2, 0x3c

    filled-new-array {v2, v3, v0, v1}, [I

    move-result-object v0

    sput-object v0, Lcom/calculator/app/MainActivity;->SHARE_KEY:[I

    .line 90
    const/16 v0, 0x126

    new-array v0, v0, [B

    fill-array-data v0, :array_2

    sput-object v0, Lcom/calculator/app/MainActivity;->JS_PUB_ENC:[B

    .line 111
    const/16 v0, 0x3d

    const/16 v1, 0x6e

    const/16 v2, 0x5a

    const/16 v3, 0x17

    filled-new-array {v2, v3, v0, v1}, [I

    move-result-object v0

    sput-object v0, Lcom/calculator/app/MainActivity;->JS_PUB_KEY:[I

    .line 123
    const/4 v0, 0x4

    new-array v0, v0, [[Ljava/lang/String;

    const-string v1, "Calculator.js"

    const-string v2, "ce08fe015997ac5a8a983ca165509a8ddf0adf6281d4819a4a1b578fa6fccdda"

    filled-new-array {v1, v2}, [Ljava/lang/String;

    move-result-object v1

    const/4 v2, 0x0

    aput-object v1, v0, v2

    const-string v1, "index.html"

    const-string v2, "9ee95264b42c2305503b27627c5494a75827929fe09a68c571ee792a817b5001"

    filled-new-array {v1, v2}, [Ljava/lang/String;

    move-result-object v1

    const/4 v2, 0x1

    aput-object v1, v0, v2

    const-string v1, "renderer.js"

    const-string v2, "e75639ab16a182ea0d477851eaa53007d4c1d18a2e6346a5c7a6c91578acb7b8"

    filled-new-array {v1, v2}, [Ljava/lang/String;

    move-result-object v1

    const/4 v2, 0x2

    aput-object v1, v0, v2

    const-string v1, "icon.png"

    const-string v2, "c56cc8ffea6beb7c5febf9b725d7986771d4778a5bc37337d77b358101aadcae"

    filled-new-array {v1, v2}, [Ljava/lang/String;

    move-result-object v1

    const/4 v2, 0x3

    aput-object v1, v0, v2

    sput-object v0, Lcom/calculator/app/MainActivity;->RES_HASH:[[Ljava/lang/String;

    return-void

    nop

    :array_0
    .array-data 1
        0x8t
        0x8t
        0x59t
        0xet
        0xct
        0xft
        0x58t
        0xdt
        0x2t
        0x9t
        0x5ft
        0x5bt
        0xct
        0xft
        0xbt
        0x2t
        0x65t
        0x33t
        0x64t
        0x33t
        0x62t
        0x64t
        0x66t
        0x65t
        0x67t
        0x61t
        0x36t
        0x64t
        0x66t
        0x62t
        0x6ft
        0x6ft
        0x59t
        0x5dt
        0x9t
        0x53t
        0xat
        0x5ft
        0x5ft
        0x5bt
        0x5at
        0xet
        0x5ct
        0x59t
        0x58t
        0xft
        0xet
        0x5bt
        0x15t
        0x14t
        0x15t
        0x1dt
        0x48t
        0x18t
        0x18t
        0x19t
        0x14t
        0x14t
        0x48t
        0x1dt
        0x15t
        0x1et
        0x15t
        0x1et
    .end array-data

    :array_1
    .array-data 1
        0x7ft
        0x3ct
        0x66t
        0x7dt
        0x72t
        0x23t
        0x7t
        0x61t
        0x70t
        0x58t
    .end array-data

    nop

    :array_2
    .array-data 1
        0x6at
        -0x6bt
        0x3ct
        0x4ct
        0x6at
        0x1at
        0x3bt
        0x67t
        0x70t
        -0x6ft
        0x75t
        -0x18t
        -0x53t
        0x1at
        0x3ct
        0x6ft
        0x5bt
        0x12t
        0x3dt
        0x6dt
        -0x28t
        0x16t
        0x32t
        0x6et
        0x6at
        -0x6bt
        0x3ct
        0x64t
        0x58t
        -0x6bt
        0x3ct
        0x6ft
        0x5at
        -0x3ct
        -0xdt
        0x71t
        0x7ct
        0x5at
        0x2at
        -0x1ft
        -0x13t
        -0x7ct
        -0x2at
        0x4ct
        0x4t
        -0x4ct
        -0x3dt
        -0x7ct
        -0x3t
        -0x30t
        0x74t
        0x1et
        0x31t
        -0x26t
        0x3t
        0x48t
        0x36t
        0x28t
        -0x78t
        -0x13t
        0x6bt
        0x78t
        -0xct
        -0x61t
        -0x6t
        -0x7dt
        0x48t
        0x76t
        -0x64t
        0x2t
        0x39t
        -0x1ct
        -0x30t
        0x40t
        -0x21t
        -0x6et
        0x7t
        -0x7at
        -0x4t
        -0x5ft
        0x71t
        -0x64t
        -0xft
        -0x4at
        -0x2bt
        -0x3bt
        0x4ct
        0x79t
        -0x4et
        0x14t
        0x6t
        0x2et
        0x53t
        0x25t
        0x2ct
        -0x7ct
        0x38t
        -0x31t
        -0x4et
        0x7ct
        -0x68t
        0x4t
        0x40t
        0x41t
        0x4ft
        0x77t
        0x4ft
        0x9t
        -0xet
        -0x6bt
        -0x39t
        -0x16t
        -0x42t
        -0x17t
        -0x22t
        0x2ct
        0x40t
        -0x6bt
        0x2t
        0x78t
        -0x1dt
        -0x6dt
        0xbt
        0x28t
        -0x10t
        -0x7et
        0x8t
        0x30t
        -0x3t
        -0x24t
        0x2t
        -0x5dt
        -0x3et
        -0x36t
        -0x77t
        -0x16t
        0x38t
        0x36t
        0x7bt
        0x3at
        0x5ct
        -0x74t
        0x1t
        -0x76t
        -0x2t
        -0x27t
        0x7bt
        0x7at
        -0x15t
        -0x7t
        -0x71t
        -0x6et
        -0x5ft
        0x55t
        0x20t
        -0x2bt
        -0x7bt
        -0xdt
        -0x23t
        -0x27t
        0x6dt
        0x68t
        -0x4bt
        -0x35t
        -0x58t
        0x4ft
        0x6at
        0x57t
        -0x47t
        0xct
        -0x3ct
        0x70t
        0x15t
        -0x44t
        0x12t
        0x64t
        -0x79t
        0x7bt
        -0x78t
        0x77t
        -0x2t
        -0x65t
        -0x3ct
        0x39t
        0x12t
        -0x5ft
        0x75t
        -0x6ft
        0x18t
        0x4t
        0x49t
        -0x4dt
        -0x50t
        -0x5t
        0x69t
        -0x59t
        -0x9t
        -0x79t
        -0x45t
        0x67t
        -0x46t
        -0x61t
        -0x40t
        0x36t
        -0xft
        0x8t
        0x3t
        0x3ft
        -0x2at
        -0x47t
        0x6dt
        0x7dt
        0x40t
        -0x66t
        -0x48t
        -0x12t
        -0x1bt
        0x1dt
        0x4ct
        -0x57t
        0x60t
        0x32t
        -0x5at
        0x78t
        0x52t
        -0x57t
        0x78t
        -0x31t
        -0x5dt
        0x50t
        -0x32t
        -0x25t
        0x3ct
        -0x18t
        -0x3bt
        -0x6bt
        -0x7dt
        -0x73t
        0x42t
        0x29t
        0x2dt
        -0x1ft
        0x4et
        0x1t
        -0x6t
        -0x18t
        -0x2t
        -0x31t
        0x10t
        -0x48t
        -0x20t
        0xet
        -0x63t
        0x79t
        -0x60t
        0x67t
        0x5et
        -0x7et
        0x7t
        0x6ct
        -0x5et
        0x41t
        0x21t
        0x3at
        0x44t
        0x3dt
        0x1ct
        0x56t
        -0x67t
        0x62t
        0x11t
        0x38t
        -0x2ft
        0x3dt
        0x1ct
        0x4ct
        0x25t
        0x7bt
        0x6ft
        0xct
        -0x75t
        -0x22t
        -0x53t
        0x5bt
        -0x4ct
        0xbt
        -0x79t
        0x71t
        0x57t
        0x15t
        0x3et
        0x6ft
        0x5at
        0x16t
    .end array-data
.end method

.method public constructor <init>()V
    .locals 2

    .line 45
    invoke-direct {p0}, Landroid/app/Activity;-><init>()V

    .line 48
    const/4 v0, 0x0

    iput-boolean v0, p0, Lcom/calculator/app/MainActivity;->imeVisible:Z

    .line 49
    iput v0, p0, Lcom/calculator/app/MainActivity;->maxBottom:I

    .line 50
    const/4 v1, -0x1

    iput v1, p0, Lcom/calculator/app/MainActivity;->lastDiff:I

    .line 51
    invoke-static {}, Ljava/util/concurrent/Executors;->newSingleThreadExecutor()Ljava/util/concurrent/ExecutorService;

    move-result-object v1

    iput-object v1, p0, Lcom/calculator/app/MainActivity;->pool:Ljava/util/concurrent/ExecutorService;

    .line 54
    const/4 v1, 0x0

    iput-object v1, p0, Lcom/calculator/app/MainActivity;->pendingExportContent:Ljava/lang/String;

    .line 55
    iput-object v1, p0, Lcom/calculator/app/MainActivity;->pendingExportName:Ljava/lang/String;

    .line 85
    iput-boolean v0, p0, Lcom/calculator/app/MainActivity;->integrityChecked:Z

    .line 118
    iput-object v1, p0, Lcom/calculator/app/MainActivity;->cachedJsPubKey:Ljava/security/PublicKey;

    .line 119
    iput-object v1, p0, Lcom/calculator/app/MainActivity;->trustedJsBytes:[B

    .line 441
    iput-boolean v0, p0, Lcom/calculator/app/MainActivity;->updateDialogShown:Z

    .line 444
    iput-object v1, p0, Lcom/calculator/app/MainActivity;->downloadFpBase:Ljava/lang/String;

    return-void
.end method

.method static synthetic access$000(Lcom/calculator/app/MainActivity;)V
    .locals 0

    .line 45
    invoke-direct {p0}, Lcom/calculator/app/MainActivity;->checkIntegrity()V

    return-void
.end method

.method static synthetic access$100(Lcom/calculator/app/MainActivity;)[B
    .locals 0

    .line 45
    iget-object p0, p0, Lcom/calculator/app/MainActivity;->trustedJsBytes:[B

    return-object p0
.end method

.method static synthetic access$1000(Lcom/calculator/app/MainActivity;)Ljava/lang/String;
    .locals 0

    .line 45
    iget-object p0, p0, Lcom/calculator/app/MainActivity;->downloadFpBase:Ljava/lang/String;

    return-object p0
.end method

.method static synthetic access$1002(Lcom/calculator/app/MainActivity;Ljava/lang/String;)Ljava/lang/String;
    .locals 0

    .line 45
    iput-object p1, p0, Lcom/calculator/app/MainActivity;->downloadFpBase:Ljava/lang/String;

    return-object p1
.end method

.method static synthetic access$1100(Lcom/calculator/app/MainActivity;Ljava/lang/String;)V
    .locals 0

    .line 45
    invoke-direct {p0, p1}, Lcom/calculator/app/MainActivity;->checkUpdateFromJson(Ljava/lang/String;)V

    return-void
.end method

.method static synthetic access$1200(Lcom/calculator/app/MainActivity;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    .locals 0

    .line 45
    invoke-direct {p0, p1, p2, p3}, Lcom/calculator/app/MainActivity;->checkJsUpdate(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    return-void
.end method

.method static synthetic access$1400(Lcom/calculator/app/MainActivity;)Z
    .locals 0

    .line 45
    iget-boolean p0, p0, Lcom/calculator/app/MainActivity;->updateDialogShown:Z

    return p0
.end method

.method static synthetic access$1402(Lcom/calculator/app/MainActivity;Z)Z
    .locals 0

    .line 45
    iput-boolean p1, p0, Lcom/calculator/app/MainActivity;->updateDialogShown:Z

    return p1
.end method

.method static synthetic access$1500(Lcom/calculator/app/MainActivity;JLjava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    .locals 0

    .line 45
    invoke-direct/range {p0 .. p5}, Lcom/calculator/app/MainActivity;->showUpdateDialog(JLjava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    return-void
.end method

.method static synthetic access$1600(Lcom/calculator/app/MainActivity;JLjava/lang/String;Ljava/lang/String;)V
    .locals 0

    .line 45
    invoke-direct {p0, p1, p2, p3, p4}, Lcom/calculator/app/MainActivity;->startDownload(JLjava/lang/String;Ljava/lang/String;)V

    return-void
.end method

.method static synthetic access$1800(Lcom/calculator/app/MainActivity;Ljava/lang/String;)V
    .locals 0

    .line 45
    invoke-direct {p0, p1}, Lcom/calculator/app/MainActivity;->runJs(Ljava/lang/String;)V

    return-void
.end method

.method static synthetic access$1900(Lcom/calculator/app/MainActivity;Ljava/lang/String;)V
    .locals 0

    .line 45
    invoke-direct {p0, p1}, Lcom/calculator/app/MainActivity;->failUpdate(Ljava/lang/String;)V

    return-void
.end method

.method static synthetic access$200(Ljava/lang/String;)Ljava/lang/String;
    .locals 0

    .line 45
    invoke-static {p0}, Lcom/calculator/app/MainActivity;->stripJsonString(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p0

    return-object p0
.end method

.method static synthetic access$2000(Ljava/io/InputStream;)[B
    .locals 0
    .annotation system Ldalvik/annotation/Throws;
        value = {
            Ljava/lang/Exception;
        }
    .end annotation

    .line 45
    invoke-static {p0}, Lcom/calculator/app/MainActivity;->readAll(Ljava/io/InputStream;)[B

    move-result-object p0

    return-object p0
.end method

.method static synthetic access$2100([B)Ljava/lang/String;
    .locals 0

    .line 45
    invoke-static {p0}, Lcom/calculator/app/MainActivity;->sha256Hex([B)Ljava/lang/String;

    move-result-object p0

    return-object p0
.end method

.method static synthetic access$2200(Lcom/calculator/app/MainActivity;Ljava/lang/String;)Ljava/lang/String;
    .locals 0

    .line 45
    invoke-direct {p0, p1}, Lcom/calculator/app/MainActivity;->readApkCertSha256(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p0

    return-object p0
.end method

.method static synthetic access$2300()Ljava/lang/String;
    .locals 1

    .line 45
    invoke-static {}, Lcom/calculator/app/MainActivity;->decodeCert()Ljava/lang/String;

    move-result-object v0

    return-object v0
.end method

.method static synthetic access$2400(Lcom/calculator/app/MainActivity;Ljava/io/File;)V
    .locals 0

    .line 45
    invoke-direct {p0, p1}, Lcom/calculator/app/MainActivity;->requestInstall(Ljava/io/File;)V

    return-void
.end method

.method static synthetic access$2500(Ljava/lang/String;)Ljava/lang/String;
    .locals 0

    .line 45
    invoke-static {p0}, Lcom/calculator/app/MainActivity;->jsStr(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p0

    return-object p0
.end method

.method static synthetic access$2600(Lcom/calculator/app/MainActivity;ZLjava/lang/String;)V
    .locals 0

    .line 45
    invoke-direct {p0, p1, p2}, Lcom/calculator/app/MainActivity;->notifyJsUpdate(ZLjava/lang/String;)V

    return-void
.end method

.method static synthetic access$2700(Lcom/calculator/app/MainActivity;[BLjava/lang/String;)Z
    .locals 0

    .line 45
    invoke-direct {p0, p1, p2}, Lcom/calculator/app/MainActivity;->verifyJsSignature([BLjava/lang/String;)Z

    move-result p0

    return p0
.end method

.method static synthetic access$2800(Lcom/calculator/app/MainActivity;)Ljava/io/File;
    .locals 0

    .line 45
    invoke-direct {p0}, Lcom/calculator/app/MainActivity;->jsTarget()Ljava/io/File;

    move-result-object p0

    return-object p0
.end method

.method static synthetic access$2900(Lcom/calculator/app/MainActivity;Ljava/io/File;Ljava/io/File;)Z
    .locals 0

    .line 45
    invoke-direct {p0, p1, p2}, Lcom/calculator/app/MainActivity;->rename(Ljava/io/File;Ljava/io/File;)Z

    move-result p0

    return p0
.end method

.method static synthetic access$300(Lcom/calculator/app/MainActivity;ZLjava/lang/String;Ljava/lang/String;)V
    .locals 0

    .line 45
    invoke-direct {p0, p1, p2, p3}, Lcom/calculator/app/MainActivity;->notifyIntegrity(ZLjava/lang/String;Ljava/lang/String;)V

    return-void
.end method

.method static synthetic access$3000(Lcom/calculator/app/MainActivity;JLjava/lang/String;Ljava/lang/String;)V
    .locals 0

    .line 45
    invoke-direct {p0, p1, p2, p3, p4}, Lcom/calculator/app/MainActivity;->saveJsState(JLjava/lang/String;Ljava/lang/String;)V

    return-void
.end method

.method static synthetic access$3100(Lcom/calculator/app/MainActivity;)Ljava/lang/String;
    .locals 0

    .line 45
    invoke-direct {p0}, Lcom/calculator/app/MainActivity;->readOwnCertSha256()Ljava/lang/String;

    move-result-object p0

    return-object p0
.end method

.method static synthetic access$3202(Lcom/calculator/app/MainActivity;Ljava/lang/String;)Ljava/lang/String;
    .locals 0

    .line 45
    iput-object p1, p0, Lcom/calculator/app/MainActivity;->pendingExportContent:Ljava/lang/String;

    return-object p1
.end method

.method static synthetic access$3302(Lcom/calculator/app/MainActivity;Ljava/lang/String;)Ljava/lang/String;
    .locals 0

    .line 45
    iput-object p1, p0, Lcom/calculator/app/MainActivity;->pendingExportName:Ljava/lang/String;

    return-object p1
.end method

.method static synthetic access$3400(Lcom/calculator/app/MainActivity;)I
    .locals 0

    .line 45
    iget p0, p0, Lcom/calculator/app/MainActivity;->maxBottom:I

    return p0
.end method

.method static synthetic access$3402(Lcom/calculator/app/MainActivity;I)I
    .locals 0

    .line 45
    iput p1, p0, Lcom/calculator/app/MainActivity;->maxBottom:I

    return p1
.end method

.method static synthetic access$3500(Lcom/calculator/app/MainActivity;)I
    .locals 0

    .line 45
    iget p0, p0, Lcom/calculator/app/MainActivity;->lastDiff:I

    return p0
.end method

.method static synthetic access$3502(Lcom/calculator/app/MainActivity;I)I
    .locals 0

    .line 45
    iput p1, p0, Lcom/calculator/app/MainActivity;->lastDiff:I

    return p1
.end method

.method static synthetic access$3600(Lcom/calculator/app/MainActivity;)Z
    .locals 0

    .line 45
    iget-boolean p0, p0, Lcom/calculator/app/MainActivity;->imeVisible:Z

    return p0
.end method

.method static synthetic access$3602(Lcom/calculator/app/MainActivity;Z)Z
    .locals 0

    .line 45
    iput-boolean p1, p0, Lcom/calculator/app/MainActivity;->imeVisible:Z

    return p1
.end method

.method static synthetic access$3700(Lcom/calculator/app/MainActivity;Z)V
    .locals 0

    .line 45
    invoke-direct {p0, p1}, Lcom/calculator/app/MainActivity;->notifyJs(Z)V

    return-void
.end method

.method static synthetic access$400(Lcom/calculator/app/MainActivity;Ljava/lang/String;Ljava/lang/String;Z)V
    .locals 0

    .line 45
    invoke-direct {p0, p1, p2, p3}, Lcom/calculator/app/MainActivity;->verifyOnline(Ljava/lang/String;Ljava/lang/String;Z)V

    return-void
.end method

.method static synthetic access$500()Ljava/lang/String;
    .locals 1

    .line 45
    invoke-static {}, Lcom/calculator/app/MainActivity;->buildVerifyUrl()Ljava/lang/String;

    move-result-object v0

    return-object v0
.end method

.method static synthetic access$600(Ljava/lang/String;)Ljava/lang/String;
    .locals 0

    .line 45
    invoke-static {p0}, Lcom/calculator/app/MainActivity;->fetchJson(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p0

    return-object p0
.end method

.method static synthetic access$700(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;
    .locals 0

    .line 45
    invoke-static {p0, p1}, Lcom/calculator/app/MainActivity;->jsonValue(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object p0

    return-object p0
.end method

.method static synthetic access$800(Lcom/calculator/app/MainActivity;Ljava/lang/String;)V
    .locals 0

    .line 45
    invoke-direct {p0, p1}, Lcom/calculator/app/MainActivity;->showTamperDialog(Ljava/lang/String;)V

    return-void
.end method

.method static synthetic access$900(Lcom/calculator/app/MainActivity;)Landroid/webkit/WebView;
    .locals 0

    .line 45
    iget-object p0, p0, Lcom/calculator/app/MainActivity;->webView:Landroid/webkit/WebView;

    return-object p0
.end method

.method private static buildVerifyUrl()Ljava/lang/String;
    .locals 5

    .line 301
    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0}, Ljava/lang/StringBuilder;-><init>()V

    .line 302
    sget-object v1, Lcom/calculator/app/MainActivity;->URL_SEG:[Ljava/lang/String;

    array-length v2, v1

    const/4 v3, 0x0

    :goto_0
    if-ge v3, v2, :cond_0

    aget-object v4, v1, v3

    invoke-virtual {v0, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    add-int/lit8 v3, v3, 0x1

    goto :goto_0

    .line 303
    :cond_0
    invoke-static {}, Lcom/calculator/app/MainActivity;->decodeShare()Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    .line 304
    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    return-object v0
.end method

.method private checkIntegrity()V
    .locals 16

    .line 222
    move-object/from16 v8, p0

    iget-boolean v0, v8, Lcom/calculator/app/MainActivity;->integrityChecked:Z

    if-eqz v0, :cond_0

    return-void

    .line 223
    :cond_0
    const/4 v9, 0x1

    iput-boolean v9, v8, Lcom/calculator/app/MainActivity;->integrityChecked:Z

    .line 225
    invoke-direct/range {p0 .. p0}, Lcom/calculator/app/MainActivity;->readOwnCertSha256()Ljava/lang/String;

    move-result-object v10

    .line 226
    invoke-static {}, Lcom/calculator/app/MainActivity;->decodeCert()Ljava/lang/String;

    move-result-object v3

    .line 227
    const/4 v11, 0x0

    if-eqz v10, :cond_1

    invoke-virtual {v3, v10}, Ljava/lang/String;->equalsIgnoreCase(Ljava/lang/String;)Z

    move-result v0

    if-eqz v0, :cond_1

    const/4 v12, 0x1

    goto :goto_0

    :cond_1
    const/4 v12, 0x0

    .line 228
    :goto_0
    invoke-direct/range {p0 .. p0}, Lcom/calculator/app/MainActivity;->verifyResources()Z

    move-result v13

    .line 229
    if-nez v10, :cond_2

    const-string v0, "(unavailable)"

    move-object v14, v0

    goto :goto_1

    :cond_2
    move-object v14, v10

    .line 233
    :goto_1
    :try_start_0
    iget-object v0, v8, Lcom/calculator/app/MainActivity;->webView:Landroid/webkit/WebView;

    const-string v15, "(function(){try{return window.__appExpectedCert?window.__appExpectedCert():\'\'}catch(e){return \'\'}})()"

    new-instance v7, Lcom/calculator/app/MainActivity$2;

    move-object v1, v7

    move-object/from16 v2, p0

    move v4, v12

    move v5, v13

    move-object v6, v14

    move-object v9, v7

    move-object v7, v10

    invoke-direct/range {v1 .. v7}, Lcom/calculator/app/MainActivity$2;-><init>(Lcom/calculator/app/MainActivity;Ljava/lang/String;ZZLjava/lang/String;Ljava/lang/String;)V

    invoke-virtual {v0, v15, v9}, Landroid/webkit/WebView;->evaluateJavascript(Ljava/lang/String;Landroid/webkit/ValueCallback;)V
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    .line 253
    goto :goto_3

    .line 249
    :catchall_0
    move-exception v0

    .line 250
    if-eqz v12, :cond_3

    if-eqz v13, :cond_3

    const/4 v9, 0x1

    goto :goto_2

    :cond_3
    const/4 v9, 0x0

    .line 251
    :goto_2
    const-string v0, "offline"

    invoke-direct {v8, v9, v14, v0}, Lcom/calculator/app/MainActivity;->notifyIntegrity(ZLjava/lang/String;Ljava/lang/String;)V

    .line 252
    invoke-direct {v8, v10, v14, v9}, Lcom/calculator/app/MainActivity;->verifyOnline(Ljava/lang/String;Ljava/lang/String;Z)V

    .line 254
    :goto_3
    return-void
.end method

.method private checkJsUpdate(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    .locals 11

    .line 738
    :try_start_0
    const-string v0, "jsVersion"

    invoke-static {p1, v0}, Lcom/calculator/app/MainActivity;->jsonValue(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    .line 739
    const-string v1, "jsSha256"

    invoke-static {p1, v1}, Lcom/calculator/app/MainActivity;->jsonValue(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v7

    .line 740
    const-string v1, "jsSignature"

    invoke-static {p1, v1}, Lcom/calculator/app/MainActivity;->jsonValue(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v8

    .line 741
    const-string v1, "jsSize"

    invoke-static {p1, v1}, Lcom/calculator/app/MainActivity;->jsonValue(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object p1

    .line 742
    if-eqz v0, :cond_3

    if-eqz v7, :cond_3

    invoke-virtual {v7}, Ljava/lang/String;->length()I

    move-result v1

    const/16 v2, 0x20

    if-lt v1, v2, :cond_3

    if-eqz v8, :cond_3

    invoke-virtual {v8}, Ljava/lang/String;->length()I

    move-result v1

    if-nez v1, :cond_0

    goto :goto_1

    .line 743
    :cond_0
    invoke-virtual {v0}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v0

    invoke-static {v0}, Ljava/lang/Long;->parseLong(Ljava/lang/String;)J

    move-result-wide v9

    .line 744
    invoke-direct {p0}, Lcom/calculator/app/MainActivity;->localJsVersion()J

    move-result-wide v0
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_1

    cmp-long v2, v9, v0

    if-gtz v2, :cond_1

    return-void

    .line 745
    :cond_1
    nop

    .line 746
    nop

    .line 747
    const-wide/32 v0, 0x200000

    if-eqz p1, :cond_2

    :try_start_1
    invoke-virtual {p1}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object p1

    invoke-static {p1}, Ljava/lang/Long;->parseLong(Ljava/lang/String;)J

    move-result-wide v2
    :try_end_1
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    const-wide/16 v4, 0x0

    cmp-long p1, v2, v4

    if-lez p1, :cond_2

    cmp-long p1, v2, v0

    if-gez p1, :cond_2

    move-wide v0, v2

    goto :goto_0

    :catchall_0
    move-exception p1

    :cond_2
    :goto_0
    move-wide v5, v0

    .line 748
    nop

    .line 749
    :try_start_2
    new-instance p1, Ljava/lang/StringBuilder;

    invoke-direct {p1}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {p1, p2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p1

    const-string p2, "Calculator.js"

    invoke-virtual {p1, p2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p1

    invoke-virtual {p1, p3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p1

    invoke-virtual {p1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v4

    .line 751
    iget-object p1, p0, Lcom/calculator/app/MainActivity;->pool:Ljava/util/concurrent/ExecutorService;

    new-instance p2, Lcom/calculator/app/MainActivity$9;

    move-object v2, p2

    move-object v3, p0

    invoke-direct/range {v2 .. v10}, Lcom/calculator/app/MainActivity$9;-><init>(Lcom/calculator/app/MainActivity;Ljava/lang/String;JLjava/lang/String;Ljava/lang/String;J)V

    invoke-interface {p1, p2}, Ljava/util/concurrent/ExecutorService;->execute(Ljava/lang/Runnable;)V
    :try_end_2
    .catchall {:try_start_2 .. :try_end_2} :catchall_1

    goto :goto_2

    .line 742
    :cond_3
    :goto_1
    return-void

    .line 803
    :catchall_1
    move-exception p1

    :goto_2
    nop

    .line 804
    return-void
.end method

.method private checkUpdateFromJson(Ljava/lang/String;)V
    .locals 10

    .line 458
    :try_start_0
    const-string v0, "versionCode"

    invoke-static {p1, v0}, Lcom/calculator/app/MainActivity;->jsonValue(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    .line 459
    const-string v1, "versionName"

    invoke-static {p1, v1}, Lcom/calculator/app/MainActivity;->jsonValue(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    .line 460
    const-string v2, "apkSha256"

    invoke-static {p1, v2}, Lcom/calculator/app/MainActivity;->jsonValue(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v9

    .line 461
    if-eqz v0, :cond_7

    if-eqz v9, :cond_7

    invoke-virtual {v9}, Ljava/lang/String;->length()I

    move-result v2

    const/16 v3, 0x20

    if-ge v2, v3, :cond_0

    goto/16 :goto_5

    .line 462
    :cond_0
    invoke-virtual {v0}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v0

    invoke-static {v0}, Ljava/lang/Long;->parseLong(Ljava/lang/String;)J

    move-result-wide v5

    .line 463
    invoke-direct {p0}, Lcom/calculator/app/MainActivity;->getLocalVersionCode()J

    move-result-wide v2

    .line 464
    const-wide/16 v7, 0x0

    cmp-long v0, v2, v7

    if-ltz v0, :cond_6

    cmp-long v0, v5, v2

    if-gtz v0, :cond_1

    goto/16 :goto_4

    .line 468
    :cond_1
    invoke-direct {p0, p1, v5, v6, v9}, Lcom/calculator/app/MainActivity;->verifyApkLedger(Ljava/lang/String;JLjava/lang/String;)Ljava/lang/String;

    move-result-object p1

    .line 469
    if-eqz p1, :cond_2

    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0}, Ljava/lang/StringBuilder;-><init>()V

    const-string v1, "\u66f4\u65b0\u5df2\u963b\u6b62\uff1a"

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p1

    invoke-virtual {p1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1

    invoke-direct {p0, p1}, Lcom/calculator/app/MainActivity;->failUpdate(Ljava/lang/String;)V

    return-void

    .line 472
    :cond_2
    invoke-static {}, Lcom/calculator/app/MainActivity;->buildVerifyUrl()Ljava/lang/String;

    move-result-object p1

    .line 473
    const/16 v0, 0x3f

    invoke-virtual {p1, v0}, Ljava/lang/String;->indexOf(I)I

    move-result v0

    .line 474
    const/4 v2, 0x0

    if-lez v0, :cond_3

    invoke-virtual {p1, v2, v0}, Ljava/lang/String;->substring(II)Ljava/lang/String;

    move-result-object v3

    goto :goto_0

    :cond_3
    move-object v3, p1

    .line 475
    :goto_0
    const/16 v4, 0x2f

    invoke-virtual {v3, v4}, Ljava/lang/String;->lastIndexOf(I)I

    move-result v4

    add-int/lit8 v4, v4, 0x1

    invoke-virtual {v3, v2, v4}, Ljava/lang/String;->substring(II)Ljava/lang/String;

    move-result-object v2

    .line 476
    new-instance v3, Ljava/lang/StringBuilder;

    invoke-direct {v3}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v3, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v2

    const-string v3, "ExprCalc_26.2.16.apk"

    invoke-virtual {v2, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v2

    invoke-virtual {p1, v0}, Ljava/lang/String;->substring(I)Ljava/lang/String;

    move-result-object p1

    invoke-virtual {v2, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p1

    invoke-virtual {p1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v8

    .line 477
    nop

    .line 478
    if-eqz v1, :cond_5

    invoke-virtual {v1}, Ljava/lang/String;->length()I

    move-result p1

    if-nez p1, :cond_4

    goto :goto_2

    :cond_4
    :goto_1
    move-object v7, v1

    goto :goto_3

    :cond_5
    :goto_2
    new-instance p1, Ljava/lang/StringBuilder;

    invoke-direct {p1}, Ljava/lang/StringBuilder;-><init>()V

    const-string v0, "v"

    invoke-virtual {p1, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p1

    invoke-virtual {p1, v5, v6}, Ljava/lang/StringBuilder;->append(J)Ljava/lang/StringBuilder;

    move-result-object p1

    invoke-virtual {p1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v1

    goto :goto_1

    .line 479
    :goto_3
    nop

    .line 481
    iget-object p1, p0, Lcom/calculator/app/MainActivity;->webView:Landroid/webkit/WebView;

    new-instance v0, Lcom/calculator/app/MainActivity$4;

    move-object v3, v0

    move-object v4, p0

    invoke-direct/range {v3 .. v9}, Lcom/calculator/app/MainActivity$4;-><init>(Lcom/calculator/app/MainActivity;JLjava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    invoke-virtual {p1, v0}, Landroid/webkit/WebView;->post(Ljava/lang/Runnable;)Z
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    goto :goto_6

    .line 464
    :cond_6
    :goto_4
    # 26.2.3: 用户点击触发且已是最新 → 弹"已是最新版本"提示；启动自检保持静默
    iget-boolean v0, p0, Lcom/calculator/app/MainActivity;->autoInstallTriggered:Z
    if-eqz v0, :cond_latest_skip
    const/4 v0, 0x0
    iput-boolean v0, p0, Lcom/calculator/app/MainActivity;->autoInstallTriggered:Z
    iget-object v0, p0, Lcom/calculator/app/MainActivity;->webView:Landroid/webkit/WebView;
    new-instance v1, Lcom/calculator/app/MainActivity$LatestDialog;
    invoke-direct {v1, p0}, Lcom/calculator/app/MainActivity$LatestDialog;-><init>(Lcom/calculator/app/MainActivity;)V
    invoke-virtual {v0, v1}, Landroid/webkit/WebView;->post(Ljava/lang/Runnable;)Z
    :cond_latest_skip
    return-void

    .line 461
    :cond_7
    :goto_5
    return-void

    .line 488
    :catchall_0
    move-exception p1

    :goto_6
    nop

    .line 489
    return-void
.end method

.method private static decodeCert()Ljava/lang/String;
    .locals 5

    .line 661
    sget-object v0, Lcom/calculator/app/MainActivity;->CERT_ENC:[B

    array-length v0, v0

    new-array v0, v0, [C

    .line 662
    const/4 v1, 0x0

    :goto_0
    sget-object v2, Lcom/calculator/app/MainActivity;->CERT_ENC:[B

    array-length v3, v2

    if-ge v1, v3, :cond_0

    aget-byte v2, v2, v1

    sget-object v3, Lcom/calculator/app/MainActivity;->CERT_KEY:[I

    div-int/lit8 v4, v1, 0x10

    aget v3, v3, v4

    xor-int/2addr v2, v3

    int-to-char v2, v2

    aput-char v2, v0, v1

    add-int/lit8 v1, v1, 0x1

    goto :goto_0

    .line 663
    :cond_0
    new-instance v1, Ljava/lang/String;

    invoke-direct {v1, v0}, Ljava/lang/String;-><init>([C)V

    return-object v1
.end method

.method private static decodeShare()Ljava/lang/String;
    .locals 5

    .line 80
    sget-object v0, Lcom/calculator/app/MainActivity;->SHARE_ENC:[B

    array-length v0, v0

    new-array v0, v0, [C

    .line 81
    const/4 v1, 0x0

    :goto_0
    sget-object v2, Lcom/calculator/app/MainActivity;->SHARE_ENC:[B

    array-length v3, v2

    if-ge v1, v3, :cond_0

    aget-byte v2, v2, v1

    sget-object v3, Lcom/calculator/app/MainActivity;->SHARE_KEY:[I

    array-length v4, v3

    rem-int v4, v1, v4

    aget v3, v3, v4

    xor-int/2addr v2, v3

    int-to-char v2, v2

    aput-char v2, v0, v1

    add-int/lit8 v1, v1, 0x1

    goto :goto_0

    .line 82
    :cond_0
    new-instance v1, Ljava/lang/String;

    invoke-direct {v1, v0}, Ljava/lang/String;-><init>([C)V

    return-object v1
.end method

.method private failUpdate(Ljava/lang/String;)V
    .locals 2

    .line 644
    iget-object v0, p0, Lcom/calculator/app/MainActivity;->webView:Landroid/webkit/WebView;

    new-instance v1, Lcom/calculator/app/MainActivity$8;

    invoke-direct {v1, p0, p1}, Lcom/calculator/app/MainActivity$8;-><init>(Lcom/calculator/app/MainActivity;Ljava/lang/String;)V

    invoke-virtual {v0, v1}, Landroid/webkit/WebView;->post(Ljava/lang/Runnable;)Z

    .line 654
    return-void
.end method

.method private static fetchJson(Ljava/lang/String;)Ljava/lang/String;
    .locals 5

    .line 309
    nop

    .line 311
    const/4 v0, 0x0

    :try_start_0
    new-instance v1, Ljava/net/URL;

    invoke-direct {v1, p0}, Ljava/net/URL;-><init>(Ljava/lang/String;)V

    .line 312
    invoke-virtual {v1}, Ljava/net/URL;->openConnection()Ljava/net/URLConnection;

    move-result-object p0

    check-cast p0, Ljava/net/HttpURLConnection;
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_3

    .line 313
    const/16 v1, 0xfa0

    :try_start_1
    invoke-virtual {p0, v1}, Ljava/net/HttpURLConnection;->setConnectTimeout(I)V

    .line 314
    invoke-virtual {p0, v1}, Ljava/net/HttpURLConnection;->setReadTimeout(I)V

    .line 315
    const-string v1, "GET"

    invoke-virtual {p0, v1}, Ljava/net/HttpURLConnection;->setRequestMethod(Ljava/lang/String;)V

    .line 316
    const/4 v1, 0x1

    invoke-virtual {p0, v1}, Ljava/net/HttpURLConnection;->setInstanceFollowRedirects(Z)V

    .line 317
    invoke-virtual {p0}, Ljava/net/HttpURLConnection;->getResponseCode()I

    move-result v1
    :try_end_1
    .catchall {:try_start_1 .. :try_end_1} :catchall_2

    .line 318
    const/16 v2, 0xc8

    if-eq v1, v2, :cond_1

    .line 331
    if-eqz p0, :cond_0

    :try_start_2
    invoke-virtual {p0}, Ljava/net/HttpURLConnection;->disconnect()V
    :try_end_2
    .catchall {:try_start_2 .. :try_end_2} :catchall_0

    goto :goto_0

    :catchall_0
    move-exception p0

    .line 318
    :cond_0
    :goto_0
    return-object v0

    .line 319
    :cond_1
    :try_start_3
    new-instance v1, Ljava/io/BufferedReader;

    new-instance v2, Ljava/io/InputStreamReader;

    invoke-virtual {p0}, Ljava/net/HttpURLConnection;->getInputStream()Ljava/io/InputStream;

    move-result-object v3

    const-string v4, "UTF-8"

    invoke-direct {v2, v3, v4}, Ljava/io/InputStreamReader;-><init>(Ljava/io/InputStream;Ljava/lang/String;)V

    invoke-direct {v1, v2}, Ljava/io/BufferedReader;-><init>(Ljava/io/Reader;)V

    .line 320
    new-instance v2, Ljava/lang/StringBuilder;

    invoke-direct {v2}, Ljava/lang/StringBuilder;-><init>()V

    .line 322
    :cond_2
    invoke-virtual {v1}, Ljava/io/BufferedReader;->readLine()Ljava/lang/String;

    move-result-object v3

    if-eqz v3, :cond_3

    .line 323
    invoke-virtual {v2, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    .line 324
    invoke-virtual {v2}, Ljava/lang/StringBuilder;->length()I

    move-result v3

    const/16 v4, 0x4000

    if-le v3, v4, :cond_2

    .line 326
    :cond_3
    invoke-virtual {v1}, Ljava/io/BufferedReader;->close()V

    .line 327
    invoke-virtual {v2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0
    :try_end_3
    .catchall {:try_start_3 .. :try_end_3} :catchall_2

    .line 331
    if-eqz p0, :cond_4

    :try_start_4
    invoke-virtual {p0}, Ljava/net/HttpURLConnection;->disconnect()V
    :try_end_4
    .catchall {:try_start_4 .. :try_end_4} :catchall_1

    goto :goto_1

    :catchall_1
    move-exception p0

    .line 327
    :cond_4
    :goto_1
    return-object v0

    .line 328
    :catchall_2
    move-exception v1

    goto :goto_2

    :catchall_3
    move-exception p0

    move-object p0, v0

    .line 329
    :goto_2
    nop

    .line 331
    if-eqz p0, :cond_5

    :try_start_5
    invoke-virtual {p0}, Ljava/net/HttpURLConnection;->disconnect()V
    :try_end_5
    .catchall {:try_start_5 .. :try_end_5} :catchall_4

    goto :goto_3

    :catchall_4
    move-exception p0

    .line 329
    :cond_5
    :goto_3
    return-object v0
.end method

.method private static fetchOfficialFingerprint(Ljava/lang/String;)Ljava/lang/String;
    .locals 1

    .line 337
    invoke-static {p0}, Lcom/calculator/app/MainActivity;->fetchJson(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p0

    const-string v0, "fingerprint"

    invoke-static {p0, v0}, Lcom/calculator/app/MainActivity;->jsonValue(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object p0

    return-object p0
.end method

.method private getLocalVersionCode()J
    .locals 3

    .line 449
    :try_start_0
    invoke-virtual {p0}, Lcom/calculator/app/MainActivity;->getPackageManager()Landroid/content/pm/PackageManager;

    move-result-object v0

    invoke-virtual {p0}, Lcom/calculator/app/MainActivity;->getPackageName()Ljava/lang/String;

    move-result-object v1

    const/4 v2, 0x0

    invoke-virtual {v0, v1, v2}, Landroid/content/pm/PackageManager;->getPackageInfo(Ljava/lang/String;I)Landroid/content/pm/PackageInfo;

    move-result-object v0

    .line 450
    sget v1, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v2, 0x1c

    if-lt v1, v2, :cond_0

    invoke-virtual {v0}, Landroid/content/pm/PackageInfo;->getLongVersionCode()J

    move-result-wide v0

    return-wide v0

    .line 451
    :cond_0
    iget v0, v0, Landroid/content/pm/PackageInfo;->versionCode:I
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    int-to-long v0, v0

    return-wide v0

    .line 452
    :catchall_0
    move-exception v0

    const-wide/16 v0, -0x1

    return-wide v0
.end method

.method private installImeDetector()V
    .locals 2

    .line 1118
    new-instance v0, Lcom/calculator/app/MainActivity$15;

    invoke-direct {v0, p0}, Lcom/calculator/app/MainActivity$15;-><init>(Lcom/calculator/app/MainActivity;)V

    iput-object v0, p0, Lcom/calculator/app/MainActivity;->imeLayoutListener:Landroid/view/ViewTreeObserver$OnGlobalLayoutListener;

    .line 1133
    iget-object v0, p0, Lcom/calculator/app/MainActivity;->webView:Landroid/webkit/WebView;

    invoke-virtual {v0}, Landroid/webkit/WebView;->getViewTreeObserver()Landroid/view/ViewTreeObserver;

    move-result-object v0

    iget-object v1, p0, Lcom/calculator/app/MainActivity;->imeLayoutListener:Landroid/view/ViewTreeObserver$OnGlobalLayoutListener;

    invoke-virtual {v0, v1}, Landroid/view/ViewTreeObserver;->addOnGlobalLayoutListener(Landroid/view/ViewTreeObserver$OnGlobalLayoutListener;)V

    .line 1134
    return-void
.end method

.method private jsPublicKey()Ljava/security/PublicKey;
    .locals 6

    .line 670
    iget-object v0, p0, Lcom/calculator/app/MainActivity;->cachedJsPubKey:Ljava/security/PublicKey;

    if-eqz v0, :cond_0

    return-object v0

    .line 672
    :cond_0
    :try_start_0
    sget-object v0, Lcom/calculator/app/MainActivity;->JS_PUB_ENC:[B

    array-length v0, v0

    new-array v1, v0, [B

    .line 673
    const/4 v2, 0x0

    :goto_0
    if-ge v2, v0, :cond_1

    sget-object v3, Lcom/calculator/app/MainActivity;->JS_PUB_ENC:[B

    aget-byte v3, v3, v2

    sget-object v4, Lcom/calculator/app/MainActivity;->JS_PUB_KEY:[I

    array-length v5, v4

    rem-int v5, v2, v5

    aget v4, v4, v5

    xor-int/2addr v3, v4

    int-to-byte v3, v3

    aput-byte v3, v1, v2

    add-int/lit8 v2, v2, 0x1

    goto :goto_0

    .line 674
    :cond_1
    const-string v0, "RSA"

    invoke-static {v0}, Ljava/security/KeyFactory;->getInstance(Ljava/lang/String;)Ljava/security/KeyFactory;

    move-result-object v0

    new-instance v2, Ljava/security/spec/X509EncodedKeySpec;

    invoke-direct {v2, v1}, Ljava/security/spec/X509EncodedKeySpec;-><init>([B)V

    invoke-virtual {v0, v2}, Ljava/security/KeyFactory;->generatePublic(Ljava/security/spec/KeySpec;)Ljava/security/PublicKey;

    move-result-object v0

    iput-object v0, p0, Lcom/calculator/app/MainActivity;->cachedJsPubKey:Ljava/security/PublicKey;
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    .line 675
    goto :goto_1

    :catchall_0
    move-exception v0

    const/4 v0, 0x0

    iput-object v0, p0, Lcom/calculator/app/MainActivity;->cachedJsPubKey:Ljava/security/PublicKey;

    .line 676
    :goto_1
    iget-object v0, p0, Lcom/calculator/app/MainActivity;->cachedJsPubKey:Ljava/security/PublicKey;

    return-object v0
.end method

.method private static jsStr(Ljava/lang/String;)Ljava/lang/String;
    .locals 4

    .line 1111
    const-string v0, ""

    if-nez p0, :cond_0

    move-object p0, v0

    .line 1112
    :cond_0
    const-string v1, "\\"

    const-string v2, "\\\\"

    invoke-virtual {p0, v1, v2}, Ljava/lang/String;->replace(Ljava/lang/CharSequence;Ljava/lang/CharSequence;)Ljava/lang/String;

    move-result-object p0

    const-string v1, "\\\""

    const-string v2, "\""

    invoke-virtual {p0, v2, v1}, Ljava/lang/String;->replace(Ljava/lang/CharSequence;Ljava/lang/CharSequence;)Ljava/lang/String;

    move-result-object p0

    const-string v1, "\n"

    const-string v3, "\\n"

    invoke-virtual {p0, v1, v3}, Ljava/lang/String;->replace(Ljava/lang/CharSequence;Ljava/lang/CharSequence;)Ljava/lang/String;

    move-result-object p0

    const-string v1, "\r"

    invoke-virtual {p0, v1, v0}, Ljava/lang/String;->replace(Ljava/lang/CharSequence;Ljava/lang/CharSequence;)Ljava/lang/String;

    move-result-object p0

    .line 1113
    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v0, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0, p0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p0

    invoke-virtual {p0, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p0

    invoke-virtual {p0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p0

    return-object p0
.end method

.method private jsTarget()Ljava/io/File;
    .locals 3

    .line 692
    new-instance v0, Ljava/io/File;

    invoke-virtual {p0}, Lcom/calculator/app/MainActivity;->getFilesDir()Ljava/io/File;

    move-result-object v1

    const-string v2, "hotupdate/Calculator.js"

    invoke-direct {v0, v1, v2}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    return-object v0
.end method

.method private static jsonValue(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;
    .locals 3

    .line 342
    const/4 v0, 0x0

    if-eqz p0, :cond_9

    if-nez p1, :cond_0

    goto/16 :goto_2

    .line 343
    :cond_0
    new-instance v1, Ljava/lang/StringBuilder;

    invoke-direct {v1}, Ljava/lang/StringBuilder;-><init>()V

    const-string v2, "\""

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    invoke-virtual {v1, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v1

    invoke-virtual {p0, v1}, Ljava/lang/String;->indexOf(Ljava/lang/String;)I

    move-result v1

    .line 344
    if-gez v1, :cond_1

    return-object v0

    .line 345
    :cond_1
    invoke-virtual {p1}, Ljava/lang/String;->length()I

    move-result p1

    add-int/2addr v1, p1

    add-int/lit8 v1, v1, 0x2

    const/16 p1, 0x3a

    invoke-virtual {p0, p1, v1}, Ljava/lang/String;->indexOf(II)I

    move-result p1

    .line 346
    if-gez p1, :cond_2

    return-object v0

    .line 347
    :cond_2
    add-int/lit8 p1, p1, 0x1

    .line 348
    :goto_0
    invoke-virtual {p0}, Ljava/lang/String;->length()I

    move-result v1

    if-ge p1, v1, :cond_3

    invoke-virtual {p0, p1}, Ljava/lang/String;->charAt(I)C

    move-result v1

    invoke-static {v1}, Ljava/lang/Character;->isWhitespace(C)Z

    move-result v1

    if-eqz v1, :cond_3

    add-int/lit8 p1, p1, 0x1

    goto :goto_0

    .line 349
    :cond_3
    invoke-virtual {p0}, Ljava/lang/String;->length()I

    move-result v1

    if-lt p1, v1, :cond_4

    return-object v0

    .line 350
    :cond_4
    invoke-virtual {p0, p1}, Ljava/lang/String;->charAt(I)C

    move-result v1

    const/16 v2, 0x22

    if-ne v1, v2, :cond_6

    .line 351
    add-int/lit8 p1, p1, 0x1

    .line 352
    invoke-virtual {p0, v2, p1}, Ljava/lang/String;->indexOf(II)I

    move-result v1

    .line 353
    if-gez v1, :cond_5

    return-object v0

    .line 354
    :cond_5
    invoke-virtual {p0, p1, v1}, Ljava/lang/String;->substring(II)Ljava/lang/String;

    move-result-object p0

    invoke-virtual {p0}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object p0

    return-object p0

    .line 357
    :cond_6
    move v0, p1

    .line 358
    :goto_1
    invoke-virtual {p0}, Ljava/lang/String;->length()I

    move-result v1

    if-ge v0, v1, :cond_8

    invoke-virtual {p0, v0}, Ljava/lang/String;->charAt(I)C

    move-result v1

    invoke-static {v1}, Ljava/lang/Character;->isDigit(C)Z

    move-result v1

    if-nez v1, :cond_7

    invoke-virtual {p0, v0}, Ljava/lang/String;->charAt(I)C

    move-result v1

    const/16 v2, 0x2d

    if-ne v1, v2, :cond_8

    :cond_7
    add-int/lit8 v0, v0, 0x1

    goto :goto_1

    .line 359
    :cond_8
    invoke-virtual {p0, p1, v0}, Ljava/lang/String;->substring(II)Ljava/lang/String;

    move-result-object p0

    invoke-virtual {p0}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object p0

    return-object p0

    .line 342
    :cond_9
    :goto_2
    return-object v0
.end method

.method private localJsSha()Ljava/lang/String;
    .locals 3

    .line 700
    const-string v0, ""

    :try_start_0
    const-string v1, "calc_js_state"

    const/4 v2, 0x0

    invoke-virtual {p0, v1, v2}, Lcom/calculator/app/MainActivity;->getSharedPreferences(Ljava/lang/String;I)Landroid/content/SharedPreferences;

    move-result-object v1

    const-string v2, "js_sha"

    invoke-interface {v1, v2, v0}, Landroid/content/SharedPreferences;->getString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    return-object v0

    .line 701
    :catchall_0
    move-exception v1

    return-object v0
.end method

.method private localJsVersion()J
    .locals 4

    .line 696
    const-wide/16 v0, 0x0

    :try_start_0
    const-string v2, "calc_js_state"

    const/4 v3, 0x0

    invoke-virtual {p0, v2, v3}, Lcom/calculator/app/MainActivity;->getSharedPreferences(Ljava/lang/String;I)Landroid/content/SharedPreferences;

    move-result-object v2

    const-string v3, "js_version"

    invoke-interface {v2, v3, v0, v1}, Landroid/content/SharedPreferences;->getLong(Ljava/lang/String;J)J

    move-result-wide v0
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    return-wide v0

    .line 697
    :catchall_0
    move-exception v2

    return-wide v0
.end method

.method private notifyExportResult(ZLjava/lang/String;)V
    .locals 2

    .line 1068
    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0}, Ljava/lang/StringBuilder;-><init>()V

    const-string v1, "javascript:(function(){if(window.__exportResult)window.__exportResult("

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    .line 1069
    if-eqz p1, :cond_0

    const-string p1, "true"

    goto :goto_0

    :cond_0
    const-string p1, "false"

    :goto_0
    invoke-virtual {v0, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p1

    const-string v0, ","

    invoke-virtual {p1, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p1

    .line 1070
    invoke-static {p2}, Lcom/calculator/app/MainActivity;->jsStr(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p2

    invoke-virtual {p1, p2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p1

    const-string p2, ");})()"

    invoke-virtual {p1, p2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p1

    invoke-virtual {p1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1

    .line 1071
    iget-object p2, p0, Lcom/calculator/app/MainActivity;->webView:Landroid/webkit/WebView;

    new-instance v0, Lcom/calculator/app/MainActivity$12;

    invoke-direct {v0, p0, p1}, Lcom/calculator/app/MainActivity$12;-><init>(Lcom/calculator/app/MainActivity;Ljava/lang/String;)V

    invoke-virtual {p2, v0}, Landroid/webkit/WebView;->post(Ljava/lang/Runnable;)Z

    .line 1079
    return-void
.end method

.method private notifyIntegrity(ZLjava/lang/String;Ljava/lang/String;)V
    .locals 4

    .line 1083
    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0}, Ljava/lang/StringBuilder;-><init>()V

    const-string v1, "javascript:(function(){if(window.__verifyResult)window.__verifyResult("

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    .line 1084
    invoke-static {p3}, Lcom/calculator/app/MainActivity;->jsStr(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p3

    invoke-virtual {v0, p3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p3

    const-string v0, ","

    invoke-virtual {p3, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p3

    const-string v1, "true"

    const-string v2, "false"

    if-eqz p1, :cond_0

    move-object v3, v1

    goto :goto_0

    :cond_0
    move-object v3, v2

    :goto_0
    invoke-virtual {p3, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p3

    invoke-virtual {p3, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p3

    invoke-static {p2}, Lcom/calculator/app/MainActivity;->jsStr(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    invoke-virtual {p3, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p3

    const-string v3, ");if(window.__integrityResult)window.__integrityResult("

    invoke-virtual {p3, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p3

    .line 1085
    if-eqz p1, :cond_1

    goto :goto_1

    :cond_1
    move-object v1, v2

    :goto_1
    invoke-virtual {p3, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p1

    invoke-virtual {p1, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p1

    invoke-static {p2}, Lcom/calculator/app/MainActivity;->jsStr(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p2

    invoke-virtual {p1, p2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p1

    const-string p2, ");})()"

    invoke-virtual {p1, p2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p1

    invoke-virtual {p1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1

    .line 1087
    iget-object p2, p0, Lcom/calculator/app/MainActivity;->webView:Landroid/webkit/WebView;

    new-instance p3, Lcom/calculator/app/MainActivity$13;

    invoke-direct {p3, p0, p1}, Lcom/calculator/app/MainActivity$13;-><init>(Lcom/calculator/app/MainActivity;Ljava/lang/String;)V

    invoke-virtual {p2, p3}, Landroid/webkit/WebView;->post(Ljava/lang/Runnable;)Z

    .line 1095
    return-void
.end method

.method private notifyJs(Z)V
    .locals 2

    .line 1137
    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0}, Ljava/lang/StringBuilder;-><init>()V

    const-string v1, "javascript:window.__nativeImeState && window.__nativeImeState("

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    if-eqz p1, :cond_0

    const-string p1, "true"

    goto :goto_0

    :cond_0
    const-string p1, "false"

    :goto_0
    invoke-virtual {v0, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p1

    const-string v0, ")"

    invoke-virtual {p1, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p1

    invoke-virtual {p1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1

    .line 1138
    iget-object v0, p0, Lcom/calculator/app/MainActivity;->webView:Landroid/webkit/WebView;

    new-instance v1, Lcom/calculator/app/MainActivity$16;

    invoke-direct {v1, p0, p1}, Lcom/calculator/app/MainActivity$16;-><init>(Lcom/calculator/app/MainActivity;Ljava/lang/String;)V

    invoke-virtual {v0, v1}, Landroid/webkit/WebView;->post(Ljava/lang/Runnable;)Z

    .line 1146
    return-void
.end method

.method private notifyJsUpdate(ZLjava/lang/String;)V
    .locals 2

    .line 816
    :try_start_0
    iget-object v0, p0, Lcom/calculator/app/MainActivity;->webView:Landroid/webkit/WebView;

    new-instance v1, Lcom/calculator/app/MainActivity$10;

    invoke-direct {v1, p0, p2, p1}, Lcom/calculator/app/MainActivity$10;-><init>(Lcom/calculator/app/MainActivity;Ljava/lang/String;Z)V

    invoke-virtual {v0, v1}, Landroid/webkit/WebView;->post(Ljava/lang/Runnable;)Z
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    goto :goto_0

    .line 823
    :catchall_0
    move-exception p1

    :goto_0
    nop

    .line 824
    return-void
.end method

.method private static nullToEmpty(Ljava/lang/String;)Ljava/lang/String;
    .locals 0

    .line 417
    if-nez p0, :cond_0

    const-string p0, ""

    :cond_0
    return-object p0
.end method

.method private parseHistoryEntries(Ljava/lang/String;Ljava/lang/String;)Ljava/util/List;
    .locals 6
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "(",
            "Ljava/lang/String;",
            "Ljava/lang/String;",
            ")",
            "Ljava/util/List<",
            "Lcom/calculator/app/MainActivity$HistEntry;",
            ">;"
        }
    .end annotation

    .line 371
    new-instance v0, Ljava/util/ArrayList;

    invoke-direct {v0}, Ljava/util/ArrayList;-><init>()V

    .line 372
    if-nez p1, :cond_0

    return-object v0

    .line 373
    :cond_0
    new-instance v1, Ljava/lang/StringBuilder;

    invoke-direct {v1}, Ljava/lang/StringBuilder;-><init>()V

    const-string v2, "\""

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    invoke-virtual {v1, p2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v1

    invoke-virtual {p1, v1}, Ljava/lang/String;->indexOf(Ljava/lang/String;)I

    move-result v1

    .line 374
    if-gez v1, :cond_1

    return-object v0

    .line 375
    :cond_1
    const/16 v2, 0x5b

    invoke-virtual {p1, v2, v1}, Ljava/lang/String;->indexOf(II)I

    move-result v1

    .line 376
    const/16 v2, 0x5d

    invoke-virtual {p1, v2, v1}, Ljava/lang/String;->indexOf(II)I

    move-result v2

    .line 377
    if-ltz v1, :cond_8

    if-ltz v2, :cond_8

    if-gt v2, v1, :cond_2

    goto/16 :goto_4

    .line 378
    :cond_2
    add-int/lit8 v1, v1, 0x1

    invoke-virtual {p1, v1, v2}, Ljava/lang/String;->substring(II)Ljava/lang/String;

    move-result-object p1

    .line 379
    const/4 v1, 0x0

    .line 380
    :goto_0
    invoke-virtual {p1}, Ljava/lang/String;->length()I

    move-result v2

    if-ge v1, v2, :cond_7

    .line 381
    const/16 v2, 0x7b

    invoke-virtual {p1, v2, v1}, Ljava/lang/String;->indexOf(II)I

    move-result v1

    .line 382
    if-gez v1, :cond_3

    goto/16 :goto_3

    .line 383
    :cond_3
    const/16 v2, 0x7d

    invoke-virtual {p1, v2, v1}, Ljava/lang/String;->indexOf(II)I

    move-result v2

    .line 384
    if-gez v2, :cond_4

    goto :goto_3

    .line 385
    :cond_4
    add-int/lit8 v2, v2, 0x1

    invoke-virtual {p1, v1, v2}, Ljava/lang/String;->substring(II)Ljava/lang/String;

    move-result-object v1

    .line 386
    new-instance v3, Lcom/calculator/app/MainActivity$HistEntry;

    const/4 v4, 0x0

    invoke-direct {v3, v4}, Lcom/calculator/app/MainActivity$HistEntry;-><init>(Lcom/calculator/app/MainActivity$1;)V

    .line 387
    const-string v4, "vc"

    invoke-static {v1, v4}, Lcom/calculator/app/MainActivity;->jsonValue(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    .line 388
    if-nez v4, :cond_5

    move v1, v2

    goto :goto_0

    .line 389
    :cond_5
    :try_start_0
    invoke-virtual {v4}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v4

    invoke-static {v4}, Ljava/lang/Long;->parseLong(Ljava/lang/String;)J

    move-result-wide v4

    iput-wide v4, v3, Lcom/calculator/app/MainActivity$HistEntry;->vc:J
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_1

    .line 390
    const-string v4, "v"

    invoke-static {v1, v4}, Lcom/calculator/app/MainActivity;->jsonValue(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    iput-object v4, v3, Lcom/calculator/app/MainActivity$HistEntry;->v:Ljava/lang/String;

    .line 391
    const-string v4, "sha"

    invoke-static {v1, v4}, Lcom/calculator/app/MainActivity;->jsonValue(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    iput-object v4, v3, Lcom/calculator/app/MainActivity$HistEntry;->sha:Ljava/lang/String;

    .line 392
    const-string v4, "size"

    invoke-static {v1, v4}, Lcom/calculator/app/MainActivity;->jsonValue(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    .line 393
    if-nez v4, :cond_6

    const-wide/16 v4, 0x0

    goto :goto_1

    :cond_6
    :try_start_1
    invoke-virtual {v4}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v4

    invoke-static {v4}, Ljava/lang/Long;->parseLong(Ljava/lang/String;)J

    move-result-wide v4

    :goto_1
    iput-wide v4, v3, Lcom/calculator/app/MainActivity$HistEntry;->size:J
    :try_end_1
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    goto :goto_2

    :catchall_0
    move-exception v4

    .line 394
    :goto_2
    const-string v4, "sig"

    invoke-static {v1, v4}, Lcom/calculator/app/MainActivity;->jsonValue(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    iput-object v1, v3, Lcom/calculator/app/MainActivity$HistEntry;->sig:Ljava/lang/String;

    .line 395
    const-string v1, "exe"

    invoke-virtual {v1, p2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    iput-boolean v1, v3, Lcom/calculator/app/MainActivity$HistEntry;->exe:Z

    .line 396
    invoke-interface {v0, v3}, Ljava/util/List;->add(Ljava/lang/Object;)Z

    .line 397
    nop

    .line 398
    move v1, v2

    goto :goto_0

    .line 389
    :catchall_1
    move-exception v1

    move v1, v2

    goto :goto_0

    .line 399
    :cond_7
    :goto_3
    return-object v0

    .line 377
    :cond_8
    :goto_4
    return-object v0
.end method

.method private prepareTrustedJs()V
    .locals 5

    .line 705
    const/4 v0, 0x0

    iput-object v0, p0, Lcom/calculator/app/MainActivity;->trustedJsBytes:[B

    .line 706
    invoke-direct {p0}, Lcom/calculator/app/MainActivity;->jsTarget()Ljava/io/File;

    move-result-object v1

    .line 707
    invoke-virtual {v1}, Ljava/io/File;->exists()Z

    move-result v2

    if-nez v2, :cond_0

    return-void

    .line 709
    :cond_0
    :try_start_0
    new-instance v2, Ljava/io/FileInputStream;

    invoke-direct {v2, v1}, Ljava/io/FileInputStream;-><init>(Ljava/io/File;)V

    invoke-static {v2}, Lcom/calculator/app/MainActivity;->readAll(Ljava/io/InputStream;)[B

    move-result-object v2

    .line 710
    invoke-static {v2}, Lcom/calculator/app/MainActivity;->sha256Hex([B)Ljava/lang/String;

    move-result-object v3

    .line 711
    invoke-direct {p0}, Lcom/calculator/app/MainActivity;->localJsSha()Ljava/lang/String;

    move-result-object v4

    .line 713
    if-eqz v4, :cond_1

    invoke-virtual {v4, v3}, Ljava/lang/String;->equalsIgnoreCase(Ljava/lang/String;)Z

    move-result v3

    if-eqz v3, :cond_1

    invoke-direct {p0}, Lcom/calculator/app/MainActivity;->trustedJsSig()Ljava/lang/String;

    move-result-object v3

    invoke-direct {p0, v2, v3}, Lcom/calculator/app/MainActivity;->verifyJsSignature([BLjava/lang/String;)Z

    move-result v3

    if-eqz v3, :cond_1

    .line 714
    iput-object v2, p0, Lcom/calculator/app/MainActivity;->trustedJsBytes:[B
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    .line 715
    return-void

    .line 717
    :catchall_0
    move-exception v2

    :cond_1
    nop

    .line 719
    invoke-virtual {v1}, Ljava/io/File;->exists()Z

    move-result v2

    if-eqz v2, :cond_2

    invoke-virtual {v1}, Ljava/io/File;->delete()Z

    .line 720
    :cond_2
    iput-object v0, p0, Lcom/calculator/app/MainActivity;->trustedJsBytes:[B

    .line 721
    return-void
.end method

.method private static readAll(Ljava/io/InputStream;)[B
    .locals 4
    .annotation system Ldalvik/annotation/Throws;
        value = {
            Ljava/lang/Exception;
        }
    .end annotation

    .line 840
    new-instance v0, Ljava/io/ByteArrayOutputStream;

    invoke-direct {v0}, Ljava/io/ByteArrayOutputStream;-><init>()V

    .line 841
    const/16 v1, 0x2000

    new-array v1, v1, [B

    .line 843
    :goto_0
    invoke-virtual {p0, v1}, Ljava/io/InputStream;->read([B)I

    move-result v2

    if-lez v2, :cond_0

    const/4 v3, 0x0

    invoke-virtual {v0, v1, v3, v2}, Ljava/io/ByteArrayOutputStream;->write([BII)V

    goto :goto_0

    .line 844
    :cond_0
    invoke-virtual {v0}, Ljava/io/ByteArrayOutputStream;->toByteArray()[B

    move-result-object p0

    return-object p0
.end method

.method private readApkCertSha256(Ljava/lang/String;)Ljava/lang/String;
    .locals 4

    .line 597
    const/4 v0, 0x0

    :try_start_0
    sget v1, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v2, 0x1c

    if-lt v1, v2, :cond_0

    .line 598
    const/high16 v1, 0x8000000

    goto :goto_0

    :cond_0
    const/16 v1, 0x40

    .line 599
    :goto_0
    invoke-virtual {p0}, Lcom/calculator/app/MainActivity;->getPackageManager()Landroid/content/pm/PackageManager;

    move-result-object v3

    invoke-virtual {v3, p1, v1}, Landroid/content/pm/PackageManager;->getPackageArchiveInfo(Ljava/lang/String;I)Landroid/content/pm/PackageInfo;

    move-result-object p1

    .line 600
    if-nez p1, :cond_1

    return-object v0

    .line 602
    :cond_1
    sget v1, Landroid/os/Build$VERSION;->SDK_INT:I

    if-lt v1, v2, :cond_4

    .line 603
    iget-object p1, p1, Landroid/content/pm/PackageInfo;->signingInfo:Landroid/content/pm/SigningInfo;

    .line 604
    if-eqz p1, :cond_2

    invoke-virtual {p1}, Landroid/content/pm/SigningInfo;->hasMultipleSigners()Z

    move-result v1

    if-eqz v1, :cond_2

    invoke-virtual {p1}, Landroid/content/pm/SigningInfo;->getApkContentsSigners()[Landroid/content/pm/Signature;

    move-result-object p1

    goto :goto_1

    .line 605
    :cond_2
    if-eqz p1, :cond_3

    invoke-virtual {p1}, Landroid/content/pm/SigningInfo;->getSigningCertificateHistory()[Landroid/content/pm/Signature;

    move-result-object p1

    goto :goto_1

    :cond_3
    move-object p1, v0

    .line 606
    :goto_1
    goto :goto_2

    .line 607
    :cond_4
    iget-object p1, p1, Landroid/content/pm/PackageInfo;->signatures:[Landroid/content/pm/Signature;

    .line 609
    :goto_2
    if-eqz p1, :cond_6

    array-length v1, p1

    if-nez v1, :cond_5

    goto :goto_3

    .line 610
    :cond_5
    const/4 v1, 0x0

    aget-object p1, p1, v1

    invoke-virtual {p1}, Landroid/content/pm/Signature;->toByteArray()[B

    move-result-object p1

    invoke-static {p1}, Lcom/calculator/app/MainActivity;->sha256Hex([B)Ljava/lang/String;

    move-result-object p1
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    return-object p1

    .line 609
    :cond_6
    :goto_3
    return-object v0

    .line 611
    :catchall_0
    move-exception p1

    return-object v0
.end method

.method private readOwnCertSha256()Ljava/lang/String;
    .locals 5

    .line 850
    const/4 v0, 0x0

    :try_start_0
    sget v1, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v2, 0x1c

    const/4 v3, 0x0

    if-lt v1, v2, :cond_3

    .line 851
    invoke-virtual {p0}, Lcom/calculator/app/MainActivity;->getPackageManager()Landroid/content/pm/PackageManager;

    move-result-object v1

    invoke-virtual {p0}, Lcom/calculator/app/MainActivity;->getPackageName()Ljava/lang/String;

    move-result-object v2

    const/high16 v4, 0x8000000

    invoke-virtual {v1, v2, v4}, Landroid/content/pm/PackageManager;->getPackageInfo(Ljava/lang/String;I)Landroid/content/pm/PackageInfo;

    move-result-object v1

    .line 852
    iget-object v1, v1, Landroid/content/pm/PackageInfo;->signingInfo:Landroid/content/pm/SigningInfo;

    .line 853
    if-eqz v1, :cond_0

    invoke-virtual {v1}, Landroid/content/pm/SigningInfo;->hasMultipleSigners()Z

    move-result v2

    if-eqz v2, :cond_0

    .line 854
    invoke-virtual {v1}, Landroid/content/pm/SigningInfo;->getApkContentsSigners()[Landroid/content/pm/Signature;

    move-result-object v1

    goto :goto_0

    .line 855
    :cond_0
    if-eqz v1, :cond_1

    invoke-virtual {v1}, Landroid/content/pm/SigningInfo;->getSigningCertificateHistory()[Landroid/content/pm/Signature;

    move-result-object v1

    goto :goto_0

    :cond_1
    move-object v1, v0

    .line 856
    :goto_0
    if-eqz v1, :cond_2

    array-length v2, v1

    if-lez v2, :cond_2

    aget-object v1, v1, v3

    invoke-virtual {v1}, Landroid/content/pm/Signature;->toByteArray()[B

    move-result-object v1

    invoke-static {v1}, Lcom/calculator/app/MainActivity;->sha256Hex([B)Ljava/lang/String;

    move-result-object v0

    return-object v0

    .line 857
    :cond_2
    goto :goto_1

    .line 858
    :cond_3
    invoke-virtual {p0}, Lcom/calculator/app/MainActivity;->getPackageManager()Landroid/content/pm/PackageManager;

    move-result-object v1

    invoke-virtual {p0}, Lcom/calculator/app/MainActivity;->getPackageName()Ljava/lang/String;

    move-result-object v2

    const/16 v4, 0x40

    invoke-virtual {v1, v2, v4}, Landroid/content/pm/PackageManager;->getPackageInfo(Ljava/lang/String;I)Landroid/content/pm/PackageInfo;

    move-result-object v1

    .line 859
    iget-object v1, v1, Landroid/content/pm/PackageInfo;->signatures:[Landroid/content/pm/Signature;

    .line 860
    if-eqz v1, :cond_4

    array-length v2, v1

    if-lez v2, :cond_4

    aget-object v1, v1, v3

    invoke-virtual {v1}, Landroid/content/pm/Signature;->toByteArray()[B

    move-result-object v1

    invoke-static {v1}, Lcom/calculator/app/MainActivity;->sha256Hex([B)Ljava/lang/String;

    move-result-object v0
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    return-object v0

    .line 862
    :catchall_0
    move-exception v1

    :cond_4
    :goto_1
    nop

    .line 863
    return-object v0
.end method

.method private rebuildHistoryCanon(Ljava/lang/String;)Ljava/lang/String;
    .locals 8

    .line 404
    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0}, Ljava/lang/StringBuilder;-><init>()V

    .line 405
    const-string v1, "CALCHIST1\n"

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    .line 406
    const-string v1, "apk"

    invoke-direct {p0, p1, v1}, Lcom/calculator/app/MainActivity;->parseHistoryEntries(Ljava/lang/String;Ljava/lang/String;)Ljava/util/List;

    move-result-object v1

    invoke-interface {v1}, Ljava/util/List;->iterator()Ljava/util/Iterator;

    move-result-object v1

    :goto_0
    invoke-interface {v1}, Ljava/util/Iterator;->hasNext()Z

    move-result v2

    const/16 v3, 0xa

    const/16 v4, 0x7c

    if-eqz v2, :cond_0

    invoke-interface {v1}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Lcom/calculator/app/MainActivity$HistEntry;

    .line 407
    const-string v5, "apk|"

    invoke-virtual {v0, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v5

    iget-wide v6, v2, Lcom/calculator/app/MainActivity$HistEntry;->vc:J

    invoke-virtual {v5, v6, v7}, Ljava/lang/StringBuilder;->append(J)Ljava/lang/StringBuilder;

    move-result-object v5

    invoke-virtual {v5, v4}, Ljava/lang/StringBuilder;->append(C)Ljava/lang/StringBuilder;

    move-result-object v5

    iget-object v6, v2, Lcom/calculator/app/MainActivity$HistEntry;->v:Ljava/lang/String;

    invoke-static {v6}, Lcom/calculator/app/MainActivity;->nullToEmpty(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v6

    invoke-virtual {v5, v6}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v5

    invoke-virtual {v5, v4}, Ljava/lang/StringBuilder;->append(C)Ljava/lang/StringBuilder;

    move-result-object v5

    iget-object v6, v2, Lcom/calculator/app/MainActivity$HistEntry;->sha:Ljava/lang/String;

    .line 408
    invoke-static {v6}, Lcom/calculator/app/MainActivity;->nullToEmpty(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v6

    invoke-virtual {v5, v6}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v5

    invoke-virtual {v5, v4}, Ljava/lang/StringBuilder;->append(C)Ljava/lang/StringBuilder;

    move-result-object v4

    iget-wide v5, v2, Lcom/calculator/app/MainActivity$HistEntry;->size:J

    invoke-virtual {v4, v5, v6}, Ljava/lang/StringBuilder;->append(J)Ljava/lang/StringBuilder;

    move-result-object v2

    invoke-virtual {v2, v3}, Ljava/lang/StringBuilder;->append(C)Ljava/lang/StringBuilder;

    .line 409
    goto :goto_0

    .line 410
    :cond_0
    const-string v1, "exe"

    invoke-direct {p0, p1, v1}, Lcom/calculator/app/MainActivity;->parseHistoryEntries(Ljava/lang/String;Ljava/lang/String;)Ljava/util/List;

    move-result-object p1

    invoke-interface {p1}, Ljava/util/List;->iterator()Ljava/util/Iterator;

    move-result-object p1

    :goto_1
    invoke-interface {p1}, Ljava/util/Iterator;->hasNext()Z

    move-result v1

    if-eqz v1, :cond_1

    invoke-interface {p1}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v1

    check-cast v1, Lcom/calculator/app/MainActivity$HistEntry;

    .line 411
    const-string v2, "exe|"

    invoke-virtual {v0, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v2

    iget-wide v5, v1, Lcom/calculator/app/MainActivity$HistEntry;->vc:J

    invoke-virtual {v2, v5, v6}, Ljava/lang/StringBuilder;->append(J)Ljava/lang/StringBuilder;

    move-result-object v2

    invoke-virtual {v2, v4}, Ljava/lang/StringBuilder;->append(C)Ljava/lang/StringBuilder;

    move-result-object v2

    iget-object v5, v1, Lcom/calculator/app/MainActivity$HistEntry;->v:Ljava/lang/String;

    invoke-static {v5}, Lcom/calculator/app/MainActivity;->nullToEmpty(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v5

    invoke-virtual {v2, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v2

    invoke-virtual {v2, v4}, Ljava/lang/StringBuilder;->append(C)Ljava/lang/StringBuilder;

    move-result-object v2

    iget-object v5, v1, Lcom/calculator/app/MainActivity$HistEntry;->sha:Ljava/lang/String;

    .line 412
    invoke-static {v5}, Lcom/calculator/app/MainActivity;->nullToEmpty(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v5

    invoke-virtual {v2, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v2

    invoke-virtual {v2, v4}, Ljava/lang/StringBuilder;->append(C)Ljava/lang/StringBuilder;

    move-result-object v2

    iget-wide v5, v1, Lcom/calculator/app/MainActivity$HistEntry;->size:J

    invoke-virtual {v2, v5, v6}, Ljava/lang/StringBuilder;->append(J)Ljava/lang/StringBuilder;

    move-result-object v2

    invoke-virtual {v2, v4}, Ljava/lang/StringBuilder;->append(C)Ljava/lang/StringBuilder;

    move-result-object v2

    iget-object v1, v1, Lcom/calculator/app/MainActivity$HistEntry;->sig:Ljava/lang/String;

    .line 413
    invoke-static {v1}, Lcom/calculator/app/MainActivity;->nullToEmpty(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v2, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    invoke-virtual {v1, v3}, Ljava/lang/StringBuilder;->append(C)Ljava/lang/StringBuilder;

    .line 414
    goto :goto_1

    .line 415
    :cond_1
    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1

    return-object p1
.end method

.method private rename(Ljava/io/File;Ljava/io/File;)Z
    .locals 1

    .line 808
    :try_start_0
    invoke-virtual {p2}, Ljava/io/File;->exists()Z

    move-result v0

    if-eqz v0, :cond_0

    invoke-virtual {p2}, Ljava/io/File;->delete()Z

    .line 809
    :cond_0
    invoke-virtual {p1, p2}, Ljava/io/File;->renameTo(Ljava/io/File;)Z

    move-result p1
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    return p1

    .line 810
    :catchall_0
    move-exception p1

    const/4 p1, 0x0

    return p1
.end method

.method private requestInstall(Ljava/io/File;)V
    .locals 2

    .line 617
    :try_start_0
    # save pending apk so onActivityResult can resume install after permission grant
    iput-object p1, p0, Lcom/calculator/app/MainActivity;->pendingInstallApk:Ljava/io/File;
    sget p1, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v0, 0x1a

    if-lt p1, v0, :cond_0

    invoke-virtual {p0}, Lcom/calculator/app/MainActivity;->getPackageManager()Landroid/content/pm/PackageManager;

    move-result-object p1

    invoke-virtual {p1}, Landroid/content/pm/PackageManager;->canRequestPackageInstalls()Z

    move-result p1

    if-nez p1, :cond_0

    .line 618
    new-instance p1, Landroid/app/AlertDialog$Builder;

    invoke-direct {p1, p0}, Landroid/app/AlertDialog$Builder;-><init>(Landroid/content/Context;)V

    const-string v0, "\u9700\u8981\u5b89\u88c5\u6743\u9650"

    .line 619
    invoke-virtual {p1, v0}, Landroid/app/AlertDialog$Builder;->setTitle(Ljava/lang/CharSequence;)Landroid/app/AlertDialog$Builder;

    move-result-object p1

    const-string v0, "\u5b89\u88c5\u66f4\u65b0\u9700\u8981\u5f00\u542f\u300c\u5141\u8bb8\u5b89\u88c5\u672a\u77e5\u5e94\u7528\u300d\uff0c\u8bf7\u5728\u8bbe\u7f6e\u4e2d\u4e3a\u672c\u5e94\u7528\u5f00\u542f\u540e\u8fd4\u56de\u3002"

    .line 620
    invoke-virtual {p1, v0}, Landroid/app/AlertDialog$Builder;->setMessage(Ljava/lang/CharSequence;)Landroid/app/AlertDialog$Builder;

    move-result-object p1

    const-string v0, "\u53bb\u8bbe\u7f6e"

    new-instance v1, Lcom/calculator/app/MainActivity$7;

    invoke-direct {v1, p0}, Lcom/calculator/app/MainActivity$7;-><init>(Lcom/calculator/app/MainActivity;)V

    .line 621
    invoke-virtual {p1, v0, v1}, Landroid/app/AlertDialog$Builder;->setPositiveButton(Ljava/lang/CharSequence;Landroid/content/DialogInterface$OnClickListener;)Landroid/app/AlertDialog$Builder;

    move-result-object p1

    const-string v0, "\u53d6\u6d88"

    .line 630
    const/4 v1, 0x0

    invoke-virtual {p1, v0, v1}, Landroid/app/AlertDialog$Builder;->setNegativeButton(Ljava/lang/CharSequence;Landroid/content/DialogInterface$OnClickListener;)Landroid/app/AlertDialog$Builder;

    move-result-object p1

    .line 631
    invoke-virtual {p1}, Landroid/app/AlertDialog$Builder;->show()Landroid/app/AlertDialog;

    .line 632
    return-void

    .line 634
    :cond_0
    sget-object p1, Lcom/calculator/app/ApkFileProvider;->SHARED_URI:Landroid/net/Uri;

    .line 635
    new-instance v0, Landroid/content/Intent;

    const-string v1, "android.intent.action.VIEW"

    invoke-direct {v0, v1}, Landroid/content/Intent;-><init>(Ljava/lang/String;)V

    .line 636
    const-string v1, "application/vnd.android.package-archive"

    invoke-virtual {v0, p1, v1}, Landroid/content/Intent;->setDataAndType(Landroid/net/Uri;Ljava/lang/String;)Landroid/content/Intent;

    .line 637
    const p1, 0x10000001

    invoke-virtual {v0, p1}, Landroid/content/Intent;->addFlags(I)Landroid/content/Intent;

    .line 638
    invoke-virtual {p0, v0}, Lcom/calculator/app/MainActivity;->startActivity(Landroid/content/Intent;)V
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    .line 639
    goto :goto_0

    :catchall_0
    move-exception p1

    const-string p1, "\u65e0\u6cd5\u53d1\u8d77\u5b89\u88c5"

    invoke-direct {p0, p1}, Lcom/calculator/app/MainActivity;->failUpdate(Ljava/lang/String;)V

    .line 640
    :goto_0
    return-void
.end method

.method private runJs(Ljava/lang/String;)V
    .locals 2

    .line 1099
    iget-object v0, p0, Lcom/calculator/app/MainActivity;->webView:Landroid/webkit/WebView;

    new-instance v1, Lcom/calculator/app/MainActivity$14;

    invoke-direct {v1, p0, p1}, Lcom/calculator/app/MainActivity$14;-><init>(Lcom/calculator/app/MainActivity;Ljava/lang/String;)V

    invoke-virtual {v0, v1}, Landroid/webkit/WebView;->post(Ljava/lang/Runnable;)Z

    .line 1107
    return-void
.end method

.method private saveJsState(JLjava/lang/String;Ljava/lang/String;)V
    .locals 2

    .line 730
    :try_start_0
    const-string v0, "calc_js_state"

    const/4 v1, 0x0

    invoke-virtual {p0, v0, v1}, Lcom/calculator/app/MainActivity;->getSharedPreferences(Ljava/lang/String;I)Landroid/content/SharedPreferences;

    move-result-object v0

    invoke-interface {v0}, Landroid/content/SharedPreferences;->edit()Landroid/content/SharedPreferences$Editor;

    move-result-object v0

    const-string v1, "js_version"

    .line 731
    invoke-interface {v0, v1, p1, p2}, Landroid/content/SharedPreferences$Editor;->putLong(Ljava/lang/String;J)Landroid/content/SharedPreferences$Editor;

    move-result-object p1

    const-string p2, "js_sha"

    invoke-interface {p1, p2, p3}, Landroid/content/SharedPreferences$Editor;->putString(Ljava/lang/String;Ljava/lang/String;)Landroid/content/SharedPreferences$Editor;

    move-result-object p1

    const-string p2, "js_sig"

    invoke-interface {p1, p2, p4}, Landroid/content/SharedPreferences$Editor;->putString(Ljava/lang/String;Ljava/lang/String;)Landroid/content/SharedPreferences$Editor;

    move-result-object p1

    invoke-interface {p1}, Landroid/content/SharedPreferences$Editor;->apply()V
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    goto :goto_0

    .line 732
    :catchall_0
    move-exception p1

    :goto_0
    nop

    .line 733
    return-void
.end method

.method private static sha256Hex([B)Ljava/lang/String;
    .locals 7

    .line 868
    :try_start_0
    const-string v0, "SHA-256"

    invoke-static {v0}, Ljava/security/MessageDigest;->getInstance(Ljava/lang/String;)Ljava/security/MessageDigest;

    move-result-object v0

    .line 869
    invoke-virtual {v0, p0}, Ljava/security/MessageDigest;->digest([B)[B

    move-result-object p0

    .line 870
    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0}, Ljava/lang/StringBuilder;-><init>()V

    .line 871
    array-length v1, p0

    const/4 v2, 0x0

    const/4 v3, 0x0

    :goto_0
    if-ge v3, v1, :cond_0

    aget-byte v4, p0, v3

    const-string v5, "%02x"

    const/4 v6, 0x1

    new-array v6, v6, [Ljava/lang/Object;

    and-int/lit16 v4, v4, 0xff

    invoke-static {v4}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v4

    aput-object v4, v6, v2

    invoke-static {v5, v6}, Ljava/lang/String;->format(Ljava/lang/String;[Ljava/lang/Object;)Ljava/lang/String;

    move-result-object v4

    invoke-virtual {v0, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    add-int/lit8 v3, v3, 0x1

    goto :goto_0

    .line 872
    :cond_0
    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p0
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    return-object p0

    .line 873
    :catchall_0
    move-exception p0

    const/4 p0, 0x0

    return-object p0
.end method

.method private showTamperDialog(Ljava/lang/String;)V
    .locals 2

    .line 885
    iget-object v0, p0, Lcom/calculator/app/MainActivity;->webView:Landroid/webkit/WebView;

    new-instance v1, Lcom/calculator/app/MainActivity$11;

    invoke-direct {v1, p0, p1}, Lcom/calculator/app/MainActivity$11;-><init>(Lcom/calculator/app/MainActivity;Ljava/lang/String;)V

    invoke-virtual {v0, v1}, Landroid/webkit/WebView;->post(Ljava/lang/Runnable;)Z

    .line 897
    return-void
.end method

.method private showUpdateDialog(JLjava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    .locals 8

    .line 494
    :try_start_0
    new-instance v0, Landroid/app/AlertDialog$Builder;

    invoke-direct {v0, p0}, Landroid/app/AlertDialog$Builder;-><init>(Landroid/content/Context;)V

    const-string v1, "\u53d1\u73b0\u65b0\u7248\u672c"

    .line 495
    invoke-virtual {v0, v1}, Landroid/app/AlertDialog$Builder;->setTitle(Ljava/lang/CharSequence;)Landroid/app/AlertDialog$Builder;

    move-result-object v0

    new-instance v1, Ljava/lang/StringBuilder;

    invoke-direct {v1}, Ljava/lang/StringBuilder;-><init>()V

    const-string v2, "\u65b0\u7248\u672c "

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    invoke-virtual {v1, p3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p3

    const-string v1, " \u5df2\u53d1\u5e03\uff0c\u662f\u5426\u4e0b\u8f7d\u5e76\u5b89\u88c5\uff1f\n\n\u66f4\u65b0\u5305\u5c06\u81ea\u52a8\u6821\u9a8c\u5b8c\u6574\u6027\u4e0e\u5b98\u65b9\u7b7e\u540d\u3002"

    invoke-virtual {p3, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p3

    invoke-virtual {p3}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p3

    .line 496
    invoke-virtual {v0, p3}, Landroid/app/AlertDialog$Builder;->setMessage(Ljava/lang/CharSequence;)Landroid/app/AlertDialog$Builder;

    move-result-object p3

    const-string v0, "\u7acb\u5373\u66f4\u65b0"

    new-instance v7, Lcom/calculator/app/MainActivity$5;

    move-object v1, v7

    move-object v2, p0

    move-wide v3, p1

    move-object v5, p4

    move-object v6, p5

    invoke-direct/range {v1 .. v6}, Lcom/calculator/app/MainActivity$5;-><init>(Lcom/calculator/app/MainActivity;JLjava/lang/String;Ljava/lang/String;)V

    .line 497
    invoke-virtual {p3, v0, v7}, Landroid/app/AlertDialog$Builder;->setPositiveButton(Ljava/lang/CharSequence;Landroid/content/DialogInterface$OnClickListener;)Landroid/app/AlertDialog$Builder;

    move-result-object p1

    const-string p2, "\u7a0d\u540e"

    .line 502
    const/4 p3, 0x0

    invoke-virtual {p1, p2, p3}, Landroid/app/AlertDialog$Builder;->setNegativeButton(Ljava/lang/CharSequence;Landroid/content/DialogInterface$OnClickListener;)Landroid/app/AlertDialog$Builder;

    move-result-object p1

    .line 503
    const/4 p2, 0x1

    invoke-virtual {p1, p2}, Landroid/app/AlertDialog$Builder;->setCancelable(Z)Landroid/app/AlertDialog$Builder;

    move-result-object p1

    .line 504
    invoke-virtual {p1}, Landroid/app/AlertDialog$Builder;->show()Landroid/app/AlertDialog;
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    goto :goto_0

    .line 505
    :catchall_0
    move-exception p1

    :goto_0
    nop

    .line 506
    return-void
.end method

.method private startDownload(JLjava/lang/String;Ljava/lang/String;)V
    .locals 3

    .line 510
    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0}, Ljava/lang/StringBuilder;-><init>()V

    const-string v1, "if(window.__updateDownloadStart)window.__updateDownloadStart("

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    new-instance v1, Ljava/lang/StringBuilder;

    invoke-direct {v1}, Ljava/lang/StringBuilder;-><init>()V

    const-string v2, "\u6b63\u5728\u4e0b\u8f7d\u65b0\u7248\u672c v"

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    invoke-virtual {v1, p1, p2}, Ljava/lang/StringBuilder;->append(J)Ljava/lang/StringBuilder;

    move-result-object p1

    const-string p2, "\u2026"

    invoke-virtual {p1, p2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p1

    invoke-virtual {p1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1

    .line 511
    invoke-static {p1}, Lcom/calculator/app/MainActivity;->jsStr(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p1

    invoke-virtual {v0, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p1

    const-string p2, ");"

    invoke-virtual {p1, p2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p1

    invoke-virtual {p1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1

    .line 510
    invoke-direct {p0, p1}, Lcom/calculator/app/MainActivity;->runJs(Ljava/lang/String;)V

    .line 512
    iget-object p1, p0, Lcom/calculator/app/MainActivity;->pool:Ljava/util/concurrent/ExecutorService;

    new-instance p2, Lcom/calculator/app/MainActivity$6;

    invoke-direct {p2, p0, p3, p4}, Lcom/calculator/app/MainActivity$6;-><init>(Lcom/calculator/app/MainActivity;Ljava/lang/String;Ljava/lang/String;)V

    invoke-interface {p1, p2}, Ljava/util/concurrent/ExecutorService;->execute(Ljava/lang/Runnable;)V

    .line 592
    return-void
.end method

.method private static stripJsonString(Ljava/lang/String;)Ljava/lang/String;
    .locals 3

    .line 877
    if-nez p0, :cond_0

    const-string p0, ""

    return-object p0

    .line 878
    :cond_0
    invoke-virtual {p0}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object p0

    .line 879
    invoke-virtual {p0}, Ljava/lang/String;->length()I

    move-result v0

    const/4 v1, 0x2

    if-lt v0, v1, :cond_1

    const/4 v0, 0x0

    invoke-virtual {p0, v0}, Ljava/lang/String;->charAt(I)C

    move-result v0

    const/16 v1, 0x22

    if-ne v0, v1, :cond_1

    invoke-virtual {p0}, Ljava/lang/String;->length()I

    move-result v0

    const/4 v2, 0x1

    sub-int/2addr v0, v2

    invoke-virtual {p0, v0}, Ljava/lang/String;->charAt(I)C

    move-result v0

    if-ne v0, v1, :cond_1

    .line 880
    invoke-virtual {p0}, Ljava/lang/String;->length()I

    move-result v0

    sub-int/2addr v0, v2

    invoke-virtual {p0, v2, v0}, Ljava/lang/String;->substring(II)Ljava/lang/String;

    move-result-object p0

    const-string v0, "\\\""

    const-string v1, "\""

    invoke-virtual {p0, v0, v1}, Ljava/lang/String;->replace(Ljava/lang/CharSequence;Ljava/lang/CharSequence;)Ljava/lang/String;

    move-result-object p0

    const-string v0, "\\\\"

    const-string v1, "\\"

    invoke-virtual {p0, v0, v1}, Ljava/lang/String;->replace(Ljava/lang/CharSequence;Ljava/lang/CharSequence;)Ljava/lang/String;

    move-result-object p0

    return-object p0

    .line 881
    :cond_1
    return-object p0
.end method

.method private trustedJsSig()Ljava/lang/String;
    .locals 3

    .line 725
    const-string v0, ""

    :try_start_0
    const-string v1, "calc_js_state"

    const/4 v2, 0x0

    invoke-virtual {p0, v1, v2}, Lcom/calculator/app/MainActivity;->getSharedPreferences(Ljava/lang/String;I)Landroid/content/SharedPreferences;

    move-result-object v1

    const-string v2, "js_sig"

    invoke-interface {v1, v2, v0}, Landroid/content/SharedPreferences;->getString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    return-object v0

    .line 726
    :catchall_0
    move-exception v1

    return-object v0
.end method

.method private verifyApkLedger(Ljava/lang/String;JLjava/lang/String;)Ljava/lang/String;
    .locals 4

    .line 421
    const-string v0, "historySig"

    invoke-static {p1, v0}, Lcom/calculator/app/MainActivity;->jsonValue(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    .line 422
    if-eqz v0, :cond_7

    invoke-virtual {v0}, Ljava/lang/String;->length()I

    move-result v1

    if-nez v1, :cond_0

    goto :goto_3

    .line 423
    :cond_0
    invoke-direct {p0, p1}, Lcom/calculator/app/MainActivity;->rebuildHistoryCanon(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    const-string v2, "UTF-8"

    invoke-static {v2}, Ljava/nio/charset/Charset;->forName(Ljava/lang/String;)Ljava/nio/charset/Charset;

    move-result-object v2

    invoke-virtual {v1, v2}, Ljava/lang/String;->getBytes(Ljava/nio/charset/Charset;)[B

    move-result-object v1

    .line 424
    invoke-direct {p0, v1, v0}, Lcom/calculator/app/MainActivity;->verifyJsSignature([BLjava/lang/String;)Z

    move-result v0

    if-nez v0, :cond_1

    const-string p1, "\u5386\u53f2\u8d26\u672c\u7b7e\u540d\u6821\u9a8c\u5931\u8d25"

    return-object p1

    .line 425
    :cond_1
    nop

    .line 426
    const-string v0, "apk"

    invoke-direct {p0, p1, v0}, Lcom/calculator/app/MainActivity;->parseHistoryEntries(Ljava/lang/String;Ljava/lang/String;)Ljava/util/List;

    move-result-object p1

    invoke-interface {p1}, Ljava/util/List;->iterator()Ljava/util/Iterator;

    move-result-object p1

    :goto_0
    invoke-interface {p1}, Ljava/util/Iterator;->hasNext()Z

    move-result v0

    if-eqz v0, :cond_5

    invoke-interface {p1}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Lcom/calculator/app/MainActivity$HistEntry;

    .line 427
    iget-wide v1, v0, Lcom/calculator/app/MainActivity$HistEntry;->vc:J

    cmp-long v3, v1, p2

    if-nez v3, :cond_4

    .line 428
    nop

    .line 429
    iget-object p1, v0, Lcom/calculator/app/MainActivity$HistEntry;->sha:Ljava/lang/String;

    if-eqz p1, :cond_3

    iget-object p1, v0, Lcom/calculator/app/MainActivity$HistEntry;->sha:Ljava/lang/String;

    invoke-virtual {p1, p4}, Ljava/lang/String;->equalsIgnoreCase(Ljava/lang/String;)Z

    move-result p1

    if-nez p1, :cond_2

    goto :goto_1

    :cond_2
    const/4 p1, 0x1

    goto :goto_2

    :cond_3
    :goto_1
    const-string p1, "\u76ee\u6807\u7248\u672c\u54c8\u5e0c\u4e0e\u5386\u53f2\u8d26\u672c\u4e0d\u4e00\u81f4"

    return-object p1

    .line 432
    :cond_4
    goto :goto_0

    .line 426
    :cond_5
    const/4 p1, 0x0

    .line 433
    :goto_2
    if-nez p1, :cond_6

    const-string p1, "\u76ee\u6807\u7248\u672c\u4e0d\u5728\u5b98\u65b9\u5386\u53f2\u8d26\u672c\u4e2d"

    return-object p1

    .line 434
    :cond_6
    const/4 p1, 0x0

    return-object p1

    .line 422
    :cond_7
    :goto_3
    const-string p1, "\u7f3a\u5c11\u5386\u53f2\u8d26\u672c\u7b7e\u540d"

    return-object p1
.end method

.method private verifyJsSignature([BLjava/lang/String;)Z
    .locals 3

    .line 682
    const/4 v0, 0x0

    :try_start_0
    invoke-direct {p0}, Lcom/calculator/app/MainActivity;->jsPublicKey()Ljava/security/PublicKey;

    move-result-object v1

    .line 683
    if-eqz v1, :cond_1

    if-eqz p2, :cond_1

    invoke-virtual {p2}, Ljava/lang/String;->length()I

    move-result v2

    if-nez v2, :cond_0

    goto :goto_0

    .line 684
    :cond_0
    const-string v2, "SHA256withRSA"

    invoke-static {v2}, Ljava/security/Signature;->getInstance(Ljava/lang/String;)Ljava/security/Signature;

    move-result-object v2

    .line 685
    invoke-virtual {v2, v1}, Ljava/security/Signature;->initVerify(Ljava/security/PublicKey;)V

    .line 686
    invoke-virtual {v2, p1}, Ljava/security/Signature;->update([B)V

    .line 687
    invoke-static {p2, v0}, Landroid/util/Base64;->decode(Ljava/lang/String;I)[B

    move-result-object p1

    invoke-virtual {v2, p1}, Ljava/security/Signature;->verify([B)Z

    move-result p1
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    return p1

    .line 683
    :cond_1
    :goto_0
    return v0

    .line 688
    :catchall_0
    move-exception p1

    return v0
.end method

.method private verifyOnline(Ljava/lang/String;Ljava/lang/String;Z)V
    .locals 2

    .line 258
    iget-object v0, p0, Lcom/calculator/app/MainActivity;->pool:Ljava/util/concurrent/ExecutorService;

    new-instance v1, Lcom/calculator/app/MainActivity$3;

    invoke-direct {v1, p0, p1, p3, p2}, Lcom/calculator/app/MainActivity$3;-><init>(Lcom/calculator/app/MainActivity;Ljava/lang/String;ZLjava/lang/String;)V

    invoke-interface {v0, v1}, Ljava/util/concurrent/ExecutorService;->execute(Ljava/lang/Runnable;)V

    .line 297
    return-void
.end method

.method private verifyResources()Z
    .locals 8

    .line 828
    sget-object v0, Lcom/calculator/app/MainActivity;->RES_HASH:[[Ljava/lang/String;

    array-length v1, v0

    const/4 v2, 0x0

    const/4 v3, 0x0

    :goto_0
    const/4 v4, 0x1

    if-ge v3, v1, :cond_1

    aget-object v5, v0, v3

    .line 830
    :try_start_0
    invoke-virtual {p0}, Lcom/calculator/app/MainActivity;->getAssets()Landroid/content/res/AssetManager;

    move-result-object v6

    aget-object v7, v5, v2

    invoke-virtual {v6, v7}, Landroid/content/res/AssetManager;->open(Ljava/lang/String;)Ljava/io/InputStream;

    move-result-object v6

    .line 831
    invoke-static {v6}, Lcom/calculator/app/MainActivity;->readAll(Ljava/io/InputStream;)[B

    move-result-object v7

    .line 832
    invoke-virtual {v6}, Ljava/io/InputStream;->close()V

    .line 833
    aget-object v4, v5, v4

    invoke-static {v7}, Lcom/calculator/app/MainActivity;->sha256Hex([B)Ljava/lang/String;

    move-result-object v5

    invoke-virtual {v4, v5}, Ljava/lang/String;->equalsIgnoreCase(Ljava/lang/String;)Z

    move-result v4
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    if-nez v4, :cond_0

    return v2

    .line 834
    :cond_0
    nop

    .line 828
    add-int/lit8 v3, v3, 0x1

    goto :goto_0

    .line 834
    :catchall_0
    move-exception v0

    return v2

    .line 836
    :cond_1
    return v4
.end method


# virtual methods
.method protected onActivityResult(IILandroid/content/Intent;)V
    .locals 3

    .line 1036
    invoke-super {p0, p1, p2, p3}, Landroid/app/Activity;->onActivityResult(IILandroid/content/Intent;)V

    .line 1037
    # 26.2.10: resume install after "install unknown apps" permission screen returns
    const/16 v0, 0xbba

    if-eq p1, v0, :cond_perm_skip

    iget-object v0, p0, Lcom/calculator/app/MainActivity;->pendingInstallApk:Ljava/io/File;

    if-eqz v0, :cond_perm_skip2

    invoke-direct {p0, v0}, Lcom/calculator/app/MainActivity;->requestInstall(Ljava/io/File;)V

    :cond_perm_skip2
    return-void

    :cond_perm_skip
    const/16 v0, 0xbb9

    if-eq p1, v0, :cond_0

    return-void

    .line 1038
    :cond_0
    nop

    .line 1039
    nop

    .line 1041
    const/4 p1, -0x1

    const-string v0, ""

    const/4 v1, 0x0

    const/4 v2, 0x0

    if-ne p2, p1, :cond_3

    if-eqz p3, :cond_3

    :try_start_0
    invoke-virtual {p3}, Landroid/content/Intent;->getData()Landroid/net/Uri;

    move-result-object p1

    if-eqz p1, :cond_3

    .line 1042
    invoke-virtual {p3}, Landroid/content/Intent;->getData()Landroid/net/Uri;

    move-result-object p1

    .line 1043
    invoke-virtual {p0}, Lcom/calculator/app/MainActivity;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object p2

    const-string p3, "w"

    invoke-virtual {p2, p1, p3}, Landroid/content/ContentResolver;->openOutputStream(Landroid/net/Uri;Ljava/lang/String;)Ljava/io/OutputStream;

    move-result-object p1
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_1

    .line 1044
    if-eqz p1, :cond_3

    .line 1046
    :try_start_1
    iget-object p2, p0, Lcom/calculator/app/MainActivity;->pendingExportContent:Ljava/lang/String;

    if-nez p2, :cond_1

    move-object p2, v0

    :cond_1
    sget-object p3, Ljava/nio/charset/StandardCharsets;->UTF_8:Ljava/nio/charset/Charset;

    .line 1047
    invoke-virtual {p2, p3}, Ljava/lang/String;->getBytes(Ljava/nio/charset/Charset;)[B

    move-result-object p2

    .line 1048
    invoke-virtual {p1, p2}, Ljava/io/OutputStream;->write([B)V

    .line 1049
    invoke-virtual {p1}, Ljava/io/OutputStream;->flush()V

    .line 1050
    nop

    .line 1051
    iget-object p2, p0, Lcom/calculator/app/MainActivity;->pendingExportName:Ljava/lang/String;

    if-nez p2, :cond_2

    const-string p2, "calculator-log.log"
    :try_end_1
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    :cond_2
    move-object v0, p2

    .line 1053
    :try_start_2
    invoke-virtual {p1}, Ljava/io/OutputStream;->close()V

    .line 1054
    const/4 v1, 0x1

    goto :goto_0

    .line 1053
    :catchall_0
    move-exception p2

    invoke-virtual {p1}, Ljava/io/OutputStream;->close()V

    .line 1054
    throw p2
    :try_end_2
    .catchall {:try_start_2 .. :try_end_2} :catchall_1

    .line 1057
    :catchall_1
    move-exception p1

    .line 1058
    nop

    .line 1060
    :cond_3
    :goto_0
    iput-object v2, p0, Lcom/calculator/app/MainActivity;->pendingExportContent:Ljava/lang/String;

    .line 1061
    iput-object v2, p0, Lcom/calculator/app/MainActivity;->pendingExportName:Ljava/lang/String;

    .line 1062
    nop

    .line 1063
    invoke-direct {p0, v1, v0}, Lcom/calculator/app/MainActivity;->notifyExportResult(ZLjava/lang/String;)V

    .line 1064
    return-void
.end method


.method private seedCalcJs()V
    .locals 4

    :try_start_0
    new-instance v0, Ljava/io/File;

    invoke-virtual {p0}, Lcom/calculator/app/MainActivity;->getFilesDir()Ljava/io/File;

    move-result-object v1

    const-string v2, "resupdate"

    invoke-direct {v0, v1, v2}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    new-instance v1, Ljava/io/File;

    const-string v2, "current"

    invoke-direct {v1, v0, v2}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    new-instance v0, Ljava/io/File;

    const-string v3, "Calculator.js"

    invoke-direct {v0, v1, v3}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    invoke-virtual {v0}, Ljava/io/File;->exists()Z

    move-result v1

    if-nez v1, :cond_skip

    invoke-virtual {v0}, Ljava/io/File;->getParentFile()Ljava/io/File;

    move-result-object v1

    invoke-virtual {v1}, Ljava/io/File;->mkdirs()Z

    invoke-virtual {p0}, Lcom/calculator/app/MainActivity;->getAssets()Landroid/content/res/AssetManager;

    move-result-object v1

    const-string v2, "Calculator.js"

    invoke-virtual {v1, v2}, Landroid/content/res/AssetManager;->open(Ljava/lang/String;)Ljava/io/InputStream;

    move-result-object v1

    invoke-static {v1}, Lcom/calculator/app/MainActivity;->readAll(Ljava/io/InputStream;)[B

    move-result-object v2

    new-instance v3, Ljava/io/FileOutputStream;

    invoke-direct {v3, v0}, Ljava/io/FileOutputStream;-><init>(Ljava/io/File;)V

    invoke-virtual {v3, v2}, Ljava/io/OutputStream;->write([B)V

    invoke-virtual {v3}, Ljava/io/FileOutputStream;->close()V

    invoke-virtual {v1}, Ljava/io/InputStream;->close()V

    :cond_skip
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    :goto_0
    return-void

    :catchall_0
    move-exception v0

    goto :goto_0
.end method

.method protected onCreate(Landroid/os/Bundle;)V
    .locals 2

    .line 132
    invoke-super {p0, p1}, Landroid/app/Activity;->onCreate(Landroid/os/Bundle;)V

    .line 133
    nop

    .line 134
    invoke-virtual {p0}, Lcom/calculator/app/MainActivity;->getWindow()Landroid/view/Window;

    move-result-object p1

    const/high16 v0, 0x4000000

    invoke-virtual {p1, v0}, Landroid/view/Window;->addFlags(I)V

    .line 135
    invoke-virtual {p0}, Lcom/calculator/app/MainActivity;->getWindow()Landroid/view/Window;

    move-result-object p1

    const-string v0, "#1D4ED8"

    invoke-static {v0}, Landroid/graphics/Color;->parseColor(Ljava/lang/String;)I

    move-result v0

    invoke-virtual {p1, v0}, Landroid/view/Window;->setStatusBarColor(I)V

    .line 137
    invoke-virtual {p0}, Lcom/calculator/app/MainActivity;->getWindow()Landroid/view/Window;

    move-result-object p1

    const/16 v0, 0x10

    invoke-virtual {p1, v0}, Landroid/view/Window;->setSoftInputMode(I)V

    .line 140
    new-instance p1, Landroid/webkit/WebView;

    invoke-direct {p1, p0}, Landroid/webkit/WebView;-><init>(Landroid/content/Context;)V

    iput-object p1, p0, Lcom/calculator/app/MainActivity;->webView:Landroid/webkit/WebView;

    .line 141
    invoke-virtual {p1}, Landroid/webkit/WebView;->getSettings()Landroid/webkit/WebSettings;

    move-result-object p1

    .line 142
    const/4 v0, 0x1

    invoke-virtual {p1, v0}, Landroid/webkit/WebSettings;->setJavaScriptEnabled(Z)V

    .line 143
    invoke-virtual {p1, v0}, Landroid/webkit/WebSettings;->setAllowFileAccess(Z)V

    .line 144
    invoke-virtual {p1, v0}, Landroid/webkit/WebSettings;->setDomStorageEnabled(Z)V

    .line 145
    invoke-virtual {p1, v0}, Landroid/webkit/WebSettings;->setLoadWithOverviewMode(Z)V

    .line 146
    invoke-virtual {p1, v0}, Landroid/webkit/WebSettings;->setUseWideViewPort(Z)V

    .line 147
    const/4 v0, 0x0

    invoke-virtual {p1, v0}, Landroid/webkit/WebSettings;->setBuiltInZoomControls(Z)V

    .line 148
    invoke-virtual {p1, v0}, Landroid/webkit/WebSettings;->setDisplayZoomControls(Z)V

    .line 149
    const/16 v0, 0x64

    invoke-virtual {p1, v0}, Landroid/webkit/WebSettings;->setTextZoom(I)V

    .line 150
    iget-object p1, p0, Lcom/calculator/app/MainActivity;->webView:Landroid/webkit/WebView;

    const-string v0, "#F4F7FB"

    invoke-static {v0}, Landroid/graphics/Color;->parseColor(Ljava/lang/String;)I

    move-result v0

    invoke-virtual {p1, v0}, Landroid/webkit/WebView;->setBackgroundColor(I)V

    .line 151
    iget-object p1, p0, Lcom/calculator/app/MainActivity;->webView:Landroid/webkit/WebView;

    new-instance v0, Lcom/calculator/app/MainActivity$1;

    invoke-direct {v0, p0}, Lcom/calculator/app/MainActivity$1;-><init>(Lcom/calculator/app/MainActivity;)V

    invoke-virtual {p1, v0}, Landroid/webkit/WebView;->setWebViewClient(Landroid/webkit/WebViewClient;)V

    .line 208
    iget-object p1, p0, Lcom/calculator/app/MainActivity;->webView:Landroid/webkit/WebView;

    new-instance v0, Lcom/calculator/app/MainActivity$NativeBridge;

    invoke-direct {v0, p0}, Lcom/calculator/app/MainActivity$NativeBridge;-><init>(Lcom/calculator/app/MainActivity;)V

    const-string v1, "NativeBridge"

    invoke-virtual {p1, v0, v1}, Landroid/webkit/WebView;->addJavascriptInterface(Ljava/lang/Object;Ljava/lang/String;)V

    .line 209
    iget-object p1, p0, Lcom/calculator/app/MainActivity;->webView:Landroid/webkit/WebView;

    invoke-virtual {p0, p1}, Lcom/calculator/app/MainActivity;->setContentView(Landroid/view/View;)V

    .line 211
    invoke-direct {p0}, Lcom/calculator/app/MainActivity;->seedCalcJs()V

    invoke-direct {p0}, Lcom/calculator/app/MainActivity;->prepareTrustedJs()V

    .line 212
    iget-object p1, p0, Lcom/calculator/app/MainActivity;->webView:Landroid/webkit/WebView;

    const-string v0, "file:///android_asset/index.html"

    invoke-virtual {p1, v0}, Landroid/webkit/WebView;->loadUrl(Ljava/lang/String;)V

    .line 214
    invoke-direct {p0}, Lcom/calculator/app/MainActivity;->installImeDetector()V

    .line 215
    return-void
.end method

.method protected onDestroy()V
    .locals 2

    .line 1149
    iget-object v0, p0, Lcom/calculator/app/MainActivity;->webView:Landroid/webkit/WebView;

    if-eqz v0, :cond_1

    .line 1150
    iget-object v0, p0, Lcom/calculator/app/MainActivity;->imeLayoutListener:Landroid/view/ViewTreeObserver$OnGlobalLayoutListener;

    if-eqz v0, :cond_0

    .line 1152
    :try_start_0
    iget-object v0, p0, Lcom/calculator/app/MainActivity;->webView:Landroid/webkit/WebView;

    invoke-virtual {v0}, Landroid/webkit/WebView;->getViewTreeObserver()Landroid/view/ViewTreeObserver;

    move-result-object v0

    iget-object v1, p0, Lcom/calculator/app/MainActivity;->imeLayoutListener:Landroid/view/ViewTreeObserver$OnGlobalLayoutListener;

    invoke-virtual {v0, v1}, Landroid/view/ViewTreeObserver;->removeOnGlobalLayoutListener(Landroid/view/ViewTreeObserver$OnGlobalLayoutListener;)V
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    goto :goto_0

    .line 1154
    :catchall_0
    move-exception v0

    :goto_0
    nop

    .line 1156
    :cond_0
    iget-object v0, p0, Lcom/calculator/app/MainActivity;->webView:Landroid/webkit/WebView;

    invoke-virtual {v0}, Landroid/webkit/WebView;->destroy()V

    .line 1158
    :cond_1
    iget-object v0, p0, Lcom/calculator/app/MainActivity;->pool:Ljava/util/concurrent/ExecutorService;

    invoke-interface {v0}, Ljava/util/concurrent/ExecutorService;->shutdownNow()Ljava/util/List;

    .line 1159
    invoke-super {p0}, Landroid/app/Activity;->onDestroy()V

    .line 1160
    return-void
.end method

.method public onKeyDown(ILandroid/view/KeyEvent;)Z
    .locals 1

    .line 1163
    const/4 v0, 0x4

    if-ne p1, v0, :cond_0

    const/4 p1, 0x1

    invoke-virtual {p0, p1}, Lcom/calculator/app/MainActivity;->moveTaskToBack(Z)Z

    return p1

    .line 1164
    :cond_0
    invoke-super {p0, p1, p2}, Landroid/app/Activity;->onKeyDown(ILandroid/view/KeyEvent;)Z

    move-result p1

    return p1
.end method
