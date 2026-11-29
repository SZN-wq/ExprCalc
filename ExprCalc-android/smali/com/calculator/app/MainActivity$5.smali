.class Lcom/calculator/app/MainActivity$5;
.super Ljava/lang/Object;
.source "MainActivity.java"

# interfaces
.implements Landroid/content/DialogInterface$OnClickListener;


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lcom/calculator/app/MainActivity;->showUpdateDialog(JLjava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$0:Lcom/calculator/app/MainActivity;

.field final synthetic val$apkUrl:Ljava/lang/String;

.field final synthetic val$sha:Ljava/lang/String;

.field final synthetic val$vc:J


# direct methods
.method constructor <init>(Lcom/calculator/app/MainActivity;JLjava/lang/String;Ljava/lang/String;)V
    .locals 0
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "()V"
        }
    .end annotation

    .line 497
    iput-object p1, p0, Lcom/calculator/app/MainActivity$5;->this$0:Lcom/calculator/app/MainActivity;

    iput-wide p2, p0, Lcom/calculator/app/MainActivity$5;->val$vc:J

    iput-object p4, p0, Lcom/calculator/app/MainActivity$5;->val$apkUrl:Ljava/lang/String;

    iput-object p5, p0, Lcom/calculator/app/MainActivity$5;->val$sha:Ljava/lang/String;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public onClick(Landroid/content/DialogInterface;I)V
    .locals 3

    .line 499
    iget-object p1, p0, Lcom/calculator/app/MainActivity$5;->this$0:Lcom/calculator/app/MainActivity;

    iget-wide v0, p0, Lcom/calculator/app/MainActivity$5;->val$vc:J

    iget-object p2, p0, Lcom/calculator/app/MainActivity$5;->val$apkUrl:Ljava/lang/String;

    iget-object v2, p0, Lcom/calculator/app/MainActivity$5;->val$sha:Ljava/lang/String;

    invoke-static {p1, v0, v1, p2, v2}, Lcom/calculator/app/MainActivity;->access$1600(Lcom/calculator/app/MainActivity;JLjava/lang/String;Ljava/lang/String;)V

    .line 500
    return-void
.end method
