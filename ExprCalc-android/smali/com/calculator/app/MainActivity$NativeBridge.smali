.class public Lcom/calculator/app/MainActivity$NativeBridge;
.super Ljava/lang/Object;
.source "MainActivity.java"


# annotations
.annotation system Ldalvik/annotation/EnclosingClass;
    value = Lcom/calculator/app/MainActivity;
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x1
    name = "NativeBridge"
.end annotation


# instance fields
.field final synthetic this$0:Lcom/calculator/app/MainActivity;


# direct methods
.method public constructor <init>(Lcom/calculator/app/MainActivity;)V
    .locals 0

    .line 902
    iput-object p1, p0, Lcom/calculator/app/MainActivity$NativeBridge;->this$0:Lcom/calculator/app/MainActivity;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public checkResUpdate()Ljava/lang/String;
    .locals 1
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    :try_start_0
    iget-object v0, p0, Lcom/calculator/app/MainActivity$NativeBridge;->this$0:Lcom/calculator/app/MainActivity;

    invoke-static {v0}, Lcom/calculator/app/ResLoader;->checkResUpdate(Landroid/content/Context;)Ljava/lang/String;

    move-result-object v0
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    return-object v0

    :catchall_0
    move-exception v0

    const-string v0, "\u8d44\u6e90\u66f4\u65b0\u6865\u5f02\u5e38"

    return-object v0
.end method

# 26.2.3: 用户点击"软件本体检查更新"时调用，触发应用内自动检查+下载安装。
.method public checkAppUpdate(Z)V
    .locals 4
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    :try_start_0
    iget-object v0, p0, Lcom/calculator/app/MainActivity$NativeBridge;->this$0:Lcom/calculator/app/MainActivity;

    # p1 = showLatestDialog：仅用户手动点击(true)时置位，启动自动检查(false)保持静默
    # 供 checkUpdateFromJson 判断"已是最新版本"是否弹窗；不置位则不弹。
    move v1, p1
    iput-boolean v1, v0, Lcom/calculator/app/MainActivity;->autoInstallTriggered:Z

    # actual = 本机证书
    invoke-static {v0}, Lcom/calculator/app/MainActivity;->access$3100(Lcom/calculator/app/MainActivity;)Ljava/lang/String;
    move-result-object v1

    # fp = 内置期望证书
    invoke-static {}, Lcom/calculator/app/MainActivity;->access$2300()Ljava/lang/String;
    move-result-object v2

    # offlineOk = 1：确保 checkUpdateFromJson 真正执行
    const/4 v3, 0x1
    invoke-static {v0, v1, v2, v3}, Lcom/calculator/app/MainActivity;->access$400(Lcom/calculator/app/MainActivity;Ljava/lang/String;Ljava/lang/String;Z)V
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    :goto_0
    return-void

    :catchall_0
    move-exception v0
    goto :goto_0
.end method

.method public exportLog(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;
    .locals 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .line 1003
    const-string v0, ""

    if-eqz p1, :cond_0

    :try_start_0
    invoke-virtual {p1}, Ljava/lang/String;->length()I

    move-result v1

    if-nez v1, :cond_1

    :cond_0
    const-string p1, "calculator-log.log"

    .line 1005
    :cond_1
    new-instance v1, Ljava/io/File;

    invoke-direct {v1, p1}, Ljava/io/File;-><init>(Ljava/lang/String;)V

    invoke-virtual {v1}, Ljava/io/File;->getName()Ljava/lang/String;

    move-result-object p1

    .line 1007
    iget-object v1, p0, Lcom/calculator/app/MainActivity$NativeBridge;->this$0:Lcom/calculator/app/MainActivity;

    if-nez p2, :cond_2

    move-object p2, v0

    :cond_2
    invoke-static {v1, p2}, Lcom/calculator/app/MainActivity;->access$3202(Lcom/calculator/app/MainActivity;Ljava/lang/String;)Ljava/lang/String;

    .line 1008
    iget-object p2, p0, Lcom/calculator/app/MainActivity$NativeBridge;->this$0:Lcom/calculator/app/MainActivity;

    invoke-static {p2, p1}, Lcom/calculator/app/MainActivity;->access$3302(Lcom/calculator/app/MainActivity;Ljava/lang/String;)Ljava/lang/String;

    .line 1010
    new-instance p2, Landroid/content/Intent;

    const-string v1, "android.intent.action.CREATE_DOCUMENT"

    invoke-direct {p2, v1}, Landroid/content/Intent;-><init>(Ljava/lang/String;)V

    .line 1011
    const-string v1, "android.intent.category.OPENABLE"

    invoke-virtual {p2, v1}, Landroid/content/Intent;->addCategory(Ljava/lang/String;)Landroid/content/Intent;

    .line 1012
    const-string v1, "text/plain"

    invoke-virtual {p2, v1}, Landroid/content/Intent;->setType(Ljava/lang/String;)Landroid/content/Intent;

    .line 1013
    const-string v1, "android.intent.extra.TITLE"

    invoke-virtual {p2, v1, p1}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_1

    .line 1016
    :try_start_1
    const-string p1, "com.android.externalstorage.documents"

    const-string v1, "primary:Download"

    invoke-static {p1, v1}, Landroid/provider/DocumentsContract;->buildDocumentUri(Ljava/lang/String;Ljava/lang/String;)Landroid/net/Uri;

    move-result-object p1

    .line 1018
    const-string v1, "android.provider.extra.INITIAL_URI"

    invoke-virtual {p2, v1, p1}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Landroid/os/Parcelable;)Landroid/content/Intent;
    :try_end_1
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    goto :goto_0

    .line 1019
    :catchall_0
    move-exception p1

    :goto_0
    nop

    .line 1020
    const/16 p1, 0x42

    :try_start_2
    invoke-virtual {p2, p1}, Landroid/content/Intent;->addFlags(I)Landroid/content/Intent;

    .line 1023
    iget-object p1, p0, Lcom/calculator/app/MainActivity$NativeBridge;->this$0:Lcom/calculator/app/MainActivity;

    const/16 v1, 0xbb9

    invoke-virtual {p1, p2, v1}, Lcom/calculator/app/MainActivity;->startActivityForResult(Landroid/content/Intent;I)V

    .line 1024
    const-string p1, "PICKER"
    :try_end_2
    .catchall {:try_start_2 .. :try_end_2} :catchall_1

    return-object p1

    .line 1025
    :catchall_1
    move-exception p1

    .line 1026
    iget-object p1, p0, Lcom/calculator/app/MainActivity$NativeBridge;->this$0:Lcom/calculator/app/MainActivity;

    const/4 p2, 0x0

    invoke-static {p1, p2}, Lcom/calculator/app/MainActivity;->access$3202(Lcom/calculator/app/MainActivity;Ljava/lang/String;)Ljava/lang/String;

    .line 1027
    iget-object p1, p0, Lcom/calculator/app/MainActivity$NativeBridge;->this$0:Lcom/calculator/app/MainActivity;

    invoke-static {p1, p2}, Lcom/calculator/app/MainActivity;->access$3302(Lcom/calculator/app/MainActivity;Ljava/lang/String;)Ljava/lang/String;

    .line 1028
    return-object v0
.end method

.method public getCertSha256()Ljava/lang/String;
    .locals 1
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .line 906
    iget-object v0, p0, Lcom/calculator/app/MainActivity$NativeBridge;->this$0:Lcom/calculator/app/MainActivity;

    invoke-static {v0}, Lcom/calculator/app/MainActivity;->access$3100(Lcom/calculator/app/MainActivity;)Ljava/lang/String;

    move-result-object v0

    return-object v0
.end method

.method public getResVersion()Ljava/lang/String;
    .locals 1
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    :try_start_0
    iget-object v0, p0, Lcom/calculator/app/MainActivity$NativeBridge;->this$0:Lcom/calculator/app/MainActivity;

    invoke-static {v0}, Lcom/calculator/app/ResLoader;->getResVersion(Landroid/content/Context;)Ljava/lang/String;

    move-result-object v0
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    return-object v0

    :catchall_0
    move-exception v0

    const-string v0, "26.1.14.0"

    return-object v0
.end method

.method public historyLoad()Ljava/lang/String;
    .locals 7
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .line 924
    const-string v0, ""

    :try_start_0
    new-instance v1, Ljava/io/File;

    iget-object v2, p0, Lcom/calculator/app/MainActivity$NativeBridge;->this$0:Lcom/calculator/app/MainActivity;

    invoke-virtual {v2}, Lcom/calculator/app/MainActivity;->getFilesDir()Ljava/io/File;

    move-result-object v2

    const-string v3, "calculator_history.json"

    invoke-direct {v1, v2, v3}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    .line 925
    invoke-virtual {v1}, Ljava/io/File;->exists()Z

    move-result v2

    if-nez v2, :cond_0

    return-object v0

    .line 926
    :cond_0
    new-instance v2, Ljava/io/FileInputStream;

    invoke-direct {v2, v1}, Ljava/io/FileInputStream;-><init>(Ljava/io/File;)V
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_1

    .line 928
    :try_start_1
    invoke-virtual {v1}, Ljava/io/File;->length()J

    move-result-wide v3

    long-to-int v1, v3

    new-array v1, v1, [B

    .line 929
    invoke-virtual {v2, v1}, Ljava/io/FileInputStream;->read([B)I

    move-result v3

    .line 930
    new-instance v4, Ljava/lang/String;

    const/4 v5, 0x0

    invoke-static {v3, v5}, Ljava/lang/Math;->max(II)I

    move-result v3

    sget-object v6, Ljava/nio/charset/StandardCharsets;->UTF_8:Ljava/nio/charset/Charset;

    invoke-direct {v4, v1, v5, v3, v6}, Ljava/lang/String;-><init>([BIILjava/nio/charset/Charset;)V
    :try_end_1
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    .line 932
    :try_start_2
    invoke-virtual {v2}, Ljava/io/FileInputStream;->close()V

    .line 930
    return-object v4

    .line 932
    :catchall_0
    move-exception v1

    invoke-virtual {v2}, Ljava/io/FileInputStream;->close()V

    .line 933
    throw v1
    :try_end_2
    .catchall {:try_start_2 .. :try_end_2} :catchall_1

    .line 934
    :catchall_1
    move-exception v1

    .line 935
    return-object v0
.end method

.method public historySave(Ljava/lang/String;)V
    .locals 4
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .line 943
    if-nez p1, :cond_0

    :try_start_0
    const-string p1, "[]"

    .line 944
    :cond_0
    iget-object v0, p0, Lcom/calculator/app/MainActivity$NativeBridge;->this$0:Lcom/calculator/app/MainActivity;

    invoke-virtual {v0}, Lcom/calculator/app/MainActivity;->getFilesDir()Ljava/io/File;

    move-result-object v0

    .line 945
    new-instance v1, Ljava/io/File;

    const-string v2, "calculator_history.json"

    invoke-direct {v1, v0, v2}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    .line 946
    new-instance v2, Ljava/io/File;

    const-string v3, "calculator_history.json.tmp"

    invoke-direct {v2, v0, v3}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    .line 947
    new-instance v0, Ljava/io/FileOutputStream;

    invoke-direct {v0, v2}, Ljava/io/FileOutputStream;-><init>(Ljava/io/File;)V
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_1

    .line 949
    :try_start_1
    sget-object v3, Ljava/nio/charset/StandardCharsets;->UTF_8:Ljava/nio/charset/Charset;

    invoke-virtual {p1, v3}, Ljava/lang/String;->getBytes(Ljava/nio/charset/Charset;)[B

    move-result-object p1

    invoke-virtual {v0, p1}, Ljava/io/FileOutputStream;->write([B)V

    .line 950
    invoke-virtual {v0}, Ljava/io/FileOutputStream;->flush()V
    :try_end_1
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    .line 952
    :try_start_2
    invoke-virtual {v0}, Ljava/io/FileOutputStream;->close()V

    .line 953
    nop

    .line 955
    invoke-virtual {v1}, Ljava/io/File;->exists()Z

    move-result p1

    if-eqz p1, :cond_1

    invoke-virtual {v1}, Ljava/io/File;->delete()Z

    move-result p1

    if-nez p1, :cond_1

    invoke-virtual {v1}, Ljava/io/File;->delete()Z

    .line 956
    :cond_1
    invoke-virtual {v2, v1}, Ljava/io/File;->renameTo(Ljava/io/File;)Z

    goto :goto_0

    .line 952
    :catchall_0
    move-exception p1

    invoke-virtual {v0}, Ljava/io/FileOutputStream;->close()V

    .line 953
    throw p1
    :try_end_2
    .catchall {:try_start_2 .. :try_end_2} :catchall_1

    .line 957
    :catchall_1
    move-exception p1

    :goto_0
    nop

    .line 958
    return-void
.end method

.method public logLoad()Ljava/lang/String;
    .locals 7
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .line 964
    const-string v0, ""

    :try_start_0
    new-instance v1, Ljava/io/File;

    iget-object v2, p0, Lcom/calculator/app/MainActivity$NativeBridge;->this$0:Lcom/calculator/app/MainActivity;

    invoke-virtual {v2}, Lcom/calculator/app/MainActivity;->getFilesDir()Ljava/io/File;

    move-result-object v2

    const-string v3, "calculator_log.json"

    invoke-direct {v1, v2, v3}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    .line 965
    invoke-virtual {v1}, Ljava/io/File;->exists()Z

    move-result v2

    if-nez v2, :cond_0

    return-object v0

    .line 966
    :cond_0
    new-instance v2, Ljava/io/FileInputStream;

    invoke-direct {v2, v1}, Ljava/io/FileInputStream;-><init>(Ljava/io/File;)V
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_1

    .line 968
    :try_start_1
    invoke-virtual {v1}, Ljava/io/File;->length()J

    move-result-wide v3

    long-to-int v1, v3

    new-array v1, v1, [B

    .line 969
    invoke-virtual {v2, v1}, Ljava/io/FileInputStream;->read([B)I

    move-result v3

    .line 970
    new-instance v4, Ljava/lang/String;

    const/4 v5, 0x0

    invoke-static {v3, v5}, Ljava/lang/Math;->max(II)I

    move-result v3

    sget-object v6, Ljava/nio/charset/StandardCharsets;->UTF_8:Ljava/nio/charset/Charset;

    invoke-direct {v4, v1, v5, v3, v6}, Ljava/lang/String;-><init>([BIILjava/nio/charset/Charset;)V
    :try_end_1
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    .line 972
    :try_start_2
    invoke-virtual {v2}, Ljava/io/FileInputStream;->close()V

    .line 970
    return-object v4

    .line 972
    :catchall_0
    move-exception v1

    invoke-virtual {v2}, Ljava/io/FileInputStream;->close()V

    .line 973
    throw v1
    :try_end_2
    .catchall {:try_start_2 .. :try_end_2} :catchall_1

    .line 974
    :catchall_1
    move-exception v1

    .line 975
    return-object v0
.end method

.method public logSave(Ljava/lang/String;)V
    .locals 4
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .line 983
    if-nez p1, :cond_0

    :try_start_0
    const-string p1, "[]"

    .line 984
    :cond_0
    iget-object v0, p0, Lcom/calculator/app/MainActivity$NativeBridge;->this$0:Lcom/calculator/app/MainActivity;

    invoke-virtual {v0}, Lcom/calculator/app/MainActivity;->getFilesDir()Ljava/io/File;

    move-result-object v0

    .line 985
    new-instance v1, Ljava/io/File;

    const-string v2, "calculator_log.json"

    invoke-direct {v1, v0, v2}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    .line 986
    new-instance v2, Ljava/io/File;

    const-string v3, "calculator_log.json.tmp"

    invoke-direct {v2, v0, v3}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    .line 987
    new-instance v0, Ljava/io/FileOutputStream;

    invoke-direct {v0, v2}, Ljava/io/FileOutputStream;-><init>(Ljava/io/File;)V
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_1

    .line 989
    :try_start_1
    sget-object v3, Ljava/nio/charset/StandardCharsets;->UTF_8:Ljava/nio/charset/Charset;

    invoke-virtual {p1, v3}, Ljava/lang/String;->getBytes(Ljava/nio/charset/Charset;)[B

    move-result-object p1

    invoke-virtual {v0, p1}, Ljava/io/FileOutputStream;->write([B)V

    .line 990
    invoke-virtual {v0}, Ljava/io/FileOutputStream;->flush()V
    :try_end_1
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    .line 992
    :try_start_2
    invoke-virtual {v0}, Ljava/io/FileOutputStream;->close()V

    .line 993
    nop

    .line 994
    invoke-virtual {v1}, Ljava/io/File;->exists()Z

    move-result p1

    if-eqz p1, :cond_1

    invoke-virtual {v1}, Ljava/io/File;->delete()Z

    move-result p1

    if-nez p1, :cond_1

    invoke-virtual {v1}, Ljava/io/File;->delete()Z

    .line 995
    :cond_1
    invoke-virtual {v2, v1}, Ljava/io/File;->renameTo(Ljava/io/File;)Z

    goto :goto_0

    .line 992
    :catchall_0
    move-exception p1

    invoke-virtual {v0}, Ljava/io/FileOutputStream;->close()V

    .line 993
    throw p1
    :try_end_2
    .catchall {:try_start_2 .. :try_end_2} :catchall_1

    .line 996
    :catchall_1
    move-exception p1

    :goto_0
    nop

    .line 997
    return-void
.end method

.method public openVerifySite(Ljava/lang/String;)V
    .locals 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .line 913
    if-nez p1, :cond_0

    return-void

    .line 914
    :cond_0
    :try_start_0
    new-instance v0, Landroid/content/Intent;

    const-string v1, "android.intent.action.VIEW"

    invoke-static {p1}, Landroid/net/Uri;->parse(Ljava/lang/String;)Landroid/net/Uri;

    move-result-object p1

    invoke-direct {v0, v1, p1}, Landroid/content/Intent;-><init>(Ljava/lang/String;Landroid/net/Uri;)V

    .line 915
    const/high16 p1, 0x10000000

    invoke-virtual {v0, p1}, Landroid/content/Intent;->addFlags(I)Landroid/content/Intent;

    .line 916
    iget-object p1, p0, Lcom/calculator/app/MainActivity$NativeBridge;->this$0:Lcom/calculator/app/MainActivity;

    invoke-virtual {p1, v0}, Lcom/calculator/app/MainActivity;->startActivity(Landroid/content/Intent;)V
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    goto :goto_0

    .line 917
    :catchall_0
    move-exception p1

    :goto_0
    nop

    .line 918
    return-void
.end method
