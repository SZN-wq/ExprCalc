.class public final Lcom/calculator/app/ResLoader;
.super Ljava/lang/Object;
.source "ResLoader.java"


# static fields
.field private static final BASE_VER:Ljava/lang/String; = "26.1.14.0"

.field private static final FP_OFFICIAL:Ljava/lang/String;

.field private static final FP_SEG_A:Ljava/lang/String; = "22c465b783ea65182d3d5312"

.field private static final FP_SEG_B:Ljava/lang/String; = "068a3158826b8a4401e723de09891d44588d19292"

.field private static final K_FV:Ljava/lang/String; = "res_fv_"

.field private static final K_SHA:Ljava/lang/String; = "res_sha"

.field private static final K_SIG:Ljava/lang/String; = "res_sig"

.field private static final K_VER:Ljava/lang/String; = "res_version"

.field private static final MANIFEST_NAME:Ljava/lang/String; = "CalculatorResManifest.json"

.field private static final MAX_UNZIP:J = 0x2000000L

.field private static final MAX_ZIP:J = 0x800000L

.field private static final PACK_PREFIX:Ljava/lang/String; = "CalculatorRes_"

.field private static final PACK_SUFFIX:Ljava/lang/String; = ".dat"

.field private static final PREFS:Ljava/lang/String; = "calc_res_state"

.field private static final PUB_B64:Ljava/lang/String; = "MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA084fJk0Xj7eT6yJeo/7qp8dJcGvNPiZsP7WDMW/J8aCUdRjGFQSKilfi/F2Rwc8ri8zYj9JxF+gDO0AJMhHqYtiPEsITfS8VYHJnqIL6hOT+40Iagj8WuYQ2RqqVNV6nyz/NmN20hGIhRlQGmzzkpM5GFLHusvz7Qh273+Tgtzd/iKXyWFc54xv5Hk+rLwrdbLUZpIz5V0i2SP9CE3Td6uxUya2QhgngiP1Yqx8+UYyuUBMajYWAvwpxxzolmxYIvkWh+UfztWb/+PvZmn9Hd/Zzb6D/w6FKr91gx26dCQSVOgL4VhxUHiohOMN1LFaLKiEif2xSYtHJkDXuHLofDQIDAQAB"

.field private static final RES_DIR:Ljava/lang/String; = "resupdate"

.field private static final SCHEMA_MANIFEST:Ljava/lang/String; = "RESMANIFEST1"

.field private static final SHARE_ENC:Ljava/lang/String; = "\u007f<f}r#\u0007apX"

.field private static final SHARE_KEY:[I

.field private static final TIMEOUT:I = 0x2ee0

.field private static final URL_A:Ljava/lang/String; = "https://github.com/SZN-wq/calculator/releases/download/v26.2.16/"

.field private static final URL_B:Ljava/lang/String; = "e4615a7896"

.field private static final URL_C:Ljava/lang/String; = "2b7.app.work"

.field private static final URL_D:Ljava/lang/String; = "buddy.host/"

.field private static final URL_E:Ljava/lang/String; = "verify.json?sharecode="

.field private static final URL_VERIFY:Ljava/lang/String;


# direct methods
.method static constructor <clinit>()V
    .registers 6

    .line 40
    const/16 v0, 0x51

    const/16 v1, 0x2e

    const/16 v2, 0x3c

    const/16 v3, 0x6b

    filled-new-array {v2, v3, v0, v1}, [I

    move-result-object v0

    sput-object v0, Lcom/calculator/app/ResLoader;->SHARE_KEY:[I

    .line 82
    const-string v0, "\u007f<f}r#\u0007apX"

    invoke-virtual {v0}, Ljava/lang/String;->length()I

    move-result v1

    new-array v1, v1, [C

    .line 83
    const/4 v2, 0x0

    :goto_17
    invoke-virtual {v0}, Ljava/lang/String;->length()I

    move-result v3

    if-ge v2, v3, :cond_2f

    .line 84
    invoke-virtual {v0, v2}, Ljava/lang/String;->charAt(I)C

    move-result v3

    sget-object v4, Lcom/calculator/app/ResLoader;->SHARE_KEY:[I

    array-length v5, v4

    rem-int v5, v2, v5

    aget v4, v4, v5

    xor-int/2addr v3, v4

    int-to-char v3, v3

    aput-char v3, v1, v2

    .line 83
    add-int/lit8 v2, v2, 0x1

    goto :goto_17

    .line 86
    :cond_2f
    new-instance v0, Ljava/lang/String;

    invoke-direct {v0, v1}, Ljava/lang/String;-><init>([C)V

    .line 87
    new-instance v1, Ljava/lang/StringBuilder;

    invoke-direct {v1}, Ljava/lang/StringBuilder;-><init>()V

    const-string v2, "https://github.com/SZN-wq/calculator/releases/download/v26.2.16/verify.json?sharecode="

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    invoke-virtual {v1, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    sput-object v0, Lcom/calculator/app/ResLoader;->URL_VERIFY:Ljava/lang/String;

    .line 88
    const-string v0, "22c465b783ea65182d3d531206a3158826b8a4401e723de09891d44588d19292"

    invoke-virtual {v0}, Ljava/lang/String;->toLowerCase()Ljava/lang/String;

    move-result-object v0

    sput-object v0, Lcom/calculator/app/ResLoader;->FP_OFFICIAL:Ljava/lang/String;

    .line 89
    return-void
.end method

.method private constructor <init>()V
    .registers 1

    .line 91
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method

.method private static check(Landroid/content/Context;)Ljava/lang/String;
    .registers 10
    .annotation system Ldalvik/annotation/Throws;
        value = {
            Ljava/lang/Exception;
        }
    .end annotation

    .line 123
    sget-object v0, Lcom/calculator/app/ResLoader;->URL_VERIFY:Ljava/lang/String;

    const-wide/32 v1, 0x10000

    invoke-static {v0, v1, v2}, Lcom/calculator/app/ResLoader;->fetchBytes(Ljava/lang/String;J)[B

    move-result-object v1

    .line 124
    if-eqz v1, :cond_152

    array-length v2, v1

    if-nez v2, :cond_10

    goto/16 :goto_152

    .line 125
    :cond_10
    new-instance v2, Ljava/lang/String;

    sget-object v3, Ljava/nio/charset/StandardCharsets;->UTF_8:Ljava/nio/charset/Charset;

    invoke-direct {v2, v1, v3}, Ljava/lang/String;-><init>([BLjava/nio/charset/Charset;)V

    .line 128
    const-string v1, "fingerprint"

    invoke-static {v2, v1}, Lcom/calculator/app/ResLoader;->jsonValue(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    .line 129
    if-eqz v1, :cond_14f

    sget-object v3, Lcom/calculator/app/ResLoader;->FP_OFFICIAL:Ljava/lang/String;

    invoke-virtual {v1}, Ljava/lang/String;->toLowerCase()Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v3, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-nez v1, :cond_2d

    goto/16 :goto_14f

    .line 132
    :cond_2d
    const-string v1, "resVersion"

    invoke-static {v2, v1}, Lcom/calculator/app/ResLoader;->jsonValue(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    .line 133
    invoke-static {v1}, Lcom/calculator/app/ResLoader;->isBlank(Ljava/lang/String;)Z

    move-result v3

    if-eqz v3, :cond_3c

    const-string p0, "\u5143\u6570\u636e\u7f3a\u5c11\u8d44\u6e90\u7248\u672c"

    return-object p0

    .line 134
    :cond_3c
    const-string v3, "\\."

    invoke-virtual {v1, v3}, Ljava/lang/String;->split(Ljava/lang/String;)[Ljava/lang/String;

    move-result-object v3

    .line 135
    array-length v3, v3

    const/4 v4, 0x4

    if-eq v3, v4, :cond_49

    const/4 v4, 0x1

    if-eq v3, v4, :cond_49

    const-string p0, "\u8d44\u6e90\u7248\u672c\u683c\u5f0f\u4e0d\u6b63\u786e"

    return-object p0

    .line 138
    :cond_49
    invoke-static {p0}, Lcom/calculator/app/ResLoader;->getResVersion(Landroid/content/Context;)Ljava/lang/String;

    move-result-object v3

    .line 139
    invoke-static {v1, v3}, Lcom/calculator/app/ResLoader;->compareVer(Ljava/lang/String;Ljava/lang/String;)I

    move-result v4

    if-gtz v4, :cond_67

    new-instance p0, Ljava/lang/StringBuilder;

    invoke-direct {p0}, Ljava/lang/StringBuilder;-><init>()V

    const-string v0, "baseline|"

    invoke-virtual {p0, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p0

    invoke-virtual {p0, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p0

    invoke-virtual {p0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p0

    return-object p0

    .line 142
    :cond_67
    const-string v3, "resSha256"

    invoke-static {v2, v3}, Lcom/calculator/app/ResLoader;->jsonValue(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    .line 143
    const-string v4, "resSignature"

    invoke-static {v2, v4}, Lcom/calculator/app/ResLoader;->jsonValue(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    .line 144
    const-string v5, "resSize"

    invoke-static {v2, v5}, Lcom/calculator/app/ResLoader;->jsonValue(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v5

    .line 145
    invoke-static {v3}, Lcom/calculator/app/ResLoader;->isBlank(Ljava/lang/String;)Z

    move-result v6

    if-nez v6, :cond_14c

    invoke-virtual {v3}, Ljava/lang/String;->length()I

    move-result v6

    const/16 v7, 0x20

    if-lt v6, v7, :cond_14c

    invoke-static {v4}, Lcom/calculator/app/ResLoader;->isBlank(Ljava/lang/String;)Z

    move-result v6

    if-nez v6, :cond_14c

    invoke-static {v5}, Lcom/calculator/app/ResLoader;->isBlank(Ljava/lang/String;)Z

    move-result v6

    if-eqz v6, :cond_95

    goto/16 :goto_14c

    .line 148
    :cond_95
    const-string v6, "resHistorySig"

    invoke-static {v2, v6}, Lcom/calculator/app/ResLoader;->jsonValue(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v6

    .line 149
    invoke-static {v6}, Lcom/calculator/app/ResLoader;->isBlank(Ljava/lang/String;)Z

    move-result v7

    if-eqz v7, :cond_a4

    const-string p0, "\u7f3a\u5c11\u8d44\u6e90\u8d26\u672c\u7b7e\u540d"

    return-object p0

    .line 150
    :cond_a4
    invoke-static {v2}, Lcom/calculator/app/ResLoader;->rebuildResCanon(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v7

    .line 151
    sget-object v8, Ljava/nio/charset/StandardCharsets;->UTF_8:Ljava/nio/charset/Charset;

    invoke-virtual {v7, v8}, Ljava/lang/String;->getBytes(Ljava/nio/charset/Charset;)[B

    move-result-object v7

    invoke-static {v7, v6}, Lcom/calculator/app/ResLoader;->verifySig([BLjava/lang/String;)Z

    move-result v6

    if-nez v6, :cond_b7

    const-string p0, "\u8d44\u6e90\u8d26\u672c\u7b7e\u540d\u6821\u9a8c\u5931\u8d25"

    return-object p0

    .line 152
    :cond_b7
    invoke-static {v2, v1, v3, v4}, Lcom/calculator/app/ResLoader;->ledgerMatches(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)Z

    move-result v2

    if-nez v2, :cond_c0

    const-string p0, "\u8d44\u6e90\u7248\u672c\u4e0d\u5728\u5b98\u65b9\u8d44\u6e90\u8d26\u672c\u4e2d"

    return-object p0

    .line 155
    :cond_c0
    const-wide/16 v6, -0x1

    invoke-static {v5, v6, v7}, Lcom/calculator/app/ResLoader;->parseLong(Ljava/lang/String;J)J

    move-result-wide v5

    .line 156
    const-wide/16 v7, 0x0

    cmp-long v2, v5, v7

    if-lez v2, :cond_149

    const-wide/32 v7, 0x800000

    cmp-long v2, v5, v7

    if-lez v2, :cond_d5

    goto/16 :goto_149

    .line 159
    :cond_d5
    invoke-static {v0}, Lcom/calculator/app/ResLoader;->deriveResUrl(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    .line 160
    invoke-static {v0, v7, v8}, Lcom/calculator/app/ResLoader;->fetchBytes(Ljava/lang/String;J)[B

    move-result-object v0

    .line 161
    if-eqz v0, :cond_146

    array-length v2, v0

    if-nez v2, :cond_e3

    goto :goto_146

    .line 164
    :cond_e3
    invoke-static {v0}, Lcom/calculator/app/ResLoader;->sha256Hex([B)Ljava/lang/String;

    move-result-object v2

    .line 165
    invoke-virtual {v2, v3}, Ljava/lang/String;->equalsIgnoreCase(Ljava/lang/String;)Z

    move-result v2

    if-nez v2, :cond_f0

    const-string p0, "\u8d44\u6e90\u5305\u5b8c\u6574\u6027\u6821\u9a8c\u5931\u8d25"

    return-object p0

    .line 166
    :cond_f0
    invoke-static {v0, v4}, Lcom/calculator/app/ResLoader;->verifySig([BLjava/lang/String;)Z

    move-result v2

    if-nez v2, :cond_f9

    const-string p0, "\u8d44\u6e90\u5305\u7b7e\u540d\u6821\u9a8c\u5931\u8d25"

    return-object p0

    .line 167
    :cond_f9
    array-length v2, v0

    int-to-long v7, v2

    cmp-long v2, v7, v5

    if-eqz v2, :cond_102

    const-string p0, "\u8d44\u6e90\u5305\u5927\u5c0f\u6821\u9a8c\u5931\u8d25"

    return-object p0

    .line 170
    :cond_102
    new-instance v2, Ljava/io/File;

    invoke-virtual {p0}, Landroid/content/Context;->getFilesDir()Ljava/io/File;

    move-result-object v5

    const-string v6, "resupdate"

    invoke-direct {v2, v5, v6}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    .line 171
    new-instance v5, Ljava/io/File;

    const-string v6, "current"

    invoke-direct {v5, v2, v6}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    .line 172
    invoke-virtual {v5}, Ljava/io/File;->exists()Z

    move-result v2

    if-nez v2, :cond_123

    invoke-virtual {v5}, Ljava/io/File;->mkdirs()Z

    move-result v2

    if-nez v2, :cond_123

    const-string p0, "\u8d44\u6e90\u76ee\u5f55\u521b\u5efa\u5931\u8d25"

    return-object p0

    .line 173
    :cond_123
    invoke-static {v0, v5}, Lcom/calculator/app/ResLoader;->unzip([BLjava/io/File;)Z

    move-result v0

    if-nez v0, :cond_12c

    const-string p0, "\u8d44\u6e90\u5305\u89e3\u538b\u5931\u8d25"

    return-object p0

    .line 176
    :cond_12c
    invoke-static {p0, v1, v3, v4}, Lcom/calculator/app/ResLoader;->saveState(Landroid/content/Context;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    .line 177
    invoke-static {p0, v1}, Lcom/calculator/app/ResLoader;->markAllFiles(Landroid/content/Context;Ljava/lang/String;)V

    .line 179
    new-instance p0, Ljava/lang/StringBuilder;

    invoke-direct {p0}, Ljava/lang/StringBuilder;-><init>()V

    const-string v0, "updated|"

    invoke-virtual {p0, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p0

    invoke-virtual {p0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p0

    invoke-virtual {p0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p0

    return-object p0

    .line 161
    :cond_146
    :goto_146
    const-string p0, "\u8d44\u6e90\u5305\u4e0b\u8f7d\u5931\u8d25"

    return-object p0

    .line 156
    :cond_149
    :goto_149
    const-string p0, "\u8d44\u6e90\u5305\u5927\u5c0f\u5f02\u5e38"

    return-object p0

    .line 145
    :cond_14c
    :goto_14c
    const-string p0, "\u8d44\u6e90\u5143\u6570\u636e\u4e0d\u5b8c\u6574"

    return-object p0

    .line 129
    :cond_14f
    :goto_14f
    const-string p0, "\u5143\u6570\u636e\u672a\u901a\u8fc7\u5b98\u65b9\u6307\u7eb9\u6821\u9a8c"

    return-object p0

    .line 124
    :cond_152
    :goto_152
    const-string p0, "\u4e0b\u8f7d\u5143\u6570\u636e\u5931\u8d25"

    return-object p0
.end method

.method private static checkIncremental(Landroid/content/Context;)Ljava/lang/String;
    .registers 27
    .annotation system Ldalvik/annotation/Throws;
        value = {
            Ljava/lang/Exception;
        }
    .end annotation

    .line 191
    move-object/from16 v0, p0

    sget-object v1, Lcom/calculator/app/ResLoader;->URL_VERIFY:Ljava/lang/String;

    const-wide/32 v2, 0x10000

    invoke-static {v1, v2, v3}, Lcom/calculator/app/ResLoader;->fetchBytes(Ljava/lang/String;J)[B

    move-result-object v4

    .line 192
    const/4 v5, 0x0

    if-eqz v4, :cond_28a

    array-length v6, v4

    if-nez v6, :cond_14

    move-object v0, v5

    goto/16 :goto_28b

    .line 193
    :cond_14
    new-instance v6, Ljava/lang/String;

    sget-object v7, Ljava/nio/charset/StandardCharsets;->UTF_8:Ljava/nio/charset/Charset;

    invoke-direct {v6, v4, v7}, Ljava/lang/String;-><init>([BLjava/nio/charset/Charset;)V

    .line 194
    const-string v4, "fingerprint"

    invoke-static {v6, v4}, Lcom/calculator/app/ResLoader;->jsonValue(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    .line 195
    if-eqz v4, :cond_288

    sget-object v7, Lcom/calculator/app/ResLoader;->FP_OFFICIAL:Ljava/lang/String;

    invoke-virtual {v4}, Ljava/lang/String;->toLowerCase()Ljava/lang/String;

    move-result-object v4

    invoke-virtual {v7, v4}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v4

    if-nez v4, :cond_32

    move-object v0, v5

    goto/16 :goto_289

    .line 196
    :cond_32
    const-string v4, "resVersion"

    invoke-static {v6, v4}, Lcom/calculator/app/ResLoader;->jsonValue(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    .line 197
    invoke-static {v4}, Lcom/calculator/app/ResLoader;->isBlank(Ljava/lang/String;)Z

    move-result v7

    if-nez v7, :cond_286

    const-string v7, "\\."

    invoke-virtual {v4, v7}, Ljava/lang/String;->split(Ljava/lang/String;)[Ljava/lang/String;

    move-result-object v7

    array-length v7, v7

    const/4 v8, 0x4

    if-eq v7, v8, :cond_4b

    const/4 v8, 0x1

    if-eq v7, v8, :cond_4b

    move-object v0, v5

    goto/16 :goto_287

    .line 198
    :cond_4b
    invoke-static/range {p0 .. p0}, Lcom/calculator/app/ResLoader;->getResVersion(Landroid/content/Context;)Ljava/lang/String;

    move-result-object v7

    .line 199
    invoke-static {v4, v7}, Lcom/calculator/app/ResLoader;->compareVer(Ljava/lang/String;Ljava/lang/String;)I

    move-result v9

    const-string v10, "baseline|"

    if-gtz v9, :cond_69

    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v0, v10}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0, v7}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    return-object v0

    .line 202
    :cond_69
    invoke-static {v1}, Lcom/calculator/app/ResLoader;->deriveManifestUrl(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    .line 203
    invoke-static {v1, v2, v3}, Lcom/calculator/app/ResLoader;->fetchBytes(Ljava/lang/String;J)[B

    move-result-object v1

    .line 204
    if-eqz v1, :cond_284

    array-length v2, v1

    if-nez v2, :cond_79

    move-object v0, v5

    goto/16 :goto_285

    .line 205
    :cond_79
    new-instance v2, Ljava/lang/String;

    sget-object v3, Ljava/nio/charset/StandardCharsets;->UTF_8:Ljava/nio/charset/Charset;

    invoke-direct {v2, v1, v3}, Ljava/lang/String;-><init>([BLjava/nio/charset/Charset;)V

    .line 206
    const-string v1, "schema"

    invoke-static {v2, v1}, Lcom/calculator/app/ResLoader;->jsonValue(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    const-string v3, "RESMANIFEST1"

    invoke-virtual {v3, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-nez v1, :cond_8f

    return-object v5

    .line 207
    :cond_8f
    const-string v1, "rv"

    invoke-static {v2, v1}, Lcom/calculator/app/ResLoader;->jsonValue(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v4, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-nez v1, :cond_9c

    return-object v5

    .line 208
    :cond_9c
    const-string v1, "files"

    invoke-static {v2, v1}, Lcom/calculator/app/ResLoader;->jsonValueRaw(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    invoke-static {v1}, Lcom/calculator/app/ResLoader;->flattenObject(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    # 26.2.6: files narrowed to Calculator.js only
    const-string v3, "Calculator.js"

    invoke-virtual {v1, v3}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v3

    if-eqz v3, :cond_280

    goto :cond_c9

    .line 211
    :cond_c9
    const-string v1, "packs"

    invoke-static {v2, v1}, Lcom/calculator/app/ResLoader;->jsonEntries(Ljava/lang/String;Ljava/lang/String;)[Ljava/lang/String;

    move-result-object v1

    .line 212
    array-length v3, v1

    if-nez v3, :cond_d3

    return-object v5

    .line 213
    :cond_d3
    const-string v3, "sig"

    invoke-static {v2, v3}, Lcom/calculator/app/ResLoader;->jsonValue(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v2

    .line 214
    invoke-static {v2}, Lcom/calculator/app/ResLoader;->isBlank(Ljava/lang/String;)Z

    move-result v3

    if-nez v3, :cond_27e

    invoke-static {v1}, Lcom/calculator/app/ResLoader;->rebuildManifestCanon([Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    sget-object v7, Ljava/nio/charset/StandardCharsets;->UTF_8:Ljava/nio/charset/Charset;

    invoke-virtual {v3, v7}, Ljava/lang/String;->getBytes(Ljava/nio/charset/Charset;)[B

    move-result-object v3

    invoke-static {v3, v2}, Lcom/calculator/app/ResLoader;->verifySig([BLjava/lang/String;)Z

    move-result v2

    if-nez v2, :cond_f1

    goto/16 :goto_27e

    .line 217
    :cond_f1
    new-instance v2, Ljava/io/File;

    invoke-virtual/range {p0 .. p0}, Landroid/content/Context;->getFilesDir()Ljava/io/File;

    move-result-object v3

    const-string v7, "resupdate"

    invoke-direct {v2, v3, v7}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    .line 218
    new-instance v3, Ljava/io/File;

    const-string v7, "current"

    invoke-direct {v3, v2, v7}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    .line 219
    invoke-virtual {v3}, Ljava/io/File;->exists()Z

    move-result v2

    if-nez v2, :cond_110

    invoke-virtual {v3}, Ljava/io/File;->mkdirs()Z

    move-result v2

    if-nez v2, :cond_110

    return-object v5

    .line 220
    :cond_110
    const-string v2, "calc_res_state"

    const/4 v7, 0x0

    invoke-virtual {v0, v2, v7}, Landroid/content/Context;->getSharedPreferences(Ljava/lang/String;I)Landroid/content/SharedPreferences;

    move-result-object v2

    .line 221
    const-string v9, "c"

    const-string v11, "k"

    const-string v12, "i"

    const-string v13, "r"

    filled-new-array {v12, v13, v9, v11}, [Ljava/lang/String;

    move-result-object v9

    .line 222
    nop

    .line 223
    const/4 v11, 0x0

    const/4 v12, 0x0

    :goto_126
    if-ge v11, v8, :cond_256

    aget-object v13, v9, v11

    .line 224
    invoke-static {v13}, Lcom/calculator/app/ResLoader;->fileNameOf(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v14

    .line 225
    if-nez v14, :cond_131

    return-object v5

    .line 226
    :cond_131
    nop

    .line 227
    nop

    .line 228
    array-length v15, v1

    const-wide/16 v16, 0x0

    move-object v8, v5

    move-object/from16 v18, v8

    move-object/from16 v19, v18

    move-wide/from16 v20, v16

    :goto_13d
    if-ge v7, v15, :cond_196

    aget-object v5, v1, v7

    .line 229
    move-object/from16 v22, v1

    const-string v1, "f"

    invoke-static {v5, v1}, Lcom/calculator/app/ResLoader;->jsonValue(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    .line 230
    if-eqz v1, :cond_18c

    invoke-virtual {v1, v13}, Ljava/lang/String;->indexOf(Ljava/lang/String;)I

    move-result v1

    if-gez v1, :cond_154

    move-object/from16 v23, v9

    goto :goto_18e

    .line 231
    :cond_154
    const-string v1, "v"

    invoke-static {v5, v1}, Lcom/calculator/app/ResLoader;->jsonValue(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    .line 232
    invoke-static {v1}, Lcom/calculator/app/ResLoader;->isBlank(Ljava/lang/String;)Z

    move-result v23

    if-eqz v23, :cond_163

    move-object/from16 v23, v9

    goto :goto_18e

    .line 233
    :cond_163
    if-eqz v8, :cond_16f

    invoke-static {v1, v8}, Lcom/calculator/app/ResLoader;->compareVer(Ljava/lang/String;Ljava/lang/String;)I

    move-result v23

    if-lez v23, :cond_16c

    goto :goto_16f

    :cond_16c
    move-object/from16 v23, v9

    goto :goto_18e

    .line 234
    :cond_16f
    :goto_16f
    nop

    .line 235
    const-string v8, "h"

    invoke-static {v5, v8}, Lcom/calculator/app/ResLoader;->jsonValue(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v18

    .line 236
    const-string v8, "g"

    invoke-static {v5, v8}, Lcom/calculator/app/ResLoader;->jsonValue(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v19

    .line 237
    const-string v8, "s"

    invoke-static {v5, v8}, Lcom/calculator/app/ResLoader;->jsonValue(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v5

    move-object/from16 v23, v9

    const-wide/16 v8, -0x1

    invoke-static {v5, v8, v9}, Lcom/calculator/app/ResLoader;->parseLong(Ljava/lang/String;J)J

    move-result-wide v20

    move-object v8, v1

    goto :goto_18e

    .line 230
    :cond_18c
    move-object/from16 v23, v9

    .line 228
    :goto_18e
    add-int/lit8 v7, v7, 0x1

    move-object/from16 v1, v22

    move-object/from16 v9, v23

    const/4 v5, 0x0

    goto :goto_13d

    .line 240
    :cond_196
    move-object/from16 v22, v1

    move-object/from16 v23, v9

    if-nez v8, :cond_19d

    goto :goto_1d3

    .line 243
    :cond_19d
    new-instance v1, Ljava/lang/StringBuilder;

    invoke-direct {v1}, Ljava/lang/StringBuilder;-><init>()V

    const-string v5, "res_fv_"

    invoke-virtual {v1, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    invoke-virtual {v1, v13}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v1

    const-string v7, ""

    invoke-interface {v2, v1, v7}, Landroid/content/SharedPreferences;->getString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    invoke-static {v1}, Lcom/calculator/app/ResLoader;->nullToEmpty(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    .line 244
    new-instance v7, Ljava/io/File;

    invoke-direct {v7, v3, v14}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    .line 245
    invoke-virtual {v8, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-eqz v1, :cond_1d6

    invoke-virtual {v7}, Ljava/io/File;->exists()Z

    move-result v1

    if-eqz v1, :cond_1d6

    invoke-virtual {v7}, Ljava/io/File;->length()J

    move-result-wide v24

    cmp-long v1, v24, v16

    if-lez v1, :cond_1d6

    .line 223
    :goto_1d3
    move-object v7, v10

    goto/16 :goto_246

    .line 248
    :cond_1d6
    invoke-static/range {v18 .. v18}, Lcom/calculator/app/ResLoader;->isBlank(Ljava/lang/String;)Z

    move-result v1

    if-nez v1, :cond_254

    invoke-static/range {v19 .. v19}, Lcom/calculator/app/ResLoader;->isBlank(Ljava/lang/String;)Z

    move-result v1

    if-eqz v1, :cond_1e5

    const/4 v0, 0x0

    goto/16 :goto_255

    .line 249
    :cond_1e5
    sget-object v1, Lcom/calculator/app/ResLoader;->URL_VERIFY:Ljava/lang/String;

    invoke-static {v1, v8}, Lcom/calculator/app/ResLoader;->derivePackUrl(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    move-object v7, v10

    const-wide/32 v9, 0x800000

    invoke-static {v1, v9, v10}, Lcom/calculator/app/ResLoader;->fetchBytes(Ljava/lang/String;J)[B

    move-result-object v1

    .line 250
    if-eqz v1, :cond_252

    array-length v9, v1

    if-nez v9, :cond_1f9

    goto :goto_252

    .line 251
    :cond_1f9
    invoke-static {v1}, Lcom/calculator/app/ResLoader;->sha256Hex([B)Ljava/lang/String;

    move-result-object v9

    move-object/from16 v10, v18

    invoke-virtual {v9, v10}, Ljava/lang/String;->equalsIgnoreCase(Ljava/lang/String;)Z

    move-result v9

    if-nez v9, :cond_207

    const/4 v9, 0x0

    return-object v9

    .line 252
    :cond_207
    const/4 v9, 0x0

    move-object/from16 v10, v19

    invoke-static {v1, v10}, Lcom/calculator/app/ResLoader;->verifySig([BLjava/lang/String;)Z

    move-result v10

    if-nez v10, :cond_211

    return-object v9

    .line 253
    :cond_211
    cmp-long v10, v20, v16

    if-lez v10, :cond_21e

    array-length v10, v1

    int-to-long v9, v10

    cmp-long v12, v9, v20

    if-eqz v12, :cond_21d

    const/4 v9, 0x0

    return-object v9

    :cond_21d
    const/4 v9, 0x0

    .line 255
    :cond_21e
    const-wide/32 v9, 0x2000000

    invoke-static {v1, v14, v3, v9, v10}, Lcom/calculator/app/ResLoader;->unzipOne([BLjava/lang/String;Ljava/io/File;J)Z

    move-result v1

    if-nez v1, :cond_229

    const/4 v0, 0x0

    return-object v0

    .line 256
    :cond_229
    invoke-interface {v2}, Landroid/content/SharedPreferences;->edit()Landroid/content/SharedPreferences$Editor;

    move-result-object v1

    new-instance v9, Ljava/lang/StringBuilder;

    invoke-direct {v9}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v9, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v5

    invoke-virtual {v5, v13}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v5

    invoke-virtual {v5}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v5

    invoke-interface {v1, v5, v8}, Landroid/content/SharedPreferences$Editor;->putString(Ljava/lang/String;Ljava/lang/String;)Landroid/content/SharedPreferences$Editor;

    move-result-object v1

    invoke-interface {v1}, Landroid/content/SharedPreferences$Editor;->apply()V

    .line 257
    const/4 v12, 0x1

    .line 223
    :goto_246
    add-int/lit8 v11, v11, 0x1

    move-object v10, v7

    move-object/from16 v1, v22

    move-object/from16 v9, v23

    const/4 v5, 0x0

    const/4 v7, 0x0

    const/4 v8, 0x4

    goto/16 :goto_126

    .line 250
    :cond_252
    :goto_252
    const/4 v0, 0x0

    return-object v0

    .line 248
    :cond_254
    const/4 v0, 0x0

    :goto_255
    return-object v0

    .line 261
    :cond_256
    move-object v7, v10

    const-string v1, "resSha256"

    invoke-static {v6, v1}, Lcom/calculator/app/ResLoader;->jsonValue(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    const-string v2, "resSignature"

    invoke-static {v6, v2}, Lcom/calculator/app/ResLoader;->jsonValue(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v2

    invoke-static {v0, v4, v1, v2}, Lcom/calculator/app/ResLoader;->saveState(Landroid/content/Context;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    .line 262
    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0}, Ljava/lang/StringBuilder;-><init>()V

    if-eqz v12, :cond_270

    const-string v10, "updated|"

    goto :goto_271

    :cond_270
    move-object v10, v7

    :goto_271
    invoke-virtual {v0, v10}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    return-object v0

    .line 214
    :cond_27e
    :goto_27e
    const/4 v0, 0x0

    return-object v0

    .line 210
    :cond_280
    move-object v0, v5

    goto :goto_283

    .line 209
    :cond_282
    move-object v0, v5

    .line 210
    :goto_283
    return-object v0

    .line 204
    :cond_284
    move-object v0, v5

    :goto_285
    return-object v0

    .line 197
    :cond_286
    move-object v0, v5

    :goto_287
    return-object v0

    .line 195
    :cond_288
    move-object v0, v5

    :goto_289
    return-object v0

    .line 192
    :cond_28a
    move-object v0, v5

    :goto_28b
    return-object v0
.end method

.method public static checkResUpdate(Landroid/content/Context;)Ljava/lang/String;
    .registers 3

    .line 99
    :try_start_0
    invoke-static {p0}, Lcom/calculator/app/ResLoader;->checkIncremental(Landroid/content/Context;)Ljava/lang/String;

    move-result-object v0
    :try_end_4
    .catchall {:try_start_0 .. :try_end_4} :catchall_8

    .line 100
    if-eqz v0, :cond_7

    return-object v0

    .line 103
    :cond_7
    goto :goto_9

    .line 101
    :catchall_8
    move-exception v0

    .line 104
    :goto_9
    :try_start_9
    invoke-static {p0}, Lcom/calculator/app/ResLoader;->check(Landroid/content/Context;)Ljava/lang/String;

    move-result-object p0
    :try_end_d
    .catchall {:try_start_9 .. :try_end_d} :catchall_e

    return-object p0

    .line 105
    :catchall_e
    move-exception p0

    .line 106
    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0}, Ljava/lang/StringBuilder;-><init>()V

    const-string v1, "\u8d44\u6e90\u66f4\u65b0\u5f02\u5e38\uff1a"

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {p0}, Ljava/lang/Throwable;->getMessage()Ljava/lang/String;

    move-result-object p0

    invoke-static {p0}, Lcom/calculator/app/ResLoader;->nullToEmpty(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p0

    invoke-virtual {v0, p0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p0

    invoke-virtual {p0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p0

    return-object p0
.end method

.method private static compareVer(Ljava/lang/String;Ljava/lang/String;)I
    .registers 8

    .line 567
    invoke-static {p0}, Lcom/calculator/app/ResLoader;->nullToEmpty(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p0

    const-string v0, "\\."

    invoke-virtual {p0, v0}, Ljava/lang/String;->split(Ljava/lang/String;)[Ljava/lang/String;

    move-result-object p0

    .line 568
    invoke-static {p1}, Lcom/calculator/app/ResLoader;->nullToEmpty(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p1

    invoke-virtual {p1, v0}, Ljava/lang/String;->split(Ljava/lang/String;)[Ljava/lang/String;

    move-result-object p1

    .line 569
    array-length v0, p0

    array-length v1, p1

    invoke-static {v0, v1}, Ljava/lang/Math;->max(II)I

    move-result v0

    .line 570
    const/4 v1, 0x0

    const/4 v2, 0x0

    :goto_1a
    if-ge v2, v0, :cond_3d

    .line 571
    array-length v3, p0

    const-string v4, "0"

    if-ge v2, v3, :cond_24

    aget-object v3, p0, v2

    goto :goto_25

    :cond_24
    move-object v3, v4

    :goto_25
    invoke-static {v3}, Lcom/calculator/app/ResLoader;->toInt(Ljava/lang/String;)I

    move-result v3

    .line 572
    array-length v5, p1

    if-ge v2, v5, :cond_2e

    aget-object v4, p1, v2

    :cond_2e
    invoke-static {v4}, Lcom/calculator/app/ResLoader;->toInt(Ljava/lang/String;)I

    move-result v4

    .line 573
    if-le v3, v4, :cond_36

    const/4 p0, 0x1

    return p0

    .line 574
    :cond_36
    if-ge v3, v4, :cond_3a

    const/4 p0, -0x1

    return p0

    .line 570
    :cond_3a
    add-int/lit8 v2, v2, 0x1

    goto :goto_1a

    .line 576
    :cond_3d
    return v1
.end method

.method private static deleteRec(Ljava/io/File;)Z
    .registers 6

    .line 555
    if-eqz p0, :cond_29

    const/4 v0, 0x0

    :try_start_3
    invoke-virtual {p0}, Ljava/io/File;->exists()Z

    move-result v1

    if-nez v1, :cond_a

    goto :goto_29

    .line 556
    :cond_a
    invoke-virtual {p0}, Ljava/io/File;->isDirectory()Z

    move-result v1

    if-eqz v1, :cond_22

    .line 557
    invoke-virtual {p0}, Ljava/io/File;->listFiles()[Ljava/io/File;

    move-result-object v1

    .line 558
    if-eqz v1, :cond_22

    array-length v2, v1

    const/4 v3, 0x0

    :goto_18
    if-ge v3, v2, :cond_22

    aget-object v4, v1, v3

    invoke-static {v4}, Lcom/calculator/app/ResLoader;->deleteRec(Ljava/io/File;)Z

    add-int/lit8 v3, v3, 0x1

    goto :goto_18

    .line 560
    :cond_22
    invoke-virtual {p0}, Ljava/io/File;->delete()Z

    move-result p0
    :try_end_26
    .catchall {:try_start_3 .. :try_end_26} :catchall_27

    return p0

    .line 561
    :catchall_27
    move-exception p0

    .line 562
    return v0

    .line 555
    :cond_29
    :goto_29
    const/4 p0, 0x1

    return p0
.end method

.method private static deriveManifestUrl(Ljava/lang/String;)Ljava/lang/String;
    .registers 5

    .line 291
    const/16 v0, 0x3f

    invoke-virtual {p0, v0}, Ljava/lang/String;->indexOf(I)I

    move-result v0

    .line 292
    const/4 v1, 0x0

    if-ltz v0, :cond_e

    invoke-virtual {p0, v1, v0}, Ljava/lang/String;->substring(II)Ljava/lang/String;

    move-result-object v2

    goto :goto_f

    :cond_e
    move-object v2, p0

    .line 293
    :goto_f
    if-ltz v0, :cond_16

    invoke-virtual {p0, v0}, Ljava/lang/String;->substring(I)Ljava/lang/String;

    move-result-object p0

    goto :goto_18

    :cond_16
    const-string p0, ""

    .line 294
    :goto_18
    const/16 v0, 0x2f

    invoke-virtual {v2, v0}, Ljava/lang/String;->lastIndexOf(I)I

    move-result v0

    .line 295
    new-instance v3, Ljava/lang/StringBuilder;

    invoke-direct {v3}, Ljava/lang/StringBuilder;-><init>()V

    add-int/lit8 v0, v0, 0x1

    invoke-virtual {v2, v1, v0}, Ljava/lang/String;->substring(II)Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v3, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    const-string v1, "CalculatorResManifest.json"

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0, p0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p0

    invoke-virtual {p0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p0

    return-object p0
.end method

.method private static derivePackUrl(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;
    .registers 6

    .line 299
    const/16 v0, 0x3f

    invoke-virtual {p0, v0}, Ljava/lang/String;->indexOf(I)I

    move-result v0

    .line 300
    const/4 v1, 0x0

    if-ltz v0, :cond_e

    invoke-virtual {p0, v1, v0}, Ljava/lang/String;->substring(II)Ljava/lang/String;

    move-result-object v2

    goto :goto_f

    :cond_e
    move-object v2, p0

    .line 301
    :goto_f
    if-ltz v0, :cond_16

    invoke-virtual {p0, v0}, Ljava/lang/String;->substring(I)Ljava/lang/String;

    move-result-object p0

    goto :goto_18

    :cond_16
    const-string p0, ""

    .line 302
    :goto_18
    const/16 v0, 0x2f

    invoke-virtual {v2, v0}, Ljava/lang/String;->lastIndexOf(I)I

    move-result v0

    .line 303
    new-instance v3, Ljava/lang/StringBuilder;

    invoke-direct {v3}, Ljava/lang/StringBuilder;-><init>()V

    add-int/lit8 v0, v0, 0x1

    invoke-virtual {v2, v1, v0}, Ljava/lang/String;->substring(II)Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v3, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    const-string v1, "CalculatorRes_"

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p1

    const-string v0, ".dat"

    invoke-virtual {p1, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p1

    invoke-virtual {p1, p0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p0

    invoke-virtual {p0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p0

    return-object p0
.end method

.method private static deriveResUrl(Ljava/lang/String;)Ljava/lang/String;
    .registers 5

    .line 322
    const/16 v0, 0x3f

    invoke-virtual {p0, v0}, Ljava/lang/String;->indexOf(I)I

    move-result v0

    .line 323
    const/4 v1, 0x0

    if-ltz v0, :cond_e

    invoke-virtual {p0, v1, v0}, Ljava/lang/String;->substring(II)Ljava/lang/String;

    move-result-object v2

    goto :goto_f

    :cond_e
    move-object v2, p0

    .line 324
    :goto_f
    if-ltz v0, :cond_16

    invoke-virtual {p0, v0}, Ljava/lang/String;->substring(I)Ljava/lang/String;

    move-result-object p0

    goto :goto_18

    :cond_16
    const-string p0, ""

    .line 325
    :goto_18
    const/16 v0, 0x2f

    invoke-virtual {v2, v0}, Ljava/lang/String;->lastIndexOf(I)I

    move-result v0

    .line 326
    new-instance v3, Ljava/lang/StringBuilder;

    invoke-direct {v3}, Ljava/lang/StringBuilder;-><init>()V

    add-int/lit8 v0, v0, 0x1

    invoke-virtual {v2, v1, v0}, Ljava/lang/String;->substring(II)Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v3, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    const-string v1, "CalculatorRes.dat"

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0, p0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p0

    invoke-virtual {p0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p0

    return-object p0
.end method

.method private static fetchBytes(Ljava/lang/String;J)[B
    .registers 14
    .annotation system Ldalvik/annotation/Throws;
        value = {
            Ljava/lang/Exception;
        }
    .end annotation

    .line 330
    nop

    .line 332
    const/4 v0, 0x0

    :try_start_2
    new-instance v1, Ljava/net/URL;

    invoke-direct {v1, p0}, Ljava/net/URL;-><init>(Ljava/lang/String;)V

    .line 333
    invoke-virtual {v1}, Ljava/net/URL;->openConnection()Ljava/net/URLConnection;

    move-result-object p0

    check-cast p0, Ljava/net/HttpURLConnection;
    :try_end_d
    .catchall {:try_start_2 .. :try_end_d} :catchall_6b

    .line 334
    const/16 v1, 0x2ee0

    :try_start_f
    invoke-virtual {p0, v1}, Ljava/net/HttpURLConnection;->setConnectTimeout(I)V

    .line 335
    invoke-virtual {p0, v1}, Ljava/net/HttpURLConnection;->setReadTimeout(I)V

    .line 336
    const/4 v1, 0x1

    invoke-virtual {p0, v1}, Ljava/net/HttpURLConnection;->setInstanceFollowRedirects(Z)V

    .line 337
    const-string v1, "GET"

    invoke-virtual {p0, v1}, Ljava/net/HttpURLConnection;->setRequestMethod(Ljava/lang/String;)V

    .line 338
    invoke-virtual {p0}, Ljava/net/HttpURLConnection;->getResponseCode()I

    move-result v1
    :try_end_22
    .catchall {:try_start_f .. :try_end_22} :catchall_68

    .line 339
    const/16 v2, 0xc8

    if-eq v1, v2, :cond_2c

    .line 353
    if-eqz p0, :cond_2b

    invoke-virtual {p0}, Ljava/net/HttpURLConnection;->disconnect()V

    .line 339
    :cond_2b
    return-object v0

    .line 340
    :cond_2c
    :try_start_2c
    invoke-virtual {p0}, Ljava/net/HttpURLConnection;->getInputStream()Ljava/io/InputStream;

    move-result-object v1

    .line 341
    new-instance v2, Ljava/io/ByteArrayOutputStream;

    invoke-direct {v2}, Ljava/io/ByteArrayOutputStream;-><init>()V

    .line 342
    const/16 v3, 0x2000

    new-array v3, v3, [B

    .line 343
    const-wide/16 v4, 0x0

    move-wide v6, v4

    .line 345
    :goto_3c
    invoke-virtual {v1, v3}, Ljava/io/InputStream;->read([B)I

    move-result v8

    const/4 v9, -0x1

    if-eq v8, v9, :cond_5b

    .line 346
    int-to-long v9, v8

    add-long/2addr v6, v9

    .line 347
    cmp-long v9, p1, v4

    if-lez v9, :cond_56

    cmp-long v9, v6, p1

    if-lez v9, :cond_56

    invoke-virtual {v1}, Ljava/io/InputStream;->close()V
    :try_end_50
    .catchall {:try_start_2c .. :try_end_50} :catchall_68

    .line 353
    if-eqz p0, :cond_55

    invoke-virtual {p0}, Ljava/net/HttpURLConnection;->disconnect()V

    .line 347
    :cond_55
    return-object v0

    .line 348
    :cond_56
    const/4 v9, 0x0

    :try_start_57
    invoke-virtual {v2, v3, v9, v8}, Ljava/io/ByteArrayOutputStream;->write([BII)V

    goto :goto_3c

    .line 350
    :cond_5b
    invoke-virtual {v1}, Ljava/io/InputStream;->close()V

    .line 351
    invoke-virtual {v2}, Ljava/io/ByteArrayOutputStream;->toByteArray()[B

    move-result-object p1
    :try_end_62
    .catchall {:try_start_57 .. :try_end_62} :catchall_68

    .line 353
    if-eqz p0, :cond_67

    invoke-virtual {p0}, Ljava/net/HttpURLConnection;->disconnect()V

    .line 351
    :cond_67
    return-object p1

    .line 353
    :catchall_68
    move-exception p1

    move-object v0, p0

    goto :goto_6c

    :catchall_6b
    move-exception p1

    :goto_6c
    if-eqz v0, :cond_71

    invoke-virtual {v0}, Ljava/net/HttpURLConnection;->disconnect()V

    .line 354
    :cond_71
    throw p1
.end method

.method private static fileNameOf(Ljava/lang/String;)Ljava/lang/String;
    .registers 2

    .line 283
    const-string v0, "i"

    invoke-virtual {v0, p0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-eqz v0, :cond_b

    const-string p0, "index.html"

    return-object p0

    .line 284
    :cond_b
    const-string v0, "r"

    invoke-virtual {v0, p0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-eqz v0, :cond_16

    const-string p0, "renderer.js"

    return-object p0

    .line 285
    :cond_16
    const-string v0, "c"

    invoke-virtual {v0, p0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-eqz v0, :cond_21

    const-string p0, "Calculator.js"

    return-object p0

    .line 286
    :cond_21
    const-string v0, "k"

    invoke-virtual {v0, p0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-eqz p0, :cond_2c

    const-string p0, "icon.png"

    return-object p0

    .line 287
    :cond_2c
    const/4 p0, 0x0

    return-object p0
.end method

.method private static flattenObject(Ljava/lang/String;)Ljava/lang/String;
    .registers 3

    .line 402
    const-string v0, ""

    if-nez p0, :cond_5

    goto :goto_1b

    :cond_5
    const-string v1, "\""

    invoke-virtual {p0, v1, v0}, Ljava/lang/String;->replace(Ljava/lang/CharSequence;Ljava/lang/CharSequence;)Ljava/lang/String;

    move-result-object p0

    const-string v0, ":"

    const-string v1, "="

    invoke-virtual {p0, v0, v1}, Ljava/lang/String;->replace(Ljava/lang/CharSequence;Ljava/lang/CharSequence;)Ljava/lang/String;

    move-result-object p0

    const-string v0, ","

    const-string v1, "|"

    invoke-virtual {p0, v0, v1}, Ljava/lang/String;->replace(Ljava/lang/CharSequence;Ljava/lang/CharSequence;)Ljava/lang/String;

    move-result-object v0

    :goto_1b
    return-object v0
.end method

.method public static getResVersion(Landroid/content/Context;)Ljava/lang/String;
    .registers 4

    .line 113
    const-string v0, "26.1.14.0"

    :try_start_2
    const-string v1, "calc_res_state"

    const/4 v2, 0x0

    invoke-virtual {p0, v1, v2}, Landroid/content/Context;->getSharedPreferences(Ljava/lang/String;I)Landroid/content/SharedPreferences;

    move-result-object p0

    .line 114
    const-string v1, "res_version"

    invoke-interface {p0, v1, v0}, Landroid/content/SharedPreferences;->getString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object p0

    .line 115
    invoke-static {p0}, Lcom/calculator/app/ResLoader;->nullToEmpty(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p0
    :try_end_13
    .catchall {:try_start_2 .. :try_end_13} :catchall_14

    return-object p0

    .line 116
    :catchall_14
    move-exception p0

    .line 117
    return-object v0
.end method

.method private static isBlank(Ljava/lang/String;)Z
    .registers 1

    .line 587
    if-eqz p0, :cond_b

    invoke-virtual {p0}, Ljava/lang/String;->length()I

    move-result p0

    if-nez p0, :cond_9

    goto :goto_b

    :cond_9
    const/4 p0, 0x0

    goto :goto_c

    :cond_b
    :goto_b
    const/4 p0, 0x1

    :goto_c
    return p0
.end method

.method private static jsonEntries(Ljava/lang/String;Ljava/lang/String;)[Ljava/lang/String;
    .registers 6

    .line 406
    const-string v0, "\""

    new-instance v1, Ljava/util/ArrayList;

    invoke-direct {v1}, Ljava/util/ArrayList;-><init>()V

    .line 408
    const/4 v2, 0x0

    :try_start_8
    new-instance v3, Ljava/lang/StringBuilder;

    invoke-direct {v3}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v3, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v3

    invoke-virtual {v3, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p1

    invoke-virtual {p1, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p1

    invoke-virtual {p1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1

    .line 409
    invoke-virtual {p0, p1}, Ljava/lang/String;->indexOf(Ljava/lang/String;)I

    move-result p1

    .line 410
    if-gez p1, :cond_26

    new-array p0, v2, [Ljava/lang/String;

    return-object p0

    .line 411
    :cond_26
    const/16 v0, 0x5b

    invoke-virtual {p0, v0, p1}, Ljava/lang/String;->indexOf(II)I

    move-result p1

    .line 412
    const/16 v0, 0x5d

    invoke-virtual {p0, v0, p1}, Ljava/lang/String;->indexOf(II)I

    move-result v0

    .line 413
    if-ltz p1, :cond_65

    if-gez v0, :cond_37

    goto :goto_65

    .line 414
    :cond_37
    add-int/lit8 p1, p1, 0x1

    invoke-virtual {p0, p1, v0}, Ljava/lang/String;->substring(II)Ljava/lang/String;

    move-result-object p0

    .line 415
    const/4 p1, 0x0

    .line 417
    :goto_3e
    const/16 v0, 0x7b

    invoke-virtual {p0, v0, p1}, Ljava/lang/String;->indexOf(II)I

    move-result p1

    .line 418
    if-gez p1, :cond_47

    goto :goto_4f

    .line 419
    :cond_47
    const/16 v0, 0x7d

    invoke-virtual {p0, v0, p1}, Ljava/lang/String;->indexOf(II)I

    move-result v0
    :try_end_4d
    .catchall {:try_start_8 .. :try_end_4d} :catchall_68

    .line 420
    if-gez v0, :cond_59

    .line 426
    :goto_4f
    nop

    .line 427
    new-array p0, v2, [Ljava/lang/String;

    invoke-interface {v1, p0}, Ljava/util/List;->toArray([Ljava/lang/Object;)[Ljava/lang/Object;

    move-result-object p0

    check-cast p0, [Ljava/lang/String;

    return-object p0

    .line 421
    :cond_59
    add-int/lit8 v0, v0, 0x1

    :try_start_5b
    invoke-virtual {p0, p1, v0}, Ljava/lang/String;->substring(II)Ljava/lang/String;

    move-result-object p1

    invoke-interface {v1, p1}, Ljava/util/List;->add(Ljava/lang/Object;)Z

    .line 422
    nop

    .line 423
    move p1, v0

    goto :goto_3e

    .line 413
    :cond_65
    :goto_65
    new-array p0, v2, [Ljava/lang/String;
    :try_end_67
    .catchall {:try_start_5b .. :try_end_67} :catchall_68

    return-object p0

    .line 424
    :catchall_68
    move-exception p0

    .line 425
    new-array p0, v2, [Ljava/lang/String;

    return-object p0
.end method

.method private static jsonValue(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;
    .registers 5

    .line 358
    const/4 v0, 0x0

    if-eqz p0, :cond_88

    if-nez p1, :cond_7

    goto/16 :goto_88

    .line 359
    :cond_7
    new-instance v1, Ljava/lang/StringBuilder;

    invoke-direct {v1}, Ljava/lang/StringBuilder;-><init>()V

    const-string v2, "\""

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    invoke-virtual {v1, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p1

    invoke-virtual {p1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p1

    invoke-virtual {p1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1

    .line 360
    invoke-virtual {p0, p1}, Ljava/lang/String;->indexOf(Ljava/lang/String;)I

    move-result v1

    .line 361
    if-gez v1, :cond_25

    return-object v0

    .line 362
    :cond_25
    invoke-virtual {p1}, Ljava/lang/String;->length()I

    move-result p1

    add-int/2addr v1, p1

    const/16 p1, 0x3a

    invoke-virtual {p0, p1, v1}, Ljava/lang/String;->indexOf(II)I

    move-result p1

    .line 363
    if-gez p1, :cond_33

    return-object v0

    .line 364
    :cond_33
    add-int/lit8 p1, p1, 0x1

    .line 365
    :goto_35
    invoke-virtual {p0}, Ljava/lang/String;->length()I

    move-result v1

    if-ge p1, v1, :cond_48

    invoke-virtual {p0, p1}, Ljava/lang/String;->charAt(I)C

    move-result v1

    invoke-static {v1}, Ljava/lang/Character;->isWhitespace(C)Z

    move-result v1

    if-eqz v1, :cond_48

    add-int/lit8 p1, p1, 0x1

    goto :goto_35

    .line 366
    :cond_48
    invoke-virtual {p0}, Ljava/lang/String;->length()I

    move-result v1

    if-lt p1, v1, :cond_4f

    return-object v0

    .line 367
    :cond_4f
    invoke-virtual {p0, p1}, Ljava/lang/String;->charAt(I)C

    move-result v1

    const/16 v2, 0x22

    if-eq v1, v2, :cond_7a

    .line 368
    move v0, p1

    .line 369
    :goto_58
    invoke-virtual {p0}, Ljava/lang/String;->length()I

    move-result v1

    if-ge v0, v1, :cond_71

    invoke-virtual {p0, v0}, Ljava/lang/String;->charAt(I)C

    move-result v1

    const/16 v2, 0x2c

    if-eq v1, v2, :cond_71

    invoke-virtual {p0, v0}, Ljava/lang/String;->charAt(I)C

    move-result v1

    const/16 v2, 0x7d

    if-eq v1, v2, :cond_71

    add-int/lit8 v0, v0, 0x1

    goto :goto_58

    .line 370
    :cond_71
    invoke-virtual {p0, p1, v0}, Ljava/lang/String;->substring(II)Ljava/lang/String;

    move-result-object p0

    invoke-virtual {p0}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object p0

    return-object p0

    .line 372
    :cond_7a
    add-int/lit8 p1, p1, 0x1

    invoke-virtual {p0, v2, p1}, Ljava/lang/String;->indexOf(II)I

    move-result v1

    .line 373
    if-gez v1, :cond_83

    return-object v0

    .line 374
    :cond_83
    invoke-virtual {p0, p1, v1}, Ljava/lang/String;->substring(II)Ljava/lang/String;

    move-result-object p0

    return-object p0

    .line 358
    :cond_88
    :goto_88
    return-object v0
.end method

.method private static jsonValueRaw(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;
    .registers 7

    .line 379
    const/4 v0, 0x0

    if-eqz p0, :cond_84

    if-nez p1, :cond_7

    goto/16 :goto_84

    .line 380
    :cond_7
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

    .line 381
    invoke-virtual {p0, v1}, Ljava/lang/String;->indexOf(Ljava/lang/String;)I

    move-result v2

    .line 382
    if-gez v2, :cond_25

    return-object v0

    .line 383
    :cond_25
    invoke-virtual {v1}, Ljava/lang/String;->length()I

    move-result v1

    add-int/2addr v2, v1

    const/16 v1, 0x3a

    invoke-virtual {p0, v1, v2}, Ljava/lang/String;->indexOf(II)I

    move-result v1

    .line 384
    if-gez v1, :cond_33

    return-object v0

    .line 385
    :cond_33
    add-int/lit8 v1, v1, 0x1

    .line 386
    :goto_35
    invoke-virtual {p0}, Ljava/lang/String;->length()I

    move-result v2

    if-ge v1, v2, :cond_48

    invoke-virtual {p0, v1}, Ljava/lang/String;->charAt(I)C

    move-result v2

    invoke-static {v2}, Ljava/lang/Character;->isWhitespace(C)Z

    move-result v2

    if-eqz v2, :cond_48

    add-int/lit8 v1, v1, 0x1

    goto :goto_35

    .line 387
    :cond_48
    invoke-virtual {p0}, Ljava/lang/String;->length()I

    move-result v2

    if-lt v1, v2, :cond_4f

    return-object v0

    .line 388
    :cond_4f
    invoke-virtual {p0, v1}, Ljava/lang/String;->charAt(I)C

    move-result v0

    const/16 v2, 0x7b

    if-ne v0, v2, :cond_7f

    .line 389
    const/4 p1, 0x0

    move v0, v1

    .line 390
    :goto_59
    invoke-virtual {p0}, Ljava/lang/String;->length()I

    move-result v3

    if-ge v0, v3, :cond_7a

    .line 391
    invoke-virtual {p0, v0}, Ljava/lang/String;->charAt(I)C

    move-result v3

    .line 392
    if-ne v3, v2, :cond_68

    add-int/lit8 p1, p1, 0x1

    goto :goto_77

    .line 393
    :cond_68
    const/16 v4, 0x7d

    if-ne v3, v4, :cond_77

    add-int/lit8 p1, p1, -0x1

    if-nez p1, :cond_77

    add-int/lit8 v0, v0, 0x1

    invoke-virtual {p0, v1, v0}, Ljava/lang/String;->substring(II)Ljava/lang/String;

    move-result-object p0

    return-object p0

    .line 390
    :cond_77
    :goto_77
    add-int/lit8 v0, v0, 0x1

    goto :goto_59

    .line 395
    :cond_7a
    invoke-virtual {p0, v1}, Ljava/lang/String;->substring(I)Ljava/lang/String;

    move-result-object p0

    return-object p0

    .line 397
    :cond_7f
    invoke-static {p0, p1}, Lcom/calculator/app/ResLoader;->jsonValue(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object p0

    return-object p0

    .line 379
    :cond_84
    :goto_84
    return-object v0
.end method

.method private static ledgerMatches(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)Z
    .registers 10

    .line 447
    const-string v0, "res"

    invoke-static {p0, v0}, Lcom/calculator/app/ResLoader;->jsonEntries(Ljava/lang/String;Ljava/lang/String;)[Ljava/lang/String;

    move-result-object p0

    array-length v0, p0

    const/4 v1, 0x0

    const/4 v2, 0x0

    :goto_9
    if-ge v2, v0, :cond_3c

    aget-object v3, p0, v2

    .line 448
    const-string v4, "v"

    invoke-static {v3, v4}, Lcom/calculator/app/ResLoader;->jsonValue(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    .line 449
    if-eqz v4, :cond_39

    invoke-virtual {v4, p1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v4

    if-eqz v4, :cond_39

    .line 450
    const-string v4, "sha"

    invoke-static {v3, v4}, Lcom/calculator/app/ResLoader;->jsonValue(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    .line 451
    const-string v5, "sig"

    invoke-static {v3, v5}, Lcom/calculator/app/ResLoader;->jsonValue(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    .line 452
    if-eqz v4, :cond_39

    invoke-virtual {v4, p2}, Ljava/lang/String;->equalsIgnoreCase(Ljava/lang/String;)Z

    move-result v4

    if-eqz v4, :cond_39

    if-eqz v3, :cond_39

    invoke-virtual {v3, p3}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v3

    if-eqz v3, :cond_39

    const/4 p0, 0x1

    return p0

    .line 447
    :cond_39
    add-int/lit8 v2, v2, 0x1

    goto :goto_9

    .line 455
    :cond_3c
    return v1
.end method

.method private static markAllFiles(Landroid/content/Context;Ljava/lang/String;)V
    .registers 7

    .line 275
    const-string v0, "calc_res_state"

    const/4 v1, 0x0

    invoke-virtual {p0, v0, v1}, Landroid/content/Context;->getSharedPreferences(Ljava/lang/String;I)Landroid/content/SharedPreferences;

    move-result-object p0

    .line 276
    invoke-interface {p0}, Landroid/content/SharedPreferences;->edit()Landroid/content/SharedPreferences$Editor;

    move-result-object p0

    .line 277
    const-string v0, "c"

    const-string v2, "k"

    const-string v3, "i"

    const-string v4, "r"

    filled-new-array {v3, v4, v0, v2}, [Ljava/lang/String;

    move-result-object v0

    .line 278
    nop

    :goto_18
    const/4 v2, 0x4

    if-ge v1, v2, :cond_36

    aget-object v2, v0, v1

    new-instance v3, Ljava/lang/StringBuilder;

    invoke-direct {v3}, Ljava/lang/StringBuilder;-><init>()V

    const-string v4, "res_fv_"

    invoke-virtual {v3, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v3

    invoke-virtual {v3, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v2

    invoke-virtual {v2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v2

    invoke-interface {p0, v2, p1}, Landroid/content/SharedPreferences$Editor;->putString(Ljava/lang/String;Ljava/lang/String;)Landroid/content/SharedPreferences$Editor;

    add-int/lit8 v1, v1, 0x1

    goto :goto_18

    .line 279
    :cond_36
    invoke-interface {p0}, Landroid/content/SharedPreferences$Editor;->apply()V

    .line 280
    return-void
.end method

.method private static nullToEmpty(Ljava/lang/String;)Ljava/lang/String;
    .registers 1

    .line 589
    if-nez p0, :cond_4

    const-string p0, ""

    :cond_4
    return-object p0
.end method

.method private static parseLong(Ljava/lang/String;J)J
    .registers 3

    .line 584
    :try_start_0
    invoke-virtual {p0}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object p0

    invoke-static {p0}, Ljava/lang/Long;->parseLong(Ljava/lang/String;)J

    move-result-wide p0
    :try_end_8
    .catchall {:try_start_0 .. :try_end_8} :catchall_9

    return-wide p0

    :catchall_9
    move-exception p0

    return-wide p1
.end method

.method private static rebuildManifestCanon([Ljava/lang/String;)Ljava/lang/String;
    .registers 8

    .line 307
    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0}, Ljava/lang/StringBuilder;-><init>()V

    .line 308
    const-string v1, "RESMANIFEST1\n"

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    .line 309
    array-length v1, p0

    const/4 v2, 0x0

    :goto_c
    if-ge v2, v1, :cond_76

    aget-object v3, p0, v2

    .line 310
    const-string v4, "p|"

    invoke-virtual {v0, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v4

    const-string v5, "v"

    invoke-static {v3, v5}, Lcom/calculator/app/ResLoader;->jsonValue(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v5

    invoke-static {v5}, Lcom/calculator/app/ResLoader;->nullToEmpty(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v5

    invoke-virtual {v4, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v4

    const/16 v5, 0x7c

    invoke-virtual {v4, v5}, Ljava/lang/StringBuilder;->append(C)Ljava/lang/StringBuilder;

    move-result-object v4

    .line 311
    const-string v6, "h"

    invoke-static {v3, v6}, Lcom/calculator/app/ResLoader;->jsonValue(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v6

    invoke-static {v6}, Lcom/calculator/app/ResLoader;->nullToEmpty(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v6

    invoke-virtual {v4, v6}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v4

    invoke-virtual {v4, v5}, Ljava/lang/StringBuilder;->append(C)Ljava/lang/StringBuilder;

    move-result-object v4

    .line 312
    const-string v6, "s"

    invoke-static {v3, v6}, Lcom/calculator/app/ResLoader;->jsonValue(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v6

    invoke-static {v6}, Lcom/calculator/app/ResLoader;->nullToEmpty(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v6

    invoke-virtual {v4, v6}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v4

    invoke-virtual {v4, v5}, Ljava/lang/StringBuilder;->append(C)Ljava/lang/StringBuilder;

    move-result-object v4

    .line 313
    const-string v6, "g"

    invoke-static {v3, v6}, Lcom/calculator/app/ResLoader;->jsonValue(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v6

    invoke-static {v6}, Lcom/calculator/app/ResLoader;->nullToEmpty(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v6

    invoke-virtual {v4, v6}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v4

    invoke-virtual {v4, v5}, Ljava/lang/StringBuilder;->append(C)Ljava/lang/StringBuilder;

    move-result-object v4

    .line 314
    const-string v5, "f"

    invoke-static {v3, v5}, Lcom/calculator/app/ResLoader;->jsonValue(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    invoke-static {v3}, Lcom/calculator/app/ResLoader;->nullToEmpty(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    invoke-virtual {v4, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v3

    const/16 v4, 0xa

    invoke-virtual {v3, v4}, Ljava/lang/StringBuilder;->append(C)Ljava/lang/StringBuilder;

    .line 309
    add-int/lit8 v2, v2, 0x1

    goto :goto_c

    .line 316
    :cond_76
    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p0

    return-object p0
.end method

.method private static rebuildResCanon(Ljava/lang/String;)Ljava/lang/String;
    .registers 10

    .line 431
    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0}, Ljava/lang/StringBuilder;-><init>()V

    .line 432
    const-string v1, "RESHIST1\n"

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    .line 433
    const-string v1, "res"

    invoke-static {p0, v1}, Lcom/calculator/app/ResLoader;->jsonEntries(Ljava/lang/String;Ljava/lang/String;)[Ljava/lang/String;

    move-result-object p0

    array-length v1, p0

    const/4 v2, 0x0

    :goto_12
    if-ge v2, v1, :cond_6a

    aget-object v3, p0, v2

    .line 434
    const-string v4, "v"

    invoke-static {v3, v4}, Lcom/calculator/app/ResLoader;->jsonValue(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    .line 435
    const-string v5, "sha"

    invoke-static {v3, v5}, Lcom/calculator/app/ResLoader;->jsonValue(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v5

    .line 436
    const-string v6, "size"

    invoke-static {v3, v6}, Lcom/calculator/app/ResLoader;->jsonValue(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v6

    .line 437
    const-string v7, "sig"

    invoke-static {v3, v7}, Lcom/calculator/app/ResLoader;->jsonValue(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    .line 438
    const-string v7, "res|"

    invoke-virtual {v0, v7}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v7

    invoke-static {v4}, Lcom/calculator/app/ResLoader;->nullToEmpty(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    invoke-virtual {v7, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v4

    const/16 v7, 0x7c

    invoke-virtual {v4, v7}, Ljava/lang/StringBuilder;->append(C)Ljava/lang/StringBuilder;

    move-result-object v4

    .line 439
    const-string v8, ""

    if-nez v5, :cond_47

    move-object v5, v8

    :cond_47
    invoke-virtual {v4, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v4

    invoke-virtual {v4, v7}, Ljava/lang/StringBuilder;->append(C)Ljava/lang/StringBuilder;

    move-result-object v4

    .line 440
    if-nez v6, :cond_53

    const-string v6, "0"

    :cond_53
    invoke-virtual {v4, v6}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v4

    invoke-virtual {v4, v7}, Ljava/lang/StringBuilder;->append(C)Ljava/lang/StringBuilder;

    move-result-object v4

    .line 441
    if-nez v3, :cond_5e

    move-object v3, v8

    :cond_5e
    invoke-virtual {v4, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v3

    const/16 v4, 0xa

    invoke-virtual {v3, v4}, Ljava/lang/StringBuilder;->append(C)Ljava/lang/StringBuilder;

    .line 433
    add-int/lit8 v2, v2, 0x1

    goto :goto_12

    .line 443
    :cond_6a
    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p0

    return-object p0
.end method

.method private static saveState(Landroid/content/Context;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    .registers 6

    .line 266
    const-string v0, "calc_res_state"

    const/4 v1, 0x0

    invoke-virtual {p0, v0, v1}, Landroid/content/Context;->getSharedPreferences(Ljava/lang/String;I)Landroid/content/SharedPreferences;

    move-result-object p0

    .line 267
    invoke-interface {p0}, Landroid/content/SharedPreferences;->edit()Landroid/content/SharedPreferences$Editor;

    move-result-object p0

    .line 268
    const-string v0, "res_version"

    invoke-interface {p0, v0, p1}, Landroid/content/SharedPreferences$Editor;->putString(Ljava/lang/String;Ljava/lang/String;)Landroid/content/SharedPreferences$Editor;

    .line 269
    const-string p1, "res_sha"

    invoke-static {p2}, Lcom/calculator/app/ResLoader;->nullToEmpty(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p2

    invoke-interface {p0, p1, p2}, Landroid/content/SharedPreferences$Editor;->putString(Ljava/lang/String;Ljava/lang/String;)Landroid/content/SharedPreferences$Editor;

    .line 270
    const-string p1, "res_sig"

    invoke-static {p3}, Lcom/calculator/app/ResLoader;->nullToEmpty(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p2

    invoke-interface {p0, p1, p2}, Landroid/content/SharedPreferences$Editor;->putString(Ljava/lang/String;Ljava/lang/String;)Landroid/content/SharedPreferences$Editor;

    .line 271
    invoke-interface {p0}, Landroid/content/SharedPreferences$Editor;->apply()V

    .line 272
    return-void
.end method

.method private static sha256Hex([B)Ljava/lang/String;
    .registers 7

    .line 477
    :try_start_0
    const-string v0, "SHA-256"

    invoke-static {v0}, Ljava/security/MessageDigest;->getInstance(Ljava/lang/String;)Ljava/security/MessageDigest;

    move-result-object v0

    invoke-virtual {v0, p0}, Ljava/security/MessageDigest;->digest([B)[B

    move-result-object p0

    .line 478
    const-string v0, "0123456789abcdef"

    invoke-virtual {v0}, Ljava/lang/String;->toCharArray()[C

    move-result-object v0

    .line 479
    array-length v1, p0

    mul-int/lit8 v1, v1, 0x2

    new-array v1, v1, [C

    .line 480
    const/4 v2, 0x0

    :goto_16
    array-length v3, p0

    if-ge v2, v3, :cond_30

    .line 481
    aget-byte v3, p0, v2

    and-int/lit16 v3, v3, 0xff

    .line 482
    mul-int/lit8 v4, v2, 0x2

    ushr-int/lit8 v5, v3, 0x4

    aget-char v5, v0, v5

    aput-char v5, v1, v4

    .line 483
    add-int/lit8 v4, v4, 0x1

    and-int/lit8 v3, v3, 0xf

    aget-char v3, v0, v3

    aput-char v3, v1, v4

    .line 480
    add-int/lit8 v2, v2, 0x1

    goto :goto_16

    .line 485
    :cond_30
    new-instance p0, Ljava/lang/String;

    invoke-direct {p0, v1}, Ljava/lang/String;-><init>([C)V
    :try_end_35
    .catchall {:try_start_0 .. :try_end_35} :catchall_36

    return-object p0

    .line 486
    :catchall_36
    move-exception p0

    .line 487
    const-string p0, ""

    return-object p0
.end method

.method private static toInt(Ljava/lang/String;)I
    .registers 1

    .line 580
    :try_start_0
    invoke-virtual {p0}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object p0

    invoke-static {p0}, Ljava/lang/Integer;->parseInt(Ljava/lang/String;)I

    move-result p0
    :try_end_8
    .catchall {:try_start_0 .. :try_end_8} :catchall_9

    return p0

    :catchall_9
    move-exception p0

    const/4 p0, 0x0

    return p0
.end method

.method private static unzip([BLjava/io/File;)Z
    .registers 11

    .line 493
    const/4 v0, 0x0

    :try_start_1
    new-instance v1, Ljava/util/zip/ZipInputStream;

    new-instance v2, Ljava/io/ByteArrayInputStream;

    invoke-direct {v2, p0}, Ljava/io/ByteArrayInputStream;-><init>([B)V

    invoke-direct {v1, v2}, Ljava/util/zip/ZipInputStream;-><init>(Ljava/io/InputStream;)V

    .line 495
    const/16 p0, 0x2000

    new-array p0, p0, [B

    .line 496
    const-wide/16 v2, 0x0

    .line 497
    :goto_11
    invoke-virtual {v1}, Ljava/util/zip/ZipInputStream;->getNextEntry()Ljava/util/zip/ZipEntry;

    move-result-object v4

    if-eqz v4, :cond_6c

    .line 498
    invoke-virtual {v4}, Ljava/util/zip/ZipEntry;->isDirectory()Z

    move-result v5

    if-eqz v5, :cond_1e

    goto :goto_11

    .line 499
    :cond_1e
    invoke-virtual {v4}, Ljava/util/zip/ZipEntry;->getName()Ljava/lang/String;

    move-result-object v4

    .line 500
    const-string v5, ".."

    invoke-virtual {v4, v5}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v5

    if-nez v5, :cond_68

    const-string v5, "/"

    invoke-virtual {v4, v5}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v5

    if-eqz v5, :cond_33

    goto :goto_68

    .line 501
    :cond_33
    new-instance v5, Ljava/io/File;

    invoke-direct {v5, p1, v4}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    .line 502
    invoke-virtual {v5}, Ljava/io/File;->getParentFile()Ljava/io/File;

    move-result-object v4

    .line 503
    if-eqz v4, :cond_41

    invoke-virtual {v4}, Ljava/io/File;->mkdirs()Z

    .line 504
    :cond_41
    new-instance v4, Ljava/io/FileOutputStream;

    invoke-direct {v4, v5}, Ljava/io/FileOutputStream;-><init>(Ljava/io/File;)V

    .line 506
    :goto_46
    invoke-virtual {v1, p0}, Ljava/util/zip/ZipInputStream;->read([B)I

    move-result v5

    const/4 v6, -0x1

    if-eq v5, v6, :cond_61

    .line 507
    int-to-long v6, v5

    add-long/2addr v2, v6

    .line 508
    const-wide/32 v6, 0x2000000

    cmp-long v8, v2, v6

    if-lez v8, :cond_5d

    invoke-virtual {v4}, Ljava/io/FileOutputStream;->close()V

    invoke-virtual {v1}, Ljava/util/zip/ZipInputStream;->close()V

    return v0

    .line 509
    :cond_5d
    invoke-virtual {v4, p0, v0, v5}, Ljava/io/FileOutputStream;->write([BII)V

    goto :goto_46

    .line 511
    :cond_61
    invoke-virtual {v4}, Ljava/io/FileOutputStream;->close()V

    .line 512
    invoke-virtual {v1}, Ljava/util/zip/ZipInputStream;->closeEntry()V

    .line 513
    goto :goto_11

    .line 500
    :cond_68
    :goto_68
    invoke-virtual {v1}, Ljava/util/zip/ZipInputStream;->close()V

    return v0

    .line 514
    :cond_6c
    invoke-virtual {v1}, Ljava/util/zip/ZipInputStream;->close()V
    :try_end_6f
    .catchall {:try_start_1 .. :try_end_6f} :catchall_71

    .line 515
    const/4 p0, 0x1

    return p0

    .line 516
    :catchall_71
    move-exception p0

    .line 517
    return v0
.end method

.method private static unzipOne([BLjava/lang/String;Ljava/io/File;J)Z
    .registers 11

    .line 524
    const/4 v0, 0x0

    :try_start_1
    new-instance v1, Ljava/util/zip/ZipInputStream;

    new-instance v2, Ljava/io/ByteArrayInputStream;

    invoke-direct {v2, p0}, Ljava/io/ByteArrayInputStream;-><init>([B)V

    invoke-direct {v1, v2}, Ljava/util/zip/ZipInputStream;-><init>(Ljava/io/InputStream;)V

    .line 526
    const/16 p0, 0x2000

    new-array p0, p0, [B

    .line 527
    nop

    .line 528
    nop

    .line 529
    :goto_11
    invoke-virtual {v1}, Ljava/util/zip/ZipInputStream;->getNextEntry()Ljava/util/zip/ZipEntry;

    move-result-object v2

    if-eqz v2, :cond_6e

    .line 530
    invoke-virtual {v2}, Ljava/util/zip/ZipEntry;->isDirectory()Z

    move-result v3

    if-eqz v3, :cond_1e

    goto :goto_11

    .line 531
    :cond_1e
    invoke-virtual {v2}, Ljava/util/zip/ZipEntry;->getName()Ljava/lang/String;

    move-result-object v2

    .line 532
    const-string v3, ".."

    invoke-virtual {v2, v3}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v3

    if-nez v3, :cond_6a

    const-string v3, "/"

    invoke-virtual {v2, v3}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v3

    if-eqz v3, :cond_33

    goto :goto_6a

    .line 533
    :cond_33
    invoke-virtual {p1, v2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v3

    if-nez v3, :cond_3d

    invoke-virtual {v1}, Ljava/util/zip/ZipInputStream;->closeEntry()V

    goto :goto_11

    .line 534
    :cond_3d
    new-instance p1, Ljava/io/FileOutputStream;

    new-instance v3, Ljava/io/File;

    invoke-direct {v3, p2, v2}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    invoke-direct {p1, v3}, Ljava/io/FileOutputStream;-><init>(Ljava/io/File;)V

    const-wide/16 v2, 0x0

    .line 536
    :goto_49
    invoke-virtual {v1, p0}, Ljava/util/zip/ZipInputStream;->read([B)I

    move-result p2

    const/4 v4, -0x1

    if-eq p2, v4, :cond_61

    .line 537
    int-to-long v4, p2

    add-long/2addr v2, v4

    .line 538
    cmp-long v4, v2, p3

    if-lez v4, :cond_5d

    invoke-virtual {p1}, Ljava/io/FileOutputStream;->close()V

    invoke-virtual {v1}, Ljava/util/zip/ZipInputStream;->close()V

    return v0

    .line 539
    :cond_5d
    invoke-virtual {p1, p0, v0, p2}, Ljava/io/FileOutputStream;->write([BII)V

    goto :goto_49

    .line 541
    :cond_61
    invoke-virtual {p1}, Ljava/io/FileOutputStream;->close()V

    .line 542
    invoke-virtual {v1}, Ljava/util/zip/ZipInputStream;->closeEntry()V

    .line 543
    nop

    .line 544
    const/4 p0, 0x1

    goto :goto_6f

    .line 532
    :cond_6a
    :goto_6a
    invoke-virtual {v1}, Ljava/util/zip/ZipInputStream;->close()V

    return v0

    .line 529
    :cond_6e
    const/4 p0, 0x0

    .line 546
    :goto_6f
    invoke-virtual {v1}, Ljava/util/zip/ZipInputStream;->close()V
    :try_end_72
    .catchall {:try_start_1 .. :try_end_72} :catchall_73

    .line 547
    return p0

    .line 548
    :catchall_73
    move-exception p0

    .line 549
    return v0
.end method

.method private static verifySig(Ljava/lang/String;Ljava/lang/String;)Z
    .registers 3

    .line 459
    sget-object v0, Ljava/nio/charset/StandardCharsets;->UTF_8:Ljava/nio/charset/Charset;

    invoke-virtual {p0, v0}, Ljava/lang/String;->getBytes(Ljava/nio/charset/Charset;)[B

    move-result-object p0

    invoke-static {p0, p1}, Lcom/calculator/app/ResLoader;->verifySig([BLjava/lang/String;)Z

    move-result p0

    return p0
.end method

.method private static verifySig([BLjava/lang/String;)Z
    .registers 6

    .line 464
    const/4 v0, 0x0

    :try_start_1
    const-string v1, "MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA084fJk0Xj7eT6yJeo/7qp8dJcGvNPiZsP7WDMW/J8aCUdRjGFQSKilfi/F2Rwc8ri8zYj9JxF+gDO0AJMhHqYtiPEsITfS8VYHJnqIL6hOT+40Iagj8WuYQ2RqqVNV6nyz/NmN20hGIhRlQGmzzkpM5GFLHusvz7Qh273+Tgtzd/iKXyWFc54xv5Hk+rLwrdbLUZpIz5V0i2SP9CE3Td6uxUya2QhgngiP1Yqx8+UYyuUBMajYWAvwpxxzolmxYIvkWh+UfztWb/+PvZmn9Hd/Zzb6D/w6FKr91gx26dCQSVOgL4VhxUHiohOMN1LFaLKiEif2xSYtHJkDXuHLofDQIDAQAB"

    invoke-static {v1, v0}, Landroid/util/Base64;->decode(Ljava/lang/String;I)[B

    move-result-object v1

    .line 465
    const-string v2, "RSA"

    invoke-static {v2}, Ljava/security/KeyFactory;->getInstance(Ljava/lang/String;)Ljava/security/KeyFactory;

    move-result-object v2

    new-instance v3, Ljava/security/spec/X509EncodedKeySpec;

    invoke-direct {v3, v1}, Ljava/security/spec/X509EncodedKeySpec;-><init>([B)V

    invoke-virtual {v2, v3}, Ljava/security/KeyFactory;->generatePublic(Ljava/security/spec/KeySpec;)Ljava/security/PublicKey;

    move-result-object v1

    .line 466
    const-string v2, "SHA256withRSA"

    invoke-static {v2}, Ljava/security/Signature;->getInstance(Ljava/lang/String;)Ljava/security/Signature;

    move-result-object v2

    .line 467
    invoke-virtual {v2, v1}, Ljava/security/Signature;->initVerify(Ljava/security/PublicKey;)V

    .line 468
    invoke-virtual {v2, p0}, Ljava/security/Signature;->update([B)V

    .line 469
    invoke-static {p1, v0}, Landroid/util/Base64;->decode(Ljava/lang/String;I)[B

    move-result-object p0

    invoke-virtual {v2, p0}, Ljava/security/Signature;->verify([B)Z

    move-result p0
    :try_end_2a
    .catchall {:try_start_1 .. :try_end_2a} :catchall_2b

    return p0

    .line 470
    :catchall_2b
    move-exception p0

    .line 471
    return v0
.end method
