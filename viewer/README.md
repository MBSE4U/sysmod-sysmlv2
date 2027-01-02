# SYSMOD Viewer

A web page that shows a **SYSMOD project** of a SysML v2 model the way the method structures it:

- at the top, the **SYSMOD Map Navigator**, the main entry point; it also links to the project and to the MBSE environment; once a model is shown, the choice of the model shrinks to one line
- the **MBSE environment** of the project (`MBSEMethodology::MBSEEnvironment` whose `rootProduct` is the project): methodology, root product, tools, roles and organization units. It is kept short: its name and a line of links that open the details, among them the capability and competency gaps with their levels and what to do. Its views are shown below as cards, as in the other sections
- the **views of the environment** (`MBSEEnvironment::views`), one card per view that opens and closes: each view shows its view definition, its stakeholders (viewpoints → concerns → stakeholders), its documentation, what it exposes and, if there is one in `examples/views/`, its rendering. Below the project, the **views of the project**: the views of the step SetupProject (project cover, management summary, SYSMOD Map). The documentation of each view is shown with its name; the other views are reached through the SYSMOD Map
- the **completeness rules** SYSMOD-001 to 013: the problem space (problem statement, stakeholders, system idea, contexts, use cases, requirements) and the solution space (solution architectures, white boxes, verification context and verification cases)
- directly after the Map Navigator and its completeness check, the **documentation bar**: the contents of all views by section (each opens its view), open or close all views, **Generate all AI views** with its **AI settings**, which makes the AI renderings one after the other with a progress bar (those without a result in the browser, or all of them), and a **presentation** of selected views: tick views or whole sections in the contents, or select all, none, or the views for a stakeholder, then *Present the selected views* opens a new tab with a title page (agenda) and one page per view (name, view definition, stakeholders, documentation, and its AI result, rendering, or the content of its section). Arrow keys and Page Up/Down move between the pages; printing gives one page per view
- the **SYSMOD Map Navigator**: a cell per SYSMOD artifact leads to its section, which shows only the views of the artifact (the `productViews` of its product in `SYSMODMethodology::Products`, e.g. `ProblemStatement`, `FunctionalArchitecture`)
- a view shows its name from the attribute `name` of the view (or of its view definition), with the view usage and definition beside it; while an AI rendering is generated, the view shows the seconds, whether the model is thinking, the characters received and, for text, the answer as it arrives
- the problem statement, the system idea and its objectives, stakeholders, needs, system requirements, system use cases and the **system context** of every architecture, from the brownfield to the product architecture
- **Views for** a stakeholder: shows only the views whose viewpoints frame concerns of that stakeholder

The model is read in the browser; nothing is sent anywhere. It comes from

- the **Delivery Drone example** of this repository (the library in the main folder and `examples/`), read by a SysML v2 engine in the browser
- **your files**: `.sysml` files (read together with the SYSMOD library) or a `.json` file with the elements of a commit as the SysML v2 API delivers them
- a **SysML v2 API server** (OMG Systems Modeling API); the server must allow requests from the page (CORS)

## Use it

**One file, no server:** download [`dist/sysmod-viewer.html`](dist/sysmod-viewer.html) (not `index.html`, which needs a web server) and open it in a current Chrome, Edge, Firefox or Safari. It contains everything: the viewer, the SysML v2 engine and the Delivery Drone example as of its build (about 8 MB).

**From the repository**, with the current files of your checkout:

```sh
cd viewer
node tools/fetch-engine.mjs          # once: the SysML v2 engine into vendor/engine/ (not committed)
cd ..
python3 -m http.server 8000          # any static web server in the main folder of the repository
```

Then open <http://localhost:8000/viewer/>. The example reads the `.sysml` files of your checkout, so changes to the library and the examples show after a reload. `?example=drone` in the address opens the example directly.

## Files

| | |
|---|---|
| `index.html` | the page (served from the repository) |
| `css/viewer.css` | the stylesheet |
| `src/sysmod-viewer.js` | the user interface |
| `src/sysmod-viewer-core.js` | reads a SYSMOD project from the elements of a SysML v2 model (no dependencies; also runs in Node) |
| `src/sysmod-viewer-api.js` | the requests to a SysML v2 API server |
| `engine.json` | the SysML v2 engine: version, origin and SHA-256 hashes of its files |
| `example.json` | the files of the Delivery Drone example (generated) |
| `dist/sysmod-viewer.html` | the single-file build (generated) |
| `tools/fetch-engine.mjs` | puts the engine into `vendor/engine/` |
| `tools/build.mjs` | writes `example.json` and `dist/sysmod-viewer.html` |
| `tools/ai-renderings.mjs` | generates the AI renderings of the example views in advance (`examples/views/<view>.svg` or `.md`) |
| `test/smoke.mjs` | reads the Delivery Drone example with the engine and checks what the viewer shows |

## AI views

A view whose rendering is an `AIRendering` (e.g. `mbseEnvironmentAIView` with `asEnvironmentMap`, `projectAIView` with `asProjectFacts`) has the tag **AI** and, when opened, the part *AI rendering*: its `create_prompt` and the button **Generate with AI**.

- **Delivery Drone example:** it shows the renderings made in advance; there is no *Generate with AI* and no AI settings. They are there for your own models (files or a server) and the MicroStory models.
- **With your own AI provider.** The first click opens the AI settings: the provider, the model (*Load the models* lists those of your account), the key and, for local or custom servers, the address. Ready-made providers: Anthropic, OpenAI, Google Gemini, Mistral, OpenRouter (many models with one key), a local Ollama, and *Custom* for any address with the OpenAI-style Chat Completions API (e.g. a company AI gateway or LM Studio). The browser sends the prompt of the view, the view's documentation and what it exposes, and an outline of the element it is shown for (the environment or the project: features, values, documentation, connections) directly to the provider. The answer is shown as text (markdown) or as picture (SVG, shown as image, so it runs no scripts). Keys stay in the page unless you tick *Remember the key in this browser*; *Forget the key* removes it. Results are kept in the browser for the same request. This works for your own models too, from files or from a server.
  - The provider must accept calls from web pages. If one does not, the viewer says so; use another provider (e.g. OpenRouter) or the script below.
  - A local Ollama accepts calls from web pages only when started with `OLLAMA_ORIGINS=*` (or the address of the page).
  - Text works with most models; good SVG pictures need a strong model.
- **Generated in advance for the example.** `tools/ai-renderings.mjs` sends the same requests for the AI views of the example and writes the results to `examples/views/`, which the build packs into the single file:

```sh
cd viewer
ANTHROPIC_API_KEY=sk-ant-... node tools/ai-renderings.mjs                       # Anthropic, the default
OPENAI_API_KEY=... node tools/ai-renderings.mjs --provider openai --model <model>
node tools/ai-renderings.mjs --provider ollama --model <model>                    # local, no key
AI_API_KEY=... node tools/ai-renderings.mjs --provider custom --base-url https://<gateway>/v1 --model <model>
node tools/build.mjs
```

Further options: `--view <name>` for one view, `--dry-run` to see the requests without sending them.

## Build and test

```sh
cd viewer
node tools/fetch-engine.mjs                     # or: --from <folder with the engine files>
node tools/build.mjs                            # example.json and dist/sysmod-viewer.html; --check only checks they are up to date
node test/smoke.mjs
```

Run `node tools/build.mjs` after changes to the library, the examples, the views in `examples/views/` or the viewer, so that the single file stays current.

## The same viewer on mbse4u.com

The three scripts in `src/` are the source of the SYSMOD viewer on [mbse4u.com/tools/sysmod-viewer/](https://mbse4u.com/tools/sysmod-viewer/): the SYSMOD sync of the website (MBSE4U/mbse4u-astro, `scripts/sync-sysmod-model.mjs`, daily from `main`) takes them over unchanged to its `public/tools/sysmod-viewer/`, together with the library and the examples. Change them here, not on the website. Optional settings of the configuration (`data-config` of the page) make that possible: `example.views` (the folder of the renderings), and for the single file `example.inline` (the example files in the page) and `example.renderings` (the renderings in the page).

A host page that uses only a part of SYSMOD can leave artifacts out with two optional keys; by default nothing is left out. `hideArtifacts` is a list of Map keys (`FEATURE`, `STAKE`, `PS`, `NE`, `RE`, `UC`, `SC`, `BFAC`, `SIC`, `FUC`, `LAC`, `PAC`; unknown keys are ignored): these artifacts have no cell in the Map Navigator, no section, no views in the documentation bar and no stop in the ZigZag view. `hideEnvironment: true` shows the project as if it had no MBSE environment. Both change what is shown, not what the completeness rules check. Example, in `data-config`: `"hideArtifacts": ["FUC", "LAC"], "hideEnvironment": true`.

The viewer started as a port of the SYSMOD viewer of [Open-MBEE/sysmod-sysmlv2-api](https://github.com/Open-MBEE/sysmod-sysmlv2-api) (Apache License 2.0) and runs without its Python server.

## Licenses

The viewer is under the Apache License 2.0 of this repository. The SysML v2 engine is [sysml-toolkit](https://github.com/Open-MBEE/sysml-toolkit) by Open-MBEE (Apache License 2.0), with the SysML v2 standard library (Eclipse Public License 2.0); their license texts and notices come with the engine (`vendor/engine/`, and in `dist/sysmod-viewer.html`).

## Capability and competency gaps

The section of the MBSE environment shows the capabilities of the organization and the competencies of its people, in two separate parts, each with its gaps. The rules are in [`doc/Capability-Gaps.md`](../doc/Capability-Gaps.md). An environment that declares neither shows nothing.
