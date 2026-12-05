// Command-line options, the way Python's argparse handles them: --flag, --opt VALUE,
// --opt=VALUE, unique abbreviations (--dry for --dry-run), nargs "+", choices, --help, --version.
"use strict";
const path = require("path");

class ArgParser {
    constructor(description, prog) {
        this.description = description;
        this.prog = prog || path.basename(process.argv[1] || "nestpatcher");
        this.opts = [];
    }

    // names: ["--game", "--app"]; o: { flag, dest, metavar, help, choices, nargs: "+", default, version }
    add(names, o = {}) {
        const dest = o.dest || names[0].replace(/^-+/, "").replace(/-/g, "_");
        this.opts.push(Object.assign({ names, dest }, o));
        return this;
    }

    usage() {
        const parts = ["[-h]"];
        for (const o of this.opts) {
            const val = o.flag || o.version ? "" : " " + this.valueText(o);
            parts.push("[" + o.names[0] + val + "]");
        }
        return wrap("usage: " + this.prog + " ", parts);
    }

    valueText(o) {
        const mv = o.choices ? "{" + o.choices.join(",") + "}" : o.metavar || o.dest.toUpperCase();
        return o.nargs === "+" ? mv + " [" + mv + " ...]" : mv;
    }

    help() {
        const lines = [this.usage(), "", this.description, "", "options:", "  -h, --help            show this help message and exit"];
        for (const o of this.opts) {
            const left = "  " + o.names.map((n) => n + (o.flag || o.version ? "" : " " + this.valueText(o))).join(", ");
            const text = o.version ? "show program's version number and exit" : o.help || "";
            if (left.length <= 22) lines.push(left.padEnd(24) + text);
            else { lines.push(left); if (text) lines.push(" ".repeat(24) + text); }
        }
        return lines.join("\n") + "\n";
    }

    fail(msg) {
        process.stderr.write(this.usage() + "\n" + this.prog + ": error: " + msg + "\n");
        const e = new Error(msg);
        e.exitCode = 2;
        throw e;
    }

    find(name) {
        const exact = this.opts.find((o) => o.names.includes(name));
        if (exact) return exact;
        const hits = this.opts.filter((o) => o.names.some((n) => n.startsWith(name)));
        if (hits.length === 1) return hits[0];
        if (hits.length > 1)
            this.fail("ambiguous option: " + name + " could match " + hits.map((o) => o.names.find((n) => n.startsWith(name))).join(", "));
        return null;
    }

    // Returns the values, or throws an error with exitCode (0 after --help/--version, 2 on mistakes).
    parse(argv) {
        const out = {};
        for (const o of this.opts) out[o.dest] = o.flag ? false : o.default === undefined ? null : o.default;
        for (let i = 0; i < argv.length; i++) {
            let arg = argv[i];
            if (arg === "-h" || arg === "--help" || (arg.length > 2 && "--help".startsWith(arg) && !this.find(arg))) {
                process.stdout.write(this.help());
                const e = new Error("help"); e.exitCode = 0; throw e;
            }
            if (!arg.startsWith("-") || arg === "-") this.fail("unrecognized arguments: " + argv.slice(i).join(" "));
            let inline = null;
            const eq = arg.indexOf("=");
            if (arg.startsWith("--") && eq > 0) { inline = arg.slice(eq + 1); arg = arg.slice(0, eq); }
            const o = this.find(arg);
            if (!o) this.fail("unrecognized arguments: " + argv.slice(i).join(" "));
            if (o.version) {
                process.stdout.write(o.version + "\n");
                const e = new Error("version"); e.exitCode = 0; throw e;
            }
            if (o.flag) {
                if (inline !== null) this.fail("argument " + o.names.join("/") + ": ignored explicit argument '" + inline + "'");
                out[o.dest] = true;
                continue;
            }
            const values = [];
            if (inline !== null) values.push(inline);
            else {
                while (i + 1 < argv.length && !(argv[i + 1].startsWith("-") && argv[i + 1].length > 1 && isNaN(Number(argv[i + 1])))) {
                    values.push(argv[++i]);
                    if (o.nargs !== "+") break;
                }
            }
            if (!values.length)
                this.fail("argument " + o.names.join("/") + ": expected " + (o.nargs === "+" ? "at least one argument" : "one argument"));
            if (o.choices && !o.choices.includes(values[0]))
                this.fail("argument " + o.names.join("/") + ": invalid choice: '" + values[0] + "' (choose from " +
                    o.choices.map((c) => "'" + c + "'").join(", ") + ")");
            out[o.dest] = o.nargs === "+" ? values : values[0];
        }
        return out;
    }
}

function wrap(head, parts) {
    const lines = [];
    let line = head;
    for (const p of parts) {
        if (line.length + p.length + 1 > 80 && line.trim() !== head.trim()) { lines.push(line.replace(/\s+$/, "")); line = " ".repeat(head.length); }
        line += p + " ";
    }
    lines.push(line.replace(/\s+$/, ""));
    return lines.join("\n");
}

module.exports = { ArgParser };
