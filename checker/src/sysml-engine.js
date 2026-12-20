/* sysml-engine.js: the SysML v2 engine of the checker, as the SYSMOD Checker and mbse4u.com use it.
   Source: checker/src/ of MBSE4U/sysmod-sysmlv2. mbse4u.com takes over an unchanged copy (its SYSMOD sync): change it there, not on the website.
   Engine: sysml-toolkit by Open-MBEE (@sysml/wasm, Rust compiled to WebAssembly), Apache License 2.0 (LICENSE-sysml-toolkit.txt).
   Standard library: OMG SysML v2 library, EPL-2.0 (LICENSE-EPL-2.0.txt, THIRD-PARTY-NOTICES.md).

   This file translates between the engine and its users, so that the editor <sysml-check> (sysml-check.js),
   the page /sysmod/model/ of mbse4u.com (sysmod-model.js) and scripts in Node do not depend on the engine's API:

     const api = await startEngine({ wasm, bundle, snapshot });   // bytes of sysmlv2_bg.wasm, text of the library, its snapshot
                                                                  // optional: kernel = the module sysmlv2.js, if it is not next to this file
     api.check([{ name: 'a.sysml', text }])  -> { diagnostics: [...], roots: ['P'] }
     api.elements(sources)  -> the elements of the model as SysML v2 API JSON (for the SYSMOD checks, sysmod-viewer-core.js)
     api.call('ParseFile', JSON.stringify({ content, language }))  -> { result: { diagnostics, root: { childIds } } } | { error }

   A diagnostic: { severity, code, stage, message, unit, span: { startLine, startCol, endLine, endCol } }, 1-based,
   columns counted in UTF-16 code units (the engine counts bytes; the editor counts characters), end exclusive.
   Pure ES module: runs in the browser and in Node. */
/** The files of the engine that startEngine needs (all gzipped; the caller decompresses them). */
export const FILES = { wasm: 'sysmlv2_bg.wasm.gz', bundle: 'sysml-library.json.gz', snapshot: 'sysml-library.libcache.gz' };

/** 1-based byte column -> 1-based UTF-16 column in the given line. */
export function byteToUtf16Col(line, byteCol) {
  if (!line || byteCol <= 1) return byteCol || 1;
  let bytes = 0, i = 0;
  while (i < line.length && bytes < byteCol - 1) {
    const c = line.codePointAt(i);
    bytes += c < 0x80 ? 1 : c < 0x800 ? 2 : c < 0x10000 ? 3 : 4;
    i += c >= 0x10000 ? 2 : 1;
  }
  return i + 1 + Math.max(0, byteCol - 1 - bytes); // beyond the end of the line: keep counting
}

/** Engine findings -> the site's diagnostics (positions converted, duplicates removed). */
export function toDiagnostics(findings, sources) {
  const lines = new Map(sources.map((s) => [s.name, s.text.split('\n')]));
  const seen = new Set(), out = [];
  for (const f of findings) {
    const key = [f.severity, f.unit, f.line, f.col, f.endLine, f.endCol, f.message].join('|');
    if (seen.has(key)) continue; // the parse check and the session both report the context checks
    seen.add(key);
    const ls = lines.get(f.unit) ?? [];
    const startLine = f.line || 0, endLine = f.endLine || startLine;
    out.push({
      severity: f.severity === 'warn' ? 'warning' : f.severity,
      code: f.rule || f.stage || '',
      stage: f.stage,
      message: f.message,
      unit: f.unit,
      span: startLine ? {
        startLine, startCol: byteToUtf16Col(ls[startLine - 1], f.col || 1),
        endLine, endCol: byteToUtf16Col(ls[endLine - 1], f.endCol || f.col || 1),
      } : undefined,
    });
  }
  return out.sort((a, b) => (a.unit < b.unit ? -1 : a.unit > b.unit ? 1 : 0) || (a.span?.startLine ?? 0) - (b.span?.startLine ?? 0) || (a.span?.startCol ?? 0) - (b.span?.startCol ?? 0));
}

const asText = (e) => (typeof e === 'string' ? e : e?.message || String(e));

/**
 * Starts the engine and prepares the standard library (about two seconds).
 * @param {{ wasm: BufferSource, bundle: string, snapshot?: Uint8Array, kernel?: object }} files  kernel: the module sysmlv2.js (default: the one next to this file)
 */
export async function startEngine({ wasm, bundle, snapshot, kernel }) {
  kernel ??= await import('./sysmlv2.js');
  await kernel.default({ module_or_path: wasm });
  const library = new kernel.PreparedLibrary(bundle, snapshot ?? undefined);
  const version = kernel.version();
  let broken = null; // after an internal error the module instance must not be used again (README of @sysml/wasm)

  /** Checks one or more units: parse and context checks always; references and semantics when every unit parses. */
  function check(sources) {
    if (broken) throw new Error(broken);
    const json = JSON.stringify(sources);
    try {
      const findings = JSON.parse(kernel.checkSyntax(json));
      let roots = [];
      if (!findings.some((f) => f.stage === 'parse')) {
        const session = kernel.Session.fromSourcesWithPreparedLibrary(json, library);
        try {
          findings.push(...JSON.parse(session.check()));
          roots = session.roots().map((e) => session.name(e)).filter(Boolean);
        } finally { session.free(); }
      }
      return { diagnostics: toDiagnostics(findings, sources), roots, parsed: !findings.some((f) => f.stage === 'parse') };
    } catch (e) {
      if (e instanceof WebAssembly.RuntimeError) broken = `The engine stopped after an internal error (${e.message}). Reload the page to restart it.`;
      throw new Error(broken || asText(e));
    }
  }

  /** The elements of the model (library elements included) as the SysML v2 API delivers them; for the SYSMOD checks. */
  function elements(sources, mode = 'passthrough') {
    if (broken) throw new Error(broken);
    try {
      const session = kernel.Session.fromSourcesWithPreparedLibrary(JSON.stringify(sources), library);
      try { return JSON.parse(session.toFullJson(false, mode)); } finally { session.free(); }
    } catch (e) {
      if (e instanceof WebAssembly.RuntimeError) broken = `The engine stopped after an internal error (${e.message}). Reload the page to restart it.`;
      throw new Error(broken || asText(e));
    }
  }

  return {
    version,
    check,
    elements,
    /** The call the site used with the previous engine (OpenSysML): one text, JSON in, JSON out. */
    call(method, json) {
      if (method !== 'ParseFile') return JSON.stringify({ error: { message: `unknown method ${method}` } });
      try {
        const { content = '', language = 'sysml' } = JSON.parse(json);
        const r = check([{ name: language === 'kerml' ? 'model.kerml' : 'model.sysml', text: content }]);
        return JSON.stringify({ result: { diagnostics: r.diagnostics, root: { childIds: r.roots }, parsed: r.parsed } });
      } catch (e) { return JSON.stringify({ error: { message: asText(e) } }); }
    },
  };
}
