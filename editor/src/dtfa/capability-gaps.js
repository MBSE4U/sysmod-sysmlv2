// Capability gaps and competency gaps of an MBSE environment: the rules (doc/Capability-Gaps.md). See also CapabilityReader.js.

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
