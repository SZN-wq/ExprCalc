.class Lcom/calculator/app/MainActivity$3;
.super Ljava/lang/Object;
.source "MainActivity.java"

# interfaces
.implements Ljava/lang/Runnable;


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lcom/calculator/app/MainActivity;->verifyOnline(Ljava/lang/String;Ljava/lang/String;Z)V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$0:Lcom/calculator/app/MainActivity;

.field final synthetic val$actual:Ljava/lang/String;

.field final synthetic val$fp:Ljava/lang/String;

.field final synthetic val$offlineOk:Z


# direct methods
.method constructor <init>(Lcom/calculator/app/MainActivity;Ljava/lang/String;ZLjava/lang/String;)V
    .locals 0
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "()V"
        }
    .end annotation

    .line 258
    iput-object p1, p0, Lcom/calculator/app/MainActivity$3;->this$0:Lcom/calculator/app/MainActivity;

    iput-object p2, p0, Lcom/calculator/app/MainActivity$3;->val$actual:Ljava/lang/String;

    iput-boolean p3, p0, Lcom/calculator/app/MainActivity$3;->val$offlineOk:Z

    iput-object p4, p0, Lcom/calculator/app/MainActivity$3;->val$fp:Ljava/lang/String;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public run()V
    .locals 9

    .line 260
    invoke-static {}, Lcom/calculator/app/MainActivity;->access$500()Ljava/lang/String;

    move-result-object v0

    .line 261
    invoke-static {v0}, Lcom/calculator/app/MainActivity;->access$600(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    .line 262
    const-string v2, "fingerprint"

    invoke-static {v1, v2}, Lcom/calculator/app/MainActivity;->access$700(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v2

    .line 264
    const/4 v3, 0x1

    const/4 v4, 0x0

    if-eqz v2, :cond_0

    invoke-virtual {v2}, Ljava/lang/String;->length()I

    move-result v5

    const/16 v6, 0x20

    if-lt v5, v6, :cond_0

    const/4 v5, 0x1

    goto :goto_0

    :cond_0
    const/4 v5, 0x0

    .line 265
    :goto_0
    if-eqz v5, :cond_1

    .line 266
    iget-object v6, p0, Lcom/calculator/app/MainActivity$3;->val$actual:Ljava/lang/String;

    invoke-virtual {v2, v6}, Ljava/lang/String;->equalsIgnoreCase(Ljava/lang/String;)Z

    move-result v2

    goto :goto_1

    .line 268
    :cond_1
    iget-boolean v2, p0, Lcom/calculator/app/MainActivity$3;->val$offlineOk:Z

    .line 270
    :goto_1
    if-eqz v5, :cond_2

    const-string v6, "online"

    goto :goto_2

    :cond_2
    const-string v6, "offline"

    .line 271
    :goto_2
    iget-object v7, p0, Lcom/calculator/app/MainActivity$3;->this$0:Lcom/calculator/app/MainActivity;

    invoke-static {v7}, Lcom/calculator/app/MainActivity;->access$900(Lcom/calculator/app/MainActivity;)Landroid/webkit/WebView;

    move-result-object v7

    new-instance v8, Lcom/calculator/app/MainActivity$3$1;

    invoke-direct {v8, p0, v2, v6, v5}, Lcom/calculator/app/MainActivity$3$1;-><init>(Lcom/calculator/app/MainActivity$3;ZLjava/lang/String;Z)V

    invoke-virtual {v7, v8}, Landroid/webkit/WebView;->post(Ljava/lang/Runnable;)Z

    .line 284
    if-eqz v2, :cond_5

    .line 287
    iget-object v2, p0, Lcom/calculator/app/MainActivity$3;->this$0:Lcom/calculator/app/MainActivity;

    iget-object v5, p0, Lcom/calculator/app/MainActivity$3;->val$actual:Ljava/lang/String;

    invoke-static {v2, v5}, Lcom/calculator/app/MainActivity;->access$1002(Lcom/calculator/app/MainActivity;Ljava/lang/String;)Ljava/lang/String;

    .line 288
    iget-object v2, p0, Lcom/calculator/app/MainActivity$3;->this$0:Lcom/calculator/app/MainActivity;

    invoke-static {v2, v1}, Lcom/calculator/app/MainActivity;->access$1100(Lcom/calculator/app/MainActivity;Ljava/lang/String;)V

    .line 290
    const/16 v2, 0x3f

    invoke-virtual {v0, v2}, Ljava/lang/String;->indexOf(I)I

    move-result v2

    .line 291
    if-lez v2, :cond_3

    invoke-virtual {v0, v4, v2}, Ljava/lang/String;->substring(II)Ljava/lang/String;

    move-result-object v5

    goto :goto_3

    :cond_3
    move-object v5, v0

    .line 292
    :goto_3
    const/16 v6, 0x2f

    invoke-virtual {v5, v6}, Ljava/lang/String;->lastIndexOf(I)I

    move-result v6

    add-int/2addr v6, v3

    invoke-virtual {v5, v4, v6}, Ljava/lang/String;->substring(II)Ljava/lang/String;

    move-result-object v3

    .line 293
    iget-object v4, p0, Lcom/calculator/app/MainActivity$3;->this$0:Lcom/calculator/app/MainActivity;

    if-lez v2, :cond_4

    invoke-virtual {v0, v2}, Ljava/lang/String;->substring(I)Ljava/lang/String;

    move-result-object v0

    goto :goto_4

    :cond_4
    const-string v0, ""

    :goto_4
    invoke-static {v4, v1, v3, v0}, Lcom/calculator/app/MainActivity;->access$1200(Lcom/calculator/app/MainActivity;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    .line 295
    :cond_5
    return-void
.end method
