package com.dardesign.studio

import android.Manifest
import android.annotation.SuppressLint
import android.app.Activity
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Rect
import android.media.MediaMetadataRetriever
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Environment
import android.provider.MediaStore
import android.util.Base64
import android.webkit.JavascriptInterface
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.ContextCompat
import androidx.core.content.FileProvider
import org.json.JSONArray
import org.json.JSONObject
import java.io.ByteArrayOutputStream
import java.io.File
import java.io.FileOutputStream
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    private var filePathCallback: ValueCallback<Array<Uri>>? = null
    private var cameraOutputUri: Uri? = null
    private var lastChooserWantsVideo: Boolean = false
    @Volatile
    private var lastSelectedVideoUri: Uri? = null

    private val permissionsLauncher = registerForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions()
    ) { /* Handled gracefully */ }

    private val fileChooserLauncher = registerForActivityResult(
        ActivityResultContracts.StartActivityForResult()
    ) { result ->
        val callback = filePathCallback ?: return@registerForActivityResult
        var results: Array<Uri>? = null

        if (result.resultCode == Activity.RESULT_OK) {
            val data = result.data
            if (data == null || (data.data == null && data.clipData == null)) {
                cameraOutputUri?.let { results = arrayOf(it) }
            } else if (data.clipData != null) {
                val clip = data.clipData!!
                results = Array(clip.itemCount) { i -> clip.getItemAt(i).uri }
            } else if (data.data != null) {
                results = arrayOf(data.data!!)
            }

            // Remember selected video URI for reliable native MediaMetadataRetriever extraction
            val firstUri = results?.firstOrNull()
            if (firstUri != null && (lastChooserWantsVideo || isVideoUri(firstUri))) {
                lastSelectedVideoUri = firstUri
                try {
                    contentResolver.takePersistableUriPermission(
                        firstUri,
                        Intent.FLAG_GRANT_READ_URI_PERMISSION
                    )
                } catch (_: Exception) {
                    // Not all providers support persistable permissions
                }
            }
        }

        callback.onReceiveValue(results)
        filePathCallback = null
    }

    inner class AndroidBridge {
        @JavascriptInterface
        fun getAppVersionCode(): Int {
            return 3
        }

        @JavascriptInterface
        fun getAppVersionName(): String {
            return "2.0.0"
        }

        @JavascriptInterface
        fun isNetworkAvailable(): Boolean {
            return try {
                val cm = getSystemService(CONNECTIVITY_SERVICE) as ConnectivityManager
                val net = cm.activeNetwork ?: return false
                val caps = cm.getNetworkCapabilities(net) ?: return false
                caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
            } catch (_: Exception) {
                false
            }
        }

        @JavascriptInterface
        fun openExternalUrl(url: String) {
            try {
                val intent = Intent(Intent.ACTION_VIEW, Uri.parse(url))
                startActivity(intent)
            } catch (_: Exception) {
            }
        }

        @JavascriptInterface
        fun hasSelectedVideo(): Boolean {
            return lastSelectedVideoUri != null
        }

        @JavascriptInterface
        fun extractVideoFrames(count: Int) {
            val targetUri = lastSelectedVideoUri
            if (targetUri == null) {
                sendVideoError("لم يتم العثور على رابط الفيديو المختار.")
                return
            }

            val safeCount = count.coerceIn(1, 12)
            Thread {
                val retriever = MediaMetadataRetriever()
                var tempCopy: File? = null
                try {
                    var opened = false
                    try {
                        retriever.setDataSource(this@MainActivity, targetUri)
                        opened = true
                    } catch (_: Exception) {
                        // Fallback 1: ParcelFileDescriptor (fixes many OEM gallery providers)
                        try {
                            contentResolver.openFileDescriptor(targetUri, "r")?.use { pfd ->
                                retriever.setDataSource(pfd.fileDescriptor)
                                opened = true
                            }
                        } catch (_: Exception) {
                            // Fallback 2: Copy stream into local cache file
                            val copyFile = File.createTempFile("dar_vid_cache_", ".mp4", cacheDir)
                            tempCopy = copyFile
                            contentResolver.openInputStream(targetUri)?.use { input ->
                                FileOutputStream(copyFile).use { out ->
                                    input.copyTo(out)
                                }
                            }
                            if (copyFile.length() > 0L) {
                                retriever.setDataSource(copyFile.absolutePath)
                                opened = true
                            }
                        }
                    }

                    if (!opened) {
                        sendVideoError("تعذر فتح ملف الفيديو على هذا الجهاز.")
                        return@Thread
                    }

                    val durStr = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_DURATION)
                    val durationMs = (durStr?.toLongOrNull() ?: 5000L).coerceAtLeast(500L)
                    val frames = JSONArray()

                    for (i in 0 until safeCount) {
                        val tMs = ((durationMs.toDouble() / (safeCount + 1)) * (i + 1)).toLong()
                        val tUs = tMs * 1000L
                        val rawBitmap = retriever.getFrameAtTime(tUs, MediaMetadataRetriever.OPTION_CLOSEST)
                            ?: retriever.getFrameAtTime(tUs, MediaMetadataRetriever.OPTION_CLOSEST_SYNC)
                            ?: continue

                        val formatted = formatToStudioCanvas(rawBitmap, 960, 720)
                        if (formatted !== rawBitmap) {
                            rawBitmap.recycle()
                        }

                        val baos = ByteArrayOutputStream()
                        formatted.compress(Bitmap.CompressFormat.JPEG, 82, baos)
                        formatted.recycle()

                        val b64 = Base64.encodeToString(baos.toByteArray(), Base64.NO_WRAP)
                        val obj = JSONObject()
                        obj.put("time", String.format(Locale.US, "%.1f", tMs / 1000.0))
                        obj.put("dataUrl", "data:image/jpeg;base64,$b64")
                        frames.put(obj)
                    }

                    if (frames.length() == 0) {
                        sendVideoError("لم نتمكن من استخراج لقطات من هذا الفيديو — جرب تصويراً أقصر أو صيغة MP4.")
                        return@Thread
                    }

                    val jsonPayload = frames.toString()
                    webView.post {
                        webView.evaluateJavascript(
                            "window.onNativeVideoFrames && window.onNativeVideoFrames($jsonPayload);",
                            null
                        )
                    }
                } catch (e: Exception) {
                    sendVideoError("تعذر قراءة الفيديو: ${e.message ?: "صيغة غير مدعومة"}")
                } finally {
                    try {
                        retriever.release()
                    } catch (_: Exception) {
                    }
                    try {
                        tempCopy?.delete()
                    } catch (_: Exception) {
                    }
                }
            }.start()
        }
    }

    private fun sendVideoError(msg: String) {
        val safeMsg = JSONObject.quote(msg)
        webView.post {
            webView.evaluateJavascript(
                "window.onNativeVideoError && window.onNativeVideoError($safeMsg);",
                null
            )
        }
    }

    private fun formatToStudioCanvas(src: Bitmap, targetW: Int, targetH: Int): Bitmap {
        val out = Bitmap.createBitmap(targetW, targetH, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(out)
        canvas.drawColor(Color.parseColor("#110F0D"))

        val srcRatio = src.width.toFloat() / src.height.toFloat().coerceAtLeast(1f)
        val dstRatio = targetW.toFloat() / targetH.toFloat()

        var drawW = targetW
        var drawH = targetH
        var dx = 0
        var dy = 0
        if (srcRatio > dstRatio) {
            drawW = (targetH * srcRatio).toInt()
            dx = (targetW - drawW) / 2
        } else {
            drawH = (targetW / srcRatio).toInt()
            dy = (targetH - drawH) / 2
        }

        val dstRect = Rect(dx, dy, dx + drawW, dy + drawH)
        canvas.drawBitmap(src, null, dstRect, null)
        return out
    }

    private fun isVideoUri(uri: Uri): Boolean {
        val mime = try {
            contentResolver.getType(uri)
        } catch (_: Exception) {
            null
        }
        if (mime != null && mime.startsWith("video/")) return true
        val path = uri.toString().lowercase(Locale.US)
        return path.endsWith(".mp4") || path.endsWith(".mov") || path.endsWith(".3gp") ||
            path.endsWith(".mkv") || path.endsWith(".webm") || path.endsWith(".avi")
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        requestRuntimePermissions()

        webView = WebView(this)
        setContentView(webView)

        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            databaseEnabled = true
            allowFileAccess = true
            allowContentAccess = true
            mediaPlaybackRequiresUserGesture = false
            cacheMode = WebSettings.LOAD_DEFAULT
            mixedContentMode = WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE
            useWideViewPort = true
            loadWithOverviewMode = true
        }

        webView.addJavascriptInterface(AndroidBridge(), "AndroidBridge")
        webView.webViewClient = WebViewClient()
        webView.webChromeClient = object : WebChromeClient() {
            override fun onShowFileChooser(
                view: WebView?,
                callback: ValueCallback<Array<Uri>>?,
                params: FileChooserParams?
            ): Boolean {
                filePathCallback?.onReceiveValue(null)
                filePathCallback = callback
                launchCameraOrPicker(params)
                return true
            }
        }

        webView.loadUrl("file:///android_asset/www/index.html")
    }

    private fun requestRuntimePermissions() {
        val perms = mutableListOf(Manifest.permission.CAMERA)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            perms.add(Manifest.permission.READ_MEDIA_IMAGES)
            perms.add(Manifest.permission.READ_MEDIA_VIDEO)
        } else {
            perms.add(Manifest.permission.READ_EXTERNAL_STORAGE)
        }
        val missing = perms.filter {
            ContextCompat.checkSelfPermission(this, it) != PackageManager.PERMISSION_GRANTED
        }
        if (missing.isNotEmpty()) {
            permissionsLauncher.launch(missing.toTypedArray())
        }
    }

    private fun createTempMediaUri(isVideo: Boolean): Uri? {
        return try {
            val stamp = SimpleDateFormat("yyyyMMdd_HHmmss", Locale.US).format(Date())
            val dir = getExternalFilesDir(
                if (isVideo) Environment.DIRECTORY_MOVIES else Environment.DIRECTORY_PICTURES
            )
            val file = File.createTempFile(
                if (isVideo) "DAR_VID_$stamp" else "DAR_IMG_$stamp",
                if (isVideo) ".mp4" else ".jpg",
                dir
            )
            FileProvider.getUriForFile(this, "$packageName.fileprovider", file)
        } catch (_: Exception) {
            null
        }
    }

    private fun launchCameraOrPicker(params: WebChromeClient.FileChooserParams?) {
        val accept = params?.acceptTypes?.joinToString(",") ?: "*/*"
        val wantsVideo = accept.contains("video")
        val wantsImage = accept.contains("image")
        val isCapture = params?.isCaptureEnabled == true
        lastChooserWantsVideo = wantsVideo && !wantsImage

        if (wantsVideo && !wantsImage && isCapture) {
            val vidUri = createTempMediaUri(true)
            if (vidUri != null) {
                cameraOutputUri = vidUri
                val camIntent = Intent(MediaStore.ACTION_VIDEO_CAPTURE).apply {
                    putExtra(MediaStore.EXTRA_OUTPUT, vidUri)
                    putExtra(MediaStore.EXTRA_VIDEO_QUALITY, 1)
                    addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION or Intent.FLAG_GRANT_READ_URI_PERMISSION)
                }
                fileChooserLauncher.launch(camIntent)
                return
            }
        }

        if (wantsImage && !wantsVideo && isCapture) {
            val imgUri = createTempMediaUri(false)
            if (imgUri != null) {
                cameraOutputUri = imgUri
                val camIntent = Intent(MediaStore.ACTION_IMAGE_CAPTURE).apply {
                    putExtra(MediaStore.EXTRA_OUTPUT, imgUri)
                    addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION or Intent.FLAG_GRANT_READ_URI_PERMISSION)
                }
                fileChooserLauncher.launch(camIntent)
                return
            }
        }

        val extraIntents = mutableListOf<Intent>()
        if (wantsImage || !wantsVideo) {
            val imgUri = createTempMediaUri(false)
            if (imgUri != null) {
                cameraOutputUri = imgUri
                extraIntents.add(Intent(MediaStore.ACTION_IMAGE_CAPTURE).apply {
                    putExtra(MediaStore.EXTRA_OUTPUT, imgUri)
                    addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION or Intent.FLAG_GRANT_READ_URI_PERMISSION)
                })
            }
        }
        if (wantsVideo) {
            val vidUri = createTempMediaUri(true)
            if (vidUri != null) {
                cameraOutputUri = vidUri
                extraIntents.add(Intent(MediaStore.ACTION_VIDEO_CAPTURE).apply {
                    putExtra(MediaStore.EXTRA_OUTPUT, vidUri)
                    putExtra(MediaStore.EXTRA_VIDEO_QUALITY, 1)
                    addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION or Intent.FLAG_GRANT_READ_URI_PERMISSION)
                })
            }
        }

        val pickIntent = Intent(Intent.ACTION_GET_CONTENT).apply {
            addCategory(Intent.CATEGORY_OPENABLE)
            type = if (wantsVideo && !wantsImage) "video/*" else if (wantsImage && !wantsVideo) "image/*" else "*/*"
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        }

        val chooser = Intent(Intent.ACTION_CHOOSER).apply {
            putExtra(Intent.EXTRA_INTENT, pickIntent)
            putExtra(Intent.EXTRA_TITLE, "اختر صورة أو فيديو أو التقط بالكاميرا")
            if (extraIntents.isNotEmpty()) {
                putExtra(Intent.EXTRA_INITIAL_INTENTS, extraIntents.toTypedArray())
            }
        }
        fileChooserLauncher.launch(chooser)
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        if (webView.canGoBack()) webView.goBack() else super.onBackPressed()
    }
}
