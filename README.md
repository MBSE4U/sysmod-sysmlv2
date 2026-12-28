# SYSMOD v5 Library for SysML v2

SysML v2 library implementing the [SYSMOD methodology](https://mbse4u.com/sysmod) for Model-Based Systems Engineering (MBSE).

Documentation: [sysmod.org](https://sysmod.org) — the SYSMOD documentation website, maintained by [mbse4u.com](https://mbse4u.com) and no longer part of this repository.

Source: [github.com/mbse4u/sysmod-sysmlv2](https://github.com/mbse4u/sysmod-sysmlv2)

Sysand project: [sysand.com/projects/mbse4u/sysmod](https://sysand.com/projects/mbse4u/sysmod/) — Sysand is a package registry for publishing, versioning, and discovering reusable SysML v2 libraries.

## What's in the Library

The library provides ready-to-use SysML v2 definitions for the core SYSMOD concepts:

- **Project** — Root container linking all engineering artifacts (brownfield context, stakeholders, problem statement, system idea, system objectives, requirements, verification cases, functional/logical/product architecture, architecture alternatives and trade studies, verification context, sub-projects with their contract)
- **Brownfield, System Idea & Specification Contexts** — Chained black box/white box (`soi`/`soiImpl`) refinement contexts from the existing system through the system idea to the specification, which the functional, logical, and product architectures then specialize
- **System Context** — Actors, system of interest (black box + white box), actor–system interfaces, and use cases
- **Stakeholders** — `ExtendedStakeholder` with risk/effort/priority attributes and stakeholder categories
- **Problem Statement, Stakeholder Needs & System Objectives** — `ExtendedConcern`-based artifacts framing the problem, the stakeholder intent, and the measurable goals of the system idea (`systemObjectives`, framing the stakeholder needs; each `SystemObjective` specifies its measures of effectiveness (MOE) and measures of performance (MOP) based on the SysML v2 domain library `ParametersOfInterestMetadata`), traced through to requirements
- **Requirements** — `ExtendedRequirement` with obligation, stability, and motivation attributes
- **Requirement Boilerplates** — `SYSMODRequirementsBoilerplates` package (top-level library package, own file) of ready-to-specialize quantitative requirement patterns (`MaxValue`, `MinValue`, `RangeValue`, `ExactValue`, `ToleranceValue`, `MinUptimeAvailability`, `MinReliability`)
- **Use Cases** — `SystemUseCase` with motivation, trigger, and result attributes, plus the specializations `SecondaryUseCase`, `SystemProcess`, and `ContinuousUseCase`
- **Functional, Logical & Product Architecture** — Architecture contexts (all optional) with the same black box/white box (`soi`/`soiImpl`) separation: each black box context specializes the specification context, each white box context (`…ContextImpl`) specializes its black box context, and the logical and product ones also the white-box specification context (the functional architecture stays independent of the physical internal structure); connected by `functional2logical` and `logical2product` allocations and their white box counterparts `functionalImpl2logicalImpl` and `logicalImpl2productImpl`, which the logical and the product architecture steps create
- **Verification** — split into define and bind, so that verification engineers take part from the specification on and specify the verification with the systems engineers in SysML: the `verificationCases` of the `verificationContext` are specified together with the system requirements, with objective (`verify`) and verdict (e.g., `PassIf`) against the black-box specification system; the `verificationContext` specializes the `specificationContext` and has the system under verification as system of interest (a specialization of the specification system, e.g., a simulation model, a prototype, or finally the white box product system), adds the test systems as actors (e.g., a test bench or a wind tunnel), and binds the `verificationCases` to the system under verification
- **Sub-Projects** — `subProjects` list, subsetted by each sub-project usage, for decomposing a project into subsystem or component projects. The sub-project contract links a sub-project to the parent architecture: it develops a building block of the parent's white box product context, its black box brownfield context is the handover context that the parent specifies in a separate handover package (the building block as system of interest and its external entities as actors; the parent white box types the building block by the system of interest definition and specializes the other elements, and the sub-project, e.g., a supplier, needs no access to the parent project), the handover package also hands over the stakeholders and the `handoverRequirements`, which the parent derives from its requirements with its `requirementFlowDowns` (`#derivation`) and from which the sub-project derives its system requirements, and the parent integrates its product system by binding the building block to it
- **Trade Studies** — `SYSMODTradeStudy` (specializes `TradeStudies::TradeStudy`) evaluates the alternatives of an architecture decision, the variants of a project context modeled as a variation usage (e.g., `productContextImpl`), against the system objectives: one `Assessment` per alternative and criterion with a score from 0.0 to 1.0, weighted by the priority of the objective; the alternative with the maximum weighted sum is selected, and the decision is recorded with `Rationale` metadata
- **SYSMOD Methodology** — `SYSMODMethodology` package (file `SYSMODMethodology.sysml`, which also contains the `ISO15288` package) with the MBSE environment `SYSMODEnvironment` and the processes, methods, roles, products, and views of SYSMOD. `SYSMODDefaultProcess`, the default SYSMOD workflow performed by every project as `Project::defaultProcess`. One action definition per step (`SetupProject`, `ModelBrownfieldSystem`, `DescribeProblemStatement`, `IdentifyStakeholders`, `IdentifyStakeholderNeeds`, `DescribeSystemIdea`, `DefineSystemObjectives`, `SpecifySystem`, `ModelSolutionArchitecture` with the nested steps `modelFunctionalArchitecture`, `modelLogicalArchitecture`, and `modelProductArchitecture`, `ModelSubProject`, `IntegrateSubProjects`, `SpecifyVerificationContext`, `PerformVerification`, plus `SpecifyTradeStudy`, which has no succession and is performed for any architecture decision with alternatives) whose outputs flow into the project's artifacts. `SpecifySystem` specifies the verification cases (nested step `specifyVerificationCases`) before any solution architecture exists and returns the verification context with them; `SpecifyVerificationContext` adds the test systems and binds the verification cases to the product system; `PerformVerification` executes them and documents the results as `verificationReports` (`VerificationReport`, supports the ISO/IEC/IEEE 15288 Verification process, content aligned with ISO/IEC/IEEE 15289) in the verification context. Each step, and each nested step of `ModelSolutionArchitecture`, carries `StepStatus` metadata (status and percentage); each step refines one or more ISO/IEC/IEEE 15288 processes, which the `ISO15288` package defines as action definitions. The subpackage `Products` defines the products the steps need and produce (e.g., `ProblemStatement`, `SystemSpecification`, `ProductArchitecture`); a product refers to the Project features it consists of and specializes the matching ISO/IEC/IEEE 15288 product, e.g., `SystemSpecification :> ISO15288::Products::SystemRequirements`
- **ISO/IEC/IEEE 15288 Processes, Roles & Concerns** — `ISO15288` package (second top-level library package in `SYSMODMethodology.sysml`) with the subpackage `Processes` with the 30 system life cycle processes as action definitions with their inputs and outputs, the subpackage `Products` with the products the processes need and produce (`item def`s specializing `MBSEMethodology::Product`, after the IPO diagrams of the INCOSE Systems Engineering Handbook, e.g., `StakeholderRequirements`, `ArchitectureDescription`, `VerificationReport`), the subpackage `Roles` with the roles derived from the processes (e.g., `ProductManager`, `SystemArchitect`), and the subpackage `Concerns` with their concerns. `SYSMOD` refines the processes with its steps, and the viewpoints of `SYSMODMethodology` frame the concerns
- **Views** — subpackages `Viewpoints` and `ViewDefinitions` of `SYSMODMethodology`, the SYSMOD architecture description framework according to ISO/IEC/IEEE 42010: viewpoints framing the concerns of the stakeholder roles from `ISO15288`, and view definitions for the SYSMOD steps, including AI renderings (e.g., `ProjectAIView`, `AIUseCase4ManagersView`) the SYSMOD Map (`SYSMODMapView`), which shows all Project features on one sheet with grid references, the decision matrix of a trade study (`TradeStudyView`), and the specification tree of a project and its sub-projects (`SpecificationTreeView`). The library defines the views; each product of `SYSMODMethodology::Products` has view usages that expose its model elements (`productViews`), and each step has view usages for the products it produces (`views`); a project instantiates them as view usages, e.g., `projectCoverView` and `problemStatementView` in the Delivery Drone example. The `#viewedArtifact` dependencies name the Project artifacts each view shows; from them and the inputs and outputs of the SYSMOD steps, the documentation derives which views build on which other views (correspondences in the sense of ISO/IEC/IEEE 42010). See the generated documentation [SYSMODViews.md](SYSMODViews.md)
- **SYSMOD-specific keywords** — Shorthand keywords (`#project`, `#systemContext`, `#extendedStakeholder`, `#extendedConcern`, `#extendedRequirement`, `#systemUseCase`, `#secondaryUseCase`, `#systemProcess`, `#continuousUseCase`, plus the actor tags `#system`, `#user`, `#externalSystem`, `#environmentalEffect`) for cleaner model notation
- **MBSE Methodology Metamodel** — `MBSEMethodology` package (top-level library package, own file `MBSEMethodology.sysml`) with the concepts of an MBSE environment: tools, roles, organization units, the methodology with its processes and methods, products, competencies, and capabilities, related by the connection definitions `ResponsibleForConnection`, `SupportsConnection`, `ProductOwnershipConnection`, `FacilitatesConnection` and `ToolProductConnection`. The general view `mbseMethodologyView` shows the concepts and their relationships ([rendering](doc/MBSEMethodologyView.svg)), with notes (the comments `spem…`, `osmOrgUnit` and `incoseCapability`) on which concepts are taken from OMG SPEM 2.0, the OMG Organization Structure Metamodel (OSM) and INCOSE.

  ![MBSEMethodology general view](doc/MBSEMethodologyView.svg)
- **Digital Thread Flow Analysis (DTFA)** — `DTFA` package (top-level library package, own file `DTFA.sysml`), an extension of `MBSEMethodology` that brings back the flow in the digital thread. It reuses `MBSEMethodology` wherever possible: the analysis is an analysis case owned by the MBSE environment (`MBSEEnvironment::analyses`); a process step is a `Method` of the methodology of the environment with its role (`primaryPerformer`), tool (`facilitationTools`) and products (`inputs`, `outputs`); a product that one method produces and another one needs is a hand-over. The DTFA adds only `DigitalThreadFlowAnalysis`, the rated `ToolTransition` between two tools (`rating`, `priority`, `explanation`, `conversions`, `products`), `Measure`, the `StepDefinition` metadata (goal, viewpoints, automation steps) and `ToolPolicyRule :> FacilitatesConnection` with a `status` (`recommended`, `allowed`, `forbidden`). The method is based on the EEE Check by oose and Willert ([eee-check.de](https://eee-check.de/)).
- **Capabilities** — `SECapability` package (own file): what an *organization* can achieve, the 15 capabilities needed for a SYSMOD project, to which the SYSMOD steps and the ISO/IEC/IEEE 15288 processes contribute, and the capability assessment of an MBSE environment.
- **Competencies** — `SECompetency` package (own file): what *people* must know and be able to do, the 24 competencies that the SYSMOD roles need, and the competency assessment of the roles. The viewer and the editor show the gaps of both ([rules](doc/Capability-Gaps.md)).
- **AI metadata** — `SYSMOD4AI` package (top-level, own file, imports `SYSMOD`) providing `AIProject`, a template of AI metadata usages — one per main artifact plus a stakeholder priority map — each carrying `create_prompt`, `create_questions`, `validation_prompt`, and ready-to-run `perform_prompt`, `story_prompt`, and `slide_prompt` prompts, chained across all artifacts

## Getting Started

Import the library into your SysML v2 model:

```sysml
package MyProject {
    private import SYSMOD::*;

    #project occurrence def <PRJ> MyProject {
        // redefine inherited parts to specialize for your project
    }
}
```

For AI-assisted creation and validation, additionally import `SYSMOD4AI` and apply `AIProject`'s AI metadata usages (e.g. `AIProject::problemStatementAI`) to the identically-named/-roled feature on your own project.

## AI Quick Start

You don't need a special plugin or skill to use SYSMOD with an AI assistant. The prompts are part of the library: every main artifact of a project carries AI metadata in `SYSMOD4AI.sysml` with questions to ask, instructions to create the artifact, and rules to validate it. `AIProject::defaultProcessAI` walks you through the whole SYSMOD process step by step and uses the AI metadata of each artifact on the way.

Give an AI assistant that can read GitHub repositories the following prompt and answer its questions:

```text
Perform the prompts in AIProject::defaultProcessAI in the file SYSMOD4AI.sysml of the GitHub repository MBSE4U/sysmod-sysmlv2 (branch main), which is based on the SYSMOD methodology in the file SYSMOD.sysml of the same repository.
```

Each AI metadata usage also has a `story_prompt` and a `slide_prompt` that explain the model in plain language for stakeholders who don't read SysML. For example, once the assistant has created a model of a camera drone:

```text
Create a PowerPoint slide deck of the camera drone using the story and slide prompts in SYSMOD4AI, telling the whole story of the system by walking through SYSMOD. The target audience is clients.
```

## Repository Structure

```
SYSMOD.sysml                                        # The core SYSMOD library
SYSMOD4AI.sysml                                     # AI-assisted extension (AI metadata, AIProject) — imports SYSMOD
SYSMODRequirementsBoilerPlates.sysml                # Reusable quantitative requirement patterns (MaxValue, MinValue, ...)
SYSMODMethodology.sysml                             # SYSMOD methodology: environment, process, steps, roles, products, viewpoints and views (ISO/IEC/IEEE 42010),
                                                    # and the ISO/IEC/IEEE 15288 processes with their stakeholders and concerns (package ISO15288)
MBSEMethodology.sysml                               # MBSE methodology concepts: MBSE environment, tools, roles, organization units, methodology, processes, methods, products
doc/MBSEMethodologyView.svg                         # Rendering of the general view mbseMethodologyView of MBSEMethodology.sysml
DTFA.sysml                                          # Digital Thread Flow Analysis, an extension of MBSEMethodology owned by the MBSE environment
SECapability.sysml                                  # Capabilities of organizations for a SYSMOD project, and their assessment
SECompetency.sysml                                  # Competencies of people in the SYSMOD roles, and their assessment
doc/Capability-Gaps.md                              # Capabilities, competencies and the rules of their gaps
editor/                                             # MBSE Methodology editor (static web app, see editor/README.md)
viewer/                                             # SYSMOD viewer (web page; one-file build viewer/dist/sysmod-viewer.html, see viewer/README.md)
checker/                                            # SYSMOD Checker (web page; one-file build checker/dist/sysmod-checker.html, see checker/README.md)
SYSMODViews.md                                      # Generated, read-only documentation of the views of SYSMODMethodology.sysml
scripts/generate_views_doc.py                       # Generates SYSMODViews.md (run after changing the library)
examples/                                           # Delivery Drone example model
  DeliveryDroneSystemMethodology.sysml              # The organization: capabilities, competencies of the roles, their assessments (separate from the project)
  DeliveryDroneSystemProject.sysml                  # Project definition tying all artifacts together
  DeliveryDroneSystemStakeholders.sysml             # Stakeholders and stakeholder needs
  DeliveryDroneSystemBrownfieldArchitecture.sysml   # Brownfield context (black box + white box)
  DeliveryDroneSystemIdea.sysml                     # System idea context
  DeliveryDroneSystemSpecification.sysml            # Specification context, use cases, requirements, verification cases
  DeliveryDroneSystemFunctionalArchitecture.sysml   # Functional architecture
  DeliveryDroneSystemLogicalArchitecture.sysml      # Logical architecture
  DeliveryDroneSystemProductArchitecture.sysml      # Product architecture, verification context
  DeliveryDroneSystemControlStationProject.sysml    # Control station sub-project
  DeliveryDroneSystemControlStationHandover.sysml   # Handover context of the control station sub-project
  DeliveryDroneSystemDomainLibrary.sysml            # Shared domain items (orders, parcels, energy, ...)
  DTFAControlUnit.sysml                             # Flow analysis of a team MBSE environment that specializes a company environment, with tool policy
  CapabilityGaps.expected.json                      # The gaps of the Delivery Drone example, expected by the tests of the viewer and the editor
  views/                                            # Example renderings of the SYSMOD views (SVG)
  microstories/                                     # The SysML v2 snippets of the SYSMOD MicroStories (one file per story)
```

## MBSE Methodology Editor

[editor/](editor) contains a web-based editor for MBSE environments and their Digital Thread Flow Analyses. It reads and writes `.sysml` files and checks them, together with the libraries of this repository, with the sysmlv2 WebAssembly engine of Open-MBEE in the browser. Besides the text editor, it offers:
- the **MBSE environment**: roles, tools, methodology (processes and methods) and products, including those of the environments it specializes, its flow analyses and its tool policy
- the **Tools Roles Methods Matrix** as a graphical editor: the methods that a role performs with a tool in the cells, the hand-overs of products between them, and the rating and priority of the tool transitions
- the **step definitions** with their swimlanes, the conversions of the tool transitions and the measures
- the **tool policy** of an environment, including the rules of the environments it specializes
- forms with the progress of the four DTFA steps, the prioritized bottlenecks and the findings

Double-click `editor/dist/mbse-methodology-editor.html` to use it without a web server. See [editor/README.md](editor/README.md).

## SYSMOD Viewer

[viewer/](viewer) contains a web page that shows a SYSMOD project of a SysML v2 model: the MBSE environment of the project with its methodology, tools, roles, organization units and views, the SYSMOD Map, the problem statement, the system idea and objectives, stakeholders, needs, requirements, use cases and the system context of every architecture. It reads the Delivery Drone example of this repository, your own `.sysml` or `.json` files, or a model on a SysML v2 API server, with the SysML v2 engine of Open-MBEE in the browser. It is the same viewer as on [mbse4u.com/tools/sysmod-viewer/](https://mbse4u.com/tools/sysmod-viewer/).

Open `viewer/dist/sysmod-viewer.html` to use it without a web server. See [viewer/README.md](viewer/README.md).

## SYSMOD Checker

[checker/](checker) contains a web page that checks SysML v2 models, and SYSMOD models together with the SYSMOD library of this repository, with the SysML v2 engine of Open-MBEE in the browser: syntax, references, naming conflicts and validation rules. It is the same checker as on [mbse4u.com/tools/sysml-check/](https://mbse4u.com/tools/sysml-check/).

Open `checker/dist/sysmod-checker.html` to use it without a web server. See [checker/README.md](checker/README.md).

## Views Documentation

[SYSMODViews.md](SYSMODViews.md) documents the `ISO15288` library and the views of the `SYSMODMethodology` library: the ISO/IEC/IEEE 15288 processes, stakeholders, concerns, viewpoints, and views with their traceability and an example of each view. The file is read-only and generated from the library. After changing `SYSMODMethodology.sysml` (including the `ISO15288` package), `SYSMOD.sysml`, or the example views, regenerate it:

```text
python scripts/generate_views_doc.py
```

The GitHub workflow `views-doc.yml` also regenerates and commits it on every push that changes these files.

## Contributing

Contributions are welcome — please submit issues or pull requests.

## License

- Copyright MBSE4U, Tim Weilkiens
- Apache License 2.0 — see [LICENSE](LICENSE) for details.

## Contact

For feedback or questions: [tim@mbse4u.com](mailto:tim@mbse4u.com)
