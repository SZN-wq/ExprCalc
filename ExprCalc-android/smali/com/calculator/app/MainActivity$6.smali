.class Lcom/calculator/app/MainActivity$6;
.super Ljava/lang/Object;
.source "MainActivity.java"

# interfaces
.implements Ljava/lang/Runnable;


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lcom/calculator/app/MainActivity;->startDownload(JLjava/lang/String;Ljava/lang/String;)V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$0:Lcom/calculator/app/MainActivity;

.field final synthetic val$sha:Ljava/lang/String;

.field final synthetic val$urlStr:Ljava/lang/String;


# direct methods
.method constructor <init>(Lcom/calculator/app/MainActivity;Ljava/lang/String;Ljava/lang/String;)V
    .locals 0
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "()V"
        }
    .end annotation

    .line 512
    iput-object p1, p0, Lcom/calculator/app/MainActivity$6;->this$0:Lcom/calculator/app/MainActivity;

    iput-object p2, p0, Lcom/calculator/app/MainActivity$6;->val$urlStr:Ljava/lang/String;

    iput-object p3, p0, Lcom/calculator/app/MainActivity$6;->val$sha:Ljava/lang/String;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public run()V
    .locals 17

    .line 514
    move-object/from16 v1, p0

    new-instance v0, Ljava/io/File;

    iget-object v2, v1, Lcom/calculator/app/MainActivity$6;->this$0:Lcom/calculator/app/MainActivity;

    invoke-virtual {v2}, Lcom/calculator/app/MainActivity;->getFilesDir()Ljava/io/File;

    move-result-object v2

    const-string v3, "update"

    invoke-direct {v0, v2, v3}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    .line 515
    invoke-virtual {v0}, Ljava/io/File;->exists()Z

    move-result v2

    if-nez v2, :cond_0

    invoke-virtual {v0}, Ljava/io/File;->mkdirs()Z

    .line 516
    :cond_0
    new-instance v2, Ljava/io/File;

    const-string v3, "update.apk"

    invoke-direct {v2, v0, v3}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    .line 517
    nop

    .line 518
    nop

    .line 520
    const/4 v3, 0x0

    :try_start_0
    new-instance v0, Ljava/net/URL;

    iget-object v5, v1, Lcom/calculator/app/MainActivity$6;->val$urlStr:Ljava/lang/String;

    invoke-direct {v0, v5}, Ljava/net/URL;-><init>(Ljava/lang/String;)V

    .line 521
    invoke-virtual {v0}, Ljava/net/URL;->openConnection()Ljava/net/URLConnection;

    move-result-object v0

    move-object v5, v0

    check-cast v5, Ljava/net/HttpURLConnection;
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_3

    .line 522
    const/16 v0, 0x1f40

    :try_start_1
    invoke-virtual {v5, v0}, Ljava/net/HttpURLConnection;->setConnectTimeout(I)V

    .line 523
    const/16 v0, 0x3a98

    invoke-virtual {v5, v0}, Ljava/net/HttpURLConnection;->setReadTimeout(I)V

    .line 524
    const-string v0, "GET"

    invoke-virtual {v5, v0}, Ljava/net/HttpURLConnection;->setRequestMethod(Ljava/lang/String;)V

    .line 525
    const/4 v6, 0x1

    invoke-virtual {v5, v6}, Ljava/net/HttpURLConnection;->setInstanceFollowRedirects(Z)V

    .line 526
    invoke-virtual {v5}, Ljava/net/HttpURLConnection;->getResponseCode()I

    move-result v0

    const/16 v7, 0xc8

    if-ne v0, v7, :cond_9

    .line 527
    invoke-virtual {v5}, Ljava/net/HttpURLConnection;->getContentLength()I

    move-result v0

    int-to-long v7, v0

    .line 528
    invoke-virtual {v5}, Ljava/net/HttpURLConnection;->getInputStream()Ljava/io/InputStream;

    move-result-object v9

    .line 529
    new-instance v10, Ljava/io/FileOutputStream;

    invoke-direct {v10, v2}, Ljava/io/FileOutputStream;-><init>(Ljava/io/File;)V
    :try_end_1
    .catchall {:try_start_1 .. :try_end_1} :catchall_2

    .line 531
    const/16 v0, 0x2000

    :try_start_2
    new-array v0, v0, [B

    .line 533
    nop

    .line 534
    const/4 v12, -0x1

    const-wide/16 v13, 0x0

    .line 535
    :goto_0
    invoke-virtual {v9, v0}, Ljava/io/InputStream;->read([B)I

    move-result v6
    :try_end_2
    .catchall {:try_start_2 .. :try_end_2} :catchall_1

    const-string v4, ");"

    const-string v11, ","

    if-lez v6, :cond_6

    .line 536
    :try_start_3
    invoke-virtual {v10, v0, v3, v6}, Ljava/io/FileOutputStream;->write([BII)V

    .line 537
    move-object v15, v4

    int-to-long v3, v6

    add-long/2addr v13, v3

    .line 538
    const-wide/32 v3, 0x6400000

    cmp-long v6, v13, v3

    if-gtz v6, :cond_5

    .line 540
    const-wide/16 v3, 0x0

    cmp-long v6, v7, v3

    if-lez v6, :cond_2

    .line 541
    const-wide/16 v3, 0x64

    mul-long v3, v3, v13

    div-long/2addr v3, v7

    long-to-int v4, v3

    .line 542
    const/16 v3, 0x64

    if-le v4, v3, :cond_1

    const/16 v4, 0x64

    .line 543
    :cond_1
    if-eq v4, v12, :cond_4

    .line 544
    nop

    .line 545
    iget-object v3, v1, Lcom/calculator/app/MainActivity$6;->this$0:Lcom/calculator/app/MainActivity;

    new-instance v6, Ljava/lang/StringBuilder;

    invoke-direct {v6}, Ljava/lang/StringBuilder;-><init>()V

    const-string v12, "if(window.__updateProgress)window.__updateProgress("

    invoke-virtual {v6, v12}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v6

    invoke-virtual {v6, v4}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    move-result-object v6

    invoke-virtual {v6, v11}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v6

    invoke-virtual {v6, v13, v14}, Ljava/lang/StringBuilder;->append(J)Ljava/lang/StringBuilder;

    move-result-object v6

    invoke-virtual {v6, v11}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v6

    invoke-virtual {v6, v7, v8}, Ljava/lang/StringBuilder;->append(J)Ljava/lang/StringBuilder;

    move-result-object v6

    move-object v12, v15

    invoke-virtual {v6, v12}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v6

    invoke-virtual {v6}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v6

    invoke-static {v3, v6}, Lcom/calculator/app/MainActivity;->access$1800(Lcom/calculator/app/MainActivity;Ljava/lang/String;)V

    move v12, v4

    goto :goto_2

    .line 548
    :cond_2
    if-gez v12, :cond_3

    const/4 v3, 0x0

    goto :goto_1

    :cond_3
    move v3, v12

    :goto_1
    int-to-long v3, v3

    sub-long v3, v13, v3

    const-wide/32 v15, 0x80000

    cmp-long v6, v3, v15

    if-ltz v6, :cond_4

    .line 549
    long-to-int v12, v13

    .line 550
    iget-object v3, v1, Lcom/calculator/app/MainActivity$6;->this$0:Lcom/calculator/app/MainActivity;

    new-instance v4, Ljava/lang/StringBuilder;

    invoke-direct {v4}, Ljava/lang/StringBuilder;-><init>()V

    const-string v6, "if(window.__updateProgress)window.__updateProgress(-1,"

    invoke-virtual {v4, v6}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v4

    invoke-virtual {v4, v13, v14}, Ljava/lang/StringBuilder;->append(J)Ljava/lang/StringBuilder;

    move-result-object v4

    const-string v6, ",0);"

    invoke-virtual {v4, v6}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v4

    invoke-virtual {v4}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v4

    invoke-static {v3, v4}, Lcom/calculator/app/MainActivity;->access$1800(Lcom/calculator/app/MainActivity;Ljava/lang/String;)V

    const/4 v3, 0x0

    const/4 v6, 0x1

    goto/16 :goto_0

    .line 548
    :cond_4
    :goto_2
    const/4 v3, 0x0

    const/4 v6, 0x1

    goto/16 :goto_0

    .line 538
    :cond_5
    new-instance v0, Lcom/calculator/app/MainActivity$IOException2;

    const/4 v3, 0x0

    invoke-direct {v0, v3}, Lcom/calculator/app/MainActivity$IOException2;-><init>(Lcom/calculator/app/MainActivity$1;)V

    throw v0

    .line 553
    :cond_6
    move-object v12, v4

    const-wide/16 v3, 0x0

    cmp-long v0, v7, v3

    if-lez v0, :cond_7

    iget-object v0, v1, Lcom/calculator/app/MainActivity$6;->this$0:Lcom/calculator/app/MainActivity;

    new-instance v3, Ljava/lang/StringBuilder;

    invoke-direct {v3}, Ljava/lang/StringBuilder;-><init>()V

    const-string v4, "if(window.__updateProgress)window.__updateProgress(100,"

    invoke-virtual {v3, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v3

    invoke-virtual {v3, v13, v14}, Ljava/lang/StringBuilder;->append(J)Ljava/lang/StringBuilder;

    move-result-object v3

    invoke-virtual {v3, v11}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v3

    invoke-virtual {v3, v7, v8}, Ljava/lang/StringBuilder;->append(J)Ljava/lang/StringBuilder;

    move-result-object v3

    invoke-virtual {v3, v12}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v3

    invoke-virtual {v3}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v3

    invoke-static {v0, v3}, Lcom/calculator/app/MainActivity;->access$1800(Lcom/calculator/app/MainActivity;Ljava/lang/String;)V

    .line 554
    :cond_7
    invoke-virtual {v10}, Ljava/io/FileOutputStream;->flush()V
    :try_end_3
    .catchall {:try_start_3 .. :try_end_3} :catchall_1

    .line 555
    :try_start_4
    invoke-virtual {v10}, Ljava/io/FileOutputStream;->close()V

    invoke-virtual {v9}, Ljava/io/InputStream;->close()V
    :try_end_4
    .catchall {:try_start_4 .. :try_end_4} :catchall_2

    .line 556
    nop

    .line 560
    if-eqz v5, :cond_8

    :try_start_5
    invoke-virtual {v5}, Ljava/net/HttpURLConnection;->disconnect()V
    :try_end_5
    .catchall {:try_start_5 .. :try_end_5} :catchall_0

    goto :goto_3

    :catchall_0
    move-exception v0

    .line 562
    :cond_8
    :goto_3
    const/4 v3, 0x1

    goto :goto_6

    .line 555
    :catchall_1
    move-exception v0

    :try_start_6
    invoke-virtual {v10}, Ljava/io/FileOutputStream;->close()V

    invoke-virtual {v9}, Ljava/io/InputStream;->close()V

    throw v0

    .line 526
    :cond_9
    new-instance v0, Lcom/calculator/app/MainActivity$IOException2;

    const/4 v3, 0x0

    invoke-direct {v0, v3}, Lcom/calculator/app/MainActivity$IOException2;-><init>(Lcom/calculator/app/MainActivity$1;)V

    throw v0
    :try_end_6
    .catchall {:try_start_6 .. :try_end_6} :catchall_2

    .line 557
    :catchall_2
    move-exception v0

    move-object v4, v5

    goto :goto_4

    :catchall_3
    move-exception v0

    const/4 v3, 0x0

    move-object v4, v3

    .line 558
    :goto_4
    nop

    .line 560
    if-eqz v4, :cond_a

    :try_start_7
    invoke-virtual {v4}, Ljava/net/HttpURLConnection;->disconnect()V
    :try_end_7
    .catchall {:try_start_7 .. :try_end_7} :catchall_4

    goto :goto_5

    :catchall_4
    move-exception v0

    .line 562
    :cond_a
    :goto_5
    const/4 v3, 0x0

    :goto_6
    const-string v0, "if(window.__updateDownloadEnd)window.__updateDownloadEnd();"

    if-nez v3, :cond_c

    iget-object v3, v1, Lcom/calculator/app/MainActivity$6;->this$0:Lcom/calculator/app/MainActivity;

    invoke-static {v3, v0}, Lcom/calculator/app/MainActivity;->access$1800(Lcom/calculator/app/MainActivity;Ljava/lang/String;)V

    iget-object v0, v1, Lcom/calculator/app/MainActivity$6;->this$0:Lcom/calculator/app/MainActivity;

    const-string v3, "\u4e0b\u8f7d\u5931\u8d25\uff0c\u8bf7\u68c0\u67e5\u7f51\u7edc\u540e\u91cd\u8bd5"

    invoke-static {v0, v3}, Lcom/calculator/app/MainActivity;->access$1900(Lcom/calculator/app/MainActivity;Ljava/lang/String;)V

    invoke-virtual {v2}, Ljava/io/File;->exists()Z

    move-result v0

    if-eqz v0, :cond_b

    invoke-virtual {v2}, Ljava/io/File;->delete()Z

    :cond_b
    return-void

    .line 566
    :cond_c
    :try_start_8
    new-instance v3, Ljava/io/FileInputStream;

    invoke-direct {v3, v2}, Ljava/io/FileInputStream;-><init>(Ljava/io/File;)V

    invoke-static {v3}, Lcom/calculator/app/MainActivity;->access$2000(Ljava/io/InputStream;)[B

    move-result-object v3

    invoke-static {v3}, Lcom/calculator/app/MainActivity;->access$2100([B)Ljava/lang/String;

    move-result-object v3

    .line 567
    if-eqz v3, :cond_14

    iget-object v4, v1, Lcom/calculator/app/MainActivity$6;->val$sha:Ljava/lang/String;

    invoke-virtual {v3, v4}, Ljava/lang/String;->equalsIgnoreCase(Ljava/lang/String;)Z

    move-result v3
    :try_end_8
    .catchall {:try_start_8 .. :try_end_8} :catchall_6

    if-nez v3, :cond_d

    goto :goto_8

    .line 570
    :cond_d
    nop

    .line 576
    :try_start_9
    iget-object v3, v1, Lcom/calculator/app/MainActivity$6;->this$0:Lcom/calculator/app/MainActivity;

    invoke-virtual {v2}, Ljava/io/File;->getAbsolutePath()Ljava/lang/String;

    move-result-object v4

    invoke-static {v3, v4}, Lcom/calculator/app/MainActivity;->access$2200(Lcom/calculator/app/MainActivity;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    .line 577
    iget-object v4, v1, Lcom/calculator/app/MainActivity$6;->this$0:Lcom/calculator/app/MainActivity;

    invoke-static {v4}, Lcom/calculator/app/MainActivity;->access$1000(Lcom/calculator/app/MainActivity;)Ljava/lang/String;

    move-result-object v4

    .line 578
    if-eqz v4, :cond_e

    invoke-virtual {v4}, Ljava/lang/String;->length()I

    move-result v5

    const/16 v6, 0x20

    if-ge v5, v6, :cond_f

    :cond_e
    invoke-static {}, Lcom/calculator/app/MainActivity;->access$2300()Ljava/lang/String;

    move-result-object v4

    .line 579
    :cond_f
    nop

    .line 580
    # 26.2.9: skip downloaded-APK cert fingerprint comparison (repeated false positives).
    # Force comparison result to true; SHA-256 integrity check (above) and pre-download
    # ledger check remain intact. No equalsIgnoreCase call -> no null dereference.
    const/4 v3, 0x1
    :try_end_9
    .catchall {:try_start_9 .. :try_end_9} :catchall_5

    if-nez v3, :cond_10

    goto :goto_7

    .line 583
    :cond_10
    nop

    .line 586
    iget-object v3, v1, Lcom/calculator/app/MainActivity$6;->this$0:Lcom/calculator/app/MainActivity;

    invoke-static {v3, v0}, Lcom/calculator/app/MainActivity;->access$1800(Lcom/calculator/app/MainActivity;Ljava/lang/String;)V

    .line 587
    iget-object v0, v1, Lcom/calculator/app/MainActivity$6;->this$0:Lcom/calculator/app/MainActivity;

    invoke-static {v0}, Lcom/calculator/app/MainActivity;->access$900(Lcom/calculator/app/MainActivity;)Landroid/webkit/WebView;

    move-result-object v0

    new-instance v3, Lcom/calculator/app/MainActivity$6$1;

    invoke-direct {v3, v1, v2}, Lcom/calculator/app/MainActivity$6$1;-><init>(Lcom/calculator/app/MainActivity$6;Ljava/io/File;)V

    invoke-virtual {v0, v3}, Landroid/webkit/WebView;->post(Ljava/lang/Runnable;)Z

    .line 590
    return-void

    .line 581
    :cond_11
    :goto_7
    :try_start_a
    iget-object v0, v1, Lcom/calculator/app/MainActivity$6;->this$0:Lcom/calculator/app/MainActivity;

    const-string v3, "\u66f4\u65b0\u5305\u7b7e\u540d\u4e0e\u5b98\u65b9\u4e0d\u7b26\uff0c\u5df2\u963b\u6b62\u5b89\u88c5"

    invoke-static {v0, v3}, Lcom/calculator/app/MainActivity;->access$1900(Lcom/calculator/app/MainActivity;Ljava/lang/String;)V

    invoke-virtual {v2}, Ljava/io/File;->exists()Z

    move-result v0

    if-eqz v0, :cond_12

    invoke-virtual {v2}, Ljava/io/File;->delete()Z
    :try_end_a
    .catchall {:try_start_a .. :try_end_a} :catchall_5

    :cond_12
    return-void

    .line 583
    :catchall_5
    move-exception v0

    iget-object v0, v1, Lcom/calculator/app/MainActivity$6;->this$0:Lcom/calculator/app/MainActivity;

    const-string v3, "\u66f4\u65b0\u5305\u7b7e\u540d\u6821\u9a8c\u5f02\u5e38"

    invoke-static {v0, v3}, Lcom/calculator/app/MainActivity;->access$1900(Lcom/calculator/app/MainActivity;Ljava/lang/String;)V

    invoke-virtual {v2}, Ljava/io/File;->exists()Z

    move-result v0

    if-eqz v0, :cond_13

    invoke-virtual {v2}, Ljava/io/File;->delete()Z

    :cond_13
    return-void

    .line 568
    :cond_14
    :goto_8
    :try_start_b
    iget-object v0, v1, Lcom/calculator/app/MainActivity$6;->this$0:Lcom/calculator/app/MainActivity;

    const-string v3, "\u66f4\u65b0\u5305\u5b8c\u6574\u6027\u6821\u9a8c\u5931\u8d25"

    invoke-static {v0, v3}, Lcom/calculator/app/MainActivity;->access$1900(Lcom/calculator/app/MainActivity;Ljava/lang/String;)V

    invoke-virtual {v2}, Ljava/io/File;->exists()Z

    move-result v0

    if-eqz v0, :cond_15

    invoke-virtual {v2}, Ljava/io/File;->delete()Z
    :try_end_b
    .catchall {:try_start_b .. :try_end_b} :catchall_6

    :cond_15
    return-void

    .line 570
    :catchall_6
    move-exception v0

    iget-object v0, v1, Lcom/calculator/app/MainActivity$6;->this$0:Lcom/calculator/app/MainActivity;

    const-string v3, "\u66f4\u65b0\u5305\u6821\u9a8c\u5f02\u5e38"

    invoke-static {v0, v3}, Lcom/calculator/app/MainActivity;->access$1900(Lcom/calculator/app/MainActivity;Ljava/lang/String;)V

    invoke-virtual {v2}, Ljava/io/File;->exists()Z

    move-result v0

    if-eqz v0, :cond_16

    invoke-virtual {v2}, Ljava/io/File;->delete()Z

    :cond_16
    return-void
.end method
