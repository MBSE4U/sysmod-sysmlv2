// A very small stand-in for the DOM, just enough to build the sections and the documentation bar of the viewer in Node.
class Node_ {
    constructor(tag) { this.tagName = tag; this.childNodes = []; this.parent = null; this.attributes = {}; this.dataset = {}; this.className = ""; this.hidden = false; }
    append(...kids) { for (const k of kids) { const n = typeof k === "string" ? text(k) : k; n.remove(); n.parent = this; this.childNodes.push(n); } }
    prepend(k) { this.append(k); this.childNodes.unshift(this.childNodes.pop()); }
    after(...kids) { let at = this.parent.childNodes.indexOf(this); for (const n of kids) { n.remove(); n.parent = this.parent; this.parent.childNodes.splice(++at, 0, n); } }
    replaceChildren(...kids) { for (const c of [...this.childNodes]) c.remove(); this.append(...kids); }
    remove() { if (this.parent) this.parent.childNodes.splice(this.parent.childNodes.indexOf(this), 1); this.parent = null; }
    setAttribute(k, v) { this.attributes[k] = String(v); if (k === "class") this.className = String(v); if (k.startsWith("data-")) this.dataset[k.slice(5)] = String(v); }
    getAttribute(k) { return this.attributes[k] ?? null; }
    set id(v) { this.attributes.id = v; }
    get id() { return this.attributes.id || ""; }
    addEventListener() {}
    get textContent() { return this.tagName === "#text" ? this.value : this.childNodes.map((c) => c.textContent).join(""); }
    set textContent(v) { this.replaceChildren(text(String(v))); }
    get classList() {
        const list = () => this.className.split(/\s+/).filter(Boolean);
        return { contains: (c) => list().includes(c), add: (c) => { this.className = [...new Set([...list(), c])].join(" "); }, remove: (c) => { this.className = list().filter((x) => x !== c).join(" "); }, toggle: () => {} };
    }
    // selectors: tag, .class and #id, combined, also as a list "a, b"
    matches(selector) {
        return selector.split(",").some((part) => {
            const m = part.trim().match(/^([\w-]*)((?:[.#][\w-]+)*)$/);
            return !!m && (!m[1] || this.tagName === m[1]) && (m[2].match(/[.#][\w-]+/g) || []).every((x) => (x[0] === "#" ? this.id === x.slice(1) : this.classList.contains(x.slice(1))));
        });
    }
    querySelectorAll(selector) { return this.childNodes.flatMap((c) => (c.tagName === "#text" ? [] : [...(c.matches(selector) ? [c] : []), ...c.querySelectorAll(selector)])); }
    querySelector(selector) { return this.querySelectorAll(selector.replace(/:scope > /, ""))[0] || null; }
    closest(selector) { for (let n = this; n; n = n.parent) if (n.matches(selector)) return n; return null; }
    contains(other) { for (let n = other; n; n = n.parent) if (n === this) return true; return false; }
    compareDocumentPosition() { return 4; }
}
const text = (value) => Object.assign(new Node_("#text"), { value, nodeType: 3 });

export function installDom() {
    globalThis.Node = { DOCUMENT_POSITION_FOLLOWING: 4 };
    globalThis.document = {
        createElement: (tag) => Object.assign(new Node_(tag), { nodeType: 1 }),
        createElementNS: (_, tag) => Object.assign(new Node_(tag), { nodeType: 1 }),
        createTextNode: text,
        getElementById: () => null,
    };
}
