.class public final Lorg/functorialgames/firststones/dev/SpeechErrors;
.super Landroid/speech/tts/UtteranceProgressListener;

.field private final worker:Landroid/os/Handler;

.method public constructor <init>(Landroid/os/Handler;)V
    .locals 0
    invoke-direct {p0}, Landroid/speech/tts/UtteranceProgressListener;-><init>()V
    iput-object p1, p0, Lorg/functorialgames/firststones/dev/SpeechErrors;->worker:Landroid/os/Handler;
    return-void
.end method

.method public onStart(Ljava/lang/String;)V
    .locals 0
    return-void
.end method

.method public onDone(Ljava/lang/String;)V
    .locals 0
    return-void
.end method

.method public onError(Ljava/lang/String;)V
    .locals 2
    iget-object v0, p0, Lorg/functorialgames/firststones/dev/SpeechErrors;->worker:Landroid/os/Handler;
    const/4 v1, 0x3
    invoke-virtual {v0, v1}, Landroid/os/Handler;->sendEmptyMessage(I)Z
    return-void
.end method

.method public onError(Ljava/lang/String;I)V
    .locals 0
    invoke-virtual {p0, p1}, Lorg/functorialgames/firststones/dev/SpeechErrors;->onError(Ljava/lang/String;)V
    return-void
.end method
