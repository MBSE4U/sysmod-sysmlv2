# Capabilities, competencies and their gaps

A capability and a competency are different things, and the library keeps them apart:

| | Capability | Competency |
|---|---|---|
| Belongs to | an organization or a team | a person who takes on a role |
| Question | What can the organization achieve? | What must a person know and be able to do? |
| Made of | people, processes and methods, tools | knowledge, skills and behavior |
| Library | `SECapability`: the 15 capabilities that an organization needs for a SYSMOD project | `SECompetency`: the 24 competencies that the SYSMOD roles need |
| Needed | `MBSEEnvironment::capabilities` | `Role::requiredCompetencies` |
| Available | `OrgUnit::capabilities` | result of the assessment |
| Level | `SECapability::CapabilityLevel`, 0 to 5 (names: ISO/IEC 33020) | `MBSEMethodology::CompetencyLevel`, 1 to 4 |
| Assessment | `SECapability::CapabilityAssessment` | `SECompetency::CompetencyAssessment` |

An organization unit declares a capability of its own (`item planning : Capability :> capabilities;`) or binds one that the environment declares. Either way it is a capability of the environment: `MBSEEnvironment::capabilities` includes the capabilities of all units, and a unit includes those of its sub-units.

A capability requires competencies (`Capability::requiredCompetencies`), but competent people alone do not give the capability: a process or a tool can still be missing. The two levels cannot be compared with each other.

## The capabilities of the library

The SYSMOD steps contribute to them, and so do the ISO/IEC/IEEE 15288 processes that the steps refine.

| Group | Capability | SYSMOD steps | ISO/IEC/IEEE 15288 processes |
|---|---|---|---|
| Preparation | Project Setup | SetupProject | Project Planning |
| Preparation | Modeling Environment | setupMBSEInfrastructure | Infrastructure Management |
| Problem | Brownfield Understanding | ModelBrownfieldSystem | Business Or Mission Analysis |
| Problem | Problem Framing | DescribeProblemStatement | Business Or Mission Analysis |
| Problem | Stakeholder Engagement | IdentifyStakeholders, IdentifyStakeholderNeeds | Business Or Mission Analysis, Stakeholder Needs And Requirements Definition |
| Problem | System Idea Development | DescribeSystemIdea | Business Or Mission Analysis |
| Problem | Objective Setting | DefineSystemObjectives | Business Or Mission Analysis |
| Specification | System Specification | SpecifySystem | System Requirements Definition |
| Specification | Verification Preparation | SpecifySystem, SpecifyVerificationContext, ImplementVerificationCases | Verification |
| Solution | Architecture Development | ModelSolutionArchitecture | System Architecture Definition |
| Solution | Architecture Decision | SpecifyTradeStudy | Decision Management, System Analysis |
| Solution | Sub Project Collaboration | ModelSubProject | System Architecture Definition |
| Solution | Sub Project Integration | IntegrateSubProjects | Integration |
| Proof | System Verification | PerformVerification | Verification |
| Proof | System Validation | SpecifyVerificationContext | Validation |

## The competencies of the library

| Group | Competency | Roles |
|---|---|---|
| Modeling | SysML Modeling | Requirements Engineer, System Architect, Verification Engineer |
| Modeling | SYSMOD Application | Project Manager, Requirements Engineer, System Architect, Verification Engineer |
| Modeling | Modeling Environment Administration | Infrastructure Manager |
| Problem | Domain Knowledge | Product Manager |
| Problem | Problem Analysis | Product Manager |
| Problem | Brownfield Analysis | System Architect |
| Problem | Stakeholder Dialog | Product Manager, Requirements Engineer |
| Problem | Workshop Moderation | Requirements Engineer |
| Problem | Objective Quantification | Product Manager |
| Problem | Use Case Analysis | Requirements Engineer |
| Problem | Requirements Writing | Requirements Engineer |
| Solution | Functional Decomposition | System Architect |
| Solution | Architecture Design | System Architect |
| Solution | Interface Design | Integration Engineer, System Architect |
| Solution | Component Design | Design Engineer |
| Solution | Alternative Evaluation | System Analyst |
| Solution | Building Block Integration | Integration Engineer |
| Proof | Verification Case Design | Verification Engineer |
| Proof | Test Execution | Test Engineer |
| Proof | Result Assessment | Verification Engineer |
| Proof | Fitness Assessment | Validation Engineer |
| Project | Project Scoping | Project Manager |
| Project | Project Steering | Project Manager |
| Project | Supplier Coordination | Project Manager |

For what the libraries do not contain, specialize `Capability` or `Competency`; the Delivery Drone example does so for flight risks. For a comprehensive competency framework see the [INCOSE Systems Engineering Competency Framework](https://www.incose.org/resources-publications/publish-with-incose/competency-framework/); the SYSMOD competencies are independent of it.

## The gap rules

The SYSMOD viewer (section *MBSE environment*) and the MBSE Methodology Editor (tab *Capabilities & competencies*) apply the same rules.

| Rule | Severity | Gap |
|---|---|---|
| CAP-001 | warning | No organization unit has a capability of the environment. |
| CAP-002 | warning | No process or method of the methodology contributes to the capability: none provides it, or a capability of the same definition. |
| CAP-003 | info | The capability has no current or no target level. |
| CAP-004 | warning | The current level of the capability is below its target level. |
| CAP-005 | warning | A process or method requires a capability that is not among the capabilities of the environment. |
| COMP-001 | warning | A capability of the environment needs a competency that no role requires. |
| COMP-002 | info | A required competency with a level is not assessed. |
| COMP-003 | warning | The people are below the level that the role requires. |
| COMP-004 | info | Required competencies without a level (one finding for all). |

The gaps are sorted by severity and by the priority of the rating. If several ratings rate the same thing, the last one counts. An environment that declares neither capabilities nor competency levels shows nothing.

Competencies are rated per role. Do not enter the names or the ratings of persons in the model.

## Example and tests

The Delivery Drone example (`examples/DeliveryDroneSystemProject.sysml`) contains gaps on purpose. `examples/CapabilityGaps.expected.json` lists them, and changes of the model with the gaps they close or open. Both tools are tested against this file:

```sh
node viewer/test/smoke.mjs
node editor/test/smoke.mjs
```

The rules are the function `capabilityGaps` in `viewer/src/sysmod-viewer-core.js` and, as the same copy, in `editor/src/dtfa/capability-gaps.js`; the test of the editor fails if the copies differ. To change a rule, change both copies, this page and the expected gaps.
