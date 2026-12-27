// Smoke test of the SYSMOD Checker: the engine adapter (src/sysml-engine.js) with the engine (viewer/vendor/engine/), the built-in
// examples of the editor, and the SYSMOD library of the repository.
//
// Usage:  node checker/test/smoke.mjs

import { readFile } from "node:fs/promises";
import { gunzipSync } from "node:zlib";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import vm from "node:vm";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const vendor = (n) => resolve(root, "../viewer/vendor/engine", n);
let passed = 0, failed = 0;
function ok(condition, name, extra = "") {
    if (condition) { passed++; console.log(`ok   ${name}`); } else { failed++; console.log(`FAIL ${name}${extra ? `: ${extra}` : ""}`); }
}

const adapter = await import(pathToFileURL(resolve(root, "src/sysml-engine.js")).href);
let kernel;
try { kernel = await import(pathToFileURL(vendor("sysmlv2.js")).href); } catch {
    console.error("viewer/vendor/engine/ is missing: run node viewer/tools/fetch-engine.mjs first");
    process.exit(2);
}
const unzip = async (n) => gunzipSync(await readFile(vendor(n)));
const api = await adapter.startEngine({
    kernel, wasm: await unzip(adapter.FILES.wasm), bundle: (await unzip(adapter.FILES.bundle)).toString("utf8"), snapshot: new Uint8Array(await unzip(adapter.FILES.snapshot)),
});
const pinned = JSON.parse(await readFile(resolve(root, "../viewer/engine.json"), "utf8")).version;
ok(api.version === pinned, `the engine has the version of viewer/engine.json (${pinned})`, api.version);

// the examples of the editor
const js = (await readFile(resolve(root, "src/sysml-check.js"), "utf8")).replace(/\r\n/g, "\n");
const part = (from, to) => js.slice(js.indexOf(from), js.indexOf(to, js.indexOf(from)));
const examples = vm.runInNewContext(`(${part("const EXAMPLES = {", "\n};").replace("const EXAMPLES =", "")}\n})`);
const parse = (content, language = "sysml") => JSON.parse(api.call("ParseFile", JSON.stringify({ content, language }))).result;
const count = (r, severity) => r.diagnostics.filter((d) => d.severity === severity).length;
const r = Object.fromEntries(Object.entries(examples).map(([k, e]) => [k, parse(e.src)]));
ok(r.valid.diagnostics.length === 0 && r.valid.root.childIds.join() === "DeliveryDrone", "example valid: no findings");
ok(count(r.syntax, "error") > 0 && r.syntax.parsed === false, "example syntax: an error, not parsed");
ok(count(r.unresolved, "warning") === 2 && count(r.unresolved, "error") === 0, "example unresolved: two warnings");
ok(count(r.keyword, "error") > 0, "example keyword: an error");
ok(count(r.duplicate, "error") === 1, "example duplicate: one error");
const span = parse("package P {\n  doc /* Größe */\n  part d : Dron;\n}").diagnostics[0]?.span;
ok(span?.startLine === 3 && span.startCol === 12 && span.endCol === 16, "a finding covers the name exactly", JSON.stringify(span));
ok(parse("package P { classifier C; feature f : C; }", "kerml").diagnostics.length === 0, "KerML is read as KerML");

// the SYSMOD library: the files of library.json, and the package names the checker knows before it has loaded them
const { declaredPackages, topPackages, SYSMOD_PACKAGES } = new Function(part("const SYSMOD_PACKAGES=", "class SysmlCheck") + "return { declaredPackages, topPackages, SYSMOD_PACKAGES };")();
const manifest = JSON.parse(await readFile(resolve(root, "library.json"), "utf8"));
const library = await Promise.all(manifest.files.map(async (f) => ({ name: f.name, text: await readFile(resolve(root, manifest.dir, f.name), "utf8") })));
for (const f of library) ok(topPackages(f.text).join() === api.check([f]).roots.join(), `top-level packages of ${f.name}`);
const roots = library.flatMap((f) => topPackages(f.text));
ok(roots.every((n) => SYSMOD_PACKAGES.includes(n)), "SYSMOD_PACKAGES of sysml-check.js lists all packages of the library", roots.filter((n) => !SYSMOD_PACKAGES.includes(n)).join());
ok([...declaredPackages("package A { package B; }\n// package C;")].join() === "A,B", "declaredPackages ignores comments");
const own = { name: "model.sysml", text: "package MyProject {\n    private import SYSMOD::*;\n    #project part myProject : Project;\n}" };
const result = api.check([...library, own]);
ok(result.diagnostics.filter((d) => d.unit === own.name).length === 0, "a SYSMOD model with the library: no findings", JSON.stringify(result.diagnostics.filter((d) => d.unit === own.name)));
ok(count(result, "error") === 0, "no errors in the SYSMOD library");
ok(api.check([own]).diagnostics.length > 0, "the same model without the library: findings");

// SYSMOD checks: the rules of sysmod-viewer-core.js on the elements the adapter delivers (api.elements)
const core = await import(pathToFileURL(resolve(root, "../viewer/src/sysmod-viewer-core.js")).href);
const libraryPackages = new Set(library.flatMap((f) => topPackages(f.text)));
const checksFor = (units) => { const M = core.createModel(api.elements(units)); return core.findProjects(M).filter((p) => !libraryPackages.has(p.qualifiedName.split("::")[0])).map((p) => ({ name: p.name, checks: core.readProject(M, p.id).checks })); };
const example = await Promise.all(["DeliveryDroneSystemDomainLibrary", "DeliveryDroneSystemMethodology", "DeliveryDroneSystemProject", "DeliveryDroneSystemStakeholders", "DeliveryDroneSystemBrownfieldArchitecture", "DeliveryDroneSystemIdea",
    "DeliveryDroneSystemSpecification", "DeliveryDroneSystemFunctionalArchitecture", "DeliveryDroneSystemLogicalArchitecture", "DeliveryDroneSystemProductArchitecture", "DeliveryDroneSystemControlStationProject", "DeliveryDroneSystemControlStationHandover"]
    .map(async (n) => ({ name: `examples/${n}.sysml`, text: await readFile(resolve(root, "../examples", `${n}.sysml`), "utf8") })));
const drone = checksFor([...library, ...example]);
const main = drone.find((p) => p.name === "Delivery Drone Project");
ok(main && main.checks.length >= 10 && main.checks.every((c) => c.status === "passed"), "SYSMOD checks: the Delivery Drone project passes every rule", JSON.stringify(drone.map((p) => [p.name, p.checks.filter((c) => c.status !== "passed").map((c) => c.id)])));
const bare = checksFor([...library, { name: "mine.sysml", text: "package Mine {\n    private import SYSMOD::*;\n    #project part myProject : Project;\n}" }]);
ok(bare.length === 1 && bare[0].name === "myProject" && bare[0].checks.some((c) => c.id === "SYSMOD-001" && c.status === "failed"), "SYSMOD checks: a bare project fails the rule for the problem statement", JSON.stringify(bare.map((p) => p.checks.map((c) => c.id + c.status[0]))));
ok(checksFor([...library, { name: "mine.sysml", text: "package Mine { part def A; }" }]).length === 0, "SYSMOD checks: a model without a project has none");

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
