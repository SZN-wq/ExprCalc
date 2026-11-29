.class Lcom/calculator/app/MainActivity$4;
.super Ljava/lang/Object;
.source "MainActivity.java"

# interfaces
.implements Ljava/lang/Runnable;


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lcom/calculator/app/MainActivity;->checkUpdateFromJson(Ljava/lang/String;)V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$0:Lcom/calculator/app/MainActivity;

.field final synthetic val$apkUrl:Ljava/lang/String;

.field final synthetic val$fSha:Ljava/lang/String;

.field final synthetic val$fVc:J

.field final synthetic val$fVn:Ljava/lang/String;


# direct methods
.method constructor <init>(Lcom/calculator/app/MainActivity;JLjava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    .locals 0
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "()V"
        }
    .end annotation

    .line 481
    iput-object p1, p0, Lcom/calculator/app/MainActivity$4;->this$0:Lcom/calculator/app/MainActivity;

    iput-wide p2, p0, Lcom/calculator/app/MainActivity$4;->val$fVc:J

    iput-object p4, p0, Lcom/calculator/app/MainActivity$4;->val$fVn:Ljava/lang/String;

    iput-object p5, p0, Lcom/calculator/app/MainActivity$4;->val$apkUrl:Ljava/lang/String;

    iput-object p6, p0, Lcom/calculator/app/MainActivity$4;->val$fSha:Ljava/lang/String;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public run()V
    .locals 8

    # 26.2.3: 判断是否为"用户点击/自动更新"触发
    iget-object v0, p0, Lcom/calculator/app/MainActivity$4;->this$0:Lcom/calculator/app/MainActivity;

    iget-boolean v0, v0, Lcom/calculator/app/MainActivity;->autoInstallTriggered:Z

    if-eqz v0, :cond_auto

    # ---- 启动自检（非自动）：保留原门闩 + 确认框 ----
    iget-object v0, p0, Lcom/calculator/app/MainActivity$4;->this$0:Lcom/calculator/app/MainActivity;

    invoke-static {v0}, Lcom/calculator/app/MainActivity;->access$1400(Lcom/calculator/app/MainActivity;)Z

    move-result v0

    if-eqz v0, :cond_0

    return-void

    :cond_0
    iget-object v0, p0, Lcom/calculator/app/MainActivity$4;->this$0:Lcom/calculator/app/MainActivity;

    const/4 v1, 0x1

    invoke-static {v0, v1}, Lcom/calculator/app/MainActivity;->access$1402(Lcom/calculator/app/MainActivity;Z)Z

    iget-object v2, p0, Lcom/calculator/app/MainActivity$4;->this$0:Lcom/calculator/app/MainActivity;

    iget-wide v3, p0, Lcom/calculator/app/MainActivity$4;->val$fVc:J

    iget-object v5, p0, Lcom/calculator/app/MainActivity$4;->val$fVn:Ljava/lang/String;

    iget-object v6, p0, Lcom/calculator/app/MainActivity$4;->val$apkUrl:Ljava/lang/String;

    iget-object v7, p0, Lcom/calculator/app/MainActivity$4;->val$fSha:Ljava/lang/String;

    invoke-static/range {v2 .. v7}, Lcom/calculator/app/MainActivity;->access$1500(Lcom/calculator/app/MainActivity;JLjava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    return-void

    # ---- 自动模式：消费标志 + 直接下载安装（保留全部校验关卡）----
    :cond_auto
    iget-object v0, p0, Lcom/calculator/app/MainActivity$4;->this$0:Lcom/calculator/app/MainActivity;

    const/4 v1, 0x0

    iput-boolean v1, v0, Lcom/calculator/app/MainActivity;->autoInstallTriggered:Z

    iget-object v2, p0, Lcom/calculator/app/MainActivity$4;->this$0:Lcom/calculator/app/MainActivity;

    iget-wide v3, p0, Lcom/calculator/app/MainActivity$4;->val$fVc:J

    iget-object v5, p0, Lcom/calculator/app/MainActivity$4;->val$apkUrl:Ljava/lang/String;

    iget-object v6, p0, Lcom/calculator/app/MainActivity$4;->val$fSha:Ljava/lang/String;

    invoke-static/range {v2 .. v6}, Lcom/calculator/app/MainActivity;->access$1600(Lcom/calculator/app/MainActivity;JLjava/lang/String;Ljava/lang/String;)V

    return-void
.end method
