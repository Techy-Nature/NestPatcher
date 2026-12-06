// Differential tests: Python engine functions vs loader/engine.js on awkward inputs.
//   node loader/difftest.js [path to a built patcher, default reference/python/patchers/NestPatcher_TiTS_Linux_v*.py]
// Python runs the real engine functions (src/engine.py, as glued into the patcher by
// src/build.py); results are compared as JSON.
"use strict";
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const E = require("./engine");

const patchers = path.join(__dirname, "..", "reference", "python", "patchers");
const enginePy = process.argv[2] || path.join(patchers,
    fs.readdirSync(patchers).filter((n) => /^NestPatcher_TiTS_Linux_v[\d.]+\.py$/.test(n)).sort().pop());
const dir = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), "nest-difftest-"));

const MODS = {
    "crlf_bom.mod": "\ufeffRep [main.js]:\r\nfoo(1)\r\nW:\r\nfoo(2)\r\n",
    "comments.mod": "# header note\nReplace [content_uveto.js]: # trailing\n  a+b\n  # inner note line\nWith:\n c+d \n\n# between\nAdd Javascript\nconsole.log(1)\n#x\nconsole.log(2)\n",
    "kinds.mod": "Add C [x]\nA()\nAdd B\nB()\nItem JS\nI()\nAdd JS:\nJ()\nAdd Content\nC()\nRep\nno with line ever\n",
    "spaces.mod": "Rep\u3000[main.js]\u00a0:\nx\u2003\n\u0085W:\u001f\nnew\u00a0\nRep [ spaced target.js ] :\nq\nWith:\nr\n",
    "wild.mod": "Rep [main.js]:\n@@a@@.b(@@a@@,@@c$x@@)\nW:\n@@a@@.z(@@c@@,@@nope@@)\n",
    "empty.mod": "Rep:\n\nW:\nx\nRep:\ny\nW:\n\n",
    "weird_header.mod": "Replace [a]]b]:\nx\nW:\ny\nReplaceX\nz\nRep [t] trailing\nk\nW:\nl\n",
};
const ENABLED = "\ufeffcomments.mod # on\r\nCRLF_BOM.MOD\n\n  wild.mod  \n# off.mod\nmissing.mod\r\nkinds.mod#x\n";
for (const [n, t] of Object.entries(MODS)) fs.writeFileSync(path.join(dir, n), t);
fs.writeFileSync(path.join(dir, "enabled.txt"), ENABLED);

const TEXT = "x(1);foo(1);aa.b(aa,c$x);q.b(q,zz);foo(1)\u2028$.b($,_);a1.b(a1,b2)";
const NEEDLES = ["@@a@@.b(@@a@@,@@c@@)", "foo(1)", "@@x@@(1)", "@@a@@.b(@@b@@,", ";@@q@@.b(@@q@@,@@z@@)", "b(@@a@@,"];
const NAMES = ["main.b8b25c1f.js", "main.js", "content_uveto.7aa7ba70.js", "x.ABCDEF12.css", "a\\b\\c.1234567.js",
    "TN_X_v2.6.mod", "TN_X.mod", "tn_x_V3_1_2.MOD", "Other_v1.js", "Other_v1.0.mod", " pad.js "];
const INDEX = '<head>\n<script defer src="./main.js"></script><script defer src="mods/nest/A.js"></script>  \n' +
    '<SCRIPT src="mods/kitty/k.js" defer></SCRIPT>\u3000<script src="mods/nestx/n.js"></script></head>';

const py = `
import importlib.util, json, sys, os
sys.argv = ["x"]
spec = importlib.util.spec_from_file_location("E", ${JSON.stringify(enginePy)})
E = importlib.util.module_from_spec(spec); spec.loader.exec_module(E)
d = ${JSON.stringify(dir)}
E.set_mods(d)
out = {"parse": {}, "needles": [], "keys": [], "twice": None}
for n in sorted(os.listdir(d)):
    if n.endswith(".mod"):
        out["parse"][n] = [{k: v for k, v in b.items() if k != "pattern"} for b in E.parse_mod(os.path.join(d, n))]
E.CASE_FIXED.clear()
out["enabled"] = E.enabled_names(); out["fixed"] = E.CASE_FIXED
text = ${JSON.stringify(TEXT)}
for old in ${JSON.stringify(NEEDLES)}:
    b = {"old": old, "new": "<@@a@@|@@q@@|@@x@@>", "pattern": E.needle_pattern(old)}
    out["needles"].append([E.needle_in(text, b), E.needle_count(text, b), E.replace_first(text, b) if E.needle_in(text, b) else None])
out["keys"] = [E.basename_key(n) for n in ${JSON.stringify(NAMES)}]
out["twice"] = E.same_mod_twice(${JSON.stringify(NAMES)})
out["index"] = E.clean_index(${JSON.stringify(INDEX)})
out["runtime"] = E.make_runtime([{"mod": "a*/b.mod", "new": "x()"}, {"mod": "c", "new": ""}])
print(json.dumps(out, ensure_ascii=False))
`;
const pyOut = JSON.parse(execFileSync("python3", ["-c", py], { encoding: "utf8" }));

const js = { parse: {}, needles: [], keys: [], twice: null };
for (const n of fs.readdirSync(dir).sort()) {
    if (n.endsWith(".mod"))
        js.parse[n] = E.parseMod(path.join(dir, n)).map(({ pattern, anchor, sticky, ...b }) => b);
}
const fixed = {};
js.enabled = E.enabledNames(dir, fixed); js.fixed = fixed;
for (const old of NEEDLES) {
    const b = { old, new: "<@@a@@|@@q@@|@@x@@>", pattern: E.needlePattern(old) };
    const inText = E.needleIn(TEXT, b);
    const fast = { ...b, anchor: b.pattern ? E.parseModText("Rep:\n" + old + "\nW:\nx\n", "t")[0].anchor : null };
    const s = E.scan(TEXT, fast);
    if (s.count !== E.needleCount(TEXT, b)) throw new Error("scan count differs for " + old);
    js.needles.push([inText, E.needleCount(TEXT, b), inText ? E.replaceFirst(TEXT, b) : null]);
}
js.keys = NAMES.map(E.basenameKey);
js.twice = E.sameModTwice(NAMES);
js.index = E.cleanIndex(INDEX);
js.runtime = E.makeRuntime([{ mod: "a*/b.mod", new: "x()" }, { mod: "c", new: "" }]);

// Python dict order for parse blocks: kind,target,old,new,mod — compare by content.
const norm = (o) => JSON.stringify(o, (k, v) => (v && typeof v === "object" && !Array.isArray(v)
    ? Object.fromEntries(Object.entries(v).sort()) : v));
let bad = 0;
for (const k of Object.keys(pyOut)) {
    if (norm(pyOut[k]) === norm(js[k])) { console.log("same  " + k); continue; }
    bad++;
    console.log("DIFF  " + k + "\n  py: " + norm(pyOut[k]) + "\n  js: " + norm(js[k]));
}
fs.rmSync(dir, { recursive: true, force: true });
console.log(bad ? "DIFFTEST FAILED (" + bad + ")" : "DIFFTEST OK");
process.exit(bad ? 1 : 0);
