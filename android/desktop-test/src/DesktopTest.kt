// Runs one desktop build the way the app does (MainActivity.runDesktopBuild), for
// tests/test_android_desktop.js:
//   desktop-test <windows|mac|appimage> <x64|arm64> <game.zip|gameFolder> <modsDir> <loaderDir> <downloadsDir> <out>
// Prints the build's log; exits 0 when built, 3 when the build stopped with a message.
import com.techynest.nestpatcher.desktop.DesktopBuild
import com.techynest.nestpatcher.desktop.FileSrc
import com.techynest.nestpatcher.desktop.GameFolder
import com.techynest.nestpatcher.desktop.Src
import com.techynest.nestpatcher.desktop.Stop
import com.techynest.nestpatcher.desktop.ZipIn
import java.io.File
import kotlin.system.exitProcess

fun main(args: Array<String>) {
    if (args.size != 7) {
        System.err.println("usage: desktop-test <windows|mac|appimage> <x64|arm64> <game.zip|gameFolder> <modsDir> <loaderDir> <downloadsDir> <out>")
        exitProcess(2)
    }
    val (kind, arch, gameZip) = args
    val modsDir = File(args[3]); val loaderDir = File(args[4]); val downloads = File(args[5]); val out = File(args[6])
    val coreDir = (modsDir.listFiles() ?: emptyArray()).firstOrNull { it.isDirectory && it.name.equals("CORE", ignoreCase = true) }
    val mods = (modsDir.listFiles() ?: emptyArray()).filter { it.isFile }.sortedBy { it.name }.map { it.name to (FileSrc(it) as Src) } +
        (coreDir?.listFiles() ?: emptyArray()).filter { it.isFile }.sortedBy { it.name }.map { "${coreDir!!.name}/${it.name}" to (FileSrc(it) as Src) }
    val loader = DesktopBuild.LOADER_FILES.associateWith { File(loaderDir, it).readBytes() }
    val work = File(out.path + ".work").also { it.deleteRecursively(); it.mkdirs() }
    // A folder stands for the unzipped game picked in the app's folder picker (SafGame.kt).
    val zip = if (File(gameZip).isDirectory) GameFolder.fromDir(File(gameZip)) else ZipIn(File(gameZip))
    val t0 = System.currentTimeMillis()
    try {
        val build = DesktopBuild(zip, File(gameZip).name, mods, loader, downloads, work, "test", { println(it) })
        when (kind) {
            "windows" -> build.windows(out)
            "mac" -> build.mac(out, arch)
            "appimage" -> build.appimage(out, arch)
            else -> throw IllegalArgumentException("unknown build $kind")
        }
        val rt = Runtime.getRuntime()
        println("BUILT ${out.name} in ${System.currentTimeMillis() - t0} ms, heap ${(rt.totalMemory() - rt.freeMemory()) shr 20} MB")
    } catch (e: Stop) {
        println("STOP: " + e.message)
        exitProcess(3)
    } finally {
        zip.close()
        work.deleteRecursively()
    }
}
