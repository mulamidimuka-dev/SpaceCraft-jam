package com.bgs.odyssea;
import android.webkit.*;
public class M extends android.app.Activity{
protected void onCreate(android.os.Bundle b){super.onCreate(b);getWindow().addFlags(128);getWindow().getDecorView().setSystemUiVisibility(5894);
WebView w=new WebView(this);w.getSettings().setJavaScriptEnabled(true);w.getSettings().setMediaPlaybackRequiresUserGesture(false);
w.setWebViewClient(new WebViewClient(){public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){
try{String p=r.getUrl().getPath().substring(1);return new WebResourceResponse(p.endsWith(".html")?"text/html":p.endsWith(".js")?"application/javascript":"application/octet-stream",null,getAssets().open(p));}catch(Exception e){return null;}}});
w.loadUrl("https://app.local/index.html");setContentView(w);}}
