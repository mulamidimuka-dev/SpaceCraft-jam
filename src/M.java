package com.bgs.odyssea;
public class M extends android.app.Activity{
protected void onCreate(android.os.Bundle b){super.onCreate(b);
getWindow().addFlags(128);getWindow().getDecorView().setSystemUiVisibility(5894);
android.webkit.WebView w=new android.webkit.WebView(this);
w.getSettings().setJavaScriptEnabled(true);
w.getSettings().setMediaPlaybackRequiresUserGesture(false);
w.loadUrl("file:///android_asset/index.html");setContentView(w);}}
