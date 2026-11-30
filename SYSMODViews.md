<!--
  GENERATED FILE - DO NOT EDIT.
  Generated from ISO15288Processes.sysml, SYSMODMethodology.sysml, and SYSMOD.sysml by scripts/generate_views_doc.py.
  Edit the library and rerun the script instead.
-->

# SYSMOD Views

> This document is generated from the views of the SYSMODMethodology library (v5.1.8). It is read-only; changes are made in [ISO15288Processes.sysml](ISO15288Processes.sysml) and [SYSMODMethodology.sysml](SYSMODMethodology.sysml) and the document is regenerated with `python scripts/generate_views_doc.py`.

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

The life cycle processes of ISO/IEC/IEEE 15288 as defined in the package `ISO15288Processes`, the stakeholders responsible for them, and the SYSMOD process steps that refine them.

### Agreement Processes

| Process | Stakeholders | SYSMOD steps | Description |
|---|---|---|---|
| <a id="process-acquisition"></a>**Acquisition** | [Acquirer](#stakeholder-acquirer) | — | The Acquisition process obtains a product or service in accordance with the acquirer's requirements. |
| <a id="process-supply"></a>**Supply** | [Supplier](#stakeholder-supplier) | — | The Supply process provides an acquirer with a product or service that meets agreed requirements. |

### Organizational Project-Enabling Processes

| Process | Stakeholders | SYSMOD steps | Description |
|---|---|---|---|
| <a id="process-lifecyclemodelmanagement"></a>**Life Cycle Model Management** | — | — | The Life Cycle Model Management process defines, maintains, and assures availability of policies, life cycle processes, life cycle models, and procedures for use by the organization. |
| <a id="process-infrastructuremanagement"></a>**Infrastructure Management** | — | — | The Infrastructure Management process provides the infrastructure and services to projects to support organization and project objectives throughout the life cycle. |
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
| <a id="process-verification"></a>**Verification** | [VerificationEngineer](#stakeholder-verificationengineer) | `Methods::SpecifySystem`, `Methods::SpecifyVerificationContext`, `Methods::PerformVerification` | The Verification process provides objective evidence that a system or system element fulfills its specified requirements and characteristics. |
| <a id="process-transition"></a>**Transition** | — | — | The Transition process establishes a capability for a system to provide services specified by stakeholder requirements in the operational environment. |
| <a id="process-validation"></a>**Validation** | [ValidationEngineer](#stakeholder-validationengineer) | `Methods::SpecifyVerificationContext` | The Validation process provides objective evidence that the system, when in use, fulfills its business or mission objectives and stakeholder requirements, achieving its intended use in its intended operational environment. |
| <a id="process-operation"></a>**Operation** | [Operator](#stakeholder-operator) | — | The Operation process uses the system to deliver its services. |
| <a id="process-maintenance"></a>**Maintenance** | [Maintainer](#stakeholder-maintainer) | — | The Maintenance process sustains the capability of the system to provide a service. |
| <a id="process-disposal"></a>**Disposal** | [Maintainer](#stakeholder-maintainer) | — | The Disposal process ends the existence of a system element or system for a specified intended use, appropriately handling replaced or retired elements. |

## 2. Stakeholders

Stakeholders of the package `ISO15288Processes::Stakeholders`. Each one specializes `ExtendedStakeholder`.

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

<a id="stakeholder-projectmanager"></a>

### ProjectManager

Responsible for planning, assessing, and controlling the project, e.g., schedule, cost, resources, and progress (ISO/IEC/IEEE 15288 Project Planning and Project Assessment and Control processes).

- **ISO 15288 processes:** [Project Planning](#process-projectplanning), [Project Assessment and Control](#process-projectassessmentandcontrol)
- **Concerns:** [ProjectStatus](#concern-projectstatus), [RiskExposure](#concern-riskexposure)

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

Concerns of the package `ISO15288Processes::Concerns`. The subject of every concern is the SYSMOD `Project`.

| Concern | Stakeholders | Viewpoints |
|---|---|---|
| [ContractualAgreement](#concern-contractualagreement) | [Acquirer](#stakeholder-acquirer), [Supplier](#stakeholder-supplier) | [AgreementViewpoint](#viewpoint-agreementviewpoint), [SpecificationTreeViewpoint](#viewpoint-specificationtreeviewpoint) |
| [PortfolioAlignment](#concern-portfolioalignment) | [PortfolioManager](#stakeholder-portfoliomanager) | [PortfolioViewpoint](#viewpoint-portfolioviewpoint) |
| [QualityCompliance](#concern-qualitycompliance) | [QualityManager](#stakeholder-qualitymanager) | [QualityViewpoint](#viewpoint-qualityviewpoint) |
| [ProjectStatus](#concern-projectstatus) | [ProjectManager](#stakeholder-projectmanager), [PortfolioManager](#stakeholder-portfoliomanager) | [PortfolioViewpoint](#viewpoint-portfolioviewpoint), [ProjectViewpoint](#viewpoint-projectviewpoint), [ProcessViewpoint](#viewpoint-processviewpoint) |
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

<a id="concern-projectstatus"></a>

### ProjectStatus

What is the current status and progress of the project, e.g., the state of the work products and process steps, compared to the plan? (ISO/IEC/IEEE 15288 Project Planning and Project Assessment and Control processes)

- **Stakeholders:** [ProjectManager](#stakeholder-projectmanager), [PortfolioManager](#stakeholder-portfoliomanager)
- **Framed by viewpoints:** [PortfolioViewpoint](#viewpoint-portfolioviewpoint), [ProjectViewpoint](#viewpoint-projectviewpoint), [ProcessViewpoint](#viewpoint-processviewpoint)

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
| [PortfolioViewpoint](#viewpoint-portfolioviewpoint) | [PortfolioAlignment](#concern-portfolioalignment), [ProjectStatus](#concern-projectstatus) | [PortfolioManager](#stakeholder-portfoliomanager), [ProjectManager](#stakeholder-projectmanager) | — |
| [QualityViewpoint](#viewpoint-qualityviewpoint) | [QualityCompliance](#concern-qualitycompliance) | [QualityManager](#stakeholder-qualitymanager) | — |
| [ProjectViewpoint](#viewpoint-projectviewpoint) | [ProjectStatus](#concern-projectstatus), [ProblemSolutionIntegration](#concern-problemsolutionintegration) | [ProjectManager](#stakeholder-projectmanager), [PortfolioManager](#stakeholder-portfoliomanager), [SystemArchitect](#stakeholder-systemarchitect) | — |
| [ProcessViewpoint](#viewpoint-processviewpoint) | [ProjectStatus](#concern-projectstatus) | [ProjectManager](#stakeholder-projectmanager), [PortfolioManager](#stakeholder-portfoliomanager) | — |
| [RiskViewpoint](#viewpoint-riskviewpoint) | [RiskExposure](#concern-riskexposure) | [RiskManager](#stakeholder-riskmanager), [ProjectManager](#stakeholder-projectmanager) | — |
| [ConfigurationViewpoint](#viewpoint-configurationviewpoint) | [ConfigurationBaseline](#concern-configurationbaseline) | [ConfigurationManager](#stakeholder-configurationmanager) | — |
| [ProblemSolutionViewpoint](#viewpoint-problemsolutionviewpoint) | [ProblemSolutionPitch](#concern-problemsolutionpitch), [MissionGoalsAndMeasures](#concern-missiongoalsandmeasures) | [ProductManager](#stakeholder-productmanager), [Acquirer](#stakeholder-acquirer) | — |
| [RequirementsViewpoint](#viewpoint-requirementsviewpoint) | [StakeholderNeedsCoverage](#concern-stakeholderneedscoverage) | [RequirementsEngineer](#stakeholder-requirementsengineer), [ProductManager](#stakeholder-productmanager) | — |
| [ArchitectureViewpoint](#viewpoint-architectureviewpoint) | [ProblemSolutionIntegration](#concern-problemsolutionintegration), [DesignConsistency](#concern-designconsistency) | [SystemArchitect](#stakeholder-systemarchitect), [DesignEngineer](#stakeholder-designengineer) | — |
| [SpecificationTreeViewpoint](#viewpoint-specificationtreeviewpoint) | [ProblemSolutionIntegration](#concern-problemsolutionintegration), [ContractualAgreement](#concern-contractualagreement) | [SystemArchitect](#stakeholder-systemarchitect), [Acquirer](#stakeholder-acquirer), [Supplier](#stakeholder-supplier) | — |
| [TradeOffViewpoint](#viewpoint-tradeoffviewpoint) | [TradeOffDecision](#concern-tradeoffdecision) | [SystemAnalyst](#stakeholder-systemanalyst), [SystemArchitect](#stakeholder-systemarchitect) | — |
| [InterfaceViewpoint](#viewpoint-interfaceviewpoint) | [InterfaceIntegration](#concern-interfaceintegration) | [IntegrationEngineer](#stakeholder-integrationengineer), [DesignEngineer](#stakeholder-designengineer) | — |
| [VerificationViewpoint](#viewpoint-verificationviewpoint) | [VerificationCoverage](#concern-verificationcoverage) | [VerificationEngineer](#stakeholder-verificationengineer), [RequirementsEngineer](#stakeholder-requirementsengineer) | — |
| [ValidationViewpoint](#viewpoint-validationviewpoint) | [OperationalSuitability](#concern-operationalsuitability) | [ValidationEngineer](#stakeholder-validationengineer), [Operator](#stakeholder-operator), [Acquirer](#stakeholder-acquirer) | — |
| [UseCaseViewpoint](#viewpoint-usecaseviewpoint) | [SystemOperation](#concern-systemoperation) | [Operator](#stakeholder-operator) | — |
| [MaintenanceViewpoint](#viewpoint-maintenanceviewpoint) | [MaintainabilityAndDisposal](#concern-maintainabilityanddisposal) | [Maintainer](#stakeholder-maintainer) | — |

<a id="viewpoint-agreementviewpoint"></a>

### AgreementViewpoint

Shows the SYSMOD artifacts that define the agreed scope and the acceptance criteria: the problemStatement, the systemRequirementSpecification, and the verificationCases of the verificationContext of the Project.

- **Frames concerns:** [ContractualAgreement](#concern-contractualagreement)
- **Stakeholders:** [Acquirer](#stakeholder-acquirer), [Supplier](#stakeholder-supplier)
- **Allowed exposed elements:** `ExtendedConcern`, `VerificationCase`
- **Views:** —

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

Provides an overview of the SYSMOD Project and the integration of its problem artifacts (problemStatement, stakeholderNeeds, systemObjectives, systemRequirementSpecification) and solution artifacts (the system contexts from the brownfieldContext to the productContext).

- **Frames concerns:** [ProjectStatus](#concern-projectstatus), [ProblemSolutionIntegration](#concern-problemsolutionintegration)
- **Stakeholders:** [ProjectManager](#stakeholder-projectmanager), [PortfolioManager](#stakeholder-portfoliomanager), [SystemArchitect](#stakeholder-systemarchitect)
- **Allowed exposed elements:** `Project`
- **Views:** —

<a id="viewpoint-processviewpoint"></a>

### ProcessViewpoint

Shows the steps of the SYSMOD process (Project::defaultProcess) together with their StepStatus.

- **Frames concerns:** [ProjectStatus](#concern-projectstatus)
- **Stakeholders:** [ProjectManager](#stakeholder-projectmanager), [PortfolioManager](#stakeholder-portfoliomanager)
- **Allowed exposed elements:** `SYSMODDefaultProcess`, `SetupProject`, `ModelBrownfieldSystem`, `DescribeProblemStatement`, `IdentifyStakeholders`, `IdentifyStakeholderNeeds`, `DescribeSystemIdea`, `DefineSystemObjectives`, `SpecifySystem`, `ModelSolutionArchitecture`, `ModelSubProject`, `IntegrateSubProjects`, `SpecifyVerificationContext`, `PerformVerification`, `SpecifyTradeStudy`
- **Views:** —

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
- **Views:** —

<a id="viewpoint-requirementsviewpoint"></a>

### RequirementsViewpoint

Shows the projectStakeholders, their stakeholderNeeds, and the systemRequirementSpecification that frames the stakeholder needs.

- **Frames concerns:** [StakeholderNeedsCoverage](#concern-stakeholderneedscoverage)
- **Stakeholders:** [RequirementsEngineer](#stakeholder-requirementsengineer), [ProductManager](#stakeholder-productmanager)
- **Allowed exposed elements:** `ExtendedStakeholder`, `ExtendedConcern`
- **Views:** —

<a id="viewpoint-architectureviewpoint"></a>

### ArchitectureViewpoint

Shows the solution architectures, i.e., the functionalContext, logicalContext, and productContext with their white box contexts (functionalContextImpl, logicalContextImpl, productContextImpl), their allocations (functional2logical, logical2product, functionalImpl2logicalImpl, logicalImpl2productImpl), the systemRequirementSpecification they satisfy, and the #refinement dependencies from the functional and logical elements to the system requirements.

- **Frames concerns:** [ProblemSolutionIntegration](#concern-problemsolutionintegration), [DesignConsistency](#concern-designconsistency)
- **Stakeholders:** [SystemArchitect](#stakeholder-systemarchitect), [DesignEngineer](#stakeholder-designengineer)
- **Allowed exposed elements:** `SystemContext`, `ExtendedRequirement`, `Allocation`, `Dependency`
- **Views:** —

<a id="viewpoint-specificationtreeviewpoint"></a>

### SpecificationTreeViewpoint

Shows the specification tree: the Project with its subProjects, the building block that each subProject develops, the systemRequirementSpecification of each level, and the requirementFlowDowns from the parent requirements to the handoverRequirements of the subProjects. For a supplied subProject, it is the technical part of the agreement between the parent project and the supplier.

- **Frames concerns:** [ProblemSolutionIntegration](#concern-problemsolutionintegration), [ContractualAgreement](#concern-contractualagreement)
- **Stakeholders:** [SystemArchitect](#stakeholder-systemarchitect), [Acquirer](#stakeholder-acquirer), [Supplier](#stakeholder-supplier)
- **Allowed exposed elements:** `Project`, `ExtendedRequirement`, `Derivation`
- **Views:** —

<a id="viewpoint-tradeoffviewpoint"></a>

### TradeOffViewpoint

Shows the alternative system contexts (the variants of a variation usage), the systemObjectives as evaluation criteria weighted by their priority, the system requirements that exclude ineligible alternatives, and the tradeStudies (analysis cases) that compare the alternatives and select one.

- **Frames concerns:** [TradeOffDecision](#concern-tradeoffdecision)
- **Stakeholders:** [SystemAnalyst](#stakeholder-systemanalyst), [SystemArchitect](#stakeholder-systemarchitect)
- **Allowed exposed elements:** `SystemContext`, `ExtendedConcern`, `AnalysisCase`
- **Views:** —

<a id="viewpoint-interfaceviewpoint"></a>

### InterfaceViewpoint

Shows the system contexts with the actors, the systemOfInterest, their actorPorts and systemPorts, and the actorSystemInterfaces between them.

- **Frames concerns:** [InterfaceIntegration](#concern-interfaceintegration)
- **Stakeholders:** [IntegrationEngineer](#stakeholder-integrationengineer), [DesignEngineer](#stakeholder-designengineer)
- **Allowed exposed elements:** `SystemContext`, `ActorSystemInterface`
- **Views:** —

<a id="viewpoint-verificationviewpoint"></a>

### VerificationViewpoint

Shows the systemRequirementSpecification and the verification cases that verify it: the verificationCases of the verificationContext, specified against the black box specification system before the solution architecture, and bound to the system under verification once the verification context is complete.

- **Frames concerns:** [VerificationCoverage](#concern-verificationcoverage)
- **Stakeholders:** [VerificationEngineer](#stakeholder-verificationengineer), [RequirementsEngineer](#stakeholder-requirementsengineer)
- **Allowed exposed elements:** `ExtendedRequirement`, `VerificationCase`
- **Views:** —

<a id="viewpoint-validationviewpoint"></a>

### ValidationViewpoint

Shows the problemStatement, the stakeholderNeeds, the systemObjectives, the system use cases describing the intended use, and the verificationCases that validate the system under verification against them.

- **Frames concerns:** [OperationalSuitability](#concern-operationalsuitability)
- **Stakeholders:** [ValidationEngineer](#stakeholder-validationengineer), [Operator](#stakeholder-operator), [Acquirer](#stakeholder-acquirer)
- **Allowed exposed elements:** `ExtendedConcern`, `SystemUseCase`, `VerificationCase`
- **Views:** —

<a id="viewpoint-usecaseviewpoint"></a>

### UseCaseViewpoint

Shows the specificationContext with the actors, the systemOfInterest, and the system use cases, including secondary use cases, system processes, and continuous use cases.

- **Frames concerns:** [SystemOperation](#concern-systemoperation)
- **Stakeholders:** [Operator](#stakeholder-operator)
- **Allowed exposed elements:** `SystemContext`, `SystemUseCase`
- **Views:** —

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

## 6. View Dependencies

The dependencies between the views are the correspondences of the SYSMOD architecture description framework in the sense of ISO/IEC/IEEE 42010. They are not maintained by hand but derived from the library:

- Each view definition names the Project features, i.e., the artifacts, that a conforming view shows (`#viewedArtifact` dependencies in [SYSMODMethodology.sysml](SYSMODMethodology.sysml)).
- **Builds on:** the SYSMOD step that creates the artifacts of a view reads artifacts that earlier steps created (the inputs of the step or of its nested action in `SYSMODMethodology`). The view builds on the views showing these artifacts.
- **Traces to:** the Project relates its artifacts by model relationships, e.g., the specification context specializes the system idea context, the system requirements frame the stakeholder needs, and the product system satisfies the system requirements (`SYSMOD::Project`).
- **Information provided:** step inputs that no step creates, e.g., the problem statement text or a description of the existing architecture, given by a human or an AI assistant. Views with such inputs and without a *builds on* dependency are entry points.

A dependency states which content builds on which other content. It does not require the other view to be complete: SYSMOD lets you start with partial content, e.g., describe the system idea before all stakeholder needs are elaborated, and revise earlier content when later steps reveal gaps. Following the dependencies keeps the content consistent and traceable; the default order is given by the SYSMOD process steps, and changes ripple along the *input for* direction.

```mermaid
flowchart TB
```

_Solid arrow: the target view builds on the source view. Dotted arrow: the source view traces to the target view by a model relationship only. Grouped by the SYSMOD step creating the content; views that inherit their artifacts, e.g., the AI views, are not shown and have the dependencies of their general view._

| View | Shows artifacts | Created by | Builds on | Information provided | Traces to | Input for |
|---|---|---|---|---|---|---|

Not tied to Project artifacts: —. They are base views or show whatever a project exposes, e.g., a use case package. See the views for the artifacts behind each dependency.
