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
import { installDom } from "./dom.mjs";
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

// the gaps of the example, and how they change with the model: examples/CapabilityGaps.expected.json, also used by the test of the editor
const expected = JSON.parse(await readFile(resolve(repo, "examples/CapabilityGaps.expected.json"), "utf8"));
const gapsOf = (c) => c.gaps.map((g) => [g.rule, g.subject]);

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
        same(env.tools.map((t) => t.name), ["matlab", "requirementsTool", "modelingTool"], "tools");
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
    check(`${mode}: tables are drawn from the model (views without a picture)`, () => {
        const a = core.readArtifacts(M, project, v);
        const rows = (key, name) => core.viewContent(M, a[key].views.find((x) => x.name === name).id, project.id)?.rows.map((r) => r.name);
        same(rows("STAKE", "stakeholdersView"), ["logisticCompany", "droneOperator", "recipient", "regulator"], "stakeholders");
        same(rows("NE", "stakeholderNeedsView"), ["reliableDelivery", "safeOperation", "lowDeliveryCost"], "needs");
        same(rows("PS", "problemStatementView"), ["problemStatement"], "problem statement tree");
        const tree = rows("UC", "useCasesView");
        assert(tree[0] === "deliveryDroneSpecificationContext" && tree.includes("deliverPackage") && tree.includes("operator"), "use case tree: " + tree);
        for (const [key, name] of [["BFAC", "brownfieldSystemContextView"], ["BFAC", "brownfieldArchitectureView"], ["SC", "specificationSystemView"], ["PAC", "productArchitectureView"]]) {
            const d = core.viewContent(M, a[key].views.find((x) => x.name === name).id, project.id)?.diagram;
            assert(d && d.parts.length === 1 && d.actors.length === 5 && d.connections.length > 0 && d.unresolved === 0, name + ": " + JSON.stringify(d && [d.parts.map((p) => p.name), d.actors.length, d.connections.length, d.unresolved]));
        }
        same(rows("RE", "systemRequirementsView"), ["deliveryDroneSystemRequirementsSpecification", "maxPayloadMass", "airCharging"], "requirements");
    });
    check(`${mode}: the completeness rules cover the solution space`, () => {
        const ids = v.checks.map((c) => c.id + ":" + c.status);
        for (const id of ["SYSMOD-010", "SYSMOD-011", "SYSMOD-012", "SYSMOD-013"]) assert(ids.includes(id + ":passed"), id + " passed");
    });
    check(`${mode}: the rules come from SYSMOD::Rules of the library, with severity and rationale`, () => {
        const rules = core.readRules(M);
        assert(rules && rules.length >= 13, "no rules read from the library");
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
    check(`${mode}: the capability and competency gaps of the example`, () => same(gapsOf(env.capabilities), expected.gaps, "gaps"));
    check(`${mode}: capabilities belong to the organization, competencies to the people`, () => {
        const c = env.capabilities;
        same(c.capabilities.find((x) => x.name === "droneVerificationCapability").units, ["testAndVerification"], "the unit that has the capability");
        same(c.capabilities.find((x) => x.name === "requirementsCapability").gap, 0, "no gap for a capability at its target");
        same(c.competencies.filter((x) => x.role === "systemArchitect").map((x) => [x.kind, x.gap]), [["Architecture Design", 1], ["Interface Design", null]], "competencies of a role");
        assert(!c.capabilities.some((x) => c.competencies.some((y) => y.name === x.name)), "no element is both");
    });
    check(`${mode}: capabilities and competencies declare their maturity, indicator and description of the levels`, () => {
        const c = env.capabilities;
        const cap = (n) => c.capabilities.find((x) => x.name === n), comp = c.competencies.find((x) => x.role === "requirementsEngineer");
        same([cap("requirementsCapability").maturity, cap("architectureCapability").maturity, cap("flightRiskCapability").maturity], ["middle", "low", "zero"], "maturity of capabilities");
        assert(/traced to at least one requirement/.test(cap("requirementsCapability").indicator), "indicator of a capability");
        assert(/performed: requirements exist/.test(cap("requirementsCapability").levelDescription), "description of the levels");
        same([comp.maturity, /boilerplates/.test(comp.indicator)], ["middle", true], "maturity and indicator of a competency");
        same(cap("droneVerificationCapability").maturity, "low", "maturity as literal name, without the qualification");
    });
    check(`${mode}: AI content: relationships of the project, and features only the library declares are marked`, () => {
        const relationships = core.relationshipsOf(M, M.get(project.id));
        same(relationships.filter((l) => l.startsWith("#refinement ")).length, 6, "refinement dependencies");
        assert(relationships.some((l) => /^satisfy .*problemStatement by .*SystemIdeaContextImpl$/.test(l)), "satisfy relationship");
        const outline = core.outlineOf(M, M.get(project.id));
        assert(/action defaultProcess : SYSMODDefaultProcess \(library only/.test(outline), "inherited feature is marked");
        assert(!/johnFinch[^\n]*library only/.test(outline), "own feature is not marked");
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

const PROJECT_FILE = "examples/DeliveryDroneSystemProject.sysml";
// the organization with its capabilities and competencies is a separate topic: its own file, which the environment of the project specializes
const METHODOLOGY_FILE = "examples/DeliveryDroneSystemMethodology.sysml";
const modelOf = (list) => {
    const session = kernel.Session.fromSourcesWithPreparedLibrary(JSON.stringify(list), lib);
    const M = core.createModel(JSON.parse(session.toFullJson(false, "passthrough")));
    session.free();
    return M;
};
for (const change of expected.changes) check(`gaps: ${change.name}`, () => {
    // the change is in the file that contains the text: the organization or the project
    const target = files.filter((f) => [METHODOLOGY_FILE, PROJECT_FILE].includes(f.name) && f.text.replace(/\r\n/g, "\n").includes(change.from));
    same(target.length === 1 && target[0].text.replace(/\r\n/g, "\n").split(change.from).length, 2, "the changed text occurs once");
    const M = modelOf(files.map((f) => (f === target[0] ? { ...f, text: f.text.replace(/\r\n/g, "\n").replace(change.from, () => change.to) } : f)));
    const found = gapsOf(core.readProject(M, core.findProjects(M).find((p) => p.name === "Delivery Drone Project").id).environment.capabilities).map(String);
    const before = expected.gaps.map(String);
    same(before.filter((g) => !found.includes(g)), change.closed.map(String), "closed gaps");
    same(found.filter((g) => !before.includes(g)), change.opened.map(String), "new gaps");
});

const library = modelOf(files.filter((f) => f.name !== PROJECT_FILE && !f.name.startsWith("examples/")));
check("levels: the viewer knows the levels of the library, in their order", () => {
    const literals = (qn) => library.all(library.byQName(qn).ownedMember).filter((e) => e["@type"] === "EnumerationUsage").map((e) => e.declaredName);
    same(literals("SECapability::CapabilityLevel"), core.CAPABILITY_LEVELS, "capability levels");
    same(literals("MBSEMethodology::CompetencyLevel"), core.COMPETENCY_LEVELS, "competency levels");
});
// What a definition declares, e.g. the capabilities a step provides: the names of their definitions
const declared = (qn) => { const base = library.byQName(qn); return (el) => core.featuresOf(library, el).filter((f) => f !== base && core.specializes(library, f, base)).map((f) => core.definitionsOf(library, f)[0]?.name); };
const concrete = (pkg) => library.all(library.byQName(pkg).ownedMember).filter((e) => e["@type"] === "ItemDefinition" && !e.isAbstract);
const membersOf = (pkg, type) => library.all(library.byQName(pkg).ownedMember).filter((e) => e["@type"] === type);
const provides = declared("MBSEMethodology::MethodologyBehavior::providedCapabilities");
const names = (list) => [...new Set(list)].sort();
check("library: the SYSMOD steps contribute to all capabilities, and each step to at least one", () => {
    const methods = membersOf("SYSMODMethodology::Methods", "ActionDefinition").filter((m) => core.specializes(library, m, library.byQName("MBSEMethodology::Method")));
    same(methods.filter((m) => !provides(m).length).map((m) => m.name), [], "steps without a capability");
    const nested = methods.flatMap((m) => core.featuresOf(library, m, "ActionUsage"));
    same(names([...methods, ...nested].flatMap(provides)), names(concrete("SECapability::Capabilities").map((c) => c.name)), "capabilities");
});
check("library: a step and the ISO/IEC/IEEE 15288 processes it refines contribute to the same capabilities", () => {
    const refined = new Map();
    for (const d of library.ofType("Dependency")) {
        const c = library.all(d.client)[0], s = library.all(d.supplier)[0];
        if (/^SYSMODMethodology::Methods::/.test(c?.qualifiedName) && /^ISO15288::Processes::/.test(s?.qualifiedName)) refined.set(c, [...(refined.get(c) || []), s]);
    }
    assert(refined.size >= 15, `only ${refined.size} refining steps found`);
    const wrong = [];
    for (const [step, processes] of refined) {
        for (const c of provides(step)) if (!processes.some((p) => provides(p).includes(c))) wrong.push(`${step.name}: ${c} by no process`);
        for (const p of processes) if (!provides(step).some((c) => provides(p).includes(c))) wrong.push(`${step.name}: nothing in common with ${p.name}`);
    }
    same(wrong, [], "differences");
});
check("library: every competency is required by a role and by a capability", () => {
    const all = names(concrete("SECompetency::Competencies").map((c) => c.name));
    const roles = [...membersOf("ISO15288::Roles", "PartDefinition"), ...membersOf("SYSMODMethodology::Roles", "PartDefinition")];
    same(names(roles.flatMap(declared("MBSEMethodology::Role::requiredCompetencies"))), all, "by the roles");
    same(names(concrete("SECapability::Capabilities").flatMap(declared("MBSEMethodology::Capability::requiredCompetencies"))), all, "by the capabilities");
});

// what the page shows: the sections and the documentation bar, built with a small stand-in for the DOM
{
    installDom();
    const source = await readFile(resolve(root, "src/sysmod-viewer.js"), "utf8");
    const ui = new Function(`${source}
        return { h, projectSections, addArtifactViews, docBar, environmentSection, readShownProject, configureHidden,
            use: (model, core_) => { aiModel = model; aiCore = core_; aiJobs = []; } };`)();
    const session = kernel.Session.fromSourcesWithPreparedLibrary(json, lib);
    const M = core.createModel(JSON.parse(session.toFullJson(false, "passthrough")));
    session.free();
    const id = core.findProjects(M).find((p) => p.name === "Delivery Drone Project").id;
    const show = (cfg) => {
        ui.configureHidden(cfg);
        const v = ui.readShownProject(core, M, id);
        ui.use(M, core);
        const page = ui.h("div", {}, ui.projectSections(v));
        ui.addArtifactViews(page, v);
        if (v.environment) page.append(ui.environmentSection(v.environment));
        const doc = ui.docBar(page, v);
        const map = page.querySelector(".sv-map");
        return {
            page,
            cells: map.querySelectorAll(".sv-cell").map((c) => c.textContent.replace(/ \((not )?in the model\)$/, "")),
            boxes: map.querySelectorAll(".sv-map-box-h").map((b) => b.textContent),
            stops: page.querySelector(".sv-zz").querySelectorAll(".sv-zz-stop").map((s) => s.textContent.replace(/ \(not in the model\)$/, "")),
            sections: page.querySelectorAll("section.sv-sec").map((s) => s.id),
            views: page.querySelectorAll(".sv-view").length,
            counted: Number(/Contents: (\d+) views/.exec(doc.textContent)[1]),
        };
    };
    let all;
    check("configuration: by default nothing is left out", () => {
        all = show({});
        for (const label of ["Functional Architecture", "Logical Architecture", "Product Architecture"]) assert(all.cells.includes(label), "cell " + label);
        same(all.sections.length, 12, "sections");
        same(all.stops.length, 16, "ZigZag stops");
        assert(all.page.querySelector("#sv-env"), "environment section");
        assert(all.cells.some((c) => c.startsWith("MBSE Environment: ")), "jump to the environment");
        same(all.counted, all.views, "counted views");
    });
    check("configuration: hideArtifacts leaves out cells, sections, views and ZigZag stops", () => {
        const r = show({ hideArtifacts: ["FUC", "LAC", "NOPE"] });
        for (const label of ["Functional Architecture", "Logical Architecture"]) assert(!r.cells.includes(label) && !r.stops.includes(label), "no " + label);
        assert(!r.page.querySelector("#sv-ctx-FUC") && !r.page.querySelector("#sv-ctx-LAC"), "no sections");
        assert(r.boxes.includes("Solution Architectures") && r.cells.includes("Product Architecture"), "the box keeps the product architecture");
        same(r.stops, all.stops.filter((s) => !/^(Functional|Logical) Architecture$/.test(s)), "order of the other stops");
        same(r.counted, r.views, "counted views");
        assert(r.counted < all.counted, "fewer views");
    });
    check("configuration: a box without cells is left out", () => {
        const r = show({ hideArtifacts: ["FUC", "LAC", "PAC"] });
        same(r.boxes, ["System Specification"], "boxes");
    });
    check("configuration: hideEnvironment", () => {
        const r = show({ hideEnvironment: true });
        assert(!r.page.querySelector("#sv-env"), "no environment section");
        assert(!r.cells.some((c) => c.startsWith("MBSE Environment")), "no jump to the environment");
    });
}

console.log(`\nSYSMOD viewer: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
