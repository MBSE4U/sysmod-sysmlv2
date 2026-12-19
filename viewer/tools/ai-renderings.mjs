// Generates the AI renderings of the example views in advance: for every view with an AI rendering (SYSMODMethodology::AIRendering)
// that the viewer shows for the example (the views of the MBSE environment and of the project of each example project), it sends
// the same request as the viewer's "Generate with AI" button to an AI provider and writes the result to
// examples/views/<viewName>.svg (a picture) or examples/views/<viewName>.md (markdown text). Then rebuild the viewer
// (node tools/build.mjs), which packs the renderings into dist/sysmod-viewer.html.
//
// Usage (from the folder viewer/, after node tools/fetch-engine.mjs):
//   ANTHROPIC_API_KEY=sk-ant-... node tools/ai-renderings.mjs [--provider <id>] [--model <model>] [--base-url <url>] [--view <viewName>] [--dry-run]
//
//   --provider  anthropic (default), openai, gemini, mistral, openrouter, ollama, custom (see AI_PROVIDERS in
//               src/sysmod-viewer-core.js); the key comes from the provider's variable, e.g. OPENAI_API_KEY,
//               GEMINI_API_KEY, OPENROUTER_API_KEY, or from AI_API_KEY
//   --model     the model (default: the provider's default)
//   --base-url  the address of an OpenAI-compatible API, e.g. http://localhost:11434/v1 (with --provider custom or ollama)
//   --view      only this view (repeatable), e.g. --view mbseEnvironmentAIView
//   --dry-run   print the requests instead of sending them (needs no key)

import { readFile, writeFile, rm } from "node:fs/promises";
import { gunzipSync } from "node:zlib";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const repo = resolve(root, "..");
const core = await import(pathToFileURL(resolve(root, "src/sysmod-viewer-core.js")).href);

const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : null; };
const only = args.flatMap((a, i) => (a === "--view" ? [args[i + 1]] : []));
const dryRun = args.includes("--dry-run");
const providerId = opt("--provider") || "anthropic";
const provider = core.AI_PROVIDERS.find((p) => p.id === providerId);
if (!provider) {
    console.error(`Unknown provider ${providerId}; one of: ${core.AI_PROVIDERS.map((p) => p.id).join(", ")}`);
    process.exit(2);
}
const settings = {
    model: opt("--model") || provider.model,
    baseUrl: opt("--base-url") || provider.baseUrl,
    key: (provider.env && process.env[provider.env]) || process.env.AI_API_KEY || "",
};
const model = settings.model;
if (!dryRun) {
    const missing = !settings.baseUrl ? "--base-url" : !model ? "--model" : !settings.key && !provider.keyless ? (provider.env || "AI_API_KEY") : "";
    if (missing) {
        console.error(`Missing ${missing} for ${provider.label} (or use --dry-run to see the requests).`);
        process.exit(2);
    }
}

// the engine and the example, as in test/smoke.mjs
const engine = JSON.parse(await readFile(resolve(root, "engine.json"), "utf8"));
const enginePath = (name) => resolve(root, "vendor/engine", name);
const unzip = (b) => (b[0] === 0x1f && b[1] === 0x8b ? gunzipSync(b) : b);
let kernel;
try {
    kernel = await import(pathToFileURL(enginePath(engine.kernel)).href);
} catch {
    console.error("vendor/engine/ is missing: run node tools/fetch-engine.mjs first");
    process.exit(2);
}
await kernel.default({ module_or_path: unzip(await readFile(enginePath(engine.wasm))) });
const lib = new kernel.PreparedLibrary(unzip(await readFile(enginePath(engine.bundle))).toString("utf8"), new Uint8Array(unzip(await readFile(enginePath(engine.snapshot)))));
const manifest = JSON.parse(await readFile(resolve(root, "example.json"), "utf8"));
const files = await Promise.all(manifest.files.map(async (f) => ({ name: f.name, text: await readFile(resolve(repo, f.name), "utf8") })));
const session = kernel.Session.fromSourcesWithPreparedLibrary(JSON.stringify(files), lib);
const M = core.createModel(JSON.parse(session.toFullJson(false, "passthrough")));
session.free();

// the AI views the viewer shows for the example: those of the environment and of the project, once per view name
const jobs = new Map();
for (const p of core.findProjects(M)) {
    const v = core.readProject(M, p.id);
    const add = (views, subjectId) => {
        for (const view of views || []) if (view.ai && !jobs.has(view.name) && (!only.length || only.includes(view.name))) jobs.set(view.name, { view, subjectId, project: v.name });
    };
    if (v.environment) add(v.environment.views, v.environment.id);
    add(v.views, v.id);
}
if (!jobs.size) {
    console.log(only.length ? `No AI view named ${only.join(", ")} in the example.` : "The example has no views with an AI rendering.");
    process.exit(0);
}

async function callAI(request) {
    const { url, init } = core.aiHttp(provider, settings, request);
    const r = await fetch(url, init);
    const body = await r.json().catch(() => null);
    if (!r.ok) throw new Error(core.aiErrorText(provider, r.status, body, r.statusText));
    return core.aiAnswerText(provider, body);
}

const today = new Date().toISOString().slice(0, 10);
let failed = 0;
for (const [name, { view, subjectId, project }] of jobs) {
    const request = core.aiRequest(M, view, subjectId);
    if (dryRun) {
        console.log(`\n===== ${name} (${project}) =====\n--- system ---\n${request.system}\n--- user ---\n${request.user}`);
        continue;
    }
    process.stdout.write(`${name}: generating with ${model} (${provider.label}) … `);
    try {
        const result = core.aiResult(await callAI(request));
        if (!result.text) throw new Error("the answer was empty");
        const about = `AI rendering of ${view.qualifiedName || name} (render ${view.ai.rendering}) for the example ${project}, generated by viewer/tools/ai-renderings.mjs with ${model} (${provider.label}) on ${today}.`;
        const text = result.kind === "svg"
            ? result.text.replace(/^<svg[^>]*>/i, (tag) => `${tag}\n  <!-- ${about.replace(/--/g, "–")} -->`) + "\n"
            : `<!-- ${about.replace(/--/g, "–")} -->\n\n${result.text}\n`;
        const ext = result.kind === "svg" ? "svg" : "md";
        await writeFile(resolve(repo, "examples/views", `${name}.${ext}`), text, "utf8");
        // one rendering per view: the other kind of an earlier run goes
        await rm(resolve(repo, "examples/views", `${name}.${ext === "svg" ? "md" : "svg"}`), { force: true });
        console.log(`examples/views/${name}.${ext}`);
    } catch (e) {
        failed++;
        console.log(`failed: ${e.message}`);
    }
}
if (!dryRun) console.log(failed ? `\n${failed} of ${jobs.size} failed.` : "\nDone. Rebuild the viewer: node tools/build.mjs");
process.exit(failed ? 1 : 0);
