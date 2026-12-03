// Editing the relations of roles, tools, methods and processes, and products: shared by the table, the diagram and the
// form of an element. A relation has the label of its section (e.g. "Supports" of a method, "Authoritative tool of" of a
// tool); ✎ chooses its entries in a dialog, × removes one. The changes go to the model as commands:
// - setBehaviorFeatures: the features of methods (primaryPerformer, additionalPerformers, facilitationTools, inputs,
//   outputs); inherited methods, e.g. the SYSMOD steps, are redefined in the environment
// - setToolProducts: Tool::ownedProducts (authoritative tool) and Tool::additionalProducts
// - setRoleUnits: the organization units a role is assigned to (OrgUnit::assignedRoles)

import { Role, Tool, Method, Process, Artifact } from "../dtfa/model.js";
import { connections } from "./ElementGraph.js";
import { formDialog } from "./FormDialog.js";

/** The kind of an element for its relations: "role", "tool", "method" or "product". */
export function relationKind(element) {
    return element instanceof Role ? "role" : element instanceof Tool ? "tool"
        : element instanceof Method || element instanceof Process ? "method" : element instanceof Artifact ? "product" : null;
}

/**
 * The relations that can be edited, by kind and label: how they are stored (apply), the feature, what can be chosen,
 * whether the stored side is the other element (reverse, e.g. "Responsible for" of a role sets the primaryPerformer of
 * methods), and whether only one entry is allowed (single).
 */
export const RELATIONS = {
    method: {
        "Responsible": { apply: "behavior", feature: "primaryPerformer", choose: "roles", single: true },
        "Supports": { apply: "behavior", feature: "additionalPerformers", choose: "roles" },
        "Tools": { apply: "behavior", feature: "facilitationTools", choose: "tools" },
        "Inputs": { apply: "behavior", feature: "inputs", choose: "products" },
        "Outputs": { apply: "behavior", feature: "outputs", choose: "products" },
    },
    role: {
        "Responsible for": { apply: "behavior", feature: "primaryPerformer", choose: "methods", reverse: true },
        "Supports": { apply: "behavior", feature: "additionalPerformers", choose: "methods", reverse: true },
        "Organization units": { apply: "units", choose: "units" },
    },
    tool: {
        "Facilitates": { apply: "behavior", feature: "facilitationTools", choose: "methods", reverse: true },
        "Authoritative tool of": { apply: "tool", feature: "ownedProducts", choose: "products" },
        "Additional products": { apply: "tool", feature: "additionalProducts", choose: "products" },
    },
    product: {
        "Produced by": { apply: "behavior", feature: "outputs", choose: "methods", reverse: true },
        "Needed by": { apply: "behavior", feature: "inputs", choose: "methods", reverse: true },
        "Authoritative tool": { apply: "tool", feature: "ownedProducts", choose: "tools", reverse: true, single: true },
        "Additional tools": { apply: "tool", feature: "additionalProducts", choose: "tools", reverse: true },
    },
};

export class RelationEditor {
    /**
     * @param {{model, environmentId, editable?, libraryEditing?}} state the view state
     * @param {function(string, string, object)} emit runs a command: emit(command, id, args)
     */
    constructor(state, emit) {
        this.state = state;
        this.emit = emit;
    }

    get model() { return this.state.model; }
    get environmentId() { return this.state.environmentId; }

    /**
     * True if the relations of an element can be changed: an editable model and an MBSE environment that is not a library
     * (unless the libraries are edited). Methods inherited from a library are redefined in the environment.
     */
    canEdit(element) {
        const environment = this.model && this.model.get(this.environmentId);
        return !!(element && this.state.editable !== false && !element.external && environment && (!environment.library || this.state.libraryEditing));
    }

    /** The relation of an element with a label, or null if it cannot be edited. */
    relation(element, label) {
        const kind = relationKind(element);
        return (kind && RELATIONS[kind][label]) || null;
    }

    /** True if the relation of an element with a label can be edited here. */
    editable(element, label) {
        const relation = this.relation(element, label);
        if (!relation || !this.canEdit(element)) return false;
        if (relation.apply === "units") return this.model.orgUnitsOf(this.environmentId).length > 0;
        return true;
    }

    /** The current value of a feature of a method, as the diagram and the table show it. */
    featureValue(c, method, feature) {
        if (feature === "primaryPerformer") return c.performers(method, ["primary"]);
        if (feature === "additionalPerformers") return c.performers(method, ["additional"]);
        if (feature === "facilitationTools") return c.performers(method, ["tool"]);
        if (feature === "inputs") return c.inputsOf(method).filter(Boolean);
        if (feature === "outputs") return c.outputsOf(method).filter(Boolean);
        return [];
    }

    context(element, label) {
        const relation = this.relation(element, label);
        if (!relation) return null;
        const { model, environmentId } = this;
        const c = connections(model, environmentId);
        const byName = (a, b) => a.name.localeCompare(b.name);
        const candidates = {
            roles: () => model.inScope(model.roles, environmentId),
            tools: () => model.inScope(model.tools, environmentId),
            // All products: those of the environment and its methodology first, then those of the libraries
            // (e.g. SYSMODProcesses::Products::SystemSpecification).
            products: () => {
                const used = [...model.inScope(model.artifacts, environmentId), ...c.behaviors.flatMap(b => [...c.inputsOf(b), ...c.outputsOf(b)])].filter(Boolean);
                const first = [...new Set(used)].sort(byName);
                return [...first, ...model.artifacts.filter(a => !first.includes(a)).sort(byName)];
            },
            methods: () => c.behaviors,
            units: () => model.orgUnitsOf(environmentId),
        }[relation.choose]();
        let current;
        if (relation.apply === "units") current = model.unitsOfRole(element.id, environmentId);
        else if (relation.apply === "tool") current = relation.reverse
            ? model.inScope(model.tools, environmentId).filter(t => t.products[relation.feature].some(p => p.productId === element.id))
            : element.products[relation.feature].map(p => model.get(p.productId)).filter(Boolean);
        else current = relation.reverse
            ? c.behaviors.filter(m => this.featureValue(c, m, relation.feature).includes(element))
            : this.featureValue(c, element, relation.feature);
        return { element, label, relation, c, candidates, current: [...new Set(current)] };
    }

    /** The current entries of a relation (e.g. for the form). */
    current(element, label) {
        const ctx = this.context(element, label);
        return ctx ? ctx.current : [];
    }

    /** Runs the change of a relation to the chosen entries (ids), with an optional new product. */
    apply(ctx, chosen, { newProduct = null, label } = {}) {
        const { element, relation, c, current } = ctx;
        label = label || `change ${ctx.label.toLowerCase()} of ${element.name}`;
        if (relation.apply === "units") {
            this.emit("setRoleUnits", element.id, { environmentId: this.environmentId, unitIds: chosen });
            return;
        }
        if (relation.apply === "tool") {
            const changes = [];
            if (!relation.reverse) changes.push({ toolId: element.id, feature: relation.feature, productIds: chosen });
            else for (const tool of new Set([...current, ...chosen.map(id => this.model.get(id)).filter(Boolean)])) {
                const was = current.includes(tool), now = chosen.includes(tool.id);
                if (was === now) continue;
                const ids = tool.products[relation.feature].map(p => p.productId).filter(id => id !== element.id);
                changes.push({ toolId: tool.id, feature: relation.feature, productIds: now ? [...ids, element.id] : ids });
            }
            if (changes.length) this.emit("setToolProducts", element.id, { changes, label });
            return;
        }
        const changes = [];
        if (!relation.reverse) changes.push({ id: element.id, feature: relation.feature, ids: chosen });
        else for (const method of new Set([...current, ...chosen.map(id => this.model.get(id)).filter(Boolean)])) {
            const was = current.includes(method), now = chosen.includes(method.id);
            if (was === now) continue;
            const value = this.featureValue(c, method, relation.feature).map(e => e.id).filter(id => id !== element.id);
            changes.push({ id: method.id, feature: relation.feature, ids: now ? (relation.feature === "primaryPerformer" ? [element.id] : [...value, element.id]) : value });
        }
        if (newProduct) {
            if (!changes.some(ch => ch.id === element.id)) changes.push({ id: element.id, feature: relation.feature, ids: chosen });
            changes.find(ch => ch.id === element.id).newProduct = newProduct;
        }
        if (changes.length) this.emit("setBehaviorFeatures", element.id, { environmentId: this.environmentId, changes, label });
    }

    /** Chooses the entries of a relation in a dialog. */
    async edit(element, label) {
        const ctx = this.context(element, label);
        if (!ctx) return;
        const { relation, candidates, current } = ctx;
        const path = u => { const names = []; for (let x = u; x; x = this.model.get(x.parentId)) names.unshift(x.name); return names.join(" › "); };
        const ordered = [...new Set([...current, ...candidates])].filter(Boolean);
        const options = ordered.map(e => ({ value: e.id,
            label: relation.choose === "units" ? path(e) : e.library && !current.includes(e) ? `${e.name} (library)` : e.name }));
        const fields = [relation.single
            ? { name: "chosen", label, type: "radio", value: current[0] ? current[0].id : "", options: [{ value: "", label: "(none)" }, ...options] }
            : { name: "chosen", label, type: "checkboxes", value: current.map(e => e.id), options }];
        // A new product: for the inputs and outputs of a method.
        const newProduct = relation.apply === "behavior" && relation.choose === "products";
        if (newProduct) fields.push({ name: "newProduct", label: "New product (optional)", value: "",
            hint: `Adds a product to the MBSE environment ${this.model.nameOf(this.environmentId, "")} and to the ${label.toLowerCase()} of ${element.name}.` });
        const values = await formDialog({ title: `${label} – ${element.name}`, submitLabel: "Save", fields });
        if (!values) return;
        const chosen = relation.single ? (values.chosen ? [values.chosen] : []) : values.chosen;
        this.apply(ctx, chosen, { newProduct: newProduct && values.newProduct ? values.newProduct : null });
    }

    /** Removes one entry of a relation. */
    remove(element, label, targetId) {
        const ctx = this.context(element, label);
        if (!ctx) return;
        this.apply(ctx, ctx.current.map(e => e.id).filter(id => id !== targetId),
            { label: `remove ${this.model.nameOf(targetId, targetId)} from ${label.toLowerCase()} of ${element.name}` });
    }
}
