// Organization: the organization units of an MBSE environment and the roles assigned to them (MBSEMethodology::OrgUnit,
// a simplified OMG Organization Structure Metamodel, OSM). For the modeling of processes: which unit's people perform
// the roles, and so the methods of the methodology.
//
// Left: the units as a tree (+ Unit adds a top-level unit, e.g. a company or a supplier). Right: the unit shown, with
// the switch Diagram | Table | Form | Text:
// - Diagram: the organization chart of the environment, the unit shown highlighted; each unit with its kind, its
//   assigned roles and its reporting line besides the hierarchy (reports to)
// - Table: the properties of the unit (kind, description) and its relations (part of, sub-units, assigned roles,
//   reports to, and, through its roles, the methods it is responsible for and supports); editable
// Single clicks only: a click on a unit shows it, on a role opens the role.
//
// Events: "select" { id }, "open" { id }, "form" { id }, "reveal" { id }, "command" { command, id, args }

import { OrgUnit } from "../dtfa/model.js";
import { ORG_UNIT_KINDS } from "../workspace/TextModelEditor.js";
import { formDialog } from "./FormDialog.js";
import { splitterHandle, makeResizable } from "./splitter.js";
import { embedInto, inEmbed } from "./ElementsView.js";

function escapeHtml(s) {
    return String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}

export const kindLabel = kind => (ORG_UNIT_KINDS.find(k => k.value === kind) || { label: "" }).label;

export class OrganizationView extends EventTarget {
    /** "diagram" or "table" */
    static mode = "diagram";

    constructor(container) {
        super();
        this.root = container;
        this.root.classList.add("el-view", "organization-view");
        this.currentId = null;
        makeResizable(this.root, { pane: ".el-list", variable: "--el-list-width", key: "element-list", min: 220 });
        this.root.addEventListener("click", e => { if (!inEmbed(e)) this.onClick(e); });
        this.root.addEventListener("change", e => { if (inEmbed(e)) return;
            if (e.target.matches("[data-unit-kind]")) this.command("setOrgUnit", e.target.dataset.unitKind, { kind: e.target.value });
        });
        this.root.addEventListener("input", e => { if (inEmbed(e)) return; if (e.target.matches("[data-live-doc]")) this.scheduleDoc(e.target); });
        this.root.addEventListener("focusout", e => { if (inEmbed(e)) return; if (e.target.matches("[data-live-doc]")) this.flushDoc(); });
        this.root.addEventListener("keydown", e => { if (inEmbed(e)) return;
            const node = e.target.closest("[data-unit]");
            if (node && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); this.showUnit(node.dataset.unit); }
        });
    }

    command(command, id, args) {
        this.dispatchEvent(new CustomEvent("command", { detail: { command, id, args } }));
    }

    showUnit(id) {
        this.currentId = id;
        this.dispatchEvent(new CustomEvent("select", { detail: { id } }));
    }

    onClick(e) {
        const t = sel => e.target.closest(sel);
        let n;
        if ((n = t("[data-org-mode]"))) { OrganizationView.mode = n.dataset.orgMode; this.show(this.state); return; }
        if ((n = t("[data-org-form]"))) { this.dispatchEvent(new CustomEvent("form", { detail: { id: n.dataset.orgForm } })); return; }
        if ((n = t("[data-org-text]"))) { this.dispatchEvent(new CustomEvent("reveal", { detail: { id: n.dataset.orgText } })); return; }
        if ((n = t("[data-add-unit]"))) { this.command("addOrgUnit", n.dataset.addUnit); return; }
        if ((n = t("[data-rename-unit]"))) { this.command("rename", n.dataset.renameUnit); return; }
        if ((n = t("[data-delete-unit]"))) { this.command("delete", n.dataset.deleteUnit); return; }
        if ((n = t("[data-edit-roles]"))) { this.editRoles(n.dataset.editRoles); return; }
        if ((n = t("[data-remove-role]"))) { this.removeRole(n.dataset.unitId, n.dataset.removeRole); return; }
        if ((n = t("[data-edit-reports]"))) { this.editReportsTo(n.dataset.editReports); return; }
        if ((n = t("[data-remove-reports]"))) { this.command("setOrgUnit", n.dataset.removeReports, { reportsToId: null }); return; }
        if ((n = t("[data-open-element]"))) { this.dispatchEvent(new CustomEvent("open", { detail: { id: n.dataset.openElement } })); return; }
        if ((n = t("[data-unit]"))) { this.showUnit(n.dataset.unit); return; }
    }

    // ---------- editing ----------

    async editRoles(unitId) {
        const { model, environmentId } = this.state;
        const unit = model.get(unitId);
        const roles = model.inScope(model.roles, environmentId);
        const assignedElsewhere = id => model.unitsOfRole(id, environmentId).filter(u => u.id !== unitId).map(u => u.name);
        const values = await formDialog({
            title: `Roles of ${unit.name}`, submitLabel: "Save",
            fields: [{ name: "roles", label: "Assigned roles", type: "checkboxes", value: unit.roleIds,
                options: roles.map(r => { const other = assignedElsewhere(r.id); return { value: r.id, label: other.length ? `${r.name} (also ${other.join(", ")})` : r.name }; }) }],
        });
        if (values) this.command("setOrgUnit", unitId, { roleIds: values.roles });
    }

    removeRole(unitId, roleId) {
        const unit = this.state.model.get(unitId);
        this.command("setOrgUnit", unitId, { roleIds: unit.roleIds.filter(id => id !== roleId) });
    }

    async editReportsTo(unitId) {
        const { model, environmentId } = this.state;
        const unit = model.get(unitId);
        // Not the unit itself, nor its sub-units.
        const below = new Set([unitId]);
        for (let grew = true; grew;) { grew = false; for (const u of model.orgUnitsOf(environmentId)) if (u.parentId && below.has(u.parentId) && !below.has(u.id)) { below.add(u.id); grew = true; } }
        const options = model.orgUnitsOf(environmentId).filter(u => !below.has(u.id)).map(u => ({ value: u.id, label: this.path(u) }));
        const values = await formDialog({
            title: `${unit.name} reports to`, submitLabel: "Save",
            fields: [{ name: "to", label: "Reports to (besides the hierarchy)", type: "radio", value: unit.reportsToId || "",
                options: [{ value: "", label: "(none)" }, ...options] }],
        });
        if (values) this.command("setOrgUnit", unitId, { reportsToId: values.to || null });
    }

    scheduleDoc(field) {
        clearTimeout(this.liveTimer);
        this.live = { id: field.dataset.id, field };
        this.liveTimer = setTimeout(() => this.flushDoc(), 400);
    }

    flushDoc() {
        clearTimeout(this.liveTimer);
        const live = this.live;
        this.live = null;
        if (!live) return;
        const text = live.field.value.trim();
        if (text === (live.field.dataset.original || "").trim()) return;
        live.field.dataset.original = live.field.value;
        this.command("setDoc", live.id, { text });
    }

    // ---------- rendering ----------

    path(unit) {
        const names = [];
        for (let u = unit; u; u = this.state.model.get(u.parentId)) names.unshift(u.name);
        return names.join(" › ");
    }

    show(state) {
        const field = document.activeElement;
        const live = field && this.root.contains(field) && field.matches("[data-live-doc]")
            ? { id: field.dataset.id, value: field.value, start: field.selectionStart, end: field.selectionEnd } : null;
        this.render(state);
        if (live) {
            const again = this.root.querySelector(`[data-live-doc][data-id="${CSS.escape(live.id)}"]`);
            if (again) {
                again.value = live.value;
                if (this.live && this.live.id === live.id) this.live.field = again;
                again.focus({ preventScroll: true });
                again.setSelectionRange(live.start, live.end);
            }
        }
    }

    render(state) {
        this.state = state;
        const { model, environmentId } = state;
        if (!model) { this.root.innerHTML = `<div class="fv-empty">${escapeHtml(state.message || "Waiting for the model check…")}</div>`; return; }
        const environment = environmentId ? model.get(environmentId) : null;
        if (!environment) {
            this.root.innerHTML = `<div class="fv-empty"><p>Select an MBSE environment to model its organization.</p></div>`;
            return;
        }
        const units = model.orgUnitsOf(environmentId);
        const selected = model.get(state.selectedId);
        if (selected instanceof OrgUnit && units.includes(selected)) this.currentId = selected.id;
        if (!units.some(u => u.id === this.currentId)) this.currentId = units[0] ? units[0].id : null;
        const current = model.get(this.currentId);
        const editable = state.editable !== false && (!environment.library || state.libraryEditing);
        const editableUnit = u => editable && !u.external && u.environmentId === environmentId && (!u.library || state.libraryEditing);

        const children = id => units.filter(u => u.parentId === id);
        const roots = units.filter(u => !u.parentId || !units.some(p => p.id === u.parentId));
        const listItem = (u, depth) => `<li><button type="button" class="el-item${u.id === this.currentId ? " selected" : ""}" data-unit="${escapeHtml(u.id)}" style="padding-left:${12 + depth * 16}px">
                <span class="org-dot org-${escapeHtml(u.kind || "none")}" aria-hidden="true"></span>${escapeHtml(u.name)}
                ${u.kind ? `<span class="el-kind">${escapeHtml(kindLabel(u.kind))}</span>` : ""}</button></li>${children(u.id).map(c => listItem(c, depth + 1)).join("")}`;

        const right = current ? this.unitPane(model, environment, units, current, editableUnit(current), editable) : `<div class="fv-empty">
                <p>No organization units yet.</p>
                <p>Add the company and its departments or teams, and external partners such as suppliers; then assign the roles of the environment to them.</p>
                ${editable ? `<p><button type="button" data-add-unit="${escapeHtml(environment.id)}">+ Unit</button></p>` : ""}</div>`;

        const aside = `<aside class="el-list" aria-label="Organization units">
                <div class="el-list-head"><h2>Organization <span class="el-count">${units.length}</span></h2>
                    <p class="fv-muted el-context">of ${escapeHtml(environment.name)}</p></div>
                <div class="el-list-actions">${editable ? `<button type="button" data-add-unit="${escapeHtml(environment.id)}" title="Add a top-level unit, e.g. the company or a supplier">+ Unit</button>` : ""}</div>
                <ul class="el-items org-items">${roots.map(u => listItem(u, 0)).join("")}</ul>
                ${units.length ? "" : `<p class="fv-muted el-none">No organization units in ${escapeHtml(environment.name)}.</p>`}
                ${splitterHandle("Width of the list of organization units")}
            </aside>`;
        // The form or the text of the unit right of the list (state.embed, see App.browserTab).
        if (embedInto(this.root, aside, state.embed)) return;
        this.root.innerHTML = `${aside}<section class="el-graph org-pane">${right}</section>`;
    }

    unitPane(model, environment, units, unit, canEdit, editable) {
        const mode = OrganizationView.mode;
        const id = escapeHtml(unit.id);
        const toolbar = `<div class="dg-toolbar"><strong class="eg-name">${escapeHtml(unit.name)}</strong>
                <span class="ev-modes" role="group" aria-label="Show ${escapeHtml(unit.name)} as">
                    <button type="button" data-org-mode="diagram" class="${mode === "diagram" ? "active" : ""}" aria-pressed="${mode === "diagram"}" title="The organization chart of ${escapeHtml(environment.name)}">Diagram</button>
                    <button type="button" data-org-mode="table" class="${mode === "table" ? "active" : ""}" aria-pressed="${mode === "table"}" title="${escapeHtml(unit.name)} as a table">Table</button>
                    <button type="button" data-org-form="${id}" aria-pressed="false" title="The form of ${escapeHtml(unit.name)}">Form</button>
                    <button type="button" data-org-text="${id}" aria-pressed="false" title="The declaration of ${escapeHtml(unit.name)} in the text">Text</button>
                </span>
                ${canEdit ? `<button type="button" data-add-unit="${id}" title="Add a sub-unit to ${escapeHtml(unit.name)}">+ Sub-unit</button>
                    <button type="button" class="fv-link" data-rename-unit="${id}">Rename</button>
                    <button type="button" class="fv-link" data-delete-unit="${id}">Delete</button>` : ""}
                <span class="dg-status">${escapeHtml(kindLabel(unit.kind) || "Organization unit")} · ${unit.roleIds.length} role${unit.roleIds.length === 1 ? "" : "s"}</span></div>`;
        return toolbar + (mode === "table" ? this.unitTable(model, environment, units, unit, canEdit) : this.chart(model, units, unit, editable));
    }

    /** The organization chart: the units as boxes in their hierarchy, with kind, roles and reporting line. */
    chart(model, units, current) {
        const children = id => units.filter(u => u.parentId === id);
        const roots = units.filter(u => !u.parentId || !units.some(p => p.id === u.parentId));
        const node = u => {
            const reports = u.reportsToId && model.get(u.reportsToId);
            return `<li>
                <div class="oc-node org-${escapeHtml(u.kind || "none")}${u.id === current.id ? " selected" : ""}" data-unit="${escapeHtml(u.id)}" tabindex="0" role="button"
                        title="${escapeHtml(`${u.name}${u.doc ? `\n${u.doc}` : ""}\nClick: show the unit`)}">
                    ${u.kind ? `<span class="oc-kind">${escapeHtml(kindLabel(u.kind))}</span>` : ""}
                    <strong class="oc-name">${escapeHtml(u.name)}</strong>
                    ${u.roleIds.length ? `<span class="oc-roles">${u.roleIds.map(r => `<button type="button" class="oc-role" data-open-element="${escapeHtml(r)}" title="Open the role ${escapeHtml(model.nameOf(r))}">${escapeHtml(model.nameOf(r))}</button>`).join("")}</span>` : ""}
                    ${reports ? `<span class="oc-reports" title="Reports to ${escapeHtml(reports.name)} besides the hierarchy">⇢ reports to ${escapeHtml(reports.name)}</span>` : ""}
                </div>
                ${children(u.id).length ? `<ul>${children(u.id).map(node).join("")}</ul>` : ""}
            </li>`;
        };
        const unassigned = model.inScope(model.roles, this.state.environmentId).filter(r => !units.some(u => u.roleIds.includes(r.id)));
        return `<div class="oc-page">
                <ul class="oc-tree">${roots.map(node).join("")}</ul>
                ${unassigned.length ? `<p class="oc-unassigned"><span class="fv-muted">Roles without an organization unit:</span> ${unassigned.map(r => `<button type="button" class="oc-role" data-open-element="${escapeHtml(r.id)}">${escapeHtml(r.name)}</button>`).join(" ")}</p>` : ""}
            </div>`;
    }

    /** The table of a unit: its properties and its relations, editable. */
    unitTable(model, environment, units, unit, canEdit) {
        const id = escapeHtml(unit.id);
        const namespace = unit.id.split("::").slice(0, -1).join("::") + "::";
        const link = (e, extra = "") => `<button type="button" class="fv-link" ${e instanceof OrgUnit ? `data-unit="${escapeHtml(e.id)}"` : `data-open-element="${escapeHtml(e.id)}"`}${e.doc ? ` title="${escapeHtml(e.doc)}"` : ""}>${escapeHtml(e.name)}</button>${extra}`;
        const edit = (attr, label) => canEdit ? ` <button type="button" class="el-edit" ${attr} title="${escapeHtml(label)}" aria-label="${escapeHtml(label)}">✎</button>` : "";
        const parent = model.get(unit.parentId);
        const subUnits = units.filter(u => u.parentId === unit.id);
        const roles = unit.roleIds.map(r => model.get(r)).filter(Boolean);
        const reports = model.get(unit.reportsToId);
        const reportedBy = units.filter(u => u.reportsToId === unit.id);
        // Through its roles: the methods the unit is responsible for and supports.
        const behaviors = model.inScope([...model.processes, ...model.methods], environment.id);
        const performedBy = kind => behaviors.filter(b => model.performersOf(b, environment.id, [kind]).some(r => unit.roleIds.includes(r.id)));
        const responsible = performedBy("primary"), supports = performedBy("additional").filter(b => !responsible.includes(b));
        const rows = [
            ["Part of", parent ? [link(parent)] : [], ""],
            ["Sub-units", subUnits.map(u => link(u, u.kind ? ` <span class="fv-muted">${escapeHtml(kindLabel(u.kind))}</span>` : "")),
                canEdit ? ` <button type="button" class="el-edit" data-add-unit="${id}" title="Add a sub-unit" aria-label="Add a sub-unit">+</button>` : ""],
            ["Assigned roles", roles.map(r => link(r, canEdit ? ` <button type="button" class="el-remove" data-remove-role="${escapeHtml(r.id)}" data-unit-id="${id}" title="Remove ${escapeHtml(r.name)}" aria-label="Remove ${escapeHtml(r.name)}">×</button>` : "")),
                edit(`data-edit-roles="${id}"`, `Choose the roles of ${unit.name}`)],
            ["Reports to", reports ? [link(reports, canEdit ? ` <button type="button" class="el-remove" data-remove-reports="${id}" title="Remove the reporting line" aria-label="Remove the reporting line">×</button>` : "")] : [],
                edit(`data-edit-reports="${id}"`, `Choose the unit ${unit.name} reports to`)],
            ["Reported to by", reportedBy.map(u => link(u)), ""],
            ["Responsible for", responsible.map(b => link(b)), "", "through its roles"],
            ["Supports", supports.map(b => link(b)), "", "through its roles"],
        ];
        const body = rows.map(([label, items, action, note]) => `<tr>
                <th scope="row">${escapeHtml(label)}${action}${note ? `<br><span class="fv-muted el-note">${escapeHtml(note)}</span>` : ""}</th>
                <td>${items.length ? items.join('<span class="org-sep">, </span>') : '<span class="fv-muted">–</span>'}</td></tr>`).join("");
        const description = canEdit
            ? `<textarea class="fv-doc el-doc" data-live-doc data-id="${id}" data-original="${escapeHtml(unit.doc || "")}" rows="${Math.min(8, Math.max(2, (unit.doc || "").split("\n").length + 1))}"
                placeholder="Description of ${escapeHtml(unit.name)}" title="Changes the file as you type">${escapeHtml(unit.doc || "")}</textarea>`
            : `<span>${escapeHtml(unit.doc) || '<span class="fv-muted">–</span>'}</span>`;
        const kind = canEdit
            ? `<select data-unit-kind="${id}" aria-label="Kind of ${escapeHtml(unit.name)}"><option value=""${unit.kind ? "" : " selected"}>(none)</option>${ORG_UNIT_KINDS.map(k => `<option value="${k.value}"${k.value === unit.kind ? " selected" : ""}>${escapeHtml(k.label)}</option>`).join("")}</select>`
            : escapeHtml(kindLabel(unit.kind) || "–");
        return `<div class="el-table-page">
                <table class="fv-table el-table el-properties"><tbody>
                    <tr><th scope="row">Organization unit</th><td><span class="el-namespace">${escapeHtml(namespace)}</span><strong>${escapeHtml(unit.name)}</strong> <span class="fv-muted">· ${escapeHtml(unit.document || "")}</span></td></tr>
                    <tr><th scope="row">Kind</th><td>${kind}</td></tr>
                    <tr><th scope="row">Description</th><td>${description}</td></tr>
                </tbody></table>
                ${canEdit ? "" : `<p class="fv-line fv-muted">${unit.environmentId !== environment.id ? `Declared in ${escapeHtml(model.nameOf(unit.environmentId, "another environment"))}; change it there.` : 'The MBSE environment is a library: switch on "Edit the libraries" to change it.'}</p>`}
                <table class="fv-table el-table"><thead><tr><th>Relation</th><th>Elements</th></tr></thead><tbody>${body}</tbody></table>
            </div>`;
    }
}
