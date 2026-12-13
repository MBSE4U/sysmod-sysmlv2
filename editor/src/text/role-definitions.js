// The role definitions of a set of documents: the part definitions that specialize MBSEMethodology::Role, directly or
// through other role definitions (e.g. SYSMODMethodology::Roles::SystemArchitect :> ISO15288Processes::Stakeholders::
// SystemArchitect :> MBSEMethodology::Role). They are the types a role of an MBSE environment can have.
//
// The engine reports only the library elements that the user's documents use, so the choices are read from the text
// of the documents (libraries included), with the outline of sysml-text.js.

import { buildOutline } from "./sysml-text.js";

export const ROLE = "MBSEMethodology::Role";

const NAME = "(?:[A-Za-z_][A-Za-z0-9_]*|'[^']*')";
const GENERALS = new RegExp(`(?::>(?!>)|\\bspecializes\\b)\\s*(${NAME}(?:::${NAME})*(?:\\s*,\\s*${NAME}(?:::${NAME})*)*)`);

/**
 * @param {{name: string, content: string}[]} documents
 * @returns {{id: string, name: string, namespace: string, document: string, doc: string}[]} sorted by namespace and name
 */
export function roleDefinitions(documents) {
    const defs = [];
    for (const document of documents) {
        const text = document.content || "";
        const visit = (node, path) => {
            for (const child of node.children) {
                const header = text.slice(child.start, child.bodyOpen !== null ? child.bodyOpen : child.end);
                const id = child.name ? [...path, child.name].join("::") : null;
                if (id && /^\s*(?:abstract\s+)?part\s+def\b/.test(header)) {
                    const generals = (GENERALS.exec(header.slice(child.nameEnd - child.start)) || [, ""])[1]
                        .split(",").map(s => s.trim()).filter(Boolean);
                    const body = child.bodyOpen !== null ? text.slice(child.bodyOpen + 1, child.bodyClose ?? child.end) : "";
                    const doc = (/^\s*doc\s*\/\*([\s\S]*?)\*\//.exec(body) || [, ""])[1].replace(/^\s*\*\s?/gm, "").replace(/\s+/g, " ").trim();
                    defs.push({ id, name: child.name, namespace: path.join("::"), document: document.name, generals, doc });
                }
                if (child.name && child.bodyOpen !== null) visit(child, [...path, child.name]);
            }
        };
        visit(buildOutline(text), []);
    }
    // A general type is written relative to the namespace of the definition or qualified: resolve it to a definition id.
    const byId = new Map(defs.map(d => [d.id, d]));
    const resolve = (ref, namespace) => {
        if (ref === ROLE) return ROLE;
        const parts = namespace ? namespace.split("::") : [];
        for (let i = parts.length; i >= 0; i--) {
            const candidate = [...parts.slice(0, i), ref].join("::");
            if (byId.has(candidate)) return candidate;
        }
        return byId.has(ref) ? ref : null;
    };
    const roles = new Set([ROLE]);
    for (let changed = true; changed;) {
        changed = false;
        for (const d of defs) {
            if (roles.has(d.id)) continue;
            if (d.generals.some(g => roles.has(resolve(g, d.namespace)))) { roles.add(d.id); changed = true; }
        }
    }
    return defs.filter(d => roles.has(d.id))
        .map(({ generals, ...d }) => d)
        .sort((a, b) => a.namespace.localeCompare(b.namespace) || a.name.localeCompare(b.name));
}
