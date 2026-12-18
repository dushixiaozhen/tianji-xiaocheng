package com.hcz.jizhang;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.Charset;

/* 货车记账：页面装在 App 里面（assets/index.html），不联网也能用。数据存在 WebView 的本地存储里 */
public class MainActivity extends Activity {
    private static final Charset UTF8 = Charset.forName("UTF-8");
    private static final int PICK = 7;
    private WebView web;
    private boolean loaded = false;
    private String pendingIncoming = null;
    private ValueCallback<Uri[]> fileCb = null;

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        web = new WebView(this);
        setContentView(web);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(true);
        s.setTextZoom(100);
        web.addJavascriptInterface(new Bridge(), "HczApp");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, String url) {
                if (url.startsWith("file:")) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); } catch (Exception e) { }
                return true;
            }

            @Override
            public void onPageFinished(WebView v, String url) {
                loaded = true;
                if (pendingIncoming != null) { deliver(pendingIncoming); pendingIncoming = null; }
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (fileCb != null) fileCb.onReceiveValue(null);
                fileCb = cb;
                Intent i = new Intent(Intent.ACTION_GET_CONTENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("*/*");
                try { startActivityForResult(Intent.createChooser(i, "选择备份文件"), PICK); }
                catch (Exception e) { fileCb = null; return false; }
                return true;
            }
        });
        web.loadUrl("file:///android_asset/index.html");
        handleIntent(getIntent());
    }

    @Override
    protected void onNewIntent(Intent i) { super.onNewIntent(i); setIntent(i); handleIntent(i); }

    /* 从微信"用其他应用打开"或分享过来的备份文件 */
    private void handleIntent(Intent i) {
        if (i == null) return;
        Uri u = null;
        if (Intent.ACTION_VIEW.equals(i.getAction())) u = i.getData();
        else if (Intent.ACTION_SEND.equals(i.getAction())) {
            Object o = i.getParcelableExtra(Intent.EXTRA_STREAM);
            if (o instanceof Uri) u = (Uri) o;
            else {
                String t = i.getStringExtra(Intent.EXTRA_TEXT);
                if (t != null && t.contains("\"app\":\"hcz\"")) { queue(t); return; }
            }
        }
        if (u == null) return;
        try {
            InputStream in = getContentResolver().openInputStream(u);
            ByteArrayOutputStream bo = new ByteArrayOutputStream();
            byte[] buf = new byte[8192]; int n;
            while ((n = in.read(buf)) > 0) bo.write(buf, 0, n);
            in.close();
            queue(new String(bo.toByteArray(), UTF8));
        } catch (Exception e) {
            new AlertDialog.Builder(this).setMessage("打不开这个文件").setPositiveButton("好", null).show();
        }
    }

    private void queue(String text) { if (loaded) deliver(text); else pendingIncoming = text; }

    private void deliver(String text) {
        web.evaluateJavascript("window.hczIncoming && window.hczIncoming(" + JSONObject.quote(text) + ")", null);
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        if (req == PICK && fileCb != null) {
            Uri u = (res == RESULT_OK && data != null) ? data.getData() : null;
            fileCb.onReceiveValue(u == null ? null : new Uri[]{u});
            fileCb = null;
        }
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("window.hczBack ? String(window.hczBack()) : 'false'", r -> {
            if (r == null || !r.contains("true")) {
                new AlertDialog.Builder(this).setMessage("退出货车记账？记录都已经保存了。")
                    .setPositiveButton("退出", (d, w) -> finish())
                    .setNegativeButton("不退出", null).show();
            }
        });
    }

    @Override
    protected void onPause() { super.onPause(); web.onPause(); }

    @Override
    protected void onResume() { super.onResume(); web.onResume(); }

    /* 把文件写到 App 自己的目录，返回能分享出去的地址 */
    private Uri writeShare(String name, String text) throws Exception {
        File dir = new File(getCacheDir(), "share");
        dir.mkdirs();
        File[] old = dir.listFiles();
        if (old != null) for (File f : old) if (System.currentTimeMillis() - f.lastModified() > 86400000L) f.delete();
        File f = new File(dir, name);
        FileOutputStream o = new FileOutputStream(f);
        o.write(text.getBytes(UTF8));
        o.close();
        return Uri.parse("content://com.hcz.jizhang.files/" + Uri.encode(name));
    }

    /* 安卓10以上：在"下载/货车记账"里留一份，删了App也还在 */
    private Uri writeDownloads(String name, String mime, String text, Uri reuse) {
        if (Build.VERSION.SDK_INT < 29) return null;
        ContentResolver cr = getContentResolver();
        try {
            if (reuse != null) {
                OutputStream o = cr.openOutputStream(reuse, "wt");
                if (o != null) { o.write(text.getBytes(UTF8)); o.close(); return reuse; }
            }
        } catch (Exception e) { }
        try {
            ContentValues v = new ContentValues();
            v.put(MediaStore.MediaColumns.DISPLAY_NAME, name);
            v.put(MediaStore.MediaColumns.MIME_TYPE, mime);
            v.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/货车记账");
            Uri u = cr.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
            if (u == null) return null;
            OutputStream o = cr.openOutputStream(u);
            o.write(text.getBytes(UTF8));
            o.close();
            return u;
        } catch (Exception e) { return null; }
    }

    private class Bridge {
        @JavascriptInterface
        public String saveFile(String name, String mime, String text, boolean share) {
            Uri d = writeDownloads(name, mime, text, null);
            if (share) {
                try {
                    final Uri u = writeShare(name, text);
                    final String m = mime;
                    runOnUiThread(() -> {
                        Intent i = new Intent(Intent.ACTION_SEND);
                        i.setType(m);
                        i.putExtra(Intent.EXTRA_STREAM, u);
                        i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                        try { startActivity(Intent.createChooser(i, "发到微信存起来")); } catch (Exception e) { }
                    });
                    return d != null ? "选微信 → 文件传输助手。手机里也存了一份：下载/货车记账" : "选微信 → 文件传输助手";
                } catch (Exception e) {
                    return d != null ? "已存到：下载/货车记账" : "保存失败";
                }
            }
            return d != null ? "已存到：下载/货车记账" : "";
        }

        @JavascriptInterface
        public void autoBackup(String text) {
            try {
                FileOutputStream o = openFileOutput("auto.json", MODE_PRIVATE);
                o.write(text.getBytes(UTF8));
                o.close();
            } catch (Exception e) { }
            SharedPreferences sp = getSharedPreferences("hcz", MODE_PRIVATE);
            String old = sp.getString("autoUri", null);
            Uri u = writeDownloads("货车记账-自动备份.json", "application/json", text, old == null ? null : Uri.parse(old));
            if (u != null && !u.toString().equals(old)) sp.edit().putString("autoUri", u.toString()).apply();
        }
    }
}
