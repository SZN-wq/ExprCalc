.class Lcom/calculator/app/MainActivity$2;
.super Ljava/lang/Object;
.source "MainActivity.java"

# interfaces
.implements Landroid/webkit/ValueCallback;


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lcom/calculator/app/MainActivity;->checkIntegrity()V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation

.annotation system Ldalvik/annotation/Signature;
    value = {
        "Ljava/lang/Object;",
        "Landroid/webkit/ValueCallback<",
        "Ljava/lang/String;",
        ">;"
    }
.end annotation


# instance fields
.field final synthetic this$0:Lcom/calculator/app/MainActivity;

.field final synthetic val$actual:Ljava/lang/String;

.field final synthetic val$fp:Ljava/lang/String;

.field final synthetic val$offlineOfficial:Ljava/lang/String;

.field final synthetic val$resOk:Z

.field final synthetic val$signOk:Z


# direct methods
.method constructor <init>(Lcom/calculator/app/MainActivity;Ljava/lang/String;ZZLjava/lang/String;Ljava/lang/String;)V
    .locals 0
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "()V"
        }
    .end annotation

    .line 235
    iput-object p1, p0, Lcom/calculator/app/MainActivity$2;->this$0:Lcom/calculator/app/MainActivity;

    iput-object p2, p0, Lcom/calculator/app/MainActivity$2;->val$offlineOfficial:Ljava/lang/String;

    iput-boolean p3, p0, Lcom/calculator/app/MainActivity$2;->val$signOk:Z

    iput-boolean p4, p0, Lcom/calculator/app/MainActivity$2;->val$resOk:Z

    iput-object p5, p0, Lcom/calculator/app/MainActivity$2;->val$fp:Ljava/lang/String;

    iput-object p6, p0, Lcom/calculator/app/MainActivity$2;->val$actual:Ljava/lang/String;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public bridge synthetic onReceiveValue(Ljava/lang/Object;)V
    .locals 0

    .line 235
    check-cast p1, Ljava/lang/String;

    invoke-virtual {p0, p1}, Lcom/calculator/app/MainActivity$2;->onReceiveValue(Ljava/lang/String;)V

    return-void
.end method

.method public onReceiveValue(Ljava/lang/String;)V
    .locals 3

    .line 237
    invoke-static {p1}, Lcom/calculator/app/MainActivity;->access$200(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p1

    .line 238
    iget-object v0, p0, Lcom/calculator/app/MainActivity$2;->val$offlineOfficial:Ljava/lang/String;

    invoke-virtual {p1, v0}, Ljava/lang/String;->equalsIgnoreCase(Ljava/lang/String;)Z

    move-result p1

    .line 239
    iget-boolean v0, p0, Lcom/calculator/app/MainActivity$2;->val$signOk:Z

    if-eqz v0, :cond_0

    if-eqz p1, :cond_0

    iget-boolean p1, p0, Lcom/calculator/app/MainActivity$2;->val$resOk:Z

    if-eqz p1, :cond_0

    const/4 p1, 0x1

    goto :goto_0

    :cond_0
    const/4 p1, 0x0

    .line 241
    :goto_0
    iget-object v0, p0, Lcom/calculator/app/MainActivity$2;->this$0:Lcom/calculator/app/MainActivity;

    iget-object v1, p0, Lcom/calculator/app/MainActivity$2;->val$fp:Ljava/lang/String;

    const-string v2, "offline"

    invoke-static {v0, p1, v1, v2}, Lcom/calculator/app/MainActivity;->access$300(Lcom/calculator/app/MainActivity;ZLjava/lang/String;Ljava/lang/String;)V

    .line 242
    nop

    .line 246
    iget-object v0, p0, Lcom/calculator/app/MainActivity$2;->this$0:Lcom/calculator/app/MainActivity;

    iget-object v1, p0, Lcom/calculator/app/MainActivity$2;->val$actual:Ljava/lang/String;

    iget-object v2, p0, Lcom/calculator/app/MainActivity$2;->val$fp:Ljava/lang/String;

    invoke-static {v0, v1, v2, p1}, Lcom/calculator/app/MainActivity;->access$400(Lcom/calculator/app/MainActivity;Ljava/lang/String;Ljava/lang/String;Z)V

    .line 247
    return-void
.end method
