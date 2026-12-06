plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

// The app's own version.
val appVersion = "1.0"

android {
    namespace = "com.techynest.nestpatcher"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.techynest.nestpatcher"
        minSdk = 24
        targetSdk = 34
        versionCode = 100
        versionName = appVersion
    }

    // Release signing comes from GitHub secrets when they are set (see docs/Guide_Android_App_v1.0.md);
    // otherwise the build is signed with a throwaway debug key.
    val keystoreFile = System.getenv("NEST_KEYSTORE_FILE")
    signingConfigs {
        if (!keystoreFile.isNullOrBlank()) {
            create("release") {
                storeFile = file(keystoreFile)
                storePassword = System.getenv("NEST_KEYSTORE_PASSWORD")
                keyAlias = System.getenv("NEST_KEY_ALIAS_CLEAN") ?: System.getenv("NEST_KEY_ALIAS")
                keyPassword = System.getenv("NEST_KEY_PASSWORD")
            }
        }
    }
    buildTypes {
        release {
            isMinifyEnabled = false
            signingConfig = if (!keystoreFile.isNullOrBlank()) signingConfigs.getByName("release")
                            else signingConfigs.getByName("debug")
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
    sourceSets {
        getByName("main") {
            assets.srcDir(layout.buildDirectory.dir("generated/loader"))
        }
    }
    packaging {
        resources.excludes += listOf("META-INF/*.kotlin_module", "META-INF/versions/**")
    }
}

// The patch engine and the in-game loader come from ../../loader at build time (one copy in the
// repository): the app runs the engine itself and puts the loader into modded APKs.
val copyLoader by tasks.registering(Copy::class) {
    from(rootProject.file("../loader")) { include("engine.js", "ui.js") }
    from(rootProject.file("../loader/android")) { include("android-loader.js", "build-worker.js", "apk-plan.js") }
    into(layout.buildDirectory.dir("generated/loader/www/tn-loader"))
}
tasks.named("preBuild") { dependsOn(copyLoader) }

dependencies {
    implementation("androidx.webkit:webkit:1.8.0")
    // Signs the modded game APKs (the same library as Android's apksigner).
    implementation("com.android.tools.build:apksig:8.2.2")
}
