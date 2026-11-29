.class Lcom/calculator/app/MainActivity$13;
.super Ljava/lang/Object;
.source "MainActivity.java"

# interfaces
.implements Ljava/lang/Runnable;


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lcom/calculator/app/MainActivity;->notifyIntegrity(ZLjava/lang/String;Ljava/lang/String;)V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$0:Lcom/calculator/app/MainActivity;

.field final synthetic val$js:Ljava/lang/String;


# direct methods
.method constructor <init>(Lcom/calculator/app/MainActivity;Ljava/lang/String;)V
    .locals 0
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "()V"
        }
    .end annotation

    .line 1087
    iput-object p1, p0, Lcom/calculator/app/MainActivity$13;->this$0:Lcom/calculator/app/MainActivity;

    iput-object p2, p0, Lcom/calculator/app/MainActivity$13;->val$js:Ljava/lang/String;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public run()V
    .locals 3

    .line 1090
    :try_start_0
    iget-object v0, p0, Lcom/calculator/app/MainActivity$13;->this$0:Lcom/calculator/app/MainActivity;

    invoke-static {v0}, Lcom/calculator/app/MainActivity;->access$900(Lcom/calculator/app/MainActivity;)Landroid/webkit/WebView;

    move-result-object v0

    iget-object v1, p0, Lcom/calculator/app/MainActivity$13;->val$js:Ljava/lang/String;

    const/4 v2, 0x0

    invoke-virtual {v0, v1, v2}, Landroid/webkit/WebView;->evaluateJavascript(Ljava/lang/String;Landroid/webkit/ValueCallback;)V
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    goto :goto_0

    .line 1092
    :catchall_0
    move-exception v0

    :goto_0
    nop

    .line 1093
    return-void
.end method
