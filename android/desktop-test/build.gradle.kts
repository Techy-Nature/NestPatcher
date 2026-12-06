plugins {
    kotlin("jvm") version "1.9.22"
    application
}

// Java 17 code from any newer JDK too (no toolchain download).
kotlin { compilerOptions { jvmTarget.set(org.jetbrains.kotlin.gradle.dsl.JvmTarget.JVM_17) } }
java { sourceCompatibility = JavaVersion.VERSION_17; targetCompatibility = JavaVersion.VERSION_17 }

dependencies { implementation("org.json:json:20231013") }

// The same source files as the app: no copy to keep in step.
sourceSets["main"].kotlin.srcDirs("../app/src/main/java/com/techynest/nestpatcher/desktop", "src")

application {
    mainClass.set("DesktopTestKt")
    // About what a phone gives the app; the builds stream, so this is plenty.
    applicationDefaultJvmArgs = listOf("-Xmx400m")
}
