// Smoke test of the SYSMOD viewer: reads the Delivery Drone example of the repository (example.json) with the SysML v2 engine
// (vendor/engine/, tools/fetch-engine.mjs) as the viewer does, and checks what the viewer shows.
//
// Usage (from the folder viewer/):  node test/smoke.mjs

import { readFile } from "node:fs/promises";
import { gunzipSync } from "node:zlib";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const repo = resolve(root, "..");
const engine = JSON.parse(await readFile(resolve(root, "engine.json"), "utf8"));
const core = await import(pathToFileURL(resolve(root, "src/sysmod-viewer-core.js")).href);

let passed = 0, failed = 0;
function check(name, fn) {
    try { fn(); passed++; console.log(`ok   ${name}`); } catch (e) { failed++; console.log(`FAIL ${name}: ${e.message}`); }
}
const assert = (cond, message) => { if (!cond) throw new Error(message); };
const same = (a, b, what) => assert(JSON.stringify(a) === JSON.stringify(b), `${what}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`);

// the engine, as in the browser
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

// the example of example.json
const manifest = JSON.parse(await readFile(resolve(root, "example.json"), "utf8"));
const files = await Promise.all(manifest.files.map(async (f) => ({ name: f.name, text: await readFile(resolve(repo, f.name), "utf8") })));
check("example.json: lists the library and the Delivery Drone example", () => {
    assert(manifest.files.some((f) => f.name === "MBSEMethodology.sysml" && f.role === "library"), "MBSEMethodology.sysml missing");
    assert(manifest.files.some((f) => f.name === "examples/DeliveryDroneSystemProject.sysml" && f.role === "example"), "the project file is missing");
});
const json = JSON.stringify(files);
const syntax = JSON.parse(kernel.checkSyntax(json)).filter((x) => x.stage === "parse");
check("the example has no syntax errors", () => same(syntax.map((x) => `${x.unit}:${x.line} ${x.message}`), [], "syntax errors"));

for (const mode of ["passthrough", "closure"]) {
    const session = kernel.Session.fromSourcesWithPreparedLibrary(json, lib);
    const M = core.createModel(JSON.parse(session.toFullJson(false, mode)));
    session.free();
    const project = core.findProjects(M).find((p) => p.name === "Delivery Drone Project");
    check(`${mode}: finds the Delivery Drone project`, () => assert(project, "not found"));
    if (!project) continue;
    const v = core.readProject(M, project.id);
    check(`${mode}: project owner, problem statement, stakeholders, requirements, use cases`, () => {
        same(v.owner, "John Finch", "owner");
        assert(v.problemStatement?.doc, "no problem statement");
        assert(v.stakeholders.length > 0 && v.needs.length > 0 && v.requirements?.length > 0, "stakeholders/needs/requirements");
        assert(v.useCases.length > 0, "use cases");
        same(v.contexts.map((c) => c && c.key), ["BFAC", "SIC", "SC", "FUC", "LAC", "PAC"], "contexts");
    });
    const env = v.environment;
    check(`${mode}: the MBSE environment of the project at the top`, () => {
        same(env?.name, "Delivery Drone MBSE Environment", "environment");
        same(env.tools.map((t) => t.name), ["matlab", "requirementsTool"], "tools");
        same(env.orgUnits.map((u) => u.name), ["droneCompany", "controlStationSupplier"], "organization units");
        same(env.methodology?.name, "sysmod", "methodology");
    });
    check(`${mode}: the views of the environment only (the other views through the SYSMOD Map)`, () => {
        assert(Array.isArray(env.views), "views of the environment");
        assert(!("behaviors" in env), "no views of the processes or methods");
    });
    check(`${mode}: the views of the project are those of SetupProject, with their documentation`, () => {
        const names = v.views.map((x) => x.name);
        for (const n of ["projectView", "projectAIView", "sysmodMapView"]) assert(names.includes(n), "project view " + n);
        assert(v.views.every((x) => x.doc && x.stakeholders.length), "documentation and stakeholders of the project views");
        assert(env.views.every((x) => x.doc), "documentation of the environment views");
    });
    check(`${mode}: the completeness rules cover the solution space`, () => {
        const ids = v.checks.map((c) => c.id + ":" + c.status);
        for (const id of ["SYSMOD-010", "SYSMOD-011", "SYSMOD-012", "SYSMOD-013", "SYSMOD-014", "SYSMOD-015"]) assert(ids.includes(id + ":passed"), id + " passed");
    });
    check(`${mode}: the rules come from SYSMOD::Rules of the library, with severity and rationale`, () => {
        const rules = core.readRules(M);
        assert(rules && rules.length >= 15, "no rules read from the library");
        same(rules.map((r) => ({ id: r.id, title: r.title, severity: r.severity, enabled: r.enabled })), core.DEFAULT_RULES.map((r) => ({ id: r.id, title: r.title, severity: r.severity, enabled: r.enabled })), "DEFAULT_RULES equals SYSMOD.sysml");
        assert(rules.every((r) => r.doc.length > 20), "every rule has a rationale");
        same(core.rulesReport(rules), { notImplemented: [], notDeclared: [], disabled: [] }, "every rule has a function and vice versa");
        assert(v.checks.every((c) => c.severity && c.rationale), "checks carry severity and rationale");
    });
    check(`${mode}: a rule can be switched off, changed, added or deleted in the library`, () => {
        const rules = core.readRules(M).map((r) => ({ ...r }));
        const off = rules.map((r) => (r.id === "SYSMOD-003" ? { ...r, enabled: false } : r));
        assert(!core.checksOf(v, off).some((c) => c.id === "SYSMOD-003"), "disabled rule still runs");
        const sev = rules.map((r) => (r.id === "SYSMOD-001" ? { ...r, severity: "error", title: "Problem" } : r));
        const c1 = core.checksOf(v, sev).find((c) => c.id === "SYSMOD-001");
        same([c1.severity, c1.title], ["error", "Problem"], "changed rule");
        const extra = [...rules, { id: "SYSMOD-099", title: "New", severity: "info", doc: "", enabled: true }];
        same(core.rulesReport(extra).notImplemented, ["SYSMOD-099"], "a rule without a function is reported");
        assert(!core.checksOf(v, extra).some((c) => c.id === "SYSMOD-099"), "a rule without a function does not run");
        assert(!core.checksOf(v, rules.slice(1)).some((c) => c.id === "SYSMOD-001"), "a deleted rule does not run");
    });
    check(`${mode}: AI renderings: prompts of the AI views and the request with the model content`, () => {
        const envAI = env.views.find((x) => x.name === "mbseEnvironmentAIView"), projAI = v.views.find((x) => x.name === "projectAIView");
        same([envAI?.ai?.rendering, projAI?.ai?.rendering], ["asEnvironmentMap", "asProjectOverview"], "AI renderings");
        assert(!env.views.find((x) => x.name === "mbseEnvironmentView").ai, "an interconnection view is no AI view");
        const req = core.aiRequest(M, envAI, env.id);
        for (const t of ["asEnvironmentMap", "droneCompany", "requirementsTool -> sysmod.systemRequirementsDescription", "assignedRoles", "projectManager -> sysmod"]) assert(req.user.includes(t), "request contains " + t);
        same(core.aiRequest(M, envAI, env.id).key, req.key, "same request, same cache key");
        same(core.aiResult("Here:\n<svg viewBox='0 0 1 1'><rect/></svg>\nDone").kind, "svg", "SVG answer");
        same(core.aiResult("```markdown\n# Project X\n```").text, "# Project X", "markdown answer without fences");
        const anth = core.aiHttp(core.aiProvider("anthropic"), { key: "k" }, req, { browser: true });
        assert(anth.url === "https://api.anthropic.com/v1/messages" && anth.init.headers["anthropic-dangerous-direct-browser-access"] === "true", "Anthropic request");
        const oai = core.aiHttp(core.aiProvider("openai"), { key: "k", model: "m" }, req);
        const ob = JSON.parse(oai.init.body);
        assert(oai.url === "https://api.openai.com/v1/chat/completions" && oai.init.headers.authorization === "Bearer k" && ob.messages[0].role === "system" && ob.max_completion_tokens, "OpenAI-style request");
        const local = core.aiHttp(core.aiProvider("ollama"), { model: "llama", baseUrl: "http://localhost:11434/v1/" }, req);
        assert(local.url === "http://localhost:11434/v1/chat/completions" && !local.init.headers.authorization, "local server without key");
        same(core.aiAnswerText(core.aiProvider("gemini"), { choices: [{ message: { content: "# A" } }] }), "# A", "OpenAI-style answer");
        same(core.aiModelNames({ data: [{ id: "models/b" }, { id: "a" }] }), ["a", "b"], "model list");
        same(core.aiStreamEvent(core.aiProvider("anthropic"), { type: "content_block_delta", delta: { type: "text_delta", text: "Hi" } }).text, "Hi", "Anthropic stream event");
        same(core.aiStreamEvent(core.aiProvider("openai"), { choices: [{ delta: { content: "Hi" } }] }).text, "Hi", "OpenAI-style stream event");
        assert(JSON.parse(core.aiHttp(core.aiProvider("openai"), { key: "k", model: "m" }, req, { stream: true }).init.body).stream === true, "stream request");
    });
    check(`${mode}: the views of the artifacts behind the SYSMOD Map Navigator, and the names of the views`, () => {
        const a = v.artifacts;
        for (const k of ["STAKE", "PS", "NE", "RE", "UC", "SC", "BFAC", "SIC", "FUC", "LAC", "PAC"]) assert(a[k]?.views.length > 0, "views of " + k);
        assert(a.PS.views.some((x) => x.name === "problemStatementAIView" && x.ai), "AI view of the problem statement");
        same(a.PS.subjectId, v.problemStatement.id, "the problem statement is the subject of its views");
        assert([...env.views, ...v.views, ...a.PS.views].every((x) => x.label), "every view has a name to show");
        same(v.views.map((x) => x.label), ["Project Cover", "Project Overview", "SYSMOD Map"], "names of the project views (attribute name)");
        same(env.views.map((x) => x.label), ["MBSE Environment", "MBSE Environment Map"], "names of the environment views");
    });
}

console.log(`\nSYSMOD viewer: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
