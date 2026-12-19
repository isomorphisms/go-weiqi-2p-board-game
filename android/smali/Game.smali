.class public final Lorg/functorialgames/firststones/dev/Game;
.super Landroid/app/Activity;

.field private page:Landroid/webkit/WebView;
.field private voice:Lorg/functorialgames/firststones/dev/Voice;

.method public constructor <init>()V
    .locals 0
    invoke-direct {p0}, Landroid/app/Activity;-><init>()V
    return-void
.end method

.method protected onCreate(Landroid/os/Bundle;)V
    .locals 4
    invoke-super {p0, p1}, Landroid/app/Activity;->onCreate(Landroid/os/Bundle;)V
    invoke-virtual {p0}, Landroid/app/Activity;->getWindow()Landroid/view/Window;
    move-result-object v0
    const v1, 0xff192e32
    invoke-virtual {v0, v1}, Landroid/view/Window;->setStatusBarColor(I)V
    invoke-virtual {v0, v1}, Landroid/view/Window;->setNavigationBarColor(I)V

    new-instance v0, Landroid/webkit/WebView;
    invoke-direct {v0, p0}, Landroid/webkit/WebView;-><init>(Landroid/content/Context;)V
    iput-object v0, p0, Lorg/functorialgames/firststones/dev/Game;->page:Landroid/webkit/WebView;
    invoke-virtual {v0, v1}, Landroid/view/View;->setBackgroundColor(I)V
    invoke-static {v0}, Lorg/functorialgames/firststones/dev/Game;->configureLocalPage(Landroid/webkit/WebView;)V

    new-instance v1, Landroid/os/HandlerThread;
    const-string v2, "First Stones narration"
    invoke-direct {v1, v2}, Landroid/os/HandlerThread;-><init>(Ljava/lang/String;)V
    invoke-virtual {v1}, Ljava/lang/Thread;->start()V
    invoke-virtual {v1}, Landroid/os/HandlerThread;->getLooper()Landroid/os/Looper;
    move-result-object v1
    invoke-virtual {p0}, Landroid/content/Context;->getApplicationContext()Landroid/content/Context;
    move-result-object v2
    new-instance v3, Lorg/functorialgames/firststones/dev/Voice;
    invoke-direct {v3, v1, v2}, Lorg/functorialgames/firststones/dev/Voice;-><init>(Landroid/os/Looper;Landroid/content/Context;)V
    iput-object v3, p0, Lorg/functorialgames/firststones/dev/Game;->voice:Lorg/functorialgames/firststones/dev/Voice;
    const-string v1, "PebbleVoice"
    invoke-virtual {v0, v3, v1}, Landroid/webkit/WebView;->addJavascriptInterface(Ljava/lang/Object;Ljava/lang/String;)V
    invoke-virtual {p0, v0}, Landroid/app/Activity;->setContentView(Landroid/view/View;)V
    const-string v1, "file:///android_asset/index.html"
    invoke-virtual {v0, v1}, Landroid/webkit/WebView;->loadUrl(Ljava/lang/String;)V
    return-void
.end method

.method private static configureLocalPage(Landroid/webkit/WebView;)V
    .locals 3
    new-instance v0, Lorg/functorialgames/firststones/dev/StayHere;
    invoke-direct {v0}, Lorg/functorialgames/firststones/dev/StayHere;-><init>()V
    invoke-virtual {p0, v0}, Landroid/webkit/WebView;->setWebViewClient(Landroid/webkit/WebViewClient;)V
    invoke-virtual {p0}, Landroid/webkit/WebView;->getSettings()Landroid/webkit/WebSettings;
    move-result-object v0
    const/4 v1, 0x0
    const/4 v2, 0x1
    invoke-virtual {v0, v1}, Landroid/webkit/WebSettings;->setAllowFileAccess(Z)V
    invoke-virtual {v0, v1}, Landroid/webkit/WebSettings;->setAllowContentAccess(Z)V
    invoke-virtual {v0, v1}, Landroid/webkit/WebSettings;->setAllowFileAccessFromFileURLs(Z)V
    invoke-virtual {v0, v1}, Landroid/webkit/WebSettings;->setAllowUniversalAccessFromFileURLs(Z)V
    invoke-virtual {v0, v2}, Landroid/webkit/WebSettings;->setBlockNetworkLoads(Z)V
    invoke-virtual {v0, v2}, Landroid/webkit/WebSettings;->setDomStorageEnabled(Z)V
    invoke-virtual {v0, v2}, Landroid/webkit/WebSettings;->setJavaScriptEnabled(Z)V
    return-void
.end method

.method protected onResume()V
    .locals 2
    invoke-super {p0}, Landroid/app/Activity;->onResume()V
    iget-object v0, p0, Lorg/functorialgames/firststones/dev/Game;->voice:Lorg/functorialgames/firststones/dev/Voice;
    const/4 v1, 0x0
    iput-boolean v1, v0, Lorg/functorialgames/firststones/dev/Voice;->paused:Z
    iget-object v0, p0, Lorg/functorialgames/firststones/dev/Game;->page:Landroid/webkit/WebView;
    invoke-virtual {v0}, Landroid/webkit/WebView;->onResume()V
    return-void
.end method

.method protected onPause()V
    .locals 2
    iget-object v0, p0, Lorg/functorialgames/firststones/dev/Game;->voice:Lorg/functorialgames/firststones/dev/Voice;
    const/4 v1, 0x1
    iput-boolean v1, v0, Lorg/functorialgames/firststones/dev/Voice;->paused:Z
    invoke-virtual {v0}, Lorg/functorialgames/firststones/dev/Voice;->stop()V
    iget-object v0, p0, Lorg/functorialgames/firststones/dev/Game;->page:Landroid/webkit/WebView;
    invoke-virtual {v0}, Landroid/webkit/WebView;->onPause()V
    invoke-super {p0}, Landroid/app/Activity;->onPause()V
    return-void
.end method

.method protected onDestroy()V
    .locals 2
    iget-object v0, p0, Lorg/functorialgames/firststones/dev/Game;->page:Landroid/webkit/WebView;
    const-string v1, "PebbleVoice"
    invoke-virtual {v0, v1}, Landroid/webkit/WebView;->removeJavascriptInterface(Ljava/lang/String;)V
    invoke-virtual {v0}, Landroid/view/View;->getParent()Landroid/view/ViewParent;
    move-result-object v1
    if-eqz v1, :detached
    check-cast v1, Landroid/view/ViewGroup;
    invoke-virtual {v1, v0}, Landroid/view/ViewGroup;->removeView(Landroid/view/View;)V
    :detached
    invoke-virtual {v0}, Landroid/webkit/WebView;->destroy()V
    iget-object v0, p0, Lorg/functorialgames/firststones/dev/Game;->voice:Lorg/functorialgames/firststones/dev/Voice;
    invoke-virtual {v0}, Lorg/functorialgames/firststones/dev/Voice;->release()V
    invoke-super {p0}, Landroid/app/Activity;->onDestroy()V
    return-void
.end method
