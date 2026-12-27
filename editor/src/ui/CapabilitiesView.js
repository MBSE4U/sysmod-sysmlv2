// Capabilities and competencies of an MBSE environment and their gaps (doc/Capability-Gaps.md), clearly separated:
// - Capabilities of the organization: what it can achieve with its people, processes and tools (SECapability)
// - Competencies of the people: what the people who take on a role must know and be able to do (SECompetency)
// Read-only: a click on a capability shows its declaration in the text, on a role opens the role.
//
// Events: "reveal" { id }, "open" { id }

import { analyzeCapabilities } from "../dtfa/DtfaAnalyzer.js";

function escapeHtml(s) {
    return String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}

const words = n => (n ? escapeHtml(n.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase()) : '<span class="fv-muted">–</span>');
const list = names => (names.length ? escapeHtml(names.join(", ")) : '<span class="fv-muted">–</span>');
const gapText = r => (r.gap === null ? '<span class="fv-muted">not assessed</span>' : r.gap ? `<strong class="cv-gap">${r.gap} level${r.gap === 1 ? "" : "s"}</strong>` : "none");

/** The content of the view as HTML; also used by the smoke test. */
export function capabilitiesHtml(environment, result) {
    if (!result || !result.used) {
        return `<div class="fv-empty"><p>${escapeHtml(environment.name)} declares no capabilities and no levels of competencies yet.</p>
            <p>Declare what the organization must be able to do, e.g. <code>occurrence verification : SECapability::Capabilities::SystemVerificationCapability :&gt; capabilities;</code>,
            and the levels at which the roles require competencies; then assess both. See doc/Capability-Gaps.md.</p></div>`;
    }
    const table = (label, head, rows) => `<table class="fv-table cv-table" aria-label="${label}"><thead><tr>${head.map(h => `<th scope="col">${h}</th>`).join("")}</tr></thead>
        <tbody>${rows.map(([first, ...rest]) => `<tr><th scope="row">${first}</th>${rest.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
    const gaps = type => {
        const own = result.gaps.filter(g => g.type === type);
        return own.length ? `<ul class="cv-gaps">${own.map(g => `<li class="${g.severity}" data-rule="${g.rule}"><span class="cv-mark">${g.severity === "warning" ? "Gap" : "Open"}</span>
            <span>${escapeHtml(g.message)} <span class="fv-muted">${g.rule}${g.priority ? ` · priority ${g.priority}` : ""}</span></span></li>`).join("")}</ul>`
            : `<p class="fv-muted">No ${type} gaps.</p>`;
    };
    const described = (rows, name) => {
        const list = rows.filter(r => r.indicator || r.levelDescription);
        return list.length ? `<details class="cv-described"><summary>Indicators and meaning of the levels (${list.length})</summary><ul>${list.map(r => `<li><strong>${escapeHtml(name(r))}</strong>${r.indicator ? ` – Indicator: ${escapeHtml(r.indicator)}` : ""}${r.levelDescription ? ` Levels: ${escapeHtml(r.levelDescription)}` : ""}</li>`).join("")}</ul></details>` : "";
    };
    const link = (attribute, id, name) => `<button type="button" class="fv-link" data-${attribute}="${escapeHtml(id)}">${escapeHtml(name)}</button>`;
    return `<div class="cv-page">
        <section aria-labelledby="cv-capabilities"><h2 id="cv-capabilities">Capabilities of the organization</h2>
            <p class="fv-muted">What the organization can achieve, with its people, processes and tools.</p>
            ${result.capabilities.length ? table("Capabilities", ["Capability", "Kind", "Organization unit", "Contributing steps", "Maturity", "Current", "Target", "Gap"],
                result.capabilities.map(c => [link("reveal", c.id, c.name), escapeHtml(c.kind) || "–", list(c.units), list(c.contributors), words(c.maturity), words(c.current), words(c.target), gapText(c)])) : ""}
            ${described(result.capabilities, c => c.name)}
            ${gaps("capability")}</section>
        <section aria-labelledby="cv-competencies"><h2 id="cv-competencies">Competencies of the people</h2>
            <p class="fv-muted">What the people who take on a role must know and be able to do.</p>
            ${result.competencies.length ? table("Competencies", ["Role", "Competency", "Maturity", "Current", "Required", "Gap"],
                result.competencies.map(c => [link("open", c.id, c.role), escapeHtml(c.kind), words(c.maturity), words(c.current), words(c.required), gapText(c)])) : ""}
            ${described(result.competencies, c => `${c.role}: ${c.kind}`)}
            ${gaps("competency")}</section>
    </div>`;
}

export class CapabilitiesView extends EventTarget {
    constructor(container) {
        super();
        this.root = container;
        this.root.classList.add("capabilities-view");
        this.root.addEventListener("click", e => {
            const reveal = e.target.closest("[data-reveal]"), open = e.target.closest("[data-open]");
            if (reveal) this.dispatchEvent(new CustomEvent("reveal", { detail: { id: reveal.dataset.reveal } }));
            else if (open) this.dispatchEvent(new CustomEvent("open", { detail: { id: open.dataset.open } }));
        });
    }

    show({ model, environmentId, message }) {
        const environment = model && environmentId ? model.get(environmentId) : null;
        this.root.innerHTML = environment ? capabilitiesHtml(environment, analyzeCapabilities(environment))
            : `<div class="fv-empty">${model ? "Select an MBSE environment to see its capabilities and competencies." : escapeHtml(message || "Waiting for the model check…")}</div>`;
    }
}
