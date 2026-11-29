.class Lcom/calculator/app/MainActivity$15;
.super Ljava/lang/Object;
.source "MainActivity.java"

# interfaces
.implements Landroid/view/ViewTreeObserver$OnGlobalLayoutListener;


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lcom/calculator/app/MainActivity;->installImeDetector()V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$0:Lcom/calculator/app/MainActivity;


# direct methods
.method constructor <init>(Lcom/calculator/app/MainActivity;)V
    .locals 0

    .line 1118
    iput-object p1, p0, Lcom/calculator/app/MainActivity$15;->this$0:Lcom/calculator/app/MainActivity;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public onGlobalLayout()V
    .locals 4

    .line 1121
    :try_start_0
    new-instance v0, Landroid/graphics/Rect;

    invoke-direct {v0}, Landroid/graphics/Rect;-><init>()V

    .line 1122
    iget-object v1, p0, Lcom/calculator/app/MainActivity$15;->this$0:Lcom/calculator/app/MainActivity;

    invoke-static {v1}, Lcom/calculator/app/MainActivity;->access$900(Lcom/calculator/app/MainActivity;)Landroid/webkit/WebView;

    move-result-object v1

    invoke-virtual {v1, v0}, Landroid/webkit/WebView;->getWindowVisibleDisplayFrame(Landroid/graphics/Rect;)V

    .line 1123
    iget v1, v0, Landroid/graphics/Rect;->bottom:I

    iget-object v2, p0, Lcom/calculator/app/MainActivity$15;->this$0:Lcom/calculator/app/MainActivity;

    invoke-static {v2}, Lcom/calculator/app/MainActivity;->access$3400(Lcom/calculator/app/MainActivity;)I

    move-result v2

    if-le v1, v2, :cond_0

    iget-object v1, p0, Lcom/calculator/app/MainActivity$15;->this$0:Lcom/calculator/app/MainActivity;

    iget v2, v0, Landroid/graphics/Rect;->bottom:I

    invoke-static {v1, v2}, Lcom/calculator/app/MainActivity;->access$3402(Lcom/calculator/app/MainActivity;I)I

    .line 1124
    :cond_0
    iget-object v1, p0, Lcom/calculator/app/MainActivity$15;->this$0:Lcom/calculator/app/MainActivity;

    invoke-static {v1}, Lcom/calculator/app/MainActivity;->access$3400(Lcom/calculator/app/MainActivity;)I

    move-result v1

    iget v0, v0, Landroid/graphics/Rect;->bottom:I

    sub-int/2addr v1, v0

    .line 1125
    const/4 v0, 0x0

    if-gez v1, :cond_1

    const/4 v1, 0x0

    .line 1126
    :cond_1
    iget-object v2, p0, Lcom/calculator/app/MainActivity$15;->this$0:Lcom/calculator/app/MainActivity;

    invoke-static {v2}, Lcom/calculator/app/MainActivity;->access$3500(Lcom/calculator/app/MainActivity;)I

    move-result v2

    if-ltz v2, :cond_2

    iget-object v2, p0, Lcom/calculator/app/MainActivity$15;->this$0:Lcom/calculator/app/MainActivity;

    invoke-static {v2}, Lcom/calculator/app/MainActivity;->access$3500(Lcom/calculator/app/MainActivity;)I

    move-result v2

    sub-int v2, v1, v2

    invoke-static {v2}, Ljava/lang/Math;->abs(I)I

    move-result v2

    const/16 v3, 0x14

    if-ge v2, v3, :cond_2

    return-void

    .line 1127
    :cond_2
    iget-object v2, p0, Lcom/calculator/app/MainActivity$15;->this$0:Lcom/calculator/app/MainActivity;

    invoke-static {v2, v1}, Lcom/calculator/app/MainActivity;->access$3502(Lcom/calculator/app/MainActivity;I)I

    .line 1128
    const/16 v2, 0x64

    if-le v1, v2, :cond_3

    const/4 v0, 0x1

    .line 1129
    :cond_3
    iget-object v1, p0, Lcom/calculator/app/MainActivity$15;->this$0:Lcom/calculator/app/MainActivity;

    invoke-static {v1}, Lcom/calculator/app/MainActivity;->access$3600(Lcom/calculator/app/MainActivity;)Z

    move-result v1

    if-eq v0, v1, :cond_4

    iget-object v1, p0, Lcom/calculator/app/MainActivity$15;->this$0:Lcom/calculator/app/MainActivity;

    invoke-static {v1, v0}, Lcom/calculator/app/MainActivity;->access$3602(Lcom/calculator/app/MainActivity;Z)Z

    iget-object v1, p0, Lcom/calculator/app/MainActivity$15;->this$0:Lcom/calculator/app/MainActivity;

    invoke-static {v1, v0}, Lcom/calculator/app/MainActivity;->access$3700(Lcom/calculator/app/MainActivity;Z)V
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    goto :goto_0

    .line 1130
    :catchall_0
    move-exception v0

    :cond_4
    :goto_0
    nop

    .line 1131
    return-void
.end method
