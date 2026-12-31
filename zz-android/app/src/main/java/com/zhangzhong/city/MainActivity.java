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
import android.os.Handler;
import android.os.Looper;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.*;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;
import org.json.JSONArray;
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
   打开时先看一眼有没有新版：有就等它下好、验过签名、换上再进；没网、下不动、或者自己点了「先玩老版」才进旧版。
   新素材做成小包（packs.json），只下多出来的那部分，不用重装。 */
public class MainActivity extends Activity {
    private static final String BASE = "https://appassets.androidplatform.net/";
    /* 先问自己的服务器，连不上再问 GitHub */
    private static final String[] SRC = {"http://121.196.233.2:8088/", "https://dushixiaozhen.github.io/tianji-xiaocheng/zz/"};
    private static final String PUB = "MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAtpXw2hOR4A6CPyUKE7ch5Dt47DqMoQev9W5M18iJlu4mQoKckUXAcTomjQbs8sYNxqc6dfcGdi/dXKX9zRyCXax8tBHy3EvPBDDkw7Ox9FAngxghD70XTwx5DfwIaqneCqKZcXrcTsosCxzl0WFnpdXJY23g7jztAG6VjwrK7RZOylDXsxP4DFI14kbrNlwIa4RQnR7w29mFa+dlqD0nuYscRaHBcJv4svCJMeB+LlSEVLEgcFeNQbRYXeI9YkxVvO2hUjcf2+3dqjSpnn4FzUK6Ay0zvLwisjnuUAsxe9rlKRMqaQTzsYElpAXCIOAGyYBovrchEFlyARwFz6jUAQIDAQAB";
    private WebView web;
    private File dir;
    private final List<File> packs = new ArrayList<>();
    private TextView tip, old;
    private View cover;
    private boolean started;
    private volatile long lastByte;
    private volatile boolean loading;
    private static final java.util.concurrent.atomic.AtomicBoolean BUSY = new java.util.concurrent.atomic.AtomicBoolean();
    private final Handler ui = new Handler(Looper.getMainLooper());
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
            if (in == null) for (File k : packs) { File f = new File(k, rel); if (f.isFile()) { in = new BufferedInputStream(new FileInputStream(f), 65536); break; } }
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

    private static JSONArray packList(File d) {
        try (InputStream in = new FileInputStream(new File(d, "packs.json"))) { return new JSONArray(new String(all(in), "UTF-8")); } catch (Exception e) { return new JSONArray(); }
    }

    private File packDir(String sha) { return new File(getFilesDir(), "p" + sha.substring(0, 24)); }

    /* 选用哪一份游戏：装好的新版，或者安装包里自带的 */
    private int choose() {
        int in = builtIn(), c = sp.getInt("code", 0);
        File d = new File(getFilesDir(), "g" + c);
        packs.clear();
        dir = null;
        /* 新版连着两次没能打开，就退回安装包里的 */
        if (c > in && sp.getInt("bad", 0) < 2 && new File(d, "index.html").isFile()) {
            dir = d;
            JSONArray l = packList(d);
            for (int i = l.length() - 1; i >= 0; i--) { File k = packDir(l.optJSONObject(i).optString("sha")); if (k.isDirectory()) packs.add(k); }
        } else if (c != 0) sp.edit().remove("code").putInt("skip", c).putInt("bad", 0).commit();
        /* 用不着的旧版删掉，不占手机地方；正在下的（t 开头）不动 */
        File[] l = getFilesDir().listFiles();
        if (l != null && !loading) for (File f : l) if (f.getName().matches("g\\d+") && !f.equals(dir) || dir != null && f.getName().matches("p[0-9a-f]{24}") && !packs.contains(f)) wipe(f);
        return dir != null ? c : in;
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

    private interface Got { void on(int n); }

    /* 下到文件里，边下边算指纹 */
    private static String save(String u, File f, Got g) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL(u).openConnection();
        c.setConnectTimeout(8000);
        c.setReadTimeout(20000);
        c.setUseCaches(false);
        MessageDigest m = MessageDigest.getInstance("SHA-256");
        try {
            if (c.getResponseCode() != 200) throw new IOException("http");
            try (InputStream in = c.getInputStream(); FileOutputStream o = new FileOutputStream(f)) {
                byte[] b = new byte[65536];
                int n;
                while ((n = in.read(b)) > 0) { o.write(b, 0, n); m.update(b, 0, n); g.on(n); }
            }
        } finally { c.disconnect(); }
        StringBuilder h = new StringBuilder();
        for (byte b : m.digest()) h.append(String.format("%02x", b));
        return h.toString();
    }

    private static void unzip(File z, File d) throws IOException {
        wipe(d);
        d.mkdirs();
        String root = d.getCanonicalPath() + File.separator;
        try (ZipInputStream in = new ZipInputStream(new BufferedInputStream(new FileInputStream(z)))) {
            ZipEntry e;
            while ((e = in.getNextEntry()) != null) {
                File f = new File(d, e.getName());
                if (!f.getCanonicalPath().startsWith(root)) throw new IOException("path");
                if (e.isDirectory()) continue;
                f.getParentFile().mkdirs();
                try (FileOutputStream o = new FileOutputStream(f)) { byte[] b = new byte[65536]; int n; while ((n = in.read(b)) > 0) o.write(b, 0, n); }
            }
        }
    }

    private void say(final String t) { ui.post(() -> { if (tip != null) tip.setText(t); }); }

    /* 有新版就下好。返回 true：装好了，可以换 */
    private boolean update(final int cur) {
        int again = 0;
        for (int si = 0; si < SRC.length; si++) {
            boolean mid = false;
            String s = SRC[si];
            File z = new File(getFilesDir(), "t.zip"), t = new File(getFilesDir(), "t.dir");
            try {
                JSONObject v = new JSONObject(new String(get(s + "game/ver.json?t=" + System.currentTimeMillis()), "UTF-8"));
                final int apk = v.optInt("apk", 0), mine = getPackageManager().getPackageInfo(getPackageName(), 0).versionCode;
                if (apk > mine && (sp.getInt("askapk", 0) != apk || System.currentTimeMillis() - sp.getLong("askat", 0) > 86400000L)) {
                    final String home = s;
                    ui.post(() -> askApk(home, apk));
                }
                int code = v.getInt("code");
                if (code <= cur || code == sp.getInt("skip", 0) || v.optInt("minapk", 0) > mine) return false;
                /* 版本号就是出版的时间（分钟），比现在还晚的不认 */
                if (code > System.currentTimeMillis() / 60000 + 1440) continue;
                String sha = v.getString("sha");
                Signature sg = Signature.getInstance("SHA256withRSA");
                sg.initVerify(KeyFactory.getInstance("RSA").generatePublic(new X509EncodedKeySpec(Base64.decode(PUB, Base64.DEFAULT))));
                sg.update((code + ":" + sha).getBytes("UTF-8"));
                if (!sg.verify(Base64.decode(v.getString("sig"), Base64.DEFAULT))) continue;
                lastByte = System.currentTimeMillis();
                loading = mid = true;
                final long[] n = {0, Math.max(1, v.optLong("n", 1))};
                Got g = k -> { n[0] += k; lastByte = System.currentTimeMillis(); say("正在更新 " + Math.min(99, n[0] * 100 / n[1]) + "%"); };
                if (!save(s + "game/game.zip?c=" + code, z, g).equals(sha)) throw new IOException("sha");
                unzip(z, t);
                /* 素材包：清单在 game.zip 里，跟着签名走；手机里已经有的不再下 */
                JSONArray l = packList(t);
                long need = 0;
                for (int i = 0; i < l.length(); i++) if (!packDir(l.getJSONObject(i).getString("sha")).isDirectory()) need += l.getJSONObject(i).optLong("n", 0);
                n[0] = 0;
                n[1] = Math.max(1, need);
                boolean ok = true;
                for (int i = 0; i < l.length() && ok; i++) {
                    JSONObject o = l.getJSONObject(i);
                    String h = o.getString("sha"), f = o.getString("f");
                    if (!h.matches("[0-9a-f]{64}") || !f.matches("[\\w-]+\\.zip")) { ok = false; break; }
                    if (packDir(h).isDirectory()) continue;
                    File pz = new File(getFilesDir(), "tp.zip"), pd = new File(getFilesDir(), "tp.dir");
                    if (!save(s + "game/" + f + "?c=" + h.substring(0, 8), pz, g).equals(h)) { ok = false; break; }
                    unzip(pz, pd);
                    pz.delete();
                    if (!pd.renameTo(packDir(h))) ok = false;
                }
                if (!ok) throw new IOException("pack");
                File d = new File(getFilesDir(), "g" + code);
                wipe(d);
                if (!t.renameTo(d)) continue;
                sp.edit().putInt("code", code).putInt("bad", 0).commit();
                final String nv = v.optString("v");
                ui.post(() -> { if (started && web != null) web.evaluateJavascript("window.__appNew&&__appNew(" + JSONObject.quote(nv) + ")", null); });
                return true;
            } catch (Exception e) { /* 下到一半断了：同一个地址再来两次；不通就换下一个 */ if (mid && again++ < 2) { si--; try { Thread.sleep(800); } catch (InterruptedException x) { } } } finally { z.delete(); wipe(t); }
        }
        return false;
    }

    /* ---------- 安装包也自己更新：在 App 里下好，直接弹出安装 ---------- */
    private void askApk(final String home, final int apk) {
        if (isFinishing()) return;
        sp.edit().putInt("askapk", apk).putLong("askat", System.currentTimeMillis()).apply();
        new AlertDialog.Builder(this).setTitle("App 有新版").setMessage("点「现在更新」，下好会自动弹出安装。城市和账号都不会丢。")
            .setPositiveButton("现在更新", (d, w) -> getApk(home, apk)).setNegativeButton("以后再说", null).show();
    }

    private File apkFile() { File d = new File(getCacheDir(), "share"); d.mkdirs(); return new File(d, "zhangzhong.apk"); }

    /* 真的是我们的安装包，而且比现在新。签名由手机系统在安装时核对，不对装不上 */
    private boolean goodApk(File f, int apk) {
        try {
            android.content.pm.PackageInfo i = getPackageManager().getPackageArchiveInfo(f.getPath(), 0);
            return i != null && getPackageName().equals(i.packageName) && i.versionCode >= apk;
        } catch (Exception e) { return false; }
    }

    private void getApk(final String home, final int apk) {
        final AlertDialog a = new AlertDialog.Builder(this).setTitle("正在下载新版").setMessage("0 MB").setCancelable(false)
            .setNegativeButton("后台下，接着玩", null).show();
        new Thread(() -> {
            File f = apkFile();
            boolean ok = goodApk(f, apk);
            for (int k = 0; k < 3 && !ok; k++) try {
                final long[] n = {0, 0};
                save(home + "app/zhangzhong.apk?c=" + apk, f, q -> {
                    n[0] += q;
                    if (n[0] - n[1] < 500000) return;
                    n[1] = n[0];
                    ui.post(() -> { if (a.isShowing()) a.setMessage(n[0] / 1048576 + " MB"); });
                });
                ok = goodApk(f, apk);
            } catch (Exception e) { /* 断了再来一次 */ }
            final boolean good = ok;
            ui.post(() -> {
                try { if (a.isShowing()) a.dismiss(); } catch (Exception e) { }
                if (isFinishing()) return;
                if (good) { install(); return; }
                new AlertDialog.Builder(this).setMessage("没下好，可能是网不稳。").setPositiveButton("再试一次", (d, w) -> getApk(home, apk))
                    .setNeutralButton("用浏览器下", (d, w) -> { try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(home))); } catch (Exception e) { } })
                    .setNegativeButton("以后再说", null).show();
            });
        }).start();
    }

    private void install() {
        try {
            Intent i = new Intent(Intent.ACTION_VIEW);
            i.setDataAndType(Uri.parse("content://com.zhangzhong.city.share/zhangzhong.apk"), "application/vnd.android.package-archive");
            i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(i);
        } catch (Exception e) { new AlertDialog.Builder(this).setMessage("手机没让打开安装，请到主页下载安装。").setPositiveButton("知道了", null).show(); }
    }

    /* 离开一会儿再回来：也看一眼有没有新版，悄悄下好，游戏里会有个按钮，点了就换上 */
    private int curCode;
    private long away;
    private void again() {
        if (!started || away == 0 || System.currentTimeMillis() - away < 1200000L) return;
        away = 0;
        new Thread(() -> {
            if (BUSY.compareAndSet(false, true)) try { update(Math.max(curCode, sp.getInt("code", 0))); } finally { BUSY.set(false); loading = false; }
        }).start();
    }

    /* 进游戏。只会进一次 */
    private void go() {
        if (started || isFinishing() || web == null) return;
        started = true;
        curCode = choose();
        if (dir != null) sp.edit().putInt("bad", sp.getInt("bad", 0) + 1).commit();
        if (tip != null) tip.setText("");
        web.loadUrl(BASE + "index.html?app=1" + why());
        web.postDelayed(this::uncover, 700);
    }

    private void uncover() {
        final View c = cover;
        cover = null;
        if (c != null && c.getParent() != null) c.animate().alpha(0).setDuration(250).withEndAction(() -> { if (c.getParent() != null) ((ViewGroup) c.getParent()).removeView(c); }).start();
    }

    private View makeCover() {
        float d = getResources().getDisplayMetrics().density;
        LinearLayout b = new LinearLayout(this);
        b.setOrientation(LinearLayout.VERTICAL);
        b.setGravity(Gravity.CENTER);
        b.setBackgroundColor(0xFF3AA6F2);
        b.setClickable(true);
        ImageView i = new ImageView(this);
        i.setImageResource(R.mipmap.ic_launcher);
        b.addView(i, new LinearLayout.LayoutParams((int) (96 * d), (int) (96 * d)));
        tip = new TextView(this);
        tip.setTextColor(0xFFFFFFFF);
        tip.setTextSize(16);
        tip.setGravity(Gravity.CENTER);
        tip.setPadding(0, (int) (18 * d), 0, 0);
        tip.setMinWidth((int) (240 * d));
        b.addView(tip);
        old = new TextView(this);
        old.setText("先玩老版");
        old.setTextColor(0xFFFFFFFF);
        old.setTextSize(15);
        old.setGravity(Gravity.CENTER);
        old.setPadding((int) (22 * d), (int) (11 * d), (int) (22 * d), (int) (11 * d));
        android.graphics.drawable.GradientDrawable g = new android.graphics.drawable.GradientDrawable();
        g.setColor(0x33000000);
        g.setCornerRadius(10 * d);
        old.setBackground(g);
        old.setVisibility(View.INVISIBLE);
        old.setOnClickListener(v -> go());
        LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(-2, -2);
        p.topMargin = (int) (18 * d);
        b.addView(old, p);
        return b;
    }

    /* 先查新版：最多等 8 秒（没网马上就进）；查到了就等它下完再进。
       下了 6 秒还没好，出来一个「先玩老版」；半分钟一点动静都没有，才自己先进去，剩下的在后面接着下 */
    private void check() {
        final int cur = choose();
        final long t0 = System.currentTimeMillis();
        final long[] t0dl = {0};
        tip.setText("正在看有没有新版");
        new Thread(() -> {
            if (BUSY.compareAndSet(false, true)) try { update(cur); } finally { BUSY.set(false); }
            loading = false;
            ui.post(this::go);
        }).start();
        ui.postDelayed(new Runnable() {
            public void run() {
                if (started || isFinishing()) return;
                long t = System.currentTimeMillis();
                if (!loading && t - t0 > 8000 || loading && t - lastByte > 30000) { go(); return; }
                if (loading && t0dl[0] == 0) t0dl[0] = t;
                if (t0dl[0] > 0 && t - t0dl[0] > 6000 && old != null) old.setVisibility(View.VISIBLE);
                ui.postDelayed(this, 300);
            }
        }, 300);
    }

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON | WindowManager.LayoutParams.FLAG_FULLSCREEN);
        if (Build.VERSION.SDK_INT >= 28) getWindow().getAttributes().layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
        sp = getSharedPreferences("app", MODE_PRIVATE);
        try { web = new WebView(this); } catch (Exception e) {
            new AlertDialog.Builder(this).setMessage("手机缺少「Android System WebView」，装好或者更新它以后再打开。").setPositiveButton("知道了", (d, w) -> finish()).show();
            return;
        }
        web.setBackgroundColor(0xFF3AA6F2);
        FrameLayout box = new FrameLayout(this);
        box.setBackgroundColor(0xFF3AA6F2);
        box.addView(web, new FrameLayout.LayoutParams(-1, -1));
        cover = makeCover();
        box.addView(cover, new FrameLayout.LayoutParams(-1, -1));
        setContentView(box);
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
                sp.edit().putLong("gone", System.currentTimeMillis()).commit();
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
        bars();
        check();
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
    protected void onPause() { super.onPause(); away = System.currentTimeMillis(); if (web != null) web.onPause(); }
    @Override
    protected void onResume() { super.onResume(); if (web != null) web.onResume(); bars(); again(); }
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

    /* 上次是不是自己退出去的：是的话告诉游戏，画质先调低一点，免得再退 */
    private String why() {
        int e = 0;
        long now = System.currentTimeMillis();
        try {
            if (now - sp.getLong("gone", 0) < 21600000L) e = 90;
            else if (Build.VERSION.SDK_INT >= 30) {
                android.app.ActivityManager m = (android.app.ActivityManager) getSystemService(ACTIVITY_SERVICE);
                List<android.app.ApplicationExitInfo> l = m.getHistoricalProcessExitReasons(getPackageName(), 0, 3);
                for (android.app.ApplicationExitInfo x : l) {
                    if (now - x.getTimestamp() > 21600000L) break;
                    int c = x.getReason();
                    if (c == 3 && x.getImportance() > 200) continue; /* 切到后台以后被系统收掉，正常 */
                    if (c >= 3 && c <= 7 || c == 9) { e = c; break; }
                    break;
                }
            }
        } catch (Throwable t) { }
        return e > 0 ? "&ex=" + e : "";
    }

    private class Bridge {
        /* 游戏真的打开了，才算这个版本是好的 */
        @JavascriptInterface
        public void ready() { sp.edit().putInt("bad", 0).apply(); }

        /* 新版下好了，玩家点了换上：重新打开这一页 */
        @JavascriptInterface
        public void restart() { ui.post(() -> { if (!isFinishing()) recreate(); }); }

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
