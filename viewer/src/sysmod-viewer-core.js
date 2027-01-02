/* sysmod-viewer-core.js: reads a SYSMOD project from the elements of a SysML v2 model, as the SysML v2 REST API delivers them.
   Pure ES module without dependencies: runs in the browser (page /tools/sysmod-viewer/) and in Node (scripts/test-sysmod-viewer.mjs).

   Port of the reading part of github.com/Open-MBEE/sysmod-sysmlv2-api (sysmod_api_helpers.py) and
   github.com/MBSE4U/mbse4u_sysmlv2_helpers (Apache License 2.0, Tim Weilkiens and contributors), adapted to SYSMOD v5
   (SYSMOD::Project with brownfieldContext, systemIdeaContext, specificationContext, functionalContext, logicalContext,
   productContext and their *Impl white box variants). Differences to the Python original:
     - The whole commit is loaded once (paged), then everything is read locally. No request per element.
     - Roles of the project are found by their DIRECT redefinition/subsetting of the library feature (:>> problemStatement),
       not by any specialization: specificationContext also specializes systemIdeaContext, the direct relation tells them apart.
     - Read-only. No AI, no writing commits.

     const model = createModel(elements);          // elements: array of SysML v2 API element objects (with derived properties)
     const projects = findProjects(model);          // [{ id, name, qualifiedName }]
     const view = readProject(model, projects[0].id);   // everything the viewer shows, plain data, see readProject()
*/

export const SYSMOD = {
  project: 'SYSMOD::Project',
  soi: 'SYSMOD::SystemContext::systemOfInterest',
  actors: 'SYSMOD::SystemContext::actors',
  useCases: 'SYSMOD::SystemContext::useCases',
};

/** The contexts of a SYSMOD v5 project, in the order of the SYSMOD Map. key = map id, role = feature of SYSMOD::Project. */
export const CONTEXTS = [
  { key: 'BFAC', role: 'brownfieldContext', title: 'Brownfield Architecture', space: 'solution' },
  { key: 'SIC', role: 'systemIdeaContext', title: 'System Idea Architecture', space: 'solution' },
  { key: 'SC', role: 'specificationContext', title: 'System Specification Architecture', space: 'problem' },
  { key: 'FUC', role: 'functionalContext', title: 'Functional Architecture', space: 'solution' },
  { key: 'LAC', role: 'logicalContext', title: 'Logical Architecture', space: 'solution' },
  { key: 'PAC', role: 'productContext', title: 'Product Architecture', space: 'solution' },
];

const ref = (r) => (r && typeof r === 'object' ? r['@id'] : r) || null;
const refs = (v) => (Array.isArray(v) ? v : v ? [v] : []).map(ref).filter(Boolean);

/** Element access over an array of elements. Unknown ids (e.g. the standard library, not part of the project) give null. */
export function createModel(elements) {
  const byId = new Map();
  for (const e of elements) if (e && e['@id']) byId.set(e['@id'], e);
  let byQName = null, byType = null, annotations = null;
  const M = {
    size: byId.size,
    get: (r) => byId.get(ref(r)) ?? null,
    all: (rs) => refs(rs).map((id) => byId.get(id)).filter(Boolean),
    /** first element with this qualified name; library elements are preferred over model elements with the same name */
    byQName(qn) {
      if (!byQName) {
        byQName = new Map();
        for (const e of byId.values()) if (e.qualifiedName && !byQName.has(e.qualifiedName)) byQName.set(e.qualifiedName, e);
      }
      return byQName.get(qn) ?? null;
    },
    ofType(t) {
      if (!byType) {
        byType = new Map();
        for (const e of byId.values()) { const k = e['@type']; if (!byType.has(k)) byType.set(k, []); byType.get(k).push(e); }
      }
      return byType.get(t) ?? [];
    },
    /** ids of the metadata definitions applied to an element (#user, #system, ...), from the MetadataUsages */
    metadataOf(el) {
      if (!annotations) {
        annotations = new Map();
        for (const mu of M.ofType('MetadataUsage')) {
          const def = M.get(mu.metadataDefinition) || M.all(mu.definition)[0];
          if (!def) continue;
          for (const a of refs(mu.annotatedElement)) { if (!annotations.has(a)) annotations.set(a, []); annotations.get(a).push(def); }
        }
      }
      return annotations.get(ref(el)) ?? [];
    },
  };
  return M;
}

// ---------- your own .sysml files and the SYSMOD library ----------
// The same rule as in the SysML v2 checker (public/tools/sysml-check/<version>/sysml-check.js, which keeps a copy of these
// three functions): your own packages win, the library fills in only the packages you do not bring along.

const PKG = /\bpackage\s+(?:<\s*(?:'[^']*'|[\w$]+)\s*>\s*)?('[^']*'|[A-Za-z_$][\w$]*)/g;
const stripComments = (src) => src.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/\/\/.*$/gm, '').replace(/"(?:[^"\\]|\\.)*"/g, '""');
const unq = (n) => n.replace(/^'(.*)'$/, '$1');

/** All packages a text declares (at any depth), e.g. "library package <S> SYSMOD {" -> SYSMOD */
export function declaredPackages(src) {
  const s = new Set();
  for (const m of stripComments(src).matchAll(PKG)) s.add(unq(m[1]));
  return s;
}

/** The packages a file declares at its top level (brace depth 0) */
export function topPackages(src) {
  const code = stripComments(src).replace(/'[^']*'/g, (m) => m.replace(/[{}]/g, ' ')), out = [];
  let depth = 0, last = 0;
  const visit = (upto) => { if (depth === 0) for (const m of code.slice(last, upto).matchAll(PKG)) out.push(unq(m[1])); };
  for (let i = 0; i < code.length; i++) {
    const c = code[i];
    if (c === '{' || c === '}') { visit(i); last = i + 1; depth = Math.max(0, depth + (c === '{' ? 1 : -1)); }
  }
  visit(code.length);
  return out;
}

/**
 * The library files to read together with your own files: all, except those whose top-level packages one of your files
 * declares (e.g. your adapted SYSMOD.sysml, whatever its file name) or that have the name of one of your files.
 * @returns {{ files: {name,text}[], own: string[], added: string[] }} own = library packages that you bring along
 */
export function libraryFilesFor(own, lib) {
  const names = new Set(own.map((f) => f.name)), declared = new Set(own.flatMap((f) => [...declaredPackages(f.text)]));
  const ownPkgs = new Set(), files = [];
  for (const f of lib) {
    const roots = topPackages(f.text);
    const mine = roots.filter((n) => declared.has(n));
    if (mine.length || names.has(f.name)) mine.forEach((n) => ownPkgs.add(n));
    else files.push(f);
  }
  return { files, own: [...ownPkgs], added: files.flatMap((f) => topPackages(f.text)) };
}

/** An element of the SYSMOD library itself (SYSMOD, SYSMOD15288, SYSMOD4AI, SYSMODViews …) or of another library */
export const isLibrary = (el) => !!el && (el.isLibraryElement === true || /^SYSMOD[A-Za-z0-9_]*::/.test(el.qualifiedName || ''));

export const nameOf = (el) => (el && (el.name ?? el.declaredName ?? el.shortName ?? el.declaredShortName)) || '';

/** The general elements of an element: what it redefines, subsets, is typed by, specializes. */
function generals(M, el) {
  const out = [];
  for (const s of M.all(el.ownedSpecialization)) { const g = ref(s.general); if (g) out.push(g); }
  // some servers omit ownedSpecialization on usages: typing and redefinition are specializations as well
  for (const t of refs(el.type)) out.push(t);
  return out;
}

/** Does el specialize target (transitively, also over typing)? el === target counts. */
export function specializes(M, el, target) {
  const goal = ref(target);
  if (!el || !goal) return false;
  const seen = new Set(), todo = [ref(el)];
  while (todo.length) {
    const id = todo.pop();
    if (id === goal) return true;
    if (seen.has(id)) continue;
    seen.add(id);
    const e = M.get(id);
    if (e) todo.push(...generals(M, e));
  }
  return false;
}

/** Does el redefine or subset target directly (:>> target, :> target)? */
export function directlySpecializes(M, el, target) {
  const goal = ref(target);
  return M.all(el.ownedSpecialization).some((s) => ref(s.general) === goal);
}

/** Documentation text of an element; with viaDefinition the documentation of its definition if it has none of its own. */
export function docOf(M, el, viaDefinition = true) {
  if (!el) return '';
  const own = M.all(el.documentation).map((d) => cleanDoc(d.body)).filter(Boolean);
  if (own.length) return own.join('\n\n');
  // the text of the definition, but not the generic text of a SYSMOD library definition ("Base element for concerns.")
  if (viaDefinition) for (const d of definitionsOf(M, el)) { if (isLibrary(d)) continue; const t = docOf(M, d, false); if (t) return t; }
  return '';
}

/** The most specific definitions of a usage: a definition that another one of the list specializes is left out. */
export function definitionsOf(M, el) {
  const defs = M.all(el?.definition ?? el?.type);
  return defs.filter((d) => !defs.some((o) => o !== d && specializes(M, o, d)));
}

/** Removes the comment layout that some servers keep in the body (leading asterisks of continued lines). */
export function cleanDoc(body) {
  if (typeof body !== 'string') return '';
  return body.replace(/^\s*\/\*+|\*+\/\s*$/g, '').split('\n').map((l) => l.replace(/^\s*\*\s?/, '').trim()).join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

/**
 * All features of an element, effective: its own and the inherited ones, a redefined feature replaced by its redefinition.
 * Computed here over the generalizations (typing, subclassification, subsetting, redefinition), because not every server
 * delivers the derived inheritedFeature; what the server delivers in feature/inheritedFeature is added.
 */
export function featuresOf(M, el, type) {
  if (!el) return [];
  const all = M.effective ? M.effective(el) : effectiveFeatures(M, el);
  return type ? all.filter((f) => (Array.isArray(type) ? type.includes(f['@type']) : f['@type'] === type)) : all;
}
function effectiveFeatures(M, el) {
  const cache = (M._eff ||= new Map());
  const hit = cache.get(el['@id']);
  if (hit) return hit;
  cache.set(el['@id'], []);   // guards against cycles
  const out = [], seen = new Set(), redefined = new Set();
  const add = (f) => {
    if (!f || seen.has(f['@id']) || redefined.has(f['@id'])) return;
    seen.add(f['@id']);
    out.push(f);
    for (const r of M.all(f.ownedSpecialization)) if (r['@type'] === 'Redefinition') { const g = ref(r.redefinedFeature ?? r.general); if (g) redefined.add(g); }
  };
  for (const f of M.all(el.ownedFeature)) add(f);
  for (const g of generals(M, el)) { const ge = M.get(g); if (ge && ge !== el) for (const f of effectiveFeatures(M, ge)) add(f); }
  for (const f of M.all(el.feature)) add(f);
  for (const f of M.all(el.inheritedFeature)) add(f);
  // the nearest feature of a name wins (several paths of inheritance can bring redefinitions of the same feature)
  const names = new Set();
  const result = out.filter((f) => {
    if (redefined.has(f['@id'])) return false;
    const n = nameOf(f);
    if (!n) return true;
    if (names.has(n)) return false;
    names.add(n);
    return true;
  });
  cache.set(el['@id'], result);
  return result;
}
/** Only the owned features (no inherited ones) */
export const ownedFeaturesOf = (M, el, type) => M.all(el?.ownedFeature).filter((f) => !type || (Array.isArray(type) ? type.includes(f['@type']) : f['@type'] === type));

/** The feature of an element with this name (effective, inherited included) */
export const featureNamed = (M, el, name, type) => featuresOf(M, el, type).find((f) => nameOf(f) === name) || null;

/** Text of the value of an attribute (literal, enumeration literal, quantity, feature chain); '' if it has none. */
export function valueOf(M, feature) {
  if (!feature) return '';
  for (const r of M.all(feature.ownedRelationship)) {
    if (r['@type'] !== 'FeatureValue') continue;
    const t = exprText(M, M.get(r.value), 0);
    if (t !== '') return t;
  }
  return '';
}

/** A readable text of an expression. Keeps to the common cases of SYSMOD attribute values. */
export function exprText(M, e, depth = 0) {
  if (!e || depth > 8) return '';
  const t = e['@type'];
  if ('value' in e && /^Literal/.test(t)) return t === 'LiteralInfinity' ? '*' : String(e.value);
  if (t === 'LiteralInfinity') return '*';
  if (t === 'NullExpression') return '';
  if (t === 'FeatureReferenceExpression') return nameOf(M.get(e.referent));
  if (t === 'FeatureChainExpression') {
    const target = M.get(e.targetFeature);
    const chain = target && refs(target.chainingFeature).length ? M.all(target.chainingFeature).map(nameOf) : [nameOf(target)];
    const src = argsOf(M, e).map((a) => exprText(M, a, depth + 1)).filter(Boolean)[0];
    return [src, ...chain].filter(Boolean).join('.');
  }
  if (t === 'OperatorExpression') {
    const args = argsOf(M, e).map((a) => exprText(M, a, depth + 1));
    const op = e.operator;
    if (op === '[') return `${args[0] ?? ''} [${args[1] ?? ''}]`;
    if (op === ',') return args.filter(Boolean).join(', ');
    if (op === '-' && args.length === 1) return `-${args[0]}`;
    if (args.length === 2 && op) return `${args[0]} ${op} ${args[1]}`;
    return args.filter(Boolean).join(' ');
  }
  if (t === 'InvocationExpression') return `${nameOf(M.all(e.instantiatedType ?? e.type)[0])}(${argsOf(M, e).map((a) => exprText(M, a, depth + 1)).join(', ')})`;
  return '';
}
/** Arguments of an invocation: the values of its input parameters, in order. */
function argsOf(M, e) {
  const direct = M.all(e.argument);
  if (direct.length) return direct;
  const out = [];
  for (const p of M.all(e.ownedFeature)) {
    if (p.direction && p.direction !== 'in') continue;
    for (const r of M.all(p.ownedRelationship)) if (r['@type'] === 'FeatureValue') { const v = M.get(r.value); if (v) out.push(v); }
  }
  return out;
}

const valueNamed = (M, el, name) => valueOf(M, featureNamed(M, el, name, 'AttributeUsage'));

/** The SYSMOD projects of the model: elements with #project, otherwise definitions that specialize SYSMOD::Project. */
export function findProjects(M) {
  const lib = M.byQName(SYSMOD.project);
  const found = new Map();
  for (const mu of M.ofType('MetadataUsage')) {
    const def = M.get(mu.metadataDefinition) || M.all(mu.definition)[0];
    if (!def || !(def.declaredShortName === 'project' || def.qualifiedName === 'SYSMOD::ProjectMetadata')) continue;
    for (const a of M.all(mu.annotatedElement)) if (a !== lib) found.set(a['@id'], a);
  }
  if (!found.size && lib) {
    for (const d of M.ofType('OccurrenceDefinition')) if (d !== lib && !d.isLibraryElement && specializes(M, d, lib)) found.set(d['@id'], d);
  }
  return [...found.values()]
    .map((p) => ({ id: p['@id'], name: nameOf(p) || '(unnamed project)', qualifiedName: p.qualifiedName || '' }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

/** The features of the project that play a role of SYSMOD::Project (e.g. 'problemStatement'). */
function roleOf(M, project, role, { transitive = false } = {}) {
  const lib = M.byQName(`${SYSMOD.project}::${role}`);
  if (!lib) return [];
  const own = ownedFeaturesOf(M, project);
  const direct = own.filter((f) => f !== lib && directlySpecializes(M, f, lib));
  if (direct.length || !transitive) return direct;
  return own.filter((f) => f !== lib && specializes(M, f, lib));
}

/** Stereotype-like labels from the SYSMOD metadata on an element and the elements it redefines (#user, #system ...). */
function stereotypesOf(M, el) {
  const names = new Set();
  const seen = new Set(), todo = [el['@id']];
  while (todo.length && seen.size < 40) {
    const id = todo.pop();
    if (seen.has(id)) continue;
    seen.add(id);
    for (const d of M.metadataOf(id)) { const n = d.declaredShortName || nameOf(d); if (n) names.add(n); }
    const e = M.get(id);
    if (e) for (const s of M.all(e.ownedSpecialization)) if (s['@type'] !== 'FeatureTyping') { const g = ref(s.general); if (g) todo.push(g); }
  }
  return [...names];
}

const brief = (M, el) => (el ? { id: el['@id'], name: nameOf(el), type: el['@type'], doc: docOf(M, el) } : null);
const typeNames = (M, el) => definitionsOf(M, el).map(nameOf).filter(Boolean);

/** The feature that a feature redefines first (operator of the context definition for part :>> operator = droneOperator). */
function declarationOf(M, f) {
  let e = f;
  for (let i = 0; i < 12; i++) {
    const r = M.all(e.ownedSpecialization).find((s) => s['@type'] === 'Redefinition') || M.all(e.ownedRedefinition)[0];
    const g = r ? M.get(r.redefinedFeature ?? r.general) : null;
    if (!g || g.isLibraryElement) return e;
    e = g;
  }
  return e;
}
/** Features in the order of their declaration: a redefinition (e.g. an actor bound to a stakeholder in the project) keeps
 *  the place of the feature it redefines instead of moving to the end. Features of different owners keep their order. */
function inDeclarationOrder(M, list) {
  const pos = (f) => {
    const d = declarationOf(M, f), owner = M.get(d.owningType ?? d.owner);
    const i = owner ? M.all(owner.ownedFeature).indexOf(d) : -1;
    return { owner: owner ? owner['@id'] : null, i };
  };
  const keyed = list.map((f, k) => ({ f, k, ...pos(f) }));
  const owners = new Set(keyed.map((x) => x.owner));
  if (owners.size !== 1 || keyed.some((x) => x.i < 0)) return list;
  return keyed.sort((x, y) => x.i - y.i || x.k - y.k).map((x) => x.f);
}

/** For a variation (e.g. the product context after a trade study): the selected variant, i.e. the variant the variation is
 *  bound to (variation part ... = <variation>::<variant>). If the binding does not resolve to a variant: the first variant.
 *  Anything else is returned unchanged. */
function selectedVariant(M, el) {
  if (!el || !el.isVariation) return el;
  const variants = M.all(el.variant);
  if (!variants.length) return el;
  const fv = M.all(el.ownedMembership).find((m) => m['@type'] === 'FeatureValue');
  const target = fv ? M.get(M.get(ref(fv.value))?.referent) : null;
  return variants.find((v) => v === target) || variants[0];
}

/** System of interest, actors, connections and (white box) internal parts of a context. */
export function readContext(M, project, def) {
  const ctx = roleOf(M, project, def.role)[0];
  if (!ctx) return null;
  const impl = selectedVariant(M, roleOf(M, project, `${def.role}Impl`)[0] || null);
  const soiLib = M.byQName(SYSMOD.soi), actorsLib = M.byQName(SYSMOD.actors);
  const parts = featuresOf(M, ctx, 'PartUsage');
  const sois = parts.filter((p) => p !== soiLib && specializes(M, p, soiLib));
  const soi = sois.find((p) => !isLibrary(p)) || sois[0] || null;
  const actors = inDeclarationOrder(M, parts.filter((p) => p !== actorsLib && p !== soi && specializes(M, p, actorsLib)));
  // connections between the actors and the system (interfaces, connections), by the parts their ends point to
  // a feature stands for the soi or an actor if it is that part or one the part redefines (e.g. the part of the context definition)
  const match = (x) => {
    if (!x || x === soiLib || x === actorsLib) return null;
    if (soi && (x === soi || specializes(M, soi, x))) return soi;
    return actors.find((a) => a === x || specializes(M, a, x)) || null;
  };
  // the part (soi or actor) an end connects, and the port it connects at (operator.controlPort -> operator, controlPort)
  const partOfEnd = (end) => {
    let e = end, port = null;
    for (let i = 0; e && i < 6; i++) {
      const hit = match(e);
      if (hit) return { part: hit, port };
      if (e['@type'] === 'PortUsage' && !port) port = e;
      const chain = M.all(e.chainingFeature);
      if (chain.length) {
        const last = chain[chain.length - 1];
        if (last['@type'] === 'PortUsage') port = last;
        e = chain[0];
        continue;
      }
      const rs = M.all(e.ownedSpecialization).find((s) => s['@type'] === 'ReferenceSubsetting') || M.all(e.ownedReferenceSubsetting)[0];
      const next = rs ? M.get(rs.referencedFeature ?? rs.general) : null;
      if (next) { e = next; continue; }
      // a port of the soi (or of a part that redefines it) also stands for the soi
      const owner = match(M.get(e.owningType ?? e.owner));
      return owner ? { part: owner, port: port || (e['@type'] === 'PortUsage' ? e : null) } : null;
    }
    return null;
  };
  const links = [];
  for (const c of featuresOf(M, ctx, ['InterfaceUsage', 'ConnectionUsage', 'AllocationUsage', 'FlowUsage', 'SuccessionFlowUsage', 'BindingConnectorAsUsage'])) {
    if (c['@type'] === 'BindingConnectorAsUsage' || c['@type'] === 'AllocationUsage') continue;
    // the owned ends: the inherited ends of the library (actorPort, systemPort) point to the generic actors and soi
    const ends = M.all(c.ownedEndFeature).length ? M.all(c.ownedEndFeature) : M.all(c.connectorEnd).length ? M.all(c.connectorEnd) : M.all(c.relatedFeature);
    const hits = ends.map(partOfEnd).filter(Boolean);
    const ps = [...new Set(hits.map((x) => x.part))];
    if (ps.length === 2 && ps.includes(soi)) {
      const actor = ps.find((p) => p !== soi);
      const portOf = (part) => nameOf(hits.find((x) => x.part === part)?.port) || '';
      links.push({ id: c['@id'], name: nameOf(c), kind: c['@type'], actor: actor['@id'], actorPort: portOf(actor), systemPort: portOf(soi) });
    }
  }
  // white box: the system of interest of the Impl context, its parts
  let soiImpl = null;
  // the system of the model, not a generic one of the SYSMOD library (e.g. SystemContextImpl::systemOfInterestImpl)
  if (impl) {
    const candidates = featuresOf(M, impl, 'PartUsage').filter((p) => p !== soiLib && specializes(M, p, soiLib));
    soiImpl = candidates.find((p) => !isLibrary(p)) || candidates[0] || null;
  }
  const inner = featuresOf(M, soiImpl || soi, 'PartUsage').filter((p) => !p.isLibraryElement && !specializes(M, p, actorsLib));
  return {
    key: def.key, role: def.role, title: def.title,
    context: { ...brief(M, ctx), types: typeNames(M, ctx) },
    impl: impl ? brief(M, impl) : null,
    system: soi ? { ...brief(M, soi), types: typeNames(M, soi), stereotypes: stereotypesOf(M, soi), ports: portsOf(M, soi) } : null,
    systemImpl: soiImpl ? { ...brief(M, soiImpl), types: typeNames(M, soiImpl) } : null,
    actors: actors.map((a) => ({ ...brief(M, a), types: typeNames(M, a), stereotypes: stereotypesOf(M, a).filter((s) => s !== 'system'), ports: portsOf(M, a) })),
    links,
    parts: inner.map((p) => ({ ...brief(M, p), types: typeNames(M, p), multiplicity: multiplicityOf(M, p), ports: portsOf(M, p) })),
  };
}

/** The ports of a part (effective, without the generic ports of the SYSMOD library such as actorPorts, systemPorts) */
const portsOf = (M, el) => featuresOf(M, el, 'PortUsage').filter((p) => !isLibrary(p) && nameOf(p)).map((p) => ({ id: p['@id'], name: nameOf(p), types: typeNames(M, p) }));

/** "1..*", "0..1", "" from the multiplicity of a feature */
export function multiplicityOf(M, f) {
  const m = M.get(f?.multiplicity);
  if (!m) return '';
  const lo = exprText(M, M.get(m.lowerBound)), hi = exprText(M, M.get(m.upperBound));
  if (!lo && !hi) {
    const bounds = M.all(m.ownedFeature).map((b) => valueOf(M, b) || exprText(M, b));
    if (bounds.length === 2) return `${bounds[0]}..${bounds[1]}`;
    if (bounds.length === 1) return bounds[0];
    return '';
  }
  return lo && hi && lo !== hi ? `${lo}..${hi}` : hi || lo;
}

function readStakeholders(M, project) {
  const ownerLib = M.byQName(`${SYSMOD.project}::projectOwner`);
  const lib = M.byQName(`${SYSMOD.project}::projectStakeholders`);
  // all owned features that are stakeholders, also the project owner (:>> projectOwner, which :> projectStakeholders)
  const all = lib ? ownedFeaturesOf(M, project).filter((f) => f !== lib && f !== ownerLib && specializes(M, f, lib)) : [];
  return all.sort((a, b) => (ownerLib && specializes(M, b, ownerLib)) - (ownerLib && specializes(M, a, ownerLib))).map((p) => ({
    id: p['@id'],
    name: valueNamed(M, p, 'name') || nameOf(p),
    element: nameOf(p),
    types: typeNames(M, p),
    owner: !!ownerLib && specializes(M, p, ownerLib),
    doc: docOf(M, p),
    contact: valueNamed(M, p, 'contact'),
    risk: valueNamed(M, p, 'risk'),
    effort: valueNamed(M, p, 'effort'),
    categories: valueNamed(M, p, 'categories'),
  }));
}

/** Nested concerns/requirements of a root (the needs under stakeholderNeeds, the requirements under the specification) */
function nestedOf(M, root, types, depth = 0, seen = new Set()) {
  if (!root || depth > 6) return [];
  const out = [];
  for (const f of featuresOf(M, root, types)) {
    if (seen.has(f['@id']) || f.isLibraryElement || !nameOf(f)) continue;
    if (M.get(f.owningMembership)?.['@type'] === 'FramedConcernMembership') continue;   // frame x: a reference, not a nested need
    seen.add(f['@id']);
    out.push({ el: f, depth });
    out.push(...nestedOf(M, f, types, depth + 1, seen));
  }
  return out;
}

const subjectStakeholders = (M, el) => featuresOf(M, el)
  .filter((f) => f['@type'] === 'PartUsage' && M.all(f.owningMembership ? [f.owningMembership] : []).some((m) => m['@type'] === 'StakeholderMembership'))
  .map((f) => { const v = valueOf(M, f); return v && v !== nameOf(f) ? v.split('.').pop() : nameOf(f); })
  .filter(Boolean);

function readNeeds(M, project) {
  const root = roleOf(M, project, 'stakeholderNeeds')[0];
  return nestedOf(M, root, 'ConcernUsage').map(({ el, depth }) => ({
    id: el['@id'], depth,
    name: nameOf(el), shortName: el.shortName || el.declaredShortName || '',
    types: typeNames(M, el),
    doc: docOf(M, el),
    stakeholders: subjectStakeholders(M, el).join(', '),
    priority: valueNamed(M, el, 'priority'),
  }));
}

function readRequirements(M, project) {
  const root = roleOf(M, project, 'systemRequirementSpecification')[0];
  return {
    specification: root ? { ...brief(M, root), types: typeNames(M, root) } : null,
    requirements: nestedOf(M, root, ['RequirementUsage', 'ConcernUsage']).filter(({ el }) => el['@type'] === 'RequirementUsage').map(({ el, depth }) => ({
      id: el['@id'], depth,
      shortName: el.shortName || el.declaredShortName || M.all(el.definition).map((d) => d.shortName || d.declaredShortName).find(Boolean) || '',
      name: nameOf(el),
      types: typeNames(M, el),
      doc: docOf(M, el),
      motivation: valueNamed(M, el, 'motivation'),
      priority: valueNamed(M, el, 'priority'),
      obligation: valueNamed(M, el, 'obligation'),
      stability: valueNamed(M, el, 'stability'),
      stakeholders: subjectStakeholders(M, el).join(', '),
    })),
  };
}

function readUseCases(M, ctx) {
  if (!ctx) return [];
  const lib = M.byQName(SYSMOD.useCases);
  const el = M.get(ctx.context.id);
  return featuresOf(M, el, 'UseCaseUsage').filter((u) => u !== lib && !u.isLibraryElement).map((u) => {
    const objective = M.all(u.objectiveRequirement)[0]
      || featuresOf(M, u, 'RequirementUsage').find((r) => M.get(r.owningMembership)?.['@type'] === 'ObjectiveMembership');
    const subject = M.get(u.subjectParameter) || featuresOf(M, u).find((f) => M.get(f.owningMembership)?.['@type'] === 'SubjectMembership');
    // steps: the actions the use case (or its definition) owns and the actions its subject performs for it
    const steps = [];
    const ACTIONS = ['PerformActionUsage', 'ActionUsage', 'AcceptActionUsage', 'SendActionUsage'];
    for (const s of [u, ...definitionsOf(M, u)]) {
      const subj = M.get(s.subjectParameter) || ownedFeaturesOf(M, s).find((f) => M.get(f.owningMembership)?.['@type'] === 'SubjectMembership');
      for (const owner of [subj, s].filter(Boolean)) {
        for (const a of ownedFeaturesOf(M, owner, ACTIONS)) {
          const n = nameOf(a);
          if (n && !a.isLibraryElement && !steps.includes(n) && !/^(start|done|subactions|actions)$/.test(n)) steps.push(n);
        }
      }
    }
    const actors = M.all(u.actorParameter).map((a) => nameOf(a)).filter(Boolean);
    return {
      id: u['@id'],
      name: nameOf(u),
      types: typeNames(M, u),
      doc: docOf(M, objective) || docOf(M, u),
      subject: subject ? nameOf(subject) : '',
      actors: actors.join(', '),
      trigger: valueNamed(M, u, 'ucTrigger'),
      result: valueNamed(M, u, 'ucResult'),
      motivation: valueNamed(M, u, 'ucMotivation'),
      precondition: modelDoc(M, featureNamed(M, u, 'precondition')),
      postcondition: modelDoc(M, featureNamed(M, u, 'postcondition')),
      steps,
    };
  });
}

/** Documentation of a feature of the model; '' for the inherited feature of the SYSMOD library with its generic text */
const modelDoc = (M, f) => (f && !isLibrary(f) ? docOf(M, f) : '');

function readObjectives(M, project) {
  const root = roleOf(M, project, 'systemObjectives')[0];
  return {
    doc: docOf(M, root, false),
    items: nestedOf(M, root, 'ConcernUsage').map(({ el, depth }) => ({ id: el['@id'], depth, name: nameOf(el), types: typeNames(M, el), doc: docOf(M, el) })),
  };
}

/** The PLEML feature trees of the model: elements marked with the PLEML keyword #featureTree (metadata FeatureTreeMetadata,
 *  short name featureTree), e.g. #featureTree occurrence droneProductLineFeatureTree :> featureTrees { ... }. */
function readFeatureTrees(M) {
  const out = [], seen = new Set();
  for (const mu of M.ofType('MetadataUsage')) {
    const def = M.get(mu.metadataDefinition) || M.all(mu.definition)[0];
    if (!def || def.declaredShortName !== 'featureTree') continue;
    for (const a of M.all(mu.annotatedElement)) {
      if (seen.has(a['@id'])) continue;
      seen.add(a['@id']);
      out.push({ id: a['@id'], name: nameOf(a), qualifiedName: a.qualifiedName || nameOf(a) });
    }
  }
  return out;
}

/** The version of the SYSMOD library in the model: @SYSMOD { version = "5.1.4"; } on the SYSMOD package; '' if not stated */
export function sysmodVersionOf(M) {
  for (const mu of M.ofType('MetadataUsage')) {
    const def = M.get(mu.metadataDefinition) || M.all(mu.definition)[0];
    if (!def || nameOf(def) !== 'SYSMOD' || !/^SYSMOD::/.test(def.qualifiedName || 'SYSMOD::')) continue;
    const v = valueOf(M, featureNamed(M, mu, 'version'));
    if (v) return v;
  }
  return '';
}

/**
 * The SYSMOD view definitions that the sections of the viewer show (section id -> names in SYSMODMethodology::ViewDefinitions).
 * The project header is always shown; it has no entry.
 */
export const SECTION_VIEWS = {
  'sv-map': ['SYSMODMapView'],
  'sv-problem': ['ProblemStatementView'],
  'sv-idea': ['SystemIdeaView', 'SystemObjectivesView'],
  'sv-stakeholders': ['StakeholdersView'],
  'sv-needs': ['StakeholderNeedsView'],
  'sv-requirements': ['SystemRequirementsView'],
  'sv-usecases': ['UseCasesView', 'UseCaseFlowView'],
  'sv-ctx-BFAC': ['BrownfieldArchitectureView'],
  'sv-ctx-SIC': ['SystemIdeaView'],
  'sv-ctx-SC': ['SpecificationSystemView'],
  // ArchitectureView since SYSMOD 5.1.9; the view definitions per architecture of earlier versions (a missing name is skipped)
  'sv-ctx-FUC': ['ArchitectureView', 'FunctionalArchitectureView'],
  'sv-ctx-LAC': ['ArchitectureView', 'LogicalArchitectureView'],
  'sv-ctx-PAC': ['ArchitectureView', 'ProductArchitectureView'],
};

/** A view definition of the SYSMOD library by its name (SYSMODMethodology::ViewDefinitions::<name>, else any library view definition of that name) */
function viewDefinitionNamed(M, name) {
  return M.byQName(`SYSMODMethodology::ViewDefinitions::${name}`)
    || M.ofType('ViewDefinition').find((d) => nameOf(d) === name && isLibrary(d)) || null;
}

/** "ProductManager" -> "Product Manager" */
const spaced = (name) => name.replace(/(?<=[a-z0-9])(?=[A-Z])/g, ' ');

/**
 * The stakeholders of a view definition, as ISO/IEC/IEEE 42010 relates them and as MBSEMethodology derives them for the views
 * of a method (MethodologyBehavior::views::stakeholders = viewpointSatisfactions.concerns.stakeholders): the viewpoints the view
 * definition satisfies (satisfy requirement x : SomeViewpoint, also inherited), the concerns they frame, and the stakeholders of
 * these concerns (stakeholder x : SomeStakeholder). Computed here because the SysML v2 API delivers no values of derived features.
 */
export function viewStakeholders(M, viewDef) {
  const found = new Map();
  const addStakeholders = (el) => {
    const params = [...M.all(el.stakeholderParameter), ...featuresOf(M, el).filter((f) => M.get(f.owningMembership)?.['@type'] === 'StakeholderMembership')];
    for (const p of params) {
      const defs = definitionsOf(M, p);
      for (const d of defs.length ? defs : [p]) {
        const n = nameOf(d);
        if (n && !found.has(d['@id'])) found.set(d['@id'], { id: d['@id'], name: n, label: spaced(n), qualifiedName: d.qualifiedName || n });
      }
    }
  };
  const viewpoints = [...M.all(viewDef.satisfiedViewpoint), ...featuresOf(M, viewDef, ['SatisfyRequirementUsage', 'ViewpointUsage'])];
  for (const vp of viewpoints) {
    for (const vpDef of [vp, ...definitionsOf(M, vp)]) {
      addStakeholders(vpDef);
      const concerns = [...M.all(vpDef.framedConcern), ...featuresOf(M, vpDef, 'ConcernUsage').filter((c) => M.get(c.owningMembership)?.['@type'] === 'FramedConcernMembership')];
      for (const c of concerns) for (const cd of [c, ...definitionsOf(M, c)]) addStakeholders(cd);
    }
  }
  return [...found.values()];
}

/**
 * For each section of the viewer (SECTION_VIEWS): the view definitions it shows and their stakeholders; and all stakeholders,
 * sorted by name. Sections whose view definitions are not in the model (or have no viewpoint) have no stakeholders.
 */
export function sectionStakeholders(M) {
  const sections = {}, all = new Map();
  for (const [id, names] of Object.entries(SECTION_VIEWS)) {
    const views = names.map((n) => viewDefinitionNamed(M, n)).filter(Boolean);
    const list = new Map();
    for (const v of views) for (const st of viewStakeholders(M, v)) { list.set(st.id, st); all.set(st.id, st); }
    sections[id] = { views: views.map(nameOf), stakeholders: [...list.values()].sort((a, b) => a.name.localeCompare(b.name)) };
  }
  return { sections, stakeholders: [...all.values()].sort((a, b) => a.name.localeCompare(b.name)) };
}

// ---------- the MBSE environment and the views of the elements (MBSEMethodology) ----------

const MBSE = {
  environment: 'MBSEMethodology::MBSEEnvironment',
  envViews: 'MBSEMethodology::MBSEEnvironment::views',
  behaviorViews: 'MBSEMethodology::MethodologyBehavior::views',
  tools: 'MBSEMethodology::MBSEEnvironment::tools',
  roles: 'MBSEMethodology::MBSEEnvironment::roles',
  orgUnits: 'MBSEMethodology::MBSEEnvironment::orgUnits',
  methodology: 'MBSEMethodology::MBSEEnvironment::methodology',
  rootProduct: 'MBSEMethodology::MBSEEnvironment::rootProduct',
  capabilities: 'MBSEMethodology::MBSEEnvironment::capabilities',
  capability: 'MBSEMethodology::Capability',
  competency: 'MBSEMethodology::Competency',
};
/** a feature declared in MBSEMethodology itself (tools, views, processes, subbehavior, ...): the base, not an entry of the model */
const isBaseFeature = (f) => (f.qualifiedName || '').startsWith('MBSEMethodology::');
const lowerFirst = (n) => n.charAt(0).toLowerCase() + n.slice(1);

/** What a view exposes: 'Element', 'Namespace::*', 'Namespace::**' */
function exposedOf(M, view) {
  return M.all(view.ownedRelationship).filter((r) => /Expose$/.test(r['@type'])).map((r) => {
    const el = M.get(r.importedElement) || M.get(M.get(r.importedMembership)?.memberElement) || M.get(r.importedNamespace);
    const n = el ? nameOf(el) || el.qualifiedName || '' : '';
    return n + (r['@type'] === 'NamespaceExpose' ? '::*' : '') + (r.isRecursive ? '*' : '');
  }).filter((x) => x && !x.startsWith('::'));
}

/** The documentation of a view: its own, else that of the views it subsets or redefines (e.g. a product's view) */
function viewDoc(M, view, seen = new Set()) {
  if (!view || seen.has(view['@id'])) return '';
  seen.add(view['@id']);
  const own = docOf(M, view, false);
  if (own) return own;
  for (const s of M.all(view.ownedSpecialization)) {
    const g = M.get(ref(s.general));
    if (g && g['@type'] === 'ViewUsage' && !isBaseFeature(g)) { const t = viewDoc(M, g, seen); if (t) return t; }
  }
  return '';
}

// ---------- AI renderings (SYSMODMethodology::AIRendering): the prompt of a view and the model content it is about ----------

/** The rendering of a view: the nearest render of the view, of its view definitions, or of their general view definitions */
function renderingUsageOf(M, view) {
  const order = [], seen = new Set();
  const visit = (el) => { if (el && !seen.has(el['@id'])) { seen.add(el['@id']); order.push(el); } };
  visit(view);
  for (let i = 0; i < order.length; i++) {
    for (const d of definitionsOf(M, order[i])) visit(d);
    for (const g of generals(M, order[i])) visit(M.get(g));
  }
  for (const el of order) {
    for (const r of M.all(el.ownedRelationship)) {
      if (r['@type'] !== 'ViewRenderingMembership') continue;
      const u = M.all(r.ownedRelatedElement).find((x) => x['@type'] === 'RenderingUsage');
      if (u) return u;
    }
  }
  return null;
}

/**
 * The AI rendering of a view: { rendering, prompt, title } if the view renders with an AIRendering (e.g. render
 * asEnvironmentMap, or render asAIGenerated { :>> create_prompt = "..."; }), else null. The prompt is the create_prompt of
 * the rendering, the nearest one wins; '<title>' in it is replaced by the attribute title of the rendering (asMarkdown).
 */
export function aiRenderingOf(M, view) {
  const u = renderingUsageOf(M, view);
  if (!u) return null;
  // the rendering usage of the view and the renderings it refers to (render asEnvironmentMap refers to asEnvironmentMap)
  const chain = [], seen = new Set();
  for (let x = u; x && !seen.has(x['@id']);) {
    seen.add(x['@id']);
    chain.push(x);
    const rs = M.all(x.ownedRelationship).find((r) => r['@type'] === 'ReferenceSubsetting') || M.all(x.ownedReferenceSubsetting)[0];
    x = rs ? M.get(ref(rs.referencedFeature ?? rs.general)) : null;
  }
  const attr = (n) => {
    for (const c of chain) { const v = valueOf(M, ownedFeaturesOf(M, c).find((f) => nameOf(f) === n)); if (v) return v; }
    for (const c of chain) { const v = valueOf(M, featureNamed(M, c, n)); if (v) return v; }
    return '';
  };
  const ai = M.byQName('SYSMODMethodology::AIRendering');
  const prompt = attr('create_prompt');
  if (!prompt || (ai && !chain.some((c) => specializes(M, c, ai)))) return null;
  const title = attr('title');
  return { rendering: chain.map(nameOf).filter((n) => n && n !== 'viewRendering').pop() || nameOf(u), prompt: title ? prompt.replaceAll('<title>', title) : prompt, title };
}

/** The text of a connector end: the feature it refers to, as a chain (e.g. sysmod.systemRequirementsDescription) */
function endText(M, e) {
  for (let i = 0; e && i < 8; i++) {
    const chain = M.all(e.chainingFeature);
    if (chain.length) return chain.map(nameOf).join('.');
    const rs = M.all(e.ownedSpecialization).find((x) => x['@type'] === 'ReferenceSubsetting') || M.all(e.ownedReferenceSubsetting)[0];
    const next = rs ? M.get(rs.referencedFeature ?? rs.general) : null;
    if (!next) return nameOf(e);
    e = next;
  }
  return '';
}

/** An element of the SysML or KerML standard library (not of SYSMOD or of a library of the model, e.g. SYSMODMethodology) */
const STANDARD = /^(Base|Links|Occurrences|Objects|Performances|Transfers|FeatureReferencingPerformances|ControlPerformances|StatePerformances|TransitionPerformances|Clocks|Observation|Triggers|SpatialFrames|KerML|SysML|ScalarValues|Collections|VectorValues|BaseFunctions|DataFunctions|ScalarFunctions|NumericalFunctions|IntegerFunctions|RealFunctions|NaturalFunctions|BooleanFunctions|StringFunctions|ControlFunctions|OccurrenceFunctions|SequenceFunctions|CollectionFunctions|VectorFunctions|TrigFunctions|ComplexFunctions|RationalFunctions|Items|Parts|Ports|Connections|Interfaces|Allocations|Actions|Calculations|Constraints|Requirements|Cases|AnalysisCases|VerificationCases|UseCases|Views|Metadata|States|Flows|StandardViewDefinitions|ModelingMetadata|RiskMetadata|ParametersOfInterestMetadata|ImageMetadata|SI|ISQ[A-Za-z]*|USCustomaryUnits|Quantities|MeasurementReferences|UnitsAndScales|TensorCalculations|VectorCalculations|SampledFunctions|Time|ShapeItems|SpatialItems|Geometry|CauseAndEffect|Requirement[A-Za-z]*|TradeStudies|AnalysisTooling|StateSpaceRepresentation)::/;
const isStandard = (M, f) => {
  if (f.isLibraryElement !== true) return false;
  // an anonymous feature (e.g. a connection) has no qualified name: its owner decides
  const qn = f.qualifiedName || M.get(f.owningType ?? f.owner)?.qualifiedName || '';
  return !qn || STANDARD.test(qn);
};

const CONNECTORS = ['ConnectionUsage', 'InterfaceUsage', 'FlowUsage', 'SuccessionFlowUsage', 'AllocationUsage'];

/**
 * A plain outline of an element of the model for an AI prompt: its kind, name, types, values and documentation, and its
 * features (inherited ones included, without those of the SysML standard library) down to the given depth, unfolding only
 * features the model declares, not those of a library; connections as "a -> b". The same text for a model from files, from the example or from a server.
 */
export function outlineOf(M, el, depth = 3, budget = 5000) {
  const kind = (x) => (x['@type'] || '').replace(/Usage$/, '').replace(/Definition$/, ' def').replace(/AsUsage$/, '')
    .replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase();
  const head = (x) => {
    const types = definitionsOf(M, x).map(nameOf).filter(Boolean);
    const v = valueOf(M, x);
    return `${kind(x)} ${nameOf(x) || ''}`.trim() + (types.length ? ' : ' + types.join(', ') : '') + (v ? ' = ' + v : '');
  };
  // the lines below an element; a top-level feature keeps at most `budget` characters of its subtree, so that one large
  // feature (e.g. the methodology with its process) does not crowd out the others
  const walk = (x, ind, d, seen) => {
    const lines = [];
    const doc = docOf(M, x, false);
    if (doc) lines.push(`${ind}  doc: ${doc.replace(/\s+/g, ' ').slice(0, 600)}`);
    if (d >= depth) return lines;
    const features = featuresOf(M, x);
    const filled = subsettedByModel(M, features);
    for (const f of features) {
      // without the standard library and the generic features of MBSEMethodology (tools, roles, views, ...)
      if (isStandard(M, f) || isBaseFeature(f) || seen.has(f['@id'])) continue;
      if (CONNECTORS.includes(f['@type'])) {
        const ends = M.all(f.ownedEndFeature).length ? M.all(f.ownedEndFeature) : M.all(f.connectorEnd);
        const t = ends.map((e) => endText(M, e)).filter(Boolean);
        const types = definitionsOf(M, f).map(nameOf).filter(Boolean);
        if (t.length >= 2) lines.push(`${ind}  ${kind(f)}${nameOf(f) ? ' ' + nameOf(f) : ''}${types.length ? ' : ' + types.join(', ') : ''}: ${t.join(' -> ')}`);
        continue;
      }
      if (!nameOf(f) || /^(BindingConnectorAsUsage|Expression|ConstraintUsage)$/.test(f['@type'])) continue;
      // deeper only into what the model itself declares; what a library brings is listed, not unfolded
      // a feature that only the library declares (e.g. a context that every SYSMOD project inherits) is not content of the model
      const empty = f.isLibraryElement === true && !filled.has(f['@id']) && !valueOf(M, f) ? ` ${UNFILLED}` : '';
      let sub = [`${ind}  ${head(f)}${empty}`, ...(f.isLibraryElement !== true ? walk(f, ind + '  ', d + 1, new Set([...seen, f['@id']])) : [])];
      if (d === 0) {
        let n = 0;
        const cut = sub.findIndex((l) => (n += l.length + 1) > budget);
        if (cut > 0) sub = [...sub.slice(0, cut), `${ind}    …`];
      }
      lines.push(...sub);
    }
    return lines;
  };
  return [head(el) + (el.qualifiedName ? `  (${el.qualifiedName})` : ''), ...walk(el, '', 0, new Set([el['@id']]))].join('\n');
}

/** Marks a feature in the outline that the model inherits from a library and does not fill */
const UNFILLED = '(library only, not filled by the model)';

/** The ids of the features that a feature the model declares subsets or redefines, also indirectly */
function subsettedByModel(M, features) {
  const ids = new Set();
  const add = (x, depth) => {
    for (const r of M.all(x.ownedSpecialization)) {
      const t = M.get(r.redefinedFeature ?? r.subsettedFeature ?? r.referencedFeature ?? r.general);
      if (!t || ids.has(t['@id']) || depth > 8) continue;
      ids.add(t['@id']);
      add(t, depth + 1);
    }
  };
  for (const f of features) if (f.isLibraryElement !== true) add(f, 0);
  return ids;
}

/**
 * The #refinement dependencies and satisfy relationships of a project, one line each: they are no features, so the outline
 * does not show them. Those count whose source lies in the project, in one of its features or in the type of one.
 */
export function relationshipsOf(M, project, limit = 150) {
  const inside = new Set();
  const collect = (x, depth) => {
    if (!x || inside.has(x['@id']) || x.isLibraryElement === true) return;
    inside.add(x['@id']);
    if (depth >= 5) return;
    for (const f of featuresOf(M, x)) collect(f, depth + 1);
    for (const t of definitionsOf(M, x)) collect(t, depth + 1);
  };
  collect(project, 0);
  const belongs = (x) => {
    for (let i = 0; x && i < 12; i++, x = M.get(x.owner)) if (inside.has(x['@id'])) return true;
    return false;
  };
  const path = (x) => (x?.qualifiedName ? x.qualifiedName.split('::').slice(-2).join('.') : nameOf(x) || '');
  // #refinement is ModelingMetadata::Refinement of the standard library, which a model does not bring along: its fixed id
  const REFINEMENT = '58f9c6ee-0dbe-530f-b7ee-800c71866e29';
  const isRefinement = (d) => M.all(d.ownedElement).some((m) => m['@type'] === 'MetadataUsage'
    && (m.metadataDefinition?.['@id'] ?? m.metadataDefinition) === REFINEMENT);
  const lines = [];
  for (const d of M.ofType('Dependency')) {
    const clients = M.all(d.client);
    if (d.isLibraryElement === true || !clients.some(belongs) || !isRefinement(d)) continue;
    lines.push(`#refinement dependency ${clients.map(path).join(', ')} -> ${M.all(d.supplier).map(path).join(', ')}`);
  }
  for (const s of M.ofType('SatisfyRequirementUsage')) {
    if (s.isLibraryElement === true) continue;
    const subject = M.get(s.satisfyingFeature);
    const by = subject && nameOf(subject) && subject['@type'] !== 'SatisfyRequirementUsage' ? subject : M.get(s.owner);
    const requirement = M.get(s.satisfiedRequirement);
    if (requirement && belongs(by)) lines.push(`satisfy ${path(requirement)} by ${path(by)}`);
  }
  return lines.length > limit ? [...lines.slice(0, limit), `… ${lines.length - limit} more`] : lines;
}

/** The limit of the model content in a request for an AI rendering (characters) */
const AI_CONTENT_LIMIT = 30000;

/**
 * The AI providers for AI renderings. protocol 'anthropic' is Anthropic's Messages API; protocol 'openai' is the
 * OpenAI-style Chat Completions API that many providers and local servers offer. baseUrl: the address the paths
 * (/messages, /chat/completions, /models) are appended to. model: a default; the model list of the provider (/models)
 * shows what an account can use. env: the environment variable of the key for tools/ai-renderings.mjs; keyless: no key
 * (local servers). keys: where to get a key. tokens: the name of the output limit in the request.
 */
export const AI_PROVIDERS = [
  { id: 'anthropic', label: 'Anthropic (Claude)', protocol: 'anthropic', baseUrl: 'https://api.anthropic.com/v1', model: 'claude-sonnet-5-5', env: 'ANTHROPIC_API_KEY', keys: 'https://platform.claude.com/settings/keys' },
  { id: 'openai', label: 'OpenAI', protocol: 'openai', baseUrl: 'https://api.openai.com/v1', model: 'gpt-6.2-sol', env: 'OPENAI_API_KEY', keys: 'https://platform.openai.com/api-keys', tokens: 'max_completion_tokens' },
  { id: 'gemini', label: 'Google Gemini', protocol: 'openai', baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai', model: 'gemini-3.5-flash', env: 'GEMINI_API_KEY', keys: 'https://aistudio.google.com/apikey' },
  { id: 'mistral', label: 'Mistral', protocol: 'openai', baseUrl: 'https://api.mistral.ai/v1', model: 'mistral-large-latest', env: 'MISTRAL_API_KEY', keys: 'https://console.mistral.ai/api-keys' },
  { id: 'openrouter', label: 'OpenRouter (many models, one key)', protocol: 'openai', baseUrl: 'https://openrouter.ai/api/v1', model: '~anthropic/claude-sonnet-latest', env: 'OPENROUTER_API_KEY', keys: 'https://openrouter.ai/settings/keys' },
  { id: 'ollama', label: 'Local: Ollama', protocol: 'openai', baseUrl: 'http://localhost:11434/v1', model: '', env: '', keyless: true },
  { id: 'custom', label: 'Custom (OpenAI-compatible address)', protocol: 'openai', baseUrl: '', model: '', env: 'AI_API_KEY' },
];
export const aiProvider = (id) => AI_PROVIDERS.find((p) => p.id === id) || AI_PROVIDERS[0];

const trimUrl = (u) => String(u || '').trim().replace(/\/+$/, '');

/**
 * The HTTP request of an AI rendering for a provider: { url, init } for fetch. settings: { key, model, baseUrl } (baseUrl
 * overrides the provider's). browser: the page calls the provider directly (Anthropic then needs its CORS header).
 */
export function aiHttp(provider, settings, request, { browser = false, maxTokens = 16000, stream = false } = {}) {
  const base = trimUrl(settings.baseUrl || provider.baseUrl);
  if (!base) throw new Error('The address of the AI provider is missing.');
  const model = (settings.model || provider.model || '').trim();
  if (!model) throw new Error('The model is missing.');
  if (provider.protocol === 'anthropic') {
    const headers = { 'content-type': 'application/json', 'x-api-key': settings.key || '', 'anthropic-version': '2023-06-01' };
    if (browser) headers['anthropic-dangerous-direct-browser-access'] = 'true';
    return { url: base + '/messages', init: { method: 'POST', headers, body: JSON.stringify({ model, max_tokens: maxTokens, system: request.system, messages: [{ role: 'user', content: request.user }], ...(stream ? { stream: true } : {}) }) } };
  }
  const headers = { 'content-type': 'application/json' };
  if (settings.key) headers.authorization = 'Bearer ' + settings.key;
  if (provider.id === 'openrouter' && browser && globalThis.location?.origin?.startsWith('http')) { headers['HTTP-Referer'] = globalThis.location.origin; headers['X-Title'] = 'SYSMOD viewer'; }
  return { url: base + '/chat/completions', init: { method: 'POST', headers, body: JSON.stringify({ model, [provider.tokens || 'max_tokens']: maxTokens, messages: [{ role: 'system', content: request.system }, { role: 'user', content: request.user }], ...(stream ? { stream: true } : {}) }) } };
}

/**
 * One event of a streamed AI answer (the JSON of a server-sent event): { text } with the next piece of the answer,
 * { thinking: true } while the model reasons before it writes, { error } for an error event, or {} for other events.
 */
export function aiStreamEvent(provider, ev) {
  if (!ev || typeof ev !== 'object') return {};
  if (ev.error) return { error: ev.error.message || String(ev.error) };
  if (provider.protocol === 'anthropic') {
    if (ev.type === 'content_block_delta' && ev.delta?.type === 'text_delta') return { text: ev.delta.text || '' };
    if (ev.type === 'content_block_delta' && ev.delta?.type === 'thinking_delta') return { thinking: true };
    if (ev.type === 'content_block_start' && ev.content_block?.type === 'thinking') return { thinking: true };
    return {};
  }
  const d = ev.choices?.[0]?.delta;
  if (!d) return {};
  if (d.content) return { text: Array.isArray(d.content) ? d.content.map((x) => x.text || '').join('') : String(d.content) };
  if (d.reasoning || d.reasoning_content) return { thinking: true };
  return {};
}

/** The text of an AI answer (the JSON body of the response), for both protocols */
export function aiAnswerText(provider, body) {
  if (provider.protocol === 'anthropic') return (body?.content || []).filter((c) => c.type === 'text').map((c) => c.text).join('');
  const c = body?.choices?.[0]?.message?.content;
  return Array.isArray(c) ? c.map((x) => x.text || '').join('') : String(c ?? '');
}

/** The error message of a failed AI call (status and body of the response) */
export function aiErrorText(provider, status, body, statusText = '') {
  const msg = body?.error?.message || body?.message || (typeof body?.error === 'string' ? body.error : '') || statusText || 'no details';
  if (status === 401 || status === 403) return `The API key was not accepted by ${provider.label}: ${msg}`;
  if (status === 404) return `${provider.label} answered 404: ${msg} (is the model name right?)`;
  return `${provider.label} answered ${status}: ${msg}`;
}

/** The HTTP request for the models of a provider (GET /models), and the model names in its answer */
export function aiModelsHttp(provider, settings, { browser = false } = {}) {
  const base = trimUrl(settings.baseUrl || provider.baseUrl);
  const headers = {};
  if (provider.protocol === 'anthropic') {
    Object.assign(headers, { 'x-api-key': settings.key || '', 'anthropic-version': '2023-06-01' });
    if (browser) headers['anthropic-dangerous-direct-browser-access'] = 'true';
  } else if (settings.key) headers.authorization = 'Bearer ' + settings.key;
  return { url: base + '/models', init: { method: 'GET', headers } };
}
export const aiModelNames = (body) => (Array.isArray(body?.data) ? body.data : Array.isArray(body?.models) ? body.models : [])
  .map((m) => String(m.id || m.name || '').replace(/^models\//, '')).filter(Boolean).sort();

/**
 * The request for the AI rendering of a view (see aiRenderingOf) shown for an element of the model (the environment or the
 * project that has the view): { system, user, key }. user holds the view, its documentation, what it exposes, the
 * create_prompt, and an outline of the element (outlineOf). key identifies the request for a cache: the same view, prompt and
 * model content give the same key.
 */
export function aiRequest(M, view, subjectId) {
  const subject = M.get(subjectId);
  let outline = subject ? outlineOf(M, subject) : '';
  if (outline.length > AI_CONTENT_LIMIT) outline = outline.slice(0, AI_CONTENT_LIMIT) + '\n…';
  const relationships = subject ? relationshipsOf(M, subject) : [];
  const system = 'You render views of SysML v2 models that follow the SYSMOD methodology. You get a view, the instruction of its AI '
    + 'rendering, and the model content the view shows, as a plain outline of the model. Follow the instruction exactly and use only '
    + 'facts from the model content; do not invent elements. Answer with the result only: markdown text if the instruction asks for '
    + 'text, otherwise exactly one standalone SVG document (with a viewBox, at most 1000 units wide, system fonts, no scripts, no '
    + 'external images or fonts). No code fences and no explanations around the result.';
  const user = [
    `View: ${view.name}${view.definitions?.length ? ' : ' + view.definitions.join(', ') : ''}`,
    view.doc ? `Documentation of the view: ${view.doc}` : '',
    view.exposes?.length ? `The view exposes: ${view.exposes.join(', ')}` : '',
    subject ? `The view is shown for: ${nameOf(subject)} (${subject.qualifiedName || subject['@type']})` : '',
    '',
    `Instruction (create_prompt of the rendering ${view.ai.rendering}):`,
    view.ai.prompt,
    '',
    'Model content:',
    outline,
    relationships.length ? '\nRelationships of the model (#refinement dependencies and satisfy):\n' + relationships.join('\n') : '',
  ].filter((x, i, all) => x !== '' || all[i - 1] !== '').join('\n');
  return { system, user, key: hashText(system + '\n' + user) };
}

/** The result of an AI rendering from the text of the answer: { kind: 'svg'|'markdown', text } */
export function aiResult(answer) {
  const t = String(answer || '').trim();
  const i = t.search(/<svg[\s>]/i), j = t.toLowerCase().lastIndexOf('</svg>');
  if (i >= 0 && j > i) return { kind: 'svg', text: t.slice(i, j + 6) };
  return { kind: 'markdown', text: t.replace(/^```(?:markdown|md)?\s*\n/i, '').replace(/\n```\s*$/, '').trim() };
}

/** A short hash of a text (FNV-1a, 2 x 32 bit), e.g. for cache keys */
export function hashText(text) {
  let a = 0x811c9dc5, b = 0x01000193 ^ text.length;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    a = Math.imul(a ^ c, 0x01000193) >>> 0;
    b = Math.imul(b ^ c ^ (a >>> 7), 0x5bd1e995) >>> 0;
  }
  return a.toString(16).padStart(8, '0') + b.toString(16).padStart(8, '0');
}

// ---------- fixed notations: the content of a view as data, computed from the model (table and textual renderings) ----------

/**
 * Elements of the SysML v2 standard library are not part of the model, so the filters and renders that refer to them give only
 * their ids. The ids are fixed by the specification (UUID version 5 of the qualified name), the same for every tool.
 */
const STD_METACLASS = {
  '550f9923-23f8-5142-aa06-d7ff476876d7': 'PartUsage', '483bc97a-ef3b-5465-b121-365a53b49366': 'PortUsage',
  '90c580be-48ce-5d15-bd46-f866e03a24f2': 'InterfaceUsage', '35cf7af8-3d00-587e-bfeb-08d47706f03c': 'ConnectionUsage',
  'b5be2b3f-554b-5c93-8d34-6b58145996be': 'UseCaseUsage', 'e99ebe94-07da-5adb-b072-7bfffec59220': 'ConcernUsage',
  'e4cd605b-282e-5367-9ef2-5ffa1685c67b': 'RequirementUsage', '1a729ce8-080c-5426-bddc-ac3fd5725733': 'AllocationUsage',
  'ff6d99be-c48a-5fe1-b58b-b91a2a336a80': 'VerificationCaseUsage', '45ccd73a-4c77-5d31-b0f5-e76c62e7a6bd': 'VerificationCaseDefinition',
  'a8dcfd64-57e5-5a49-b972-6c3cc6ec9289': 'AnalysisCaseUsage', '26f525fb-4a0d-5f00-92e2-da2ac20306ba': 'ReferenceUsage',
  '1307dd1e-2ac7-50d8-ad81-637376255397': 'AttributeUsage', 'ed5c67f3-a39c-5592-b1ac-704008ef49c4': 'UseCaseDefinition',
  'e8925608-c9c5-54cf-a657-ac0741d9606a': 'isLibraryElement',
};
const STD_RENDERING = { '2e692d4e-3ae9-501a-be88-8d4837b18d6a': 'table', 'e160c64c-e42f-5c28-aee4-4997798d6b96': 'tree', '1c853803-8234-517a-a2b4-79c16eb457bc': 'interconnection' };
/** metaclasses that are specializations of the named one */
const SUBCLASSES = {
  PartUsage: ['ConnectionUsage', 'InterfaceUsage', 'AllocationUsage'],
  ConnectionUsage: ['InterfaceUsage', 'AllocationUsage'],
  RequirementUsage: ['ConcernUsage', 'ViewpointUsage', 'SatisfyRequirementUsage'],
  AttributeUsage: ['EnumerationUsage'],
  UseCaseUsage: ['IncludeUseCaseUsage'],
};

/** 'table', 'tree', 'interconnection' or 'text' for a view with a fixed notation, else null */
export function notationOf(M, view) {
  const u = renderingUsageOf(M, view);
  for (const s of M.all(u?.ownedSpecialization)) {
    if (s['@type'] !== 'ReferenceSubsetting') continue;
    const id = ref(s.referencedFeature ?? s.general);
    if (STD_RENDERING[id]) return STD_RENDERING[id];
    if (M.get(id)?.qualifiedName === 'SYSMODMethodology::asText') return 'text';
  }
  return null;
}

/** The view, its view definitions and their general view definitions and views */
function viewChain(M, view) {
  const out = [], seen = new Set();
  const visit = (el) => { if (el && !seen.has(el['@id'])) { seen.add(el['@id']); out.push(el); } };
  visit(view);
  for (let i = 0; i < out.length; i++) {
    for (const d of definitionsOf(M, out[i])) visit(d);
    for (const g of generals(M, out[i])) visit(M.get(g));
  }
  return out;
}

const firstOwned = (M, rel) => M.all(rel?.ownedRelatedElement)[0];
function argumentsOf(M, expr) {
  return M.all(expr.ownedRelationship).filter((r) => r['@type'] === 'ParameterMembership').map((r) => firstOwned(M, r)).filter(Boolean);
}
const valueExpression = (M, p) => M.get(M.all(p?.ownedRelationship).find((r) => r['@type'] === 'FeatureValue')?.value);
function literalIn(M, e, depth = 0) {
  if (!e || depth > 8) return null;
  if (e['@type'] === 'LiteralString') return e.value;
  for (const r of M.all(e.ownedRelationship)) for (const c of M.all(r.ownedRelatedElement)) { const v = literalIn(M, c, depth + 1); if (v != null) return v; }
  return null;
}

/** Does the element carry the metadata def, directly or through what it specializes? */
function hasMetadata(M, el, def) {
  const seen = new Set(), todo = [el['@id']];
  while (todo.length && seen.size < 60) {
    const id = todo.pop();
    if (seen.has(id)) continue;
    seen.add(id);
    if (M.metadataOf(id).some((d) => specializes(M, d, def))) return true;
    const e = M.get(id);
    if (e) todo.push(...generals(M, e));
  }
  return false;
}

/** Evaluates a filter condition for an element: and, or, not, @Type, istype and a comparison of the name. Unknown -> false. */
function matches(M, el, expr) {
  if (!expr) return false;
  const args = argumentsOf(M, expr);
  const sub = (i) => matches(M, el, valueExpression(M, args[i]));
  switch (expr.operator) {
    case 'and': return sub(0) && sub(1);
    case 'or': return sub(0) || sub(1);
    case 'not': return !sub(0);
    case '==': return literalIn(M, valueExpression(M, args[1])) === nameOf(el);
    case '@': case 'istype': case 'hastype': {
      const typing = args.map((a) => M.all(a.ownedRelationship).find((r) => r['@type'] === 'FeatureTyping')).find(Boolean);
      const id = ref(typing?.type);
      const metaclass = STD_METACLASS[id];
      if (metaclass === 'isLibraryElement') return el.isLibraryElement === true;
      if (metaclass) return el['@type'] === metaclass || !!SUBCLASSES[metaclass]?.includes(el['@type']);
      const type = M.get(id);
      if (!type) return false;
      return type['@type'] === 'MetadataDefinition' ? hasMetadata(M, el, type) : specializes(M, el, type);
    }
    default: return false;
  }
}

/**
 * The elements a view is about in a project: the features of the project that the #viewedArtifact dependency of its view
 * definition names (if the view exposes some of them by name, only those), else what the view exposes.
 */
function viewRoots(M, chain, project, notation) {
  const ids = new Set(chain.map((e) => e['@id']));
  const suppliers = M.ofType('Dependency').filter((d) => M.all(d.client).some((c) => ids.has(c['@id']))).flatMap((d) => M.all(d.supplier));
  const exposed = M.all(chain[0].ownedRelationship).filter((r) => /Expose$/.test(r['@type']))
    .map((r) => M.get(r.importedElement) || M.get(M.get(r.importedMembership)?.memberElement) || M.get(r.importedNamespace)).filter(Boolean);
  const ofProject = (name) => roleOf(M, project, name, { transitive: true });
  // what the view exposes under the name of a feature of the project (the products name the contexts of an architecture
  // ...BlackBoxContext and ...WhiteBoxContext)
  const named = exposed.flatMap((e) => ofProject(nameOf(e).replace('BlackBoxContext', 'Context').replace('WhiteBoxContext', 'ContextImpl')));
  if (named.length) return [...new Set(named)];
  if (!suppliers.length) return exposed;
  return suppliers.flatMap((s) => {
    const qn = s.qualifiedName || '';
    if (qn === SYSMOD.project) return [project];
    if (qn === SYSMOD.useCases) {
      const contexts = roleOf(M, project, 'specificationContext', { transitive: true });
      // a tree shows the context with its actors and the system of interest, not only the use cases
      return notation === 'tree' ? contexts : contexts.flatMap((c) => featuresOf(M, c, 'UseCaseUsage'));
    }
    return qn === `${SYSMOD.project}::${nameOf(s)}` ? ofProject(nameOf(s)) : [];
  });
}

const LINKS = ['ConnectionUsage', 'InterfaceUsage', 'FlowUsage', 'SuccessionFlowUsage'];

/**
 * The content of an interconnection view: the context as { actors, parts, connections }. parts: the system of interest (in a
 * white box context with its building blocks, nested) and further parts of the context; a node is { id, name, type, keywords,
 * children }. connections: { name, from, to } with an end { node: id, port } resolved from the names of the connected features.
 */
function interconnection(M, roots) {
  // the white box (the last of the exposed contexts) with the building blocks, else the black box
  const contexts = roots.map((r) => selectedVariant(M, r)).filter((r) => featuresOf(M, r, 'PartUsage').some((p) => p.isLibraryElement !== true));
  const ctx = contexts[contexts.length - 1];
  if (!ctx) return null;
  const soiLib = M.byQName(SYSMOD.soi), actorsLib = M.byQName(SYSMOD.actors);
  const own = (el) => featuresOf(M, el, 'PartUsage').filter((p) => p.isLibraryElement !== true && p !== soiLib && p !== actorsLib && nameOf(p));
  const parts = own(ctx);
  const actors = parts.filter((p) => actorsLib && specializes(M, p, actorsLib));
  let others = parts.filter((p) => !actors.includes(p));
  // a white box context also inherits the black box system of interest: of several systems of interest, the one with
  // building blocks stands for the system that is built
  const systems = others.filter((p) => soiLib && specializes(M, p, soiLib));
  const built = systems.filter((p) => own(p).length);
  const aliases = built.length ? systems.filter((p) => !built.includes(p)) : [];
  others = others.filter((p) => !aliases.includes(p));
  const seen = new Set();
  const node = (el, level) => {
    seen.add(el['@id']);
    const children = level < 3 ? own(el).filter((p) => !seen.has(p['@id']) && !(actorsLib && specializes(M, p, actorsLib))) : [];
    return {
      id: el['@id'], el, name: nameOf(el), type: typeNames(M, el).join(', '),
      keywords: [...stereotypesOf(M, el)].filter((n) => n !== 'AI' && n !== 'StepStatus').join(', ') || 'part',
      children: children.map((p) => node(p, level + 1)),
    };
  };
  const top = { el: ctx, children: others.map((p) => node(p, 0)) };
  const actorNodes = actors.map((p) => node(p, 3));
  const inContext = [...top.children, ...actorNodes];
  const system = top.children.find((n) => built.some((p) => p['@id'] === n.id));
  // 'drones.radioPort' seen from a node: down the parts by name, then the port
  const resolve = (scope, path) => {
    const names = path.split('.');
    let at = scope, i = 0;
    for (; i < names.length; i++) {
      const pool = at === top ? inContext : at.children;
      const next = pool.find((n) => n.name === names[i]) || (at === top && aliases.some((p) => nameOf(p) === names[i]) ? system : null);
      if (!next) break;
      at = next;
    }
    return at === top ? null : { node: at.id, port: names[i] || '' };
  };
  const connections = [], known = new Set();
  let unresolved = 0;
  const collect = (scope) => {
    for (const c of featuresOf(M, scope.el, LINKS)) {
      if (c.isLibraryElement === true || isBaseFeature(c)) continue;
      const ends = (M.all(c.ownedEndFeature).length ? M.all(c.ownedEndFeature) : M.all(c.connectorEnd)).map((e) => endText(M, e));
      const [from, to] = ends.map((p) => p && resolve(scope, p));
      if (!from || !to) { unresolved++; continue; }
      const key = [from.node, from.port, to.node, to.port].join('|');
      if (!known.has(key)) { known.add(key); connections.push({ name: nameOf(c), type: typeNames(M, c).join(', '), from, to }); }
    }
    for (const n of scope.children) collect(n);
  };
  collect(top);
  const plain = ({ el, children, ...n }) => ({ ...n, children: children.map(plain) });
  return { name: nameOf(ctx), actors: actorNodes.map(plain), parts: top.children.map(plain), connections, unresolved };
}

const ROW_LIMIT = 500;

/** The compartments of a box in a tree diagram: the features of an element by their kind, in this order */
const COMPARTMENTS = [
  ['attributes', ['AttributeUsage', 'EnumerationUsage']],
  ['items', ['ItemUsage']],
  ['states', ['StateUsage', 'ExhibitStateUsage']],
  ['actions', ['ActionUsage', 'PerformActionUsage']],
  ['parts', ['PartUsage']],
];

/** [{ title, entries: ['name : Type [multiplicity] = value'] }] of the features the model declares; empty kinds are left out */
function compartmentsOf(M, el) {
  const own = featuresOf(M, el).filter((f) => f.isLibraryElement !== true && !isBaseFeature(f) && nameOf(f));
  return COMPARTMENTS.map(([title, types]) => ({
    title,
    entries: own.filter((f) => types.includes(f['@type'])).map((f) => {
      const type = typeNames(M, f).join(', '), multiplicity = multiplicityOf(M, f), value = valueOf(M, f);
      return nameOf(f) + (type ? ' : ' + type : '') + (multiplicity ? ` [${multiplicity}]` : '') + (value !== '' ? ' = ' + value : '');
    }),
  })).filter((x) => x.entries.length);
}

/**
 * The content of a view with a table or textual rendering for a project: the elements it is about and their nested elements
 * of the model that pass its filters. { notation, rows: [{ id, depth, name, shortName, type, doc, from, to, stakeholders,
 * values: { attribute: value } }], truncated }, or null for another notation.
 */
export function viewContent(M, viewId, projectId) {
  const view = M.get(viewId), project = M.get(projectId);
  const notation = view && notationOf(M, view);
  if (!project || !['table', 'text', 'tree', 'interconnection'].includes(notation)) return null;
  if (notation === 'interconnection') {
    const diagram = interconnection(M, viewRoots(M, viewChain(M, view), project, notation));
    return { notation, rows: diagram ? [...diagram.parts, ...diagram.actors] : [], diagram };
  }
  const chain = viewChain(M, view);
  const filters = chain.flatMap((e) => M.all(e.ownedRelationship)).filter((r) => r['@type'] === 'ElementFilterMembership').map((r) => firstOwned(M, r));
  const rows = [], seen = new Set();
  let truncated = false;
  const visit = (el, depth, level) => {
    if (seen.has(el['@id']) || el.isLibraryElement === true) return;
    seen.add(el['@id']);
    // a tree starts at the element the view is about, also if that element itself does not pass the filters
    const shown = (notation === 'tree' && level === 0) || filters.every((f) => matches(M, el, f));
    if (shown) {
      if (rows.length >= ROW_LIMIT) { truncated = true; return; }
      const values = {};
      for (const a of featuresOf(M, el, 'AttributeUsage')) {
        const value = a.isLibraryElement === true ? '' : valueOf(M, a);
        if (value !== '' && nameOf(a)) values[nameOf(a)] = value;
      }
      const ends = CONNECTORS.includes(el['@type']) ? (M.all(el.ownedEndFeature).length ? M.all(el.ownedEndFeature) : M.all(el.connectorEnd)).map((e) => endText(M, e)) : [];
      rows.push({
        id: el['@id'], depth, name: nameOf(el),
        shortName: el.shortName || el.declaredShortName || M.all(el.definition).map((d) => d.shortName || d.declaredShortName).find(Boolean) || '',
        type: typeNames(M, el).join(', '), doc: docOf(M, el), from: ends[0] || '', to: ends[1] || '',
        stakeholders: subjectStakeholders(M, el).join(', '), values,
        value: valueOf(M, el),
        compartments: notation === 'tree' ? compartmentsOf(M, el) : [],
        // what the node of a tree says about the element: its SYSMOD keywords, else its kind
        // (metadata about the model, not a keyword of the element: AI, StepStatus)
        keywords: [...stereotypesOf(M, el)].filter((n) => n !== 'AI' && n !== 'StepStatus').join(', ') || (el['@type'] || '').replace(/Usage$/, '').replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase(),
      });
    }
    if (level >= 6) return;
    for (const f of featuresOf(M, el)) {
      if (f.isLibraryElement === true || isBaseFeature(f) || !(nameOf(f) || CONNECTORS.includes(f['@type']))) continue;
      // frame x, subject, stakeholder, actor, objective: references and parameters, no entries of their own
      if (/^(FramedConcern|Subject|Stakeholder|Actor|Objective)Membership$/.test(M.get(f.owningMembership)?.['@type'] || '')) continue;
      visit(f, depth + (shown ? 1 : 0), level + 1);
    }
  };
  for (const root of viewRoots(M, chain, project, notation)) {
    const at = rows.length;
    visit(root, 0, 0);
    // a container without content of its own (e.g. the list of the needs) is not a row
    const first = rows[at];
    if (notation === 'table' && first?.id === root['@id'] && rows.length > at + 1 && !first.doc && !Object.keys(first.values).length) {
      rows.splice(at, 1);
      for (const r of rows.slice(at)) r.depth = Math.max(0, r.depth - 1);
    }
  }
  return { notation, rows, truncated, title: nameOf(project) };
}

/**
 * A view usage for the viewer: name, view definitions, documentation, what it exposes, and its stakeholders (viewpoints ->
 * concerns -> stakeholders, see viewStakeholders). renderings: file names a rendering of the view could have (the example
 * model keeps them as views/<viewName>.svg, or views/<viewName>.md for an AI rendering in markdown). ai: see aiRenderingOf.
 */
/**
 * The name of a view to show on the website: the attribute name of the view (e.g. attribute :>> name = "SYSMOD Map";), else
 * that of the views it subsets or redefines, else that of its view definitions; '' if there is none.
 */
function viewLabel(M, view, seen = new Set()) {
  if (!view || seen.has(view['@id'])) return '';
  seen.add(view['@id']);
  // only a text: the default of SYSMODView, (this as SysML::Element).name, is the name of the view usage anyway
  const text = (f) => {
    for (const r of M.all(f?.ownedRelationship)) {
      const e = r['@type'] === 'FeatureValue' ? M.get(r.value) : null;
      if (e?.['@type'] === 'LiteralString' && String(e.value).trim()) return String(e.value).trim();
    }
    return '';
  };
  const own = text(ownedFeaturesOf(M, view).find((f) => nameOf(f) === 'name' && f['@type'] === 'AttributeUsage'));
  if (own) return own;
  for (const s of M.all(view.ownedSpecialization)) {
    const g = M.get(ref(s.general));
    if (g && g['@type'] === 'ViewUsage' && !isBaseFeature(g)) { const t = viewLabel(M, g, seen); if (t) return t; }
  }
  return text(featureNamed(M, view, 'name', 'AttributeUsage')) || definitionsOf(M, view).map((d) => text(featureNamed(M, d, 'name', 'AttributeUsage'))).find(Boolean) || '';
}

export function readView(M, view) {
  const defs = definitionsOf(M, view);
  const st = new Map();
  for (const d of [view, ...defs]) for (const x of viewStakeholders(M, d)) st.set(x.name, x);
  return {
    id: view['@id'],
    name: nameOf(view),
    // the name to show (attribute name of the view), else the name of the view usage
    label: viewLabel(M, view) || nameOf(view),
    qualifiedName: view.qualifiedName || '',
    definitions: defs.map(nameOf).filter(Boolean),
    doc: viewDoc(M, view) || defs.map((d) => docOf(M, d, false)).find(Boolean) || '',
    exposes: exposedOf(M, view),
    stakeholders: [...st.values()].sort((a, b) => a.name.localeCompare(b.name)),
    renderings: [...new Set([nameOf(view), ...defs.map((d) => lowerFirst(nameOf(d)))].filter(Boolean))].flatMap((n) => [n + '.svg', n + '.md']),
    // the AI rendering of the view (prompt), null if it renders with a fixed notation
    ai: aiRenderingOf(M, view),
    // 'table', 'tree', 'interconnection', 'text' or null: tables and texts are drawn from the model (viewContent)
    notation: notationOf(M, view),
  };
}

/** The views of an element: its view usages (inherited ones included) that are entries of the feature views (if given), in order. */
export function viewsOf(M, el, viewsFeature = null) {
  const base = viewsFeature ? M.byQName(viewsFeature) : null;
  return featuresOf(M, el, 'ViewUsage')
    .filter((v) => !isBaseFeature(v) && nameOf(v) && (!base || specializes(M, v, base)))
    .map((v) => readView(M, v));
}

/** The entries of a feature of the environment (e.g. its tools): features that specialize it, without the base feature itself */
const entriesOf = (M, env, qn) => {
  const base = M.byQName(qn);
  return base ? featuresOf(M, env).filter((f) => !isBaseFeature(f) && specializes(M, f, base)) : [];
};

/**
 * The MBSE environment of a project (MBSEMethodology::MBSEEnvironment): the environment of the model whose rootProduct is
 * the project, else the only environment of the model. null if there is none. With its tools, roles, organization units,
 * methodology and its views (MBSEEnvironment::views). The other views of the project are reached through the SYSMOD Map.
 */
export function readEnvironment(M, project) {
  const envDef = M.byQName(MBSE.environment);
  if (!envDef) return null;
  const envs = [...M.ofType('OccurrenceDefinition'), ...M.ofType('OccurrenceUsage'), ...M.ofType('PartUsage')]
    .filter((e) => e !== envDef && !isLibrary(e) && !(e.qualifiedName || '').startsWith('MBSEMethodology::') && specializes(M, e, envDef));
  const ofProject = envs.filter((e) => entriesOf(M, e, MBSE.rootProduct).some((f) => specializes(M, f, project)));
  const env = ofProject[0] || (envs.length === 1 ? envs[0] : null);
  if (!env) return null;
  const item = (f) => ({ id: f['@id'], name: nameOf(f), types: typeNames(M, f) });
  const meth = entriesOf(M, env, MBSE.methodology)[0] || null;
  const root = entriesOf(M, env, MBSE.rootProduct)[0] || null;
  return {
    id: env['@id'],
    name: nameOf(env),
    qualifiedName: env.qualifiedName || '',
    doc: docOf(M, env, false),
    tools: entriesOf(M, env, MBSE.tools).map(item),
    roles: entriesOf(M, env, MBSE.roles).map(item),
    orgUnits: entriesOf(M, env, MBSE.orgUnits).map(item),
    methodology: meth ? item(meth) : null,
    rootProduct: root ? item(root) : null,
    views: viewsOf(M, env, MBSE.envViews),
  };
}

// ---------- capabilities of the organization and competencies of its people ----------

/** The levels in ascending order: SECapability::CapabilityLevel (0-5) and MBSEMethodology::CompetencyLevel (1-4). */
export const CAPABILITY_LEVELS = ['incomplete', 'performed', 'managed', 'established', 'predictable', 'innovating'];
export const COMPETENCY_LEVELS = ['basic', 'assisted', 'independent', 'guiding'];

/**
 * The capability gaps (of the organization) and the competency gaps (of its people) of an MBSE environment. The rules are
 * described in doc/Capability-Gaps.md. The SYSMOD viewer (viewer/src/sysmod-viewer-core.js) and the MBSE Methodology Editor
 * (editor/src/dtfa/capability-gaps.js) have the same copy of this function; their tests fail if the copies differ.
 * data: { capabilities: [{ id, name, kind, units, competencies, maturity, indicator, levelDescription }], provided: [{ behavior, kinds, names }],
 *   required: [{ behavior, name, kinds, names }], capabilityRatings: [{ capability, current, target, priority }],
 *   roles: [{ id, name, competencies: [{ name, kind, required, maturity, indicator, levelDescription }] }], competencyRatings: [{ role, competency, current, priority }] }
 * kind(s) are qualified names of definitions, names are names of capabilities of the environment, levels are literal names.
 */
export function capabilityGaps(data) {
  const label = (n) => (n || '').split('::').pop().replace(/(?:Capability|Competency)$/, '').split(/(SysML|SYSMOD|MBSE)/).map((x, i) => (i % 2 ? x : x.replace(/([a-z0-9])([A-Z])/g, '$1 $2'))).filter(Boolean).join(' ').replace(/^./, (c) => c.toUpperCase()).replace(/ (And|Or) /g, (w) => w.toLowerCase());
  const level = (levels, n) => { const i = levels.indexOf(n); return i < 0 ? null : i; };
  const levelLabel = (n) => label(n).toLowerCase();
  const gaps = [];
  const gap = (rule, type, severity, subject, id, message, priority = null) => gaps.push({ rule, type, severity, subject, id, message, priority });
  const last = (list, test) => list.filter(test).pop() || {};
  const covers = (c, x) => (!!c.kind && x.kinds.includes(c.kind)) || x.names.includes(c.name);

  // capabilities: properties of the organization
  const capabilities = data.capabilities.map((c) => {
    const rating = last(data.capabilityRatings, (r) => r.capability === c.name);
    const current = level(CAPABILITY_LEVELS, rating.current), target = level(CAPABILITY_LEVELS, rating.target);
    const row = { id: c.id, name: c.name, kind: label(c.kind), maturity: c.maturity || '', indicator: c.indicator || '', levelDescription: c.levelDescription || '', units: c.units, contributors: [...new Set(data.provided.filter((p) => covers(c, p)).map((p) => p.behavior))],
      current: current === null ? '' : rating.current, target: target === null ? '' : rating.target,
      gap: current === null || target === null ? null : Math.max(0, target - current), priority: rating.priority ?? null };
    if (!row.units.length) gap('CAP-001', 'capability', 'warning', c.name, c.id, `No organization unit has the capability ${c.name}.`);
    if (!row.contributors.length) gap('CAP-002', 'capability', 'warning', c.name, c.id, `No process or method of the methodology contributes to the capability ${c.name}.`);
    if (row.gap === null) gap('CAP-003', 'capability', 'info', c.name, c.id, `The capability ${c.name} has no ${current === null && target === null ? 'current and target level' : current === null ? 'current level' : 'target level'}: it is not assessed.`);
    else if (row.gap > 0) gap('CAP-004', 'capability', 'warning', c.name, c.id, `The capability ${c.name} is ${levelLabel(row.current)}, needed is ${levelLabel(row.target)}: ${row.gap} level${row.gap === 1 ? '' : 's'} missing.`, row.priority);
    return row;
  });
  for (const r of data.required) {
    if (!data.capabilities.some((c) => covers(c, r))) gap('CAP-005', 'capability', 'warning', r.name, null, `${r.behavior} requires the capability ${r.name}, which is not among the capabilities of the environment.`);
  }

  // competencies: properties of the people who take on the roles
  const kinds = new Set(data.roles.flatMap((r) => r.competencies.map((c) => c.kind)).filter(Boolean));
  for (const c of data.capabilities) {
    for (const k of c.competencies) if (!kinds.has(k)) gap('COMP-001', 'competency', 'warning', label(k), c.id, `The capability ${c.name} needs the competency ${label(k)}, which no role requires.`);
  }
  const competencies = [], open = [];
  for (const role of data.roles) {
    for (const c of role.competencies) {
      const rating = last(data.competencyRatings, (r) => r.role === role.name && r.competency === c.name);
      const required = level(COMPETENCY_LEVELS, c.required), current = level(COMPETENCY_LEVELS, rating.current);
      if (required === null) open.push(`${label(c.kind || c.name)} (${role.name})`);
      if (required === null && current === null) continue;
      const row = { id: role.id, role: role.name, name: c.name, kind: label(c.kind || c.name), maturity: c.maturity || '', indicator: c.indicator || '', levelDescription: c.levelDescription || '', required: required === null ? '' : c.required, current: current === null ? '' : rating.current,
        gap: required === null || current === null ? null : Math.max(0, required - current), priority: rating.priority ?? null };
      competencies.push(row);
      const subject = `${role.name}.${c.name}`;
      if (current === null) gap('COMP-002', 'competency', 'info', subject, role.id, `The competency ${row.kind} of the role ${role.name} is not assessed.`);
      else if (row.gap > 0) gap('COMP-003', 'competency', 'warning', subject, role.id, `The role ${role.name} requires ${row.kind} at the level ${levelLabel(c.required)}; its people are at the level ${levelLabel(rating.current)}.`, row.priority);
    }
  }
  if (open.length) gap('COMP-004', 'competency', 'info', '', null, `${open.length} required competenc${open.length === 1 ? 'y has' : 'ies have'} no level yet: ${open.join(', ')}.`);
  const order = (g) => (g.severity === 'warning' ? 0 : 1000) + (g.priority ?? 500);
  gaps.sort((a, b) => order(a) - order(b));
  // an environment that says nothing about its capabilities and the levels of its competencies has nothing to show
  return { used: capabilities.length > 0 || competencies.length > 0, capabilities, competencies, gaps };
}

/** The elements that the value of a feature refers to, as paths of names: "= (a, b.c)" gives [['a'], ['b', 'c']]. */
function pathsOf(M, feature) {
  const walk = (e, depth = 0) => {
    if (!e || depth > 200) return [];
    if (e['@type'] === 'FeatureReferenceExpression') return [[nameOf(M.get(e.referent))]];
    if (e['@type'] === 'OperatorExpression' && e.operator === ',') return argsOf(M, e).flatMap((a) => walk(a, depth + 1));
    if (e['@type'] === 'FeatureChainExpression') {
      const target = M.get(e.targetFeature), chain = target && refs(target.chainingFeature).length ? M.all(target.chainingFeature) : [target];
      return [[...(argsOf(M, e).flatMap((a) => walk(a, depth + 1))[0] || []), ...chain.map(nameOf)]];
    }
    return [];
  };
  for (const r of M.all(feature?.ownedRelationship)) if (r['@type'] === 'FeatureValue') return walk(M.get(r.value));
  return [];
}

/** All definitions of an element, transitively, as qualified names, the most specific first */
function kindsOf(M, el) {
  const out = [], seen = new Set(), todo = [el];
  while (todo.length) {
    const e = todo.shift();
    if (!e || seen.has(e['@id'])) continue;
    seen.add(e['@id']);
    if (/Definition$/.test(e['@type']) && e.qualifiedName) out.push(e.qualifiedName);
    todo.push(...generals(M, e).map((g) => M.get(g)));
  }
  return out;
}

/** The capabilities, the required competencies and the assessments of an MBSE environment, with their gaps (capabilityGaps). */
export function readCapabilities(M, envId) {
  const env = M.get(envId);
  if (!env || !M.byQName(MBSE.capability)) return null;
  const specific = (el) => kindsOf(M, el).find((k) => k !== MBSE.capability && k !== MBSE.competency) || null;
  const entries = (el, qn) => { const base = M.byQName(qn); return base ? featuresOf(M, el).filter((f) => f !== base && !isBaseFeature(f) && specializes(M, f, base)) : []; };
  const valuesNamed = (el, name) => pathsOf(M, featureNamed(M, el, name));
  const priorityOf = (el) => { const n = Number(valueNamed(M, el, 'priority')); return n > 0 ? n : null; };
  const lastName = (paths) => paths.map((p) => p[p.length - 1]);
  // the maturity, the indicator and the description of the levels, as declared for the capability or competency
  const describe = (el) => ({ maturity: valueNamed(M, el, 'maturity').split('::').pop(), indicator: valueNamed(M, el, 'indicator'), levelDescription: valueNamed(M, el, 'levelDescription') });

  // a unit binds capabilities of the environment or declares its own; the latter are capabilities of the environment, too
  const units = [], owned = [];
  const addUnits = (list) => {
    for (const u of list) {
      const own = entries(u, 'MBSEMethodology::OrgUnit::capabilities').filter((c) => nameOf(c) !== 'capabilities');
      owned.push(...own);
      units.push({ name: nameOf(u), capabilities: [...lastName(valuesNamed(u, 'capabilities')), ...own.map(nameOf)] });
      addUnits(entries(u, 'MBSEMethodology::OrgUnit::subUnits'));
    }
  };
  addUnits(entriesOf(M, env, MBSE.orgUnits));

  const provided = [], required = [];
  const meth = entriesOf(M, env, MBSE.methodology)[0];
  const seen = new Set();
  const visit = (el, depth) => {
    for (const b of depth > 8 ? [] : featuresOf(M, el, 'ActionUsage')) {
      if (seen.has(b['@id']) || isBaseFeature(b) || !specializes(M, b, M.byQName('MBSEMethodology::MethodologyBehavior'))) continue;
      seen.add(b['@id']);
      for (const [name, list] of [['providedCapabilities', provided], ['requiredCapabilities', required]]) {
        for (const c of entries(b, `MBSEMethodology::MethodologyBehavior::${name}`)) list.push({ behavior: nameOf(b), name: nameOf(c), kinds: kindsOf(M, c).filter((k) => k !== MBSE.capability), names: lastName(pathsOf(M, c)) });
        for (const n of lastName(valuesNamed(b, name))) list.push({ behavior: nameOf(b), name: n, kinds: [], names: [n] });
      }
      visit(b, depth + 1);
    }
  };
  if (meth) visit(meth, 0);

  const ratings = (def) => {
    const base = M.byQName(def), analyses = M.byQName('MBSEMethodology::MBSEEnvironment::analyses');
    return base && analyses ? featuresOf(M, env).filter((a) => specializes(M, a, base)).flatMap((a) => entries(a, `${def}::ratings`)) : [];
  };
  const data = {
    capabilities: [...new Set([...entriesOf(M, env, MBSE.capabilities), ...owned])].map((c) => ({ id: c['@id'], name: nameOf(c), kind: specific(c), units: units.filter((u) => u.capabilities.includes(nameOf(c))).map((u) => u.name), ...describe(c),
      competencies: entries(c, `${MBSE.capability}::requiredCompetencies`).map(specific).filter(Boolean) })),
    provided, required,
    capabilityRatings: ratings('SECapability::CapabilityAssessment').map((r) => ({ capability: lastName(valuesNamed(r, 'capability'))[0], current: valueNamed(M, r, 'currentLevel'), target: valueNamed(M, r, 'targetLevel'), priority: priorityOf(r) })),
    roles: entriesOf(M, env, MBSE.roles).map((r) => ({ id: r['@id'], name: nameOf(r),
      competencies: entries(r, 'MBSEMethodology::Role::requiredCompetencies').map((c) => ({ name: nameOf(c), kind: specific(c), required: valueNamed(M, c, 'requiredLevel'), ...describe(c) })) })),
    competencyRatings: ratings('SECompetency::CompetencyAssessment').map((r) => { const p = valuesNamed(r, 'competency')[0] || []; return { role: p[p.length - 2], competency: p[p.length - 1], current: valueNamed(M, r, 'currentLevel'), priority: priorityOf(r) }; }),
  };
  const unleveled = data.roles.flatMap((r) => r.competencies.filter((c) => !COMPETENCY_LEVELS.includes(c.required)).map((c) => ({ role: r.name, name: (c.kind || c.name).split('::').pop() })));
  return { ...capabilityGaps(data), unleveled };
}

/**
 * The views of the project: the views of the step SetupProject (MethodologyBehavior::views) — of the setupProject of the
 * methodology of the project's environment, else of the action definition SYSMODMethodology::Methods::SetupProject.
 */
export function readProjectViews(M, project) {
  const env = readEnvironment(M, project);
  const meth = env?.methodology ? M.get(env.methodology.id) : null;
  const setup = (meth && featuresOf(M, meth).find((f) => nameOf(f) === 'setupProject'))
    || M.byQName('SYSMODMethodology::Methods::SetupProject');
  return setup ? viewsOf(M, setup, MBSE.behaviorViews) : [];
}

/** The solution space of a project, for the completeness checks: the verification context with its verification cases. */
function readSolution(M, project) {
  const vc = roleOf(M, project, 'verificationContext')[0] || null;
  const casesLib = M.byQName(`${SYSMOD.project}::verificationContext::verificationCases`);
  const cases = vc && casesLib ? featuresOf(M, vc).filter((f) => f !== casesLib && !isLibrary(f) && specializes(M, f, casesLib)) : [];
  return {
    verificationContext: vc ? nameOf(vc) : '',
    verificationCases: cases.map(nameOf),
  };
}

/** Everything the viewer shows for one SYSMOD project. Plain data: strings, arrays, objects. */
/**
 * The products behind the cells of the SYSMOD Map Navigator (SYSMODMethodology::Products): their views
 * (MBSEMethodology::Product::productViews) are shown in the section of the cell.
 */
export const ARTIFACT_PRODUCTS = {
  STAKE: 'StakeholderList', PS: 'ProblemStatement', NE: 'StakeholderNeeds', RE: 'SystemRequirements', UC: 'SystemUseCases',
  SC: 'SpecificationSystem', BFAC: 'BrownfieldSystem', SIC: 'SystemIdeaSystem', FUC: 'FunctionalArchitecture',
  LAC: 'LogicalArchitecture', PAC: 'ProductArchitecture',
};

/**
 * The views of the artifacts of a project, per cell of the SYSMOD Map Navigator: { key: { product, views, subjectId } }.
 * subjectId: the element of the project the views are about (the problem statement, the white box or the context of an
 * architecture, else the project); an AI rendering gets its outline.
 */
export function readArtifacts(M, project, v) {
  const out = {};
  const byKey = Object.fromEntries(v.contexts.filter(Boolean).map((c) => [c.key, c]));
  for (const [key, name] of Object.entries(ARTIFACT_PRODUCTS)) {
    const product = M.byQName(`SYSMODMethodology::Products::${name}`);
    if (!product) continue;
    const views = viewsOf(M, product, 'MBSEMethodology::Product::productViews');
    if (!views.length) continue;
    const ctx = byKey[key];
    const subjectId = key === 'PS' && v.problemStatement ? v.problemStatement.id : ctx ? (ctx.impl?.id || ctx.context?.id) : project['@id'];
    out[key] = { product: nameOf(product), views, subjectId: subjectId || project['@id'] };
  }
  return out;
}

export function readProject(M, projectId) {
  const project = M.get(projectId);
  if (!project) throw new Error('The SYSMOD project is not in the loaded model.');
  const ps = roleOf(M, project, 'problemStatement')[0];
  const contexts = CONTEXTS.map((def) => readContext(M, project, def));
  const byKey = Object.fromEntries(CONTEXTS.map((d, i) => [d.key, contexts[i]]));
  const owner = roleOf(M, project, 'projectOwner')[0];
  const sic = byKey.SIC;
  const sicImpl = M.get(sic?.systemImpl?.id), sicSoi = M.get(sic?.system?.id);
  const cover = featureNamed(M, project, 'projectCoverView', 'ViewUsage') || featureNamed(M, project, 'projectCover', 'ViewUsage');
  const view = {
    sysmodVersion: sysmodVersionOf(M),
    coverView: cover ? nameOf(cover) : '',
    id: project['@id'],
    name: nameOf(project),
    qualifiedName: project.qualifiedName || '',
    doc: docOf(M, project, false),
    purpose: valueNamed(M, project, 'purpose'),
    scope: valueNamed(M, project, 'scope'),
    owner: owner ? valueNamed(M, owner, 'name') || nameOf(owner) : '',
    problemStatement: ps ? { id: ps['@id'], name: nameOf(ps), doc: docOf(M, ps, false) } : null,
    // the system idea: the white box system of interest of the system idea context (its own text, else its definition's)
    systemIdea: sic?.system ? {
      name: sic.system.name,
      types: (sicImpl ? typeNames(M, sicImpl) : sic.system.types),
      doc: docOf(M, sicImpl) || docOf(M, sicSoi),
      blackBox: sicImpl ? docOf(M, sicSoi) : '',
    } : null,
    objectives: readObjectives(M, project),
    stakeholders: readStakeholders(M, project),
    needs: readNeeds(M, project),
    ...readRequirements(M, project),
    useCases: readUseCases(M, byKey.SC),
    contexts,
    featureTrees: readFeatureTrees(M),
    viewStakeholders: sectionStakeholders(M),
    // the MBSE environment of the project with its views
    environment: readEnvironment(M, project),
    solution: readSolution(M, project),
    // the views of the project: those of the step SetupProject
    views: readProjectViews(M, project),
  };
  if (view.environment) view.environment.capabilities = readCapabilities(M, view.environment.id);
  view.artifacts = readArtifacts(M, project, view);
  view.map = mapOf(view);
  view.checks = checksOf(view, readRules(M) || DEFAULT_RULES);
  return view;
}

/** Which SYSMOD artifacts the project has: the status of the SYSMOD Map. */
export function mapOf(v) {
  const ctx = Object.fromEntries(v.contexts.map((c, i) => [CONTEXTS[i].key, !!c]));
  return {
    FEATURE: v.featureTrees.length > 0,
    STAKE: v.stakeholders.length > 0,
    PS: !!v.problemStatement?.doc,
    NE: v.needs.length > 0,
    RE: v.requirements.length > 0,
    UC: v.useCases.length > 0,
    ...ctx,
  };
}

// ---------- the SYSMOD rules ----------
// What a rule is (id, title, severity, rationale, enabled) is declared in the SYSMOD library, package SYSMOD::Rules (SYSMOD.sysml):
// one assert constraint per rule in the constraint definition SYSMODRuleSet. Here is only how a rule is evaluated: RULES maps the rule id to a function. Rules in the
// library without a function here are reported by rulesReport(); functions without a rule in the library do not run.
// Without the library in the model (readRules gives null), DEFAULT_RULES applies; a test keeps it equal to SYSMOD.sysml.

export const DEFAULT_RULES = [
  ['SYSMOD-001', 'Problem statement'], ['SYSMOD-002', 'Project owner'], ['SYSMOD-003', 'Stakeholders'], ['SYSMOD-004', 'System idea'],
  ['SYSMOD-005', 'System context'], ['SYSMOD-006', 'Actors'], ['SYSMOD-007', 'Use cases'], ['SYSMOD-008', 'Requirements'],
  ['SYSMOD-009', 'Requirement texts'], ['SYSMOD-010', 'Solution architecture'], ['SYSMOD-011', 'White box architectures'],
  ['SYSMOD-012', 'Verification context'], ['SYSMOD-013', 'Verification cases'],
].map(([id, title]) => ({ id, title, severity: 'warning', doc: '', enabled: true }));

/** The rules declared in the model (SYSMOD::Rules::SYSMODRuleSet of the library) in the order of the library, or null if there are none. */
export function readRules(M) {
  const set = M.byQName('SYSMOD::Rules::SYSMODRuleSet');
  if (!set) return null;
  // a literal ("title", true) or an enumeration value (RuleSeverity::warning, an expression that refers to the enumeration usage)
  const literal = (u) => {
    const l = M.get((u.ownedMember || [])[0]);
    if (!l) return undefined;
    return 'value' in l ? l.value : M.all(l.member).find((x) => x['@type'] === 'EnumerationUsage')?.name;
  };
  const out = [];
  for (const d of M.all(set.ownedMember)) {
    const id = d.shortName || d.declaredShortName;
    if (!/ConstraintUsage$/.test(d['@type']) || !id) continue;
    // title, severity and enabled are redefined in the rule (attribute :>> title = "…"), so the name is the inherited one
    const attr = Object.fromEntries(M.all(d.ownedMember).filter((u) => u['@type'] === 'AttributeUsage').map((u) => [u.declaredName || u.name, literal(u)]));
    out.push({ id, name: d.declaredName || d.name, title: attr.title || d.declaredName || id,
      severity: ['error', 'warning', 'info'].includes(attr.severity) ? attr.severity : 'warning',
      doc: M.all(d.documentation).map((x) => (x.body || '').trim()).join(' '), enabled: attr.enabled !== false });
  }
  return out;
}

// The texts of the report give yes/no and numbers only, no names of model elements.
const count = (n, noun) => `${n} ${noun}${n === 1 ? '' : 's'}`;

const RULES = {
  'SYSMOD-001': (v) => [!!v.problemStatement?.doc, 'The project has a problem statement with text.', 'The project has no problem statement with text (concern :>> problemStatement with a doc).'],
  'SYSMOD-002': (v, k) => [!!k.owner, 'The project has a project owner.', 'No stakeholder redefines projectOwner.'],
  'SYSMOD-003': (v) => [v.stakeholders.length > 1, `${v.stakeholders.length} stakeholders.`, 'Besides the project owner, no stakeholders are modeled (:> projectStakeholders).'],
  'SYSMOD-004': (v) => [!!v.systemIdea, 'The system idea context has a system of interest.', 'No system idea context with a system of interest (:>> systemIdeaContext).'],
  'SYSMOD-005': (v) => [v.contexts.some((x) => x && x.key === 'SC'), 'The project has a specification context.', 'No specification context (:>> specificationContext).'],
  'SYSMOD-006': (v, k) => [v.contexts.filter(Boolean).every((x) => x.actors.length > 0), 'Every context has actors.',
    `${count(v.contexts.filter((x) => x && !x.actors.length).length, 'context')} without actors.`, !k.hasContexts],
  'SYSMOD-007': (v) => [v.useCases.length > 0, `${count(v.useCases.length, 'system use case')}.`, 'The specification context has no system use cases.'],
  'SYSMOD-008': (v) => [v.requirements.length > 0, `${count(v.requirements.length, 'requirement')}.`, 'No requirements under the system requirement specification (:>> systemRequirementSpecification).'],
  'SYSMOD-009': (v) => [v.requirements.every((r) => r.doc), 'Every requirement has a text.', `${count(v.requirements.filter((r) => !r.doc).length, 'requirement')} without text.`, !v.requirements.length],
  // the solution space
  'SYSMOD-010': (v, k) => [k.archs.length > 0, `${count(k.archs.length, 'solution architecture')}.`, 'No functional, logical, or product architecture (:>> functionalContext, logicalContext, productContext).'],
  'SYSMOD-011': (v, k) => [k.solution.every((x) => x.systemImpl && x.parts.length), 'Every solution context has a white box with an internal structure.',
    `${count(k.solution.filter((x) => !x.systemImpl || !x.parts.length).length, 'solution context')} without a white box with parts (…ContextImpl).`, !k.solution.length],
  'SYSMOD-012': (v, k) => [!!k.s.verificationContext, 'The project has a verification context.', 'No verification context (:>> verificationContext).'],
  'SYSMOD-013': (v, k) => [k.s.verificationCases.length > 0, `${count(k.s.verificationCases.length, 'verification case')}.`,
    'The verification context has no verification cases (:> verificationCases).', !k.s.verificationContext],
};
// A function returns [passed, text if passed, text if failed, not applicable]. Checks about the elements of a context or of the
// requirements, the solution contexts or the verification cases do not apply while there are
// none of these (the existence checks 005, 008, 010, 012 report that).

/** Which rules of the library can be evaluated here, and which functions have no rule: for maintainers and tests */
export function rulesReport(rules = DEFAULT_RULES) {
  const ids = new Set(rules.map((r) => r.id));
  return { notImplemented: rules.filter((r) => !RULES[r.id]).map((r) => r.id), notDeclared: Object.keys(RULES).filter((id) => !ids.has(id)), disabled: rules.filter((r) => !r.enabled).map((r) => r.id) };
}

/** Completeness checks of a SYSMOD project by the rules of the library (rules = readRules(M), by default the built-in copy). */
export function checksOf(v, rules = DEFAULT_RULES) {
  const space = (key) => CONTEXTS.find((d) => d.key === key)?.space;
  const solution = v.contexts.filter((x) => x && space(x.key) === 'solution');
  const k = {
    owner: v.stakeholders.find((x) => x.owner), hasContexts: v.contexts.some(Boolean), solution,
    s: v.solution || { verificationContext: '', verificationCases: [] },
    archs: v.contexts.filter((x) => x && ['FUC', 'LAC', 'PAC'].includes(x.key)),
  };
  const out = [];
  for (const r of rules) {
    if (!r.enabled || !RULES[r.id]) continue;
    const [ok, okText, failText, skip] = RULES[r.id](v, k);
    if (!skip) out.push({ id: r.id, status: ok ? 'passed' : 'failed', title: r.title, text: ok ? okText : failText, severity: r.severity, rationale: r.doc });
  }
  return out;
}
