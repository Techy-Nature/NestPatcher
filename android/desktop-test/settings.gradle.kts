// The Android app's desktop builds (app/src/main/java/.../desktop) as a plain JVM program, so they
// can be checked on a PC against the JS export: node tests/test_android_desktop.js
pluginManagement {
    repositories {
        gradlePluginPortal()
        mavenCentral()
    }
}
dependencyResolutionManagement {
    repositories { mavenCentral() }
}
rootProject.name = "desktop-test"
