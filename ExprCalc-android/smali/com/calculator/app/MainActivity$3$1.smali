.class Lcom/calculator/app/MainActivity$3$1;
.super Ljava/lang/Object;
.source "MainActivity.java"

# interfaces
.implements Ljava/lang/Runnable;


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lcom/calculator/app/MainActivity$3;->run()V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$1:Lcom/calculator/app/MainActivity$3;

.field final synthetic val$onlineOk:Z

.field final synthetic val$src:Ljava/lang/String;

.field final synthetic val$usedOnline:Z


# direct methods
.method constructor <init>(Lcom/calculator/app/MainActivity$3;ZLjava/lang/String;Z)V
    .locals 0
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "()V"
        }
    .end annotation

    .line 271
    iput-object p1, p0, Lcom/calculator/app/MainActivity$3$1;->this$1:Lcom/calculator/app/MainActivity$3;

    iput-boolean p2, p0, Lcom/calculator/app/MainActivity$3$1;->val$onlineOk:Z

    iput-object p3, p0, Lcom/calculator/app/MainActivity$3$1;->val$src:Ljava/lang/String;

    iput-boolean p4, p0, Lcom/calculator/app/MainActivity$3$1;->val$usedOnline:Z

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public run()V
    .locals 4

    .line 273
    iget-object v0, p0, Lcom/calculator/app/MainActivity$3$1;->this$1:Lcom/calculator/app/MainActivity$3;

    iget-object v0, v0, Lcom/calculator/app/MainActivity$3;->this$0:Lcom/calculator/app/MainActivity;

    iget-boolean v1, p0, Lcom/calculator/app/MainActivity$3$1;->val$onlineOk:Z

    iget-object v2, p0, Lcom/calculator/app/MainActivity$3$1;->this$1:Lcom/calculator/app/MainActivity$3;

    iget-object v2, v2, Lcom/calculator/app/MainActivity$3;->val$fp:Ljava/lang/String;

    iget-object v3, p0, Lcom/calculator/app/MainActivity$3$1;->val$src:Ljava/lang/String;

    invoke-static {v0, v1, v2, v3}, Lcom/calculator/app/MainActivity;->access$300(Lcom/calculator/app/MainActivity;ZLjava/lang/String;Ljava/lang/String;)V

    .line 274
    iget-boolean v0, p0, Lcom/calculator/app/MainActivity$3$1;->val$onlineOk:Z

    if-nez v0, :cond_2

    .line 275
    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0}, Ljava/lang/StringBuilder;-><init>()V

    const-string v1, "\u5f53\u524d\u7b7e\u540d\u6307\u7eb9\uff1a\n"

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    iget-object v1, p0, Lcom/calculator/app/MainActivity$3$1;->this$1:Lcom/calculator/app/MainActivity$3;

    iget-object v1, v1, Lcom/calculator/app/MainActivity$3;->val$fp:Ljava/lang/String;

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    const-string v1, "\n\n\u6821\u9a8c\u6765\u6e90\uff1a"

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    .line 276
    iget-boolean v1, p0, Lcom/calculator/app/MainActivity$3$1;->val$usedOnline:Z

    if-eqz v1, :cond_0

    const-string v1, "\u5728\u7ebf\uff08\u6743\u5a01\uff09"

    goto :goto_0

    :cond_0
    const-string v1, "\u79bb\u7ebf\uff08\u672a\u8054\u7f51\uff0c\u964d\u7ea7\uff09"

    :goto_0
    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    const-string v1, "\n\u7ed3\u8bba\uff1a\u7b7e\u540d\u4e0e"

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    .line 277
    iget-boolean v1, p0, Lcom/calculator/app/MainActivity$3$1;->val$usedOnline:Z

    if-eqz v1, :cond_1

    const-string v1, "\u5728\u7ebf\u5b98\u65b9\u6307\u7eb9"

    goto :goto_1

    :cond_1
    const-string v1, "\u5185\u7f6e\u57fa\u51c6"

    :goto_1
    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    const-string v1, "\u4e0d\u7b26\u3002\n\n\u5efa\u8bae\u5378\u8f7d\u540e\u4ece\u5b98\u65b9\u6e20\u9053\u91cd\u65b0\u5b89\u88c5\u3002"

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    .line 279
    iget-object v1, p0, Lcom/calculator/app/MainActivity$3$1;->this$1:Lcom/calculator/app/MainActivity$3;

    iget-object v1, v1, Lcom/calculator/app/MainActivity$3;->this$0:Lcom/calculator/app/MainActivity;

    invoke-static {v1, v0}, Lcom/calculator/app/MainActivity;->access$800(Lcom/calculator/app/MainActivity;Ljava/lang/String;)V

    .line 281
    :cond_2
    return-void
.end method
