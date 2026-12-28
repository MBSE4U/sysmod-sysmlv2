// Shared by the single-file builds of the viewer (viewer/tools/build.mjs) and of the checker (checker/tools/build.mjs).

// A minimal bundler for the module style of the scripts: exported declarations ("export function|class|const ...") and an export
// list ("export { a, b as c };"); no imports. Each module becomes a function scope that returns its exports. Anything else fails the
// build instead of producing a broken file.
export function bundle(id, source, where) {
    const exported = [];
    let code = source.replace(/^export\s+((?:async\s+)?function\*?|class|const|let|var)\s+([A-Za-z_$][\w$]*)/gm, (_, kind, name) => {
        exported.push(name);
        return `${kind} ${name}`;
    });
    code = code.replace(/^export\s*\{([^}]*)\};?[ \t]*$/gm, (_, list) => {
        for (const item of list.split(",").map((x) => x.trim()).filter(Boolean)) {
            const m = /^([\w$]+)(?:\s+as\s+([\w$]+))?$/.exec(item);
            if (!m) throw new Error(`${where}: unsupported export ${item}`);
            exported.push(m[2] ? `${m[2]}: ${m[1]}` : m[1]);
        }
        return "";
    });
    const rest = /^\s*(import|export)\b[^(\n]*$/m.exec(code);
    if (rest) throw new Error(`${where}: unsupported module syntax: ${rest[0].trim()}`);
    return `const ${id} = (() => {\n${code.trim()}\nreturn { ${exported.join(", ")} };\n})();\n`;
}
/** Inline scripts end at the first "</script"; the code must not contain it. */
export function inlineScript(code, where) {
    if (/<\/script|<!--/i.test(code)) throw new Error(`${where} contains "</script" or "<!--" and cannot be inlined`);
    return code;
}
