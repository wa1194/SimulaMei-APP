package com.example.simulamei

import android.os.Bundle
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.appcompat.app.AppCompatActivity

class MainActivity : AppCompatActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        // Usando o layout que acabamos de criar
        setContentView(R.layout.activity_main)

        val myWebView: WebView = findViewById(R.id.nav_host_fragment_content_main)

        myWebView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            allowFileAccess = true
            allowContentAccess = true
        }

        myWebView.webViewClient = WebViewClient()

        // Carrega o index.html da pasta assets
        myWebView.loadUrl("file:///android_asset/index.html")
    }

    // Garante que o botão "voltar" do celular volte as abas do seu HTML
    override fun onBackPressed() {
        val myWebView: WebView = findViewById(R.id.nav_host_fragment_content_main)
        if (myWebView.canGoBack()) {
            myWebView.goBack()
        } else {
            super.onBackPressed()
        }
    }
}