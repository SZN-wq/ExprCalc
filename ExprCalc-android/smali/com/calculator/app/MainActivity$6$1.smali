.class Lcom/calculator/app/MainActivity$6$1;
.super Ljava/lang/Object;
.source "MainActivity.java"

# interfaces
.implements Ljava/lang/Runnable;


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lcom/calculator/app/MainActivity$6;->run()V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$1:Lcom/calculator/app/MainActivity$6;

.field final synthetic val$apk:Ljava/io/File;


# direct methods
.method constructor <init>(Lcom/calculator/app/MainActivity$6;Ljava/io/File;)V
    .locals 0
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "()V"
        }
    .end annotation

    .line 587
    iput-object p1, p0, Lcom/calculator/app/MainActivity$6$1;->this$1:Lcom/calculator/app/MainActivity$6;

    iput-object p2, p0, Lcom/calculator/app/MainActivity$6$1;->val$apk:Ljava/io/File;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public run()V
    .locals 2

    .line 588
    iget-object v0, p0, Lcom/calculator/app/MainActivity$6$1;->this$1:Lcom/calculator/app/MainActivity$6;

    iget-object v0, v0, Lcom/calculator/app/MainActivity$6;->this$0:Lcom/calculator/app/MainActivity;

    iget-object v1, p0, Lcom/calculator/app/MainActivity$6$1;->val$apk:Ljava/io/File;

    invoke-static {v0, v1}, Lcom/calculator/app/MainActivity;->access$2400(Lcom/calculator/app/MainActivity;Ljava/io/File;)V

    return-void
.end method
