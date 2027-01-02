<!--
  GENERATED FILE - DO NOT EDIT.
  Generated from SYSMODMethodology.sysml and SYSMOD.sysml by scripts/generate_views_doc.py.
  Edit the library and rerun the script instead.
-->

# SYSMOD Views

> This document is generated from the views of the SYSMODMethodology library (v5.1.9). It is read-only; changes are made in [SYSMODMethodology.sysml](SYSMODMethodology.sysml) and the document is regenerated with `python scripts/generate_views_doc.py`.

The SYSMOD views follow ISO/IEC/IEEE 42010: stakeholders derived from the ISO/IEC/IEEE 15288 life cycle processes have concerns, viewpoints frame these concerns, and views conform to the viewpoints. The SYSMOD process steps refine the ISO/IEC/IEEE 15288 processes and produce the project elements that the views of a SYSMOD project expose, e.g., in the Delivery Drone example.

```mermaid
flowchart LR
    P[ISO 15288 Process] --> S[Stakeholder] --> C[Concern] --> VP[Viewpoint] --> V[View]
    P --> ST[SYSMOD Step] --> V
```

**Views, dependencies, and paths.** The views do not depend on each other; the content they show does. Every view is a projection of the one SYSMOD Project model, and the model elements it exposes build on other model elements, e.g., the stakeholder needs on the problem statement and the stakeholders. SYSMOD therefore separates the framework from the method: the framework (this document) defines what the views show and for whom, the SYSMOD process (`Project::defaultProcess`) defines a path through the steps that create the content. The process is a default, not a mandatory sequence: all steps after `SetupProject` are optional, e.g., the brownfield system in a greenfield project, the steps can be revisited in iterations, and the whole process is applied again to the `subProjects` on the next level of the system hierarchy. Chapter [6. View Dependencies](#6-view-dependencies) shows which views build on which other views, derived from the library.

## Contents

1. [ISO 15288 Processes](#1-iso-15288-processes)
2. [Stakeholders](#2-stakeholders)
3. [Concerns](#3-concerns)
4. [Viewpoints](#4-viewpoints)
5. [Views](#5-views)
6. [View Dependencies](#6-view-dependencies)

## 1. ISO 15288 Processes

The life cycle processes of ISO/IEC/IEEE 15288 as defined in the package `ISO15288::Processes`, the stakeholders responsible for them, and the SYSMOD process steps that refine them.

### Agreement Processes

| Process | Stakeholders | SYSMOD steps | Description |
|---|---|---|---|
| <a id="process-acquisition"></a>**Acquisition** | [Acquirer](#stakeholder-acquirer) | — | The Acquisition process obtains a product or service in accordance with the acquirer's requirements. |
| <a id="process-supply"></a>**Supply** | [Supplier](#stakeholder-supplier) | — | The Supply process provides an acquirer with a product or service that meets agreed requirements. |

### Organizational Project-Enabling Processes

| Process | Stakeholders | SYSMOD steps | Description |
|---|---|---|---|
| <a id="process-lifecyclemodelmanagement"></a>**Life Cycle Model Management** | [ProcessEngineer](#stakeholder-processengineer) | — | The Life Cycle Model Management process defines, maintains, and assures availability of policies, life cycle processes, life cycle models, and procedures for use by the organization. |
| <a id="process-infrastructuremanagement"></a>**Infrastructure Management** | [InfrastructureManager](#stakeholder-infrastructuremanager) | `Methods::SetupProject::setupMBSEInfrastructure` | The Infrastructure Management process provides the infrastructure and services to projects to support organization and project objectives throughout the life cycle. |
| <a id="process-portfoliomanagement"></a>**Portfolio Management** | [PortfolioManager](#stakeholder-portfoliomanager) | — | The Portfolio Management process initiates and sustains necessary, sufficient, and suitable projects in order to meet the strategic objectives of the organization. |
| <a id="process-humanresourcemanagement"></a>**Human Resource Management** | — | — | The Human Resource Management process provides the organization with necessary human resources and maintains their competencies consistent with business needs. |
| <a id="process-qualitymanagement"></a>**Quality Management** | [QualityManager](#stakeholder-qualitymanager) | — | The Quality Management process assures that products, services, and implementations of the life cycle processes meet the organization's quality objectives and achieve customer satisfaction. |
| <a id="process-knowledgemanagement"></a>**Knowledge Management** | — | — | The Knowledge Management process creates the capability and assets that enable the organization to exploit opportunities to re-apply existing knowledge. |

### Technical Management Processes

| Process | Stakeholders | SYSMOD steps | Description |
|---|---|---|---|
| <a id="process-projectplanning"></a>**Project Planning** | [ProjectManager](#stakeholder-projectmanager) | `Methods::SetupProject` | The Project Planning process produces and coordinates effective and workable plans. |
| <a id="process-projectassessmentandcontrol"></a>**Project Assessment and Control** | [ProjectManager](#stakeholder-projectmanager) | — | The Project Assessment and Control process assesses if the plans are aligned and feasible, determines the status of the project, technical, and process performance, and directs execution to help ensure that the performance is according to plans and schedules, within projected budgets, and satisfies technical objectives. |
| <a id="process-decisionmanagement"></a>**Decision Management** | — | `Methods::SpecifyTradeStudy` | The Decision Management process provides a structured, analytical framework for objectively identifying, characterizing, and evaluating a set of alternatives for a decision at any point in the life cycle and selecting the most beneficial course of action. |
| <a id="process-riskmanagement"></a>**Risk Management** | [RiskManager](#stakeholder-riskmanager) | — | The Risk Management process continually identifies, analyzes, treats, and monitors risks. |
| <a id="process-configurationmanagement"></a>**Configuration Management** | [ConfigurationManager](#stakeholder-configurationmanager) | — | The Configuration Management process manages and controls system elements and configurations over the life cycle. |
| <a id="process-informationmanagement"></a>**Information Management** | — | — | The Information Management process generates, obtains, confirms, transforms, retains, retrieves, disseminates, and disposes of information to designated stakeholders. |
| <a id="process-measurement"></a>**Measurement** | — | — | The Measurement process collects, analyzes, and reports objective data and information to support effective management and demonstrate the quality of the products, services, and processes. |
| <a id="process-qualityassurance"></a>**Quality Assurance** | — | — | The Quality Assurance process helps ensure the effective application of the organization's Quality Management process to the project. |

### Technical Processes

| Process | Stakeholders | SYSMOD steps | Description |
|---|---|---|---|
| <a id="process-businessormissionanalysis"></a>**Business or Mission Analysis** | [ProductManager](#stakeholder-productmanager) | `Methods::ModelBrownfieldSystem`, `Methods::DescribeProblemStatement`, `Methods::IdentifyStakeholders`, `Methods::DescribeSystemIdea`, `Methods::DefineSystemObjectives` | The Business or Mission Analysis process defines the business or mission problem or opportunity, characterizes the solution space, and determines potential solution class(es) that can address a problem or take advantage of an opportunity. |
| <a id="process-stakeholderneedsandrequirementsdefinition"></a>**Stakeholder Needs and Requirements Definition** | [RequirementsEngineer](#stakeholder-requirementsengineer) | `Methods::IdentifyStakeholders`, `Methods::IdentifyStakeholderNeeds` | The Stakeholder Needs and Requirements Definition process defines the stakeholder requirements for a system that can provide the capabilities needed by users and other stakeholders in a defined environment. |
| <a id="process-systemrequirementsdefinition"></a>**System Requirements Definition** | [RequirementsEngineer](#stakeholder-requirementsengineer) | `Methods::SpecifySystem` | The System Requirements Definition process transforms the stakeholder, user-oriented view of desired capabilities into a technical view of a solution that meets the operational needs of the user. |
| <a id="process-systemarchitecturedefinition"></a>**System Architecture Definition** | [SystemArchitect](#stakeholder-systemarchitect) | `Methods::ModelSolutionArchitecture`, `Methods::ModelSubProject` | The System Architecture Definition process generates system architecture alternatives, selects one or more alternatives that address stakeholder concerns and system requirements, and expresses this in consistent views and models. |
| <a id="process-designdefinition"></a>**Design Definition** | [DesignEngineer](#stakeholder-designengineer) | — | The Design Definition process provides sufficient detailed data and information about the system and its elements to enable the implementation consistent with the architectural entities as defined in the models and views of the system architecture. |
| <a id="process-systemanalysis"></a>**System Analysis** | [SystemAnalyst](#stakeholder-systemanalyst) | `Methods::SpecifyTradeStudy` | The System Analysis process provides a rigorous basis of data and information for technical understanding to aid decision-making across the life cycle. |
| <a id="process-implementation"></a>**Implementation** | [DesignEngineer](#stakeholder-designengineer) | — | The Implementation process realizes a specified system element. |
| <a id="process-integration"></a>**Integration** | [IntegrationEngineer](#stakeholder-integrationengineer) | `Methods::IntegrateSubProjects` | The Integration process synthesizes a set of system elements into a realized system that satisfies the system requirements, architecture, and design. |
| <a id="process-verification"></a>**Verification** | [VerificationEngineer](#stakeholder-verificationengineer) | `Methods::SpecifySystem`, `Methods::SpecifyVerificationContext`, `Methods::ImplementVerificationCases`, `Methods::PerformVerification` | The Verification process provides objective evidence that a system or system element fulfills its specified requirements and characteristics. |
| <a id="process-transition"></a>**Transition** | — | — | The Transition process establishes a capability for a system to provide services specified by stakeholder requirements in the operational environment. |
| <a id="process-validation"></a>**Validation** | [ValidationEngineer](#stakeholder-validationengineer) | `Methods::SpecifyVerificationContext` | The Validation process provides objective evidence that the system, when in use, fulfills its business or mission objectives and stakeholder requirements, achieving its intended use in its intended operational environment. |
| <a id="process-operation"></a>**Operation** | [Operator](#stakeholder-operator) | — | The Operation process uses the system to deliver its services. |
| <a id="process-maintenance"></a>**Maintenance** | [Maintainer](#stakeholder-maintainer) | — | The Maintenance process sustains the capability of the system to provide a service. |
| <a id="process-disposal"></a>**Disposal** | [Maintainer](#stakeholder-maintainer) | — | The Disposal process ends the existence of a system element or system for a specified intended use, appropriately handling replaced or retired elements. |

## 2. Stakeholders

Stakeholders of the concerns: the roles of the package `ISO15288::Roles`. Each one specializes `MBSEMethodology::Role`.

<a id="stakeholder-acquirer"></a>

### Acquirer

Organization or person that acquires or procures the system from a supplier (ISO/IEC/IEEE 15288 Acquisition process).

- **ISO 15288 processes:** [Acquisition](#process-acquisition)
- **Concerns:** [ContractualAgreement](#concern-contractualagreement), [ProblemSolutionPitch](#concern-problemsolutionpitch), [MissionGoalsAndMeasures](#concern-missiongoalsandmeasures), [OperationalSuitability](#concern-operationalsuitability)

<a id="stakeholder-supplier"></a>

### Supplier

Organization or person that provides the system to an acquirer (ISO/IEC/IEEE 15288 Supply process).

- **ISO 15288 processes:** [Supply](#process-supply)
- **Concerns:** [ContractualAgreement](#concern-contractualagreement)

<a id="stakeholder-portfoliomanager"></a>

### PortfolioManager

Responsible for initiating, sustaining, and terminating projects in line with the organization's strategy (ISO/IEC/IEEE 15288 Portfolio Management process).

- **ISO 15288 processes:** [Portfolio Management](#process-portfoliomanagement)
- **Concerns:** [PortfolioAlignment](#concern-portfolioalignment), [ProjectStatus](#concern-projectstatus)

<a id="stakeholder-qualitymanager"></a>

### QualityManager

Responsible for ensuring that products, services, and processes meet the organization's quality objectives (ISO/IEC/IEEE 15288 Quality Management process).

- **ISO 15288 processes:** [Quality Management](#process-qualitymanagement)
- **Concerns:** [QualityCompliance](#concern-qualitycompliance)

<a id="stakeholder-processengineer"></a>

### ProcessEngineer

Responsible for defining, maintaining, and improving the life cycle models, processes, and methods that the organization applies, e.g., its MBSE methodology (ISO/IEC/IEEE 15288 Life Cycle Model Management process).

- **ISO 15288 processes:** [Life Cycle Model Management](#process-lifecyclemodelmanagement)
- **Concerns:** [MBSEEnvironmentSetup](#concern-mbseenvironmentsetup)

<a id="stakeholder-infrastructuremanager"></a>

### InfrastructureManager

Responsible for providing the infrastructure and services to the projects, e.g., the tools of the MBSE environment and their integration (ISO/IEC/IEEE 15288 Infrastructure Management process).

- **ISO 15288 processes:** [Infrastructure Management](#process-infrastructuremanagement)
- **Concerns:** [MBSEEnvironmentSetup](#concern-mbseenvironmentsetup)

<a id="stakeholder-projectmanager"></a>

### ProjectManager

Responsible for planning, assessing, and controlling the project, e.g., schedule, cost, resources, and progress (ISO/IEC/IEEE 15288 Project Planning and Project Assessment and Control processes).

- **ISO 15288 processes:** [Project Planning](#process-projectplanning), [Project Assessment and Control](#process-projectassessmentandcontrol)
- **Concerns:** [MBSEEnvironmentSetup](#concern-mbseenvironmentsetup), [ProjectStatus](#concern-projectstatus), [RiskExposure](#concern-riskexposure)

<a id="stakeholder-riskmanager"></a>

### RiskManager

Responsible for identifying, analyzing, treating, and monitoring risks (ISO/IEC/IEEE 15288 Risk Management process).

- **ISO 15288 processes:** [Risk Management](#process-riskmanagement)
- **Concerns:** [RiskExposure](#concern-riskexposure)

<a id="stakeholder-configurationmanager"></a>

### ConfigurationManager

Responsible for managing and controlling system elements, configurations, and baselines over the life cycle (ISO/IEC/IEEE 15288 Configuration Management process).

- **ISO 15288 processes:** [Configuration Management](#process-configurationmanagement)
- **Concerns:** [ConfigurationBaseline](#concern-configurationbaseline)

<a id="stakeholder-productmanager"></a>

### ProductManager

Responsible for the business or mission problem or opportunity, the solution space, and the product's success on the market (ISO/IEC/IEEE 15288 Business or Mission Analysis process). In a SYSMOD project, the projectOwner typically plays this role, since the projectOwner is the stakeholder of the problemStatement.

- **ISO 15288 processes:** [Business or Mission Analysis](#process-businessormissionanalysis)
- **Concerns:** [ProblemSolutionPitch](#concern-problemsolutionpitch), [MissionGoalsAndMeasures](#concern-missiongoalsandmeasures), [StakeholderNeedsCoverage](#concern-stakeholderneedscoverage)

<a id="stakeholder-requirementsengineer"></a>

### RequirementsEngineer

Responsible for eliciting stakeholder needs and defining stakeholder and system requirements (ISO/IEC/IEEE 15288 Stakeholder Needs and Requirements Definition and System Requirements Definition processes).

- **ISO 15288 processes:** [Stakeholder Needs and Requirements Definition](#process-stakeholderneedsandrequirementsdefinition), [System Requirements Definition](#process-systemrequirementsdefinition)
- **Concerns:** [StakeholderNeedsCoverage](#concern-stakeholderneedscoverage), [VerificationCoverage](#concern-verificationcoverage)

<a id="stakeholder-systemarchitect"></a>

### SystemArchitect

Responsible for the system architecture, i.e., the fundamental concepts and properties of the system and the integration of problem and solution across several levels (ISO/IEC/IEEE 15288 System Architecture Definition process).

- **ISO 15288 processes:** [System Architecture Definition](#process-systemarchitecturedefinition)
- **Concerns:** [ProblemSolutionIntegration](#concern-problemsolutionintegration), [DesignConsistency](#concern-designconsistency), [TradeOffDecision](#concern-tradeoffdecision)

<a id="stakeholder-designengineer"></a>

### DesignEngineer

Responsible for the detailed design of system elements so that they can be implemented (ISO/IEC/IEEE 15288 Design Definition and Implementation processes).

- **ISO 15288 processes:** [Design Definition](#process-designdefinition), [Implementation](#process-implementation)
- **Concerns:** [DesignConsistency](#concern-designconsistency), [InterfaceIntegration](#concern-interfaceintegration)

<a id="stakeholder-systemanalyst"></a>

### SystemAnalyst

Responsible for providing a rigorous basis of data and information for technical decisions, e.g., by simulations and trade studies (ISO/IEC/IEEE 15288 System Analysis process).

- **ISO 15288 processes:** [System Analysis](#process-systemanalysis)
- **Concerns:** [TradeOffDecision](#concern-tradeoffdecision)

<a id="stakeholder-integrationengineer"></a>

### IntegrationEngineer

Responsible for assembling the system elements into a realized system (ISO/IEC/IEEE 15288 Integration process).

- **ISO 15288 processes:** [Integration](#process-integration)
- **Concerns:** [InterfaceIntegration](#concern-interfaceintegration)

<a id="stakeholder-verificationengineer"></a>

### VerificationEngineer

Responsible for providing objective evidence that the system fulfills its specified requirements (ISO/IEC/IEEE 15288 Verification process).

- **ISO 15288 processes:** [Verification](#process-verification)
- **Concerns:** [VerificationCoverage](#concern-verificationcoverage)

<a id="stakeholder-validationengineer"></a>

### ValidationEngineer

Responsible for providing objective evidence that the system fulfills its intended use in its intended operational environment (ISO/IEC/IEEE 15288 Validation process).

- **ISO 15288 processes:** [Validation](#process-validation)
- **Concerns:** [OperationalSuitability](#concern-operationalsuitability)

<a id="stakeholder-operator"></a>

### Operator

Uses the system to deliver its services (ISO/IEC/IEEE 15288 Operation process).

- **ISO 15288 processes:** [Operation](#process-operation)
- **Concerns:** [OperationalSuitability](#concern-operationalsuitability), [SystemOperation](#concern-systemoperation)

<a id="stakeholder-maintainer"></a>

### Maintainer

Sustains the capability of the system to provide its services (ISO/IEC/IEEE 15288 Maintenance and Disposal processes).

- **ISO 15288 processes:** [Maintenance](#process-maintenance), [Disposal](#process-disposal)
- **Concerns:** [MaintainabilityAndDisposal](#concern-maintainabilityanddisposal)

## 3. Concerns

Concerns of the package `ISO15288::Concerns`. The subject of every concern is the SYSMOD `Project`, except `MBSEEnvironmentSetup`, whose subject is the MBSE environment (`MBSEMethodology::MBSEEnvironment`).

| Concern | Stakeholders | Viewpoints |
|---|---|---|
| [ContractualAgreement](#concern-contractualagreement) | [Acquirer](#stakeholder-acquirer), [Supplier](#stakeholder-supplier) | [AgreementViewpoint](#viewpoint-agreementviewpoint), [SpecificationTreeViewpoint](#viewpoint-specificationtreeviewpoint) |
| [PortfolioAlignment](#concern-portfolioalignment) | [PortfolioManager](#stakeholder-portfoliomanager) | [PortfolioViewpoint](#viewpoint-portfolioviewpoint) |
| [QualityCompliance](#concern-qualitycompliance) | [QualityManager](#stakeholder-qualitymanager) | [QualityViewpoint](#viewpoint-qualityviewpoint) |
| [MBSEEnvironmentSetup](#concern-mbseenvironmentsetup) | [ProcessEngineer](#stakeholder-processengineer), [InfrastructureManager](#stakeholder-infrastructuremanager), [ProjectManager](#stakeholder-projectmanager) | [MBSEEnvironmentViewpoint](#viewpoint-mbseenvironmentviewpoint) |
| [ProjectStatus](#concern-projectstatus) | [ProjectManager](#stakeholder-projectmanager), [PortfolioManager](#stakeholder-portfoliomanager) | [PortfolioViewpoint](#viewpoint-portfolioviewpoint), [ProjectViewpoint](#viewpoint-projectviewpoint) |
| [RiskExposure](#concern-riskexposure) | [RiskManager](#stakeholder-riskmanager), [ProjectManager](#stakeholder-projectmanager) | [RiskViewpoint](#viewpoint-riskviewpoint) |
| [ConfigurationBaseline](#concern-configurationbaseline) | [ConfigurationManager](#stakeholder-configurationmanager) | [ConfigurationViewpoint](#viewpoint-configurationviewpoint) |
| [ProblemSolutionPitch](#concern-problemsolutionpitch) | [ProductManager](#stakeholder-productmanager), [Acquirer](#stakeholder-acquirer) | [ProblemSolutionViewpoint](#viewpoint-problemsolutionviewpoint) |
| [MissionGoalsAndMeasures](#concern-missiongoalsandmeasures) | [ProductManager](#stakeholder-productmanager), [Acquirer](#stakeholder-acquirer) | [ProblemSolutionViewpoint](#viewpoint-problemsolutionviewpoint) |
| [StakeholderNeedsCoverage](#concern-stakeholderneedscoverage) | [RequirementsEngineer](#stakeholder-requirementsengineer), [ProductManager](#stakeholder-productmanager) | [RequirementsViewpoint](#viewpoint-requirementsviewpoint) |
| [ProblemSolutionIntegration](#concern-problemsolutionintegration) | [SystemArchitect](#stakeholder-systemarchitect) | [ProjectViewpoint](#viewpoint-projectviewpoint), [ArchitectureViewpoint](#viewpoint-architectureviewpoint), [SpecificationTreeViewpoint](#viewpoint-specificationtreeviewpoint) |
| [DesignConsistency](#concern-designconsistency) | [DesignEngineer](#stakeholder-designengineer), [SystemArchitect](#stakeholder-systemarchitect) | [ArchitectureViewpoint](#viewpoint-architectureviewpoint) |
| [TradeOffDecision](#concern-tradeoffdecision) | [SystemAnalyst](#stakeholder-systemanalyst), [SystemArchitect](#stakeholder-systemarchitect) | [TradeOffViewpoint](#viewpoint-tradeoffviewpoint) |
| [InterfaceIntegration](#concern-interfaceintegration) | [IntegrationEngineer](#stakeholder-integrationengineer), [DesignEngineer](#stakeholder-designengineer) | [InterfaceViewpoint](#viewpoint-interfaceviewpoint) |
| [VerificationCoverage](#concern-verificationcoverage) | [VerificationEngineer](#stakeholder-verificationengineer), [RequirementsEngineer](#stakeholder-requirementsengineer) | [VerificationViewpoint](#viewpoint-verificationviewpoint) |
| [OperationalSuitability](#concern-operationalsuitability) | [ValidationEngineer](#stakeholder-validationengineer), [Operator](#stakeholder-operator), [Acquirer](#stakeholder-acquirer) | [ValidationViewpoint](#viewpoint-validationviewpoint) |
| [SystemOperation](#concern-systemoperation) | [Operator](#stakeholder-operator) | [UseCaseViewpoint](#viewpoint-usecaseviewpoint) |
| [MaintainabilityAndDisposal](#concern-maintainabilityanddisposal) | [Maintainer](#stakeholder-maintainer) | [MaintenanceViewpoint](#viewpoint-maintenanceviewpoint) |

<a id="concern-contractualagreement"></a>

### ContractualAgreement

What is the agreed scope of the system, which deliverables are to be provided, and what are the acceptance criteria? (ISO/IEC/IEEE 15288 Acquisition and Supply processes)

- **Stakeholders:** [Acquirer](#stakeholder-acquirer), [Supplier](#stakeholder-supplier)
- **Framed by viewpoints:** [AgreementViewpoint](#viewpoint-agreementviewpoint), [SpecificationTreeViewpoint](#viewpoint-specificationtreeviewpoint)

<a id="concern-portfolioalignment"></a>

### PortfolioAlignment

Does the project contribute to the organization's strategy, and should it be initiated, continued, redirected, or terminated? (ISO/IEC/IEEE 15288 Portfolio Management process)

- **Stakeholders:** [PortfolioManager](#stakeholder-portfoliomanager)
- **Framed by viewpoints:** [PortfolioViewpoint](#viewpoint-portfolioviewpoint)

<a id="concern-qualitycompliance"></a>

### QualityCompliance

Do the system, the work products, and the applied processes meet the quality objectives and the applicable standards? (ISO/IEC/IEEE 15288 Quality Management and Quality Assurance processes)

- **Stakeholders:** [QualityManager](#stakeholder-qualitymanager)
- **Framed by viewpoints:** [QualityViewpoint](#viewpoint-qualityviewpoint)

<a id="concern-mbseenvironmentsetup"></a>

### MBSEEnvironmentSetup

Which methodology with its processes and methods is applied, which roles perform them in which organization units, and which tools facilitate them and hold the authoritative data of the products? Is the environment fit for the projects performed in it? (ISO/IEC/IEEE 15288 Life Cycle Model Management, Infrastructure Management, and Project Planning processes) Unlike the other concerns, its subject is the MBSE environment in which the project is performed.

- **Stakeholders:** [ProcessEngineer](#stakeholder-processengineer), [InfrastructureManager](#stakeholder-infrastructuremanager), [ProjectManager](#stakeholder-projectmanager)
- **Framed by viewpoints:** [MBSEEnvironmentViewpoint](#viewpoint-mbseenvironmentviewpoint)

<a id="concern-projectstatus"></a>

### ProjectStatus

What is the current status and progress of the project, e.g., the state of the work products and process steps, compared to the plan? (ISO/IEC/IEEE 15288 Project Planning and Project Assessment and Control processes)

- **Stakeholders:** [ProjectManager](#stakeholder-projectmanager), [PortfolioManager](#stakeholder-portfoliomanager)
- **Framed by viewpoints:** [PortfolioViewpoint](#viewpoint-portfolioviewpoint), [ProjectViewpoint](#viewpoint-projectviewpoint)

<a id="concern-riskexposure"></a>

### RiskExposure

Which risks threaten the system and the project, how likely and severe are they, and how are they treated? (ISO/IEC/IEEE 15288 Risk Management process)

- **Stakeholders:** [RiskManager](#stakeholder-riskmanager), [ProjectManager](#stakeholder-projectmanager)
- **Framed by viewpoints:** [RiskViewpoint](#viewpoint-riskviewpoint)

<a id="concern-configurationbaseline"></a>

### ConfigurationBaseline

Which configuration items and baselines exist, what is their version and status, and which changes are pending? (ISO/IEC/IEEE 15288 Configuration Management process)

- **Stakeholders:** [ConfigurationManager](#stakeholder-configurationmanager)
- **Framed by viewpoints:** [ConfigurationViewpoint](#viewpoint-configurationviewpoint)

<a id="concern-problemsolutionpitch"></a>

### ProblemSolutionPitch

What is the problem to be solved and what is the solution idea? Pitch both concisely to decision makers. (ISO/IEC/IEEE 15288 Business or Mission Analysis process)

- **Stakeholders:** [ProductManager](#stakeholder-productmanager), [Acquirer](#stakeholder-acquirer)
- **Framed by viewpoints:** [ProblemSolutionViewpoint](#viewpoint-problemsolutionviewpoint)

<a id="concern-missiongoalsandmeasures"></a>

### MissionGoalsAndMeasures

Which mission, goals, and objectives does the project pursue, and by which measures of success is it decided whether the problem is solved? (ISO/IEC/IEEE 15288 Business or Mission Analysis process) In SYSMOD, the goals are stated with the problemStatement and become measurable in the systemRequirementSpecification, e.g., with the SYSMODRequirementsBoilerplates.

- **Stakeholders:** [ProductManager](#stakeholder-productmanager), [Acquirer](#stakeholder-acquirer)
- **Framed by viewpoints:** [ProblemSolutionViewpoint](#viewpoint-problemsolutionviewpoint)

<a id="concern-stakeholderneedscoverage"></a>

### StakeholderNeedsCoverage

Are all relevant stakeholders identified, and are their needs captured and transformed into stakeholder and system requirements? (ISO/IEC/IEEE 15288 Stakeholder Needs and Requirements Definition and System Requirements Definition processes)

- **Stakeholders:** [RequirementsEngineer](#stakeholder-requirementsengineer), [ProductManager](#stakeholder-productmanager)
- **Framed by viewpoints:** [RequirementsViewpoint](#viewpoint-requirementsviewpoint)

<a id="concern-problemsolutionintegration"></a>

### ProblemSolutionIntegration

How are the problem artifacts, e.g., requirements and use cases, integrated with the solution artifacts, e.g., the architecture, across several levels of the system hierarchy? (ISO/IEC/IEEE 15288 System Architecture Definition process)

- **Stakeholders:** [SystemArchitect](#stakeholder-systemarchitect)
- **Framed by viewpoints:** [ProjectViewpoint](#viewpoint-projectviewpoint), [ArchitectureViewpoint](#viewpoint-architectureviewpoint), [SpecificationTreeViewpoint](#viewpoint-specificationtreeviewpoint)

<a id="concern-designconsistency"></a>

### DesignConsistency

Do the designs of the system elements conform to the architecture, and are they sufficiently detailed to be implemented? (ISO/IEC/IEEE 15288 Design Definition and Implementation processes)

- **Stakeholders:** [DesignEngineer](#stakeholder-designengineer), [SystemArchitect](#stakeholder-systemarchitect)
- **Framed by viewpoints:** [ArchitectureViewpoint](#viewpoint-architectureviewpoint)

<a id="concern-tradeoffdecision"></a>

### TradeOffDecision

Which solution alternatives exist, how do they perform with respect to the relevant criteria, and which one is preferred? (ISO/IEC/IEEE 15288 System Analysis and Decision Management processes)

- **Stakeholders:** [SystemAnalyst](#stakeholder-systemanalyst), [SystemArchitect](#stakeholder-systemarchitect)
- **Framed by viewpoints:** [TradeOffViewpoint](#viewpoint-tradeoffviewpoint)

<a id="concern-interfaceintegration"></a>

### InterfaceIntegration

Which interfaces exist between the system elements and to the system context, and in which order are the system elements integrated? (ISO/IEC/IEEE 15288 Integration process)

- **Stakeholders:** [IntegrationEngineer](#stakeholder-integrationengineer), [DesignEngineer](#stakeholder-designengineer)
- **Framed by viewpoints:** [InterfaceViewpoint](#viewpoint-interfaceviewpoint)

<a id="concern-verificationcoverage"></a>

### VerificationCoverage

Is each requirement verified by an appropriate verification case, and what are the verification results? (ISO/IEC/IEEE 15288 Verification process)

- **Stakeholders:** [VerificationEngineer](#stakeholder-verificationengineer), [RequirementsEngineer](#stakeholder-requirementsengineer)
- **Framed by viewpoints:** [VerificationViewpoint](#viewpoint-verificationviewpoint)

<a id="concern-operationalsuitability"></a>

### OperationalSuitability

Does the system fulfill its intended use and the stakeholder needs in its intended operational environment? (ISO/IEC/IEEE 15288 Validation process)

- **Stakeholders:** [ValidationEngineer](#stakeholder-validationengineer), [Operator](#stakeholder-operator), [Acquirer](#stakeholder-acquirer)
- **Framed by viewpoints:** [ValidationViewpoint](#viewpoint-validationviewpoint)

<a id="concern-systemoperation"></a>

### SystemOperation

How is the system used to deliver its services, i.e., which use cases, operational modes, and interactions with users and external systems exist? (ISO/IEC/IEEE 15288 Operation process)

- **Stakeholders:** [Operator](#stakeholder-operator)
- **Framed by viewpoints:** [UseCaseViewpoint](#viewpoint-usecaseviewpoint)

<a id="concern-maintainabilityanddisposal"></a>

### MaintainabilityAndDisposal

How is the system maintained, repaired, and supported during operation, and how is it retired and disposed of at the end of its life? (ISO/IEC/IEEE 15288 Maintenance and Disposal processes)

- **Stakeholders:** [Maintainer](#stakeholder-maintainer)
- **Framed by viewpoints:** [MaintenanceViewpoint](#viewpoint-maintenanceviewpoint)

## 4. Viewpoints

Viewpoints of the package `SYSMODMethodology::Viewpoints`. The stakeholders are the stakeholders of the framed concerns.

| Viewpoint | Concerns | Stakeholders | Views |
|---|---|---|---|
| [AgreementViewpoint](#viewpoint-agreementviewpoint) | [ContractualAgreement](#concern-contractualagreement) | [Acquirer](#stakeholder-acquirer), [Supplier](#stakeholder-supplier) | — |
| [MBSEEnvironmentViewpoint](#viewpoint-mbseenvironmentviewpoint) | [MBSEEnvironmentSetup](#concern-mbseenvironmentsetup) | [ProcessEngineer](#stakeholder-processengineer), [InfrastructureManager](#stakeholder-infrastructuremanager), [ProjectManager](#stakeholder-projectmanager) | [MBSEEnvironmentView](#view-mbseenvironmentview), [MBSEEnvironmentAIView](#view-mbseenvironmentaiview) |
| [PortfolioViewpoint](#viewpoint-portfolioviewpoint) | [PortfolioAlignment](#concern-portfolioalignment), [ProjectStatus](#concern-projectstatus) | [PortfolioManager](#stakeholder-portfoliomanager), [ProjectManager](#stakeholder-projectmanager) | — |
| [QualityViewpoint](#viewpoint-qualityviewpoint) | [QualityCompliance](#concern-qualitycompliance) | [QualityManager](#stakeholder-qualitymanager) | — |
| [ProjectViewpoint](#viewpoint-projectviewpoint) | [ProjectStatus](#concern-projectstatus), [ProblemSolutionIntegration](#concern-problemsolutionintegration) | [ProjectManager](#stakeholder-projectmanager), [PortfolioManager](#stakeholder-portfoliomanager), [SystemArchitect](#stakeholder-systemarchitect) | [ProjectView](#view-projectview), [ProjectAIView](#view-projectaiview), [SYSMODMapView](#view-sysmodmapview) |
| [RiskViewpoint](#viewpoint-riskviewpoint) | [RiskExposure](#concern-riskexposure) | [RiskManager](#stakeholder-riskmanager), [ProjectManager](#stakeholder-projectmanager) | — |
| [ConfigurationViewpoint](#viewpoint-configurationviewpoint) | [ConfigurationBaseline](#concern-configurationbaseline) | [ConfigurationManager](#stakeholder-configurationmanager) | — |
| [ProblemSolutionViewpoint](#viewpoint-problemsolutionviewpoint) | [ProblemSolutionPitch](#concern-problemsolutionpitch), [MissionGoalsAndMeasures](#concern-missiongoalsandmeasures) | [ProductManager](#stakeholder-productmanager), [Acquirer](#stakeholder-acquirer) | [ProblemStatementView](#view-problemstatementview), [ProblemStatementAIView](#view-problemstatementaiview), [BrownfieldArchitectureView](#view-brownfieldarchitectureview), [SystemIdeaView](#view-systemideaview), [SystemObjectivesView](#view-systemobjectivesview) |
| [RequirementsViewpoint](#viewpoint-requirementsviewpoint) | [StakeholderNeedsCoverage](#concern-stakeholderneedscoverage) | [RequirementsEngineer](#stakeholder-requirementsengineer), [ProductManager](#stakeholder-productmanager) | [StakeholdersView](#view-stakeholdersview), [StakeholderNeedsView](#view-stakeholderneedsview), [SystemRequirementsView](#view-systemrequirementsview) |
| [ArchitectureViewpoint](#viewpoint-architectureviewpoint) | [ProblemSolutionIntegration](#concern-problemsolutionintegration), [DesignConsistency](#concern-designconsistency) | [SystemArchitect](#stakeholder-systemarchitect), [DesignEngineer](#stakeholder-designengineer) | [ArchitectureView](#view-architectureview), [ArchitectureAIView](#view-architectureaiview), [ArchitectureAllocationView](#view-architectureallocationview) |
| [SpecificationTreeViewpoint](#viewpoint-specificationtreeviewpoint) | [ProblemSolutionIntegration](#concern-problemsolutionintegration), [ContractualAgreement](#concern-contractualagreement) | [SystemArchitect](#stakeholder-systemarchitect), [Acquirer](#stakeholder-acquirer), [Supplier](#stakeholder-supplier) | [SpecificationTreeView](#view-specificationtreeview) |
| [TradeOffViewpoint](#viewpoint-tradeoffviewpoint) | [TradeOffDecision](#concern-tradeoffdecision) | [SystemAnalyst](#stakeholder-systemanalyst), [SystemArchitect](#stakeholder-systemarchitect) | [TradeStudyView](#view-tradestudyview) |
| [InterfaceViewpoint](#viewpoint-interfaceviewpoint) | [InterfaceIntegration](#concern-interfaceintegration) | [IntegrationEngineer](#stakeholder-integrationengineer), [DesignEngineer](#stakeholder-designengineer) | [SpecificationSystemView](#view-specificationsystemview) |
| [VerificationViewpoint](#viewpoint-verificationviewpoint) | [VerificationCoverage](#concern-verificationcoverage) | [VerificationEngineer](#stakeholder-verificationengineer), [RequirementsEngineer](#stakeholder-requirementsengineer) | [VerificationAndValidationView](#view-verificationandvalidationview), [VerificationMatrixView](#view-verificationmatrixview) |
| [ValidationViewpoint](#viewpoint-validationviewpoint) | [OperationalSuitability](#concern-operationalsuitability) | [ValidationEngineer](#stakeholder-validationengineer), [Operator](#stakeholder-operator), [Acquirer](#stakeholder-acquirer) | [VerificationAndValidationView](#view-verificationandvalidationview) |
| [UseCaseViewpoint](#viewpoint-usecaseviewpoint) | [SystemOperation](#concern-systemoperation) | [Operator](#stakeholder-operator) | [UseCasesView](#view-usecasesview), [UseCaseFlowView](#view-usecaseflowview) |
| [MaintenanceViewpoint](#viewpoint-maintenanceviewpoint) | [MaintainabilityAndDisposal](#concern-maintainabilityanddisposal) | [Maintainer](#stakeholder-maintainer) | — |

<a id="viewpoint-agreementviewpoint"></a>

### AgreementViewpoint

Shows the SYSMOD artifacts that define the agreed scope and the acceptance criteria: the problemStatement, the systemRequirementSpecification, and the verificationCases of the verificationContext of the Project.

- **Frames concerns:** [ContractualAgreement](#concern-contractualagreement)
- **Stakeholders:** [Acquirer](#stakeholder-acquirer), [Supplier](#stakeholder-supplier)
- **Allowed exposed elements:** `ExtendedConcern`, `VerificationCase`
- **Views:** —

<a id="viewpoint-mbseenvironmentviewpoint"></a>

### MBSEEnvironmentViewpoint

Shows the MBSE environment (MBSEMethodology::MBSEEnvironment) in which a project performs MBSE: its tools, its roles, its organization units, and its methodology, e.g., SYSMOD, with the connections of the tools and roles to the methodology, as a basis to set up, assess, and improve the environment.

- **Frames concerns:** [MBSEEnvironmentSetup](#concern-mbseenvironmentsetup)
- **Stakeholders:** [ProcessEngineer](#stakeholder-processengineer), [InfrastructureManager](#stakeholder-infrastructuremanager), [ProjectManager](#stakeholder-projectmanager)
- **Allowed exposed elements:** `Tool`, `Role`, `Methodology`, `OrgUnit`, `ConnectionUsage`
- **Views:** [MBSEEnvironmentView](#view-mbseenvironmentview), [MBSEEnvironmentAIView](#view-mbseenvironmentaiview)

<a id="viewpoint-portfolioviewpoint"></a>

### PortfolioViewpoint

Shows the SYSMOD Projects with their purpose, projectOwner, and subProjects as a basis for portfolio decisions.

- **Frames concerns:** [PortfolioAlignment](#concern-portfolioalignment), [ProjectStatus](#concern-projectstatus)
- **Stakeholders:** [PortfolioManager](#stakeholder-portfoliomanager), [ProjectManager](#stakeholder-projectmanager)
- **Allowed exposed elements:** `Project`
- **Views:** —

<a id="viewpoint-qualityviewpoint"></a>

### QualityViewpoint

Shows the systemRequirementSpecification and the verificationCases of the verificationContext of the Project as evidence that the system meets the quality objectives.

- **Frames concerns:** [QualityCompliance](#concern-qualitycompliance)
- **Stakeholders:** [QualityManager](#stakeholder-qualitymanager)
- **Allowed exposed elements:** `ExtendedRequirement`, `VerificationCase`
- **Views:** —

<a id="viewpoint-projectviewpoint"></a>

### ProjectViewpoint

Provides an overview of the SYSMOD Project and the integration of its problem artifacts (problemStatement, stakeholderNeeds, systemObjectives, systemRequirementSpecification) and solution artifacts (the system contexts from the brownfieldContext to the productContext), and shows the steps of the SYSMOD process (Project::defaultProcess) together with their StepStatus.

- **Frames concerns:** [ProjectStatus](#concern-projectstatus), [ProblemSolutionIntegration](#concern-problemsolutionintegration)
- **Stakeholders:** [ProjectManager](#stakeholder-projectmanager), [PortfolioManager](#stakeholder-portfoliomanager), [SystemArchitect](#stakeholder-systemarchitect)
- **Allowed exposed elements:** `Project`, `purpose`, `scope`, `projectOwner`, `SYSMODDefaultProcess`, `SetupProject`, `ModelBrownfieldSystem`, `DescribeProblemStatement`, `IdentifyStakeholders`, `IdentifyStakeholderNeeds`, `DescribeSystemIdea`, `DefineSystemObjectives`, `SpecifySystem`, `ModelSolutionArchitecture`, `ModelSubProject`, `IntegrateSubProjects`, `SpecifyVerificationContext`, `ImplementVerificationCases`, `PerformVerification`, `SpecifyTradeStudy`
- **Views:** [ProjectView](#view-projectview), [ProjectAIView](#view-projectaiview), [SYSMODMapView](#view-sysmodmapview)

<a id="viewpoint-riskviewpoint"></a>

### RiskViewpoint

Shows the projectStakeholders with their risk, effort, and attention, and the concerns with their priority, to identify and assess the risks of the system and the project.

- **Frames concerns:** [RiskExposure](#concern-riskexposure)
- **Stakeholders:** [RiskManager](#stakeholder-riskmanager), [ProjectManager](#stakeholder-projectmanager)
- **Allowed exposed elements:** `ExtendedStakeholder`, `ExtendedConcern`
- **Views:** —

<a id="viewpoint-configurationviewpoint"></a>

### ConfigurationViewpoint

Shows the Project, its subProjects, and the chain of system contexts from the brownfieldContext via the systemIdeaContext and the specificationContext to the productContext as configuration baselines.

- **Frames concerns:** [ConfigurationBaseline](#concern-configurationbaseline)
- **Stakeholders:** [ConfigurationManager](#stakeholder-configurationmanager)
- **Allowed exposed elements:** `Project`, `SystemContext`
- **Views:** —

<a id="viewpoint-problemsolutionviewpoint"></a>

### ProblemSolutionViewpoint

Shows the problemStatement with its projectOwner and the brownfieldContext, the systemIdeaContext that answers the problem, and the systemObjectives, the measurable goals of the system idea. The stakeholders are those of the framed concerns: the ProductManager, a role typically played by the projectOwner, and the Acquirer, who has the problem and must agree with the problemStatement.

- **Frames concerns:** [ProblemSolutionPitch](#concern-problemsolutionpitch), [MissionGoalsAndMeasures](#concern-missiongoalsandmeasures)
- **Stakeholders:** [ProductManager](#stakeholder-productmanager), [Acquirer](#stakeholder-acquirer)
- **Allowed exposed elements:** `ExtendedConcern`, `ExtendedStakeholder`, `SystemContext`
- **Views:** [ProblemStatementView](#view-problemstatementview), [ProblemStatementAIView](#view-problemstatementaiview), [BrownfieldArchitectureView](#view-brownfieldarchitectureview), [SystemIdeaView](#view-systemideaview), [SystemObjectivesView](#view-systemobjectivesview)

<a id="viewpoint-requirementsviewpoint"></a>

### RequirementsViewpoint

Shows the projectStakeholders, their stakeholderNeeds, and the systemRequirementSpecification that frames the stakeholder needs.

- **Frames concerns:** [StakeholderNeedsCoverage](#concern-stakeholderneedscoverage)
- **Stakeholders:** [RequirementsEngineer](#stakeholder-requirementsengineer), [ProductManager](#stakeholder-productmanager)
- **Allowed exposed elements:** `ExtendedStakeholder`, `ExtendedConcern`
- **Views:** [StakeholdersView](#view-stakeholdersview), [StakeholderNeedsView](#view-stakeholderneedsview), [SystemRequirementsView](#view-systemrequirementsview)

<a id="viewpoint-architectureviewpoint"></a>

### ArchitectureViewpoint

Shows the solution architectures, i.e., the functionalContext, logicalContext, and productContext with their white box contexts (functionalContextImpl, logicalContextImpl, productContextImpl), their allocations (functional2logical, logical2product, functionalImpl2logicalImpl, logicalImpl2productImpl), the systemRequirementSpecification they satisfy, and the #refinement dependencies from the functional and logical elements to the system requirements.

- **Frames concerns:** [ProblemSolutionIntegration](#concern-problemsolutionintegration), [DesignConsistency](#concern-designconsistency)
- **Stakeholders:** [SystemArchitect](#stakeholder-systemarchitect), [DesignEngineer](#stakeholder-designengineer)
- **Allowed exposed elements:** `SystemContext`, `ExtendedRequirement`, `Allocation`, `Dependency`
- **Views:** [ArchitectureView](#view-architectureview), [ArchitectureAIView](#view-architectureaiview), [ArchitectureAllocationView](#view-architectureallocationview)

<a id="viewpoint-specificationtreeviewpoint"></a>

### SpecificationTreeViewpoint

Shows the specification tree: the Project with its subProjects, the building block that each subProject develops, the systemRequirementSpecification of each level, and the requirementFlowDowns from the parent requirements to the handoverRequirements of the subProjects. For a supplied subProject, it is the technical part of the agreement between the parent project and the supplier.

- **Frames concerns:** [ProblemSolutionIntegration](#concern-problemsolutionintegration), [ContractualAgreement](#concern-contractualagreement)
- **Stakeholders:** [SystemArchitect](#stakeholder-systemarchitect), [Acquirer](#stakeholder-acquirer), [Supplier](#stakeholder-supplier)
- **Allowed exposed elements:** `Project`, `ExtendedRequirement`, `Derivation`
- **Views:** [SpecificationTreeView](#view-specificationtreeview)

<a id="viewpoint-tradeoffviewpoint"></a>

### TradeOffViewpoint

Shows the alternative system contexts (the variants of a variation usage), the systemObjectives as evaluation criteria weighted by their priority, the system requirements that exclude ineligible alternatives, and the tradeStudies (analysis cases) that compare the alternatives and select one.

- **Frames concerns:** [TradeOffDecision](#concern-tradeoffdecision)
- **Stakeholders:** [SystemAnalyst](#stakeholder-systemanalyst), [SystemArchitect](#stakeholder-systemarchitect)
- **Allowed exposed elements:** `SystemContext`, `ExtendedConcern`, `AnalysisCase`
- **Views:** [TradeStudyView](#view-tradestudyview)

<a id="viewpoint-interfaceviewpoint"></a>

### InterfaceViewpoint

Shows the system contexts with the actors, the systemOfInterest, their actorPorts and systemPorts, and the actorSystemInterfaces between them.

- **Frames concerns:** [InterfaceIntegration](#concern-interfaceintegration)
- **Stakeholders:** [IntegrationEngineer](#stakeholder-integrationengineer), [DesignEngineer](#stakeholder-designengineer)
- **Allowed exposed elements:** `SystemContext`, `ActorSystemInterface`
- **Views:** [SpecificationSystemView](#view-specificationsystemview)

<a id="viewpoint-verificationviewpoint"></a>

### VerificationViewpoint

Shows the systemRequirementSpecification and the verification cases that verify it: the verificationCases of the verificationContext, specified against the black box specification system before the solution architecture, and bound to the system under verification once the verification context is complete.

- **Frames concerns:** [VerificationCoverage](#concern-verificationcoverage)
- **Stakeholders:** [VerificationEngineer](#stakeholder-verificationengineer), [RequirementsEngineer](#stakeholder-requirementsengineer)
- **Allowed exposed elements:** `ExtendedRequirement`, `VerificationCase`
- **Views:** [VerificationAndValidationView](#view-verificationandvalidationview), [VerificationMatrixView](#view-verificationmatrixview)

<a id="viewpoint-validationviewpoint"></a>

### ValidationViewpoint

Shows the problemStatement, the stakeholderNeeds, the systemObjectives, the system use cases describing the intended use, and the verificationCases that validate the system under verification against them.

- **Frames concerns:** [OperationalSuitability](#concern-operationalsuitability)
- **Stakeholders:** [ValidationEngineer](#stakeholder-validationengineer), [Operator](#stakeholder-operator), [Acquirer](#stakeholder-acquirer)
- **Allowed exposed elements:** `ExtendedConcern`, `SystemUseCase`, `VerificationCase`
- **Views:** [VerificationAndValidationView](#view-verificationandvalidationview)

<a id="viewpoint-usecaseviewpoint"></a>

### UseCaseViewpoint

Shows the specificationContext with the actors, the systemOfInterest, and the system use cases, including secondary use cases, system processes, and continuous use cases.

- **Frames concerns:** [SystemOperation](#concern-systemoperation)
- **Stakeholders:** [Operator](#stakeholder-operator)
- **Allowed exposed elements:** `SystemContext`, `SystemUseCase`
- **Views:** [UseCasesView](#view-usecasesview), [UseCaseFlowView](#view-usecaseflowview)

<a id="viewpoint-maintenanceviewpoint"></a>

### MaintenanceViewpoint

Shows the system use cases for maintenance, repair, and disposal with the maintaining actors, and the productContext with the system elements involved.

- **Frames concerns:** [MaintainabilityAndDisposal](#concern-maintainabilityanddisposal)
- **Stakeholders:** [Maintainer](#stakeholder-maintainer)
- **Allowed exposed elements:** `SystemContext`, `SystemUseCase`
- **Views:** —

## 5. Views

View definitions of the SYSMODMethodology library with their backward traceability view → viewpoint → concern → stakeholder → ISO 15288 process, and examples.

| View | SYSMOD steps | Viewpoints | Concerns | Stakeholders |
|---|---|---|---|---|
| [SYSMODView](#view-sysmodview) | — | — | — | — |
| [ProjectView](#view-projectview) | — | [ProjectViewpoint](#viewpoint-projectviewpoint) | [ProjectStatus](#concern-projectstatus), [ProblemSolutionIntegration](#concern-problemsolutionintegration) | [ProjectManager](#stakeholder-projectmanager), [PortfolioManager](#stakeholder-portfoliomanager), [SystemArchitect](#stakeholder-systemarchitect) |
| [ProjectAIView](#view-projectaiview) | — | [ProjectViewpoint](#viewpoint-projectviewpoint) | [ProjectStatus](#concern-projectstatus), [ProblemSolutionIntegration](#concern-problemsolutionintegration) | [ProjectManager](#stakeholder-projectmanager), [PortfolioManager](#stakeholder-portfoliomanager), [SystemArchitect](#stakeholder-systemarchitect) |
| [SYSMODMapView](#view-sysmodmapview) | — | [ProjectViewpoint](#viewpoint-projectviewpoint) | [ProjectStatus](#concern-projectstatus), [ProblemSolutionIntegration](#concern-problemsolutionintegration) | [ProjectManager](#stakeholder-projectmanager), [PortfolioManager](#stakeholder-portfoliomanager), [SystemArchitect](#stakeholder-systemarchitect) |
| [ProblemStatementView](#view-problemstatementview) | — | [ProblemSolutionViewpoint](#viewpoint-problemsolutionviewpoint) | [ProblemSolutionPitch](#concern-problemsolutionpitch), [MissionGoalsAndMeasures](#concern-missiongoalsandmeasures) | [ProductManager](#stakeholder-productmanager), [Acquirer](#stakeholder-acquirer) |
| [ProblemStatementAIView](#view-problemstatementaiview) | — | [ProblemSolutionViewpoint](#viewpoint-problemsolutionviewpoint) | [ProblemSolutionPitch](#concern-problemsolutionpitch), [MissionGoalsAndMeasures](#concern-missiongoalsandmeasures) | [ProductManager](#stakeholder-productmanager), [Acquirer](#stakeholder-acquirer) |
| [BrownfieldArchitectureView](#view-brownfieldarchitectureview) | — | [ProblemSolutionViewpoint](#viewpoint-problemsolutionviewpoint) | [ProblemSolutionPitch](#concern-problemsolutionpitch), [MissionGoalsAndMeasures](#concern-missiongoalsandmeasures) | [ProductManager](#stakeholder-productmanager), [Acquirer](#stakeholder-acquirer) |
| [MBSEEnvironmentView](#view-mbseenvironmentview) | — | [MBSEEnvironmentViewpoint](#viewpoint-mbseenvironmentviewpoint) | [MBSEEnvironmentSetup](#concern-mbseenvironmentsetup) | [ProcessEngineer](#stakeholder-processengineer), [InfrastructureManager](#stakeholder-infrastructuremanager), [ProjectManager](#stakeholder-projectmanager) |
| [MBSEEnvironmentAIView](#view-mbseenvironmentaiview) | — | [MBSEEnvironmentViewpoint](#viewpoint-mbseenvironmentviewpoint) | [MBSEEnvironmentSetup](#concern-mbseenvironmentsetup) | [ProcessEngineer](#stakeholder-processengineer), [InfrastructureManager](#stakeholder-infrastructuremanager), [ProjectManager](#stakeholder-projectmanager) |
| [SystemContextView](#view-systemcontextview) | — | — | — | — |
| [SingleStakeholderView](#view-singlestakeholderview) | — | — | — | — |
| [StakeholderView](#view-stakeholderview) | — | — | — | — |
| [StakeholdersView](#view-stakeholdersview) | — | [RequirementsViewpoint](#viewpoint-requirementsviewpoint) | [StakeholderNeedsCoverage](#concern-stakeholderneedscoverage) | [RequirementsEngineer](#stakeholder-requirementsengineer), [ProductManager](#stakeholder-productmanager) |
| [StakeholderNeedsView](#view-stakeholderneedsview) | — | [RequirementsViewpoint](#viewpoint-requirementsviewpoint) | [StakeholderNeedsCoverage](#concern-stakeholderneedscoverage) | [RequirementsEngineer](#stakeholder-requirementsengineer), [ProductManager](#stakeholder-productmanager) |
| [SystemIdeaView](#view-systemideaview) | — | [ProblemSolutionViewpoint](#viewpoint-problemsolutionviewpoint) | [ProblemSolutionPitch](#concern-problemsolutionpitch), [MissionGoalsAndMeasures](#concern-missiongoalsandmeasures) | [ProductManager](#stakeholder-productmanager), [Acquirer](#stakeholder-acquirer) |
| [SystemObjectivesView](#view-systemobjectivesview) | — | [ProblemSolutionViewpoint](#viewpoint-problemsolutionviewpoint) | [ProblemSolutionPitch](#concern-problemsolutionpitch), [MissionGoalsAndMeasures](#concern-missiongoalsandmeasures) | [ProductManager](#stakeholder-productmanager), [Acquirer](#stakeholder-acquirer) |
| [SpecificationSystemView](#view-specificationsystemview) | — | [InterfaceViewpoint](#viewpoint-interfaceviewpoint) | [InterfaceIntegration](#concern-interfaceintegration) | [IntegrationEngineer](#stakeholder-integrationengineer), [DesignEngineer](#stakeholder-designengineer) |
| [UseCasesView](#view-usecasesview) | — | [UseCaseViewpoint](#viewpoint-usecaseviewpoint) | [SystemOperation](#concern-systemoperation) | [Operator](#stakeholder-operator) |
| [UseCaseFlowView](#view-usecaseflowview) | — | [UseCaseViewpoint](#viewpoint-usecaseviewpoint) | [SystemOperation](#concern-systemoperation) | [Operator](#stakeholder-operator) |
| [SystemRequirementsView](#view-systemrequirementsview) | — | [RequirementsViewpoint](#viewpoint-requirementsviewpoint) | [StakeholderNeedsCoverage](#concern-stakeholderneedscoverage) | [RequirementsEngineer](#stakeholder-requirementsengineer), [ProductManager](#stakeholder-productmanager) |
| [ArchitectureView](#view-architectureview) | — | [ArchitectureViewpoint](#viewpoint-architectureviewpoint) | [ProblemSolutionIntegration](#concern-problemsolutionintegration), [DesignConsistency](#concern-designconsistency) | [SystemArchitect](#stakeholder-systemarchitect), [DesignEngineer](#stakeholder-designengineer) |
| [ArchitectureAIView](#view-architectureaiview) | — | [ArchitectureViewpoint](#viewpoint-architectureviewpoint) | [ProblemSolutionIntegration](#concern-problemsolutionintegration), [DesignConsistency](#concern-designconsistency) | [SystemArchitect](#stakeholder-systemarchitect), [DesignEngineer](#stakeholder-designengineer) |
| [ArchitectureAllocationView](#view-architectureallocationview) | — | [ArchitectureViewpoint](#viewpoint-architectureviewpoint) | [ProblemSolutionIntegration](#concern-problemsolutionintegration), [DesignConsistency](#concern-designconsistency) | [SystemArchitect](#stakeholder-systemarchitect), [DesignEngineer](#stakeholder-designengineer) |
| [SpecificationTreeView](#view-specificationtreeview) | — | [SpecificationTreeViewpoint](#viewpoint-specificationtreeviewpoint) | [ProblemSolutionIntegration](#concern-problemsolutionintegration), [ContractualAgreement](#concern-contractualagreement) | [SystemArchitect](#stakeholder-systemarchitect), [Acquirer](#stakeholder-acquirer), [Supplier](#stakeholder-supplier) |
| [VerificationAndValidationView](#view-verificationandvalidationview) | — | [VerificationViewpoint](#viewpoint-verificationviewpoint), [ValidationViewpoint](#viewpoint-validationviewpoint) | [VerificationCoverage](#concern-verificationcoverage), [OperationalSuitability](#concern-operationalsuitability) | [VerificationEngineer](#stakeholder-verificationengineer), [RequirementsEngineer](#stakeholder-requirementsengineer), [ValidationEngineer](#stakeholder-validationengineer), [Operator](#stakeholder-operator), [Acquirer](#stakeholder-acquirer) |
| [VerificationMatrixView](#view-verificationmatrixview) | — | [VerificationViewpoint](#viewpoint-verificationviewpoint) | [VerificationCoverage](#concern-verificationcoverage) | [VerificationEngineer](#stakeholder-verificationengineer), [RequirementsEngineer](#stakeholder-requirementsengineer) |
| [TradeStudyView](#view-tradestudyview) | — | [TradeOffViewpoint](#viewpoint-tradeoffviewpoint) | [TradeOffDecision](#concern-tradeoffdecision) | [SystemAnalyst](#stakeholder-systemanalyst), [SystemArchitect](#stakeholder-systemarchitect) |
| [AIUseCaseView](#view-aiusecaseview) | — | — | — | — |
| [AIUseCase4ManagersView](#view-aiusecase4managersview) | — | — | — | — |

<a id="view-sysmodview"></a>

### SYSMODView (abstract)

Abstract view for all SYSMOD views. It defines the common structure and elements that all SYSMOD views should have.

- **Specializes:** —
- **Specialized by:** [ProjectView](#view-projectview), [ProblemStatementView](#view-problemstatementview), [BrownfieldArchitectureView](#view-brownfieldarchitectureview), [MBSEEnvironmentView](#view-mbseenvironmentview), [SystemContextView](#view-systemcontextview), [SingleStakeholderView](#view-singlestakeholderview), [StakeholderView](#view-stakeholderview), [StakeholdersView](#view-stakeholdersview), [StakeholderNeedsView](#view-stakeholderneedsview), [SystemObjectivesView](#view-systemobjectivesview), [UseCasesView](#view-usecasesview), [UseCaseFlowView](#view-usecaseflowview), [SystemRequirementsView](#view-systemrequirementsview), [ArchitectureView](#view-architectureview), [ArchitectureAllocationView](#view-architectureallocationview), [SpecificationTreeView](#view-specificationtreeview), [VerificationAndValidationView](#view-verificationandvalidationview), [VerificationMatrixView](#view-verificationmatrixview), [TradeStudyView](#view-tradestudyview), [AIUseCaseView](#view-aiusecaseview), [AIUseCase4ManagersView](#view-aiusecase4managersview)

**Backward traceability**

- **SYSMOD steps:** —
- **Viewpoints:** —
- **Concerns:** —
- **Stakeholders:** —
- **ISO 15288 processes:** —

**Dependencies**

_Not tied to Project artifacts; the view shows whatever a project exposes, see its specializations._

**Definition**

```sysml
abstract view def SYSMODView {
    doc /* Abstract view for all SYSMOD views. It defines the common structure and elements that all SYSMOD views should have. */
    attribute name : ScalarValues::String default := (this as SysML::Element).name;
}
```

**Example**

Abstract view definition; see the examples of [ProjectView](#view-projectview), [ProblemStatementView](#view-problemstatementview), [BrownfieldArchitectureView](#view-brownfieldarchitectureview), [MBSEEnvironmentView](#view-mbseenvironmentview), [SystemContextView](#view-systemcontextview), [SingleStakeholderView](#view-singlestakeholderview), [StakeholderView](#view-stakeholderview), [StakeholdersView](#view-stakeholdersview), [StakeholderNeedsView](#view-stakeholderneedsview), [SystemObjectivesView](#view-systemobjectivesview), [UseCasesView](#view-usecasesview), [UseCaseFlowView](#view-usecaseflowview), [SystemRequirementsView](#view-systemrequirementsview), [ArchitectureView](#view-architectureview), [ArchitectureAllocationView](#view-architectureallocationview), [SpecificationTreeView](#view-specificationtreeview), [VerificationAndValidationView](#view-verificationandvalidationview), [VerificationMatrixView](#view-verificationmatrixview), [TradeStudyView](#view-tradestudyview), [AIUseCaseView](#view-aiusecaseview), [AIUseCase4ManagersView](#view-aiusecase4managersview).

<a id="view-projectview"></a>

### ProjectView

Product "The Project": the project cover as tree diagram with the exposed SYSMOD Project as root and its purpose, scope, projectOwner, and subProjects as children. The view usage exposes them (viewedArtifact dependency below); the filter keeps only them, e.g., of the stakeholders only the one that redefines projectOwner.

- **Name:** Project Cover
- **Specializes:** `GeneralView`, [SYSMODView](#view-sysmodview)
- **Specialized by:** [ProjectAIView](#view-projectaiview), [SYSMODMapView](#view-sysmodmapview)

**Backward traceability**

- **SYSMOD steps:** —
- **Viewpoints:** [ProjectViewpoint](#viewpoint-projectviewpoint)
- **Concerns:** [ProjectStatus](#concern-projectstatus), [ProblemSolutionIntegration](#concern-problemsolutionintegration)
- **Stakeholders:** [ProjectManager](#stakeholder-projectmanager), [PortfolioManager](#stakeholder-portfoliomanager), [SystemArchitect](#stakeholder-systemarchitect)
- **ISO 15288 processes:** [Project Planning](#process-projectplanning), [Project Assessment and Control](#process-projectassessmentandcontrol), [Portfolio Management](#process-portfoliomanagement), [System Architecture Definition](#process-systemarchitecturedefinition)

**Dependencies**

- **Shows artifacts:** `Project`, `purpose`, `scope`, `projectOwner`, `subProjects`
- **Created by:** `SetupProject`, `ModelSubProject`
- **Builds on:** [ProblemStatementView](#view-problemstatementview) (`problemStatement`), [SpecificationSystemView](#view-specificationsystemview) (`specificationContext`), [ArchitectureView](#view-architectureview) (`productContext`)
- **Information provided:** `projectDescription`, `verificationSpecification`
- **Traces to:** [StakeholdersView](#view-stakeholdersview) (projectOwner specializes projectStakeholders)
- **Input for:** [ProblemStatementView](#view-problemstatementview), [ArchitectureView](#view-architectureview)

**Definition**

```sysml
view def ProjectView :> StandardViewDefinitions::GeneralView, SYSMODView {
    doc /* Product "The Project": the project cover as tree diagram with the exposed SYSMOD Project as root and its
            * purpose, scope, projectOwner, and subProjects as children. The view usage exposes them (viewedArtifact
            * dependency below); the filter keeps only them, e.g., of the stakeholders only the one that redefines projectOwner.
            */
    attribute :>> name default "Project Cover";
    satisfy requirement pvp : ProjectViewpoint;
    filter @ProjectMetadata or (istype SYSMOD::Project) or (istype SYSMOD::Project::purpose)
        or (istype SYSMOD::Project::scope) or (istype SYSMOD::Project::projectOwner);
    render Views::asTreeDiagram;
}
```

**Example**

![ProjectView example](examples/views/projectView.svg)

_Illustrative example based on the Delivery Drone example model ([projectView.svg](examples/views/projectView.svg))._

<a id="view-projectaiview"></a>

### ProjectAIView

Product "The Project" as an AI-generated one-page overview for readers who do not read SysML, e.g., the project owner, managers, or new team members. It specializes ProjectView, i.e., it shows the same content (the project with its purpose, scope, projectOwner, and subProjects) and adds nothing, but replaces the tree diagram by the AI rendering asProjectOverview, a designed presentation without SysML notation.

- **Name:** Project Overview
- **Specializes:** [ProjectView](#view-projectview)

**Backward traceability**

- **SYSMOD steps:** —
- **Viewpoints:** [ProjectViewpoint](#viewpoint-projectviewpoint) (inherited)
- **Concerns:** [ProjectStatus](#concern-projectstatus), [ProblemSolutionIntegration](#concern-problemsolutionintegration)
- **Stakeholders:** [ProjectManager](#stakeholder-projectmanager), [PortfolioManager](#stakeholder-portfoliomanager), [SystemArchitect](#stakeholder-systemarchitect)
- **ISO 15288 processes:** [Project Planning](#process-projectplanning), [Project Assessment and Control](#process-projectassessmentandcontrol), [Portfolio Management](#process-portfoliomanagement), [System Architecture Definition](#process-systemarchitecturedefinition)

**Dependencies**

- **Shows artifacts:** `Project`, `purpose`, `scope`, `projectOwner`, `subProjects` (inherited)
- **Created by:** `SetupProject`, `ModelSubProject`
- **Builds on:** [ProblemStatementView](#view-problemstatementview) (`problemStatement`), [SpecificationSystemView](#view-specificationsystemview) (`specificationContext`), [ArchitectureView](#view-architectureview) (`productContext`)
- **Information provided:** `projectDescription`, `verificationSpecification`
- **Traces to:** [StakeholdersView](#view-stakeholdersview) (projectOwner specializes projectStakeholders)
- **Input for:** —

**Definition**

```sysml
view def ProjectAIView :> ProjectView {
    doc /* Product "The Project" as an AI-generated one-page overview for readers who do not read SysML, e.g., the project
            * owner, managers, or new team members. It specializes ProjectView, i.e., it shows the same content (the project
            * with its purpose, scope, projectOwner, and subProjects) and adds nothing, but replaces the tree diagram by the
            * AI rendering asProjectOverview, a designed presentation without SysML notation.
            */
    attribute :>> name default "Project Overview";
    render asProjectOverview;
}
```

Rendering `asProjectOverview`: AI rendering that turns the exposed project cover into a one-page overview in everyday language. The create_prompt defines the layout: a title banner with the project name and its purpose as tagline, a "Why" card for the purpose, a "What is in / What is out" card from the scope, a card with the project owner, and tiles for the sub-projects, if any.

```sysml
rendering asProjectOverview : AIRendering :> Views::renderings {
    doc /* AI rendering that turns the exposed project cover into a one-page overview in everyday language. The create_prompt
            * defines the layout: a title banner with the project name and its purpose as tagline, a "Why" card for the
            * purpose, a "What is in / What is out" card from the scope, a card with the project owner, and tiles for the
            * sub-projects, if any.
            */
    :>> create_prompt = "Create an attractive one-page overview of the exposed project for readers who do not know SysML, like the first page of a project brochure. Use only the information of the exposed elements and their documentation; add nothing, invent no figures, dates, or names. Layout: (1) A title banner across the top with the project name in large letters and the purpose, shortened to one sentence, as tagline. (2) A card 'Why' with the purpose in plain words. (3) A card 'What is in / What is out' that splits the scope into two short bullet lists with check marks for what the project covers and crosses for what it does not cover; if the scope names no exclusions, show only the first list. (4) A card 'Project owner' with a person icon, the name of the project owner, the role in everyday words (e.g., 'Product Owner' instead of 'ProductOwner'), and one sentence from the owner's documentation. (5) If there are sub-projects, a row of tiles 'Sub-projects', one per sub-project with its name in everyday words (e.g., 'Control Station' instead of 'controlStationProject') and one sentence from its documentation. Use a calm color scheme, rounded cards, simple icons, and generous white space. Use no SysML notation, no keywords, no stereotypes, and no technical identifiers.";
}
```

**Example**

![ProjectAIView example](examples/views/projectAIView.svg)

_Illustrative example based on the Delivery Drone example model ([projectAIView.svg](examples/views/projectAIView.svg))._

<a id="view-sysmodmapview"></a>

### SYSMODMapView

Product "The Project" as SYSMOD Map: the features of the exposed Project on one sheet with grid references, row A the concerns, row B the black box contexts, row C the white box contexts, and the columns 1 brownfield, 2 system idea, 3 specification, 4 functional, 5 logical, 6 product, and 7 verification and validation. It specializes ProjectView and replaces the tree diagram by the rendering asSYSMODMap. The status of a cell is the StepStatus of the step of the Project's defaultProcess that creates the cell's features; if several steps create them, e.g., specifyVerificationContext and performVerification in B7 to C7, the cell shows the status of each step. For a step with nested steps, e.g., modelSolutionArchitecture, the cells show the StepStatus of the nested step that creates their features, e.g., modelFunctionalArchitecture in column 4.

- **Name:** SYSMOD Map
- **Specializes:** [ProjectView](#view-projectview)

**Backward traceability**

- **SYSMOD steps:** —
- **Viewpoints:** [ProjectViewpoint](#viewpoint-projectviewpoint) (inherited)
- **Concerns:** [ProjectStatus](#concern-projectstatus), [ProblemSolutionIntegration](#concern-problemsolutionintegration)
- **Stakeholders:** [ProjectManager](#stakeholder-projectmanager), [PortfolioManager](#stakeholder-portfoliomanager), [SystemArchitect](#stakeholder-systemarchitect)
- **ISO 15288 processes:** [Project Planning](#process-projectplanning), [Project Assessment and Control](#process-projectassessmentandcontrol), [Portfolio Management](#process-portfoliomanagement), [System Architecture Definition](#process-systemarchitecturedefinition)

**Dependencies**

- **Shows artifacts:** `Project`, `purpose`, `scope`, `projectOwner`, `subProjects` (inherited)
- **Created by:** `SetupProject`, `ModelSubProject`
- **Builds on:** [ProblemStatementView](#view-problemstatementview) (`problemStatement`), [SpecificationSystemView](#view-specificationsystemview) (`specificationContext`), [ArchitectureView](#view-architectureview) (`productContext`)
- **Information provided:** `projectDescription`, `verificationSpecification`
- **Traces to:** [StakeholdersView](#view-stakeholdersview) (projectOwner specializes projectStakeholders)
- **Input for:** —

**Definition**

```sysml
view def SYSMODMapView :> ProjectView {
    doc /* Product "The Project" as SYSMOD Map: the features of the exposed Project on one sheet with grid references,
            * row A the concerns, row B the black box contexts, row C the white box contexts, and the columns 1 brownfield,
            * 2 system idea, 3 specification, 4 functional, 5 logical, 6 product, and 7 verification and validation.
            * It specializes ProjectView and replaces the tree diagram by the rendering asSYSMODMap. The status of a cell
            * is the StepStatus of the step of the Project's defaultProcess that creates the cell's features; if several steps
            * create them, e.g., specifyVerificationContext and performVerification in B7 to C7, the cell shows the status of each step. For a step with nested steps, e.g., modelSolutionArchitecture, the cells show the StepStatus of the nested step that creates their features, e.g., modelFunctionalArchitecture in column 4.
            */
    attribute :>> name default "SYSMOD Map";
    render asSYSMODMap;
}
```

Rendering `asSYSMODMap`: Rendering of the exposed Project as SYSMOD Map. The cells, their Project features, and the steps that create them: Title block: purpose, projectOwner, defaultProcess (setupProject), subProjects (modelSubProject). A1: problemStatement, projectStakeholders, stakeholderNeeds (describeProblemStatement, identifyStakeholders, identifyStakeholderNeeds). A2: systemObjectives (defineSystemObjectives). A3: systemRequirementSpecification, verificationContext.verificationCases (specifySystem). A4: #refinement dependencies from the functional elements to the system requirements (modelSolutionArchitecture, nested step modelFunctionalArchitecture). A5: #refinement dependencies from the logical elements to the system requirements (modelSolutionArchitecture, nested step modelLogicalArchitecture). A6: productSystemImpl satisfies systemRequirementSpecification (modelSolutionArchitecture, nested step modelProductArchitecture). A7: verificationContext.verificationCases, i.e., the verification cases of A3 bound to the system under verification (implementVerificationCases). B1: brownfieldContext; C1: brownfieldContextImpl (modelBrownfieldSystem). B2: systemIdeaContext; C2: systemIdeaContextImpl (describeSystemIdea). B3: specificationContext with the system use cases; C3: specificationContextImpl (specifySystem). B4: functionalContext; C4: functionalContextImpl (modelSolutionArchitecture, nested step modelFunctionalArchitecture). B5: logicalContext, functional2logical; C5: logicalContextImpl, functionalImpl2logicalImpl (modelSolutionArchitecture, nested step modelLogicalArchitecture). B6: productContext, logical2product; C6: productContextImpl, logicalImpl2productImpl (modelSolutionArchitecture, nested step modelProductArchitecture). B7 to C7: verificationContext (specifyVerificationContext), verificationContext.verificationReports (performVerification). The steps without a cell of their own: integrateSubProjects updates C6, and specifyTradeStudy creates the tradeStudies and makes the context of their cell a variation whose variants are the alternatives. Optional features the Project does not define, e.g., the functional context, are shown as empty cells.

```sysml
rendering asSYSMODMap : AIRendering :> Views::renderings {
    doc /* Rendering of the exposed Project as SYSMOD Map. The cells, their Project features, and the steps that create them:
            * Title block: purpose, projectOwner, defaultProcess (setupProject), subProjects (modelSubProject).
            * A1: problemStatement, projectStakeholders, stakeholderNeeds (describeProblemStatement, identifyStakeholders, identifyStakeholderNeeds).
            * A2: systemObjectives (defineSystemObjectives).
            * A3: systemRequirementSpecification, verificationContext.verificationCases (specifySystem).
            * A4: #refinement dependencies from the functional elements to the system requirements (modelSolutionArchitecture, nested step modelFunctionalArchitecture).
            * A5: #refinement dependencies from the logical elements to the system requirements (modelSolutionArchitecture, nested step modelLogicalArchitecture).
            * A6: productSystemImpl satisfies systemRequirementSpecification (modelSolutionArchitecture, nested step modelProductArchitecture).
            * A7: verificationContext.verificationCases, i.e., the verification cases of A3 bound to the system under verification (implementVerificationCases).
            * B1: brownfieldContext; C1: brownfieldContextImpl (modelBrownfieldSystem).
            * B2: systemIdeaContext; C2: systemIdeaContextImpl (describeSystemIdea).
            * B3: specificationContext with the system use cases; C3: specificationContextImpl (specifySystem).
            * B4: functionalContext; C4: functionalContextImpl (modelSolutionArchitecture, nested step modelFunctionalArchitecture).
            * B5: logicalContext, functional2logical; C5: logicalContextImpl, functionalImpl2logicalImpl (modelSolutionArchitecture, nested step modelLogicalArchitecture).
            * B6: productContext, logical2product; C6: productContextImpl, logicalImpl2productImpl (modelSolutionArchitecture, nested step modelProductArchitecture).
            * B7 to C7: verificationContext (specifyVerificationContext), verificationContext.verificationReports (performVerification).
            * The steps without a cell of their own: integrateSubProjects updates C6, and specifyTradeStudy creates the
            * tradeStudies and makes the context of their cell a variation whose variants are the alternatives.
            * Optional features the Project does not define, e.g., the functional context, are shown as empty cells.
            */
    :>> create_prompt = "Create the SYSMOD Map of the exposed project: one landscape sheet with a grid like a city map. At the top, a title block with the project name, the purpose in one sentence, the name of the project owner, the sub-projects (if any), and the status of the step setupProject. Below it, a grid with the column headers 1 Brownfield, 2 System idea, 3 Specification, 4 Functional, 5 Logical, 6 Product, 7 Verification and validation, and the row headers A Concerns, B Black box, C White box. Fill the cells with these features of the project: A1 problemStatement, projectStakeholders, and stakeholderNeeds; A2 systemObjectives; A3 systemRequirementSpecification and the verification cases of verificationContext; A4 the #refinement dependencies from the functional elements to the system requirements; A5 the #refinement dependencies from the logical elements to the system requirements; A6 productSystemImpl satisfies systemRequirementSpecification; A7 the verification cases bound to the system under verification; B1 brownfieldContext; C1 brownfieldContextImpl; B2 systemIdeaContext; C2 systemIdeaContextImpl; B3 specificationContext with the system use cases; C3 specificationContextImpl; B4 functionalContext; C4 functionalContextImpl; B5 logicalContext and functional2logical; C5 logicalContextImpl and functionalImpl2logicalImpl; B6 productContext and logical2product; C6 productContextImpl and logicalImpl2productImpl; one cell spanning B7 and C7 with verificationContext and its verificationReports. In each cell, write its grid reference, a short title in plain words (e.g., 'Problem and needs', 'System idea'), and the names of the features it contains; if the project does not define a feature, e.g., no functional architecture, leave the cell empty and gray. Show the status of each cell from the StepStatus of the step of the project's defaultProcess that creates its features, including nested steps, e.g., modelFunctionalArchitecture for column 4: a status line with the status and the percentage (e.g., 'done · 100 %', 'in progress · 20 %'), and a cell color: green for done, amber for in progress, light gray for open, and hatched gray for skipped. If several steps create the features of a cell, e.g., specifyVerificationContext and performVerification in B7 to C7, show one status line per step. Add a small legend for the status colors. Use only the information of the exposed project; add nothing.";
}
```

**Example**

![SYSMODMapView example](examples/views/sysmodMapView.svg)

_Illustrative example based on the Delivery Drone example model ([sysmodMapView.svg](examples/views/sysmodMapView.svg))._

<a id="view-problemstatementview"></a>

### ProblemStatementView

Product "Problem Statement": the problemStatement of the Project with its projectOwner as stakeholder and the brownfield system as subject.

- **Name:** Problem Statement
- **Specializes:** `GeneralView`, [SYSMODView](#view-sysmodview)
- **Specialized by:** [ProblemStatementAIView](#view-problemstatementaiview)

**Backward traceability**

- **SYSMOD steps:** —
- **Viewpoints:** [ProblemSolutionViewpoint](#viewpoint-problemsolutionviewpoint)
- **Concerns:** [ProblemSolutionPitch](#concern-problemsolutionpitch), [MissionGoalsAndMeasures](#concern-missiongoalsandmeasures)
- **Stakeholders:** [ProductManager](#stakeholder-productmanager), [Acquirer](#stakeholder-acquirer)
- **ISO 15288 processes:** [Business or Mission Analysis](#process-businessormissionanalysis), [Acquisition](#process-acquisition)

**Dependencies**

- **Shows artifacts:** `problemStatement`
- **Created by:** `DescribeProblemStatement`
- **Builds on:** [ProjectView](#view-projectview) (`Project`)
- **Information provided:** `problemStatementDescription`
- **Traces to:** —
- **Input for:** [ProjectView](#view-projectview), [StakeholdersView](#view-stakeholdersview), [StakeholderNeedsView](#view-stakeholderneedsview), [SystemIdeaView](#view-systemideaview), [SpecificationTreeView](#view-specificationtreeview)

**Definition**

```sysml
view def ProblemStatementView :> StandardViewDefinitions::GeneralView, SYSMODView {
    doc /* Product "Problem Statement": the problemStatement of the Project with its projectOwner as stakeholder
            * and the brownfield system as subject.
            */
    attribute :>> name default "Problem Statement";
    satisfy requirement psvp : ProblemSolutionViewpoint;
    filter @SysML::ConcernUsage and (as SysML::ConcernUsage).name == "problemStatement";
    render Views::asTreeDiagram;
}
```

**Example**

![ProblemStatementView example](examples/views/problemStatementView.svg)

_Illustrative example based on the Delivery Drone example model ([problemStatementView.svg](examples/views/problemStatementView.svg))._

<a id="view-problemstatementaiview"></a>

### ProblemStatementAIView

Product "Problem Statement" as an AI-generated one-page card for readers who do not read SysML, e.g., the project owner, the client, or managers. It specializes ProblemStatementView, i.e., it shows the same content (the problem statement with the project owner as stakeholder and the brownfield system as subject) and adds nothing, but replaces the tree diagram by the AI rendering asProblemStatementCard, a designed presentation without SysML notation.

- **Name:** Problem Statement Overview
- **Specializes:** [ProblemStatementView](#view-problemstatementview)

**Backward traceability**

- **SYSMOD steps:** —
- **Viewpoints:** [ProblemSolutionViewpoint](#viewpoint-problemsolutionviewpoint) (inherited)
- **Concerns:** [ProblemSolutionPitch](#concern-problemsolutionpitch), [MissionGoalsAndMeasures](#concern-missiongoalsandmeasures)
- **Stakeholders:** [ProductManager](#stakeholder-productmanager), [Acquirer](#stakeholder-acquirer)
- **ISO 15288 processes:** [Business or Mission Analysis](#process-businessormissionanalysis), [Acquisition](#process-acquisition)

**Dependencies**

- **Shows artifacts:** `problemStatement` (inherited)
- **Created by:** `DescribeProblemStatement`
- **Builds on:** [ProjectView](#view-projectview) (`Project`)
- **Information provided:** `problemStatementDescription`
- **Traces to:** —
- **Input for:** —

**Definition**

```sysml
view def ProblemStatementAIView :> ProblemStatementView {
    doc /* Product "Problem Statement" as an AI-generated one-page card for readers who do not read SysML, e.g., the project
            * owner, the client, or managers. It specializes ProblemStatementView, i.e., it shows the same content (the problem
            * statement with the project owner as stakeholder and the brownfield system as subject) and adds nothing, but replaces
            * the tree diagram by the AI rendering asProblemStatementCard, a designed presentation without SysML notation.
            */
    attribute :>> name default "Problem Statement Overview";
    render asProblemStatementCard;
}
```

Rendering `asProblemStatementCard`: AI rendering that turns the exposed problem statement into a one-page card in everyday language. The create_prompt defines the layout: the problem as a large quote, the pain points of today, a card with the project owner who has the problem, a card with today's (brownfield) system, and the priority as a badge; no solution.

```sysml
rendering asProblemStatementCard : AIRendering :> Views::renderings {
    doc /* AI rendering that turns the exposed problem statement into a one-page card in everyday language. The create_prompt
            * defines the layout: the problem as a large quote, the pain points of today, a card with the project owner who has
            * the problem, a card with today's (brownfield) system, and the priority as a badge; no solution.
            */
    :>> create_prompt = "Create an attractive one-page card of the exposed problem statement for readers who do not know SysML, like a slide that opens a project kick-off. Use only the information of the exposed elements and their documentation; add nothing, invent no figures, and suggest no solution, since a problem statement is solution-free. Layout: (1) A headline 'The problem' and the core question or problem of the documentation as a large, highlighted quote in plain words. (2) If the documentation describes the limitations of today, a short list 'Today' with one warning icon per limitation (e.g., 'yourSystem must be operated manually'). (3) A card 'Who has the problem' with a person icon, the name of the project owner (the stakeholder of the problem statement), and the role in everyday words. (4) A card 'Today's system' with a simple icon, the name of the brownfield system (the subject) in everyday words (e.g., 'Your system' instead of 'yourSystemImpl'), and one sentence from its documentation. (5) The priority of the problem statement as a colored badge (e.g., 'Priority: critical'). Use a calm color scheme with one accent color for the quote, rounded cards, simple icons, and generous white space. Use no SysML notation, no keywords, no stereotypes, and no technical identifiers.";
}
```

**Example**

![ProblemStatementAIView example](examples/views/problemStatementAIView.svg)

_Illustrative example based on the Delivery Drone example model ([problemStatementAIView.svg](examples/views/problemStatementAIView.svg))._

<a id="view-brownfieldarchitectureview"></a>

### BrownfieldArchitectureView

Product "Brownfield Architecture": the brownfield system with its parts, ports, interfaces, and connections.

- **Name:** Brownfield Architecture
- **Specializes:** `GeneralView`, [SYSMODView](#view-sysmodview)

**Backward traceability**

- **SYSMOD steps:** —
- **Viewpoints:** [ProblemSolutionViewpoint](#viewpoint-problemsolutionviewpoint)
- **Concerns:** [ProblemSolutionPitch](#concern-problemsolutionpitch), [MissionGoalsAndMeasures](#concern-missiongoalsandmeasures)
- **Stakeholders:** [ProductManager](#stakeholder-productmanager), [Acquirer](#stakeholder-acquirer)
- **ISO 15288 processes:** [Business or Mission Analysis](#process-businessormissionanalysis), [Acquisition](#process-acquisition)

**Dependencies**

_Not tied to Project artifacts; the view shows whatever a project exposes, e.g., a use case package._

**Definition**

```sysml
view def BrownfieldArchitectureView :> StandardViewDefinitions::GeneralView, SYSMODView {
    doc /* Product "Brownfield Architecture": the brownfield system with its parts, ports, interfaces, and connections. */
    attribute :>> name default "Brownfield Architecture";
    satisfy requirement psvp : ProblemSolutionViewpoint;
    filter @SysML::PartUsage or @SysML::PortUsage or @SysML::InterfaceUsage or @SysML::ConnectionUsage;
    render Views::asInterconnectionDiagram;
}
```

**Example**

![BrownfieldArchitectureView example](examples/views/brownfieldArchitectureView.svg)

_Illustrative example based on the Delivery Drone example model ([brownfieldArchitectureView.svg](examples/views/brownfieldArchitectureView.svg))._

<a id="view-mbseenvironmentview"></a>

### MBSEEnvironmentView

The MBSE environment of a project (MBSEMethodology::MBSEEnvironment, e.g., SYSMODEnvironment): its tools, its roles, its organization units, and its methodology as parts, and the connections of the tools and roles to the methodology, as an interconnection diagram. Unlike the other view definitions, it shows no product of the SYSMOD Project but the environment in which the project is performed.

- **Name:** MBSE Environment
- **Specializes:** `InterconnectionView`, [SYSMODView](#view-sysmodview)
- **Specialized by:** [MBSEEnvironmentAIView](#view-mbseenvironmentaiview)

**Backward traceability**

- **SYSMOD steps:** —
- **Viewpoints:** [MBSEEnvironmentViewpoint](#viewpoint-mbseenvironmentviewpoint)
- **Concerns:** [MBSEEnvironmentSetup](#concern-mbseenvironmentsetup)
- **Stakeholders:** [ProcessEngineer](#stakeholder-processengineer), [InfrastructureManager](#stakeholder-infrastructuremanager), [ProjectManager](#stakeholder-projectmanager)
- **ISO 15288 processes:** [Life Cycle Model Management](#process-lifecyclemodelmanagement), [Infrastructure Management](#process-infrastructuremanagement), [Project Planning](#process-projectplanning), [Project Assessment and Control](#process-projectassessmentandcontrol)

**Dependencies**

_Not tied to Project artifacts; the view shows whatever a project exposes, see its specializations._

**Definition**

```sysml
view def MBSEEnvironmentView :> StandardViewDefinitions::InterconnectionView, SYSMODView {
    doc /* The MBSE environment of a project (MBSEMethodology::MBSEEnvironment, e.g., SYSMODEnvironment): its tools, its roles,
            * its organization units, and its methodology as parts, and the connections of the tools and roles to the
            * methodology, as an interconnection diagram. Unlike the other view definitions, it shows no product of the
            * SYSMOD Project but the environment in which the project is performed.
            */
    attribute :>> name default "MBSE Environment";
    satisfy requirement mevp : MBSEEnvironmentViewpoint;
    filter @SysML::PartUsage or @SysML::ConnectionUsage;
    render Views::asInterconnectionDiagram;
}
```

**Example**

![MBSEEnvironmentView example](examples/views/mbseEnvironmentView.svg)

_Illustrative example based on the Delivery Drone example model ([mbseEnvironmentView.svg](examples/views/mbseEnvironmentView.svg))._

<a id="view-mbseenvironmentaiview"></a>

### MBSEEnvironmentAIView

The MBSE environment of a project as an AI-generated picture for readers who do not read SysML, e.g., managers, new team members, or IT: who works with which tools on which part of the methodology. It specializes MBSEEnvironmentView and replaces the interconnection diagram by the AI rendering asEnvironmentMap.

- **Name:** MBSE Environment Map
- **Specializes:** [MBSEEnvironmentView](#view-mbseenvironmentview)

**Backward traceability**

- **SYSMOD steps:** —
- **Viewpoints:** [MBSEEnvironmentViewpoint](#viewpoint-mbseenvironmentviewpoint) (inherited)
- **Concerns:** [MBSEEnvironmentSetup](#concern-mbseenvironmentsetup)
- **Stakeholders:** [ProcessEngineer](#stakeholder-processengineer), [InfrastructureManager](#stakeholder-infrastructuremanager), [ProjectManager](#stakeholder-projectmanager)
- **ISO 15288 processes:** [Life Cycle Model Management](#process-lifecyclemodelmanagement), [Infrastructure Management](#process-infrastructuremanagement), [Project Planning](#process-projectplanning), [Project Assessment and Control](#process-projectassessmentandcontrol)

**Dependencies**

_Not tied to Project artifacts; the view shows whatever a project exposes, e.g., a use case package._

**Definition**

```sysml
view def MBSEEnvironmentAIView :> MBSEEnvironmentView {
    doc /* The MBSE environment of a project as an AI-generated picture for readers who do not read SysML, e.g., managers,
            * new team members, or IT: who works with which tools on which part of the methodology. It specializes
            * MBSEEnvironmentView and replaces the interconnection diagram by the AI rendering asEnvironmentMap.
            */
    attribute :>> name default "MBSE Environment Map";
    render asEnvironmentMap;
}
```

Rendering `asEnvironmentMap`: AI rendering that turns the exposed MBSE environment into a one-page map in everyday language. The create_prompt defines the structure: the methodology in the center, the roles as people icons on one side, the tools as application icons on the other, the organization units as groups around the roles, and plain-language lines for "works in" and "supports".

```sysml
rendering asEnvironmentMap : AIRendering :> Views::renderings {
    doc /* AI rendering that turns the exposed MBSE environment into a one-page map in everyday language. The create_prompt
            * defines the structure: the methodology in the center, the roles as people icons on one side, the tools as
            * application icons on the other, the organization units as groups around the roles, and plain-language lines
            * for "works in" and "supports".
            */
    :>> create_prompt = "Create a one-page picture of the exposed MBSE environment for readers who do not know SysML. Put the methodology in the center as a rounded box with its name and its processes as short phrases. Show each role as a person icon with its name in everyday words (e.g., 'System Architect') on the left, grouped in boxes for the organization units they belong to. Show each tool as an application icon with its name on the right. Draw a line from each role to the methodology labeled 'works in', and from each tool to the methodology labeled 'supports'. If a tool holds the master data of a product, write the product below the tool icon as 'keeps: <product>'. Use no SysML notation, no stereotypes, and no technical identifiers; add a one-sentence caption that explains what the picture shows.";
}
```

**Example**

![MBSEEnvironmentAIView example](examples/views/mbseEnvironmentAIView.svg)

_Illustrative example based on the Delivery Drone example model ([mbseEnvironmentAIView.svg](examples/views/mbseEnvironmentAIView.svg))._

<a id="view-systemcontextview"></a>

### SystemContextView

Base view for the system contexts. Shows the parts, ports, interfaces, connections, and use cases of the exposed system context as an interconnection diagram, without library elements.

- **Name:** System Context
- **Specializes:** `InterconnectionView`, [SYSMODView](#view-sysmodview)
- **Specialized by:** [SystemIdeaView](#view-systemideaview), [SpecificationSystemView](#view-specificationsystemview)

**Backward traceability**

- **SYSMOD steps:** —
- **Viewpoints:** —
- **Concerns:** —
- **Stakeholders:** —
- **ISO 15288 processes:** —

**Dependencies**

_Not tied to Project artifacts; the view shows whatever a project exposes, see its specializations._

**Definition**

```sysml
view def SystemContextView :> StandardViewDefinitions::InterconnectionView, SYSMODView {
    doc /* Base view for the system contexts. Shows the parts, ports, interfaces, connections, and use cases
        * of the exposed system context as an interconnection diagram, without library elements.
        */
    attribute :>> name default "System Context";
    filter @SysML::PartUsage or @SysML::PortUsage or @SysML::InterfaceUsage or @SysML::ConnectionUsage or @SysML::UseCaseUsage;
    filter not (@KerML::Element::isLibraryElement);
    render Views::asInterconnectionDiagram;
}
```

**Example**

![SystemContextView example](examples/views/systemContextView.svg)

_Illustrative example based on the Delivery Drone example model ([systemContextView.svg](examples/views/systemContextView.svg))._

<a id="view-singlestakeholderview"></a>

### SingleStakeholderView

A single exposed stakeholder, e.g., the project owner, as text.

- **Name:** Stakeholder
- **Specializes:** `GeneralView`, [SYSMODView](#view-sysmodview)

**Backward traceability**

- **SYSMOD steps:** —
- **Viewpoints:** —
- **Concerns:** —
- **Stakeholders:** —
- **ISO 15288 processes:** —

**Dependencies**

_Not tied to Project artifacts; the view shows whatever a project exposes, e.g., a use case package._

**Definition**

```sysml
view def SingleStakeholderView :> StandardViewDefinitions::GeneralView, SYSMODView {
    doc /* A single exposed stakeholder, e.g., the project owner, as text. */
    attribute :>> name default "Stakeholder";
    filter @SysML::PartUsage and (istype SYSMOD::ExtendedStakeholder);
    render asText;
}
```

Rendering `asText`: Default plain-text rendering, e.g., for the purpose of a project or a stakeholder.

```sysml
rendering asText[1] : JustTextRendering :> Views::renderings {
    doc /* Default plain-text rendering, e.g., for the purpose of a project or a stakeholder. */
}
```

**Example**

_No example yet._

<a id="view-stakeholderview"></a>

### StakeholderView

The exposed stakeholders as table.

- **Name:** Stakeholder Table
- **Specializes:** `GeneralView`, [SYSMODView](#view-sysmodview)

**Backward traceability**

- **SYSMOD steps:** —
- **Viewpoints:** —
- **Concerns:** —
- **Stakeholders:** —
- **ISO 15288 processes:** —

**Dependencies**

_Not tied to Project artifacts; the view shows whatever a project exposes, e.g., a use case package._

**Definition**

```sysml
view def StakeholderView :> StandardViewDefinitions::GeneralView, SYSMODView {
    doc /* The exposed stakeholders as table. */
    attribute :>> name default "Stakeholder Table";
    filter @SysML::PartUsage and (istype SYSMOD::ExtendedStakeholder);
    render Views::asElementTable;
}
```

**Example**

_No example yet._

<a id="view-stakeholdersview"></a>

### StakeholdersView

Product "Stakeholders": the projectStakeholders with their risk, effort, attention, and categories.

- **Name:** Stakeholders
- **Specializes:** `GridView`, [SYSMODView](#view-sysmodview)

**Backward traceability**

- **SYSMOD steps:** —
- **Viewpoints:** [RequirementsViewpoint](#viewpoint-requirementsviewpoint)
- **Concerns:** [StakeholderNeedsCoverage](#concern-stakeholderneedscoverage)
- **Stakeholders:** [RequirementsEngineer](#stakeholder-requirementsengineer), [ProductManager](#stakeholder-productmanager)
- **ISO 15288 processes:** [Stakeholder Needs and Requirements Definition](#process-stakeholderneedsandrequirementsdefinition), [System Requirements Definition](#process-systemrequirementsdefinition), [Business or Mission Analysis](#process-businessormissionanalysis)

**Dependencies**

- **Shows artifacts:** `projectStakeholders`
- **Created by:** `IdentifyStakeholders`
- **Builds on:** [ProblemStatementView](#view-problemstatementview) (`problemStatement`)
- **Information provided:** `stakeholdersDescription`
- **Traces to:** —
- **Input for:** [StakeholderNeedsView](#view-stakeholderneedsview)

**Definition**

```sysml
view def StakeholdersView :> StandardViewDefinitions::GridView, SYSMODView {
    doc /* Product "Stakeholders": the projectStakeholders with their risk, effort, attention, and categories. */
    attribute :>> name default "Stakeholders";
    satisfy requirement rvp : RequirementsViewpoint;
    filter @StakeholderMetadata;
    render Views::asElementTable;
}
```

**Example**

![StakeholdersView example](examples/views/stakeholdersView.svg)

_Illustrative example based on the Delivery Drone example model ([stakeholdersView.svg](examples/views/stakeholdersView.svg))._

<a id="view-stakeholderneedsview"></a>

### StakeholderNeedsView

Product "Stakeholder Needs": the stakeholderNeeds of the Project, framed by the problemStatement and traced to the projectStakeholders they come from.

- **Name:** Stakeholder Needs
- **Specializes:** `GeneralView`, [SYSMODView](#view-sysmodview)

**Backward traceability**

- **SYSMOD steps:** —
- **Viewpoints:** [RequirementsViewpoint](#viewpoint-requirementsviewpoint)
- **Concerns:** [StakeholderNeedsCoverage](#concern-stakeholderneedscoverage)
- **Stakeholders:** [RequirementsEngineer](#stakeholder-requirementsengineer), [ProductManager](#stakeholder-productmanager)
- **ISO 15288 processes:** [Stakeholder Needs and Requirements Definition](#process-stakeholderneedsandrequirementsdefinition), [System Requirements Definition](#process-systemrequirementsdefinition), [Business or Mission Analysis](#process-businessormissionanalysis)

**Dependencies**

- **Shows artifacts:** `stakeholderNeeds`
- **Created by:** `IdentifyStakeholderNeeds`
- **Builds on:** [ProblemStatementView](#view-problemstatementview) (`problemStatement`), [StakeholdersView](#view-stakeholdersview) (`projectStakeholders`)
- **Information provided:** `stakeholderNeedsDescription`
- **Traces to:** [ProblemStatementView](#view-problemstatementview) (stakeholderNeeds frames problemStatement)
- **Input for:** [SystemIdeaView](#view-systemideaview), [SystemObjectivesView](#view-systemobjectivesview), [SpecificationSystemView](#view-specificationsystemview), [UseCasesView](#view-usecasesview), [UseCaseFlowView](#view-usecaseflowview), [SystemRequirementsView](#view-systemrequirementsview), [SpecificationTreeView](#view-specificationtreeview), [TradeStudyView](#view-tradestudyview)

**Definition**

```sysml
view def StakeholderNeedsView :> StandardViewDefinitions::GeneralView, SYSMODView {
    doc /* Product "Stakeholder Needs": the stakeholderNeeds of the Project, framed by the problemStatement
            * and traced to the projectStakeholders they come from.
            */
    attribute :>> name default "Stakeholder Needs";
    satisfy requirement rvp : RequirementsViewpoint;
    filter @SysML::ConcernUsage or @ExtendedConcernMetadata or @StakeholderMetadata;
    render Views::asElementTable;
}
```

**Example**

![StakeholderNeedsView example](examples/views/stakeholderNeedsView.svg)

_Illustrative example based on the Delivery Drone example model ([stakeholderNeedsView.svg](examples/views/stakeholderNeedsView.svg))._

<a id="view-systemideaview"></a>

### SystemIdeaView

Product "The System Idea": the systemIdeaContext and systemIdeaContextImpl of the Project that answer the problemStatement.

- **Name:** System Idea
- **Specializes:** [SystemContextView](#view-systemcontextview)

**Backward traceability**

- **SYSMOD steps:** —
- **Viewpoints:** [ProblemSolutionViewpoint](#viewpoint-problemsolutionviewpoint)
- **Concerns:** [ProblemSolutionPitch](#concern-problemsolutionpitch), [MissionGoalsAndMeasures](#concern-missiongoalsandmeasures)
- **Stakeholders:** [ProductManager](#stakeholder-productmanager), [Acquirer](#stakeholder-acquirer)
- **ISO 15288 processes:** [Business or Mission Analysis](#process-businessormissionanalysis), [Acquisition](#process-acquisition)

**Dependencies**

- **Shows artifacts:** `systemIdeaContext`, `systemIdeaContextImpl`
- **Created by:** `DescribeSystemIdea`
- **Builds on:** [ProblemStatementView](#view-problemstatementview) (`problemStatement`), [StakeholderNeedsView](#view-stakeholderneedsview) (`stakeholderNeeds`)
- **Information provided:** `systemIdeaArchitectureDescription`
- **Traces to:** [ProblemStatementView](#view-problemstatementview) (systemIdeaContextImpl satisfies problemStatement)
- **Input for:** [SystemObjectivesView](#view-systemobjectivesview), [SpecificationSystemView](#view-specificationsystemview), [UseCasesView](#view-usecasesview), [UseCaseFlowView](#view-usecaseflowview), [SystemRequirementsView](#view-systemrequirementsview), [SpecificationTreeView](#view-specificationtreeview), [TradeStudyView](#view-tradestudyview)

**Definition**

```sysml
view def SystemIdeaView :> SystemContextView {
    doc /* Product "The System Idea": the systemIdeaContext and systemIdeaContextImpl of the Project
            * that answer the problemStatement.
            */
    attribute :>> name default "System Idea";
    satisfy requirement psvp : ProblemSolutionViewpoint;
}
```

**Example**

![SystemIdeaView example](examples/views/systemIdeaView.svg)

_Illustrative example based on the Delivery Drone example model ([systemIdeaView.svg](examples/views/systemIdeaView.svg))._

<a id="view-systemobjectivesview"></a>

### SystemObjectivesView

Product "The System Idea": the systemObjectives of the Project, i.e., the measurable goals of the system idea that direct the development, with the projectOwner as stakeholder, the system idea as subject, and the stakeholderNeeds they frame.

- **Name:** System Objectives
- **Specializes:** `GeneralView`, [SYSMODView](#view-sysmodview)

**Backward traceability**

- **SYSMOD steps:** —
- **Viewpoints:** [ProblemSolutionViewpoint](#viewpoint-problemsolutionviewpoint)
- **Concerns:** [ProblemSolutionPitch](#concern-problemsolutionpitch), [MissionGoalsAndMeasures](#concern-missiongoalsandmeasures)
- **Stakeholders:** [ProductManager](#stakeholder-productmanager), [Acquirer](#stakeholder-acquirer)
- **ISO 15288 processes:** [Business or Mission Analysis](#process-businessormissionanalysis), [Acquisition](#process-acquisition)

**Dependencies**

- **Shows artifacts:** `systemObjectives`
- **Created by:** `DefineSystemObjectives`
- **Builds on:** [StakeholderNeedsView](#view-stakeholderneedsview) (`stakeholderNeeds`), [SystemIdeaView](#view-systemideaview) (`systemIdeaContext`)
- **Information provided:** `systemObjectivesDescription`
- **Traces to:** [StakeholderNeedsView](#view-stakeholderneedsview) (systemObjectives frames stakeholderNeeds), [SystemIdeaView](#view-systemideaview) (systemObjectives has its subject in systemIdeaContext)
- **Input for:** [SpecificationSystemView](#view-specificationsystemview), [UseCasesView](#view-usecasesview), [UseCaseFlowView](#view-usecaseflowview), [SystemRequirementsView](#view-systemrequirementsview), [SpecificationTreeView](#view-specificationtreeview)

**Definition**

```sysml
view def SystemObjectivesView :> StandardViewDefinitions::GeneralView, SYSMODView {
    doc /* Product "The System Idea": the systemObjectives of the Project, i.e., the measurable goals of the system idea
            * that direct the development, with the projectOwner as stakeholder, the system idea as subject,
            * and the stakeholderNeeds they frame.
            */
    attribute :>> name default "System Objectives";
    satisfy requirement psvp : ProblemSolutionViewpoint;
    filter @SysML::ConcernUsage;
    render Views::asTreeDiagram;
}
```

**Example**

![SystemObjectivesView example](examples/views/systemObjectivesView.svg)

_Illustrative example based on the Delivery Drone example model ([systemObjectivesView.svg](examples/views/systemObjectivesView.svg))._

<a id="view-specificationsystemview"></a>

### SpecificationSystemView

Product "The Specification System": the specificationContext of the Project that defines the system boundary with the actors, the system ports, and the actorSystemInterfaces.

- **Name:** Specification System
- **Specializes:** [SystemContextView](#view-systemcontextview)

**Backward traceability**

- **SYSMOD steps:** —
- **Viewpoints:** [InterfaceViewpoint](#viewpoint-interfaceviewpoint)
- **Concerns:** [InterfaceIntegration](#concern-interfaceintegration)
- **Stakeholders:** [IntegrationEngineer](#stakeholder-integrationengineer), [DesignEngineer](#stakeholder-designengineer)
- **ISO 15288 processes:** [Integration](#process-integration), [Design Definition](#process-designdefinition), [Implementation](#process-implementation)

**Dependencies**

- **Shows artifacts:** `specificationContext`, `specificationContextImpl`
- **Created by:** `SpecifySystem`
- **Builds on:** [StakeholderNeedsView](#view-stakeholderneedsview) (`stakeholderNeeds`), [SystemIdeaView](#view-systemideaview) (`systemIdeaContext`), [SystemObjectivesView](#view-systemobjectivesview) (`systemObjectives`), [TradeStudyView](#view-tradestudyview) (`systemObjectives`)
- **Information provided:** `specificationArchitectureDescription`, `useCaseDescriptions`, `systemRequirementsDescription`, `verificationArchitectureDescription`
- **Traces to:** [SystemIdeaView](#view-systemideaview) (specificationContext specializes systemIdeaContext; specificationContextImpl specializes systemIdeaContextImpl)
- **Input for:** [ProjectView](#view-projectview), [ArchitectureView](#view-architectureview), [ArchitectureAllocationView](#view-architectureallocationview), [SpecificationTreeView](#view-specificationtreeview), [VerificationAndValidationView](#view-verificationandvalidationview), [VerificationMatrixView](#view-verificationmatrixview), [TradeStudyView](#view-tradestudyview)

**Definition**

```sysml
view def SpecificationSystemView :> SystemContextView {
    doc /* Product "The Specification System": the specificationContext of the Project that defines
            * the system boundary with the actors, the system ports, and the actorSystemInterfaces.
            */
    attribute :>> name default "Specification System";
    satisfy requirement ivp : InterfaceViewpoint;
}
```

**Example**

![SpecificationSystemView example](examples/views/specificationSystemView.svg)

_Illustrative example based on the Delivery Drone example model ([specificationSystemView.svg](examples/views/specificationSystemView.svg))._

<a id="view-usecasesview"></a>

### UseCasesView

Product "Use Cases": the system use cases of the specificationContext with their actors and subject.

- **Name:** System Use Cases
- **Specializes:** `GeneralView`, [SYSMODView](#view-sysmodview)

**Backward traceability**

- **SYSMOD steps:** —
- **Viewpoints:** [UseCaseViewpoint](#viewpoint-usecaseviewpoint)
- **Concerns:** [SystemOperation](#concern-systemoperation)
- **Stakeholders:** [Operator](#stakeholder-operator)
- **ISO 15288 processes:** [Operation](#process-operation)

**Dependencies**

- **Shows artifacts:** `specificationContext.useCases`
- **Created by:** `SpecifySystem`
- **Builds on:** [StakeholderNeedsView](#view-stakeholderneedsview) (`stakeholderNeeds`), [SystemIdeaView](#view-systemideaview) (`systemIdeaContext`), [SystemObjectivesView](#view-systemobjectivesview) (`systemObjectives`), [TradeStudyView](#view-tradestudyview) (`systemObjectives`)
- **Information provided:** `specificationArchitectureDescription`, `useCaseDescriptions`, `systemRequirementsDescription`, `verificationArchitectureDescription`
- **Traces to:** [SystemIdeaView](#view-systemideaview) (specificationContext.useCases specializes systemIdeaContext)
- **Input for:** —

**Definition**

```sysml
view def UseCasesView :> StandardViewDefinitions::GeneralView, SYSMODView {
    doc /* Product "Use Cases": the system use cases of the specificationContext with their actors and subject. */
    attribute :>> name default "System Use Cases";
    satisfy requirement ucvp : UseCaseViewpoint;
    filter @SystemUseCaseMetadata or @SecondaryUseCaseMetadata or @SystemProcessMetadata or @ContinuousUseCaseMetadata
        or @SysML::UseCaseUsage or @system or @user or @externalSystem or @environmentalEffect;
    render Views::asTreeDiagram;
}
```

**Example**

![UseCasesView example](examples/views/useCasesView.svg)

_Illustrative example based on the Delivery Drone example model ([useCasesView.svg](examples/views/useCasesView.svg))._

<a id="view-usecaseflowview"></a>

### UseCaseFlowView

Product "Use Cases": the flow of a single system use case, step by step.

- **Name:** Use Case Flow
- **Specializes:** `ActionFlowView`, [SYSMODView](#view-sysmodview)

**Backward traceability**

- **SYSMOD steps:** —
- **Viewpoints:** [UseCaseViewpoint](#viewpoint-usecaseviewpoint)
- **Concerns:** [SystemOperation](#concern-systemoperation)
- **Stakeholders:** [Operator](#stakeholder-operator)
- **ISO 15288 processes:** [Operation](#process-operation)

**Dependencies**

- **Shows artifacts:** `specificationContext.useCases`
- **Created by:** `SpecifySystem`
- **Builds on:** [StakeholderNeedsView](#view-stakeholderneedsview) (`stakeholderNeeds`), [SystemIdeaView](#view-systemideaview) (`systemIdeaContext`), [SystemObjectivesView](#view-systemobjectivesview) (`systemObjectives`), [TradeStudyView](#view-tradestudyview) (`systemObjectives`)
- **Information provided:** `specificationArchitectureDescription`, `useCaseDescriptions`, `systemRequirementsDescription`, `verificationArchitectureDescription`
- **Traces to:** [SystemIdeaView](#view-systemideaview) (specificationContext.useCases specializes systemIdeaContext)
- **Input for:** —

**Definition**

```sysml
view def UseCaseFlowView :> StandardViewDefinitions::ActionFlowView, SYSMODView {
    doc /* Product "Use Cases": the flow of a single system use case, step by step. */
    attribute :>> name default "Use Case Flow";
    satisfy requirement ucvp : UseCaseViewpoint;
}
```

**Example**

![UseCaseFlowView example](examples/views/useCaseFlowView.svg)

_Illustrative example based on the Delivery Drone example model ([useCaseFlowView.svg](examples/views/useCaseFlowView.svg))._

<a id="view-systemrequirementsview"></a>

### SystemRequirementsView

Product "System Requirements": the systemRequirementSpecification of the Project with the projectOwner as stakeholder and the system requirements that frame the stakeholderNeeds.

- **Name:** System Requirements
- **Specializes:** `GridView`, [SYSMODView](#view-sysmodview)

**Backward traceability**

- **SYSMOD steps:** —
- **Viewpoints:** [RequirementsViewpoint](#viewpoint-requirementsviewpoint)
- **Concerns:** [StakeholderNeedsCoverage](#concern-stakeholderneedscoverage)
- **Stakeholders:** [RequirementsEngineer](#stakeholder-requirementsengineer), [ProductManager](#stakeholder-productmanager)
- **ISO 15288 processes:** [Stakeholder Needs and Requirements Definition](#process-stakeholderneedsandrequirementsdefinition), [System Requirements Definition](#process-systemrequirementsdefinition), [Business or Mission Analysis](#process-businessormissionanalysis)

**Dependencies**

- **Shows artifacts:** `systemRequirementSpecification`
- **Created by:** `SpecifySystem`
- **Builds on:** [StakeholderNeedsView](#view-stakeholderneedsview) (`stakeholderNeeds`), [SystemIdeaView](#view-systemideaview) (`systemIdeaContext`), [SystemObjectivesView](#view-systemobjectivesview) (`systemObjectives`), [TradeStudyView](#view-tradestudyview) (`systemObjectives`)
- **Information provided:** `specificationArchitectureDescription`, `useCaseDescriptions`, `systemRequirementsDescription`, `verificationArchitectureDescription`
- **Traces to:** [StakeholderNeedsView](#view-stakeholderneedsview) (systemRequirementSpecification frames stakeholderNeeds), [SpecificationSystemView](#view-specificationsystemview) (systemRequirementSpecification has its subject in specificationContextImpl)
- **Input for:** —

**Definition**

```sysml
view def SystemRequirementsView :> StandardViewDefinitions::GridView, SYSMODView {
    doc /* Product "System Requirements": the systemRequirementSpecification of the Project
            * with the projectOwner as stakeholder and the system requirements that frame the stakeholderNeeds.
            */
    attribute :>> name default "System Requirements";
    satisfy requirement rvp : RequirementsViewpoint;
    filter @ExtendedRequirementMetadata or @SysML::RequirementUsage;
    render Views::asElementTable;
}
```

**Example**

![SystemRequirementsView example](examples/views/systemRequirementsView.svg)

_Illustrative example based on the Delivery Drone example model ([systemRequirementsView.svg](examples/views/systemRequirementsView.svg))._

<a id="view-architectureview"></a>

### ArchitectureView

Products "Functional Architecture", "Logical Architecture", and "Product Architecture": the black box and white box contexts of a solution architecture of the Project as interconnection diagram, i.e., functionalContext and functionalContextImpl with the functional blocks, logicalContext and logicalContextImpl with the technology-independent building blocks, or productContext and productContextImpl with the concrete building blocks of the system. Also used for the white box brownfield context (product "Brownfield System"). ArchitectureAIView shows the same contexts as AI-generated architecture picture.

- **Name:** Architecture
- **Specializes:** `InterconnectionView`, [SYSMODView](#view-sysmodview)
- **Specialized by:** [ArchitectureAIView](#view-architectureaiview)

**Backward traceability**

- **SYSMOD steps:** —
- **Viewpoints:** [ArchitectureViewpoint](#viewpoint-architectureviewpoint)
- **Concerns:** [ProblemSolutionIntegration](#concern-problemsolutionintegration), [DesignConsistency](#concern-designconsistency)
- **Stakeholders:** [SystemArchitect](#stakeholder-systemarchitect), [DesignEngineer](#stakeholder-designengineer)
- **ISO 15288 processes:** [System Architecture Definition](#process-systemarchitecturedefinition), [Design Definition](#process-designdefinition), [Implementation](#process-implementation)

**Dependencies**

- **Shows artifacts:** `functionalContext`, `functionalContextImpl`, `logicalContext`, `logicalContextImpl`, `productContext`, `productContextImpl`
- **Created by:** `ModelSolutionArchitecture`, `IntegrateSubProjects`
- **Builds on:** [SpecificationSystemView](#view-specificationsystemview) (`specificationContext`), [ProjectView](#view-projectview) (`subProjects`), [SpecificationTreeView](#view-specificationtreeview) (`subProjects`)
- **Information provided:** `functionalArchitectureDescription`, `logicalArchitectureDescription`, `productArchitectureDescription`
- **Traces to:** [SpecificationSystemView](#view-specificationsystemview) (functionalContext specializes specificationContext; logicalContext specializes specificationContext; logicalContextImpl specializes specificationContextImpl; productContext specializes specificationContext; productContextImpl specializes specificationContextImpl), [SystemRequirementsView](#view-systemrequirementsview) (productContextImpl satisfies systemRequirementSpecification), [SpecificationTreeView](#view-specificationtreeview) (productContextImpl satisfies systemRequirementSpecification)
- **Input for:** [ProjectView](#view-projectview), [SpecificationTreeView](#view-specificationtreeview)

**Definition**

```sysml
view def ArchitectureView :> StandardViewDefinitions::InterconnectionView, SYSMODView {
    doc /* Products "Functional Architecture", "Logical Architecture", and "Product Architecture": the black box and white box
            * contexts of a solution architecture of the Project as interconnection diagram, i.e., functionalContext and
            * functionalContextImpl with the functional blocks, logicalContext and logicalContextImpl with the technology-independent
            * building blocks, or productContext and productContextImpl with the concrete building blocks of the system.
            * Also used for the white box brownfield context (product "Brownfield System"). ArchitectureAIView shows the same
            * contexts as AI-generated architecture picture.
            */
    attribute :>> name default "Architecture";
    satisfy requirement avp : ArchitectureViewpoint;
    filter @SystemContextMetadata or @system or @SysML::PartUsage or @SysML::PortUsage
        or @SysML::InterfaceUsage or @SysML::ConnectionUsage;
    filter not (@KerML::Element::isLibraryElement);
    render Views::asInterconnectionDiagram;
}
```

**Example**

![ArchitectureView example](examples/views/functionalArchitectureView.svg)

_Illustrative example based on the Delivery Drone example model ([functionalArchitectureView.svg](examples/views/functionalArchitectureView.svg))._

![ArchitectureView example](examples/views/logicalArchitectureView.svg)

_Illustrative example based on the Delivery Drone example model ([logicalArchitectureView.svg](examples/views/logicalArchitectureView.svg))._

![ArchitectureView example](examples/views/productArchitectureView.svg)

_Illustrative example based on the Delivery Drone example model ([productArchitectureView.svg](examples/views/productArchitectureView.svg))._

<a id="view-architectureaiview"></a>

### ArchitectureAIView

Products "Brownfield System", "Functional Architecture", "Logical Architecture", and "Product Architecture" as an AI-generated architecture picture for readers who do not read SysML, e.g., the project owner, managers, suppliers, or new team members: the system with its building blocks, the actors around it, and what flows between them. It specializes ArchitectureView and replaces the interconnection diagram by the AI rendering asArchitecturePicture.

- **Name:** Architecture Picture
- **Specializes:** [ArchitectureView](#view-architectureview)

**Backward traceability**

- **SYSMOD steps:** —
- **Viewpoints:** [ArchitectureViewpoint](#viewpoint-architectureviewpoint) (inherited)
- **Concerns:** [ProblemSolutionIntegration](#concern-problemsolutionintegration), [DesignConsistency](#concern-designconsistency)
- **Stakeholders:** [SystemArchitect](#stakeholder-systemarchitect), [DesignEngineer](#stakeholder-designengineer)
- **ISO 15288 processes:** [System Architecture Definition](#process-systemarchitecturedefinition), [Design Definition](#process-designdefinition), [Implementation](#process-implementation)

**Dependencies**

- **Shows artifacts:** `functionalContext`, `functionalContextImpl`, `logicalContext`, `logicalContextImpl`, `productContext`, `productContextImpl` (inherited)
- **Created by:** `ModelSolutionArchitecture`, `IntegrateSubProjects`
- **Builds on:** [SpecificationSystemView](#view-specificationsystemview) (`specificationContext`), [ProjectView](#view-projectview) (`subProjects`), [SpecificationTreeView](#view-specificationtreeview) (`subProjects`)
- **Information provided:** `functionalArchitectureDescription`, `logicalArchitectureDescription`, `productArchitectureDescription`
- **Traces to:** [SpecificationSystemView](#view-specificationsystemview) (functionalContext specializes specificationContext; logicalContext specializes specificationContext; logicalContextImpl specializes specificationContextImpl; productContext specializes specificationContext; productContextImpl specializes specificationContextImpl), [SystemRequirementsView](#view-systemrequirementsview) (productContextImpl satisfies systemRequirementSpecification), [SpecificationTreeView](#view-specificationtreeview) (productContextImpl satisfies systemRequirementSpecification)
- **Input for:** —

**Definition**

```sysml
view def ArchitectureAIView :> ArchitectureView {
    doc /* Products "Brownfield System", "Functional Architecture", "Logical Architecture", and "Product Architecture" as an
            * AI-generated architecture picture for readers who do not read SysML, e.g., the project owner, managers, suppliers,
            * or new team members: the system with its building blocks, the actors around it, and what flows between them.
            * It specializes ArchitectureView and replaces the interconnection diagram by the AI rendering asArchitecturePicture.
            */
    attribute :>> name default "Architecture Picture";
    render asArchitecturePicture;
}
```

Rendering `asArchitecturePicture`: AI rendering that turns the exposed black box and white box contexts of an architecture into a readable block picture in everyday language. The create_prompt defines the structure: the system as a large container in the center, its building blocks inside as boxes with icons that match their kind, the actors outside as people or device icons, and labeled arrows for what flows between them, with a legend and a one-sentence caption.

```sysml
rendering asArchitecturePicture : AIRendering :> Views::renderings {
    doc /* AI rendering that turns the exposed black box and white box contexts of an architecture into a readable block
            * picture in everyday language. The create_prompt defines the structure: the system as a large container in the
            * center, its building blocks inside as boxes with icons that match their kind, the actors outside as people or
            * device icons, and labeled arrows for what flows between them, with a legend and a one-sentence caption.
            */
    :>> create_prompt = "Create a clear, attractive one-page architecture picture of the exposed system context for readers who do not know SysML. Draw the system of interest as a large rounded container in the center with its name in everyday words (e.g., 'Your System' instead of 'yourSystemProductSystem'). If a white box context is exposed, show its building blocks inside the container as rounded boxes, each with a simple icon that matches its kind (e.g., power supply, actuator, sensor, computer, software, radio) and a short label; group closely related blocks and nest sub-blocks only one level deep. If only a black box context is exposed, show the system as one closed box. Place the actors outside the container: people as person icons, other systems and the environment as device or landscape icons. Draw the connections as arrows labeled with what flows in plain words (e.g., 'power', 'commands', 'data', 'material'), with the arrow direction of the flow; draw a connection that crosses the system boundary to the building block that handles it. Use one calm color per kind of element (system, building blocks, actors) and explain the colors and icons in a small legend. If the context belongs to an existing (brownfield) system, title the picture 'Today: <system>'; otherwise name the kind of architecture in the title, e.g., 'Functional architecture of <system>', 'Logical architecture of <system>', or 'Product architecture of <system>'. Use no SysML notation, no stereotypes, no multiplicities, and no technical identifiers; add a one-sentence caption that explains what the picture shows.";
}
```

**Example**

![ArchitectureAIView example](examples/views/brownfieldArchitectureAIView.svg)

_Illustrative example based on the Delivery Drone example model ([brownfieldArchitectureAIView.svg](examples/views/brownfieldArchitectureAIView.svg))._

![ArchitectureAIView example](examples/views/functionalArchitectureAIView.svg)

_Illustrative example based on the Delivery Drone example model ([functionalArchitectureAIView.svg](examples/views/functionalArchitectureAIView.svg))._

![ArchitectureAIView example](examples/views/logicalArchitectureAIView.svg)

_Illustrative example based on the Delivery Drone example model ([logicalArchitectureAIView.svg](examples/views/logicalArchitectureAIView.svg))._

![ArchitectureAIView example](examples/views/productArchitectureAIView.svg)

_Illustrative example based on the Delivery Drone example model ([productArchitectureAIView.svg](examples/views/productArchitectureAIView.svg))._

<a id="view-architectureallocationview"></a>

### ArchitectureAllocationView

Products "Logical Architecture" and "Product Architecture": the allocations between the solution architectures as table, functional2logical and functionalImpl2logicalImpl from the functional to the logical architecture, logical2product and logicalImpl2productImpl from the logical to the product architecture.

- **Name:** Architecture Allocations
- **Specializes:** `GridView`, [SYSMODView](#view-sysmodview)

**Backward traceability**

- **SYSMOD steps:** —
- **Viewpoints:** [ArchitectureViewpoint](#viewpoint-architectureviewpoint)
- **Concerns:** [ProblemSolutionIntegration](#concern-problemsolutionintegration), [DesignConsistency](#concern-designconsistency)
- **Stakeholders:** [SystemArchitect](#stakeholder-systemarchitect), [DesignEngineer](#stakeholder-designengineer)
- **ISO 15288 processes:** [System Architecture Definition](#process-systemarchitecturedefinition), [Design Definition](#process-designdefinition), [Implementation](#process-implementation)

**Dependencies**

- **Shows artifacts:** `functional2logical`, `logical2product`, `functionalImpl2logicalImpl`, `logicalImpl2productImpl`
- **Created by:** `ModelSolutionArchitecture`
- **Builds on:** [SpecificationSystemView](#view-specificationsystemview) (`specificationContext`)
- **Information provided:** `functionalArchitectureDescription`, `logicalArchitectureDescription`, `productArchitectureDescription`
- **Traces to:** [ArchitectureView](#view-architectureview) (functional2logical allocates functionalContext; functional2logical allocates to logicalContext; logical2product allocates logicalContext; logical2product allocates to productContext; functionalImpl2logicalImpl allocates functionalContextImpl; functionalImpl2logicalImpl allocates to logicalContextImpl; logicalImpl2productImpl allocates logicalContextImpl; logicalImpl2productImpl allocates to productContextImpl)
- **Input for:** —

**Definition**

```sysml
view def ArchitectureAllocationView :> StandardViewDefinitions::GridView, SYSMODView {
    doc /* Products "Logical Architecture" and "Product Architecture": the allocations between the solution architectures as table, functional2logical and functionalImpl2logicalImpl from the functional to the logical architecture, logical2product and logicalImpl2productImpl from the logical to the product architecture. */
    attribute :>> name default "Architecture Allocations";
    satisfy requirement avp : ArchitectureViewpoint;
    filter @SysML::AllocationUsage or @SystemContextMetadata;
    render Views::asElementTable;
}
```

**Example**

![ArchitectureAllocationView example](examples/views/architectureAllocationView.svg)

_Illustrative example based on the Delivery Drone example model ([architectureAllocationView.svg](examples/views/architectureAllocationView.svg))._

<a id="view-specificationtreeview"></a>

### SpecificationTreeView

Product "Sub-Projects": the specification tree of the exposed Project, i.e., the Project and its subProjects (recursively), the building block that each subProject develops, the systemRequirementSpecification of each level, the handoverRequirements of each subProject, and the requirementFlowDowns (#derivation) from the parent requirements to them.

- **Name:** Specification Tree
- **Specializes:** `GeneralView`, [SYSMODView](#view-sysmodview)

**Backward traceability**

- **SYSMOD steps:** —
- **Viewpoints:** [SpecificationTreeViewpoint](#viewpoint-specificationtreeviewpoint)
- **Concerns:** [ProblemSolutionIntegration](#concern-problemsolutionintegration), [ContractualAgreement](#concern-contractualagreement)
- **Stakeholders:** [SystemArchitect](#stakeholder-systemarchitect), [Acquirer](#stakeholder-acquirer), [Supplier](#stakeholder-supplier)
- **ISO 15288 processes:** [System Architecture Definition](#process-systemarchitecturedefinition), [Acquisition](#process-acquisition), [Supply](#process-supply)

**Dependencies**

- **Shows artifacts:** `subProjects`, `subProjects.handoverRequirements`, `systemRequirementSpecification`, `requirementFlowDowns`
- **Created by:** `ModelSubProject`, `SpecifySystem`
- **Builds on:** [ProblemStatementView](#view-problemstatementview) (`problemStatement`), [SpecificationSystemView](#view-specificationsystemview) (`specificationContext`), [ArchitectureView](#view-architectureview) (`productContext`), [StakeholderNeedsView](#view-stakeholderneedsview) (`stakeholderNeeds`), [SystemIdeaView](#view-systemideaview) (`systemIdeaContext`), [SystemObjectivesView](#view-systemobjectivesview) (`systemObjectives`), [TradeStudyView](#view-tradestudyview) (`systemObjectives`)
- **Information provided:** `verificationSpecification`, `specificationArchitectureDescription`, `useCaseDescriptions`, `systemRequirementsDescription`, `verificationArchitectureDescription`
- **Traces to:** [StakeholderNeedsView](#view-stakeholderneedsview) (systemRequirementSpecification frames stakeholderNeeds), [SpecificationSystemView](#view-specificationsystemview) (systemRequirementSpecification has its subject in specificationContextImpl)
- **Input for:** [ArchitectureView](#view-architectureview)

**Definition**

```sysml
view def SpecificationTreeView :> StandardViewDefinitions::GeneralView, SYSMODView {
    doc /* Product "Sub-Projects": the specification tree of the exposed Project, i.e., the Project and its subProjects (recursively),
            * the building block that each subProject develops, the systemRequirementSpecification of each level,
            * the handoverRequirements of each subProject, and the requirementFlowDowns (#derivation) from the parent requirements to them.
            */
    attribute :>> name default "Specification Tree";
    satisfy requirement stvp : SpecificationTreeViewpoint;
    filter @ProjectMetadata or @SysML::RequirementUsage or @ExtendedRequirementMetadata or @RequirementDerivation::DerivationMetadata;
    render Views::asTreeDiagram;
}
```

**Example**

![SpecificationTreeView example](examples/views/specificationTreeView.svg)

_Illustrative example based on the Delivery Drone example model ([specificationTreeView.svg](examples/views/specificationTreeView.svg))._

<a id="view-verificationandvalidationview"></a>

### VerificationAndValidationView

Product "Verification and Validation": the verificationCases of the verificationContext of the Project with the system under verification and the system requirements, stakeholder needs, and problem statement they verify and validate.

- **Name:** Verification and Validation
- **Specializes:** `GeneralView`, [SYSMODView](#view-sysmodview)

**Backward traceability**

- **SYSMOD steps:** —
- **Viewpoints:** [VerificationViewpoint](#viewpoint-verificationviewpoint), [ValidationViewpoint](#viewpoint-validationviewpoint)
- **Concerns:** [VerificationCoverage](#concern-verificationcoverage), [OperationalSuitability](#concern-operationalsuitability)
- **Stakeholders:** [VerificationEngineer](#stakeholder-verificationengineer), [RequirementsEngineer](#stakeholder-requirementsengineer), [ValidationEngineer](#stakeholder-validationengineer), [Operator](#stakeholder-operator), [Acquirer](#stakeholder-acquirer)
- **ISO 15288 processes:** [Verification](#process-verification), [Stakeholder Needs and Requirements Definition](#process-stakeholderneedsandrequirementsdefinition), [System Requirements Definition](#process-systemrequirementsdefinition), [Validation](#process-validation), [Operation](#process-operation), [Acquisition](#process-acquisition)

**Dependencies**

- **Shows artifacts:** `verificationContext.verificationCases`
- **Created by:** `SpecifyVerificationContext`
- **Builds on:** [SpecificationSystemView](#view-specificationsystemview) (`specificationContext`)
- **Information provided:** —
- **Traces to:** [SpecificationSystemView](#view-specificationsystemview) (verificationContext.verificationCases specializes specificationContext)
- **Input for:** —

**Definition**

```sysml
view def VerificationAndValidationView :> StandardViewDefinitions::GeneralView, SYSMODView {
    doc /* Product "Verification and Validation": the verificationCases of the verificationContext of the Project with the system under verification
            * and the system requirements, stakeholder needs, and problem statement they verify and validate.
            */
    attribute :>> name default "Verification and Validation";
    satisfy requirement vvp : VerificationViewpoint;
    satisfy requirement valvp : ValidationViewpoint;
    filter @SysML::VerificationCaseUsage or @SysML::VerificationCaseDefinition
        or @SysML::RequirementUsage or @ExtendedRequirementMetadata;
    render Views::asTreeDiagram;
}
```

**Example**

![VerificationAndValidationView example](examples/views/verificationAndValidationView.svg)

_Illustrative example based on the Delivery Drone example model ([verificationAndValidationView.svg](examples/views/verificationAndValidationView.svg))._

<a id="view-verificationmatrixview"></a>

### VerificationMatrixView

Product "Verification and Validation": matrix of the system requirements and the verification cases that verify them. It shows the verificationCases of the verificationContext, so that the verification coverage can be reviewed while the system is specified, and again once they are bound to the system under verification.

- **Name:** Verification Matrix
- **Specializes:** `GridView`, [SYSMODView](#view-sysmodview)

**Backward traceability**

- **SYSMOD steps:** —
- **Viewpoints:** [VerificationViewpoint](#viewpoint-verificationviewpoint)
- **Concerns:** [VerificationCoverage](#concern-verificationcoverage)
- **Stakeholders:** [VerificationEngineer](#stakeholder-verificationengineer), [RequirementsEngineer](#stakeholder-requirementsengineer)
- **ISO 15288 processes:** [Verification](#process-verification), [Stakeholder Needs and Requirements Definition](#process-stakeholderneedsandrequirementsdefinition), [System Requirements Definition](#process-systemrequirementsdefinition)

**Dependencies**

- **Shows artifacts:** `verificationContext.verificationCases`
- **Created by:** `SpecifyVerificationContext`
- **Builds on:** [SpecificationSystemView](#view-specificationsystemview) (`specificationContext`)
- **Information provided:** —
- **Traces to:** [SpecificationSystemView](#view-specificationsystemview) (verificationContext.verificationCases specializes specificationContext)
- **Input for:** —

**Definition**

```sysml
view def VerificationMatrixView :> StandardViewDefinitions::GridView, SYSMODView {
    doc /* Product "Verification and Validation": matrix of the system requirements and the verification cases that verify them.
            * It shows the verificationCases of the verificationContext, so that the verification coverage can be reviewed while the
            * system is specified, and again once they are bound to the system under verification.
            */
    attribute :>> name default "Verification Matrix";
    satisfy requirement vvp : VerificationViewpoint;
    filter @SysML::VerificationCaseUsage or @SysML::RequirementUsage or @ExtendedRequirementMetadata;
    render Views::asElementTable;
}
```

**Example**

![VerificationMatrixView example](examples/views/verificationMatrixView.svg)

_Illustrative example based on the Delivery Drone example model ([verificationMatrixView.svg](examples/views/verificationMatrixView.svg))._

<a id="view-tradestudyview"></a>

### TradeStudyView

Product "Trade Studies": a trade study of the Project as a decision matrix with the alternatives (the variants of a variation usage) as rows, the criteria (systemObjectives) with their weights as columns, the scores of the assessments as cells, the evaluation of each alternative, and the selected alternative.

- **Name:** Trade Study
- **Specializes:** `GridView`, [SYSMODView](#view-sysmodview)

**Backward traceability**

- **SYSMOD steps:** —
- **Viewpoints:** [TradeOffViewpoint](#viewpoint-tradeoffviewpoint)
- **Concerns:** [TradeOffDecision](#concern-tradeoffdecision)
- **Stakeholders:** [SystemAnalyst](#stakeholder-systemanalyst), [SystemArchitect](#stakeholder-systemarchitect)
- **ISO 15288 processes:** [System Analysis](#process-systemanalysis), [System Architecture Definition](#process-systemarchitecturedefinition)

**Dependencies**

- **Shows artifacts:** `tradeStudies`, `systemObjectives`
- **Created by:** `SpecifyTradeStudy`, `DefineSystemObjectives`
- **Builds on:** [SpecificationSystemView](#view-specificationsystemview) (`specificationContext`), [StakeholderNeedsView](#view-stakeholderneedsview) (`stakeholderNeeds`), [SystemIdeaView](#view-systemideaview) (`systemIdeaContext`)
- **Information provided:** `decisionSituation`, `systemObjectivesDescription`
- **Traces to:** [StakeholderNeedsView](#view-stakeholderneedsview) (systemObjectives frames stakeholderNeeds), [SystemIdeaView](#view-systemideaview) (systemObjectives has its subject in systemIdeaContext)
- **Input for:** [SpecificationSystemView](#view-specificationsystemview), [UseCasesView](#view-usecasesview), [UseCaseFlowView](#view-usecaseflowview), [SystemRequirementsView](#view-systemrequirementsview), [SpecificationTreeView](#view-specificationtreeview)

**Definition**

```sysml
view def TradeStudyView :> StandardViewDefinitions::GridView, SYSMODView {
    doc /* Product "Trade Studies": a trade study of the Project as a decision matrix with the alternatives (the variants of a variation usage)
            * as rows, the criteria (systemObjectives) with their weights as columns, the scores of the assessments as cells,
            * the evaluation of each alternative, and the selected alternative.
            */
    attribute :>> name default "Trade Study";
    satisfy requirement tovp : TradeOffViewpoint;
    filter @SysML::AnalysisCaseUsage or @SysML::ReferenceUsage or @SysML::ConcernUsage or @SysML::AttributeUsage;
    render Views::asElementTable;
}
```

**Example**

![TradeStudyView example](examples/views/tradeStudyView.svg)

_Illustrative example based on the Delivery Drone example model ([tradeStudyView.svg](examples/views/tradeStudyView.svg))._

<a id="view-aiusecaseview"></a>

### AIUseCaseView

Classical use case view. Shows the use case definitions exposed by the view, together with their subjects and actors, as an AI-generated diagram.

- **Name:** Use Case Picture
- **Specializes:** [SYSMODView](#view-sysmodview)

**Backward traceability**

- **SYSMOD steps:** —
- **Viewpoints:** —
- **Concerns:** —
- **Stakeholders:** —
- **ISO 15288 processes:** —

**Dependencies**

_Not tied to Project artifacts; the view shows whatever a project exposes, e.g., a use case package._

**Definition**

```sysml
view def AIUseCaseView :> SYSMODView {
    doc /* Classical use case view. Shows the use case definitions exposed by the view,
        * together with their subjects and actors, as an AI-generated diagram.
        */
    attribute :>> name default "Use Case Picture";
    filter @SysML::UseCaseDefinition;
    render asAIGenerated {
        doc /* Renders the view with AI, using a traditional use case notation. */
        :>> create_prompt = "Create a classical use case view showing the use cases exposed and filtered of the view in a traditional use case representation with stick figures for the actors, ellipse for the use case, and a boundary box around the use case for the subject.";
    }
}
```

Rendering `asAIGenerated`: Default AI rendering. Views redefine its create_prompt to describe their specific notation.

```sysml
rendering asAIGenerated : AIRendering[1] :> Views::renderings {
    doc /* Default AI rendering. Views redefine its create_prompt to describe their specific notation. */
}
```

**Example**

![AIUseCaseView example](examples/views/useCaseView.svg)

_Illustrative example based on the Delivery Drone example model ([useCaseView.svg](examples/views/useCaseView.svg))._

<a id="view-aiusecase4managersview"></a>

### AIUseCase4ManagersView

Management summary view. Shows the use case definitions exposed by the view as a single AI-generated slide for managers who do not read SysML.

- **Name:** Use Cases for Managers
- **Specializes:** [SYSMODView](#view-sysmodview)

**Backward traceability**

- **SYSMOD steps:** —
- **Viewpoints:** —
- **Concerns:** —
- **Stakeholders:** —
- **ISO 15288 processes:** —

**Dependencies**

_Not tied to Project artifacts; the view shows whatever a project exposes, e.g., a use case package._

**Definition**

```sysml
view def AIUseCase4ManagersView :> SYSMODView {
    doc /* Management summary view. Shows the use case definitions exposed by the view
        * as a single AI-generated slide for managers who do not read SysML.
        */
    attribute :>> name default "Use Cases for Managers";
    filter @SysML::UseCaseDefinition;
    render as4Managers;
}
```

Rendering `as4Managers`: AI rendering that summarizes the exposed and filtered information as a single slide for managers.

```sysml
rendering as4Managers : AIRendering[1] :> Views::renderings {
    doc /* AI rendering that summarizes the exposed and filtered information as a single slide for managers. */
    :>> create_prompt = "Create a single slide that presents the exposed and filtered information from the view, summarizing it concisely for managers: What does this mean, and how can we use it to make decisions? Assume that the managers cannot read SysML.";
}
```

**Example**

![AIUseCase4ManagersView example](examples/views/useCaseManagerView.svg)

_Illustrative example based on the Delivery Drone example model ([useCaseManagerView.svg](examples/views/useCaseManagerView.svg))._

## 6. View Dependencies

The dependencies between the views are the correspondences of the SYSMOD architecture description framework in the sense of ISO/IEC/IEEE 42010. They are not maintained by hand but derived from the library:

- Each view definition names the Project features, i.e., the artifacts, that a conforming view shows (`#viewedArtifact` dependencies in [SYSMODMethodology.sysml](SYSMODMethodology.sysml)).
- **Builds on:** the SYSMOD step that creates the artifacts of a view reads artifacts that earlier steps created (the inputs of the step or of its nested action in `SYSMODMethodology`). The view builds on the views showing these artifacts.
- **Traces to:** the Project relates its artifacts by model relationships, e.g., the specification context specializes the system idea context, the system requirements frame the stakeholder needs, and the product system satisfies the system requirements (`SYSMOD::Project`).
- **Information provided:** step inputs that no step creates, e.g., the problem statement text or a description of the existing architecture, given by a human or an AI assistant. Views with such inputs and without a *builds on* dependency are entry points.

A dependency states which content builds on which other content. It does not require the other view to be complete: SYSMOD lets you start with partial content, e.g., describe the system idea before all stakeholder needs are elaborated, and revise earlier content when later steps reveal gaps. Following the dependencies keeps the content consistent and traceable; the default order is given by the SYSMOD process steps, and changes ripple along the *input for* direction.

```mermaid
flowchart TB
    subgraph SetupProject["Setup Project"]
        ProjectView[ProjectView]
    end
    subgraph DescribeProblemStatement["Describe Problem Statement"]
        ProblemStatementView[ProblemStatementView]
    end
    subgraph IdentifyStakeholders["Identify Stakeholders"]
        StakeholdersView[StakeholdersView]
    end
    subgraph IdentifyStakeholderNeeds["Identify Stakeholder Needs"]
        StakeholderNeedsView[StakeholderNeedsView]
    end
    subgraph DescribeSystemIdea["Describe System Idea"]
        SystemIdeaView[SystemIdeaView]
    end
    subgraph DefineSystemObjectives["Define System Objectives"]
        SystemObjectivesView[SystemObjectivesView]
    end
    subgraph SpecifySystem["Specify System"]
        SpecificationSystemView[SpecificationSystemView]
        UseCasesView[UseCasesView]
        UseCaseFlowView[UseCaseFlowView]
        SystemRequirementsView[SystemRequirementsView]
    end
    subgraph ModelSolutionArchitecture["Model Solution Architecture"]
        ArchitectureView[ArchitectureView]
        ArchitectureAllocationView[ArchitectureAllocationView]
    end
    subgraph ModelSubProject["Model Sub Project"]
        SpecificationTreeView[SpecificationTreeView]
    end
    subgraph SpecifyVerificationContext["Specify Verification Context"]
        VerificationAndValidationView[VerificationAndValidationView]
        VerificationMatrixView[VerificationMatrixView]
    end
    subgraph SpecifyTradeStudy["Specify Trade Study"]
        TradeStudyView[TradeStudyView]
    end
    ProblemStatementView --> ProjectView
    SpecificationSystemView --> ProjectView
    ArchitectureView --> ProjectView
    ProjectView --> ProblemStatementView
    ProblemStatementView --> StakeholdersView
    ProblemStatementView --> StakeholderNeedsView
    StakeholdersView --> StakeholderNeedsView
    ProblemStatementView --> SystemIdeaView
    StakeholderNeedsView --> SystemIdeaView
    StakeholderNeedsView --> SystemObjectivesView
    SystemIdeaView --> SystemObjectivesView
    StakeholderNeedsView --> SpecificationSystemView
    SystemIdeaView --> SpecificationSystemView
    SystemObjectivesView --> SpecificationSystemView
    TradeStudyView --> SpecificationSystemView
    StakeholderNeedsView --> UseCasesView
    SystemIdeaView --> UseCasesView
    SystemObjectivesView --> UseCasesView
    TradeStudyView --> UseCasesView
    StakeholderNeedsView --> UseCaseFlowView
    SystemIdeaView --> UseCaseFlowView
    SystemObjectivesView --> UseCaseFlowView
    TradeStudyView --> UseCaseFlowView
    StakeholderNeedsView --> SystemRequirementsView
    SystemIdeaView --> SystemRequirementsView
    SystemObjectivesView --> SystemRequirementsView
    TradeStudyView --> SystemRequirementsView
    SpecificationSystemView --> ArchitectureView
    ProjectView --> ArchitectureView
    SpecificationTreeView --> ArchitectureView
    SpecificationSystemView --> ArchitectureAllocationView
    ProblemStatementView --> SpecificationTreeView
    SpecificationSystemView --> SpecificationTreeView
    ArchitectureView --> SpecificationTreeView
    StakeholderNeedsView --> SpecificationTreeView
    SystemIdeaView --> SpecificationTreeView
    SystemObjectivesView --> SpecificationTreeView
    TradeStudyView --> SpecificationTreeView
    SpecificationSystemView --> VerificationAndValidationView
    SpecificationSystemView --> VerificationMatrixView
    SpecificationSystemView --> TradeStudyView
    StakeholderNeedsView --> TradeStudyView
    SystemIdeaView --> TradeStudyView
    ProjectView -.-> StakeholdersView
    SystemRequirementsView -.-> SpecificationSystemView
    ArchitectureView -.-> SystemRequirementsView
    ArchitectureAllocationView -.-> ArchitectureView
```

_Solid arrow: the target view builds on the source view. Dotted arrow: the source view traces to the target view by a model relationship only. Grouped by the SYSMOD step creating the content; views that inherit their artifacts, e.g., the AI views, are not shown and have the dependencies of their general view._

| View | Shows artifacts | Created by | Builds on | Information provided | Traces to | Input for |
|---|---|---|---|---|---|---|
| [ProjectView](#view-projectview) | `Project`, `purpose`, `scope`, `projectOwner`, `subProjects` | `SetupProject`, `ModelSubProject` | [ProblemStatementView](#view-problemstatementview), [SpecificationSystemView](#view-specificationsystemview), [ArchitectureView](#view-architectureview) | `projectDescription`, `verificationSpecification` | [StakeholdersView](#view-stakeholdersview) | [ProblemStatementView](#view-problemstatementview), [ArchitectureView](#view-architectureview) |
| [ProjectAIView](#view-projectaiview) | `Project`, `purpose`, `scope`, `projectOwner`, `subProjects` | `SetupProject`, `ModelSubProject` | [ProblemStatementView](#view-problemstatementview), [SpecificationSystemView](#view-specificationsystemview), [ArchitectureView](#view-architectureview) | `projectDescription`, `verificationSpecification` | [StakeholdersView](#view-stakeholdersview) | — |
| [SYSMODMapView](#view-sysmodmapview) | `Project`, `purpose`, `scope`, `projectOwner`, `subProjects` | `SetupProject`, `ModelSubProject` | [ProblemStatementView](#view-problemstatementview), [SpecificationSystemView](#view-specificationsystemview), [ArchitectureView](#view-architectureview) | `projectDescription`, `verificationSpecification` | [StakeholdersView](#view-stakeholdersview) | — |
| [ProblemStatementView](#view-problemstatementview) | `problemStatement` | `DescribeProblemStatement` | [ProjectView](#view-projectview) | `problemStatementDescription` | — | [ProjectView](#view-projectview), [StakeholdersView](#view-stakeholdersview), [StakeholderNeedsView](#view-stakeholderneedsview), [SystemIdeaView](#view-systemideaview), [SpecificationTreeView](#view-specificationtreeview) |
| [ProblemStatementAIView](#view-problemstatementaiview) | `problemStatement` | `DescribeProblemStatement` | [ProjectView](#view-projectview) | `problemStatementDescription` | — | — |
| [StakeholdersView](#view-stakeholdersview) | `projectStakeholders` | `IdentifyStakeholders` | [ProblemStatementView](#view-problemstatementview) | `stakeholdersDescription` | — | [StakeholderNeedsView](#view-stakeholderneedsview) |
| [StakeholderNeedsView](#view-stakeholderneedsview) | `stakeholderNeeds` | `IdentifyStakeholderNeeds` | [ProblemStatementView](#view-problemstatementview), [StakeholdersView](#view-stakeholdersview) | `stakeholderNeedsDescription` | [ProblemStatementView](#view-problemstatementview) | [SystemIdeaView](#view-systemideaview), [SystemObjectivesView](#view-systemobjectivesview), [SpecificationSystemView](#view-specificationsystemview), [UseCasesView](#view-usecasesview), [UseCaseFlowView](#view-usecaseflowview), [SystemRequirementsView](#view-systemrequirementsview), [SpecificationTreeView](#view-specificationtreeview), [TradeStudyView](#view-tradestudyview) |
| [SystemIdeaView](#view-systemideaview) | `systemIdeaContext`, `systemIdeaContextImpl` | `DescribeSystemIdea` | [ProblemStatementView](#view-problemstatementview), [StakeholderNeedsView](#view-stakeholderneedsview) | `systemIdeaArchitectureDescription` | [ProblemStatementView](#view-problemstatementview) | [SystemObjectivesView](#view-systemobjectivesview), [SpecificationSystemView](#view-specificationsystemview), [UseCasesView](#view-usecasesview), [UseCaseFlowView](#view-usecaseflowview), [SystemRequirementsView](#view-systemrequirementsview), [SpecificationTreeView](#view-specificationtreeview), [TradeStudyView](#view-tradestudyview) |
| [SystemObjectivesView](#view-systemobjectivesview) | `systemObjectives` | `DefineSystemObjectives` | [StakeholderNeedsView](#view-stakeholderneedsview), [SystemIdeaView](#view-systemideaview) | `systemObjectivesDescription` | [StakeholderNeedsView](#view-stakeholderneedsview), [SystemIdeaView](#view-systemideaview) | [SpecificationSystemView](#view-specificationsystemview), [UseCasesView](#view-usecasesview), [UseCaseFlowView](#view-usecaseflowview), [SystemRequirementsView](#view-systemrequirementsview), [SpecificationTreeView](#view-specificationtreeview) |
| [SpecificationSystemView](#view-specificationsystemview) | `specificationContext`, `specificationContextImpl` | `SpecifySystem` | [StakeholderNeedsView](#view-stakeholderneedsview), [SystemIdeaView](#view-systemideaview), [SystemObjectivesView](#view-systemobjectivesview), [TradeStudyView](#view-tradestudyview) | `specificationArchitectureDescription`, `useCaseDescriptions`, `systemRequirementsDescription`, `verificationArchitectureDescription` | [SystemIdeaView](#view-systemideaview) | [ProjectView](#view-projectview), [ArchitectureView](#view-architectureview), [ArchitectureAllocationView](#view-architectureallocationview), [SpecificationTreeView](#view-specificationtreeview), [VerificationAndValidationView](#view-verificationandvalidationview), [VerificationMatrixView](#view-verificationmatrixview), [TradeStudyView](#view-tradestudyview) |
| [UseCasesView](#view-usecasesview) | `specificationContext.useCases` | `SpecifySystem` | [StakeholderNeedsView](#view-stakeholderneedsview), [SystemIdeaView](#view-systemideaview), [SystemObjectivesView](#view-systemobjectivesview), [TradeStudyView](#view-tradestudyview) | `specificationArchitectureDescription`, `useCaseDescriptions`, `systemRequirementsDescription`, `verificationArchitectureDescription` | [SystemIdeaView](#view-systemideaview) | — |
| [UseCaseFlowView](#view-usecaseflowview) | `specificationContext.useCases` | `SpecifySystem` | [StakeholderNeedsView](#view-stakeholderneedsview), [SystemIdeaView](#view-systemideaview), [SystemObjectivesView](#view-systemobjectivesview), [TradeStudyView](#view-tradestudyview) | `specificationArchitectureDescription`, `useCaseDescriptions`, `systemRequirementsDescription`, `verificationArchitectureDescription` | [SystemIdeaView](#view-systemideaview) | — |
| [SystemRequirementsView](#view-systemrequirementsview) | `systemRequirementSpecification` | `SpecifySystem` | [StakeholderNeedsView](#view-stakeholderneedsview), [SystemIdeaView](#view-systemideaview), [SystemObjectivesView](#view-systemobjectivesview), [TradeStudyView](#view-tradestudyview) | `specificationArchitectureDescription`, `useCaseDescriptions`, `systemRequirementsDescription`, `verificationArchitectureDescription` | [StakeholderNeedsView](#view-stakeholderneedsview), [SpecificationSystemView](#view-specificationsystemview) | — |
| [ArchitectureView](#view-architectureview) | `functionalContext`, `functionalContextImpl`, `logicalContext`, `logicalContextImpl`, `productContext`, `productContextImpl` | `ModelSolutionArchitecture`, `IntegrateSubProjects` | [SpecificationSystemView](#view-specificationsystemview), [ProjectView](#view-projectview), [SpecificationTreeView](#view-specificationtreeview) | `functionalArchitectureDescription`, `logicalArchitectureDescription`, `productArchitectureDescription` | [SpecificationSystemView](#view-specificationsystemview), [SystemRequirementsView](#view-systemrequirementsview), [SpecificationTreeView](#view-specificationtreeview) | [ProjectView](#view-projectview), [SpecificationTreeView](#view-specificationtreeview) |
| [ArchitectureAIView](#view-architectureaiview) | `functionalContext`, `functionalContextImpl`, `logicalContext`, `logicalContextImpl`, `productContext`, `productContextImpl` | `ModelSolutionArchitecture`, `IntegrateSubProjects` | [SpecificationSystemView](#view-specificationsystemview), [ProjectView](#view-projectview), [SpecificationTreeView](#view-specificationtreeview) | `functionalArchitectureDescription`, `logicalArchitectureDescription`, `productArchitectureDescription` | [SpecificationSystemView](#view-specificationsystemview), [SystemRequirementsView](#view-systemrequirementsview), [SpecificationTreeView](#view-specificationtreeview) | — |
| [ArchitectureAllocationView](#view-architectureallocationview) | `functional2logical`, `logical2product`, `functionalImpl2logicalImpl`, `logicalImpl2productImpl` | `ModelSolutionArchitecture` | [SpecificationSystemView](#view-specificationsystemview) | `functionalArchitectureDescription`, `logicalArchitectureDescription`, `productArchitectureDescription` | [ArchitectureView](#view-architectureview) | — |
| [SpecificationTreeView](#view-specificationtreeview) | `subProjects`, `subProjects.handoverRequirements`, `systemRequirementSpecification`, `requirementFlowDowns` | `ModelSubProject`, `SpecifySystem` | [ProblemStatementView](#view-problemstatementview), [SpecificationSystemView](#view-specificationsystemview), [ArchitectureView](#view-architectureview), [StakeholderNeedsView](#view-stakeholderneedsview), [SystemIdeaView](#view-systemideaview), [SystemObjectivesView](#view-systemobjectivesview), [TradeStudyView](#view-tradestudyview) | `verificationSpecification`, `specificationArchitectureDescription`, `useCaseDescriptions`, `systemRequirementsDescription`, `verificationArchitectureDescription` | [StakeholderNeedsView](#view-stakeholderneedsview), [SpecificationSystemView](#view-specificationsystemview) | [ArchitectureView](#view-architectureview) |
| [VerificationAndValidationView](#view-verificationandvalidationview) | `verificationContext.verificationCases` | `SpecifyVerificationContext` | [SpecificationSystemView](#view-specificationsystemview) | — | [SpecificationSystemView](#view-specificationsystemview) | — |
| [VerificationMatrixView](#view-verificationmatrixview) | `verificationContext.verificationCases` | `SpecifyVerificationContext` | [SpecificationSystemView](#view-specificationsystemview) | — | [SpecificationSystemView](#view-specificationsystemview) | — |
| [TradeStudyView](#view-tradestudyview) | `tradeStudies`, `systemObjectives` | `SpecifyTradeStudy`, `DefineSystemObjectives` | [SpecificationSystemView](#view-specificationsystemview), [StakeholderNeedsView](#view-stakeholderneedsview), [SystemIdeaView](#view-systemideaview) | `decisionSituation`, `systemObjectivesDescription` | [StakeholderNeedsView](#view-stakeholderneedsview), [SystemIdeaView](#view-systemideaview) | [SpecificationSystemView](#view-specificationsystemview), [UseCasesView](#view-usecasesview), [UseCaseFlowView](#view-usecaseflowview), [SystemRequirementsView](#view-systemrequirementsview), [SpecificationTreeView](#view-specificationtreeview) |

Not tied to Project artifacts: [SYSMODView](#view-sysmodview), [BrownfieldArchitectureView](#view-brownfieldarchitectureview), [MBSEEnvironmentView](#view-mbseenvironmentview), [MBSEEnvironmentAIView](#view-mbseenvironmentaiview), [SystemContextView](#view-systemcontextview), [SingleStakeholderView](#view-singlestakeholderview), [StakeholderView](#view-stakeholderview), [AIUseCaseView](#view-aiusecaseview), [AIUseCase4ManagersView](#view-aiusecase4managersview). They are base views or show whatever a project exposes, e.g., a use case package. See the views for the artifacts behind each dependency.
