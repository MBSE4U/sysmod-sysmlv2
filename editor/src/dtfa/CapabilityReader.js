// Reads the capabilities, the required competencies and the assessments of an MBSE environment from the engine symbols
// (libraries MBSEMethodology, SECapability, SECompetency) as the data of capabilityGaps (capability-gaps.js).
//
// A capability is a property of the organization (OrgUnit::capabilities), a competency a property of the people who take on
// a role (Role::requiredCompetencies); the two never mix. The SYSMOD viewer reads the same data (readCapabilities).

const M = "MBSEMethodology::";
const BASES = [M + "Capability", M + "Competency"];
const lastSegment = id => String(id || "").split("::").pop();
const unquote = n => n.replace(/^'(.*)'$/, "$1");

/** The paths of names in a value, e.g. "(a, role.b)" -> [["a"], ["role", "b"]], "P::a" -> [["a"]]. */
function pathsIn(text) {
    const parts = String(text || "").trim().replace(/^\(([\s\S]*)\)$/, "$1").match(/(?:'(?:[^'\\]|\\.)*'|[^,'])+/g) || [];
    return parts.map(p => (p.trim().match(/(?:'(?:[^'\\]|\\.)*'|::|[^.'])+/g) || []).map(s => unquote((s.trim().match(/(?:'(?:[^'\\]|\\.)*'|[^:'])+/g) || [""]).pop().trim()))).filter(p => p.length && p[0]);
}

/**
 * @param {object} model the domain model: roles, organization units and methodology tree of the environment
 * @param {string} environmentId
 * @param {function(string): object|null} get the engine symbol of an id
 * @param {object} generals the general types reported by the engine: id -> { kind }
 */
export function readCapabilityData(model, environmentId, get, generals) {
    const environment = get(environmentId);
    const members = symbol => [...new Set([...(symbol && symbol.childIds || []), ...(symbol && symbol.inheritedIds || [])])].map(get).filter(Boolean);
    const having = (symbol, base) => members(symbol).filter(s => (s.generalIds || []).includes(base));
    const kindsOf = symbol => (symbol.generalIds || []).filter(id => !BASES.includes(id) && /Definition$/.test((generals[id] || get(id) || {}).kind || ""));
    const kindOf = symbol => kindsOf(symbol)[0] || null;
    // The value of a feature: declared in the element, or in an element that it redefines or subsets.
    const valueText = (symbol, name, depth = 0) => {
        const own = get(`${symbol.id}::${name}`);
        if (own && own.valueText) return own.valueText;
        for (const s of depth < 8 ? symbol.specializations || [] : []) {
            const general = s.targetId && !s.targetId.startsWith(M) && get(s.targetId), text = general && valueText(general, name, depth + 1);
            if (text) return text;
        }
        return "";
    };
    const namesIn = (symbol, name) => pathsIn(valueText(symbol, name)).map(p => p[p.length - 1]);
    const levelOf = (symbol, name) => lastSegment(valueText(symbol, name).trim()).replace(/^.*\./, "");
    const textOf = (symbol, name) => valueText(symbol, name).trim().replace(/^"([\s\S]*)"$/, "$1");
    const describe = symbol => ({ maturity: levelOf(symbol, "maturity"), indicator: textOf(symbol, "indicator"), levelDescription: textOf(symbol, "levelDescription") });
    const priorityOf = symbol => { const n = Number(valueText(symbol, "priority")); return n > 0 ? n : null; };

    // a unit binds capabilities of the environment or declares its own; the latter are capabilities of the environment, too
    const subsets = (symbol, base, depth = 0) => depth < 8 && (symbol.generalIds || []).some(id => id === base || (get(id) && subsets(get(id), base, depth + 1)));
    const owned = [];
    const units = model.orgUnitsOf(environmentId).map(u => {
        const unit = get(u.id);
        const own = members(unit).filter(c => c.name !== "capabilities" && subsets(c, `${M}OrgUnit::capabilities`));
        owned.push(...own);
        return { name: u.name, capabilities: unit ? [...namesIn(unit, "capabilities"), ...own.map(c => c.name)] : [] };
    });
    const provided = [], required = [];
    for (const { element } of model.methodologyTree(environmentId)) {
        const behavior = get(element.id);
        if (!behavior) continue;
        for (const [name, list] of [["providedCapabilities", provided], ["requiredCapabilities", required]]) {
            for (const c of having(behavior, `${M}MethodologyBehavior::${name}`)) {
                if (c.name === name) continue;
                list.push({ behavior: element.name, name: c.name, kinds: kindsOf(c), names: pathsIn(c.valueText).map(p => p[p.length - 1]) });
            }
            for (const n of namesIn(behavior, name)) list.push({ behavior: element.name, name: n, kinds: [], names: [n] });
        }
    }
    const ratings = definition => members(environment).filter(a => (a.generalIds || []).includes(definition)).flatMap(a => having(a, `${definition}::ratings`));
    return {
        capabilities: [...new Set([...having(environment, `${M}MBSEEnvironment::capabilities`), ...owned])].map(c => ({
            id: c.id, name: c.name, kind: kindOf(c), units: units.filter(u => u.capabilities.includes(c.name)).map(u => u.name), ...describe(c),
            competencies: having(c, `${M}Capability::requiredCompetencies`).map(kindOf).filter(Boolean),
        })),
        provided, required,
        capabilityRatings: ratings("SECapability::CapabilityAssessment").map(r => ({ capability: namesIn(r, "capability")[0], current: levelOf(r, "currentLevel"), target: levelOf(r, "targetLevel"), priority: priorityOf(r) })),
        roles: model.inScope(model.roles, environmentId).map(r => ({
            id: r.id, name: r.name,
            competencies: having(get(r.id), `${M}Role::requiredCompetencies`).map(c => ({ name: c.name, kind: kindOf(c), required: levelOf(c, "requiredLevel"), ...describe(c) })),
        })),
        competencyRatings: ratings("SECompetency::CompetencyAssessment").map(r => {
            const path = pathsIn(valueText(r, "competency"))[0] || [];
            return { role: path[path.length - 2], competency: path[path.length - 1], current: levelOf(r, "currentLevel"), priority: priorityOf(r) };
        }),
    };
}
