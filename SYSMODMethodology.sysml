library package SYSMODMethodology {
    doc
    /* 
     * Definition of the SYSMOD v5 Methodology: Processes, Methods, Roles, Products, and Views
     *
     * Version v5.1.9
     *
     * SYSMOD as an MBSE methodology based on the concepts of the library package MBSEMethodology (MBSEMethodology.sysml):
     * - SYSMOD is the methodology (MBSEMethodology::Methodology) with the process defaultProcess and its roles: the
     *   roles of ISO15288::Roles that are responsible for the ISO/IEC/IEEE 15288 processes refined by the
     *   SYSMOD steps (design engineer, system analyst, integration engineer) and the SYSMOD roles
     *   of package Roles that specialize them (project manager, product owner, requirements engineer, system architect,
     *   verification engineer, test engineer). The SYSMOD verification engineer merges the verification engineer and the
     *   validation engineer of ISO15288::Roles.
     *   The project manager is responsible for the process; the other roles support it, are responsible for or support
     *   its steps, and own the products of the steps (see SYSMODDefaultProcess).
     * - SYSMODEnvironment is the MBSE environment (MBSEMethodology::MBSEEnvironment) of a project that uses SYSMOD as its
     *   methodology and connects the roles of the environment to it.
     * - The views of SYSMOD form an architecture description framework according to ISO/IEC/IEEE 42010: the viewpoints
     *   (package Viewpoints) frame the concerns of the stakeholders of ISO15288, and the view definitions (package
     *   ViewDefinitions) present the products of the SYSMOD steps. Each product (package Products) has view usages that
     *   expose its model elements (MBSEMethodology::Product::productViews), and each step (package Methods) has view usages
     *   for the products it produces (MBSEMethodology::MethodologyBehavior::views).
     *
     * SYSMODDefaultProcess is the default SYSMOD workflow and is performed by every project as Project::defaultProcess.
     * It consists of one action definition per SYSMOD step (MBSEMethodology::Method). Each step reads artifacts of the
     * project and produces the project artifacts it is responsible for (flows to and bindings with the project features).
     * The input parameters of the process, e.g., the project description and the architecture descriptions, are the
     * information a human or an AI assistant provides; they are bound to the inputs of the steps.
     * The successions define the default order; all steps after SetupProject are optional ([0..1]), for example,
     * ModelBrownfieldSystem in a greenfield project or the functional and logical architectures.
     * The metadata StepStatus records the status and progress of each step.
     *
     * Each step refines one or more ISO/IEC/IEEE 15288 processes from the library package ISO15288
     * (second library package of this file; #refinement dependencies at the end of this package).
     * A project can tailor the process by redefining Project::defaultProcess with a specialization of SYSMODDefaultProcess.
     *
     * Step names follow the pattern verb + product. The verb states how formal the content of the step's output is,
     * from informal to fully formal:
     *
     * | Level | Verb     | Result                                                                                         | Test question                                                              | Steps |
     * |-------|----------|------------------------------------------------------------------------------------------------|----------------------------------------------------------------------------|-------|
     * | 1     | describe | Text in natural language without a prescribed structure, e.g., an elevator pitch               | Is a paragraph of prose enough?                                            | DescribeProblemStatement, DescribeSystemIdea |
     * | 2     | identify | Named elements with a short text, optionally traced or classified                              | Is it about what exists, not how it is structured?                         | IdentifyStakeholders, IdentifyStakeholderNeeds, identifyUseCases |
     * | 3     | define   | Elements with fixed attributes and clear boundaries                                            | Must ambiguity be ruled out, without needing structure yet?                | DefineSystemObjectives |
     * | 4     | model    | Structure: contexts, parts, connections, allocations, and refinements                          | Does the result connect to other model elements as structure?              | ModelBrownfieldSystem, modelSpecificationContext, ModelSolutionArchitecture, modelFunctionalArchitecture, modelLogicalArchitecture, modelProductArchitecture, ModelSubProject |
     * | 5     | specify  | Verifiable or executable content: measurable requirements, constraints, and verification cases | Can a tool or test evaluate the result?                                    | SpecifySystem, specifySystemRequirements, specifyVerificationCases, SpecifyVerificationContext, ImplementVerificationCases, SpecifyTradeStudy |
     *
     * SetupProject (with its nested step setupMBSEInfrastructure), IntegrateSubProjects, and PerformVerification are outside the scale: SetupProject organizes the project rather
     * than producing a product, IntegrateSubProjects combines the products of the sub-projects into the architecture of the parent
     * project, and PerformVerification executes the specified verification cases and reports their results.
     * A step that contains nested steps takes the verb of its most formal nested step.
     * Verbs outside this scale name activities, not step outputs: set up (project organization), integrate (combine the products of sub-projects), perform (execute specified
     * content, e.g., the verification cases), elicit (gather information from stakeholders), elaborate (refine an existing
     * output without changing its level), derive, analyze, verify, and validate.
     *
     * Licensed under the Apache License, Version 2.0 (the "License");
     * you may not use this file except in compliance with the License.
     * You may obtain a copy of the License at
     *
     * http://www.apache.org/licenses/LICENSE-2.0
     *
     * Unless required by applicable law or agreed to in writing, software
     * distributed under the License is distributed on an "AS IS" BASIS,
     * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
     * See the License for the specific language governing permissions and
     * limitations under the License.
     *
     * Copyright 2026, MBSE4U, Tim Weilkiens
     */


    occurrence def SYSMODEnvironment :> MBSEMethodology::MBSEEnvironment {
        doc
        /* The MBSE environment of a project that uses SYSMOD as its methodology. It provides the roles of the SYSMOD
         * methodology (see SYSMODMethodologyDef) and connects them to it. A project environment specializes it and
         * adds its tools, further roles, and the project as the root product. */
        part projectManager : Roles::ProjectManager :> roles {
            doc /* The project manager of the environment, who is responsible for the SYSMOD process. */
        }
        part productManager : Roles::ProductOwner :> roles {
            doc /* The product manager of the environment, typically played by the project owner. */
        }
        part requirementsEngineer : Roles::RequirementsEngineer :> roles {
            doc /* The requirements engineer of the environment. */
        }
        part systemArchitect : Roles::SystemArchitect :> roles {
            doc /* The system architect of the environment, who supports the SYSMOD process and is responsible for the architecture steps. */
        }
        part designEngineer : ISO15288::Roles::DesignEngineer :> roles {
            doc /* The design engineer of the environment. */
        }
        part systemAnalyst : ISO15288::Roles::SystemAnalyst :> roles {
            doc /* The system analyst of the environment. */
        }
        part integrationEngineer : ISO15288::Roles::IntegrationEngineer :> roles {
            doc /* The integration engineer of the environment. */
        }
        part verificationEngineer : Roles::VerificationEngineer :> roles {
            doc /* The verification engineer of the environment. */
        }
        part testEngineer : Roles::TestEngineer :> roles {
            doc /* The test engineer of the environment. */
        }
        part modelingTool : MBSEMethodology::Tool :> tools {
            doc /* The SysML v2 modeling tool of the environment. It facilitates the SYSMOD methods and is the
                 * authoritative tool of their products. */
        }
        part sysmod : SYSMODMethodologyDef :>> methodology {
            doc /* SYSMOD as the methodology of the environment, performed by the roles of the environment. */
            // sysmod inherits tools, roles and capabilities from its type and from the redefined methodology:
            // redefine both.
            part :>> MBSEMethodology::Methodology::tools,
                     MBSEMethodology::MBSEEnvironment::methodology::tools;
            part :>> MBSEMethodology::Methodology::roles,
                     MBSEMethodology::MBSEEnvironment::methodology::roles;
            item :>> MBSEMethodology::Methodology::capabilities,
                     MBSEMethodology::MBSEEnvironment::methodology::capabilities;
            part :>> projectManager :> SYSMODEnvironment::projectManager;
            part :>> productManager :> SYSMODEnvironment::productManager;
            part :>> requirementsEngineer :> SYSMODEnvironment::requirementsEngineer;
            part :>> systemArchitect :> SYSMODEnvironment::systemArchitect;
            part :>> designEngineer :> SYSMODEnvironment::designEngineer;
            part :>> systemAnalyst :> SYSMODEnvironment::systemAnalyst;
            part :>> integrationEngineer :> SYSMODEnvironment::integrationEngineer;
            part :>> verificationEngineer :> SYSMODEnvironment::verificationEngineer;
            part :>> testEngineer :> SYSMODEnvironment::testEngineer;
        }

        connection :> roleConnection connect projectManager to sysmod;
        connection :> roleConnection connect productManager to sysmod;
        connection :> roleConnection connect requirementsEngineer to sysmod;
        connection :> roleConnection connect systemArchitect to sysmod;
        connection :> roleConnection connect designEngineer to sysmod;
        connection :> roleConnection connect systemAnalyst to sysmod;
        connection :> roleConnection connect integrationEngineer to sysmod;
        connection :> roleConnection connect verificationEngineer to sysmod;
        connection :> roleConnection connect testEngineer to sysmod;

        connection :> toolConnections connect modelingTool to sysmod;

        // The SYSMOD methods that the modeling tool facilitates.
        connection : MBSEMethodology::FacilitatesConnection connect modelingTool to sysmod.defaultProcess.setupProject;
        connection : MBSEMethodology::FacilitatesConnection connect modelingTool to sysmod.defaultProcess.modelBrownfieldSystem;
        connection : MBSEMethodology::FacilitatesConnection connect modelingTool to sysmod.defaultProcess.describeProblemStatement;
        connection : MBSEMethodology::FacilitatesConnection connect modelingTool to sysmod.defaultProcess.identifyStakeholders;
        connection : MBSEMethodology::FacilitatesConnection connect modelingTool to sysmod.defaultProcess.identifyStakeholderNeeds;
        connection : MBSEMethodology::FacilitatesConnection connect modelingTool to sysmod.defaultProcess.describeSystemIdea;
        connection : MBSEMethodology::FacilitatesConnection connect modelingTool to sysmod.defaultProcess.defineSystemObjectives;
        connection : MBSEMethodology::FacilitatesConnection connect modelingTool to sysmod.defaultProcess.specifySystem;
        connection : MBSEMethodology::FacilitatesConnection connect modelingTool to sysmod.defaultProcess.modelSolutionArchitecture;
        connection : MBSEMethodology::FacilitatesConnection connect modelingTool to sysmod.defaultProcess.modelSubProject;
        connection : MBSEMethodology::FacilitatesConnection connect modelingTool to sysmod.defaultProcess.integrateSubProjects;
        connection : MBSEMethodology::FacilitatesConnection connect modelingTool to sysmod.defaultProcess.specifyVerificationContext;
        connection : MBSEMethodology::FacilitatesConnection connect modelingTool to sysmod.defaultProcess.implementVerificationCases;
        connection : MBSEMethodology::FacilitatesConnection connect modelingTool to sysmod.defaultProcess.performVerification;
        connection : MBSEMethodology::FacilitatesConnection connect modelingTool to sysmod.defaultProcess.specifyTradeStudy;

        // The products for which the modeling tool is the authoritative tool.
        connection :> toolProductConnections connect modelingTool to sysmod.defaultProcess.setupProject.projectProduct;
        connection :> toolProductConnections connect modelingTool to sysmod.defaultProcess.modelBrownfieldSystem.brownfieldSystem;
        connection :> toolProductConnections connect modelingTool to sysmod.defaultProcess.describeProblemStatement.problemStatement;
        connection :> toolProductConnections connect modelingTool to sysmod.defaultProcess.identifyStakeholders.stakeholderList;
        connection :> toolProductConnections connect modelingTool to sysmod.defaultProcess.identifyStakeholderNeeds.stakeholderNeeds;
        connection :> toolProductConnections connect modelingTool to sysmod.defaultProcess.describeSystemIdea.systemIdea;
        connection :> toolProductConnections connect modelingTool to sysmod.defaultProcess.defineSystemObjectives.systemObjectives;
        connection :> toolProductConnections connect modelingTool to sysmod.defaultProcess.specifySystem.systemSpecification;
        connection :> toolProductConnections connect modelingTool to sysmod.defaultProcess.specifySystem.verificationSpecification;
        connection :> toolProductConnections connect modelingTool to sysmod.defaultProcess.modelSolutionArchitecture.functionalArchitecture;
        connection :> toolProductConnections connect modelingTool to sysmod.defaultProcess.modelSolutionArchitecture.logicalArchitecture;
        connection :> toolProductConnections connect modelingTool to sysmod.defaultProcess.modelSolutionArchitecture.productArchitecture;
        connection :> toolProductConnections connect modelingTool to sysmod.defaultProcess.modelSubProject.subProject;
        connection :> toolProductConnections connect modelingTool to sysmod.defaultProcess.modelSubProject.requirementFlowDown;
        connection :> toolProductConnections connect modelingTool to sysmod.defaultProcess.integrateSubProjects.productArchitecture;
        connection :> toolProductConnections connect modelingTool to sysmod.defaultProcess.specifyVerificationContext.verificationSpecification;
        connection :> toolProductConnections connect modelingTool to sysmod.defaultProcess.implementVerificationCases.verificationSpecification;
        connection :> toolProductConnections connect modelingTool to sysmod.defaultProcess.performVerification.verificationReports;
        connection :> toolProductConnections connect modelingTool to sysmod.defaultProcess.specifyTradeStudy.tradeStudyReport;

        //
        // Views
        //
        view mbseEnvironmentView : ViewDefinitions::MBSEEnvironmentView :> views {
            doc /* The MBSE environment of the project: its tools, its roles, its organization units, and SYSMOD as its
                 * methodology, with the connections of the tools and roles to the methodology. A project environment that
                 * specializes SYSMODEnvironment inherits the view, which then also shows the tools and roles it adds. */
            expose SYSMODEnvironment::*;
        }
        view mbseEnvironmentAIView : ViewDefinitions::MBSEEnvironmentAIView :> views{
            doc /* The MBSE environment of the project as an AI-generated one-page map for readers who do not read SysML. */
            expose SYSMODEnvironment::*;
        }
        view sysmodMapView : ViewDefinitions::SYSMODMapView {
            expose rootProduct;
        }
    }

    part def SYSMODMethodologyDef :> MBSEMethodology::Methodology {
        doc
        /* SYSMOD as an MBSE methodology: the process defaultProcess (SYSMODDefaultProcess) with its steps (methods) and products,
         * and its roles. The roles are the roles of ISO15288::Roles, derived from the ISO/IEC/IEEE 15288
         * processes that the SYSMOD steps refine, and the SYSMOD roles of package Roles that specialize them (ProjectManager,
         * ProductOwner, RequirementsEngineer, SystemArchitect, VerificationEngineer, TestEngineer). The project manager is responsible
         * for the process; the other roles support it and are responsible for steps (see SYSMODDefaultProcess). */
        part projectManager : Roles::ProjectManager :> roles {
            doc /* The role that is responsible for the SYSMOD process. */
        }
        part productManager : Roles::ProductOwner :> roles {
            doc /* The role that is responsible for the problem, the system idea, and the system objectives. */
        }
        part requirementsEngineer : Roles::RequirementsEngineer :> roles {
            doc /* The role that is responsible for the stakeholders, their needs, and the system specification. */
        }
        part systemArchitect : Roles::SystemArchitect :> roles {
            doc /* The role that is responsible for the architecture steps. */
        }
        part designEngineer : ISO15288::Roles::DesignEngineer :> roles {
            doc /* The role that supports the modeling of the product architecture. */
        }
        part systemAnalyst : ISO15288::Roles::SystemAnalyst :> roles {
            doc /* The role that supports the trade studies. */
        }
        part integrationEngineer : ISO15288::Roles::IntegrationEngineer :> roles {
            doc /* The role that supports the integration of the sub-projects. */
        }
        part verificationEngineer : Roles::VerificationEngineer :> roles {
            doc /* The role that is responsible for the verification cases and the verification context. */
        }
        part testEngineer : Roles::TestEngineer :> roles {
            doc /* The role that performs the verification. */
        }
        connection :> responsibleFor connect projectManager to defaultProcess;
        connection :> supports connect productManager to defaultProcess;
        connection :> supports connect requirementsEngineer to defaultProcess;
        connection :> supports connect systemArchitect to defaultProcess;
        connection :> supports connect designEngineer to defaultProcess;
        connection :> supports connect systemAnalyst to defaultProcess;
        connection :> supports connect integrationEngineer to defaultProcess;
        connection :> supports connect verificationEngineer to defaultProcess;
        connection :> supports connect testEngineer to defaultProcess;

        //
        // Products
        //
        item projectDescription : Products::ProjectDescription {
            doc
            /* The project description is a brief overview of the project. */
        }
        item brownfieldArchitectureDescription : Products::ArchitectureDescription {
            doc
            /* The brownfield architecture is a description of the existing system. */
        }
        item problemStatementDescription : Products::ProblemStatementDescription {
            doc
            /* The problem statement description is a brief description of the problem the system of interest is intended to solve. */
        }
        item stakeholdersDescription : Products::StakeholdersDescription {
            doc
            /* An informal description of the stakeholders, given by a human or an AI assistant as input to the process step. */
        }
        item stakeholderNeedsDescription : Products::StakeholderNeedsDescription {
            doc
            /* An informal description of the stakeholder needs, given by a human or an AI assistant as input to the process step. */
        }
        item systemIdeaArchitectureDescription : Products::ArchitectureDescription {
            doc
            /* The system idea architecture is a description of the proposed system. */
        }
        item systemObjectivesDescription : Products::SystemObjectivesDescription {
            doc
            /* An informal description of the system objectives, given by a human or an AI assistant as input to the process step. */
        }
        item specificationArchitectureDescription : Products::ArchitectureDescription {
            doc
            /* The architecture description that the specification contexts refine. */
        }
        item useCaseDescriptions : Products::SystemUseCasesDescription {
            doc
            /* The system use case descriptions are informal descriptions of the system use cases, given by a human or an AI assistant as input to the process step. */
        }
        item systemRequirementsDescription : Products::SystemRequirementsDescription {
            doc
            /* The system requirements description that the system specification refines. */
        }
        item verificationArchitectureDescription : Products::ArchitectureDescription {
            doc
            /* The architecture description that the verification cases refine. */
        }
        item functionalArchitectureDescription : Products::ArchitectureDescription {
            doc
            /* The functional architecture is a description of the functions and functional blocks of the solution system. */
        }
        item logicalArchitectureDescription : Products::ArchitectureDescription {
            doc
            /* The logical architecture is a description of the technology-independent building blocks of the solution system. */
        }
        item productArchitectureDescription : Products::ArchitectureDescription {
            doc
            /* The product architecture is a description of the concrete, physical or deployable building blocks of the solution system. */
        }        

        //
        // Processes
        //
        action defaultProcess : SYSMODDefaultProcess :> processes {
            doc /* The default SYSMOD process, performed by the roles of the methodology. */

            in item projectDescription = SYSMODMethodologyDef::projectDescription;
            in item brownfieldArchitectureDescription = SYSMODMethodologyDef::brownfieldArchitectureDescription;
            in item problemStatementDescription = SYSMODMethodologyDef::problemStatementDescription;
            in item stakeholdersDescription = SYSMODMethodologyDef::stakeholdersDescription;
            in item stakeholderNeedsDescription = SYSMODMethodologyDef::stakeholderNeedsDescription;
            in item systemIdeaArchitectureDescription = SYSMODMethodologyDef::systemIdeaArchitectureDescription;
            in item systemObjectivesDescription = SYSMODMethodologyDef::systemObjectivesDescription;
            in item specificationArchitectureDescription = SYSMODMethodologyDef::specificationArchitectureDescription;
            in item useCaseDescriptions = SYSMODMethodologyDef::useCaseDescriptions;
            in item systemRequirementsDescription = SYSMODMethodologyDef::systemRequirementsDescription;
            in item verificationArchitectureDescription = SYSMODMethodologyDef::verificationArchitectureDescription;
            in item functionalArchitectureDescription = SYSMODMethodologyDef::functionalArchitectureDescription;
            in item logicalArchitectureDescription = SYSMODMethodologyDef::logicalArchitectureDescription;
            in item productArchitectureDescription = SYSMODMethodologyDef::productArchitectureDescription;        

            ref part :>> projectManager :> SYSMODMethodologyDef::projectManager;
            ref part :>> productManager :> SYSMODMethodologyDef::productManager;
            ref part :>> requirementsEngineer :> SYSMODMethodologyDef::requirementsEngineer;
            ref part :>> systemArchitect :> SYSMODMethodologyDef::systemArchitect;
            ref part :>> designEngineer :> SYSMODMethodologyDef::designEngineer;
            ref part :>> systemAnalyst :> SYSMODMethodologyDef::systemAnalyst;
            ref part :>> integrationEngineer :> SYSMODMethodologyDef::integrationEngineer;
            ref part :>> verificationEngineer :> SYSMODMethodologyDef::verificationEngineer;
            ref part :>> testEngineer :> SYSMODMethodologyDef::testEngineer;
        }
    }

    action def SYSMODDefaultProcess :> MBSEMethodology::Process {
        doc
        /*
            * The default SYSMOD process: setupProject (with the nested step setupMBSEInfrastructure), modelBrownfieldSystem, describeProblemStatement, identifyStakeholders,
            * identifyStakeholderNeeds, describeSystemIdea, defineSystemObjectives, specifySystem, modelSolutionArchitecture (with the nested steps
            * modelFunctionalArchitecture, modelLogicalArchitecture, and modelProductArchitecture), modelSubProject, integrateSubProjects,
            * specifyVerificationContext, implementVerificationCases, and performVerification, in this order. Between modelSubProject and integrateSubProjects, each
            * sub-project performs its own process. specifyTradeStudy has no succession: it is performed for any architecture decision
            * with alternatives.
            * Verification is split into two parts: specifySystem specifies the verification cases against the black box specification system
            * (nested step specifyVerificationCases) before any solution architecture is modeled and returns the verification context with them,
            * specifyVerificationContext completes the verification context with the test systems and the system of interest, which can be
            * any specialization of the specification system, e.g., a simulation model, a prototype, and finally the product system, and implementVerificationCases binds the verification cases to it. Verification engineers thus take part from the specification on.
            * The project that performs the process is referenced by thisProject. The project manager is the primary performer,
            * and the other roles are additional performers. Each step has a responsible role (responsibleFor), supporting roles
            * (supports), and owners of its output products (productOwnership), derived from the ISO/IEC/IEEE 15288 processes
            * that the step refines, e.g., the requirements engineer is responsible for SpecifySystem (System Requirements Definition)
            * and owns the SystemSpecification. Outputs of the steps flow into the corresponding project features,
            * and the inputs of the steps are bound to the project features created by earlier steps.
            * The input parameters are the information a human or an AI assistant provides to start the process, e.g., the descriptions of
            * the architectures; they flow into the inputs of the steps. */
        
        ref occurrence thisProject : SYSMOD::Project :> outputs :>> this {
            doc /* The project that performs the process. The outputs of the steps flow into its features. */
        }

        ref part projectManager : Roles::ProjectManager :>> primaryPerformer {
            doc /* The project manager, the primary performer of the process. */
        }
        ref part productManager : ISO15288::Roles::ProductManager :> additionalPerformers {
            doc /* The product manager, an additional performer of the process (Business or Mission Analysis). */
        }
        ref part requirementsEngineer : ISO15288::Roles::RequirementsEngineer :> additionalPerformers {
            doc /* The requirements engineer, an additional performer of the process (Stakeholder Needs and Requirements Definition, System Requirements Definition). */
        }
        ref part systemArchitect : ISO15288::Roles::SystemArchitect :> additionalPerformers {
            doc /* The system architect, an additional performer of the process (System Architecture Definition). */
        }
        ref part designEngineer : ISO15288::Roles::DesignEngineer :> additionalPerformers {
            doc /* The design engineer, an additional performer of the process (Design Definition). */
        }
        ref part systemAnalyst : ISO15288::Roles::SystemAnalyst :> additionalPerformers {
            doc /* The system analyst, an additional performer of the process (System Analysis). */
        }
        ref part integrationEngineer : ISO15288::Roles::IntegrationEngineer :> additionalPerformers {
            doc /* The integration engineer, an additional performer of the process (Integration). */
        }
        ref part verificationEngineer : Roles::VerificationEngineer :> additionalPerformers {
            doc /* The verification engineer, an additional performer of the process (Verification and Validation). */
        }
        ref part testEngineer : Roles::TestEngineer :> additionalPerformers {
            doc /* The test engineer, an additional performer of the process (Verification). */
        }

        in item projectDescription : Products::ProjectDescription :> inputs {
            doc
            /* The project description is a brief overview of the project. */
        }
        in item brownfieldArchitectureDescription : Products::ArchitectureDescription :> inputs{
            doc
            /* The brownfield architecture is a description of the existing system. */
        }
        in item problemStatementDescription : Products::ProblemStatementDescription :> inputs {
            doc
            /* The problem statement description is a brief description of the problem the system of interest is intended to solve. */
        }
        in item stakeholdersDescription : Products::StakeholdersDescription :> inputs {
            doc
            /* An informal description of the stakeholders, given by a human or an AI assistant as input to the process step. */
        }
        in item stakeholderNeedsDescription : Products::StakeholderNeedsDescription :> inputs {
            doc
            /* An informal description of the stakeholder needs, given by a human or an AI assistant as input to the process step. */
        }
        in item systemIdeaArchitectureDescription : Products::ArchitectureDescription :> inputs {
            doc
            /* The system idea architecture is a description of the proposed system. */
        }
        in item systemObjectivesDescription : Products::SystemObjectivesDescription :> inputs {
            doc
            /* An informal description of the system objectives, given by a human or an AI assistant as input to the process step. */
        }
        in item specificationArchitectureDescription : Products::ArchitectureDescription :> inputs {
            doc
            /* The architecture description that the specification contexts refine. */
        }
        in item useCaseDescriptions : Products::SystemUseCasesDescription :> inputs {
            doc
            /* The system use case descriptions are informal descriptions of the system use cases, given by a human or an AI assistant as input to the process step. */
        }
        in item systemRequirementsDescription : Products::SystemRequirementsDescription :> inputs {
            doc
            /* The system requirements description that the system specification refines. */
        }
        in item verificationArchitectureDescription : Products::ArchitectureDescription :> inputs {
            doc
            /* The architecture description that the verification cases refine. */
        }
        in item functionalArchitectureDescription : Products::ArchitectureDescription :> inputs {
            doc
            /* The functional architecture is a description of the functions and functional blocks of the solution system. */
        }
        in item logicalArchitectureDescription : Products::ArchitectureDescription :> inputs {
            doc
            /* The logical architecture is a description of the technology-independent building blocks of the solution system. */
        }
        in item productArchitectureDescription : Products::ArchitectureDescription :> inputs {
            doc
            /* The product architecture is a description of the concrete, physical or deployable building blocks of the solution system. */
        }

        first start then setupProject;
        first [0..1]setupProject then [0..1]modelBrownfieldSystem;
        first [0..1]modelBrownfieldSystem then [0..1]describeProblemStatement;
        first [0..1]describeProblemStatement then [0..1]identifyStakeholders;
        first [0..1]identifyStakeholders then [0..1]identifyStakeholderNeeds;
        first [0..1]identifyStakeholderNeeds then [0..1]describeSystemIdea;
        first [0..1]describeSystemIdea then [0..1]defineSystemObjectives;
        first [0..1]defineSystemObjectives then [0..1]specifySystem;
        first [0..1]specifySystem then [0..1]modelSolutionArchitecture;
        first [0..1]modelSolutionArchitecture then [0..1]modelSubProject;
        first [0..1]modelSubProject then [0..1]integrateSubProjects;
        first [0..1]integrateSubProjects then [0..1]specifyVerificationContext;
        first [0..1]specifyVerificationContext then [0..1]implementVerificationCases;
        first [0..1]implementVerificationCases then [0..1]performVerification;
        first [0..1]performVerification then done;

        // Flows for information coming from the outside or created by steps for project features.
        // A fork distributes the output product of a step to the steps that need it (out_<product>_<Step>) and
        // extracts the model elements that flow into the project features.

        // Project
        bind projectDescription = setupProject.projectDescription;
        flow from setupProject.projectProduct to forkProjectProduct.in_projectProduct;
        fork forkProjectProduct {
            in item in_projectProduct : Products::Project;
            out item out_projectOwnerProduct : Products::ProjectOwner = in_projectProduct.projectOwner;
        }

        // Brownfield System
        bind brownfieldArchitectureDescription = modelBrownfieldSystem.brownfieldArchitectureDescription;
        flow from modelBrownfieldSystem.brownfieldSystem to forkBrownfieldSystemProduct.in_brownfieldSystemProduct;
        fork forkBrownfieldSystemProduct {
            in item in_brownfieldSystemProduct : Products::BrownfieldSystem;
            out item out_brownfieldSystemProduct : Products::BrownfieldSystem = in_brownfieldSystemProduct;
            out part brownfieldContext : SYSMOD::SystemContext = in_brownfieldSystemProduct.brownfieldBlackBoxContext;
            out part brownfieldContextImpl : SYSMOD::SystemContext = in_brownfieldSystemProduct.brownfieldWhiteBoxContext;
        }
        flow from forkBrownfieldSystemProduct.brownfieldContext to thisProject.brownfieldContext;
        flow from forkBrownfieldSystemProduct.brownfieldContextImpl to thisProject.brownfieldContextImpl;

        // Problem Statement
        bind problemStatementDescription = describeProblemStatement.problemStatementDescription;
        flow from forkBrownfieldSystemProduct.out_brownfieldSystemProduct to describeProblemStatement.brownfieldSystem;
        flow from forkProjectProduct.out_projectOwnerProduct to describeProblemStatement.projectOwner;
        flow from describeProblemStatement.problemStatement to forkProblemStatement.in_problemStatementProduct;
        fork forkProblemStatement {
            in item in_problemStatementProduct : Products::ProblemStatement;
            out item out_problemStatementProduct_IdentifyStakeholders : Products::ProblemStatement = in_problemStatementProduct;
            out item out_problemStatementProduct_IdentifyStakeholderNeeds : Products::ProblemStatement = in_problemStatementProduct;
            out item out_problemStatementProduct_DescribeSystemIdea : Products::ProblemStatement = in_problemStatementProduct;
            out item out_problemStatementProduct_ModelSubProject : Products::ProblemStatement = in_problemStatementProduct;
            out concern problemStatement : SYSMOD::ExtendedConcern = in_problemStatementProduct.problemStatement;
        }
        flow from forkProblemStatement.problemStatement to thisProject.problemStatement;

        // Identify Stakeholders
        bind stakeholdersDescription = identifyStakeholders.stakeholdersDescription;
        flow from forkProblemStatement.out_problemStatementProduct_IdentifyStakeholders to identifyStakeholders.problemStatement;
        flow from identifyStakeholders.stakeholderList to forkIdentifyStakeholders.in_identifyStakeholdersProduct;
        fork forkIdentifyStakeholders {
            in item in_identifyStakeholdersProduct : Products::StakeholderList;
            out item out_identifyStakeholdersProduct : Products::StakeholderList = in_identifyStakeholdersProduct;
            out part projectStakeholders[1..*] : SYSMOD::ExtendedStakeholder = in_identifyStakeholdersProduct.projectStakeholders;
        }
        flow from forkIdentifyStakeholders.projectStakeholders to thisProject.projectStakeholders;

        // Identify Stakeholder Needs
        bind stakeholderNeedsDescription = identifyStakeholderNeeds.stakeholderNeedsDescription;
        flow from forkProblemStatement.out_problemStatementProduct_IdentifyStakeholderNeeds to identifyStakeholderNeeds.problemStatement;
        flow from forkIdentifyStakeholders.out_identifyStakeholdersProduct to identifyStakeholderNeeds.stakeholderList;
        flow from identifyStakeholderNeeds.stakeholderNeeds to forkIdentifyStakeholderNeeds.in_identifyStakeholderNeedsProduct;
        fork forkIdentifyStakeholderNeeds {
            in item in_identifyStakeholderNeedsProduct : Products::StakeholderNeeds;
            out item out_identifyStakeholderNeedsProduct_DescribeSystemIdea : Products::StakeholderNeeds = in_identifyStakeholderNeedsProduct;
            out item out_identifyStakeholderNeedsProduct_DefineSystemObjectives : Products::StakeholderNeeds = in_identifyStakeholderNeedsProduct;
            out item out_identifyStakeholderNeedsProduct_SpecifySystem : Products::StakeholderNeeds = in_identifyStakeholderNeedsProduct;
            out concern stakeholderNeeds : SYSMOD::ExtendedConcern = in_identifyStakeholderNeedsProduct.stakeholderNeeds;
        }
        flow from forkIdentifyStakeholderNeeds.stakeholderNeeds to thisProject.stakeholderNeeds;

        // System Idea
        bind systemIdeaArchitectureDescription = describeSystemIdea.systemIdeaArchitectureDescription;
        flow from forkProblemStatement.out_problemStatementProduct_DescribeSystemIdea to describeSystemIdea.problemStatement;
        flow from forkIdentifyStakeholderNeeds.out_identifyStakeholderNeedsProduct_DescribeSystemIdea to describeSystemIdea.stakeholderNeeds;
        flow from describeSystemIdea.systemIdea to forkDescribeSystemIdea.in_systemIdeaProduct;
        fork forkDescribeSystemIdea {
            in item in_systemIdeaProduct : Products::SystemIdeaSystem;
            out item out_systemIdeaProduct_DefineSystemObjectives : Products::SystemIdeaSystem = in_systemIdeaProduct;
            out item out_systemIdeaProduct_SpecifySystem : Products::SystemIdeaSystem = in_systemIdeaProduct;
            out part systemIdeaContext : SYSMOD::SystemContext = in_systemIdeaProduct.systemIdeaContext;
            out part systemIdeaContextImpl : SYSMOD::SystemContext = in_systemIdeaProduct.systemIdeaContextImpl;
        }
        flow from forkDescribeSystemIdea.systemIdeaContext to thisProject.systemIdeaContext;
        flow from forkDescribeSystemIdea.systemIdeaContextImpl to thisProject.systemIdeaContextImpl;

        // System Objectives
        bind systemObjectivesDescription = defineSystemObjectives.systemObjectivesDescription;
        flow from forkIdentifyStakeholderNeeds.out_identifyStakeholderNeedsProduct_DefineSystemObjectives to defineSystemObjectives.stakeholderNeeds;
        flow from forkDescribeSystemIdea.out_systemIdeaProduct_DefineSystemObjectives to defineSystemObjectives.systemIdea;
        flow from defineSystemObjectives.systemObjectives to forkDefineSystemObjectives.in_systemObjectivesProduct;
        fork forkDefineSystemObjectives {
            in item in_systemObjectivesProduct : Products::SystemObjectives;
            out item out_systemObjectivesProduct_SpecifySystem : Products::SystemObjectives = in_systemObjectivesProduct;
            out item out_systemObjectivesProduct_SpecifyTradeStudy : Products::SystemObjectives = in_systemObjectivesProduct;
            out concern systemObjectives : SYSMOD::SystemObjective = in_systemObjectivesProduct.systemObjectives;
        }
        flow from forkDefineSystemObjectives.systemObjectives to thisProject.systemObjectives;

        // Specify System
        bind specificationArchitectureDescription = specifySystem.specificationArchitectureDescription;
        bind useCaseDescriptions = specifySystem.useCaseDescriptions;
        bind systemRequirementsDescription = specifySystem.systemRequirementsDescription;
        bind verificationArchitectureDescription = specifySystem.verificationArchitectureDescription;
        flow from forkDescribeSystemIdea.out_systemIdeaProduct_SpecifySystem to specifySystem.systemIdea;
        flow from forkIdentifyStakeholderNeeds.out_identifyStakeholderNeedsProduct_SpecifySystem to specifySystem.stakeholderNeeds;
        flow from forkDefineSystemObjectives.out_systemObjectivesProduct_SpecifySystem to specifySystem.systemObjectives;
        flow from specifySystem.systemSpecification to forkSpecifySystem.in_systemSpecificationProduct;
        fork forkSpecifySystem {
            in item in_systemSpecificationProduct : Products::SystemSpecification;
            out item out_systemSpecificationProduct_ModelSolutionArchitecture : Products::SystemSpecification = in_systemSpecificationProduct;
            out item out_systemSpecificationProduct_ModelSubProject : Products::SystemSpecification = in_systemSpecificationProduct;
            out item out_systemSpecificationProduct_SpecifyVerificationContext : Products::SystemSpecification = in_systemSpecificationProduct;
            out item out_systemRequirementsProduct_SpecifyTradeStudy : Products::SystemRequirements = in_systemSpecificationProduct.systemRequirements;
            out part specificationContext : SYSMOD::SystemContext = in_systemSpecificationProduct.specificationSystem.specificationContext;
            out part specificationContextImpl : SYSMOD::SystemContext = in_systemSpecificationProduct.specificationSystem.specificationContextImpl;
            out requirement systemRequirementSpecification : SYSMOD::ExtendedRequirement = in_systemSpecificationProduct.systemRequirements.systemRequirementSpecification;
        }
        flow from forkSpecifySystem.specificationContext to thisProject.specificationContext;
        flow from forkSpecifySystem.specificationContextImpl to thisProject.specificationContextImpl;
        flow from forkSpecifySystem.systemRequirementSpecification to thisProject.systemRequirementSpecification;
        flow from specifySystem.verificationSpecification to forkSpecifyVerificationCases.in_verificationSpecificationProduct;
        fork forkSpecifyVerificationCases {
            in item in_verificationSpecificationProduct : Products::VerificationSpecification;
            out item out_verificationSpecificationProduct_ModelSubProject : Products::VerificationSpecification = in_verificationSpecificationProduct;
            out item out_verificationSpecificationProduct_SpecifyVerificationContext : Products::VerificationSpecification = in_verificationSpecificationProduct;
        }

        // Model Solution Architecture
        bind functionalArchitectureDescription = modelSolutionArchitecture.functionalArchitectureDescription;
        bind logicalArchitectureDescription = modelSolutionArchitecture.logicalArchitectureDescription;
        bind productArchitectureDescription = modelSolutionArchitecture.productArchitectureDescription;
        flow from forkSpecifySystem.out_systemSpecificationProduct_ModelSolutionArchitecture to modelSolutionArchitecture.systemSpecification;
        flow from modelSolutionArchitecture.functionalArchitecture to forkFunctionalArchitecture.in_functionalArchitectureProduct;
        fork forkFunctionalArchitecture {
            in item in_functionalArchitectureProduct : Products::FunctionalArchitecture;
            out part functionalContext : SYSMOD::SystemContext = in_functionalArchitectureProduct.functionalContext;
            out part functionalContextImpl : SYSMOD::SystemContext = in_functionalArchitectureProduct.functionalContextImpl;
        }
        flow from forkFunctionalArchitecture.functionalContext to thisProject.functionalContext;
        flow from forkFunctionalArchitecture.functionalContextImpl to thisProject.functionalContextImpl;
        flow from modelSolutionArchitecture.logicalArchitecture to forkLogicalArchitecture.in_logicalArchitectureProduct;
        fork forkLogicalArchitecture {
            in item in_logicalArchitectureProduct : Products::LogicalArchitecture;
            out part logicalContext : SYSMOD::SystemContext = in_logicalArchitectureProduct.logicalContext;
            out part logicalContextImpl : SYSMOD::SystemContext = in_logicalArchitectureProduct.logicalContextImpl;
            out ref functional2logical[0..1] : Allocations::Allocation = in_logicalArchitectureProduct.functional2logical;
            out ref functionalImpl2logicalImpl[0..1] : Allocations::Allocation = in_logicalArchitectureProduct.functionalImpl2logicalImpl;
        }
        flow from forkLogicalArchitecture.logicalContext to thisProject.logicalContext;
        flow from forkLogicalArchitecture.logicalContextImpl to thisProject.logicalContextImpl;
        flow from forkLogicalArchitecture.functional2logical to thisProject.functional2logical;
        flow from forkLogicalArchitecture.functionalImpl2logicalImpl to thisProject.functionalImpl2logicalImpl;
        flow from modelSolutionArchitecture.productArchitecture to forkProductArchitecture.in_productArchitectureProduct;
        fork forkProductArchitecture {
            in item in_productArchitectureProduct : Products::ProductArchitecture;
            out item out_productArchitectureProduct_ModelSubProject : Products::ProductArchitecture = in_productArchitectureProduct;
            out item out_productArchitectureProduct_IntegrateSubProjects : Products::ProductArchitecture = in_productArchitectureProduct;
            out part productContext : SYSMOD::SystemContext = in_productArchitectureProduct.productContext;
            out part productContextImpl : SYSMOD::SystemContext = in_productArchitectureProduct.productContextImpl;
            out ref logical2product[0..1] : Allocations::Allocation = in_productArchitectureProduct.logical2product;
            out ref logicalImpl2productImpl[0..1] : Allocations::Allocation = in_productArchitectureProduct.logicalImpl2productImpl;
        }
        flow from forkProductArchitecture.productContext to thisProject.productContext;
        flow from forkProductArchitecture.productContextImpl to thisProject.productContextImpl;
        flow from forkProductArchitecture.logical2product to thisProject.logical2product;
        flow from forkProductArchitecture.logicalImpl2productImpl to thisProject.logicalImpl2productImpl;

        // Sub-Projects
        flow from forkProblemStatement.out_problemStatementProduct_ModelSubProject to modelSubProject.problemStatement;
        flow from forkSpecifySystem.out_systemSpecificationProduct_ModelSubProject to modelSubProject.systemSpecification;
        flow from forkSpecifyVerificationCases.out_verificationSpecificationProduct_ModelSubProject to modelSubProject.verificationSpecification;
        flow from forkProductArchitecture.out_productArchitectureProduct_ModelSubProject to modelSubProject.productArchitecture;
        flow from modelSubProject.subProject to forkModelSubProject.in_subProject;
        fork forkModelSubProject {
            in occurrence in_subProject : SYSMOD::Project;
            out occurrence out_subProject_IntegrateSubProjects : SYSMOD::Project = in_subProject;
            out occurrence subProject : SYSMOD::Project = in_subProject;
        }
        flow from forkModelSubProject.subProject to thisProject.subProjects;
        flow from modelSubProject.requirementFlowDown.requirementFlowDowns to thisProject.requirementFlowDowns;

        // Integrate Sub-Projects: updates the white box product context with the product systems of the sub-projects
        flow from forkModelSubProject.out_subProject_IntegrateSubProjects to integrateSubProjects.subProjects;
        flow from forkProductArchitecture.out_productArchitectureProduct_IntegrateSubProjects to integrateSubProjects.productArchitecture;
        flow from integrateSubProjects.productArchitecture.productContextImpl to thisProject.productContextImpl;

        // Specify Verification Context
        flow from forkSpecifySystem.out_systemSpecificationProduct_SpecifyVerificationContext to specifyVerificationContext.systemSpecification;
        flow from forkSpecifyVerificationCases.out_verificationSpecificationProduct_SpecifyVerificationContext to specifyVerificationContext.verificationSpecification;
        flow from specifyVerificationContext.verificationSpecification to forkSpecifyVerificationContext.in_verificationSpecificationProduct;
        fork forkSpecifyVerificationContext {
            in item in_verificationSpecificationProduct : Products::VerificationSpecification;
            out item out_verificationSpecificationProduct_ImplementVerificationCases : Products::VerificationSpecification = in_verificationSpecificationProduct;
            out part verificationContext : SYSMOD::SystemContext = in_verificationSpecificationProduct.verificationContext;
        }
        flow from forkSpecifyVerificationContext.verificationContext to thisProject.verificationContext;

        // Implement Verification Cases
        flow from forkSpecifyVerificationContext.out_verificationSpecificationProduct_ImplementVerificationCases to implementVerificationCases.verificationSpecification;
        flow from implementVerificationCases.verificationSpecification to performVerification.verificationSpecification;
        flow from performVerification.verificationReports to thisProject.verificationContext.verificationReports;

        // Specify Trade Study: the decision context comes from the step that faces the architecture decision.
        flow from forkDefineSystemObjectives.out_systemObjectivesProduct_SpecifyTradeStudy to specifyTradeStudy.systemObjectives;
        flow from forkSpecifySystem.out_systemRequirementsProduct_SpecifyTradeStudy to specifyTradeStudy.systemRequirementSpecification;
        flow from specifyTradeStudy.tradeStudies to thisProject.tradeStudies;

        // Steps with their responsible (primary performer) and supporting roles (additional performers), and the owners
        // of the products of the steps. The roles follow the ISO/IEC/IEEE 15288 processes that the steps refine.
        connection :> responsibleFor connect projectManager to setupProject;
        connection :> productOwnership connect projectManager to setupProject.projectProduct;
        action setupProject : Methods::SetupProject :> submethods { @StepStatus; }

        connection :> responsibleFor connect systemArchitect to modelBrownfieldSystem;
        connection :> supports connect productManager to modelBrownfieldSystem;
        connection :> productOwnership connect systemArchitect to modelBrownfieldSystem.brownfieldSystem;
        action modelBrownfieldSystem : Methods::ModelBrownfieldSystem :> submethods { @StepStatus; }
        bind modelBrownfieldSystem.productManager = productManager;

        connection :> responsibleFor connect productManager to describeProblemStatement;
        connection :> supports connect requirementsEngineer to describeProblemStatement;
        connection :> productOwnership connect productManager to describeProblemStatement.problemStatement;
        action describeProblemStatement : Methods::DescribeProblemStatement :> submethods { @StepStatus; }
        bind describeProblemStatement.requirementsEngineer = requirementsEngineer;

        connection :> responsibleFor connect requirementsEngineer to identifyStakeholders;
        connection :> supports connect productManager to identifyStakeholders;
        connection :> productOwnership connect requirementsEngineer to identifyStakeholders.stakeholderList;
        action identifyStakeholders : Methods::IdentifyStakeholders :> submethods { @StepStatus; }
        bind identifyStakeholders.productManager = productManager;

        connection :> responsibleFor connect requirementsEngineer to identifyStakeholderNeeds;
        connection :> supports connect productManager to identifyStakeholderNeeds;
        connection :> productOwnership connect requirementsEngineer to identifyStakeholderNeeds.stakeholderNeeds;
        action identifyStakeholderNeeds : Methods::IdentifyStakeholderNeeds :> submethods { @StepStatus; }
        bind identifyStakeholderNeeds.productManager = productManager;

        connection :> responsibleFor connect productManager to describeSystemIdea;
        connection :> supports connect systemArchitect to describeSystemIdea;
        connection :> productOwnership connect productManager to describeSystemIdea.systemIdea;
        action describeSystemIdea : Methods::DescribeSystemIdea :> submethods { @StepStatus; }
        bind describeSystemIdea.systemArchitect = systemArchitect;

        connection :> responsibleFor connect productManager to defineSystemObjectives;
        connection :> supports connect systemArchitect to defineSystemObjectives;
        connection :> supports connect verificationEngineer to defineSystemObjectives;
        connection :> productOwnership connect productManager to defineSystemObjectives.systemObjectives;
        action defineSystemObjectives : Methods::DefineSystemObjectives :> submethods { @StepStatus; }
        bind defineSystemObjectives.systemArchitect = systemArchitect;
        bind defineSystemObjectives.verificationEngineer = verificationEngineer;

        connection :> responsibleFor connect requirementsEngineer to specifySystem;
        connection :> supports connect systemArchitect to specifySystem;
        connection :> supports connect verificationEngineer to specifySystem;
        connection :> productOwnership connect requirementsEngineer to specifySystem.systemSpecification;
        connection :> productOwnership connect verificationEngineer to specifySystem.verificationSpecification;
        action specifySystem : Methods::SpecifySystem :> submethods { @StepStatus; }
        bind specifySystem.verificationEngineer = verificationEngineer;
        bind specifySystem.systemArchitect = systemArchitect;

        connection :> responsibleFor connect systemArchitect to modelSolutionArchitecture;
        connection :> supports connect designEngineer to modelSolutionArchitecture;
        connection :> productOwnership connect systemArchitect to modelSolutionArchitecture.functionalArchitecture;
        connection :> productOwnership connect systemArchitect to modelSolutionArchitecture.logicalArchitecture;
        connection :> productOwnership connect systemArchitect to modelSolutionArchitecture.productArchitecture;
        action modelSolutionArchitecture : Methods::ModelSolutionArchitecture :> submethods { @StepStatus; }
        bind modelSolutionArchitecture.designEngineer = designEngineer;

        connection :> responsibleFor connect systemArchitect to modelSubProject;
        connection :> supports connect projectManager to modelSubProject;
        connection :> supports connect requirementsEngineer to modelSubProject;
        connection :> productOwnership connect projectManager to modelSubProject.subProject;
        connection :> productOwnership connect systemArchitect to modelSubProject.requirementFlowDown;
        action modelSubProject : Methods::ModelSubProject :> submethods { @StepStatus; }
        bind modelSubProject.projectManager = projectManager;
        bind modelSubProject.requirementsEngineer = requirementsEngineer;

        connection :> responsibleFor connect systemArchitect to integrateSubProjects;
        connection :> supports connect integrationEngineer to integrateSubProjects;
        connection :> productOwnership connect systemArchitect to integrateSubProjects.productArchitecture;
        action integrateSubProjects : Methods::IntegrateSubProjects :> submethods { @StepStatus; }
        bind integrateSubProjects.integrationEngineer = integrationEngineer;

        connection :> responsibleFor connect verificationEngineer to specifyVerificationContext;
        connection :> supports connect systemArchitect to specifyVerificationContext;
        connection :> supports connect testEngineer to specifyVerificationContext;
        connection :> productOwnership connect verificationEngineer to specifyVerificationContext.verificationSpecification;
        action specifyVerificationContext : Methods::SpecifyVerificationContext :> submethods { @StepStatus; }
        bind specifyVerificationContext.systemArchitect = systemArchitect;
        bind specifyVerificationContext.testEngineer = testEngineer;

        connection :> responsibleFor connect testEngineer to implementVerificationCases;
        connection :> supports connect verificationEngineer to implementVerificationCases;
        connection :> productOwnership connect testEngineer to implementVerificationCases.verificationSpecification;
        action implementVerificationCases : Methods::ImplementVerificationCases :> submethods { @StepStatus; }
        bind implementVerificationCases.verificationEngineer = verificationEngineer;

        connection :> responsibleFor connect testEngineer to performVerification;
        connection :> supports connect verificationEngineer to performVerification;
        connection :> productOwnership connect testEngineer to performVerification.verificationReports;
        action performVerification : Methods::PerformVerification :> submethods { @StepStatus; }
        bind performVerification.verificationEngineer = verificationEngineer;

        // No succession: performed for any architecture decision with alternatives.
        connection :> responsibleFor connect systemArchitect to specifyTradeStudy;
        connection :> supports connect systemAnalyst to specifyTradeStudy;
        connection :> productOwnership connect systemArchitect to specifyTradeStudy.tradeStudyReport;
        action specifyTradeStudy : Methods::SpecifyTradeStudy [0..*] :> submethods { @StepStatus; }
        bind specifyTradeStudy.systemAnalyst = systemAnalyst;
        view sysmodMapView :> views, setupProject.sysmodMapView {
            doc /* The SYSMOD Map of the project with the StepStatus of each step of this process: which cells are done, in progress, or open. The overview of the project for the project manager and the project team. */
        }
    }

    package Roles {
        doc
        /* The roles defined in the SYSMOD methodology. Each SYSMOD role specializes a role of ISO15288::Roles,
         * which is derived from the ISO/IEC/IEEE 15288 processes, and adds the responsibilities in the SYSMOD steps. A SYSMOD
         * role inherits the concerns of its ISO/IEC/IEEE 15288 role (ISO15288::Concerns). The ISO/IEC/IEEE 15288 roles
         * without a SYSMOD specialization (e.g., DesignEngineer, SystemAnalyst) are used directly. */

        part def ProjectMember {
            doc /* A generic project member who participates in the SYSMOD project. The base role of all SYSMOD roles. */
        }

        part def ProjectManager :> ISO15288::Roles::ProjectManager, ProjectMember {
            doc
            /* The project manager who is responsible for the overall project planning, execution, and delivery. A sub role of the ProjectManager
            * defined in the ISO/IEC/IEEE 15288 standard. */
            item sysmodApplicationCompetency : SECompetency::Competencies::SYSMODApplication :> requiredCompetencies;
        }

        part def ProductOwner :> ISO15288::Roles::ProductManager, ProjectMember {
            doc
            /* The product owner who is responsible for the problem statement, the system idea, and the system objectives.
            * In a SYSMOD project, the project owner typically plays this role, since the project owner is the stakeholder
            * of the problem statement. A sub role of the ProductManager defined in the ISO/IEC/IEEE 15288 standard. */
        }

        part def RequirementsEngineer :> ISO15288::Roles::RequirementsEngineer, ProjectMember {
            doc
            /* The requirements engineer who elicits the stakeholder needs and specifies the requirements of the system of interest,
            * e.g., the stakeholder requirements and the system requirements. A sub role of the RequirementsEngineer
            * defined in the ISO/IEC/IEEE 15288 standard. */
            item sysmodApplicationCompetency : SECompetency::Competencies::SYSMODApplication :> requiredCompetencies;
            item sysmlModelingCompetency : SECompetency::Competencies::SysMLModeling :> requiredCompetencies;
        }

        part def SystemArchitect :> ISO15288::Roles::SystemArchitect, ProjectMember {
            doc
            /* The system architect who is responsible for the architecture steps of SYSMOD, e.g., the system context, the
            * logical and product architecture, and the architecture decisions and trade studies. A sub role of the SystemArchitect
            * defined in the ISO/IEC/IEEE 15288 standard. */
            item sysmodApplicationCompetency : SECompetency::Competencies::SYSMODApplication :> requiredCompetencies;
            item sysmlModelingCompetency : SECompetency::Competencies::SysMLModeling :> requiredCompetencies;
        }

        part def VerificationEngineer :> ISO15288::Roles::VerificationEngineer, ISO15288::Roles::ValidationEngineer, ProjectMember {
            doc
            /* The verification engineer who specifies the verification and the validation: the verification context and the
            * verification cases that provide objective evidence that the system of interest fulfills its requirements and,
            * with the view of validation, its system objectives in its intended use. The test engineer performs the
            * verification. SYSMOD merges the VerificationEngineer and the ValidationEngineer defined in the ISO/IEC/IEEE 15288
            * standard into this role, a sub role of both. */
            item sysmodApplicationCompetency : SECompetency::Competencies::SYSMODApplication :> requiredCompetencies;
            item sysmlModelingCompetency : SECompetency::Competencies::SysMLModeling :> requiredCompetencies;
        }

        part def TestEngineer :> ISO15288::Roles::VerificationEngineer, ProjectMember {
            doc
            /* A verification engineer who performs the verification: executes the verification cases on the system of interest,
            * e.g., on a test bench, and documents the results in the verification reports. A sub role of the VerificationEngineer
            * derived from the ISO/IEC/IEEE 15288 Verification process: the verification engineer specifies the verification,
            * the test engineer performs it. */
            item testExecutionCompetency : SECompetency::Competencies::TestExecution :> requiredCompetencies;
        }
    }
    
    package Methods {
        doc
        /* The methods of the SYSMOD steps (MBSEMethodology::Method): one action definition per step of SYSMODDefaultProcess,
         * e.g., SpecifySystem for the step specifySystem. A method describes how the step is performed: its model elements
         * are the parameters (e.g., the concern problemStatement), and the products that contain them (package Products)
         * subset inputs or outputs and bind their references to these parameters, so the output product of one step is the
         * input product of others. Methods with nested steps (SetupProject, SpecifySystem, ModelSolutionArchitecture) define them as
         * submethods; the primary performer of the step is responsible for them unless a nested responsibleFor connection
         * assigns another role. Each method refines one or more ISO/IEC/IEEE 15288 processes (#refinement dependencies below).
         * Each method declares the capabilities to which it contributes (providedCapabilities, library SECapability).
         * Each method types its primary performer (redefinition of primaryPerformer) and names its additional performers
         * (subsets of additionalPerformers); SYSMODDefaultProcess connects its roles to them (responsibleFor, supports, and
         * binds of the additional performers) and assigns the owners of the products.
         */

        action def SetupProject :> MBSEMethodology::Method {
            doc /* Sets up a new SYSMOD project by assigning the project owner, purpose, and scope, and sets up its MBSE infrastructure in the nested step setupMBSEInfrastructure. Covers parts of the ISO 15288 Project Planning process and, with the nested step, the Infrastructure Management process. */
            item projectSetupCapability : SECapability::Capabilities::ProjectSetupCapability :> providedCapabilities;
            attribute :>> purpose default "Makes clear what the project is about: its scope, i.e., what is part of the project and also what is not, who is in charge of the project, and the purpose of the project.";
            ref occurrence project : SYSMOD::Project :>> this {
                doc /* The project that is set up. */
            }

            in item projectDescription : Products::ProjectDescription :> inputs {
                doc
                /* The project description contains the basic information about the project, including the project owner and the project purpose. */
            }
            out item projectProduct : Products::Project :> outputs {
                doc /* The project cover as product: the project and its project owner. */
            }

            ref part :>> primaryPerformer : Roles::ProjectManager {
                doc /* The primary performer of the setup project action. */
            }

            bind projectProduct.project = project;
            bind projectProduct.projectOwner.projectOwner = project.projectOwner;

            assign project.projectOwner.name := projectDescription.projectOwnerName;
            assign project.purpose := projectDescription.projectPurpose;
            assign project.scope := projectDescription.projectScope;

            action setupMBSEInfrastructure : MBSEMethodology::Method :> submethods {
                @StepStatus;
                doc /* Sets up the MBSE infrastructure for the project, including necessary tools, repositories, and initial configurations,
                     * i.e., the MBSE environment whose rootProduct is the project. Refines the ISO 15288 Infrastructure Management process. */
                item modelingEnvironmentCapability : SECapability::Capabilities::ModelingEnvironmentCapability :> providedCapabilities;
            }

            view projectView :> views, projectProduct.projectView {
                doc /* The project cover as tree diagram: the project with the purpose, the scope, and the project owner that the step assigns. */
            }
            view projectAIView :> views, projectProduct.projectAIView {
                doc /* The project cover as AI-generated one-page overview without SysML notation, for the project owner and other readers who do not read SysML. */
            }
            view sysmodMapView :> views, projectProduct.sysmodMapView {
                doc /* The SYSMOD Map of the new project: the title block with the purpose and the project owner; the following steps fill its cells. */
            }
        }

        action def ModelBrownfieldSystem :> MBSEMethodology::Method {
            doc
            /* Models the existing (brownfield) system and its actors as black box context (brownfieldContext) and white box context (brownfieldContextImpl), based on a given description of the existing architecture. Optional for greenfield projects. Refines the ISO 15288 Business or Mission Analysis process. */
            item brownfieldUnderstandingCapability : SECapability::Capabilities::BrownfieldUnderstandingCapability :> providedCapabilities;
            ref part :>> primaryPerformer : ISO15288::Roles::SystemArchitect {
                doc /* The system architect, who is responsible for the step. */
            }
            ref part productManager : ISO15288::Roles::ProductManager :> additionalPerformers {
                doc /* The product manager, who knows the existing system and its use. */
            }
            in item brownfieldArchitectureDescription : Products::ArchitectureDescription :> inputs {
                doc /* The informal description of the existing system and its actors, e.g., a text, sketch, or document. */
            }
            out item brownfieldSystem : Products::BrownfieldSystem :> outputs;

            view brownfieldSystemContextView :> views, brownfieldSystem.brownfieldSystemContextView {
                doc /* The black box and white box brownfield contexts as interconnection diagram: the existing system with its actors and its inner structure, as the step models them from the description of the existing architecture. */
            }
            view brownfieldArchitectureView :> views, brownfieldSystem.brownfieldArchitectureView {
                doc /* The white box brownfield context as architecture: the building blocks of the existing system with their ports, interfaces, and connections, the base of the system idea and the architectures of the new system. */
            }
            view brownfieldArchitectureAIView :> views, brownfieldSystem.brownfieldArchitectureAIView {
                doc /* The white box brownfield context as AI-generated architecture picture, to check the model of the existing system with the product manager and other readers who do not read SysML. */
            }            
        }

        action def DescribeProblemStatement :> MBSEMethodology::Method {
            doc
            /* Describes the problem statement: a solution-free elevator pitch of the problem, with the brownfield system as subject and the project owner as stakeholder. Refines the ISO 15288 Business or Mission Analysis process. */
            item problemFramingCapability : SECapability::Capabilities::ProblemFramingCapability :> providedCapabilities;
            ref part :>> primaryPerformer : ISO15288::Roles::ProductManager {
                doc /* The product manager, who is responsible for the step. */
            }
            ref part requirementsEngineer : ISO15288::Roles::RequirementsEngineer :> additionalPerformers {
                doc /* The requirements engineer, who supports the description of the problem statement. */
            }
            in item problemStatementDescription : Products::ProblemStatementDescription :> inputs {
                doc
                /* The problem statement is a brief description of the problem the system of interest is intended to solve. */
            }
            in item projectOwner : Products::ProjectOwner :> inputs {
                doc /* The project owner, the stakeholder of the problem statement. */
            }
            in item brownfieldSystem[0..1] : Products::BrownfieldSystem :> inputs {
                doc /* The existing system, whose system of interest is the subject of the problem statement. */
            }
            out item problemStatement : Products::ProblemStatement :> outputs {
                doc /* The problem statement as product. */
            }
            view problemStatementView :> views, problemStatement.problemStatementView {
                doc /* The problem statement as tree diagram with the project owner as stakeholder and the brownfield system as subject, as the step describes it. */
            }
            view problemStatementAIView :> views, problemStatement.problemStatementAIView {
                doc /* The problem statement as AI-generated one-page card without SysML notation, for the project owner and other readers who do not read SysML. */
            }
        }

        action def IdentifyStakeholders :> MBSEMethodology::Method {
            doc
            /* Identifies the stakeholders of the project based on the problem statement and assesses their risk, effort, and categories. Refines the ISO 15288 Business or Mission Analysis process (identification of the major stakeholders) and the Stakeholder Needs and Requirements Definition process. */
            item stakeholderEngagementCapability : SECapability::Capabilities::StakeholderEngagementCapability :> providedCapabilities;
            ref part :>> primaryPerformer : ISO15288::Roles::RequirementsEngineer {
                doc /* The requirements engineer, who is responsible for the step. */
            }
            ref part productManager : ISO15288::Roles::ProductManager :> additionalPerformers {
                doc /* The product manager, who knows the stakeholders of the product. */
            }

            in item stakeholdersDescription : Products::StakeholdersDescription :> inputs {
                doc /* An informal description of the stakeholders, given by a human or an AI assistant as input to the process step. */
            }
            in item problemStatement : Products::ProblemStatement :> inputs {
                doc /* The problem statement whose stakeholders are identified. */
            }
            out item stakeholderList : Products::StakeholderList :> outputs {
                doc /* The stakeholders of the project are individuals and organizations that have an interest in the system. The list includes the project owner retrieved from the problemStatement.*/
            }
            view stakeholdersView :> views, stakeholderList.stakeholdersView {
                doc /* The stakeholders that the step identifies, including the project owner, with their risk, effort, and categories. */
            }
        }

        action def IdentifyStakeholderNeeds :> MBSEMethodology::Method {
            doc
            /* Identifies the needs of the stakeholders at intent level, framed by the problem statement and traced to the stakeholders they come from. Refines the ISO 15288 Stakeholder Needs and Requirements Definition process. */
            item stakeholderEngagementCapability : SECapability::Capabilities::StakeholderEngagementCapability :> providedCapabilities;
            ref part :>> primaryPerformer : ISO15288::Roles::RequirementsEngineer {
                doc /* The requirements engineer, who is responsible for the step. */
            }
            ref part productManager : ISO15288::Roles::ProductManager :> additionalPerformers {
                doc /* The product manager, who supports the identification of the stakeholder needs. */
            }
            in item stakeholderNeedsDescription : Products::StakeholderNeedsDescription :> inputs {
                doc /* An informal description of the stakeholder needs, given by a human or an AI assistant as input to the process step. */
            }
            in item problemStatement : Products::ProblemStatement :> inputs {
                doc /* The problem statement that frames the stakeholder needs. */
            }
            in item stakeholderList : Products::StakeholderList :> inputs {
                doc /* The stakeholders whose needs are identified. */
            }
            out item stakeholderNeeds : Products::StakeholderNeeds :> outputs {
                doc /* The stakeholder needs. */
            }
            view stakeholderNeedsView :> views, stakeholderNeeds.stakeholderNeedsView {
                doc /* The stakeholder needs that the step identifies as tree diagram, framed by the problem statement and traced to the stakeholders they come from. */
            }
        }

        action def DescribeSystemIdea :> MBSEMethodology::Method {
            doc
            /* Describes the system idea: a conceptual, elevator-pitch-style outline of the new or changed system that answers the problem statement and the stakeholder needs, as black box (systemIdeaContext) and white box (systemIdeaContextImpl) context. Refines the ISO 15288 Business or Mission Analysis process. */
            item systemIdeaDevelopmentCapability : SECapability::Capabilities::SystemIdeaDevelopmentCapability :> providedCapabilities;
            ref part :>> primaryPerformer : ISO15288::Roles::ProductManager {
                doc /* The product manager, who is responsible for the step. */
            }
            ref part systemArchitect : ISO15288::Roles::SystemArchitect :> additionalPerformers {
                doc /* The system architect, who supports the system idea with the view of the architecture. */
            }
            in item systemIdeaArchitectureDescription : Products::ArchitectureDescription :> inputs {
                doc /* The informal description of the system idea, e.g., a text, sketch, or document. */
            }
            in item problemStatement : Products::ProblemStatement :> inputs {
                doc /* The problem statement that the system idea answers. */
            }
            in item stakeholderNeeds : Products::StakeholderNeeds :> inputs {
                doc /* The stakeholder needs that the system idea answers. */
            }
            out item systemIdea : Products::SystemIdeaSystem :> outputs {
                doc /* The system idea. */
            }
            view systemIdeaView :> views, systemIdea.systemIdeaView {
                doc /* The black box and white box system idea contexts as interconnection diagram: the outline of the new or changed system and its actors, as the step describes it. */
            }
        }

        action def DefineSystemObjectives :> MBSEMethodology::Method {
            doc
            /* Defines the system objectives: the measurable goals of the system idea, agreed with the project owner. Each objective is a SystemObjective with the system idea as subject, its measures of effectiveness (MOE) and measures of performance (MOP), and their target values. The system objectives frame the stakeholder needs and direct the development: they are the basis for the system requirements, for validation, and for the criteria of trade studies. Refines the ISO 15288 Business or Mission Analysis process. */
            item objectiveSettingCapability : SECapability::Capabilities::ObjectiveSettingCapability :> providedCapabilities;
            ref part :>> primaryPerformer : ISO15288::Roles::ProductManager {
                doc /* The product manager, who is responsible for the step. */
            }
            ref part systemArchitect : ISO15288::Roles::SystemArchitect :> additionalPerformers {
                doc /* The system architect, who supports the system objectives with the view of the architecture. */
            }
            ref part verificationEngineer : Roles::VerificationEngineer :> additionalPerformers {
                doc /* The verification engineer, who supports the system objectives with the view of validation. */
            }
            in item systemObjectivesDescription : Products::SystemObjectivesDescription :> inputs {
                doc /* The informal description of the system objectives. */
            }
            in item stakeholderNeeds : Products::StakeholderNeeds :> inputs {
                doc /* The stakeholder needs that the system objectives frame. */
            }
            in item systemIdea : Products::SystemIdeaSystem :> inputs {
                doc /* The white box context of the system idea, whose system is the subject of the system objectives. */
            }
            out item systemObjectives : Products::SystemObjectives :> outputs {
                doc /* The system objectives. */
            }
            view systemObjectivesView :> views, systemObjectives.systemObjectivesView {
                doc /* The system objectives that the step defines as tree diagram, with their measures of effectiveness and performance, the system idea as subject, and the stakeholder needs they frame. */
            }
        }

        action def SpecifySystem :> MBSEMethodology::Method {
            doc
            /* Specifies the system based on the system idea, the system objectives, and the stakeholder needs: the specification contexts, the system use cases, the system requirements, and the verification cases that verify them against the black box specification system. Refines the ISO 15288 System Requirements Definition process and the preparation of the ISO 15288 Verification process. */
            item systemSpecificationCapability : SECapability::Capabilities::SystemSpecificationCapability :> providedCapabilities;
            item verificationPreparationCapability : SECapability::Capabilities::VerificationPreparationCapability :> providedCapabilities;
            ref part :>> primaryPerformer : ISO15288::Roles::RequirementsEngineer {
                doc /* The requirements engineer, who is responsible for the step. */
            }
            ref part systemArchitect : ISO15288::Roles::SystemArchitect :> additionalPerformers {
                doc /* The system architect, who supports the specification contexts and the system requirements with the view of the architecture. */
            }
            in item specificationArchitectureDescription : Products::ArchitectureDescription :> inputs {
                doc /* The architecture description that the specification contexts refine. */
            }
            in item useCaseDescriptions : Products::SystemUseCasesDescription :> inputs {
                doc /* The system use case descriptions that the system specification refines. */
            }
            in item systemRequirementsDescription : Products::SystemRequirementsDescription :> inputs {
                doc /* The system requirements description that the system specification refines. */
            }
            in item verificationArchitectureDescription : Products::ArchitectureDescription :> inputs {
                doc /* The architecture description that the verification cases refine. */
            }
            in item systemIdea : Products::SystemIdeaSystem :> inputs {
                doc /* The system idea that the specification contexts refine. */
            }
            in item stakeholderNeeds : Products::StakeholderNeeds :> inputs {
                doc /* The stakeholder needs that the system specification addresses. */
            }
            in item systemObjectives : Products::SystemObjectives :> inputs {
                doc /* The system objectives that the system specification addresses. */
            }
            out item systemSpecification : Products::SystemSpecification :> outputs {
                doc /* The system specification as product: the specification contexts with the system use cases, and the system requirements. */
            }
            out item verificationSpecification : Products::VerificationSpecification :> outputs {
                doc /* The verification specification as product: the verification architecture description with the verification cases. */
            }


            // The primary performer of the step, by default the requirements engineer, is responsible for the nested steps
            // (MBSEMethodology::Method::responsibleFor), except for specifyVerificationCases.
            ref part verificationEngineer : ISO15288::Roles::VerificationEngineer :> additionalPerformers {
                doc /* The verification engineer, who is responsible for the verification cases and supports the system requirements. */
            }
            connection :> responsibleFor connect verificationEngineer to specifyVerificationCases;
            connection :> supports connect primaryPerformer to specifyVerificationCases;
            connection :> supports connect verificationEngineer to specifySystemRequirements;

            first start then modelSpecificationContext;
            first [0..1]modelSpecificationContext then [0..1]identifyUseCases;
            first [0..1]identifyUseCases then [0..1]specifySystemRequirements;
            first [0..1]specifySystemRequirements then [0..1]specifyVerificationCases;
            first [0..1]specifyVerificationCases then done;

            // Model Specification Context
            bind specificationArchitectureDescription = modelSpecificationContext.specificationArchitectureDescription;
            bind systemIdea = modelSpecificationContext.systemIdea;
            flow from modelSpecificationContext.specificationSystem to forkModelSpecificationContext.in_specificationSystemProduct;
            fork forkModelSpecificationContext {
                in item in_specificationSystemProduct : Products::SpecificationSystem;
                out item out_specificationSystemProduct_identifyUseCases : Products::SpecificationSystem = in_specificationSystemProduct;
                out item out_specificationSystemProduct_specifySystemRequirements : Products::SpecificationSystem = in_specificationSystemProduct;
                out item out_specificationSystemProduct_specifyVerificationCases : Products::SpecificationSystem = in_specificationSystemProduct;
            }
            bind modelSpecificationContext.specificationSystem = SpecifySystem::systemSpecification.specificationSystem;

            // Identify Use Cases
            bind useCaseDescriptions = identifyUseCases.useCaseDescriptions;
            bind stakeholderNeeds = identifyUseCases.stakeholderNeeds;
            flow from forkModelSpecificationContext.out_specificationSystemProduct_identifyUseCases to identifyUseCases.specificationSystem;
            bind identifyUseCases.systemUseCases = SpecifySystem::systemSpecification.systemUseCases;

            // Specify System Requirements
            bind systemRequirementsDescription = specifySystemRequirements.systemRequirementsDescription;
            bind stakeholderNeeds = specifySystemRequirements.stakeholderNeeds;
            bind systemObjectives = specifySystemRequirements.systemObjectives;
            flow from forkModelSpecificationContext.out_specificationSystemProduct_specifySystemRequirements to specifySystemRequirements.specificationSystem;
            bind specifySystemRequirements.systemRequirements = SpecifySystem::systemSpecification.systemRequirements;

            // Specify Verification Cases
            bind verificationArchitectureDescription = specifyVerificationCases.verificationArchitectureDescription;
            flow from forkModelSpecificationContext.out_specificationSystemProduct_specifyVerificationCases to specifyVerificationCases.specificationSystem;
            flow from specifySystemRequirements.systemRequirements to specifyVerificationCases.systemRequirements;
            bind specifyVerificationCases.verificationSpecification = SpecifySystem::verificationSpecification;

            action modelSpecificationContext : MBSEMethodology::Method :> submethods {
                @StepStatus;
                doc
                /* Models the black box and white box specification contexts by refining the system idea contexts: the actors at the system boundary in the black box context, and the subparts or attributes of the system used by use cases and requirements in the white box context. */
                in item specificationArchitectureDescription : Products::ArchitectureDescription :> inputs;
                in item systemIdea : Products::SystemIdeaSystem :> inputs;
                out item specificationSystem : Products::SpecificationSystem :> outputs;               
                view specificationSystemView :> views, specificationSystem.specificationSystemView {
                    doc /* The black box and white box specification contexts that the nested step models as interconnection diagram: the system boundary with the actors, the system ports, and the actor/system interfaces. */
                }
            }
            action identifyUseCases : MBSEMethodology::Method :> submethods {
                @StepStatus;
                doc
                /* Identifies the system use cases of the specification context that describe how the actors interact with the system. */
                in item useCaseDescriptions : Products::SystemUseCasesDescription :> inputs;
                in item stakeholderNeeds : Products::StakeholderNeeds :> inputs;
                in item specificationSystem : Products::SpecificationSystem :> inputs;
                out item systemUseCases : Products::SystemUseCases :> outputs;
                view useCasesView :> views, systemUseCases.useCasesView {
                    doc /* The system use cases that the nested step identifies as tree diagram, with their actors and the system as subject. */
                }
                view useCaseFlowView :> views, systemUseCases.useCaseFlowView {
                    doc /* The flow of each system use case that the nested step identifies as action flow diagram, step by step. */
                }
            }
            action specifySystemRequirements : MBSEMethodology::Method :> submethods {
                @StepStatus;
                doc
                /* Specifies the verifiable, solution-neutral system requirements that frame the stakeholder needs. */
                in item systemRequirementsDescription : Products::SystemRequirementsDescription :> inputs;
                in item stakeholderNeeds : Products::StakeholderNeeds :> inputs;
                in item specificationSystem : Products::SpecificationSystem :> inputs;
                in item systemObjectives : Products::SystemObjectives :> inputs;
                out item systemRequirements : Products::SystemRequirements :> outputs;
                view systemRequirementsView :> views, systemRequirements.systemRequirementsView {
                    doc /* The system requirements that the nested step specifies as table, with the stakeholder needs they frame. */
                }
            }
            action specifyVerificationCases : MBSEMethodology::Method :> submethods {
                @StepStatus;
                doc
                /* Specifies the verification cases of the system requirements against the black box specification system, alongside specifySystemRequirements and before any solution architecture exists: a verification case definition per verification case with the objective (verify) and the verdict (e.g., VerificationCases::PassIf), and a verification case usage in the verification context of the project, typed by the definition and subsetting verificationCases. The step returns the updated verification context. The VerificationEngineer is a stakeholder of this step and specifies the verification cases together with the RequirementsEngineer (concern VerificationCoverage), so that both specify the verification in SysML, whether by analysis or test, rather than in a separate test language. The test systems and the system of interest of the verification context follow in SpecifyVerificationContext. */
                in item verificationArchitectureDescription : Products::ArchitectureDescription :> inputs;
                in item specificationSystem : Products::SpecificationSystem :> inputs;
                in item systemRequirements : Products::SystemRequirements :> inputs;
                out item verificationSpecification : Products::VerificationSpecification :> outputs;
                view verificationMatrixView :> views, verificationSpecification.verificationMatrixView {
                    doc /* The verification cases that the nested step specifies and the system requirements they verify as matrix, to review the verification coverage while the system is specified. */
                }
            }
            view specificationSystemView :> views, systemSpecification.specificationSystemView {
                doc /* The specification contexts of the system specification as interconnection diagram (nested step modelSpecificationContext). */
            }
            view useCasesView :> views, systemSpecification.useCasesView {
                doc /* The system use cases of the system specification as tree diagram (nested step identifyUseCases). */
            }
            view systemRequirementsView :> views, systemSpecification.systemRequirementsView {
                doc /* The system requirements of the system specification as table (nested step specifySystemRequirements). */
            }
            view verificationMatrixView :> views, verificationSpecification.verificationMatrixView {
                doc /* The verification cases and the system requirements they verify as matrix (nested step specifyVerificationCases). */
            }
        }

        action def ModelSolutionArchitecture :> MBSEMethodology::Method {
            doc
            /* Models the solution architecture based on the specification contexts and the system requirements, in the nested steps modelFunctionalArchitecture (optional), modelLogicalArchitecture (optional), and modelProductArchitecture (optional), in this order. Each nested step creates the black box and the white box context of its architecture; the logical and product steps also create the allocations from the preceding architecture. Refines the ISO 15288 System Architecture Definition process. */
            item architectureDevelopmentCapability : SECapability::Capabilities::ArchitectureDevelopmentCapability :> providedCapabilities;
            ref part :>> primaryPerformer : ISO15288::Roles::SystemArchitect {
                doc /* The system architect, who is responsible for the step. */
            }
            in item functionalArchitectureDescription[0..1] : Products::ArchitectureDescription :> inputs {
                doc /* The informal description of the functional architecture. */
            }
            in item logicalArchitectureDescription[0..1] : Products::ArchitectureDescription :> inputs {
                doc /* The informal description of the logical architecture. */
            }
            in item productArchitectureDescription[0..1] : Products::ArchitectureDescription :> inputs {
                doc /* The informal description of the product architecture. */
            }
            in item systemSpecification : Products::SystemSpecification :> inputs {
                doc /* The system specification: the specification contexts that the architectures specialize and the system requirements that the elements of the architectures refine. */
            }

            out item functionalArchitecture[0..1] : Products::FunctionalArchitecture :> outputs {
                doc /* The functional architecture. */
            }
            out item logicalArchitecture[0..1] : Products::LogicalArchitecture :> outputs {
                doc /* The logical architecture. */
            }
            out item productArchitecture[0..1] : Products::ProductArchitecture :> outputs {
                doc /* The product architecture. */
            }

            // The primary performer of the step, by default the system architect, is responsible for the nested steps
            // (MBSEMethodology::Method::responsibleFor).
            ref part designEngineer : ISO15288::Roles::DesignEngineer :> additionalPerformers {
                doc /* The design engineer, who supports the modeling of the product architecture. */
            }
            connection :> supports connect designEngineer to modelProductArchitecture;

            first start then [0..1]modelFunctionalArchitecture;
            first [0..1]modelFunctionalArchitecture then [0..1]modelLogicalArchitecture;
            first [0..1]modelLogicalArchitecture then [0..1]modelProductArchitecture;
            first [0..1]modelProductArchitecture then done;


            // Modeling the functional architecture
            bind functionalArchitectureDescription = modelFunctionalArchitecture.functionalArchitectureDescription;
            bind systemSpecification = modelFunctionalArchitecture.systemSpecification;
            flow from modelFunctionalArchitecture.functionalArchitecture to forkModelFunctionalArchitecture.in_functionalArchitecture;
            fork forkModelFunctionalArchitecture {
                in item in_functionalArchitecture : Products::FunctionalArchitecture;
                out item out_functionalArchitecture_ModelLogicalArchitecture : Products::FunctionalArchitecture = in_functionalArchitecture;
                out item out_functionalArchitecture_ModelProductArchitecture : Products::FunctionalArchitecture = in_functionalArchitecture;
            }
            bind modelFunctionalArchitecture.functionalArchitecture = functionalArchitecture;

            // Modeling the logical architecture
            bind logicalArchitectureDescription = modelLogicalArchitecture.logicalArchitectureDescription;
            bind systemSpecification = modelLogicalArchitecture.systemSpecification;
            flow from forkModelFunctionalArchitecture.out_functionalArchitecture_ModelLogicalArchitecture to modelLogicalArchitecture.functionalArchitecture;
            bind modelLogicalArchitecture.logicalArchitecture = logicalArchitecture;

            // Modeling the product architecture
            bind productArchitectureDescription = modelProductArchitecture.productArchitectureDescription;
            bind systemSpecification = modelProductArchitecture.systemSpecification;
            flow from forkModelFunctionalArchitecture.out_functionalArchitecture_ModelProductArchitecture to modelProductArchitecture.functionalArchitecture;
            flow from modelLogicalArchitecture.logicalArchitecture to modelProductArchitecture.logicalArchitecture;
            bind modelProductArchitecture.productArchitecture = productArchitecture;

            action modelFunctionalArchitecture : MBSEMethodology::Method :> submethods {
                @StepStatus;
                doc
                /* Models the optional functional architecture based on the black box specification context: the black box functional context and the white box functional context with the functional blocks, and the #refinement dependencies from the functional elements to the system requirements they refine. Refines the ISO 15288 System Architecture Definition process. */
                in item functionalArchitectureDescription : Products::ArchitectureDescription :> inputs;
                in item systemSpecification : Products::SystemSpecification :> inputs;
                out item functionalArchitecture : Products::FunctionalArchitecture :> outputs;
                view functionalArchitectureView :> views, functionalArchitecture.functionalArchitectureView {
                    doc /* The black box and white box functional contexts that the nested step models as interconnection diagram, with the functional blocks of the system. */
                }
                view functionalArchitectureAIView :> views, functionalArchitecture.functionalArchitectureAIView {
                    doc /* The functional architecture that the nested step models as AI-generated architecture picture, to discuss it with readers who do not read SysML. */
                }
            }

            action modelLogicalArchitecture : MBSEMethodology::Method :> submethods {
                @StepStatus;
                doc
                /* Models the optional logical architecture based on the white box specification context and, if present, the white box functional context: the black box logical context and the white box logical context with the technology-independent building blocks, the #refinement dependencies from the logical elements to the system requirements they refine, and, if a functional architecture is present, the allocations functional2logical and functionalImpl2logicalImpl from the functional to the logical architecture. Refines the ISO 15288 System Architecture Definition process. */
                in item logicalArchitectureDescription : Products::ArchitectureDescription :> inputs;
                in item systemSpecification : Products::SystemSpecification :> inputs;
                in item functionalArchitecture[0..1] : Products::FunctionalArchitecture :> inputs;
                out item logicalArchitecture : Products::LogicalArchitecture :> outputs;
                view logicalArchitectureView :> views, logicalArchitecture.logicalArchitectureView {
                    doc /* The black box and white box logical contexts that the nested step models as interconnection diagram, with the technology-independent building blocks of the system. */
                }
                view logicalArchitectureAIView :> views, logicalArchitecture.logicalArchitectureAIView {
                    doc /* The logical architecture that the nested step models as AI-generated architecture picture, to discuss it with readers who do not read SysML. */
                }
                view architectureAllocationView :> views, logicalArchitecture.architectureAllocationView {
                    doc /* The allocations functional2logical and functionalImpl2logicalImpl from the functional to the logical architecture as table, if a functional architecture is present. */
                }
            }

            action modelProductArchitecture : MBSEMethodology::Method :> submethods {
                @StepStatus;
                doc
                /* Models the optional product architecture based on the white box specification context and, if present, the white box functional and logical contexts: the black box product context and the white box product context with the concrete, physical or deployable building blocks, and, if a logical architecture is present, the allocations logical2product and logicalImpl2productImpl from the logical to the product architecture. Refines the ISO 15288 System Architecture Definition process. */
                in item productArchitectureDescription : Products::ArchitectureDescription :> inputs;
                in item systemSpecification : Products::SystemSpecification :> inputs;
                in item functionalArchitecture[0..1] : Products::FunctionalArchitecture :> inputs;
                in item logicalArchitecture[0..1] : Products::LogicalArchitecture :> inputs;
                out item productArchitecture : Products::ProductArchitecture :> outputs;
                view productArchitectureView :> views, productArchitecture.productArchitectureView {
                    doc /* The black box and white box product contexts that the nested step models as interconnection diagram, with the concrete building blocks of the system. */
                }
                view productArchitectureAIView :> views, productArchitecture.productArchitectureAIView {
                    doc /* The product architecture that the nested step models as AI-generated architecture picture, to discuss it with readers who do not read SysML. */
                }
                view architectureAllocationView :> views, productArchitecture.architectureAllocationView {
                    doc /* The allocations logical2product and logicalImpl2productImpl from the logical to the product architecture as table, if a logical architecture is present. */
                }
            }
            view functionalArchitectureView :> views, functionalArchitecture.functionalArchitectureView {
                doc /* The functional architecture as interconnection diagram (nested step modelFunctionalArchitecture). */
            }
            view functionalArchitectureAIView :> views, functionalArchitecture.functionalArchitectureAIView {
                doc /* The functional architecture as AI-generated architecture picture (nested step modelFunctionalArchitecture). */
            }
            view logicalArchitectureView :> views, logicalArchitecture.logicalArchitectureView {
                doc /* The logical architecture as interconnection diagram (nested step modelLogicalArchitecture). */
            }
            view logicalArchitectureAIView :> views, logicalArchitecture.logicalArchitectureAIView {
                doc /* The logical architecture as AI-generated architecture picture (nested step modelLogicalArchitecture). */
            }
            view productArchitectureView :> views, productArchitecture.productArchitectureView {
                doc /* The product architecture as interconnection diagram (nested step modelProductArchitecture). */
            }
            view productArchitectureAIView :> views, productArchitecture.productArchitectureAIView {
                doc /* The product architecture as AI-generated architecture picture (nested step modelProductArchitecture). */
            }
            view functional2LogicalAllocationView :> views, logicalArchitecture.architectureAllocationView {
                doc /* The allocations from the functional to the logical architecture as table (nested step modelLogicalArchitecture). */
            }
            view logical2ProductAllocationView :> views, productArchitecture.architectureAllocationView {
                doc /* The allocations from the logical to the product architecture as table (nested step modelProductArchitecture). */
            }
        }

        action def ModelSubProject :> MBSEMethodology::Method {
            doc
            /* Models a sub-project for each building block of the white box product context that is developed separately, e.g., by another team or a supplier, and the sub-project contract: the sub-project usage subsets subProjects; a separate handover package carries the contract: the handover context (the building block as the system of interest, its external entities that are handed over as actors, and its connections and delegations as the actor/system interfaces), whose system of interest definition types the building block, whose other elements the parent white box specializes, and which the sub-project uses as its black box brownfield context, so that the sub-project, e.g., a supplier, needs no access to the parent project; the handover package also contains the stakeholders and the handover requirements of the sub-project, which the parent derives from its requirements that constrain the building block via its requirementFlowDowns; the sub-project derives its system requirements from the handover requirements. Optional; each sub-project then performs its own process. Refines the ISO 15288 System Architecture Definition process. */
            item subProjectCollaborationCapability : SECapability::Capabilities::SubProjectCollaborationCapability :> providedCapabilities;
            ref part :>> primaryPerformer : ISO15288::Roles::SystemArchitect {
                doc /* The system architect, who is responsible for the step. */
            }
            ref part projectManager : Roles::ProjectManager :> additionalPerformers {
                doc /* The project manager, who sets up the sub-projects and owns them. */
            }
            ref part requirementsEngineer : ISO15288::Roles::RequirementsEngineer :> additionalPerformers {
                doc /* The requirements engineer, who supports the derivation of the handover requirements. */
            }
            // A project is a product itself.
            in item productArchitecture : Products::ProductArchitecture :> inputs {
                doc /* The product architecture whose white box product context contains the building blocks that are developed by sub-projects. */
            }
            in item problemStatement : Products::ProblemStatement :> inputs {
                doc /* The problem statement of the project, the context for the problem statements of the sub-projects. */
            }
            in item systemSpecification : Products::SystemSpecification :> inputs {
                doc /* The system requirements of the project, from which the handover requirements of the sub-projects are derived. */
            }
            in item verificationSpecification : Products::VerificationSpecification :> inputs {
                doc /* The verification context of the project, the context for the verification of the sub-projects. */
            }
            out occurrence subProject : SYSMOD::Project :> outputs {
                doc /* The sub-project. */
            }
            out item requirementFlowDown : Products::RequirementFlowDown :> outputs {
                doc /* The derivations of the handover requirements of the sub-project from the requirements of the project. */
            }
            view specificationTreeView :> views, requirementFlowDown.specificationTreeView {
                doc /* The specification tree as tree diagram: the project and its sub-projects, the building blocks they develop, and the requirement flow-downs from the requirements of the project to the handover requirements of the sub-projects. */
            }
        }

        action def IntegrateSubProjects :> MBSEMethodology::Method {
            doc
            /* Integrates the products of the sub-projects into the architecture of the project: binds each building block of the white box product context that a sub-project develops to the product system of the sub-project, or keeps the black box of the handover context if the sub-project, e.g., a supplier, delivers no white box. Optional; performed when the product architectures of the sub-projects are available. Outside the verb scale: it combines the products of the sub-projects. Refines the ISO 15288 Integration process. */
            item subProjectIntegrationCapability : SECapability::Capabilities::SubProjectIntegrationCapability :> providedCapabilities;
            ref part :>> primaryPerformer : ISO15288::Roles::SystemArchitect {
                doc /* The system architect, who is responsible for the step. */
            }
            ref part integrationEngineer : ISO15288::Roles::IntegrationEngineer :> additionalPerformers {
                doc /* The integration engineer, who supports the integration of the product systems of the sub-projects. */
            }
            in occurrence subProjects[*] : SYSMOD::Project :> inputs {
                doc /* The sub-projects whose product systems are integrated. */
            }
            inout item productArchitecture : Products::ProductArchitecture :> inputs, outputs {
                doc /* The product architecture, whose white box product context is updated with the integrated product systems. */
            }
            view productArchitectureView :> views, productArchitecture.productArchitectureView {
                doc /* The black box and white box product contexts as interconnection diagram after the integration: the building blocks that the sub-projects develop, bound to their product systems or kept as the black boxes of their handover contexts. */
            }
            view productArchitectureAIView :> views, productArchitecture.productArchitectureAIView {
                doc /* The product architecture after the integration as AI-generated architecture picture, with the product systems of the sub-projects in place. */
            }
        }

        action def SpecifyVerificationContext :> MBSEMethodology::Method {
            doc
            /* Specifies the verification context returned by SpecifySystem: types it by a system context definition whose system of interest is the system under verification, which can be any specialization of the black box specification system, e.g., a simulation model, a prototype, or finally the integrated product system, since the verification context specializes the specification context, and adds the test systems, e.g., test benches or a wind tunnel, as actors. The verification cases of the context, specified in SpecifySystem, are not changed; ImplementVerificationCases binds them to the system under verification. Refines the ISO 15288 Verification and Validation processes. */
            item verificationPreparationCapability : SECapability::Capabilities::VerificationPreparationCapability :> providedCapabilities;
            item systemValidationCapability : SECapability::Capabilities::SystemValidationCapability :> providedCapabilities;
            ref part :>> primaryPerformer : Roles::VerificationEngineer {
                doc /* The verification engineer, who is responsible for the step, also with the view of validation. */
            }
            ref part systemArchitect : ISO15288::Roles::SystemArchitect :> additionalPerformers {
                doc /* The system architect, who supports the verification context with the view of the architecture. */
            }
            ref part testEngineer : Roles::TestEngineer :> additionalPerformers {
                doc /* The test engineer, who supports the verification context with the view of the test systems. */
            }
            in item systemSpecification : Products::SystemSpecification :> inputs {
                doc /* The system specification with the system requirements that the verification cases verify. */
            }
            inout item verificationSpecification : Products::VerificationSpecification :> inputs, outputs {
                doc /* The verification context with the verification cases, completed by the step with the test systems and the system of interest. */
            }
            view verificationAndValidationView :> views, verificationSpecification.verificationAndValidationView {
                doc /* The verification context that the step completes as tree diagram: the verification cases, the system under verification, and the system requirements, stakeholder needs, and problem statement they verify and validate. */
            }
            view verificationMatrixView :> views, verificationSpecification.verificationMatrixView {
                doc /* The verification cases and the system requirements they verify as matrix. */
            }
        }

        action def ImplementVerificationCases :> MBSEMethodology::Method {
            doc
            /* Implements the verification cases of the verification context for the system under verification: binds their subjects to the system of interest of the context and its elements, and elaborates the test procedures and what they need from the test systems, so that the cases can be performed. The objectives and verdicts specified in SpecifySystem are not changed. Refines the ISO 15288 Verification process. */
            item verificationPreparationCapability : SECapability::Capabilities::VerificationPreparationCapability :> providedCapabilities;
            ref part :>> primaryPerformer : Roles::TestEngineer {
                doc /* The test engineer, who is responsible for the step. */
            }
            ref part verificationEngineer : ISO15288::Roles::VerificationEngineer :> additionalPerformers {
                doc /* The verification engineer, who supports the implementation and checks it against the specified verification cases. */
            }
            inout item verificationSpecification : Products::VerificationSpecification :> inputs, outputs {
                doc /* The verification context with the test systems and the system of interest; the step binds the verification cases to the system of interest and elaborates them. */
            }
            view verificationAndValidationView :> views, verificationSpecification.verificationAndValidationView {
                doc /* The implemented verification cases as tree diagram with the system under verification and the requirements they verify. */
            }
            view verificationMatrixView :> views, verificationSpecification.verificationMatrixView {
                doc /* The verification cases and the system requirements they verify as matrix, now bound to the system under verification. */
            }
        }

        action def PerformVerification :> MBSEMethodology::Method {
            doc
            /* Performs the verification: executes the verification cases of the verification context on its system of interest, e.g., a simulation model, a prototype, or finally the product system, with the test systems of the context, and documents the results in verification reports (SYSMOD::VerificationReport, content aligned with ISO/IEC/IEEE 15289): the verdict of each verification case, the verified requirements, and the evidence. The verification reports become part of the verification context (Project::verificationContext::verificationReports). The step does not change the verification cases; failed verdicts are fed back to the steps that created the requirements or the system of interest. Outside the verb scale: it executes specified content. Refines the ISO 15288 Verification process. */
            item systemVerificationCapability : SECapability::Capabilities::SystemVerificationCapability :> providedCapabilities;
            ref part :>> primaryPerformer : Roles::TestEngineer {
                doc /* The test engineer, who is responsible for the step. */
            }
            ref part verificationEngineer : ISO15288::Roles::VerificationEngineer :> additionalPerformers {
                doc /* The verification engineer, who supports the verification and assesses its results. */
            }
            in item verificationSpecification : Products::VerificationSpecification :> inputs {
                doc /* The verification context with the test systems, the system of interest, and the verification cases implemented by ImplementVerificationCases. */
            }
            out item verificationReports[*] : Products::VerificationReport :> outputs {
                doc /* The verification reports with the results of the verification cases. */
            }
            view verificationAndValidationView :> views, verificationSpecification.verificationAndValidationView {
                doc /* The verification cases that the step executes as tree diagram, with the system under verification and the system requirements they verify. An input of the step; the verification reports have no view of their own. */
            }
        }

        action def SpecifyTradeStudy :> MBSEMethodology::Method {
            doc
            /* Specifies a SYSMOD trade study for an architecture decision, e.g., between candidate system ideas or candidate product architectures: models the alternatives as variants of the respective context of the project, which becomes a variation usage (e.g., productContextImpl), assesses each alternative against the system objectives (criteria weighted by their priority), selects the alternative with the maximum evaluation, binds the variation to the selected variant, and records the decision on the variation with Rationale metadata whose explanation is the trade study. It takes the open context as decisionSituation and returns the decided variation as decidedContext and, with the trade studies, as tradeStudyReport. Mandatory system requirements, if already defined, exclude ineligible alternatives. Optional and without succession: performed whenever a step faces an architecture decision with alternatives. Refines the ISO 15288 Decision Management and System Analysis processes. */
            item architectureDecisionCapability : SECapability::Capabilities::ArchitectureDecisionCapability :> providedCapabilities;
            ref part :>> primaryPerformer : ISO15288::Roles::SystemArchitect {
                doc /* The system architect, who is responsible for the step. */
            }
            ref part systemAnalyst : ISO15288::Roles::SystemAnalyst :> additionalPerformers {
                doc /* The system analyst, who supports the assessment of the alternatives. */
            }
            in item systemObjectives : Products::SystemObjectives :> inputs {
                doc /* The system objectives, the criteria of the trade study. */
            }
            in item systemRequirementSpecification [0..1] : Products::SystemRequirements :> inputs {
                doc /* The system requirements, if already defined. Mandatory requirements exclude ineligible alternatives. */
            }
            in item decisionSituation : Products::DecisionSituation :> inputs {
                doc /* The open architecture decision: the project context as it is before the trade study, e.g., productContextImpl.
                    It provides the base context, e.g., the white box specification context, that the alternatives specialize. */
            }
            out part decidedContext : SYSMOD::SystemContext {
                doc /* The same project context after the decision: a variation usage whose variants are the alternatives, bound to the
                    selected variant. */
            }
            out analysis tradeStudies [1..*] : SYSMOD::SYSMODTradeStudy {
                doc /* The trade studies of the decision. */
            }
            out item tradeStudyReport : Products::TradeStudyReport :> outputs {
                doc /* The decision as product: the trade studies and the decided context. */
            }
            bind tradeStudyReport.decidedContext = decidedContext;
            bind tradeStudyReport.tradeStudies = tradeStudies;
            view tradeStudyView :> views, tradeStudyReport.tradeStudyView {
                doc /* The trade studies of the decision as decision matrix: the alternatives, their assessment against the system objectives weighted by priority, and the selected alternative. */
            }
        }
    }

    //
    // Products of the methodology steps
    //
    package Products {
        doc
        /* The products that the SYSMOD steps produce and need (outputs and inputs, MBSEMethodology::Product). A product is a
         * work product of the project model: it refers to the Project features it consists of, e.g., ProblemStatement to
         * Project::problemStatement. The step binds these references to its parameters, so the products show which model
         * elements a step reads and creates; the output of one step is the input of others, e.g., the SystemSpecification of
         * SpecifySystem is an input of ModelSolutionArchitecture.
         * A product specializes the product of ISO15288::Products if it is a kind of it, e.g., SystemSpecification
         * is a kind of SystemRequirements; this corresponds to the #refinement of the ISO 15288 processes by the SYSMOD steps.
         * Further products of SYSMOD are the informal input artifacts above (e.g., ProjectDescription), the Project itself
         * (e.g., the subProject of ModelSubProject), and the VerificationReport.
         */

        item def ProjectOwner :> MBSEMethodology::Product {
            doc
            /* The project owner of the project. */ 

            ref part projectOwner : SYSMOD::ExtendedStakeholder :> modelElements;
            view projectOwnerView : ViewDefinitions::SingleStakeholderView :> productViews {
                doc /* The project owner as text. */
                expose projectOwner;
            }
        }

        item def ProjectDescription :> MBSEMethodology::Product {
            doc
            /* The basic information to set up a project: its purpose, its scope, and the name of the project owner, given by a human or an AI assistant. */
            attribute projectPurpose : ScalarValues::String {
                doc
                /* The project purpose is a brief description of the purpose of the project. */
            }
            attribute projectScope : ScalarValues::String {
                doc
                /* The scope of the project is a brief description of the boundaries and extent of the project. In particular, it describes what is not part of the project but could be considered by stakeholders. */
            }
            attribute projectOwnerName : ScalarValues::String {
                doc
                /* The project owner is the stakeholder who is in charge of the project. */
            }
        }
        item def Project :> MBSEMethodology::Product {
            doc /* The project cover: the project owner, the purpose, and the scope of the project. Output of SetupProject. */
            ref occurrence project : SYSMOD::Project :> modelElements {
                doc /* The project. */
            }

            ref item projectOwner : ProjectOwner {
                doc /* The project owner as product. */
            }
            view projectView : ViewDefinitions::ProjectView :> productViews {
                doc /* The project cover as tree diagram: the project with its purpose, scope, project owner, and sub-projects. */
                expose project;
                expose SYSMOD::Project::purpose;
                expose SYSMOD::Project::scope;
                expose SYSMOD::Project::projectOwner;
                expose SYSMOD::Project::subProjects;
            }
            view projectAIView : ViewDefinitions::ProjectAIView :> productViews {
                doc /* The project cover as AI-generated one-page overview without SysML notation. */
                expose project;
                expose SYSMOD::Project::purpose;
                expose SYSMOD::Project::scope;
                expose SYSMOD::Project::projectOwner;
                expose SYSMOD::Project::subProjects;
            }
            view sysmodMapView : ViewDefinitions::SYSMODMapView :> productViews {
                doc /* The project as SYSMOD Map with the status of the steps. */
                expose project;
            }
        }

        item def ArchitectureDescription :> MBSEMethodology::Product {
            doc
            /* An informal description of a system architecture, given by a human or an AI assistant as input to a process step, for example, a text, sketch, or document of the existing system. */
        }
        item def BrownfieldSystem :> MBSEMethodology::Product {
            doc /* The model of the existing (brownfield) system and its actors. Output of ModelBrownfieldSystem. */
            ref part brownfieldBlackBoxContext : SYSMOD::SystemContext :> modelElements {
                doc /* The black box brownfield context (Project::brownfieldContext). */
            }
            ref part brownfieldWhiteBoxContext : SYSMOD::SystemContext :> modelElements {
                doc /* The white box brownfield context (Project::brownfieldContextImpl). */
            }

            view brownfieldSystemContextView : ViewDefinitions::SystemContextView :> productViews {
                doc /* The black box and white box brownfield contexts as interconnection diagram. */
                expose brownfieldBlackBoxContext;
                expose brownfieldWhiteBoxContext;
            }
            view brownfieldArchitectureView : ViewDefinitions::ArchitectureView :> productViews {
                doc /* The white box brownfield context as interconnection diagram: the building blocks of the existing system with their ports, interfaces, and connections. */
                expose brownfieldWhiteBoxContext;
            }
            view brownfieldArchitectureAIView : ViewDefinitions::ArchitectureAIView :> productViews {
                doc /* The white box brownfield context as AI-generated architecture picture: the existing system with its building blocks, its actors, and what flows between them, for readers who do not read SysML. */
                expose brownfieldWhiteBoxContext;
            }

        }

        item def ProblemStatementDescription :> MBSEMethodology::Product {
            doc
            /* A brief description of the problem the system of interest is intended to solve. Can be a text, sketch, or document, for example. */
        }
        item def ProblemStatement :> ISO15288::Products::ProblemOrOpportunityStatement {
            doc /* The problem statement: a solution-free elevator pitch of the problem. Output of DescribeProblemStatement. */
            ref concern problemStatement : SYSMOD::ExtendedConcern :> modelElements;
            view problemStatementView : ViewDefinitions::ProblemStatementView :> productViews {
                doc /* The problem statement as tree diagram. */
                expose problemStatement;
            }
            view problemStatementAIView : ViewDefinitions::ProblemStatementAIView :> productViews {
                doc /* The problem statement as AI-generated one-page card without SysML notation. */
                expose problemStatement;
            }
        }

        item def StakeholdersDescription :> MBSEMethodology::Product {
            doc /* An informal description of the stakeholders, given by a human or an AI assistant as input to a process step, for example, a text, sketch, or document of the existing stakeholders. */
        }
        item def StakeholderList :> ISO15288::Products::MajorStakeholderIdentification {
            doc /* The stakeholders of the project with their risk, effort, and categories. Output of IdentifyStakeholders. */
            ref part projectStakeholders[1..*] : SYSMOD::ExtendedStakeholder :> modelElements {
                doc /* The stakeholders of the project (Project::projectStakeholders). */
            }
            view stakeholdersView : ViewDefinitions::StakeholdersView :> productViews {
                doc /* The stakeholders with their risk, effort, and categories as table. */
                expose projectStakeholders;
            }
        }

        item def StakeholderNeedsDescription :> MBSEMethodology::Product {
            doc /* An informal description of the stakeholder needs, given by a human or an AI assistant as input to a process step, for example, a text, sketch, or document of the existing stakeholder needs. */
        }
        item def StakeholderNeeds :> ISO15288::Products::StakeholderNeeds {
            doc /* The needs of the stakeholders, traced to the stakeholders they come from. Output of IdentifyStakeholderNeeds. */
            ref concern stakeholderNeeds : SYSMOD::ExtendedConcern :> modelElements {
                doc /* The stakeholder needs (Project::stakeholderNeeds). */
            }
            view stakeholderNeedsView : ViewDefinitions::StakeholderNeedsView :> productViews {
                doc /* The stakeholder needs as tree diagram. */
                expose stakeholderNeeds;
            }
        }

        item def SystemIdeaSystem :> MBSEMethodology::Product {
            doc /* The system idea: a conceptual outline of the new or changed system. Output of DescribeSystemIdea. */
            ref part systemIdeaContext : SYSMOD::SystemContext :> modelElements {
                doc /* The black box system idea context (Project::systemIdeaContext). */
            }
            ref part systemIdeaContextImpl : SYSMOD::SystemContext :> modelElements {
                doc /* The white box system idea context (Project::systemIdeaContextImpl). */
            }
            view systemIdeaView : ViewDefinitions::SystemIdeaView :> productViews {
                doc /* The black box and white box system idea contexts as interconnection diagram. */
                expose systemIdeaContext;
                expose systemIdeaContextImpl;
            }
        }

        item def SystemObjectivesDescription :> MBSEMethodology::Product {
            doc /* An informal description of the system objectives, given by a human or an AI assistant as input to a process step, for example, a text, sketch, or document of the existing system objectives. */
        }
        item def SystemObjectives :> MBSEMethodology::Product {
            doc /* The system objectives with their measures of effectiveness and measures of performance. Output of DefineSystemObjectives. */
            ref concern systemObjectives : SYSMOD::SystemObjective :> modelElements {
                doc /* The system objectives (Project::systemObjectives). */
            }
            view systemObjectivesView : ViewDefinitions::SystemObjectivesView :> productViews {
                doc /* The system objectives as tree diagram. */
                expose systemObjectives;
            }
        }

        item def SystemSpecification :> ISO15288::Products::SystemRequirements {
            doc /* The system specification: the specification contexts with the system use cases, and the system requirements. Output of SpecifySystem. */
            ref item specificationSystem : SpecificationSystem {
                doc /* The specification contexts. */
            }
            ref item systemRequirements : SystemRequirements {
                doc /* The system requirements. */
            }
            ref item systemUseCases : SystemUseCases {
                doc /* The system use cases. */
            }
            view specificationSystemView :> productViews, specificationSystem.specificationSystemView {
                doc /* The specification contexts of the system specification as interconnection diagram. */
            }
            view useCasesView :> productViews, systemUseCases.useCasesView {
                doc /* The system use cases of the system specification as tree diagram. */
            }
            view systemRequirementsView :> productViews, systemRequirements.systemRequirementsView {
                doc /* The system requirements of the system specification as table. */
            }
        }

        item def SpecificationSystem :> MBSEMethodology::Product {
            doc /* The black box and white box specification contexts. Output of SpecifySystem (modelSpecificationContext). */
            ref part specificationContext : SYSMOD::SystemContext :> modelElements {
                doc /* The black box specification context with the system use cases (Project::specificationContext). */
            }
            ref part specificationContextImpl : SYSMOD::SystemContext :> modelElements {
                doc /* The white box specification context (Project::specificationContextImpl). */
            }
            view specificationSystemView : ViewDefinitions::SpecificationSystemView :> productViews {
                doc /* The black box and white box specification contexts as interconnection diagram. */
                expose specificationContext;
                expose specificationContextImpl;
            }
        }

        item def SystemRequirementsDescription :> MBSEMethodology::Product {
            doc /* An informal description of the system requirements, given by a human or an AI assistant as input to SpecifySystem. */
        }
        item def SystemRequirements :> ISO15288::Products::SystemRequirements {
            doc /* The system requirements. Output of SpecifySystem (specifySystemRequirements). */

            ref requirement systemRequirementSpecification : SYSMOD::ExtendedRequirement :> modelElements {
                doc /* The system requirements (Project::systemRequirementSpecification). */
            }
            view systemRequirementsView : ViewDefinitions::SystemRequirementsView :> productViews {
                doc /* The system requirements as table. */
                expose systemRequirementSpecification;
            }
        }

        item def SystemUseCasesDescription :> MBSEMethodology::Product {
            doc /* An informal description of the system use cases, given by a human or an AI assistant as input to SpecifySystem. */
        }
        item def SystemUseCases :> MBSEMethodology::Product {
            doc /* The system use cases. Output of SpecifySystem (identifyUseCases). */

            ref use case systemUseCases[*] : SYSMOD::SystemUseCase :> modelElements {
                doc /* The system use cases. */
            }
            view useCasesView : ViewDefinitions::UseCasesView :> productViews {
                doc /* The system use cases with their actors and subject as tree diagram. */
                expose systemUseCases;
            }
            view useCaseFlowView : ViewDefinitions::UseCaseFlowView :> productViews {
                doc /* The flow of each system use case as action flow diagram, step by step. */
                expose systemUseCases;
            }
        }


        item def VerificationSpecification :> ISO15288::Products::VerificationProcedures {
            doc /* The verification context with the verification cases, the test systems, and the system of interest.
                 * Output of SpecifySystem, completed by SpecifyVerificationContext and ImplementVerificationCases. */
            ref part verificationContext : SYSMOD::SystemContext :> modelElements {
                doc /* The verification context (Project::verificationContext). */
            }
            view verificationAndValidationView : ViewDefinitions::VerificationAndValidationView :> productViews {
                doc /* The verification cases with the requirements they verify as tree diagram. */
                expose verificationContext;
            }
            view verificationMatrixView : ViewDefinitions::VerificationMatrixView :> productViews {
                doc /* The verification cases and the requirements they verify as matrix. */
                expose verificationContext;
            }
        }

        item def VerificationReport :> SYSMOD::VerificationReport {
            doc /* The verification report with the results of the verification cases. Output of PerformVerification. */
        }

        abstract item def SolutionArchitecture :> ISO15288::Products::ArchitectureDescription {
            doc /* The solution architecture. Output of ModelSolutionArchitecture (modelSolutionArchitecture). */
        }

        item def FunctionalArchitecture :> SolutionArchitecture {
            doc /* The functional architecture. Output of ModelSolutionArchitecture (modelFunctionalArchitecture). */
            ref part functionalContext : SYSMOD::SystemContext :> modelElements {
                doc /* The black box functional context (Project::functionalContext). */
            }
            ref part functionalContextImpl : SYSMOD::SystemContext :> modelElements {
                doc /* The white box functional context (Project::functionalContextImpl). */
            }
            view functionalArchitectureView : ViewDefinitions::ArchitectureView :> productViews {
                doc /* The black box and white box functional contexts as interconnection diagram. */
                expose functionalContext;
                expose functionalContextImpl;
            }
            view functionalArchitectureAIView : ViewDefinitions::ArchitectureAIView :> productViews {
                doc /* The black box and white box functional contexts as AI-generated architecture picture: the system with its functional blocks, its actors, and what flows between them, for readers who do not read SysML. */
                expose functionalContext;
                expose functionalContextImpl;
            }
        }
        item def LogicalArchitecture :> SolutionArchitecture {
            doc /* The logical architecture with the allocations from the functional architecture. Output of ModelSolutionArchitecture (modelLogicalArchitecture). */
            ref part logicalContext : SYSMOD::SystemContext :> modelElements {
                doc /* The black box logical context (Project::logicalContext). */
            }
            ref part logicalContextImpl : SYSMOD::SystemContext :> modelElements {
                doc /* The white box logical context (Project::logicalContextImpl). */
            }
            abstract ref allocation functional2logical[0..1] {
                doc /* The allocation from the black box functional to the black box logical context (Project::functional2logical). */
            }
            abstract ref allocation functionalImpl2logicalImpl[0..1] {
                doc /* The allocation from the white box functional to the white box logical context (Project::functionalImpl2logicalImpl). */
            }
            view logicalArchitectureView : ViewDefinitions::ArchitectureView :> productViews {
                doc /* The black box and white box logical contexts as interconnection diagram. */
                expose logicalContext;
                expose logicalContextImpl;
            }
            view logicalArchitectureAIView : ViewDefinitions::ArchitectureAIView :> productViews {
                doc /* The black box and white box logical contexts as AI-generated architecture picture: the system with its technology-independent building blocks, its actors, and what flows between them, for readers who do not read SysML. */
                expose logicalContext;
                expose logicalContextImpl;
            }
            view architectureAllocationView : ViewDefinitions::ArchitectureAllocationView :> productViews {
                doc /* The allocations from the functional to the logical architecture as table. */
                expose functional2logical;
                expose functionalImpl2logicalImpl;
            }
        }
        item def ProductArchitecture :> SolutionArchitecture {
            doc /* The product architecture with the allocations from the logical architecture. Output of ModelSolutionArchitecture
                 * (modelProductArchitecture), updated by IntegrateSubProjects. */
            ref part productContext : SYSMOD::SystemContext :> modelElements {
                doc /* The black box product context (Project::productContext). */
            }
            ref part productContextImpl : SYSMOD::SystemContext :> modelElements {
                doc /* The white box product context (Project::productContextImpl). */
            }
            abstract ref allocation logical2product[0..1] {
                doc /* The allocation from the black box logical to the black box product context (Project::logical2product). */
            }
            abstract ref allocation logicalImpl2productImpl[0..1] {
                doc /* The allocation from the white box logical to the white box product context (Project::logicalImpl2productImpl). */
            }
            view productArchitectureView : ViewDefinitions::ArchitectureView :> productViews {
                doc /* The black box and white box product contexts as interconnection diagram. */
                expose productContext;
                expose productContextImpl;
            }
            view productArchitectureAIView : ViewDefinitions::ArchitectureAIView :> productViews {
                doc /* The black box and white box product contexts as AI-generated architecture picture: the system with its concrete building blocks, its actors, and what flows between them, for readers who do not read SysML. */
                expose productContext;
                expose productContextImpl;
            }
            view architectureAllocationView : ViewDefinitions::ArchitectureAllocationView :> productViews {
                doc /* The allocations from the logical to the product architecture as table. */
                expose logical2product;
                expose logicalImpl2productImpl;
            }
        }
        item def RequirementFlowDown :> ISO15288::Products::SystemElementRequirements {
            doc /* The derivations of the handover requirements of the sub-projects from the requirements of the project. Output of ModelSubProject. */
            abstract ref connection requirementFlowDowns[*] : DerivationConnections::Derivation :> modelElements {
                doc /* The requirement flow-downs (Project::requirementFlowDowns). */
            }
            view specificationTreeView : ViewDefinitions::SpecificationTreeView :> productViews {
                doc /* The requirement flow-downs to the sub-projects as specification tree. */
                expose requirementFlowDowns;
            }
        }
        item def DecisionSituation :> ISO15288::Products::DecisionSituation {
            doc /* An open architecture decision with alternatives: the project context of the decision before the trade study. Input of SpecifyTradeStudy. */
            ref part decisionContext : SYSMOD::SystemContext :> modelElements {
                doc /* The project context of the open decision, e.g., Project::productContextImpl. */
            }
            view decisionContextView : ViewDefinitions::SystemContextView :> productViews {
                doc /* The project context of the open decision as interconnection diagram. */
                expose decisionContext;
            }
        }
        item def TradeStudyReport :> ISO15288::Products::DecisionReport {
            doc /* The decision: the trade studies and the decided project context. Output of SpecifyTradeStudy. */
            ref analysis tradeStudies[*] : SYSMOD::SYSMODTradeStudy :> modelElements {
                doc /* The trade studies of the decision (Project::tradeStudies). */
            }
            ref part decidedContext : SYSMOD::SystemContext :> modelElements {
                doc /* The project context after the decision, bound to the selected variant. */
            }
            view tradeStudyView : ViewDefinitions::TradeStudyView :> productViews {
                doc /* The trade studies as decision matrix. */
                expose tradeStudies;
            }
        }
    }

    //
    // Concerns
    //
    package Concerns {
        doc /* The concerns of SYSMOD: specializations of the concerns of ISO15288::Concerns that add SYSMOD roles
             * (package Roles) as stakeholders. The viewpoints (package Viewpoints) frame them in place of the concerns they specialize. */

        concern def ProjectStatus :> ISO15288::Concerns::ProjectStatus {
            subject;
            stakeholder projectMember : Roles::ProjectMember;
        }
    }    
    //
    // Views
    //
    package Viewpoints {
        doc /* Viewpoints of SYSMOD according to ISO/IEC/IEEE 42010. A viewpoint frames one or more
             * stakeholder concerns and establishes the conventions for views that address them.
             * The conventions are based on the artifacts of the SYSMOD Project and formalized, where possible,
             * as required constraints on the SYSMOD concepts of the elements exposed by a conforming view.
             * The stakeholders and their concerns are defined in the library package ISO15288 (in this file);
             * package Concerns specializes some of them for SYSMOD, e.g., ProjectStatus with the stakeholder ProjectMember.
             */
        private import ISO15288::Concerns::*;
        private import SYSMOD::*;
        private import ControlFunctions::forAll;

        constraint def OnlyProjectElements {
            doc /* All given elements are SYSMOD projects. */
            in elements : Base::Anything;
            elements->forAll {
                in e; e istype Project
            }
        }
        constraint def OnlyProjectOrProcessStepElements {
            doc /* All given elements are SYSMOD projects with the features of their project cover (purpose, scope, projectOwner),
                 * the SYSMOD process, or its steps. */
            in elements : Base::Anything;
            elements->forAll {
                in e; e istype Project or e istype Project::purpose or e istype Project::scope or e istype Project::projectOwner or e istype SYSMODDefaultProcess or e istype Methods::SetupProject or e istype Methods::ModelBrownfieldSystem
                    or e istype Methods::DescribeProblemStatement or e istype Methods::IdentifyStakeholders or e istype Methods::IdentifyStakeholderNeeds
                    or e istype Methods::DescribeSystemIdea or e istype Methods::DefineSystemObjectives or e istype Methods::SpecifySystem or e istype Methods::ModelSolutionArchitecture
                    or e istype Methods::ModelSubProject or e istype Methods::IntegrateSubProjects or e istype Methods::SpecifyVerificationContext
                    or e istype Methods::ImplementVerificationCases
                    or e istype Methods::PerformVerification or e istype Methods::SpecifyTradeStudy
            }
        }

        // Agreement processes
        viewpoint def AgreementViewpoint {
            doc /* Shows the SYSMOD artifacts that define the agreed scope and the acceptance criteria:
                 * the problemStatement, the systemRequirementSpecification, and the verificationCases of the verificationContext of the Project.
                 */
            subject theView;
            frame concern cca : ContractualAgreement;
            require constraint onlyAgreementElements {
                (theView as SysML::ViewUsage).exposedElement->forAll {
                    in e; e istype ExtendedConcern or e istype VerificationCases::VerificationCase
                }
            }
        }

        // Organizational project-enabling processes
        viewpoint def MBSEEnvironmentViewpoint {
            doc /* Shows the MBSE environment (MBSEMethodology::MBSEEnvironment) in which a project performs MBSE: its tools, its
                 * roles, its organization units, and its methodology, e.g., SYSMOD, with the connections of the tools and roles to
                 * the methodology, as a basis to set up, assess, and improve the environment.
                 */
            subject theView;
            frame concern cmes : MBSEEnvironmentSetup;
            require constraint onlyEnvironmentElements {
                (theView as SysML::ViewUsage).exposedElement->forAll {
                    in e; e istype MBSEMethodology::Tool or e istype MBSEMethodology::Role or e istype MBSEMethodology::Methodology
                        or e istype MBSEMethodology::OrgUnit or e istype SysML::ConnectionUsage
                }
            }
        }
        viewpoint def PortfolioViewpoint {
            doc /* Shows the SYSMOD Projects with their purpose, projectOwner, and subProjects
                 * as a basis for portfolio decisions.
                 */
            subject theView;
            frame concern cpa : PortfolioAlignment;
            frame concern cps : Concerns::ProjectStatus;
            require constraint onlyProjectElements : OnlyProjectElements {
                in elements = (theView as SysML::ViewUsage).exposedElement;
            }
        }
        viewpoint def QualityViewpoint {
            doc /* Shows the systemRequirementSpecification and the verificationCases of the verificationContext of the Project
                 * as evidence that the system meets the quality objectives.
                 */
            subject theView;
            frame concern cqc : QualityCompliance;
            require constraint onlyQualityElements {
                (theView as SysML::ViewUsage).exposedElement->forAll {
                    in e; e istype ExtendedRequirement or e istype VerificationCases::VerificationCase
                }
            }
        }

        // Technical management processes
        viewpoint def ProjectViewpoint {
            doc /* Provides an overview of the SYSMOD Project and the integration of its problem artifacts
                 * (problemStatement, stakeholderNeeds, systemObjectives, systemRequirementSpecification) and solution artifacts
                 * (the system contexts from the brownfieldContext to the productContext), and shows the steps of the
                 * SYSMOD process (Project::defaultProcess) together with their StepStatus.
                 */
            subject theView;
            frame concern cps : Concerns::ProjectStatus;
            frame concern cpsi : ProblemSolutionIntegration;
            require constraint onlyProjectOrProcessStepElements : OnlyProjectOrProcessStepElements {
                in elements = (theView as SysML::ViewUsage).exposedElement;
            }
        }
        viewpoint def RiskViewpoint {
            doc /* Shows the projectStakeholders with their risk, effort, and attention, and the concerns with their priority,
                 * to identify and assess the risks of the system and the project.
                 */
            subject theView;
            frame concern cre : RiskExposure;
            require constraint onlyRiskElements {
                (theView as SysML::ViewUsage).exposedElement->forAll {
                    in e; e istype ExtendedStakeholder or e istype ExtendedConcern
                }
            }
        }
        viewpoint def ConfigurationViewpoint {
            doc /* Shows the Project, its subProjects, and the chain of system contexts from the brownfieldContext
                 * via the systemIdeaContext and the specificationContext to the productContext as configuration baselines.
                 */
            subject theView;
            frame concern ccb : ConfigurationBaseline;
            require constraint onlyConfigurationElements {
                (theView as SysML::ViewUsage).exposedElement->forAll {
                    in e; e istype Project or e istype SystemContext
                }
            }
        }

        // Technical processes
        viewpoint def ProblemSolutionViewpoint {
            doc /* Shows the problemStatement with its projectOwner and the brownfieldContext,
                 * the systemIdeaContext that answers the problem, and the systemObjectives, the measurable goals of the system idea.
                 * The stakeholders are those of the framed concerns: the ProductManager, a role typically played by
                 * the projectOwner, and the Acquirer, who has the problem and must agree with the problemStatement.
                 */
            subject theView;
            frame concern cpsp : ProblemSolutionPitch;
            frame concern cmgm : MissionGoalsAndMeasures;
            require constraint onlyProblemSolutionElements {
                (theView as SysML::ViewUsage).exposedElement->forAll {
                    in e; e istype ExtendedConcern or e istype ExtendedStakeholder or e istype SystemContext
                }
            }
        }
        viewpoint def RequirementsViewpoint {
            doc /* Shows the projectStakeholders, their stakeholderNeeds, and the systemRequirementSpecification
                 * that frames the stakeholder needs.
                 */
            subject theView;
            frame concern csnc : StakeholderNeedsCoverage;
            require constraint onlyRequirementsElements {
                (theView as SysML::ViewUsage).exposedElement->forAll {
                    in e; e istype ExtendedStakeholder or e istype ExtendedConcern
                }
            }
        }
        viewpoint def ArchitectureViewpoint {
            doc /* Shows the solution architectures, i.e., the functionalContext, logicalContext, and productContext with their white box
                 * contexts (functionalContextImpl, logicalContextImpl, productContextImpl), their allocations (functional2logical,
                 * logical2product, functionalImpl2logicalImpl, logicalImpl2productImpl), the systemRequirementSpecification they satisfy,
                 * and the #refinement dependencies from the functional and logical elements to the system requirements.
                 */
            subject theView;
            frame concern cpsi : ProblemSolutionIntegration;
            frame concern cdc : DesignConsistency;
            require constraint onlyArchitectureElements {
                (theView as SysML::ViewUsage).exposedElement->forAll {
                    in e; e istype SystemContext or e istype ExtendedRequirement or e istype Allocations::Allocation
                        or e istype SysML::Dependency
                }
            }
        }
        viewpoint def SpecificationTreeViewpoint {
            doc /* Shows the specification tree: the Project with its subProjects, the building block that each subProject develops,
                 * the systemRequirementSpecification of each level, and the requirementFlowDowns from the parent requirements to the
                 * handoverRequirements of the subProjects. For a supplied subProject, it is the technical part of the agreement
                 * between the parent project and the supplier.
                 */
            subject theView;
            frame concern cpsi : ProblemSolutionIntegration;
            frame concern cca : ContractualAgreement;
            require constraint onlySpecificationTreeElements {
                (theView as SysML::ViewUsage).exposedElement->forAll {
                    in e; e istype Project or e istype ExtendedRequirement or e istype DerivationConnections::Derivation
                }
            }
        }
        viewpoint def TradeOffViewpoint {
            doc /* Shows the alternative system contexts (the variants of a variation usage), the systemObjectives as evaluation criteria
                 * weighted by their priority, the system requirements that exclude ineligible alternatives, and the tradeStudies
                 * (analysis cases) that compare the alternatives and select one.
                 */
            subject theView;
            frame concern ctod : TradeOffDecision;
            require constraint onlyTradeOffElements {
                (theView as SysML::ViewUsage).exposedElement->forAll {
                    in e; e istype SystemContext or e istype ExtendedConcern or e istype AnalysisCases::AnalysisCase
                }
            }
        }
        viewpoint def InterfaceViewpoint {
            doc /* Shows the system contexts with the actors, the systemOfInterest, their actorPorts and systemPorts,
                 * and the actorSystemInterfaces between them.
                 */
            subject theView;
            frame concern cii : InterfaceIntegration;
            require constraint onlyInterfaceElements {
                (theView as SysML::ViewUsage).exposedElement->forAll {
                    in e; e istype SystemContext or e istype ActorSystemInterface
                }
            }
        }
        viewpoint def VerificationViewpoint {
            doc /* Shows the systemRequirementSpecification and the verification cases that verify it: the verificationCases of the
                 * verificationContext, specified against the black box specification system before the solution architecture, and
                 * bound to the system under verification once the verification context is complete.
                 */
            subject theView;
            frame concern cvc : VerificationCoverage;
            require constraint onlyVerificationElements {
                (theView as SysML::ViewUsage).exposedElement->forAll {
                    in e; e istype ExtendedRequirement or e istype VerificationCases::VerificationCase
                }
            }
        }
        viewpoint def ValidationViewpoint {
            doc /* Shows the problemStatement, the stakeholderNeeds, the systemObjectives, the system use cases describing the intended use,
                 * and the verificationCases that validate the system under verification against them.
                 */
            subject theView;
            frame concern cos : OperationalSuitability;
            require constraint onlyValidationElements {
                (theView as SysML::ViewUsage).exposedElement->forAll {
                    in e; e istype ExtendedConcern or e istype SystemUseCase or e istype VerificationCases::VerificationCase
                }
            }
        }
        viewpoint def UseCaseViewpoint {
            doc /* Shows the specificationContext with the actors, the systemOfInterest, and the system use cases,
                 * including secondary use cases, system processes, and continuous use cases.
                 */
            subject theView;
            frame concern cso : SystemOperation;
            require constraint onlyUseCaseElements {
                (theView as SysML::ViewUsage).exposedElement->forAll {
                    in e; e istype SystemContext or e istype SystemUseCase
                }
            }
        }
        viewpoint def MaintenanceViewpoint {
            doc /* Shows the system use cases for maintenance, repair, and disposal with the maintaining actors,
                 * and the productContext with the system elements involved.
                 */
            subject theView;
            frame concern cmd : MaintainabilityAndDisposal;
            require constraint onlyMaintenanceElements {
                (theView as SysML::ViewUsage).exposedElement->forAll {
                    in e; e istype SystemContext or e istype SystemUseCase
                }
            }
        }
    }

    package ViewDefinitions {
        doc /* The view definitions of SYSMOD. Most of them show a product of the SYSMOD Project, e.g., ProblemStatementView
             * for the product "Problem Statement", and satisfy the viewpoint whose concerns they address. A view definition
             * filters the elements of the SYSMOD concepts and renders them with a standard SysML rendering; its AI variants
             * (e.g., ProjectAIView) specialize it and replace the rendering by an AI rendering. The viewedArtifact dependencies
             * below state the Project features that a conforming view exposes. All view definitions specialize SYSMODView and
             * redefine its attribute name with a human-readable name in natural language, e.g., "Problem Statement", for web pages
             * and other displays.
             */
        private import SYSMOD::*;
        private import Viewpoints::*;

        abstract view def SYSMODView {
            doc /* Abstract view for all SYSMOD views. It defines the common structure and elements that all SYSMOD views should have. */
            attribute name : ScalarValues::String default := (this as SysML::Element).name;
        }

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
        view def ProjectAIView :> ProjectView {
            doc /* Product "The Project" as an AI-generated one-page overview for readers who do not read SysML, e.g., the project
                    * owner, managers, or new team members. It specializes ProjectView, i.e., it shows the same content (the project
                    * with its purpose, scope, projectOwner, and subProjects) and adds nothing, but replaces the tree diagram by the
                    * AI rendering asProjectOverview, a designed presentation without SysML notation.
                    */
            attribute :>> name default "Project Overview";
            render asProjectOverview;
        }
        rendering asProjectOverview : AIRendering :> Views::renderings {
            doc /* AI rendering that turns the exposed project cover into a one-page overview in everyday language. The create_prompt
                    * defines the layout: a title banner with the project name and its purpose as tagline, a "Why" card for the
                    * purpose, a "What is in / What is out" card from the scope, a card with the project owner, and tiles for the
                    * sub-projects, if any.
                    */
            :>> create_prompt = "Create an attractive one-page overview of the exposed project for readers who do not know SysML, like the first page of a project brochure. Use only the information of the exposed elements and their documentation; add nothing, invent no figures, dates, or names. Layout: (1) A title banner across the top with the project name in large letters and the purpose, shortened to one sentence, as tagline. (2) A card 'Why' with the purpose in plain words. (3) A card 'What is in / What is out' that splits the scope into two short bullet lists with check marks for what the project covers and crosses for what it does not cover; if the scope names no exclusions, show only the first list. (4) A card 'Project owner' with a person icon, the name of the project owner, the role in everyday words (e.g., 'Product Owner' instead of 'ProductOwner'), and one sentence from the owner's documentation. (5) If there are sub-projects, a row of tiles 'Sub-projects', one per sub-project with its name in everyday words (e.g., 'Control Station' instead of 'controlStationProject') and one sentence from its documentation. Use a calm color scheme, rounded cards, simple icons, and generous white space. Use no SysML notation, no keywords, no stereotypes, and no technical identifiers.";
        }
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
                    * Features the Project does not define, e.g., the functional context, or only inherits from the library without filling
                    * them, are shown as empty cells.
                    */
            :>> create_prompt = "Create the SYSMOD Map of the exposed project: one landscape sheet with a grid like a city map. At the top, a title block with the project name, the purpose in one sentence, the name of the project owner, the sub-projects (if any), and the status of the step setupProject. Below it, a grid with the column headers 1 Brownfield, 2 System idea, 3 Specification, 4 Functional, 5 Logical, 6 Product, 7 Verification and validation, and the row headers A Concerns, B Black box, C White box. Fill the cells with these features of the project: A1 problemStatement, projectStakeholders, and stakeholderNeeds; A2 systemObjectives; A3 systemRequirementSpecification and the verification cases of verificationContext; A4 the #refinement dependencies from the functional elements to the system requirements; A5 the #refinement dependencies from the logical elements to the system requirements; A6 productSystemImpl satisfies systemRequirementSpecification; A7 the verification cases bound to the system under verification; B1 brownfieldContext; C1 brownfieldContextImpl; B2 systemIdeaContext; C2 systemIdeaContextImpl; B3 specificationContext with the system use cases; C3 specificationContextImpl; B4 functionalContext; C4 functionalContextImpl; B5 logicalContext and functional2logical; C5 logicalContextImpl and functionalImpl2logicalImpl; B6 productContext and logical2product; C6 productContextImpl and logicalImpl2productImpl; one cell spanning B7 and C7 with verificationContext and its verificationReports. In each cell, write its grid reference, a short title in plain words (e.g., 'Problem and needs', 'System idea'), and the names of the features it contains; if the project does not define a feature, e.g., no functional architecture, leave the cell empty and gray. A feature that the model content marks '(library only, not filled by the model)' is not defined: do not write its name, and leave its cell empty and gray if the cell has no other content; in the title block write 'not specified' instead. A4 to A6 have content if the relationships of the model list such #refinement dependencies or satisfy relationships; then state their number. Show the status of each cell from the StepStatus of the step of the project's defaultProcess that creates its features, including nested steps, e.g., modelFunctionalArchitecture for column 4: a status line with the status and the percentage (e.g., 'done · 100 %', 'in progress · 20 %'), and a cell color: green for done, amber for in progress, light gray for open, and hatched gray for skipped. If several steps create the features of a cell, e.g., specifyVerificationContext and performVerification in B7 to C7, show one status line per step. Add a small legend for the status colors, and call the two other cell styles 'nothing in the model' (empty, gray) and 'in the model, no step status' (white). Use only the information of the exposed project; add nothing.";
        }

        view def ProblemStatementView :> StandardViewDefinitions::GeneralView, SYSMODView {
            doc /* Product "Problem Statement": the problemStatement of the Project with its projectOwner as stakeholder
                    * and the brownfield system as subject.
                    */
            attribute :>> name default "Problem Statement";
            satisfy requirement psvp : ProblemSolutionViewpoint;
            filter @SysML::ConcernUsage and (as SysML::ConcernUsage).name == "problemStatement";
            render Views::asTreeDiagram;
        }
        view def ProblemStatementAIView :> ProblemStatementView {
            doc /* Product "Problem Statement" as an AI-generated one-page card for readers who do not read SysML, e.g., the project
                    * owner, the client, or managers. It specializes ProblemStatementView, i.e., it shows the same content (the problem
                    * statement with the project owner as stakeholder and the brownfield system as subject) and adds nothing, but replaces
                    * the tree diagram by the AI rendering asProblemStatementCard, a designed presentation without SysML notation.
                    */
            attribute :>> name default "Problem Statement Overview";
            render asProblemStatementCard;
        }
        rendering asProblemStatementCard : AIRendering :> Views::renderings {
            doc /* AI rendering that turns the exposed problem statement into a one-page card in everyday language. The create_prompt
                    * defines the layout: the problem as a large quote, the pain points of today, a card with the project owner who has
                    * the problem, a card with today's (brownfield) system, and the priority as a badge; no solution.
                    */
            :>> create_prompt = "Create an attractive one-page card of the exposed problem statement for readers who do not know SysML, like a slide that opens a project kick-off. Use only the information of the exposed elements and their documentation; add nothing, invent no figures, and suggest no solution, since a problem statement is solution-free. Layout: (1) A headline 'The problem' and the core question or problem of the documentation as a large, highlighted quote in plain words. (2) If the documentation describes the limitations of today, a short list 'Today' with one warning icon per limitation (e.g., 'yourSystem must be operated manually'). (3) A card 'Who has the problem' with a person icon, the name of the project owner (the stakeholder of the problem statement), and the role in everyday words. (4) A card 'Today's system' with a simple icon, the name of the brownfield system (the subject) in everyday words (e.g., 'Your system' instead of 'yourSystemImpl'), and one sentence from its documentation. (5) The priority of the problem statement as a colored badge (e.g., 'Priority: critical'). Use a calm color scheme with one accent color for the quote, rounded cards, simple icons, and generous white space. Use no SysML notation, no keywords, no stereotypes, and no technical identifiers.";
        }

        view def BrownfieldArchitectureView :> StandardViewDefinitions::GeneralView, SYSMODView {
            doc /* Product "Brownfield Architecture": the brownfield system with its parts, ports, interfaces, and connections. */
            attribute :>> name default "Brownfield Architecture";
            satisfy requirement psvp : ProblemSolutionViewpoint;
            filter @SysML::PartUsage or @SysML::PortUsage or @SysML::InterfaceUsage or @SysML::ConnectionUsage;
            render Views::asInterconnectionDiagram;
        }
        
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
        view def MBSEEnvironmentAIView :> MBSEEnvironmentView {
            doc /* The MBSE environment of a project as an AI-generated picture for readers who do not read SysML, e.g., managers,
                    * new team members, or IT: who works with which tools on which part of the methodology. It specializes
                    * MBSEEnvironmentView and replaces the interconnection diagram by the AI rendering asEnvironmentMap.
                    */
            attribute :>> name default "MBSE Environment Map";
            render asEnvironmentMap;
        }
        rendering asEnvironmentMap : AIRendering :> Views::renderings {
            doc /* AI rendering that turns the exposed MBSE environment into a one-page map in everyday language. The create_prompt
                    * defines the structure: the methodology in the center, the roles as people icons on one side, the tools as
                    * application icons on the other, the organization units as groups around the roles, and plain-language lines
                    * for "works in" and "supports".
                    */
            :>> create_prompt = "Create a one-page picture of the exposed MBSE environment for readers who do not know SysML. Put the methodology in the center as a rounded box with its name and its processes as short phrases. Show each role as a person icon with its name in everyday words (e.g., 'System Architect') on the left, grouped in boxes for the organization units they belong to. Show each tool as an application icon with its name on the right. Draw a line from each role to the methodology labeled 'works in', and from each tool to the methodology labeled 'supports'. If a tool holds the master data of a product, write the product below the tool icon as 'keeps: <product>'. Use no SysML notation, no stereotypes, and no technical identifiers; add a one-sentence caption that explains what the picture shows.";
        }

        view def SystemContextView :> StandardViewDefinitions::InterconnectionView, SYSMODView {
            doc /* Base view for the system contexts. Shows the parts, ports, interfaces, connections, and use cases
                * of the exposed system context as an interconnection diagram, without library elements.
                */
            attribute :>> name default "System Context";
            filter @SysML::PartUsage or @SysML::PortUsage or @SysML::InterfaceUsage or @SysML::ConnectionUsage or @SysML::UseCaseUsage;
            filter not (@KerML::Element::isLibraryElement);
            render Views::asInterconnectionDiagram;
        }

        view def SingleStakeholderView :> StandardViewDefinitions::GeneralView, SYSMODView {
            doc /* A single exposed stakeholder, e.g., the project owner, as text. */
            attribute :>> name default "Stakeholder";
            filter @SysML::PartUsage and (istype SYSMOD::ExtendedStakeholder);
            render asText;
        }
        view def StakeholderView :> StandardViewDefinitions::GeneralView, SYSMODView {
            doc /* The exposed stakeholders as table. */
            attribute :>> name default "Stakeholder Table";
            filter @SysML::PartUsage and (istype SYSMOD::ExtendedStakeholder);
            render Views::asElementTable;
        }

        view def StakeholdersView :> StandardViewDefinitions::GridView, SYSMODView {
            doc /* Product "Stakeholders": the projectStakeholders with their risk, effort, attention, and categories. */
            attribute :>> name default "Stakeholders";
            satisfy requirement rvp : RequirementsViewpoint;
            filter @StakeholderMetadata;
            render Views::asElementTable;
        }
        view def StakeholderNeedsView :> StandardViewDefinitions::GeneralView, SYSMODView {
            doc /* Product "Stakeholder Needs": the stakeholderNeeds of the Project, framed by the problemStatement
                    * and traced to the projectStakeholders they come from.
                    */
            attribute :>> name default "Stakeholder Needs";
            satisfy requirement rvp : RequirementsViewpoint;
            filter @SysML::ConcernUsage or @ExtendedConcernMetadata or @StakeholderMetadata;
            render Views::asElementTable;
        }
        view def SystemIdeaView :> SystemContextView {
            doc /* Product "The System Idea": the systemIdeaContext and systemIdeaContextImpl of the Project
                    * that answer the problemStatement.
                    */
            attribute :>> name default "System Idea";
            satisfy requirement psvp : ProblemSolutionViewpoint;
        }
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
        view def SpecificationSystemView :> SystemContextView {
            doc /* Product "The Specification System": the specificationContext of the Project that defines
                    * the system boundary with the actors, the system ports, and the actorSystemInterfaces.
                    */
            attribute :>> name default "Specification System";
            satisfy requirement ivp : InterfaceViewpoint;
        }
        view def UseCasesView :> StandardViewDefinitions::GeneralView, SYSMODView {
            doc /* Product "Use Cases": the system use cases of the specificationContext with their actors and subject. */
            attribute :>> name default "System Use Cases";
            satisfy requirement ucvp : UseCaseViewpoint;
            filter @SystemUseCaseMetadata or @SecondaryUseCaseMetadata or @SystemProcessMetadata or @ContinuousUseCaseMetadata
                or @SysML::UseCaseUsage or @system or @user or @externalSystem or @environmentalEffect;
            render Views::asTreeDiagram;
        }
        view def UseCaseFlowView :> StandardViewDefinitions::ActionFlowView, SYSMODView {
            doc /* Product "Use Cases": the flow of a single system use case, step by step. */
            attribute :>> name default "Use Case Flow";
            satisfy requirement ucvp : UseCaseViewpoint;
        }
        view def SystemRequirementsView :> StandardViewDefinitions::GridView, SYSMODView {
            doc /* Product "System Requirements": the systemRequirementSpecification of the Project
                    * with the projectOwner as stakeholder and the system requirements that frame the stakeholderNeeds.
                    */
            attribute :>> name default "System Requirements";
            satisfy requirement rvp : RequirementsViewpoint;
            filter @ExtendedRequirementMetadata or @SysML::RequirementUsage;
            render Views::asElementTable;
        }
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
        view def ArchitectureAIView :> ArchitectureView {
            doc /* Products "Brownfield System", "Functional Architecture", "Logical Architecture", and "Product Architecture" as an
                    * AI-generated architecture picture for readers who do not read SysML, e.g., the project owner, managers, suppliers,
                    * or new team members: the system with its building blocks, the actors around it, and what flows between them.
                    * It specializes ArchitectureView and replaces the interconnection diagram by the AI rendering asArchitecturePicture.
                    */
            attribute :>> name default "Architecture Picture";
            render asArchitecturePicture;
        }
        rendering asArchitecturePicture : AIRendering :> Views::renderings {
            doc /* AI rendering that turns the exposed black box and white box contexts of an architecture into a readable block
                    * picture in everyday language. The create_prompt defines the structure: the system as a large container in the
                    * center, its building blocks inside as boxes with icons that match their kind, the actors outside as people or
                    * device icons, and labeled arrows for what flows between them, with a legend and a one-sentence caption.
                    */
            :>> create_prompt = "Create a clear, attractive one-page architecture picture of the exposed system context for readers who do not know SysML. Draw the system of interest as a large rounded container in the center with its name in everyday words (e.g., 'Your System' instead of 'yourSystemProductSystem'). If a white box context is exposed, show its building blocks inside the container as rounded boxes, each with a simple icon that matches its kind (e.g., power supply, actuator, sensor, computer, software, radio) and a short label; group closely related blocks and nest sub-blocks only one level deep. If only a black box context is exposed, show the system as one closed box. Place the actors outside the container: people as person icons, other systems and the environment as device or landscape icons. Draw the connections as arrows labeled with what flows in plain words (e.g., 'power', 'commands', 'data', 'material'), with the arrow direction of the flow; draw a connection that crosses the system boundary to the building block that handles it. Use one calm color per kind of element (system, building blocks, actors) and explain the colors and icons in a small legend. If the context belongs to an existing (brownfield) system, title the picture 'Today: <system>'; otherwise name the kind of architecture in the title, e.g., 'Functional architecture of <system>', 'Logical architecture of <system>', or 'Product architecture of <system>'. Use no SysML notation, no stereotypes, no multiplicities, and no technical identifiers; add a one-sentence caption that explains what the picture shows.";
        }
        view def ArchitectureAllocationView :> StandardViewDefinitions::GridView, SYSMODView {
            doc /* Products "Logical Architecture" and "Product Architecture": the allocations between the solution architectures as table, functional2logical and functionalImpl2logicalImpl from the functional to the logical architecture, logical2product and logicalImpl2productImpl from the logical to the product architecture. */
            attribute :>> name default "Architecture Allocations";
            satisfy requirement avp : ArchitectureViewpoint;
            filter @SysML::AllocationUsage or @SystemContextMetadata;
            render Views::asElementTable;
        }
        // Sub-Projects (modelSubProject, integrateSubProjects)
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
        // Specify Trade Study (no fixed position in the process)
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
        view def AIUseCase4ManagersView :> SYSMODView {
            doc /* Management summary view. Shows the use case definitions exposed by the view
                * as a single AI-generated slide for managers who do not read SysML.
                */
            attribute :>> name default "Use Cases for Managers";
            filter @SysML::UseCaseDefinition;
            render as4Managers;
        }
    }

    //
    // Common Renderings
    //
    rendering def JustTextRendering :> Views::TextualRendering {
        doc /* Textual rendering that shows only the plain text of the exposed elements, e.g., the value of an attribute or a documentation, without notation. */
    }
    rendering asText[1] : JustTextRendering :> Views::renderings {
        doc /* Default plain-text rendering, e.g., for the purpose of a project or a stakeholder. */
    }

    rendering def AIRendering :> Views::Rendering {
        doc /* Rendering that is produced by an AI assistant instead of a fixed notation. */
        attribute create_prompt : ScalarValues::String {
            doc /* Instruction given to the AI describing how the view is to be rendered. */
        }
    }
    rendering asAIGenerated : AIRendering[1] :> Views::renderings {
        doc /* Default AI rendering. Views redefine its create_prompt to describe their specific notation. */
    }
    rendering as4Managers : AIRendering[1] :> Views::renderings {
        doc /* AI rendering that summarizes the exposed and filtered information as a single slide for managers. */
        :>> create_prompt = "Create a single slide that presents the exposed and filtered information from the view, summarizing it concisely for managers: What does this mean, and how can we use it to make decisions? Assume that the managers cannot read SysML.";
    }
    rendering asMarkdown : AIRendering :> Views::renderings {
        doc /* AI rendering that turns the exposed elements into markdown text with a headline. The create_prompt defines the structure:
                * the title as headline and the exposed element as text below, e.g., the problem statement in ProblemStatementAIView.
                */
        attribute title : ScalarValues::String {
            doc /* The headline of the markdown text, set by the view, e.g., "Problem Statement". */
        }
        :>> create_prompt = "Create pure text in markdown with a headline <title>, and below the exposed element as text.";
    }


    //
    // Viewed artifacts
    //
    private import SYSMOD::Project;
    metadata def <viewedArtifact> ViewedArtifact {
        doc /* Marks a dependency from a view definition to the features of the SYSMOD Project, i.e., the artifacts,
             * that a conforming view exposes in a project, e.g., the problemStatement for the ProblemStatementView.
             * A view definition without a viewedArtifact dependency inherits the artifacts of its general view definition.
             *
             * The views do not depend on each other. The artifacts they show do: each SYSMOD step reads artifacts
             * created by earlier steps (the inputs of the step) and creates its own (the outputs of the step), and the
             * Project relates the artifacts, e.g., by frame, satisfy, allocate, and the specialization of the system contexts.
             * Together with these dependencies, the viewedArtifact dependencies yield the correspondences between the views
             * in the sense of ISO/IEC/IEEE 42010. They state which content builds on which other content,
             * not an order in which views must be completed.
             */
        :>> annotatedElement : SysML::Dependency;
    }

    #viewedArtifact dependency ViewDefinitions::ProjectView to Project, Project::purpose, Project::scope, Project::projectOwner, Project::subProjects;
    #viewedArtifact dependency ViewDefinitions::ProblemStatementView to Project::problemStatement;
    #viewedArtifact dependency ViewDefinitions::StakeholdersView to Project::projectStakeholders;
    #viewedArtifact dependency ViewDefinitions::StakeholderNeedsView to Project::stakeholderNeeds;
    #viewedArtifact dependency ViewDefinitions::SystemIdeaView to Project::systemIdeaContext, Project::systemIdeaContextImpl;
    #viewedArtifact dependency ViewDefinitions::SystemObjectivesView to Project::systemObjectives;
    #viewedArtifact dependency ViewDefinitions::SpecificationSystemView to Project::specificationContext, Project::specificationContextImpl;
    #viewedArtifact dependency ViewDefinitions::UseCasesView to Project::specificationContext::useCases;
    #viewedArtifact dependency ViewDefinitions::UseCaseFlowView to Project::specificationContext::useCases;
    #viewedArtifact dependency ViewDefinitions::SystemRequirementsView to Project::systemRequirementSpecification;
    #viewedArtifact dependency ViewDefinitions::ArchitectureView to Project::functionalContext, Project::functionalContextImpl,
        Project::logicalContext, Project::logicalContextImpl, Project::productContext, Project::productContextImpl;
    #viewedArtifact dependency ViewDefinitions::ArchitectureAllocationView to Project::functional2logical, Project::logical2product,
        Project::functionalImpl2logicalImpl, Project::logicalImpl2productImpl;
    #viewedArtifact dependency ViewDefinitions::SpecificationTreeView to Project::subProjects, Project::subProjects::handoverRequirements,
        Project::systemRequirementSpecification, Project::requirementFlowDowns;
    #viewedArtifact dependency ViewDefinitions::VerificationAndValidationView to Project::verificationContext::verificationCases;
    #viewedArtifact dependency ViewDefinitions::VerificationMatrixView to Project::verificationContext::verificationCases;
    #viewedArtifact dependency ViewDefinitions::TradeStudyView to Project::tradeStudies, Project::systemObjectives;

    //
    // Refinement of the ISO 15288 processes by the SYSMOD processes
    //
    private import ModelingMetadata::refinement;
    #refinement dependency Methods::SetupProject to ISO15288::Processes::ProjectPlanning;
    #refinement dependency Methods::SetupProject::setupMBSEInfrastructure to ISO15288::Processes::InfrastructureManagement;
    #refinement dependency Methods::ModelBrownfieldSystem to ISO15288::Processes::BusinessOrMissionAnalysis;
    #refinement dependency Methods::DescribeProblemStatement to ISO15288::Processes::BusinessOrMissionAnalysis;
    #refinement dependency Methods::IdentifyStakeholders to ISO15288::Processes::StakeholderNeedsAndRequirementsDefinition;
    #refinement dependency Methods::IdentifyStakeholders to ISO15288::Processes::BusinessOrMissionAnalysis;
    #refinement dependency Methods::IdentifyStakeholderNeeds to ISO15288::Processes::StakeholderNeedsAndRequirementsDefinition;
    #refinement dependency Methods::DescribeSystemIdea to ISO15288::Processes::BusinessOrMissionAnalysis;
    #refinement dependency Methods::DefineSystemObjectives to ISO15288::Processes::BusinessOrMissionAnalysis;
    #refinement dependency Methods::SpecifySystem to ISO15288::Processes::SystemRequirementsDefinition;
    #refinement dependency Methods::SpecifySystem to ISO15288::Processes::Verification;
    #refinement dependency Methods::ModelSolutionArchitecture to ISO15288::Processes::SystemArchitectureDefinition;
    #refinement dependency Methods::ModelSubProject to ISO15288::Processes::SystemArchitectureDefinition;
    #refinement dependency Methods::IntegrateSubProjects to ISO15288::Processes::Integration;
    #refinement dependency Methods::SpecifyVerificationContext to ISO15288::Processes::Verification;
    #refinement dependency Methods::SpecifyVerificationContext to ISO15288::Processes::Validation;
    #refinement dependency Methods::ImplementVerificationCases to ISO15288::Processes::Verification;
    #refinement dependency Methods::PerformVerification to ISO15288::Processes::Verification;
    #refinement dependency Methods::SpecifyTradeStudy to ISO15288::Processes::DecisionManagement;
    #refinement dependency Methods::SpecifyTradeStudy to ISO15288::Processes::SystemAnalysis;

    //
    // Additional Elements
    //    
    enum def StepStatusKind {
        doc /* The status of a SYSMOD step in a project. */
        enum open { doc /* The step has not been started. */ }
        enum inProgress { doc /* The step has been started and is not finished. */ }
        enum done { doc /* The step is finished. */ }
        enum skipped { doc /* The step is not performed in the project, e.g., ModelBrownfieldSystem in a greenfield project. */ }
    }
    attribute def Percentage :> ScalarValues::Real {
        doc /* A fraction between 0.0 (0 %) and 1.0 (100 %). */
        assert constraint { that >= 0.0 and that <= 1.0 }
    }
    metadata def StepStatus {
        doc /* The status and progress of a SYSMOD step (an action usage) in a project, e.g., for the SYSMOD Map. */
        attribute status : StepStatusKind default StepStatusKind::open {
            doc /* The status of the step. */
        }
        attribute percentage : Percentage default = 0.0 as Percentage {
            doc /* The progress of the step. */
        }
        :> annotatedElement : SysML::ActionUsage;
    }        
}
library package ISO15288 {
        doc
    /* 
     * ISO/IEC/IEEE 15288 System Life Cycle Processes
     *
     * Version v5.1.9
     *
     * Library package of ISO/IEC/IEEE 15288: the subpackage Processes contains the 30 system life cycle processes,
     * grouped into agreement, organizational project-enabling, technical management, and technical processes.
     *
     * The subpackage Products contains the products that the processes need and produce (inputs and outputs),
     * the subpackages Roles and Concerns contain the roles and their concerns, i.e., the stakeholders of the concerns.
     *
     * Licensed under the Apache License, Version 2.0 (the "License");
     * you may not use this file except in compliance with the License.
     * You may obtain a copy of the License at
     *
     * http://www.apache.org/licenses/LICENSE-2.0
     *
     * Unless required by applicable law or agreed to in writing, software
     * distributed under the License is distributed on an "AS IS" BASIS,
     * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
     * See the License for the specific language governing permissions and
     * limitations under the License.
     *
     * Copyright 2026, MBSE4U, Tim Weilkiens
     */


    package Processes {
        doc
        /* The 30 system life cycle processes of ISO/IEC/IEEE 15288 as action definitions with their inputs and outputs (the
         * products of package Products), grouped into agreement, organizational project-enabling, technical management,
         * and technical processes. */

        private import Products::*;

        //
        // Agreement Processes
        //
        action def Acquisition :> MBSEMethodology::Process {
            doc
            /* The Acquisition process obtains a product or service in accordance with the acquirer's requirements. */
            in item organizationStrategicPlan : OrganizationStrategicPlan :> inputs;
            in item acquisitionNeed : AcquisitionNeed :> inputs;
            in item supplierResponse : SupplierResponse :> inputs;
            in item agreementStatusReport : AgreementStatusReport :> inputs;
            in item deliveredSystem : DeliveredSystem :> inputs;
            out item acquisitionStrategy : AcquisitionStrategy :> outputs;
            out item requestForSupply : RequestForSupply :> outputs;
            out item supplierSelectionReport : SupplierSelectionReport :> outputs;
            out item agreement : Agreement :> outputs;
            out item agreementChangeRequest : AgreementChangeRequest :> outputs;
        }
        action def Supply :> MBSEMethodology::Process {
            doc
            /* The Supply process provides an acquirer with a product or service that meets agreed requirements. */
            in item organizationStrategicPlan : OrganizationStrategicPlan :> inputs;
            in item requestForSupply : RequestForSupply :> inputs;
            in item agreementChangeRequest : AgreementChangeRequest :> inputs;
            in item validatedSystem : ValidatedSystem :> inputs;
            out item supplyStrategy : SupplyStrategy :> outputs;
            out item supplierResponse : SupplierResponse :> outputs;
            out item agreement : Agreement :> outputs;
            out item agreementStatusReport : AgreementStatusReport :> outputs;
            out item deliveredSystem : DeliveredSystem :> outputs;
        }

        //
        // Organizational Project-Enabling Processes
        //
        action def LifeCycleModelManagement :> MBSEMethodology::Process {
            doc
            /* The Life Cycle Model Management process defines, maintains, and assures availability of policies, life cycle processes, life cycle models, and procedures for use by the organization. */
            in item organizationStrategicPlan : OrganizationStrategicPlan :> inputs;
            in item qualityManagementReport : QualityManagementReport :> inputs;
            in item lessonsLearned : LessonsLearned :> inputs;
            out item organizationalPoliciesAndProcedures : OrganizationalPoliciesAndProcedures :> outputs;
            out item lifeCycleModels : LifeCycleModels :> outputs;
            out item processAssessmentReport : ProcessAssessmentReport :> outputs;
        }
        action def InfrastructureManagement :> MBSEMethodology::Process {
            doc
            /* The Infrastructure Management process provides the infrastructure and services to projects to support organization and project objectives throughout the life cycle. */
            item modelingEnvironmentCapability : SECapability::Capabilities::ModelingEnvironmentCapability :> providedCapabilities;
            in item organizationStrategicPlan : OrganizationStrategicPlan :> inputs;
            in item organizationalPoliciesAndProcedures : OrganizationalPoliciesAndProcedures :> inputs;
            in item projectInfrastructureNeeds : ProjectInfrastructureNeeds :> inputs;
            out item infrastructure : Infrastructure :> outputs;
            out item infrastructureManagementReport : InfrastructureManagementReport :> outputs;
        }
        action def PortfolioManagement :> MBSEMethodology::Process {
            doc
            /* The Portfolio Management process initiates and sustains necessary, sufficient, and suitable projects in order to meet the strategic objectives of the organization. */
            in item organizationStrategicPlan : OrganizationStrategicPlan :> inputs;
            in item agreement : Agreement :> inputs;
            in item projectStatusReport : ProjectStatusReport :> inputs;
            out item projectPortfolio : ProjectPortfolio :> outputs;
            out item projectDirection : ProjectDirection :> outputs;
        }
        action def HumanResourceManagement :> MBSEMethodology::Process {
            doc
            /* The Human Resource Management process provides the organization with necessary human resources and maintains their competencies consistent with business needs. */
            in item organizationStrategicPlan : OrganizationStrategicPlan :> inputs;
            in item projectPortfolio : ProjectPortfolio :> inputs;
            in item projectHumanResourceNeeds : ProjectHumanResourceNeeds :> inputs;
            out item qualifiedPersonnel : QualifiedPersonnel :> outputs;
            out item skillsInventory : SkillsInventory :> outputs;
        }
        action def QualityManagement :> MBSEMethodology::Process {
            doc
            /* The Quality Management process assures that products, services, and implementations of the life cycle processes meet the organization's quality objectives and achieve customer satisfaction. */
            in item organizationStrategicPlan : OrganizationStrategicPlan :> inputs;
            in item qualityAssuranceReport : QualityAssuranceReport :> inputs;
            out item qualityManagementPlan : QualityManagementPlan :> outputs;
            out item qualityManagementReport : QualityManagementReport :> outputs;
        }
        action def KnowledgeManagement :> MBSEMethodology::Process {
            doc
            /* The Knowledge Management process creates the capability and assets that enable the organization to exploit opportunities to re-apply existing knowledge. */
            in item organizationStrategicPlan : OrganizationStrategicPlan :> inputs;
            in item lessonsLearned : LessonsLearned :> inputs;
            out item knowledgeManagementStrategy : KnowledgeManagementStrategy :> outputs;
            out item knowledgeAssets : KnowledgeAssets :> outputs;
        }

        //
        // Technical Management Processes
        //
        action def ProjectPlanning :> MBSEMethodology::Process {
            doc
            /* The Project Planning process produces and coordinates effective and workable plans. */
            item projectSetupCapability : SECapability::Capabilities::ProjectSetupCapability :> providedCapabilities;
            in item projectDirection : ProjectDirection :> inputs;
            in item agreement : Agreement :> inputs;
            in item organizationalPoliciesAndProcedures : OrganizationalPoliciesAndProcedures :> inputs;
            in item lifeCycleModels : LifeCycleModels :> inputs;
            in item lifeCycleConcepts : LifeCycleConcepts :> inputs;
            out item projectPlan : ProjectPlan :> outputs;
            out item systemsEngineeringManagementPlan : SystemsEngineeringManagementPlan :> outputs;
            out item workBreakdownStructure : WorkBreakdownStructure :> outputs;
            out item projectInfrastructureNeeds : ProjectInfrastructureNeeds :> outputs;
            out item projectHumanResourceNeeds : ProjectHumanResourceNeeds :> outputs;
        }
        action def ProjectAssessmentAndControl :> MBSEMethodology::Process {
            doc
            /* The Project Assessment and Control process assesses if the plans are aligned and feasible, determines the status of the project, technical, and process performance, and directs execution to help ensure that the performance is according to plans and schedules, within projected budgets, and satisfies technical objectives. */
            in item projectPlan : ProjectPlan :> inputs;
            in item systemsEngineeringManagementPlan : SystemsEngineeringManagementPlan :> inputs;
            in item measurementReport : MeasurementReport :> inputs;
            in item riskReport : RiskReport :> inputs;
            in item qualityAssuranceReport : QualityAssuranceReport :> inputs;
            in item configurationStatusReport : ConfigurationStatusReport :> inputs;
            out item projectStatusReport : ProjectStatusReport :> outputs;
            out item changeRequest : ChangeRequest :> outputs;
            out item lessonsLearned : LessonsLearned :> outputs;
        }
        action def DecisionManagement :> MBSEMethodology::Process {
            doc
            /* The Decision Management process provides a structured, analytical framework for objectively identifying, characterizing, and evaluating a set of alternatives for a decision at any point in the life cycle and selecting the most beneficial course of action. */
            item architectureDecisionCapability : SECapability::Capabilities::ArchitectureDecisionCapability :> providedCapabilities;
            in item decisionSituation : DecisionSituation :> inputs;
            in item projectPlan : ProjectPlan :> inputs;
            in item systemAnalysisReport : SystemAnalysisReport :> inputs;
            out item decisionManagementStrategy : DecisionManagementStrategy :> outputs;
            out item decisionReport : DecisionReport :> outputs;
        }
        action def RiskManagement :> MBSEMethodology::Process {
            doc
            /* The Risk Management process continually identifies, analyzes, treats, and monitors risks. */
            in item projectPlan : ProjectPlan :> inputs;
            in item candidateRisksAndOpportunities : CandidateRisksAndOpportunities :> inputs;
            in item measurementReport : MeasurementReport :> inputs;
            out item riskManagementStrategy : RiskManagementStrategy :> outputs;
            out item riskProfile : RiskProfile :> outputs;
            out item riskReport : RiskReport :> outputs;
        }
        action def ConfigurationManagement :> MBSEMethodology::Process {
            doc
            /* The Configuration Management process manages and controls system elements and configurations over the life cycle. */
            in item projectPlan : ProjectPlan :> inputs;
            in item candidateConfigurationItems : CandidateConfigurationItems :> inputs;
            in item changeRequest : ChangeRequest :> inputs;
            out item configurationManagementStrategy : ConfigurationManagementStrategy :> outputs;
            out item configurationBaselines : ConfigurationBaselines :> outputs;
            out item configurationStatusReport : ConfigurationStatusReport :> outputs;
        }
        action def InformationManagement :> MBSEMethodology::Process {
            doc
            /* The Information Management process generates, obtains, confirms, transforms, retains, retrieves, disseminates, and disposes of information to designated stakeholders. */
            in item projectPlan : ProjectPlan :> inputs;
            in item projectInformation : ProjectInformation :> inputs;
            out item informationManagementStrategy : InformationManagementStrategy :> outputs;
            out item informationRepository : InformationRepository :> outputs;
            out item informationManagementReport : InformationManagementReport :> outputs;
        }
        action def Measurement :> MBSEMethodology::Process {
            doc
            /* The Measurement process collects, analyzes, and reports objective data and information to support effective management and demonstrate the quality of the products, services, and processes. */
            in item projectPlan : ProjectPlan :> inputs;
            in item measurementNeeds : MeasurementNeeds :> inputs;
            in item measuresOfEffectiveness : MeasuresOfEffectiveness :> inputs;
            in item measuresOfPerformance : MeasuresOfPerformance :> inputs;
            in item technicalPerformanceMeasures : TechnicalPerformanceMeasures :> inputs;
            out item measurementStrategy : MeasurementStrategy :> outputs;
            out item measurementData : MeasurementData :> outputs;
            out item measurementReport : MeasurementReport :> outputs;
        }
        action def QualityAssurance :> MBSEMethodology::Process {
            doc
            /* The Quality Assurance process helps ensure the effective application of the organization's Quality Management process to the project. */
            in item qualityManagementPlan : QualityManagementPlan :> inputs;
            in item organizationalPoliciesAndProcedures : OrganizationalPoliciesAndProcedures :> inputs;
            in item projectPlan : ProjectPlan :> inputs;
            out item qualityAssuranceStrategy : QualityAssuranceStrategy :> outputs;
            out item qualityAssuranceReport : QualityAssuranceReport :> outputs;
        }

        //
        // Technical Processes
        //
        action def BusinessOrMissionAnalysis :> MBSEMethodology::Process {
            doc
            /* The Business or Mission Analysis process defines the business or mission problem or opportunity, characterizes the solution space, and determines potential solution class(es) that can address a problem or take advantage of an opportunity. */
            item brownfieldUnderstandingCapability : SECapability::Capabilities::BrownfieldUnderstandingCapability :> providedCapabilities;
            item problemFramingCapability : SECapability::Capabilities::ProblemFramingCapability :> providedCapabilities;
            item stakeholderEngagementCapability : SECapability::Capabilities::StakeholderEngagementCapability :> providedCapabilities;
            item systemIdeaDevelopmentCapability : SECapability::Capabilities::SystemIdeaDevelopmentCapability :> providedCapabilities;
            item objectiveSettingCapability : SECapability::Capabilities::ObjectiveSettingCapability :> providedCapabilities;
            in item organizationStrategicPlan : OrganizationStrategicPlan :> inputs;
            in item projectPortfolio : ProjectPortfolio :> inputs;
            in item acquisitionNeed : AcquisitionNeed :> inputs;
            out item businessOrMissionAnalysisStrategy : BusinessOrMissionAnalysisStrategy :> outputs;
            out item problemOrOpportunityStatement : ProblemOrOpportunityStatement :> outputs;
            out item majorStakeholderIdentification : MajorStakeholderIdentification :> outputs;
            out item preliminaryLifeCycleConcepts : PreliminaryLifeCycleConcepts :> outputs;
            out item businessOrMissionRequirements : BusinessOrMissionRequirements :> outputs;
            out item alternativeSolutionClasses : AlternativeSolutionClasses :> outputs;
        }
        action def StakeholderNeedsAndRequirementsDefinition :> MBSEMethodology::Process {
            doc
            /* The Stakeholder Needs and Requirements Definition process defines the stakeholder requirements for a system that can provide the capabilities needed by users and other stakeholders in a defined environment. */
            item stakeholderEngagementCapability : SECapability::Capabilities::StakeholderEngagementCapability :> providedCapabilities;
            in item problemOrOpportunityStatement : ProblemOrOpportunityStatement :> inputs;
            in item majorStakeholderIdentification : MajorStakeholderIdentification :> inputs;
            in item preliminaryLifeCycleConcepts : PreliminaryLifeCycleConcepts :> inputs;
            in item businessOrMissionRequirements : BusinessOrMissionRequirements :> inputs;
            in item alternativeSolutionClasses : AlternativeSolutionClasses :> inputs;
            out item stakeholderNeedsAndRequirementsDefinitionStrategy : StakeholderNeedsAndRequirementsDefinitionStrategy :> outputs;
            out item stakeholderNeeds : StakeholderNeeds :> outputs;
            out item lifeCycleConcepts : LifeCycleConcepts :> outputs;
            out item stakeholderRequirements : StakeholderRequirements :> outputs;
            out item measuresOfEffectiveness : MeasuresOfEffectiveness :> outputs;
            out item validationCriteria : ValidationCriteria :> outputs;
            out item requirementsTraceability : RequirementsTraceability :> outputs;
        }
        action def SystemRequirementsDefinition :> MBSEMethodology::Process {
            doc
            /* The System Requirements Definition process transforms the stakeholder, user-oriented view of desired capabilities into a technical view of a solution that meets the operational needs of the user. */
            item systemSpecificationCapability : SECapability::Capabilities::SystemSpecificationCapability :> providedCapabilities;
            in item lifeCycleConcepts : LifeCycleConcepts :> inputs;
            in item stakeholderRequirements : StakeholderRequirements :> inputs;
            in item measuresOfEffectiveness : MeasuresOfEffectiveness :> inputs;
            inout item requirementsTraceability : RequirementsTraceability :> inputs, outputs;
            out item systemRequirementsDefinitionStrategy : SystemRequirementsDefinitionStrategy :> outputs;
            out item systemRequirements : SystemRequirements :> outputs;
            out item systemFunctionDefinition : SystemFunctionDefinition :> outputs;
            out item measuresOfPerformance : MeasuresOfPerformance :> outputs;
            out item technicalPerformanceMeasures : TechnicalPerformanceMeasures :> outputs;
            out item verificationCriteria : VerificationCriteria :> outputs;
        }
        action def SystemArchitectureDefinition :> MBSEMethodology::Process {
            doc
            /* The System Architecture Definition process generates system architecture alternatives, selects one or more alternatives that address stakeholder concerns and system requirements, and expresses this in consistent views and models. */
            item architectureDevelopmentCapability : SECapability::Capabilities::ArchitectureDevelopmentCapability :> providedCapabilities;
            item subProjectCollaborationCapability : SECapability::Capabilities::SubProjectCollaborationCapability :> providedCapabilities;
            in item lifeCycleConcepts : LifeCycleConcepts :> inputs;
            in item stakeholderRequirements : StakeholderRequirements :> inputs;
            in item systemRequirements : SystemRequirements :> inputs;
            in item systemFunctionDefinition : SystemFunctionDefinition :> inputs;
            in item measuresOfPerformance : MeasuresOfPerformance :> inputs;
            in item systemAnalysisReport : SystemAnalysisReport :> inputs;
            in item decisionReport : DecisionReport :> inputs;
            out item systemArchitectureDefinitionStrategy : SystemArchitectureDefinitionStrategy :> outputs;
            out item candidateArchitectures : CandidateArchitectures :> outputs;
            out item architectureDescription : ArchitectureDescription :> outputs;
            out item systemElementRequirements : SystemElementRequirements :> outputs;
            out item interfaceDefinition : InterfaceDefinition :> outputs;
            out item requirementsTraceability : RequirementsTraceability :> outputs;
        }
        action def DesignDefinition :> MBSEMethodology::Process {
            doc
            /* The Design Definition process provides sufficient detailed data and information about the system and its elements to enable the implementation consistent with the architectural entities as defined in the models and views of the system architecture. */
            in item architectureDescription : ArchitectureDescription :> inputs;
            in item systemElementRequirements : SystemElementRequirements :> inputs;
            inout item interfaceDefinition : InterfaceDefinition :> inputs, outputs;
            in item systemAnalysisReport : SystemAnalysisReport :> inputs;
            out item designDefinitionStrategy : DesignDefinitionStrategy :> outputs;
            out item designDescription : DesignDescription :> outputs;
            out item requirementsTraceability : RequirementsTraceability :> outputs;
        }
        action def SystemAnalysis :> MBSEMethodology::Process {
            doc
            /* The System Analysis process provides a rigorous basis of data and information for technical understanding to aid decision-making across the life cycle. */
            item architectureDecisionCapability : SECapability::Capabilities::ArchitectureDecisionCapability :> providedCapabilities;
            in item systemAnalysisSituation : SystemAnalysisSituation :> inputs;
            in item systemRequirements : SystemRequirements :> inputs;
            in item candidateArchitectures : CandidateArchitectures :> inputs;
            in item designDescription : DesignDescription :> inputs;
            out item systemAnalysisStrategy : SystemAnalysisStrategy :> outputs;
            out item systemAnalysisReport : SystemAnalysisReport :> outputs;
        }
        action def Implementation :> MBSEMethodology::Process {
            doc
            /* The Implementation process realizes a specified system element. */
            in item designDescription : DesignDescription :> inputs;
            in item systemElementRequirements : SystemElementRequirements :> inputs;
            in item interfaceDefinition : InterfaceDefinition :> inputs;
            out item implementationStrategy : ImplementationStrategy :> outputs;
            out item implementedSystemElements : ImplementedSystemElements :> outputs;
            out item implementationReport : ImplementationReport :> outputs;
        }
        action def Integration :> MBSEMethodology::Process {
            doc
            /* The Integration process synthesizes a set of system elements into a realized system that satisfies the system requirements, architecture, and design. */
            item subProjectIntegrationCapability : SECapability::Capabilities::SubProjectIntegrationCapability :> providedCapabilities;
            in item architectureDescription : ArchitectureDescription :> inputs;
            in item interfaceDefinition : InterfaceDefinition :> inputs;
            in item implementedSystemElements : ImplementedSystemElements :> inputs;
            out item integrationStrategy : IntegrationStrategy :> outputs;
            out item integratedSystem : IntegratedSystem :> outputs;
            out item integrationReport : IntegrationReport :> outputs;
        }
        action def Verification :> MBSEMethodology::Process {
            doc
            /* The Verification process provides objective evidence that a system or system element fulfills its specified requirements and characteristics. */
            item verificationPreparationCapability : SECapability::Capabilities::VerificationPreparationCapability :> providedCapabilities;
            item systemVerificationCapability : SECapability::Capabilities::SystemVerificationCapability :> providedCapabilities;
            in item systemRequirements : SystemRequirements :> inputs;
            in item systemElementRequirements : SystemElementRequirements :> inputs;
            in item verificationCriteria : VerificationCriteria :> inputs;
            in item implementedSystemElements : ImplementedSystemElements :> inputs;
            in item integratedSystem : IntegratedSystem :> inputs;
            out item verificationStrategy : VerificationStrategy :> outputs;
            out item verificationProcedures : VerificationProcedures :> outputs;
            out item verificationReport : VerificationReport :> outputs;
            out item verifiedSystem : VerifiedSystem :> outputs;
        }
        action def Transition :> MBSEMethodology::Process {
            doc
            /* The Transition process establishes a capability for a system to provide services specified by stakeholder requirements in the operational environment. */
            in item agreement : Agreement :> inputs;
            in item lifeCycleConcepts : LifeCycleConcepts :> inputs;
            in item verifiedSystem : VerifiedSystem :> inputs;
            out item transitionStrategy : TransitionStrategy :> outputs;
            out item installedSystem : InstalledSystem :> outputs;
            out item transitionReport : TransitionReport :> outputs;
        }
        action def Validation :> MBSEMethodology::Process {
            doc
            /* The Validation process provides objective evidence that the system, when in use, fulfills its business or mission objectives and stakeholder requirements, achieving its intended use in its intended operational environment. */
            item systemValidationCapability : SECapability::Capabilities::SystemValidationCapability :> providedCapabilities;
            in item stakeholderRequirements : StakeholderRequirements :> inputs;
            in item lifeCycleConcepts : LifeCycleConcepts :> inputs;
            in item validationCriteria : ValidationCriteria :> inputs;
            in item installedSystem : InstalledSystem :> inputs;
            out item validationStrategy : ValidationStrategy :> outputs;
            out item validationProcedures : ValidationProcedures :> outputs;
            out item validationReport : ValidationReport :> outputs;
            out item validatedSystem : ValidatedSystem :> outputs;
        }
        action def Operation :> MBSEMethodology::Process {
            doc
            /* The Operation process uses the system to deliver its services. */
            in item lifeCycleConcepts : LifeCycleConcepts :> inputs;
            in item qualifiedPersonnel : QualifiedPersonnel :> inputs;
            in item validatedSystem : ValidatedSystem :> inputs;
            out item operationStrategy : OperationStrategy :> outputs;
            out item operationReport : OperationReport :> outputs;
        }
        action def Maintenance :> MBSEMethodology::Process {
            doc
            /* The Maintenance process sustains the capability of the system to provide a service. */
            in item lifeCycleConcepts : LifeCycleConcepts :> inputs;
            in item validatedSystem : ValidatedSystem :> inputs;
            in item operationReport : OperationReport :> inputs;
            out item maintenanceStrategy : MaintenanceStrategy :> outputs;
            out item maintenanceReport : MaintenanceReport :> outputs;
            out item changeRequest : ChangeRequest :> outputs;
        }
        action def Disposal :> MBSEMethodology::Process {
            doc
            /* The Disposal process ends the existence of a system element or system for a specified intended use, appropriately handling replaced or retired elements. */
            in item lifeCycleConcepts : LifeCycleConcepts :> inputs;
            in item validatedSystem : ValidatedSystem :> inputs;
            in item maintenanceReport : MaintenanceReport :> inputs;
            out item disposalStrategy : DisposalStrategy :> outputs;
            out item disposalReport : DisposalReport :> outputs;
        }
    }

    package Products {
        doc /* The products (work products, information items, and system states) that the life cycle processes
             * need and produce. The inputs and outputs of the processes follow the input-process-output (IPO) diagrams
             * of the INCOSE Systems Engineering Handbook, which elaborates ISO/IEC/IEEE 15288; the standard itself
             * specifies the purpose, the outcomes, and the activities and tasks of each process.
             * The products and the IPO assignment are modeled after the handbook (v5), but not yet checked line by line
             * against the IPO diagrams of a specific handbook edition.
             * The output of one process is the input of others, e.g., the StakeholderRequirements of
             * Stakeholder Needs and Requirements Definition are an input of System Requirements Definition.
             */

        // Agreement and organizational products
        item def OrganizationStrategicPlan :> MBSEMethodology::Product {
            doc /* The strategy, objectives, and business plans of the organization that direct its projects and enabling services. */
        }
        item def AcquisitionNeed :> MBSEMethodology::Product {
            doc /* The need of the acquirer for a product or service that is obtained from a supplier. */
        }
        item def AcquisitionStrategy :> MBSEMethodology::Product {
            doc /* How the acquirer obtains the product or service, e.g., the type of agreement, the selection of suppliers, and the acceptance. */
        }
        item def RequestForSupply :> MBSEMethodology::Product {
            doc /* The request of the acquirer to candidate suppliers to provide a product or service, e.g., a request for proposal. */
        }
        item def SupplierResponse :> MBSEMethodology::Product {
            doc /* The response of a supplier to a request for supply, e.g., a proposal or a bid. */
        }
        item def SupplierSelectionReport :> MBSEMethodology::Product {
            doc /* The evaluation of the supplier responses and the selected supplier with the rationale. */
        }
        item def Agreement :> MBSEMethodology::Product {
            doc /* The agreement between acquirer and supplier: the product or service, the deliverables, the acceptance criteria, schedule, and payment. */
        }
        item def AgreementChangeRequest :> MBSEMethodology::Product {
            doc /* A request to change the agreement, e.g., its scope, schedule, or acceptance criteria. */
        }
        item def AgreementStatusReport :> MBSEMethodology::Product {
            doc /* The status of the execution of the agreement, e.g., progress, deviations, and delivered items. */
        }
        item def SupplyStrategy :> MBSEMethodology::Product {
            doc /* How the supplier provides the product or service according to the agreement. */
        }
        item def DeliveredSystem :> MBSEMethodology::Product {
            doc /* The product or service that the supplier delivers to the acquirer according to the agreement. */
        }
        item def OrganizationalPoliciesAndProcedures :> MBSEMethodology::Product {
            doc /* The policies, the life cycle processes, and the procedures of the organization for use by its projects. */
        }
        item def LifeCycleModels :> MBSEMethodology::Product {
            doc /* The life cycle models of the organization, i.e., stages, their purpose and outcomes, and the decision gates, from which projects tailor their life cycle. */
        }
        item def ProcessAssessmentReport :> MBSEMethodology::Product {
            doc /* The assessment of the life cycle processes and models of the organization with the improvement actions. */
        }
        item def Infrastructure :> MBSEMethodology::Product {
            doc /* The facilities, tools, communication, and information technology assets that the organization provides to its projects. */
        }
        item def InfrastructureManagementReport :> MBSEMethodology::Product {
            doc /* The status of the infrastructure and of the infrastructure needs of the projects. */
        }
        item def ProjectPortfolio :> MBSEMethodology::Product {
            doc /* The set of projects of the organization with their priorities, resources, and status. */
        }
        item def ProjectDirection :> MBSEMethodology::Product {
            doc /* The authorization and direction of a project by the organization, e.g., its initiation, continuation, redirection, or termination, with its objectives and resources. */
        }
        item def QualifiedPersonnel :> MBSEMethodology::Product {
            doc /* The people with the competencies that the projects need. */
        }
        item def SkillsInventory :> MBSEMethodology::Product {
            doc /* The skills and competencies available in the organization and the needs for training and recruitment. */
        }
        item def QualityManagementPlan :> MBSEMethodology::Product {
            doc /* The quality management policies, objectives, and procedures of the organization. */
        }
        item def QualityManagementReport :> MBSEMethodology::Product {
            doc /* The evaluation of the quality management results, e.g., customer satisfaction, with the corrective and preventive actions. */
        }
        item def LessonsLearned :> MBSEMethodology::Product {
            doc /* Experience gained in a project that is worth reapplying, e.g., successful practices and problems to avoid. */
        }
        item def KnowledgeManagementStrategy :> MBSEMethodology::Product {
            doc /* How the organization identifies, captures, maintains, and shares its knowledge, skills, and knowledge assets. */
        }
        item def KnowledgeAssets :> MBSEMethodology::Product {
            doc /* The reusable knowledge of the organization, e.g., lessons learned, patterns, reference architectures, and reusable models. */
        }

        // Project management products
        item def ProjectPlan :> MBSEMethodology::Product {
            doc /* The plan of the project: objectives, scope, life cycle, activities, schedule, resources, budget, and responsibilities. */
        }
        item def SystemsEngineeringManagementPlan :> MBSEMethodology::Product {
            doc /* The plan of the technical activities of the project and their integration (SEMP). */
        }
        item def WorkBreakdownStructure :> MBSEMethodology::Product {
            doc /* The hierarchical decomposition of the work of the project into work packages. */
        }
        item def ProjectInfrastructureNeeds :> MBSEMethodology::Product {
            doc /* The facilities, tools, and services the project needs from the organization. */
        }
        item def ProjectHumanResourceNeeds :> MBSEMethodology::Product {
            doc /* The people and competencies the project needs from the organization. */
        }
        item def ProjectStatusReport :> MBSEMethodology::Product {
            doc /* The status of the project, the technical, and the process performance compared to the plans. */
        }
        item def ChangeRequest :> MBSEMethodology::Product {
            doc /* A request to change a baselined item, e.g., a requirement, the architecture, a design, or a plan. */
        }
        item def DecisionSituation :> MBSEMethodology::Product {
            doc /* A problem or opportunity that requires a decision between alternatives, raised by any process. */
        }
        item def DecisionManagementStrategy :> MBSEMethodology::Product {
            doc /* How decisions are made, e.g., the decision roles, the criteria, and the analysis methods. */
        }
        item def DecisionReport :> MBSEMethodology::Product {
            doc /* The decision with the alternatives considered, the evaluation, the selected course of action, and the rationale. */
        }
        item def CandidateRisksAndOpportunities :> MBSEMethodology::Product {
            doc /* Risks and opportunities raised by any process of the project. */
        }
        item def RiskManagementStrategy :> MBSEMethodology::Product {
            doc /* How risks are identified, analyzed, treated, and monitored, e.g., the risk categories and thresholds. */
        }
        item def RiskProfile :> MBSEMethodology::Product {
            doc /* The current risks with their likelihood, consequences, priority, and treatment. */
        }
        item def RiskReport :> MBSEMethodology::Product {
            doc /* The status of the risks and of their treatment for the decision makers. */
        }
        item def CandidateConfigurationItems :> MBSEMethodology::Product {
            doc /* The work products and system elements that are to be placed under configuration management. */
        }
        item def ConfigurationManagementStrategy :> MBSEMethodology::Product {
            doc /* How configuration items are identified, baselined, changed, and audited. */
        }
        item def ConfigurationBaselines :> MBSEMethodology::Product {
            doc /* The approved configurations of the configuration items, which are changed only by approved change requests. */
        }
        item def ConfigurationStatusReport :> MBSEMethodology::Product {
            doc /* The status of the configuration items, the baselines, and the change requests. */
        }
        item def ProjectInformation :> MBSEMethodology::Product {
            doc /* The information items that the processes of the project generate and use. */
        }
        item def InformationManagementStrategy :> MBSEMethodology::Product {
            doc /* How information is generated, stored, protected, disseminated, and disposed of. */
        }
        item def InformationRepository :> MBSEMethodology::Product {
            doc /* The managed information of the project, accessible to the designated stakeholders. */
        }
        item def InformationManagementReport :> MBSEMethodology::Product {
            doc /* The status of the information management, e.g., availability and access of information items. */
        }
        item def MeasurementNeeds :> MBSEMethodology::Product {
            doc /* The information needs of the organization and the project that measurement satisfies. */
        }
        item def MeasurementStrategy :> MBSEMethodology::Product {
            doc /* Which measures are collected, analyzed, and reported, how and when. */
        }
        item def MeasurementData :> MBSEMethodology::Product {
            doc /* The collected and validated measurement data. */
        }
        item def MeasurementReport :> MBSEMethodology::Product {
            doc /* The analyzed measurement results and the derived information for the decision makers. */
        }
        item def QualityAssuranceStrategy :> MBSEMethodology::Product {
            doc /* How the project ensures that the quality management of the organization is applied, e.g., evaluations and audits. */
        }
        item def QualityAssuranceReport :> MBSEMethodology::Product {
            doc /* The results of the quality assurance evaluations of products and processes, with the problems and their resolution. */
        }

        // Technical products
        item def BusinessOrMissionAnalysisStrategy :> MBSEMethodology::Product {
            doc /* How the business or mission analysis is performed. */
        }
        item def ProblemOrOpportunityStatement :> MBSEMethodology::Product {
            doc /* The business or mission problem or opportunity that the system addresses. */
        }
        item def MajorStakeholderIdentification :> MBSEMethodology::Product {
            doc /* The major stakeholders of the problem or opportunity. */
        }
        item def PreliminaryLifeCycleConcepts :> MBSEMethodology::Product {
            doc /* Preliminary concepts of how the system is acquired, deployed, operated, supported, and retired, e.g., a preliminary concept of operations. */
        }
        item def BusinessOrMissionRequirements :> MBSEMethodology::Product {
            doc /* The requirements of the business or mission that a solution must satisfy. */
        }
        item def AlternativeSolutionClasses :> MBSEMethodology::Product {
            doc /* The classes of potential solutions that can address the problem or opportunity. */
        }
        item def StakeholderNeedsAndRequirementsDefinitionStrategy :> MBSEMethodology::Product {
            doc /* How stakeholder needs are elicited and stakeholder requirements are defined. */
        }
        item def StakeholderNeeds :> MBSEMethodology::Product {
            doc /* The needs of the stakeholders in the system. */
        }
        item def LifeCycleConcepts :> MBSEMethodology::Product {
            doc /* The life cycle concepts of the system, e.g., the operational concept (OpsCon) and the concepts of acquisition, deployment, support, and retirement. */
        }
        item def StakeholderRequirements :> MBSEMethodology::Product {
            doc /* The requirements of the stakeholders to the system. */
        }
        item def MeasuresOfEffectiveness :> MBSEMethodology::Product {
            doc /* The measures of effectiveness (MOE) of the system in the operational environment from the stakeholder view. */
        }
        item def ValidationCriteria :> MBSEMethodology::Product {
            doc /* The criteria by which the system is validated against the stakeholder requirements. */
        }
        item def RequirementsTraceability :> MBSEMethodology::Product {
            doc /* The traceability between needs, requirements, architecture, design, and verification and validation. */
        }
        item def SystemRequirementsDefinitionStrategy :> MBSEMethodology::Product {
            doc /* How the system requirements are defined. */
        }
        item def SystemRequirements :> MBSEMethodology::Product {
            doc /* The system requirements, the technical view of the system that meets the stakeholder requirements. */
        }
        item def SystemFunctionDefinition :> MBSEMethodology::Product {
            doc /* The functions of the system and their interfaces to the system context. */
        }
        item def MeasuresOfPerformance :> MBSEMethodology::Product {
            doc /* The measures of performance (MOP) that characterize the system performance. */
        }
        item def TechnicalPerformanceMeasures :> MBSEMethodology::Product {
            doc /* The technical performance measures (TPM) that track the achievement of critical performance parameters. */
        }
        item def VerificationCriteria :> MBSEMethodology::Product {
            doc /* The criteria by which the system is verified against the system requirements. */
        }
        item def SystemArchitectureDefinitionStrategy :> MBSEMethodology::Product {
            doc /* How the system architecture is defined. */
        }
        item def CandidateArchitectures :> MBSEMethodology::Product {
            doc /* The alternative system architectures that are evaluated for selection. */
        }
        item def ArchitectureDescription :> MBSEMethodology::Product {
            doc /* The description of the selected system architecture in consistent views and models. */
        }
        item def SystemElementRequirements :> MBSEMethodology::Product {
            doc /* The requirements to the system elements derived from the architecture. */
        }
        item def InterfaceDefinition :> MBSEMethodology::Product {
            doc /* The interfaces between the system elements and to the system context. */
        }
        item def DesignDefinitionStrategy :> MBSEMethodology::Product {
            doc /* How the design of the system elements is defined. */
        }
        item def DesignDescription :> MBSEMethodology::Product {
            doc /* The detailed design of the system elements, sufficient for their implementation. */
        }
        item def SystemAnalysisSituation :> MBSEMethodology::Product {
            doc /* A question to be answered by system analysis, e.g., the evaluation of alternatives or the assessment of a characteristic. */
        }
        item def SystemAnalysisStrategy :> MBSEMethodology::Product {
            doc /* How the system analysis is performed, e.g., the analysis methods, models, and tools. */
        }
        item def SystemAnalysisReport :> MBSEMethodology::Product {
            doc /* The results of the system analysis with their assumptions and validity. */
        }
        item def ImplementationStrategy :> MBSEMethodology::Product {
            doc /* How the system elements are realized, e.g., fabricated, coded, or acquired. */
        }
        item def ImplementedSystemElements :> MBSEMethodology::Product {
            doc /* The realized system elements. */
        }
        item def ImplementationReport :> MBSEMethodology::Product {
            doc /* The results of the implementation, e.g., deviations and anomalies. */
        }
        item def IntegrationStrategy :> MBSEMethodology::Product {
            doc /* How the system elements are assembled, e.g., the integration order and the integration enabling systems. */
        }
        item def IntegratedSystem :> MBSEMethodology::Product {
            doc /* The system assembled from the system elements. */
        }
        item def IntegrationReport :> MBSEMethodology::Product {
            doc /* The results of the integration, e.g., interface anomalies. */
        }
        item def VerificationStrategy :> MBSEMethodology::Product {
            doc /* How the system is verified, e.g., the verification methods, levels, and enabling systems. */
        }
        item def VerificationProcedures :> MBSEMethodology::Product {
            doc /* The procedures of the verification actions. */
        }
        item def VerificationReport :> MBSEMethodology::Product {
            doc /* The results of the verification actions with the anomalies. */
        }
        item def VerifiedSystem :> MBSEMethodology::Product {
            doc /* The system that has been verified against its system requirements. */
        }
        item def TransitionStrategy :> MBSEMethodology::Product {
            doc /* How the system is transferred to and installed in the operational environment. */
        }
        item def InstalledSystem :> MBSEMethodology::Product {
            doc /* The system installed in its operational environment. */
        }
        item def TransitionReport :> MBSEMethodology::Product {
            doc /* The results of the transition, e.g., the installation, the training of operators, and the anomalies. */
        }
        item def ValidationStrategy :> MBSEMethodology::Product {
            doc /* How the system is validated, e.g., the validation methods and the operational scenarios. */
        }
        item def ValidationProcedures :> MBSEMethodology::Product {
            doc /* The procedures of the validation actions. */
        }
        item def ValidationReport :> MBSEMethodology::Product {
            doc /* The results of the validation actions with the anomalies. */
        }
        item def ValidatedSystem :> MBSEMethodology::Product {
            doc /* The system that has been validated for its intended use in its intended operational environment. */
        }
        item def OperationStrategy :> MBSEMethodology::Product {
            doc /* How the system is operated to deliver its services, e.g., staffing and operational modes. */
        }
        item def OperationReport :> MBSEMethodology::Product {
            doc /* The results of the operation, e.g., the performance of the services, incidents, and problems. */
        }
        item def MaintenanceStrategy :> MBSEMethodology::Product {
            doc /* How the system is maintained, e.g., corrective, adaptive, and preventive maintenance, and logistics. */
        }
        item def MaintenanceReport :> MBSEMethodology::Product {
            doc /* The results of the maintenance, e.g., the failures, their resolution, and the trends. */
        }
        item def DisposalStrategy :> MBSEMethodology::Product {
            doc /* How the system or system elements are retired and disposed of. */
        }
        item def DisposalReport :> MBSEMethodology::Product {
            doc /* The results of the disposal, e.g., the disposed elements and the restored environment. */
        }
    }

    package Roles {
        doc /* Typical roles of a systems engineering project, the stakeholders of the concerns in package Concerns.
             * ISO/IEC/IEEE 15288 defines processes, not roles. The roles are derived from the roles
             * that are responsible for the respective life cycle processes.
             * Each role specializes MBSEMethodology::Role. A project stakeholder (SYSMOD::ExtendedStakeholder) plays one
             * or more roles by multiple typing, e.g., part johnFinch : SYSMODMethodology::Roles::ProductOwner :>> projectOwner, or
             * part logisticCompany : LogisticCompany, Acquirer :> projectStakeholders.
             */

        // Agreement processes
        part def Acquirer :> MBSEMethodology::Role {
            doc /* Organization or person that acquires or procures the system from a supplier (ISO/IEC/IEEE 15288 Acquisition process). */
        }
        part def Supplier :> MBSEMethodology::Role {
            doc /* Organization or person that provides the system to an acquirer (ISO/IEC/IEEE 15288 Supply process). */
        }

        // Organizational project-enabling processes
        part def PortfolioManager :> MBSEMethodology::Role {
            doc /* Responsible for initiating, sustaining, and terminating projects in line with the organization's strategy (ISO/IEC/IEEE 15288 Portfolio Management process). */
        }
        part def QualityManager :> MBSEMethodology::Role {
            doc /* Responsible for ensuring that products, services, and processes meet the organization's quality objectives (ISO/IEC/IEEE 15288 Quality Management process). */
        }
        part def ProcessEngineer :> MBSEMethodology::Role {
            doc /* Responsible for defining, maintaining, and improving the life cycle models, processes, and methods that the organization applies, e.g., its MBSE methodology (ISO/IEC/IEEE 15288 Life Cycle Model Management process). */
        }
        part def InfrastructureManager :> MBSEMethodology::Role {
            doc /* Responsible for providing the infrastructure and services to the projects, e.g., the tools of the MBSE environment and their integration (ISO/IEC/IEEE 15288 Infrastructure Management process). */
            item modelingEnvironmentAdministrationCompetency : SECompetency::Competencies::ModelingEnvironmentAdministration :> requiredCompetencies;
        }

        // Technical management processes
        part def ProjectManager :> MBSEMethodology::Role {
            doc /* Responsible for planning, assessing, and controlling the project, e.g., schedule, cost, resources, and progress (ISO/IEC/IEEE 15288 Project Planning and Project Assessment and Control processes). */
            item projectScopingCompetency : SECompetency::Competencies::ProjectScoping :> requiredCompetencies;
            item projectSteeringCompetency : SECompetency::Competencies::ProjectSteering :> requiredCompetencies;
            item supplierCoordinationCompetency : SECompetency::Competencies::SupplierCoordination :> requiredCompetencies;
        }
        part def RiskManager :> MBSEMethodology::Role {
            doc /* Responsible for identifying, analyzing, treating, and monitoring risks (ISO/IEC/IEEE 15288 Risk Management process). */
        }
        part def ConfigurationManager :> MBSEMethodology::Role {
            doc /* Responsible for managing and controlling system elements, configurations, and baselines over the life cycle (ISO/IEC/IEEE 15288 Configuration Management process). */
        }

        // Technical processes
        part def ProductManager :> MBSEMethodology::Role {
            doc /* Responsible for the business or mission problem or opportunity, the solution space, and the product's success on the market (ISO/IEC/IEEE 15288 Business or Mission Analysis process).
                 * In a SYSMOD project, the projectOwner typically plays this role, since the projectOwner is the stakeholder of the problemStatement. */
            item domainKnowledgeCompetency : SECompetency::Competencies::DomainKnowledge :> requiredCompetencies;
            item problemAnalysisCompetency : SECompetency::Competencies::ProblemAnalysis :> requiredCompetencies;
            item stakeholderDialogCompetency : SECompetency::Competencies::StakeholderDialog :> requiredCompetencies;
            item objectiveQuantificationCompetency : SECompetency::Competencies::ObjectiveQuantification :> requiredCompetencies;
        }
        part def RequirementsEngineer :> MBSEMethodology::Role {
            doc /* Responsible for eliciting stakeholder needs and defining stakeholder and system requirements (ISO/IEC/IEEE 15288 Stakeholder Needs and Requirements Definition and System Requirements Definition processes). */
            item stakeholderDialogCompetency : SECompetency::Competencies::StakeholderDialog :> requiredCompetencies;
            item workshopModerationCompetency : SECompetency::Competencies::WorkshopModeration :> requiredCompetencies;
            item useCaseAnalysisCompetency : SECompetency::Competencies::UseCaseAnalysis :> requiredCompetencies;
            item requirementsWritingCompetency : SECompetency::Competencies::RequirementsWriting :> requiredCompetencies;
        }
        part def SystemArchitect :> MBSEMethodology::Role {
            doc /* Responsible for the system architecture, i.e., the fundamental concepts and properties of the system and the integration of problem and solution across several levels (ISO/IEC/IEEE 15288 System Architecture Definition process). */
            item architectureDesignCompetency : SECompetency::Competencies::ArchitectureDesign :> requiredCompetencies;
            item functionalDecompositionCompetency : SECompetency::Competencies::FunctionalDecomposition :> requiredCompetencies;
            item interfaceDesignCompetency : SECompetency::Competencies::InterfaceDesign :> requiredCompetencies;
            item brownfieldAnalysisCompetency : SECompetency::Competencies::BrownfieldAnalysis :> requiredCompetencies;
        }
        part def DesignEngineer :> MBSEMethodology::Role {
            doc /* Responsible for the detailed design of system elements so that they can be implemented (ISO/IEC/IEEE 15288 Design Definition and Implementation processes). */
            item componentDesignCompetency : SECompetency::Competencies::ComponentDesign :> requiredCompetencies;
        }
        part def SystemAnalyst :> MBSEMethodology::Role {
            doc /* Responsible for providing a rigorous basis of data and information for technical decisions, e.g., by simulations and trade studies (ISO/IEC/IEEE 15288 System Analysis process). */
            item alternativeEvaluationCompetency : SECompetency::Competencies::AlternativeEvaluation :> requiredCompetencies;
        }
        part def IntegrationEngineer :> MBSEMethodology::Role {
            doc /* Responsible for assembling the system elements into a realized system (ISO/IEC/IEEE 15288 Integration process). */
            item buildingBlockIntegrationCompetency : SECompetency::Competencies::BuildingBlockIntegration :> requiredCompetencies;
            item interfaceDesignCompetency : SECompetency::Competencies::InterfaceDesign :> requiredCompetencies;
        }
        part def VerificationEngineer :> MBSEMethodology::Role {
            doc /* Responsible for providing objective evidence that the system fulfills its specified requirements (ISO/IEC/IEEE 15288 Verification process). */
            item verificationCaseDesignCompetency : SECompetency::Competencies::VerificationCaseDesign :> requiredCompetencies;
            item resultAssessmentCompetency : SECompetency::Competencies::ResultAssessment :> requiredCompetencies;
        }
        part def ValidationEngineer :> MBSEMethodology::Role {
            doc /* Responsible for providing objective evidence that the system fulfills its intended use in its intended operational environment (ISO/IEC/IEEE 15288 Validation process). */
            item fitnessAssessmentCompetency : SECompetency::Competencies::FitnessAssessment :> requiredCompetencies;
        }
        part def Operator :> MBSEMethodology::Role {
            doc /* Uses the system to deliver its services (ISO/IEC/IEEE 15288 Operation process). */
        }
        part def Maintainer :> MBSEMethodology::Role {
            doc /* Sustains the capability of the system to provide its services (ISO/IEC/IEEE 15288 Maintenance and Disposal processes). */
        }
    }
    package Concerns {
        doc /* Concerns of the SYSMOD stakeholders, i.e., their interests in the system and the project.
             * The concerns are derived from the outcomes of the ISO/IEC/IEEE 15288 life cycle processes.
             *
             * Entity of interest: the subject of all concerns is the SYSMOD Project (projectOfInterest). In the sense of
             * ISO/IEC/IEEE 42010, the Project is the entity of interest of the SYSMOD architecture description framework.
             * The system of interest is reached through the system contexts of the Project, e.g., the problemStatement
             * has the brownfield system (brownfieldContextImpl.soiImpl) as its own subject.
             * The exception is MBSEEnvironmentSetup, whose subject is the MBSE environment (MBSEMethodology::MBSEEnvironment)
             * in which the project is performed.
             */

        // Agreement processes
        concern def ContractualAgreement {
            doc /* What is the agreed scope of the system, which deliverables are to be provided,
                 * and what are the acceptance criteria? (ISO/IEC/IEEE 15288 Acquisition and Supply processes)
                 */
            subject projectOfInterest : SYSMOD::Project;
            stakeholder acquirer : Roles::Acquirer;
            stakeholder supplier : Roles::Supplier;
        }

        // Organizational project-enabling processes
        concern def PortfolioAlignment {
            doc /* Does the project contribute to the organization's strategy, and should it be
                 * initiated, continued, redirected, or terminated? (ISO/IEC/IEEE 15288 Portfolio Management process)
                 */
            subject projectOfInterest : SYSMOD::Project;
            stakeholder portfolioManager : Roles::PortfolioManager;
        }
        concern def QualityCompliance {
            doc /* Do the system, the work products, and the applied processes meet the quality objectives
                 * and the applicable standards? (ISO/IEC/IEEE 15288 Quality Management and Quality Assurance processes)
                 */
            subject projectOfInterest : SYSMOD::Project;
            stakeholder qualityManager : Roles::QualityManager;
        }
        concern def MBSEEnvironmentSetup {
            doc /* Which methodology with its processes and methods is applied, which roles perform them in which organization units,
                 * and which tools facilitate them and hold the authoritative data of the products? Is the environment fit for the
                 * projects performed in it? (ISO/IEC/IEEE 15288 Life Cycle Model Management, Infrastructure Management, and Project
                 * Planning processes)
                 * Unlike the other concerns, its subject is the MBSE environment in which the project is performed.
                 */
            subject environmentOfInterest : MBSEMethodology::MBSEEnvironment;
            stakeholder processEngineer : Roles::ProcessEngineer;
            stakeholder infrastructureManager : Roles::InfrastructureManager;
            stakeholder projectManager : Roles::ProjectManager;
        }

        // Technical management processes
        concern def ProjectStatus {
            doc /* What is the current status and progress of the project, e.g., the state of the work products
                 * and process steps, compared to the plan? (ISO/IEC/IEEE 15288 Project Planning and Project Assessment and Control processes)
                 */
            subject projectOfInterest : SYSMOD::Project;
            stakeholder projectManager : Roles::ProjectManager;
            stakeholder portfolioManager : Roles::PortfolioManager;
        }
        concern def RiskExposure {
            doc /* Which risks threaten the system and the project, how likely and severe are they,
                 * and how are they treated? (ISO/IEC/IEEE 15288 Risk Management process)
                 */
            subject projectOfInterest : SYSMOD::Project;
            stakeholder riskManager : Roles::RiskManager;
            stakeholder projectManager : Roles::ProjectManager;
        }
        concern def ConfigurationBaseline {
            doc /* Which configuration items and baselines exist, what is their version and status,
                 * and which changes are pending? (ISO/IEC/IEEE 15288 Configuration Management process)
                 */
            subject projectOfInterest : SYSMOD::Project;
            stakeholder configurationManager : Roles::ConfigurationManager;
        }

        // Technical processes
        concern def ProblemSolutionPitch {
            doc /* What is the problem to be solved and what is the solution idea? Pitch both concisely
                 * to decision makers. (ISO/IEC/IEEE 15288 Business or Mission Analysis process)
                 */
            subject projectOfInterest : SYSMOD::Project;
            stakeholder productManager : Roles::ProductManager;
            stakeholder acquirer : Roles::Acquirer;
        }
        concern def MissionGoalsAndMeasures {
            doc /* Which mission, goals, and objectives does the project pursue, and by which measures of success
                 * is it decided whether the problem is solved? (ISO/IEC/IEEE 15288 Business or Mission Analysis process)
                 * In SYSMOD, the goals are stated with the problemStatement and become measurable in the
                 * systemRequirementSpecification, e.g., with the SYSMODRequirementsBoilerplates.
                 */
            subject projectOfInterest : SYSMOD::Project;
            stakeholder productManager : Roles::ProductManager;
            stakeholder acquirer : Roles::Acquirer;
        }
        concern def StakeholderNeedsCoverage {
            doc /* Are all relevant stakeholders identified, and are their needs captured and transformed
                 * into stakeholder and system requirements? (ISO/IEC/IEEE 15288 Stakeholder Needs and Requirements Definition
                 * and System Requirements Definition processes)
                 */
            subject projectOfInterest : SYSMOD::Project;
            stakeholder requirementsEngineer : Roles::RequirementsEngineer;
            stakeholder productManager : Roles::ProductManager;
        }
        concern def ProblemSolutionIntegration {
            doc /* How are the problem artifacts, e.g., requirements and use cases, integrated with the solution artifacts,
                 * e.g., the architecture, across several levels of the system hierarchy? (ISO/IEC/IEEE 15288 System Architecture Definition process)
                 */
            subject projectOfInterest : SYSMOD::Project;
            stakeholder systemArchitect : Roles::SystemArchitect;
        }
        concern def DesignConsistency {
            doc /* Do the designs of the system elements conform to the architecture, and are they
                 * sufficiently detailed to be implemented? (ISO/IEC/IEEE 15288 Design Definition and Implementation processes)
                 */
            subject projectOfInterest : SYSMOD::Project;
            stakeholder designEngineer : Roles::DesignEngineer;
            stakeholder systemArchitect : Roles::SystemArchitect;
        }
        concern def TradeOffDecision {
            doc /* Which solution alternatives exist, how do they perform with respect to the relevant criteria,
                 * and which one is preferred? (ISO/IEC/IEEE 15288 System Analysis and Decision Management processes)
                 */
            subject projectOfInterest : SYSMOD::Project;
            stakeholder systemAnalyst : Roles::SystemAnalyst;
            stakeholder systemArchitect : Roles::SystemArchitect;
        }
        concern def InterfaceIntegration {
            doc /* Which interfaces exist between the system elements and to the system context,
                 * and in which order are the system elements integrated? (ISO/IEC/IEEE 15288 Integration process)
                 */
            subject projectOfInterest : SYSMOD::Project;
            stakeholder integrationEngineer : Roles::IntegrationEngineer;
            stakeholder designEngineer : Roles::DesignEngineer;
        }
        concern def VerificationCoverage {
            doc /* Is each requirement verified by an appropriate verification case,
                 * and what are the verification results? (ISO/IEC/IEEE 15288 Verification process)
                 */
            subject projectOfInterest : SYSMOD::Project;
            stakeholder verificationEngineer : Roles::VerificationEngineer;
            stakeholder requirementsEngineer : Roles::RequirementsEngineer;
        }
        concern def OperationalSuitability {
            doc /* Does the system fulfill its intended use and the stakeholder needs in its intended
                 * operational environment? (ISO/IEC/IEEE 15288 Validation process)
                 */
            subject projectOfInterest : SYSMOD::Project;
            stakeholder validationEngineer : Roles::ValidationEngineer;
            stakeholder operator : Roles::Operator;
            stakeholder acquirer : Roles::Acquirer;
        }
        concern def SystemOperation {
            doc /* How is the system used to deliver its services, i.e., which use cases, operational modes,
                 * and interactions with users and external systems exist? (ISO/IEC/IEEE 15288 Operation process)
                 */
            subject projectOfInterest : SYSMOD::Project;
            stakeholder operator : Roles::Operator;
        }
        concern def MaintainabilityAndDisposal {
            doc /* How is the system maintained, repaired, and supported during operation,
                 * and how is it retired and disposed of at the end of its life? (ISO/IEC/IEEE 15288 Maintenance and Disposal processes)
                 */
            subject projectOfInterest : SYSMOD::Project;
            stakeholder maintainer : Roles::Maintainer;
        }
    }    
}