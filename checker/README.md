# SYSMOD Checker

A web page that checks **SysML v2 and KerML textual notation** and **SYSMOD models**: syntax errors, unresolved references, naming conflicts and violations of the validation rules of the specification, each at its line. It is the same checker as on [mbse4u.com/tools/sysml-check/](https://mbse4u.com/tools/sysml-check/).

- Paste a model, open **your files** (`.sysml`, `.kerml`; several files are checked together, one tab each) or load an example.
- If a model refers to a SYSMOD package that it does not contain (e.g. `private import SYSMOD::*;`), the checker adds it from the SYSMOD library of this repository. Your own packages are used as they are. The switch *Add missing SYSMOD packages* turns this off.
- Everything runs in the browser; nothing is uploaded.
- *Copy link* opens the model in the checker on mbse4u.com. The model is in the part of the address after the `#`, which is not sent to a server.

## Use it

**One file, no server:** download [`dist/sysmod-checker.html`](dist/sysmod-checker.html) (not `index.html`, which needs a web server) and open it in a current Chrome, Edge, Firefox or Safari. It contains everything: the checker, the SysML v2 engine and the SYSMOD library as of its build (about 8 MB).

**From the repository**, with the current library of your checkout:

```sh
node viewer/tools/fetch-engine.mjs   # once: the SysML v2 engine into viewer/vendor/engine/ (not committed)
python3 -m http.server 8000          # any static web server in the main folder of the repository
```

Then open <http://localhost:8000/checker/>. Options in the address: `?example=valid|syntax|unresolved|keyword|duplicate`, `?language=kerml`, `?sysmod-library=off`, `?theme=light|dark`.

## Files

| | |
|---|---|
| `index.html`, `css/checker.css` | the page around the checker (served from the repository) |
| `src/sysml-check.js` | the checker: the web component `<sysml-check>`; its attributes are described at the top of the file |
| `src/sysml-engine.js` | the adapter between the SysML v2 engine and the checker (also runs in Node) |
| `library.json` | the files of the SYSMOD library (generated) |
| `dist/sysmod-checker.html` | the single-file build (generated) |
| `tools/build.mjs` | writes `library.json` and `dist/sysmod-checker.html` |
| `test/smoke.mjs` | checks the examples of the editor and the SYSMOD library with the engine |

The engine is shared with the SYSMOD viewer: `viewer/engine.json` says which version, `viewer/tools/fetch-engine.mjs` downloads it.

## Build and test

```sh
node viewer/tools/fetch-engine.mjs
node checker/tools/build.mjs         # --check only checks that the files are up to date
node checker/test/smoke.mjs
```

Run the build after changes to the library, the checker or the engine, so that the single file stays current.

## This folder is the source of the checker on mbse4u.com

The two scripts in `src/` are the single source. The SYSMOD sync of the website (MBSE4U/mbse4u-astro, `scripts/sync-sysmod-model.mjs`, daily from the branch `main` of this repository) takes over changes unchanged, together with the library, as a pull request; merging it publishes them. Change the scripts here, not on the website.

## Licenses

The checker is under the Apache License 2.0 of this repository. The SysML v2 engine is [sysml-toolkit](https://github.com/Open-MBEE/sysml-toolkit) by Open-MBEE (Apache License 2.0), with the SysML v2 standard library (Eclipse Public License 2.0); their license texts and notices come with the engine (`viewer/vendor/engine/`, and in `dist/sysmod-checker.html`).

## SYSMOD checks

The switch **SYSMOD checks** (attribute `sysmod-checks`, URL of `viewer/src/sysmod-viewer-core.js`; `?sysmod-checks=on`) adds the SYSMOD completeness rules to a check. The rules are declared in `SYSMOD.sysml` (`SYSMOD::Rules`) and evaluated in `viewer/src/sysmod-viewer-core.js`, shared with the SYSMOD viewer; see `doc/SYSMOD-Rules.md`. The checker exports the model (`api.elements`, about 4 s), so these checks run on *Check model* and not while typing. A failed rule is a warning at the project's declaration; the engine cannot evaluate SysML constraint expressions yet, so the evaluation stays in JS.
