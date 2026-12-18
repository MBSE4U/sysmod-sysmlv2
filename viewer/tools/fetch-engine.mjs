// Puts the SysML v2 engine of the viewer into vendor/engine/ (engine.json: which files, from where, their SHA-256 hashes).
// The served viewer (index.html) loads it from there; the build (tools/build.mjs) puts it into dist/sysmod-viewer.html.
//
// Usage (from the folder viewer/):
//   node tools/fetch-engine.mjs                  downloads the files (engine.json "download")
//   node tools/fetch-engine.mjs --from <folder>  copies them from a folder, e.g. a checkout of mbse4u-astro:
//                                                public/tools/sysml-check/v0.13.1-20261203
// Every file is checked against its hash; vendor/ is not committed (.gitignore).

import { readFile, writeFile, mkdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const engine = JSON.parse(await readFile(resolve(root, "engine.json"), "utf8"));
const target = resolve(root, "vendor/engine");
const args = process.argv.slice(2);
const from = args.includes("--from") ? resolve(args[args.indexOf("--from") + 1]) : null;
const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
const mb = (n) => (n / 1048576).toFixed(1) + " MB";

async function get(name) {
    if (from) return readFile(resolve(from, name));
    const response = await fetch(engine.download + name);
    if (!response.ok) throw new Error(`HTTP ${response.status} for ${engine.download + name}`);
    return Buffer.from(await response.arrayBuffer());
}

try {
    await mkdir(target, { recursive: true });
    for (const [name, hash] of Object.entries(engine.files)) {
        const bytes = await get(name);
        if (sha256(bytes) !== hash) throw new Error(`${name}: wrong SHA-256 hash (expected ${hash}, got ${sha256(bytes)})`);
        await writeFile(resolve(target, name), bytes);
        console.log(`  ${name} (${mb(bytes.length)})`);
    }
    console.log(`${engine.name} ${engine.version} is in ${target}`);
} catch (e) {
    console.error(`The engine could not be fetched: ${e.message}`);
    process.exit(1);
}
