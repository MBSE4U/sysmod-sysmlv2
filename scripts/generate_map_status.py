#!/usr/bin/env python3
"""Generate the step status of the SYSMOD projects for the SYSMOD Map.

The JSON file is read-only: it is fully regenerated from the SysML v2 sources
each time the library or the examples change. Do not edit it by hand.

Sources:
  SYSMODMethodology.sysml the steps of SYSMODDefaultProcess (action usages annotated with @StepStatus),
                      the literals of StepStatusKind, and the defaults of the StepStatus metadata
  examples/*.sysml    the #project occurrence defs and the MBSE environments that develop them. The status of
                      the steps of a project is recorded in the MBSE environment whose rootProduct is the
                      project: in the methodology of the environment (a redefinition of methodology or, in a
                      SYSMODEnvironment, of its methodology sysmod), a redefinition of the defaultProcess of
                      SYSMODMethodologyDef or another usage of SYSMODDefaultProcess, which redefines the steps
                      (with SYSMODMethodology::* imported). Setting the status is no tailoring of the project's
                      defaultProcess:

                        occurrence def DeliveryDroneEnvironment :> SYSMODEnvironment {
                            part :>> sysmod {
                                action :>> defaultProcess {
                                    action :>> describeSystemIdea { @StepStatus { status = StepStatusKind::done; percentage = 1.0 as Percentage; } }
                                }
                            }
                            occurrence sysmodProject : 'Delivery Drone Project' :>> rootProduct;
                        }

                      A nested step annotated with @StepStatus, e.g., modelFunctionalArchitecture of
                      ModelSolutionArchitecture, is set inside the redefinition of its step:

                        action :>> modelSolutionArchitecture {
                            action :>> modelFunctionalArchitecture { @StepStatus { status = StepStatusKind::done; } }
                        }

                      Steps a project does not redefine keep the defaults of the library.

Output:
  examples/views/sysmodMapStatus.json
    { "library": ..., "steps": [{"name", "type", "parent"}...],
      "projects": [{"name", "file", "steps": {<step>: {"status", "percentage", "source"}}}] }
  The SYSMOD Map assigns each step to the cells it produces and shows status and percentage per cell.

Usage:
  python scripts/generate_map_status.py           write examples/views/sysmodMapStatus.json
  python scripts/generate_map_status.py --check   exit 1 if the file is out of date
"""

import argparse
import json
import sys
from pathlib import Path

sys.dont_write_bytecode = True  # keep scripts/__pycache__ out of the repository
sys.path.insert(0, str(Path(__file__).resolve().parent))
from generate_views_doc import (  # noqa: E402  (reuse the minimal SysML v2 parser)
    EXAMPLES_DIR,
    ROOT,
    SYSMOD_FILE,
    VIEWS_FILE,
    declared,
    find_package,
    library_version,
    parse,
    project_defs,
    short,
    typed_by,
    walk,
)

OUTPUT_FILE = EXAMPLES_DIR / "views" / "sysmodMapStatus.json"
WARNINGS = []


def warn(message):
    WARNINGS.append(message)


def is_step_status(element):
    """True for a metadata usage '@StepStatus' or '@SYSMODMethodology::StepStatus'."""
    words = element.words
    return len(words) >= 2 and words[0] == "@" and short(words[1]) == "StepStatus"


def read_library(sysmod_elements):
    """The steps of the default process in order, the status literals, and the metadata defaults."""
    processes = find_package(sysmod_elements, "SYSMODMethodology")

    default_process = next(
        (e for e in walk(processes.children) if declared(e, "action", "def") == "SYSMODDefaultProcess"), None)
    if default_process is None:
        raise SystemExit("error: action def SYSMODDefaultProcess not found")
    step_defs = {declared(e, "action", "def"): e for e in walk(processes.children) if declared(e, "action", "def")}
    steps = []
    for child in default_process.children:
        name = declared(child, "action")
        if name and any(is_step_status(c) for c in child.children):
            step_type = short(typed_by(child) or "")
            steps.append({"name": name, "type": step_type, "parent": ""})
            # nested steps of the step's action def, e.g., modelFunctionalArchitecture of ModelSolutionArchitecture
            for nested in getattr(step_defs.get(step_type), "children", []):
                nested_name = declared(nested, "action")
                if nested_name and any(is_step_status(c) for c in nested.children):
                    steps.append({"name": nested_name, "type": "", "parent": name})

    literals = []
    status_kind = next((e for e in walk(processes.children) if declared(e, "enum", "def") == "StepStatusKind"), None)
    if status_kind is not None:
        # "open;" or "enum open { doc ... }"
        literals = [c.words[1] if c.words[0] == "enum" and len(c.words) > 1 else c.words[0] for c in status_kind.children if c.words]

    defaults = {"status": "open", "percentage": 0.0}
    metadata = next((e for e in walk(processes.children) if declared(e, "metadata", "def") == "StepStatus"), None)
    if metadata is not None:
        for child in metadata.children:
            words = child.words
            if declared(child, "attribute") == "status" and "default" in words:
                defaults["status"] = short(words[words.index("default") + 1])
            if declared(child, "attribute") == "percentage" and "=" in words:
                defaults["percentage"] = float(words[words.index("=") + 1])
    return steps, literals, defaults


def assignment(element):
    """(feature, value) of a metadata body statement 'status = X;' or ':>> status = X;'."""
    words = [w for w in element.words if w not in (":>>", "redefines")]
    if len(words) >= 3 and words[1] == "=":
        return words[0], words[2]
    return None, None


def status_process(project_name, environments):
    """The usage of SYSMODDefaultProcess that records the step status of a project: in the methodology of the MBSE
    environment whose rootProduct is the project ('occurrence sysmodProject : 'Delivery Drone Project' :>> rootProduct'),
    i.e., in a redefinition of methodology or of SYSMODEnvironment::sysmod ('part :>> sysmod'),
    a redefinition of the defaultProcess of SYSMODMethodologyDef ('action :>> defaultProcess') or another action
    typed by SYSMODDefaultProcess."""
    for environment in environments:
        roots = [c for c in environment.children if c.words[:1] == ["occurrence"] and ":>>" in c.words
                 and c.words[c.words.index(":>>") + 1:c.words.index(":>>") + 2] == ["rootProduct"]]
        if not any(short(typed_by(r) or "").strip("'") == project_name for r in roots):
            continue
        for methodology in (c for c in environment.children if c.words[:1] == ["part"] and ":>>" in c.words
                            and c.words[c.words.index(":>>") + 1:c.words.index(":>>") + 2] in (["methodology"], ["sysmod"])):
            for process in methodology.children:
                if process.words[:1] != ["action"]:
                    continue
                if process.words[1:3] == [":>>", "defaultProcess"] or short(typed_by(process) or "") == "SYSMODDefaultProcess":
                    return process
    return None


def environment_defs(elements):
    """The occurrence defs that specialize an MBSE environment (MBSEEnvironment or SYSMODEnvironment)."""
    for element in walk(elements):
        words = element.words
        if words[:2] == ["occurrence", "def"] and short(typed_by(element) or "") in ("MBSEEnvironment", "SYSMODEnvironment"):
            yield element


def read_project_status(process, steps, literals, defaults, file_label):
    """The status of every step of one project: redefined steps of its status process, others from the defaults."""
    step_names = [s["name"] for s in steps]
    status = {name: dict(defaults, source="default") for name in step_names}

    if process is None:
        return status

    parents = {s["name"]: s["parent"] for s in steps}

    def redefined_steps(owner, parent):
        for child in owner.children:
            if child.words[:2] != ["action", ":>>"] or len(child.words) < 3:
                continue
            name = child.words[2]
            if parents.get(name) != parent:
                where = f"a nested step of {parent}" if parent else "a step of SYSMODDefaultProcess"
                warn(f"{file_label}: step '{name}' is not {where}")
                continue
            yield name, child
            yield from redefined_steps(child, name)

    for name, child in redefined_steps(process, ""):
        for meta in (c for c in child.children if is_step_status(c)):
            entry = status[name]
            entry["source"] = "model"
            for statement in meta.children:
                feature, value = assignment(statement)
                if feature == "status":
                    literal = short(value)
                    if literals and literal not in literals:
                        warn(f"{file_label}: step '{name}' has unknown status '{literal}'")
                    entry["status"] = literal
                elif feature == "percentage":
                    try:
                        percentage = float(value)
                    except ValueError:
                        warn(f"{file_label}: step '{name}' has a non-numeric percentage '{value}'")
                        continue
                    if not 0.0 <= percentage <= 1.0:
                        warn(f"{file_label}: step '{name}' has percentage {percentage} outside 0..1")
                    entry["percentage"] = percentage
    return status


def generate():
    _, sysmod_elements = parse(VIEWS_FILE)  # SYSMODMethodology.sysml
    steps, literals, defaults = read_library(sysmod_elements)
    if not steps:
        raise SystemExit("error: no steps with @StepStatus found in SYSMODDefaultProcess")

    files = [(path, parse(path)[1]) for path in sorted(EXAMPLES_DIR.glob("*.sysml"))]
    environments = [e for _, elements in files for e in environment_defs(elements)]
    projects = []
    for path, elements in files:
        label = path.relative_to(ROOT).as_posix()
        for name, project in project_defs(elements):
            process = status_process(name.strip("'"), environments)
            projects.append({
                "name": name.strip("'"),
                "file": label,
                "steps": read_project_status(process, steps, literals, defaults, label),
            })

    data = {
        "generated": "Generated by scripts/generate_map_status.py. Do not edit.",
        "library": library_version(sysmod_elements),
        "statusKinds": literals,
        "steps": steps,
        "projects": projects,
    }
    return json.dumps(data, indent=2, ensure_ascii=False) + "\n"


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--check", action="store_true", help="exit 1 if the generated file is out of date")
    parser.add_argument("--output", type=Path, default=OUTPUT_FILE, help="output file (default: %(default)s)")
    args = parser.parse_args()

    text = generate()
    for message in WARNINGS:
        print(f"warning: {message}", file=sys.stderr)

    if args.check:
        current = args.output.read_text(encoding="utf-8") if args.output.exists() else ""
        if current != text:
            print(f"{args.output.name} is out of date. Run: python scripts/generate_map_status.py", file=sys.stderr)
            return 1
        print(f"{args.output.name} is up to date.")
        return 0

    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(text, encoding="utf-8", newline="\n")
    print(f"Wrote {args.output.relative_to(ROOT) if args.output.is_relative_to(ROOT) else args.output}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
