package com.zhangzhong.city;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.ContentValues;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.View;
import android.view.WindowManager;
import android.webkit.*;
import org.json.JSONObject;
import java.io.*;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLDecoder;
import java.security.*;
import java.security.spec.X509EncodedKeySpec;
import java.util.*;
import java.util.regex.*;
import java.util.zip.*;

/* 掌中之城：全屏横屏的壳。整个游戏和素材都在安装包里，没网也能玩。
   打开以后悄悄看一眼有没有新版；有就下载好、验过签名，下次打开时换上。 */
public class MainActivity extends Activity {
    private static final String BASE = "https://appassets.androidplatform.net/";
    /* 先问自己的服务器，连不上再问 GitHub */
    private static final String[] SRC = {"http://121.196.233.2:8088/", "https://dushixiaozhen.github.io/tianji-xiaocheng/zz/"};
    private static final String PUB = "MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAtpXw2hOR4A6CPyUKE7ch5Dt47DqMoQev9W5M18iJlu4mQoKckUXAcTomjQbs8sYNxqc6dfcGdi/dXKX9zRyCXax8tBHy3EvPBDDkw7Ox9FAngxghD70XTwx5DfwIaqneCqKZcXrcTsosCxzl0WFnpdXJY23g7jztAG6VjwrK7RZOylDXsxP4DFI14kbrNlwIa4RQnR7w29mFa+dlqD0nuYscRaHBcJv4svCJMeB+LlSEVLEgcFeNQbRYXeI9YkxVvO2hUjcf2+3dqjSpnn4FzUK6Ay0zvLwisjnuUAsxe9rlKRMqaQTzsYElpAXCIOAGyYBovrchEFlyARwFz6jUAQIDAQAB";
    private WebView web;
    private File dir;
    private SharedPreferences sp;
    private ValueCallback<Uri[]> pick;

    private static String mime(String p) {
        String q = p.toLowerCase(Locale.ROOT);
        if (q.endsWith(".html")) return "text/html";
        if (q.endsWith(".js")) return "application/javascript";
        if (q.endsWith(".json")) return "application/json";
        if (q.endsWith(".png")) return "image/png";
        if (q.endsWith(".jpg")) return "image/jpeg";
        if (q.endsWith(".webp")) return "image/webp";
        if (q.endsWith(".glb")) return "model/gltf-binary";
        if (q.endsWith(".txt")) return "text/plain";
        return "application/octet-stream";
    }

    private WebResourceResponse open(String rel) {
        Map<String, String> h = new HashMap<>();
        h.put("Cache-Control", "no-cache");
        h.put("Access-Control-Allow-Origin", "*");
        try {
            rel = URLDecoder.decode(rel, "UTF-8");
            if (rel.isEmpty()) rel = "index.html";
            if (rel.contains("..")) throw new IOException();
            InputStream in = null;
            if (dir != null) { File f = new File(dir, rel); if (f.isFile()) in = new BufferedInputStream(new FileInputStream(f), 65536); }
            if (in == null) in = getAssets().open("www/" + rel, android.content.res.AssetManager.ACCESS_STREAMING);
            String m = mime(rel);
            return new WebResourceResponse(m, m.startsWith("text") || m.contains("javascript") || m.contains("json") ? "utf-8" : null, 200, "OK", h, in);
        } catch (Exception e) {
            return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", h, new ByteArrayInputStream(new byte[0]));
        }
    }

    private int builtIn() {
        try (InputStream in = getAssets().open("www/bundle.json")) { return new JSONObject(new String(all(in), "UTF-8")).getInt("code"); } catch (Exception e) { return 0; }
    }

    private static byte[] all(InputStream in) throws IOException {
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        byte[] b = new byte[65536];
        int n;
        while ((n = in.read(b)) > 0) { o.write(b, 0, n); if (o.size() > 80000000) throw new IOException("big"); }
        return o.toByteArray();
    }

    private static void wipe(File f) {
        File[] l = f.listFiles();
        if (l != null) for (File x : l) wipe(x);
        f.delete();
    }

    /* 选用哪一份游戏：装好的新版，或者安装包里自带的 */
    private int choose() {
        int in = builtIn(), c = sp.getInt("code", 0);
        File d = new File(getFilesDir(), "g" + c);
        /* 新版连着两次没能打开，就退回安装包里的 */
        if (c > in && sp.getInt("bad", 0) < 2 && new File(d, "index.html").isFile()) { dir = d; return c; }
        dir = null;
        File[] l = getFilesDir().listFiles();
        if (l != null) for (File f : l) if (f.getName().matches("g\\d+")) wipe(f);
        if (c != 0) sp.edit().remove("code").putInt("skip", c).putInt("bad", 0).apply();
        return in;
    }

    private static byte[] get(String u) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(u).openConnection();
        c.setConnectTimeout(8000);
        c.setReadTimeout(20000);
        c.setUseCaches(false);
        try {
            if (c.getResponseCode() != 200) throw new IOException("http");
            try (InputStream in = c.getInputStream()) { return all(in); }
        } finally { c.disconnect(); }
    }

    private void update(final int cur) {
        new Thread(() -> {
            for (String s : SRC) {
                try {
                    JSONObject v = new JSONObject(new String(get(s + "game/ver.json?t=" + System.currentTimeMillis()), "UTF-8"));
                    final int apk = v.optInt("apk", 0);
                    if (apk > getPackageManager().getPackageInfo(getPackageName(), 0).versionCode && sp.getInt("askapk", 0) != apk) {
                        final String home = s;
                        runOnUiThread(() -> {
                            if (isFinishing()) return;
                            sp.edit().putInt("askapk", apk).apply();
                            new AlertDialog.Builder(this).setTitle("有新的安装包").setMessage("加了新素材，要重新下载安装。直接装上就行，城市不会丢。")
                                .setPositiveButton("去下载", (d, w) -> { try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(home))); } catch (Exception e) { } })
                                .setNegativeButton("以后再说", null).show();
                        });
                    }
                    int code = v.getInt("code");
                    if (code <= cur || code == sp.getInt("skip", 0) || code <= sp.getInt("code", 0) || v.optInt("minapk", 0) > getPackageManager().getPackageInfo(getPackageName(), 0).versionCode) return;
                    String sha = v.getString("sha");
                    Signature sg = Signature.getInstance("SHA256withRSA");
                    sg.initVerify(KeyFactory.getInstance("RSA").generatePublic(new X509EncodedKeySpec(Base64.decode(PUB, Base64.DEFAULT))));
                    sg.update((code + ":" + sha).getBytes("UTF-8"));
                    if (!sg.verify(Base64.decode(v.getString("sig"), Base64.DEFAULT))) continue;
                    byte[] z = get(s + "game/game.zip?c=" + code);
                    StringBuilder h = new StringBuilder();
                    for (byte b : MessageDigest.getInstance("SHA-256").digest(z)) h.append(String.format("%02x", b));
                    if (!h.toString().equals(sha)) continue;
                    File d = new File(getFilesDir(), "g" + code);
                    wipe(d);
                    try (ZipInputStream in = new ZipInputStream(new ByteArrayInputStream(z))) {
                        ZipEntry e;
                        while ((e = in.getNextEntry()) != null) {
                            File f = new File(d, e.getName());
                            if (!f.getCanonicalPath().startsWith(d.getCanonicalPath() + File.separator)) throw new IOException("path");
                            if (e.isDirectory()) continue;
                            f.getParentFile().mkdirs();
                            try (FileOutputStream o = new FileOutputStream(f)) { byte[] b = new byte[65536]; int n; while ((n = in.read(b)) > 0) o.write(b, 0, n); }
                        }
                    }
                    sp.edit().putInt("code", code).putInt("bad", 0).commit();
                    runOnUiThread(() -> web.evaluateJavascript("window.__appNew&&__appNew(" + JSONObject.quote(v.optString("v")) + ")", null));
                    return;
                } catch (Exception e) { /* 这个地址不通，换下一个 */ }
            }
        }).start();
    }

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON | WindowManager.LayoutParams.FLAG_FULLSCREEN);
        if (Build.VERSION.SDK_INT >= 28) getWindow().getAttributes().layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
        sp = getSharedPreferences("app", MODE_PRIVATE);
        final int cur = choose();
        if (dir != null) sp.edit().putInt("bad", sp.getInt("bad", 0) + 1).commit();
        try { web = new WebView(this); } catch (Exception e) {
            new AlertDialog.Builder(this).setMessage("手机缺少「Android System WebView」，装好或者更新它以后再打开。").setPositiveButton("知道了", (d, w) -> finish()).show();
            return;
        }
        web.setBackgroundColor(0xFF3AA6F2);
        setContentView(web);
        WebSettings s = web.getSettings();
        Matcher m = Pattern.compile("Chrome/(\\d+)").matcher(s.getUserAgentString());
        if (m.find() && Integer.parseInt(m.group(1)) < 80)
            new AlertDialog.Builder(this).setTitle("系统组件太旧").setMessage("手机里的「Android System WebView」太旧，游戏可能打不开。请到应用商店搜索并更新它。").setPositiveButton("知道了", null).show();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);
        s.setUserAgentString(s.getUserAgentString() + " TianjiApp/2");
        web.addJavascriptInterface(new Bridge(), "TianjiApp");
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (pick != null) pick.onReceiveValue(null);
                pick = cb;
                try {
                    Intent i = new Intent(Intent.ACTION_GET_CONTENT);
                    i.addCategory(Intent.CATEGORY_OPENABLE);
                    boolean img = p.getAcceptTypes() != null && p.getAcceptTypes().length > 0 && p.getAcceptTypes()[0].startsWith("image");
                    i.setType(img ? "image/*" : "*/*");
                    startActivityForResult(Intent.createChooser(i, "选一个文件"), 7);
                } catch (ActivityNotFoundException e) { pick = null; return false; }
                return true;
            }
        });
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest q) {
                String u = q.getUrl().toString();
                if (!u.startsWith(BASE)) return null;
                String r = u.substring(BASE.length());
                int k = r.indexOf('?');
                if (k >= 0) r = r.substring(0, k);
                k = r.indexOf('#');
                if (k >= 0) r = r.substring(0, k);
                return open(r);
            }
            /* 只在自己的游戏里待着；别的网址交给浏览器 */
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest q) {
                if (q.getUrl().toString().startsWith(BASE)) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, q.getUrl())); } catch (Exception e) { }
                return true;
            }
            @Override
            public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
                /* 手机内存不够，画面进程被系统关了：重新打开，不要整个闪退 */
                if (Build.VERSION.SDK_INT >= 26) { web.destroy(); recreate(); return true; }
                return false;
            }
        });
        /* 全屏时键盘会盖住下面：量一下键盘多高，告诉页面让开 */
        final View root = getWindow().getDecorView();
        final int[] last = {0};
        root.getViewTreeObserver().addOnGlobalLayoutListener(() -> {
            android.graphics.Rect r = new android.graphics.Rect();
            root.getWindowVisibleDisplayFrame(r);
            int h = Math.max(0, root.getHeight() - r.bottom);
            if (h == last[0]) return;
            last[0] = h;
            float d = getResources().getDisplayMetrics().density;
            web.evaluateJavascript("window.__kb&&__kb(" + Math.round(h / d) + ")", null);
            if (h == 0) bars();
        });
        web.loadUrl(BASE + "index.html?app=1");
        bars();
        web.postDelayed(() -> update(cur), 6000);
    }

    @Override
    protected void onActivityResult(int r, int c, Intent d) {
        super.onActivityResult(r, c, d);
        if (r == 7 && pick != null) { pick.onReceiveValue(c == RESULT_OK && d != null && d.getData() != null ? new Uri[]{d.getData()} : null); pick = null; }
    }

    private void bars() {
        if (web != null) web.setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN);
    }

    @Override
    public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) bars(); }
    @Override
    protected void onPause() { super.onPause(); if (web != null) web.onPause(); }
    @Override
    protected void onResume() { super.onResume(); if (web != null) web.onResume(); bars(); }
    @Override
    protected void onDestroy() { if (web != null) web.destroy(); super.onDestroy(); }

    @Override
    public void onBackPressed() {
        if (web == null) { finish(); return; }
        web.evaluateJavascript("(window.__back&&__back())?1:0", r -> {
            if ("1".equals(r) || isFinishing()) return;
            new AlertDialog.Builder(this).setMessage("退出掌中之城？城市已经自动保存。").setPositiveButton("退出", (d, w) -> finish()).setNegativeButton("继续玩", null).show();
        });
    }

    private class Bridge {
        /* 游戏真的打开了，才算这个版本是好的 */
        @JavascriptInterface
        public void ready() { sp.edit().putInt("bad", 0).apply(); }

        /* 把存档、作品写成文件，用系统的「分享」发出去 */
        @JavascriptInterface
        public String shareFile(String name, String text) {
            try { return send(name, text.getBytes("UTF-8"), "text/plain"); } catch (Exception e) { return "err:" + e.getMessage(); }
        }

        private String send(String name, byte[] b, String type) throws IOException {
            name = name == null ? "city.txt" : name.replaceAll("[\\\\/:*?\"<>|\\s]+", "-");
            if (name.contains("..") || name.isEmpty()) name = "city.txt";
            File d = new File(getCacheDir(), "share");
            d.mkdirs();
            File[] l = d.listFiles();
            if (l != null) for (File f : l) if (System.currentTimeMillis() - f.lastModified() > 86400000L) f.delete();
            try (FileOutputStream o = new FileOutputStream(new File(d, name))) { o.write(b); }
            final Uri u = Uri.parse("content://com.zhangzhong.city.share/" + Uri.encode(name));
            runOnUiThread(() -> {
                Intent i = new Intent(Intent.ACTION_SEND);
                i.setType(type);
                i.putExtra(Intent.EXTRA_STREAM, u);
                i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                try { startActivity(Intent.createChooser(i, "发到哪里")); } catch (Exception e) { }
            });
            return "ok";
        }

        /* 拍照：存进相册；老手机走「分享」 */
        @JavascriptInterface
        public String savePic(String name, String data) {
            try {
                byte[] b = Base64.decode(data.substring(data.indexOf(',') + 1), Base64.DEFAULT);
                if (Build.VERSION.SDK_INT < 29) return send(name.endsWith(".png") ? name : name + ".png", b, "image/png");
                ContentValues v = new ContentValues();
                v.put(MediaStore.Images.Media.DISPLAY_NAME, name);
                v.put(MediaStore.Images.Media.MIME_TYPE, "image/png");
                v.put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/掌中之城");
                Uri u = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, v);
                try (OutputStream o = getContentResolver().openOutputStream(u)) { o.write(b); }
                return "saved";
            } catch (Exception e) { return "err:" + e.getMessage(); }
        }
    }
}
