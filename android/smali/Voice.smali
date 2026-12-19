.class public final Lorg/functorialgames/firststones/dev/Voice;
.super Landroid/os/Handler;
.implements Landroid/speech/tts/TextToSpeech$OnInitListener;

# Engine and pending belong to the speech thread. Only status and paused cross threads.
.field private engine:Landroid/speech/tts/TextToSpeech;
.field private pending:Ljava/lang/String;
.field private volatile state:Ljava/lang/String;
.field volatile paused:Z

.method public constructor <init>(Landroid/os/Looper;Landroid/content/Context;)V
    .locals 2
    invoke-direct {p0, p1}, Landroid/os/Handler;-><init>(Landroid/os/Looper;)V
    const-string v0, "waiting"
    iput-object v0, p0, Lorg/functorialgames/firststones/dev/Voice;->state:Ljava/lang/String;
    const/4 v0, 0x1
    invoke-virtual {p0, v0, p2}, Landroid/os/Handler;->obtainMessage(ILjava/lang/Object;)Landroid/os/Message;
    move-result-object v1
    invoke-virtual {v1}, Landroid/os/Message;->sendToTarget()V
    return-void
.end method

.method public status()Ljava/lang/String;
    .locals 1
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation
    iget-object v0, p0, Lorg/functorialgames/firststones/dev/Voice;->state:Ljava/lang/String;
    return-object v0
.end method

.method public say(Ljava/lang/String;)V
    .locals 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation
    if-eqz p1, :done
    iget-boolean v0, p0, Lorg/functorialgames/firststones/dev/Voice;->paused:Z
    if-nez v0, :done
    invoke-virtual {p1}, Ljava/lang/String;->length()I
    move-result v0
    if-eqz v0, :done
    const/16 v1, 0x200
    if-gt v0, v1, :done
    const/4 v0, 0x4
    invoke-virtual {p0, v0}, Landroid/os/Handler;->removeMessages(I)V
    invoke-virtual {p0, v0, p1}, Landroid/os/Handler;->obtainMessage(ILjava/lang/Object;)Landroid/os/Message;
    move-result-object v1
    invoke-virtual {v1}, Landroid/os/Message;->sendToTarget()V
    :done
    return-void
.end method

.method public stop()V
    .locals 1
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation
    const/4 v0, 0x4
    invoke-virtual {p0, v0}, Landroid/os/Handler;->removeMessages(I)V
    const/4 v0, 0x5
    invoke-virtual {p0, v0}, Landroid/os/Handler;->sendEmptyMessage(I)Z
    return-void
.end method

.method public release()V
    .locals 1
    const/4 v0, 0x6
    invoke-virtual {p0, v0}, Landroid/os/Handler;->sendEmptyMessage(I)Z
    return-void
.end method

.method public onInit(I)V
    .locals 1
    const/4 v0, 0x2
    if-eqz p1, :post
    const/4 v0, 0x3
    :post
    invoke-virtual {p0, v0}, Landroid/os/Handler;->sendEmptyMessage(I)Z
    return-void
.end method

.method public handleMessage(Landroid/os/Message;)V
    .locals 4
    iget v0, p1, Landroid/os/Message;->what:I
    :try_start
    packed-switch v0, :messages
    return-void

    :create
    iget-object v0, p1, Landroid/os/Message;->obj:Ljava/lang/Object;
    check-cast v0, Landroid/content/Context;
    new-instance v1, Landroid/speech/tts/TextToSpeech;
    invoke-direct {v1, v0, p0}, Landroid/speech/tts/TextToSpeech;-><init>(Landroid/content/Context;Landroid/speech/tts/TextToSpeech$OnInitListener;)V
    iput-object v1, p0, Lorg/functorialgames/firststones/dev/Voice;->engine:Landroid/speech/tts/TextToSpeech;
    const/4 v0, 0x3
    const-wide/16 v2, 0x1f40
    invoke-virtual {p0, v0, v2, v3}, Landroid/os/Handler;->sendEmptyMessageDelayed(IJ)Z
    return-void

    :configure
    const/4 v0, 0x3
    invoke-virtual {p0, v0}, Landroid/os/Handler;->removeMessages(I)V
    iget-object v0, p0, Lorg/functorialgames/firststones/dev/Voice;->engine:Landroid/speech/tts/TextToSpeech;
    if-eqz v0, :done
    invoke-static {v0}, Lorg/functorialgames/firststones/dev/Voice;->chooseVoice(Landroid/speech/tts/TextToSpeech;)Z
    move-result v1
    if-eqz v1, :missing
    const v1, 0x3f666666    # 0.90
    invoke-virtual {v0, v1}, Landroid/speech/tts/TextToSpeech;->setSpeechRate(F)I
    new-instance v1, Lorg/functorialgames/firststones/dev/SpeechErrors;
    invoke-direct {v1, p0}, Lorg/functorialgames/firststones/dev/SpeechErrors;-><init>(Landroid/os/Handler;)V
    invoke-virtual {v0, v1}, Landroid/speech/tts/TextToSpeech;->setOnUtteranceProgressListener(Landroid/speech/tts/UtteranceProgressListener;)I
    const-string v1, "ready"
    iput-object v1, p0, Lorg/functorialgames/firststones/dev/Voice;->state:Ljava/lang/String;
    invoke-direct {p0}, Lorg/functorialgames/firststones/dev/Voice;->readPending()V
    return-void

    :prompt
    iget-object v0, p1, Landroid/os/Message;->obj:Ljava/lang/Object;
    check-cast v0, Ljava/lang/String;
    iput-object v0, p0, Lorg/functorialgames/firststones/dev/Voice;->pending:Ljava/lang/String;
    invoke-direct {p0}, Lorg/functorialgames/firststones/dev/Voice;->readPending()V
    return-void

    :stop
    const/4 v0, 0x0
    iput-object v0, p0, Lorg/functorialgames/firststones/dev/Voice;->pending:Ljava/lang/String;
    iget-object v0, p0, Lorg/functorialgames/firststones/dev/Voice;->engine:Landroid/speech/tts/TextToSpeech;
    if-eqz v0, :done
    invoke-virtual {v0}, Landroid/speech/tts/TextToSpeech;->stop()I
    :done
    return-void

    :release
    invoke-virtual {p0}, Landroid/os/Handler;->getLooper()Landroid/os/Looper;
    move-result-object v0
    invoke-virtual {v0}, Landroid/os/Looper;->quit()V
    :try_end
    .catch Ljava/lang/RuntimeException; {:try_start .. :try_end} :caught
    goto :missing
    :caught
    move-exception v0
    :missing
    invoke-direct {p0}, Lorg/functorialgames/firststones/dev/Voice;->shutdown()V
    return-void

    :messages
    .packed-switch 0x1
        :create
        :configure
        :missing
        :prompt
        :stop
        :release
    .end packed-switch
.end method

.method private shutdown()V
    .locals 2
    const-string v0, "missing"
    iput-object v0, p0, Lorg/functorialgames/firststones/dev/Voice;->state:Ljava/lang/String;
    iget-object v0, p0, Lorg/functorialgames/firststones/dev/Voice;->engine:Landroid/speech/tts/TextToSpeech;
    const/4 v1, 0x0
    iput-object v1, p0, Lorg/functorialgames/firststones/dev/Voice;->pending:Ljava/lang/String;
    iput-object v1, p0, Lorg/functorialgames/firststones/dev/Voice;->engine:Landroid/speech/tts/TextToSpeech;
    if-eqz v0, :done
    :try_start
    invoke-virtual {v0}, Landroid/speech/tts/TextToSpeech;->shutdown()V
    :try_end
    .catch Ljava/lang/RuntimeException; {:try_start .. :try_end} :failed
    :done
    return-void
    :failed
    move-exception v0
    return-void
.end method

.method private readPending()V
    .locals 5
    iget-object v1, p0, Lorg/functorialgames/firststones/dev/Voice;->pending:Ljava/lang/String;
    if-eqz v1, :done
    iget-object v0, p0, Lorg/functorialgames/firststones/dev/Voice;->state:Ljava/lang/String;
    const-string v2, "ready"
    invoke-virtual {v2, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z
    move-result v0
    if-eqz v0, :done
    const/4 v2, 0x0
    iput-object v2, p0, Lorg/functorialgames/firststones/dev/Voice;->pending:Ljava/lang/String;
    iget-boolean v0, p0, Lorg/functorialgames/firststones/dev/Voice;->paused:Z
    if-nez v0, :done
    iget-object v0, p0, Lorg/functorialgames/firststones/dev/Voice;->engine:Landroid/speech/tts/TextToSpeech;
    const/4 v3, 0x0
    const-string v4, "prompt"
    invoke-virtual {v0, v1, v2, v3, v4}, Landroid/speech/tts/TextToSpeech;->speak(Ljava/lang/CharSequence;ILandroid/os/Bundle;Ljava/lang/String;)I
    move-result v0
    if-eqz v0, :done
    invoke-direct {p0}, Lorg/functorialgames/firststones/dev/Voice;->shutdown()V
    :done
    return-void
.end method

.method private static chooseVoice(Landroid/speech/tts/TextToSpeech;)Z
    .locals 4
    # Keep the user's preferred voice if it can speak English offline.
    invoke-virtual {p0}, Landroid/speech/tts/TextToSpeech;->getVoice()Landroid/speech/tts/Voice;
    move-result-object v0
    invoke-static {v0}, Lorg/functorialgames/firststones/dev/Voice;->localEnglish(Landroid/speech/tts/Voice;)Z
    move-result v1
    if-nez v1, :yes
    invoke-virtual {p0}, Landroid/speech/tts/TextToSpeech;->getVoices()Ljava/util/Set;
    move-result-object v0
    if-eqz v0, :no
    invoke-interface {v0}, Ljava/util/Set;->iterator()Ljava/util/Iterator;
    move-result-object v0
    :next
    invoke-interface {v0}, Ljava/util/Iterator;->hasNext()Z
    move-result v1
    if-eqz v1, :no
    invoke-interface {v0}, Ljava/util/Iterator;->next()Ljava/lang/Object;
    move-result-object v1
    check-cast v1, Landroid/speech/tts/Voice;
    invoke-static {v1}, Lorg/functorialgames/firststones/dev/Voice;->localEnglish(Landroid/speech/tts/Voice;)Z
    move-result v2
    if-eqz v2, :next
    invoke-virtual {p0, v1}, Landroid/speech/tts/TextToSpeech;->setVoice(Landroid/speech/tts/Voice;)I
    move-result v2
    if-nez v2, :next
    invoke-virtual {p0}, Landroid/speech/tts/TextToSpeech;->getVoice()Landroid/speech/tts/Voice;
    move-result-object v3
    invoke-static {v3}, Lorg/functorialgames/firststones/dev/Voice;->localEnglish(Landroid/speech/tts/Voice;)Z
    move-result v2
    if-eqz v2, :next
    :yes
    const/4 v0, 0x1
    return v0
    :no
    const/4 v0, 0x0
    return v0
.end method

.method private static localEnglish(Landroid/speech/tts/Voice;)Z
    .locals 2
    if-eqz p0, :no
    invoke-virtual {p0}, Landroid/speech/tts/Voice;->isNetworkConnectionRequired()Z
    move-result v0
    if-nez v0, :no
    invoke-virtual {p0}, Landroid/speech/tts/Voice;->getLocale()Ljava/util/Locale;
    move-result-object v0
    if-eqz v0, :no
    invoke-virtual {v0}, Ljava/util/Locale;->getLanguage()Ljava/lang/String;
    move-result-object v0
    const-string v1, "en"
    invoke-virtual {v1, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z
    move-result v0
    if-eqz v0, :no
    invoke-virtual {p0}, Landroid/speech/tts/Voice;->getFeatures()Ljava/util/Set;
    move-result-object v0
    if-eqz v0, :no
    const-string v1, "notInstalled"
    invoke-interface {v0, v1}, Ljava/util/Set;->contains(Ljava/lang/Object;)Z
    move-result v0
    if-nez v0, :no
    const/4 v0, 0x1
    return v0
    :no
    const/4 v0, 0x0
    return v0
.end method
