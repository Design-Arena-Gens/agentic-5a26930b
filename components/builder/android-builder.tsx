"use client";

import { FormEvent, useMemo, useState } from "react";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import { useProjectStore } from "@/lib/stores/project-store";
import { nanoid } from "nanoid";

const baseGradle = `plugins {
    id("com.android.application") version "8.1.4"
    kotlin("android") version "1.9.24"
}

android {
    namespace = "com.vibecoding.app"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.vibecoding.app"
        minSdk = 24
        targetSdk = 34
        versionCode = 1
        versionName = "1.0"

        vectorDrawables {
            useSupportLibrary = true
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
        }
        debug {
            isDebuggable = true
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
    buildFeatures {
        viewBinding = true
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.13.1")
    implementation("androidx.appcompat:appcompat:1.6.1")
    implementation("com.google.android.material:material:1.11.0")
    implementation("androidx.constraintlayout:constraintlayout:2.1.4")
    implementation("androidx.webkit:webkit:1.8.0")
}`;

const manifestTemplate = (applicationId: string, appName: string) => `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="${applicationId}">
    <uses-permission android:name="android.permission.INTERNET" />

    <application
        android:allowBackup="true"
        android:dataExtractionRules="@xml/data_extraction_rules"
        android:fullBackupContent="@xml/backup_rules"
        android:label="${appName}"
        android:icon="@mipmap/ic_launcher"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:supportsRtl="true"
        android:theme="@style/Theme.Vibe">
        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:configChanges="keyboardHidden|orientation|screenSize"
            android:label="${appName}">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>`;

const mainActivity = (hostUrl: string) => `package com.vibecoding.app

import android.annotation.SuppressLint
import android.os.Bundle
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.appcompat.app.AppCompatActivity

class MainActivity : AppCompatActivity() {
    private lateinit var webView: WebView

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        webView = WebView(this)
        setContentView(webView)

        val settings: WebSettings = webView.settings
        settings.javaScriptEnabled = true
        settings.domStorageEnabled = true
        settings.allowFileAccess = true
        settings.allowUniversalAccessFromFileURLs = true
        settings.useWideViewPort = true
        settings.loadWithOverviewMode = true

        webView.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView, url: String): Boolean {
                view.loadUrl(url)
                return true
            }
        }

        val initialUrl = "${hostUrl.trim()}"
        if (initialUrl.isNotBlank()) {
            webView.loadUrl(initialUrl)
        } else {
            webView.loadUrl("file:///android_asset/index.html")
        }
    }

    override fun onBackPressed() {
        if (::webView.isInitialized && webView.canGoBack()) {
            webView.goBack()
        } else {
            super.onBackPressed()
        }
    }
}`;

const stylesXml = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="Theme.Vibe" parent="Theme.MaterialComponents.DayNight.NoActionBar">
        <item name="android:windowFullscreen">true</item>
    </style>
</resources>`;

const stringsXml = (appName: string) => `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">${appName}</string>
</resources>`;

const settingsGradle = `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "VibeAndroid"
include(":app")`;

const projectGradle = `buildscript {
    repositories {
        google()
        mavenCentral()
    }
}

tasks.register("clean", Delete::class) {
    delete(rootProject.buildDir)
}`;

const proguardRules = `# No special rules required for WebView app`;

const backupRules = `<?xml version="1.0" encoding="utf-8"?>
<data-extraction-rules>
    <cloud-backup disableIfNoEncryptionCapabilities="true">
        <exclude domain="database" />
    </cloud-backup>
</data-extraction-rules>`;

const dataExtractionRules = `<?xml version="1.0" encoding="utf-8"?>
<data-extraction-rules>
    <cloud-backup disableIfNoEncryptionCapabilities="true">
        <exclude domain="database" />
    </cloud-backup>
</data-extraction-rules>`;

export const AndroidBuilder = () => {
  const projects = useProjectStore((state) => state.projects);
  const activeProjectId = useProjectStore((state) => state.activeProjectId) ?? projects[0]?.id;
  const project = useMemo(() => projects.find((item) => item.id === activeProjectId) ?? projects[0], [projects, activeProjectId]);
  const [hostUrl, setHostUrl] = useState("https://agentic-5a26930b.vercel.app");
  const [status, setStatus] = useState<string | null>(null);
  const [isBuilding, setBuilding] = useState(false);

  if (!project) return null;

  const onGenerate = async (event: FormEvent) => {
    event.preventDefault();
    setBuilding(true);
    setStatus("Bundling Android project...");
    try {
      const appId = `com.vibecoding.${nanoid(6)}`.replace(/-/g, "");
      const appName = project.name;
      const zip = new JSZip();

      const readmeLines = [
        `# ${appName} Android Wrapper`,
        "",
        "This project was generated by VibeCoding.",
        "",
        "## Build",
        "1. Open the `android` directory in Android Studio.",
        "2. Allow Gradle sync to download dependencies.",
        "3. Update signing configs in `app/build.gradle.kts`.",
        "4. Run `./gradlew assembleRelease` for APK or `./gradlew bundleRelease` for AAB.",
        "",
        `WebView loads: ${hostUrl || "embedded assets"}.`
      ];

      zip.file("README.md", readmeLines.join("\n"));
      zip.file("android/settings.gradle.kts", settingsGradle);
      zip.file("android/build.gradle.kts", projectGradle);
      zip.file("android/gradle.properties", "org.gradle.jvmargs=-Xmx4g");

      zip.file("android/app/build.gradle.kts", baseGradle.replace(/com.vibecoding.app/g, appId));
      zip.file("android/app/proguard-rules.pro", proguardRules);
      zip.file("android/app/src/main/AndroidManifest.xml", manifestTemplate(appId, appName));
      zip.file("android/app/src/main/res/values/strings.xml", stringsXml(appName));
      zip.file("android/app/src/main/res/values/themes.xml", stylesXml);
      zip.file("android/app/src/main/res/values/colors.xml", "<?xml version=\"1.0\" encoding=\"utf-8\"?><resources />");
      zip.file("android/app/src/main/res/xml/backup_rules.xml", backupRules);
      zip.file("android/app/src/main/res/xml/data_extraction_rules.xml", dataExtractionRules);
      zip.file("android/app/src/main/java/com/vibecoding/app/MainActivity.kt", mainActivity(hostUrl));
      zip.file("android/app/src/main/assets/index.html", project.code);

      const blob = await zip.generateAsync({ type: "blob" });
      saveAs(blob, `${project.name.replace(/\s+/g, "-").toLowerCase()}-android-wrapper.zip`);
      setStatus("Android project exported. Build in Android Studio for APK/AAB.");
    } catch (error) {
      console.error(error);
      setStatus(error instanceof Error ? error.message : "Android export failed");
    } finally {
      setBuilding(false);
    }
  };

  return (
    <section className="rounded-3xl border border-white/10 bg-black/30 p-4">
      <header className="mb-3 flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.4em] text-white/50">Android Builder</p>
          <h2 className="text-lg font-semibold text-white">WebView Export</h2>
        </div>
      </header>
      <form onSubmit={onGenerate} className="space-y-3 text-sm text-white/80">
        <label className="flex flex-col gap-2">
          <span className="text-xs uppercase tracking-wide text-white/50">Hosted URL (optional)</span>
          <input
            className="rounded-2xl border border-white/10 bg-white/10 px-4 py-2 text-sm text-white placeholder:text-white/40 focus:outline-none"
            placeholder="https://your-hosted-site"
            value={hostUrl}
            onChange={(event) => setHostUrl(event.target.value)}
          />
          <p className="text-xs text-white/50">
            Leave blank to bundle the generated HTML as an offline asset. Provide a URL to stream latest build.
          </p>
        </label>
        <button
          type="submit"
          disabled={isBuilding}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-vibePrimary to-vibeSecondary px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-vibePrimary/30 transition hover:opacity-90 disabled:cursor-progress disabled:opacity-60"
        >
          {isBuilding ? "Generating…" : "Download Android Project"}
        </button>
        {status && <p className="text-xs text-vibeAccent">{status}</p>}
      </form>
    </section>
  );
};
