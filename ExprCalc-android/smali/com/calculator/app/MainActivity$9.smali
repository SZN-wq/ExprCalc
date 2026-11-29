.class Lcom/calculator/app/MainActivity$9;
.super Ljava/lang/Object;
.source "MainActivity.java"

# interfaces
.implements Ljava/lang/Runnable;


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lcom/calculator/app/MainActivity;->checkJsUpdate(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$0:Lcom/calculator/app/MainActivity;

.field final synthetic val$fMax:J

.field final synthetic val$fSha:Ljava/lang/String;

.field final synthetic val$fSig:Ljava/lang/String;

.field final synthetic val$jsUrl:Ljava/lang/String;

.field final synthetic val$remoteVer:J


# direct methods
.method constructor <init>(Lcom/calculator/app/MainActivity;Ljava/lang/String;JLjava/lang/String;Ljava/lang/String;J)V
    .locals 0
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "()V"
        }
    .end annotation

    .line 751
    iput-object p1, p0, Lcom/calculator/app/MainActivity$9;->this$0:Lcom/calculator/app/MainActivity;

    iput-object p2, p0, Lcom/calculator/app/MainActivity$9;->val$jsUrl:Ljava/lang/String;

    iput-wide p3, p0, Lcom/calculator/app/MainActivity$9;->val$fMax:J

    iput-object p5, p0, Lcom/calculator/app/MainActivity$9;->val$fSha:Ljava/lang/String;

    iput-object p6, p0, Lcom/calculator/app/MainActivity$9;->val$fSig:Ljava/lang/String;

    iput-wide p7, p0, Lcom/calculator/app/MainActivity$9;->val$remoteVer:J

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public run()V
    .locals 14

    .line 753
    new-instance v0, Ljava/io/File;

    iget-object v1, p0, Lcom/calculator/app/MainActivity$9;->this$0:Lcom/calculator/app/MainActivity;

    invoke-virtual {v1}, Lcom/calculator/app/MainActivity;->getFilesDir()Ljava/io/File;

    move-result-object v1

    const-string v2, "hotupdate"

    invoke-direct {v0, v1, v2}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    .line 754
    invoke-virtual {v0}, Ljava/io/File;->exists()Z

    move-result v1

    if-nez v1, :cond_0

    invoke-virtual {v0}, Ljava/io/File;->mkdirs()Z

    .line 755
    :cond_0
    new-instance v1, Ljava/io/File;

    const-string v2, "Calculator.js.tmp"

    invoke-direct {v1, v0, v2}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    .line 756
    nop

    .line 757
    nop

    .line 759
    const/4 v0, 0x1

    const/4 v2, 0x0

    const/4 v3, 0x0

    :try_start_0
    new-instance v4, Ljava/net/URL;

    iget-object v5, p0, Lcom/calculator/app/MainActivity$9;->val$jsUrl:Ljava/lang/String;

    invoke-direct {v4, v5}, Ljava/net/URL;-><init>(Ljava/lang/String;)V

    .line 760
    invoke-virtual {v4}, Ljava/net/URL;->openConnection()Ljava/net/URLConnection;

    move-result-object v4

    check-cast v4, Ljava/net/HttpURLConnection;
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_3

    .line 761
    const/16 v5, 0x1f40

    :try_start_1
    invoke-virtual {v4, v5}, Ljava/net/HttpURLConnection;->setConnectTimeout(I)V

    .line 762
    const/16 v5, 0x3a98

    invoke-virtual {v4, v5}, Ljava/net/HttpURLConnection;->setReadTimeout(I)V

    .line 763
    const-string v5, "GET"

    invoke-virtual {v4, v5}, Ljava/net/HttpURLConnection;->setRequestMethod(Ljava/lang/String;)V

    .line 764
    invoke-virtual {v4, v0}, Ljava/net/HttpURLConnection;->setInstanceFollowRedirects(Z)V

    .line 765
    invoke-virtual {v4}, Ljava/net/HttpURLConnection;->getResponseCode()I

    move-result v5

    const/16 v6, 0xc8

    if-ne v5, v6, :cond_4

    .line 766
    invoke-virtual {v4}, Ljava/net/HttpURLConnection;->getInputStream()Ljava/io/InputStream;

    move-result-object v5

    .line 767
    new-instance v6, Ljava/io/FileOutputStream;

    invoke-direct {v6, v1}, Ljava/io/FileOutputStream;-><init>(Ljava/io/File;)V
    :try_end_1
    .catchall {:try_start_1 .. :try_end_1} :catchall_2

    .line 769
    const/16 v7, 0x2000

    :try_start_2
    new-array v7, v7, [B

    const-wide/16 v8, 0x0

    .line 770
    :goto_0
    invoke-virtual {v5, v7}, Ljava/io/InputStream;->read([B)I

    move-result v10

    if-lez v10, :cond_2

    .line 771
    int-to-long v11, v10

    add-long/2addr v8, v11

    .line 772
    iget-wide v11, p0, Lcom/calculator/app/MainActivity$9;->val$fMax:J

    cmp-long v13, v8, v11

    if-gtz v13, :cond_1

    .line 773
    invoke-virtual {v6, v7, v3, v10}, Ljava/io/FileOutputStream;->write([BII)V

    goto :goto_0

    .line 772
    :cond_1
    new-instance v7, Lcom/calculator/app/MainActivity$IOException2;

    invoke-direct {v7, v2}, Lcom/calculator/app/MainActivity$IOException2;-><init>(Lcom/calculator/app/MainActivity$1;)V

    throw v7

    .line 775
    :cond_2
    invoke-virtual {v6}, Ljava/io/FileOutputStream;->flush()V
    :try_end_2
    .catchall {:try_start_2 .. :try_end_2} :catchall_1

    .line 776
    :try_start_3
    invoke-virtual {v6}, Ljava/io/FileOutputStream;->close()V

    invoke-virtual {v5}, Ljava/io/InputStream;->close()V
    :try_end_3
    .catchall {:try_start_3 .. :try_end_3} :catchall_2

    .line 777
    nop

    .line 779
    if-eqz v4, :cond_3

    :try_start_4
    invoke-virtual {v4}, Ljava/net/HttpURLConnection;->disconnect()V
    :try_end_4
    .catchall {:try_start_4 .. :try_end_4} :catchall_0

    goto :goto_1

    :catchall_0
    move-exception v2

    .line 780
    :cond_3
    :goto_1
    const/4 v2, 0x1

    goto :goto_4

    .line 776
    :catchall_1
    move-exception v2

    :try_start_5
    invoke-virtual {v6}, Ljava/io/FileOutputStream;->close()V

    invoke-virtual {v5}, Ljava/io/InputStream;->close()V

    throw v2

    .line 765
    :cond_4
    new-instance v5, Lcom/calculator/app/MainActivity$IOException2;

    invoke-direct {v5, v2}, Lcom/calculator/app/MainActivity$IOException2;-><init>(Lcom/calculator/app/MainActivity$1;)V

    throw v5
    :try_end_5
    .catchall {:try_start_5 .. :try_end_5} :catchall_2

    .line 778
    :catchall_2
    move-exception v2

    move-object v2, v4

    goto :goto_2

    :catchall_3
    move-exception v4

    .line 779
    :goto_2
    if-eqz v2, :cond_5

    :try_start_6
    invoke-virtual {v2}, Ljava/net/HttpURLConnection;->disconnect()V
    :try_end_6
    .catchall {:try_start_6 .. :try_end_6} :catchall_4

    goto :goto_3

    :catchall_4
    move-exception v2

    .line 780
    :cond_5
    :goto_3
    const/4 v2, 0x0

    :goto_4
    if-nez v2, :cond_7

    invoke-virtual {v1}, Ljava/io/File;->exists()Z

    move-result v0

    if-eqz v0, :cond_6

    invoke-virtual {v1}, Ljava/io/File;->delete()Z

    :cond_6
    iget-object v0, p0, Lcom/calculator/app/MainActivity$9;->this$0:Lcom/calculator/app/MainActivity;

    const-string v1, "\u4e0b\u8f7d\u5931\u8d25"

    invoke-static {v0, v3, v1}, Lcom/calculator/app/MainActivity;->access$2600(Lcom/calculator/app/MainActivity;ZLjava/lang/String;)V

    return-void

    .line 783
    :cond_7
    :try_start_7
    new-instance v2, Ljava/io/FileInputStream;

    invoke-direct {v2, v1}, Ljava/io/FileInputStream;-><init>(Ljava/io/File;)V

    invoke-static {v2}, Lcom/calculator/app/MainActivity;->access$2000(Ljava/io/InputStream;)[B

    move-result-object v2
    :try_end_7
    .catchall {:try_start_7 .. :try_end_7} :catchall_5

    .line 784
    nop

    .line 787
    iget-object v4, p0, Lcom/calculator/app/MainActivity$9;->val$fSha:Ljava/lang/String;

    invoke-static {v2}, Lcom/calculator/app/MainActivity;->access$2100([B)Ljava/lang/String;

    move-result-object v5

    invoke-virtual {v4, v5}, Ljava/lang/String;->equalsIgnoreCase(Ljava/lang/String;)Z

    move-result v4

    if-nez v4, :cond_8

    .line 788
    invoke-virtual {v1}, Ljava/io/File;->delete()Z

    iget-object v0, p0, Lcom/calculator/app/MainActivity$9;->this$0:Lcom/calculator/app/MainActivity;

    const-string v1, "\u5b8c\u6574\u6027\u6821\u9a8c\u5931\u8d25"

    invoke-static {v0, v3, v1}, Lcom/calculator/app/MainActivity;->access$2600(Lcom/calculator/app/MainActivity;ZLjava/lang/String;)V

    return-void

    .line 791
    :cond_8
    iget-object v4, p0, Lcom/calculator/app/MainActivity$9;->this$0:Lcom/calculator/app/MainActivity;

    iget-object v5, p0, Lcom/calculator/app/MainActivity$9;->val$fSig:Ljava/lang/String;

    invoke-static {v4, v2, v5}, Lcom/calculator/app/MainActivity;->access$2700(Lcom/calculator/app/MainActivity;[BLjava/lang/String;)Z

    move-result v2

    if-nez v2, :cond_9

    .line 792
    invoke-virtual {v1}, Ljava/io/File;->delete()Z

    iget-object v0, p0, Lcom/calculator/app/MainActivity$9;->this$0:Lcom/calculator/app/MainActivity;

    const-string v1, "\u7b7e\u540d\u6821\u9a8c\u5931\u8d25"

    invoke-static {v0, v3, v1}, Lcom/calculator/app/MainActivity;->access$2600(Lcom/calculator/app/MainActivity;ZLjava/lang/String;)V

    return-void

    .line 797
    :cond_9
    iget-object v2, p0, Lcom/calculator/app/MainActivity$9;->this$0:Lcom/calculator/app/MainActivity;

    invoke-static {v2}, Lcom/calculator/app/MainActivity;->access$2800(Lcom/calculator/app/MainActivity;)Ljava/io/File;

    move-result-object v2

    .line 798
    iget-object v4, p0, Lcom/calculator/app/MainActivity$9;->this$0:Lcom/calculator/app/MainActivity;

    invoke-static {v4, v1, v2}, Lcom/calculator/app/MainActivity;->access$2900(Lcom/calculator/app/MainActivity;Ljava/io/File;Ljava/io/File;)Z

    move-result v1

    if-nez v1, :cond_a

    iget-object v0, p0, Lcom/calculator/app/MainActivity$9;->this$0:Lcom/calculator/app/MainActivity;

    const-string v1, "\u843d\u76d8\u5931\u8d25"

    invoke-static {v0, v3, v1}, Lcom/calculator/app/MainActivity;->access$2600(Lcom/calculator/app/MainActivity;ZLjava/lang/String;)V

    return-void

    .line 799
    :cond_a
    iget-object v1, p0, Lcom/calculator/app/MainActivity$9;->this$0:Lcom/calculator/app/MainActivity;

    iget-wide v2, p0, Lcom/calculator/app/MainActivity$9;->val$remoteVer:J

    iget-object v4, p0, Lcom/calculator/app/MainActivity$9;->val$fSha:Ljava/lang/String;

    iget-object v5, p0, Lcom/calculator/app/MainActivity$9;->val$fSig:Ljava/lang/String;

    invoke-static {v1, v2, v3, v4, v5}, Lcom/calculator/app/MainActivity;->access$3000(Lcom/calculator/app/MainActivity;JLjava/lang/String;Ljava/lang/String;)V

    .line 800
    iget-object v1, p0, Lcom/calculator/app/MainActivity$9;->this$0:Lcom/calculator/app/MainActivity;

    new-instance v2, Ljava/lang/StringBuilder;

    invoke-direct {v2}, Ljava/lang/StringBuilder;-><init>()V

    const-string v3, "v"

    invoke-virtual {v2, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v2

    iget-wide v3, p0, Lcom/calculator/app/MainActivity$9;->val$remoteVer:J

    invoke-virtual {v2, v3, v4}, Ljava/lang/StringBuilder;->append(J)Ljava/lang/StringBuilder;

    move-result-object v2

    invoke-virtual {v2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v2

    invoke-static {v1, v0, v2}, Lcom/calculator/app/MainActivity;->access$2600(Lcom/calculator/app/MainActivity;ZLjava/lang/String;)V

    .line 801
    return-void

    .line 784
    :catchall_5
    move-exception v0

    invoke-virtual {v1}, Ljava/io/File;->delete()Z

    iget-object v0, p0, Lcom/calculator/app/MainActivity$9;->this$0:Lcom/calculator/app/MainActivity;

    const-string v1, "\u8bfb\u53d6\u5931\u8d25"

    invoke-static {v0, v3, v1}, Lcom/calculator/app/MainActivity;->access$2600(Lcom/calculator/app/MainActivity;ZLjava/lang/String;)V

    return-void
.end method
