package com.tianji.city;

import android.app.Activity;
import android.app.AlertDialog;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.content.Context;
import android.net.ConnectivityManager;
import android.net.NetworkInfo;
import android.webkit.WebResourceResponse;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.JavascriptInterface;
import android.content.Intent;
import android.net.Uri;
import java.io.File;
import java.io.FileOutputStream;

/* 天际小城：全屏横屏的壳。模型、贴图、three.js 都装在安装包里，直接从手机里读（打开快、不费流量）；
   游戏代码有网时用网上最新的，没网时用安装包里的，没网也能玩。存档跟以前同一个地址，不会丢。 */
public class MainActivity extends Activity {
    private WebView web;
    private volatile boolean forceLocal = false;
    private static final String BASE = "https://dushixiaozhen.github.io/tianji-xiaocheng/";
    private static final String CDN3 = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";

    private boolean online() {
        try {
            ConnectivityManager cm = (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
            NetworkInfo ni = cm == null ? null : cm.getActiveNetworkInfo();
            return ni != null && ni.isConnected();
        } catch (Exception e) { return true; }
    }

    private static String mime(String p) {
        String q = p.toLowerCase();
        if (q.endsWith(".html") || q.endsWith("/") || q.isEmpty()) return "text/html";
        if (q.endsWith(".js")) return "application/javascript";
        if (q.endsWith(".json")) return "application/json";
        if (q.endsWith(".png")) return "image/png";
        if (q.endsWith(".jpg") || q.endsWith(".jpeg")) return "image/jpeg";
        if (q.endsWith(".webp")) return "image/webp";
        if (q.endsWith(".glb")) return "model/gltf-binary";
        if (q.endsWith(".gltf")) return "model/gltf+json";
        if (q.endsWith(".css")) return "text/css";
        return "application/octet-stream";
    }

    /* 装在安装包里的固定素材：一直从手机里读 */
    private static boolean isStatic(String rel) {
        String q = rel.toLowerCase();
        return q.startsWith("models/") || q.equals("three.min.js") || q.equals("gltfloader.js")
            || q.endsWith(".glb") || q.endsWith(".png") || q.endsWith(".jpg") || q.endsWith(".jpeg") || q.endsWith(".webp") || q.endsWith(".bin");
    }

    private WebResourceResponse fromAssets(String rel) {
        try {
            if (rel.isEmpty() || rel.endsWith("/")) rel = rel + "index.html";
            InputStream in = getAssets().open("www/" + rel);
            Map<String, String> h = new HashMap<>();
            h.put("Access-Control-Allow-Origin", "*");
            h.put("Cache-Control", "no-cache");
            return new WebResourceResponse(mime(rel), mime(rel).startsWith("text") || mime(rel).contains("javascript") ? "utf-8" : null, 200, "OK", h, in);
        } catch (Exception e) { return null; }
    }

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON | WindowManager.LayoutParams.FLAG_FULLSCREEN);
        if (Build.VERSION.SDK_INT >= 28) {
            getWindow().getAttributes().layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
        }
        web = new WebView(this);
        setContentView(web);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100); // 不跟着手机的“大字体”设置放大，界面按设计大小显示
        s.setCacheMode(WebSettings.LOAD_DEFAULT);
        s.setUserAgentString(s.getUserAgentString() + " TianjiApp/1");
        web.setWebChromeClient(new WebChromeClient());
        web.addJavascriptInterface(new Bridge(), "TianjiApp");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest req) {
                String u = req.getUrl().toString();
                if (u.startsWith(CDN3)) return fromAssets("three.min.js");
                if (!u.startsWith(BASE)) return null;
                String rel = u.substring(BASE.length());
                int k = rel.indexOf('?'); if (k >= 0) rel = rel.substring(0, k);
                k = rel.indexOf('#'); if (k >= 0) rel = rel.substring(0, k);
                if (rel.startsWith("api/")) return null;
                try { rel = java.net.URLDecoder.decode(rel, "UTF-8"); } catch (Exception e) { }
                if (forceLocal || isStatic(rel) || !online()) return fromAssets(rel);
                return null;
            }

            @Override
            public void onReceivedError(WebView v, WebResourceRequest req, WebResourceError err) {
                if (req.isForMainFrame() && !forceLocal) {
                    /* 网上那份打不开（网不好）：改用安装包里的那份 */
                    forceLocal = true;
                    v.loadUrl(getString(R.string.game_url));
                }
            }
        });
        if (saved != null) web.restoreState(saved); else web.loadUrl(getString(R.string.game_url));
        hideBars();
    }

    private void hideBars() {
        web.setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN
            | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
            | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN);
    }

    @Override
    public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) hideBars(); }

    @Override
    protected void onSaveInstanceState(Bundle out) { super.onSaveInstanceState(out); web.saveState(out); }

    @Override
    protected void onPause() { super.onPause(); web.onPause(); }

    @Override
    protected void onResume() { super.onResume(); web.onResume(); hideBars(); }

    @Override
    public void onBackPressed() {
        new AlertDialog.Builder(this).setMessage("退出天际小城？城市已经自动保存。")
            .setPositiveButton("退出", (d, w) -> finish())
            .setNegativeButton("继续玩", null).show();
    }

    /* 把城市存档写成文件，用系统的"分享"发给微信、Claude 等（文本太长直接粘贴会把微信卡死） */
    private class Bridge {
        @JavascriptInterface
        public String shareFile(String name, String text) {
            try {
                if (name == null || name.contains("/") || name.contains("..")) name = "tianji-city.txt";
                File dir = new File(getCacheDir(), "share");
                dir.mkdirs();
                File[] old = dir.listFiles();
                if (old != null) for (File f : old) if (System.currentTimeMillis() - f.lastModified() > 86400000L) f.delete();
                File f = new File(dir, name);
                FileOutputStream o = new FileOutputStream(f);
                o.write(text.getBytes("UTF-8"));
                o.close();
                final Uri u = Uri.parse("content://com.tianji.city.files/" + Uri.encode(name));
                runOnUiThread(() -> {
                    Intent i = new Intent(Intent.ACTION_SEND);
                    i.setType("text/plain");
                    i.putExtra(Intent.EXTRA_STREAM, u);
                    i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    try { startActivity(Intent.createChooser(i, "发给 Claude 或者微信")); } catch (Exception e) { }
                });
                return "ok";
            } catch (Exception e) { return "err:" + e.getMessage(); }
        }
    }
}
