package <DD> DeliveryDrone {
    doc
    /* 
     * SYSMOD Example Model: Delivery Drone
     *
     * Definition of the Project
     *
     * The focus is on demonstrating how to use SYSMOD. Therefore, the model is oversimplified and does not cover the subject in either breadth or depth.
     *
     * based on SYSMOD v5.1.8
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

    private import SYSMOD::*;
    private import SYSMODMethodology::*;
    private import RequirementDerivation::*;

    occurrence def <DDMBSEEnvironment> 'Delivery Drone MBSE Environment' :> SYSMODEnvironment {

        // External tools used in the Delivery Drone MBSE Environment
        part matlab :> tools;
        part requirementsTool :> tools;
        connection reqToolProduct :> toolProductConnections connect requirementsTool to sysmod.systemRequirementsDescription;

        // Organization of the Delivery Drone MBSE Environment (MBSEMethodology::OrgUnit, a simplified OMG OSM)
        part droneCompany : MBSEMethodology::OrgUnit :> orgUnits {
            doc /* The company that develops the delivery drone system. */
            attribute :>> kind = MBSEMethodology::OrgUnitKind::company;
            part systemsEngineering : MBSEMethodology::OrgUnit :> subUnits {
                doc /* The department that specifies the system and designs its architecture. */
                attribute :>> kind = MBSEMethodology::OrgUnitKind::department;
                ref part :>> assignedRoles = (systemArchitect, requirementsEngineer);
                ref occurrence :>> capabilities = (requirementsCapability, architectureCapability);
            }
            part testAndVerification : MBSEMethodology::OrgUnit :> subUnits {
                doc /* The department that verifies the system on the test bench and in flight tests. */
                attribute :>> kind = MBSEMethodology::OrgUnitKind::department;
                ref part :>> assignedRoles = verificationEngineer;
                ref occurrence :>> capabilities = droneVerificationCapability;
            }
            part projectOffice : MBSEMethodology::OrgUnit :> subUnits {
                doc /* Plans and steers the projects of the company. */
                attribute :>> kind = MBSEMethodology::OrgUnitKind::businessFunction;
                ref part :>> assignedRoles = projectManager;
            }
        }
        part controlStationSupplier : MBSEMethodology::OrgUnit :> orgUnits {
            doc /* The supplier that develops the control station as a sub-project, with the handover package
                 * DeliveryDroneSystemControlStationHandover and without access to the parent project.
                 */
            attribute :>> kind = MBSEMethodology::OrgUnitKind::externalPartner;
            ref part :>> reportsTo = droneCompany.projectOffice;
        }

        //
        // Capabilities and competencies: what the organization must be able to do, and what its people must know and be able
        // to do. The example contains gaps on purpose; the SYSMOD viewer and the MBSE Methodology Editor show them
        // (rules: doc/Capability-Gaps.md). All levels are invented.
        //

        // Capabilities of the organization: three of the library SECapability and one of the company itself
        occurrence requirementsCapability : SECapability::Capabilities::SystemSpecificationCapability :> capabilities {
            doc /* The company can turn the needs of its customers into verifiable requirements. */
        }
        occurrence architectureCapability : SECapability::Capabilities::ArchitectureDevelopmentCapability :> capabilities {
            doc /* The company can develop drone architectures that it can extend and reuse. */
        }
        occurrence droneVerificationCapability : SECapability::Capabilities::SystemVerificationCapability :> capabilities {
            doc /* The company can show that its drones fulfill their requirements. */
        }
        occurrence def FlightRiskAssessment :> MBSEMethodology::Competency {
            doc /* Recognizes and assesses the risks of flights over people. A competency that the library does not contain. */
        }
        occurrence def FlightRiskControlCapability :> MBSEMethodology::Capability {
            doc /* A capability that the library does not contain: it is specific for a company that lets drones fly. */
            attribute :>> desiredEffect default "Nobody on the ground is endangered by a flight.";
            ref occurrence flightRiskAssessmentCompetency : FlightRiskAssessment :> requiredCompetencies;
        }
        occurrence flightRiskCapability : FlightRiskControlCapability :> capabilities {
            doc /* The company can recognize and handle the risks of flying over people. Nobody has taken it on yet. */
        }

        // Competencies of the people (SECompetency): the levels at which the roles require them
        part :>> requirementsEngineer {
            ref occurrence :>> requirementsWritingCompetency { attribute :>> requiredLevel = MBSEMethodology::CompetencyLevel::independent; }
        }
        part :>> systemArchitect {
            ref occurrence :>> architectureDesignCompetency { attribute :>> requiredLevel = MBSEMethodology::CompetencyLevel::guiding; }
            ref occurrence :>> interfaceDesignCompetency { attribute :>> requiredLevel = MBSEMethodology::CompetencyLevel::independent; }
        }
        part :>> verificationEngineer {
            ref occurrence :>> verificationCaseDesignCompetency { attribute :>> requiredLevel = MBSEMethodology::CompetencyLevel::independent; }
        }

        analysis capabilityAssessment : SECapability::CapabilityAssessment :> analyses {
            doc /* How well the company masters the capabilities, compared with what the project needs. */
            occurrence requirementsRating :> ratings {
                ref occurrence :>> capability = requirementsCapability;
                attribute :>> currentLevel = SECapability::CapabilityLevel::established;
                attribute :>> targetLevel = SECapability::CapabilityLevel::established;
            }
            occurrence architectureRating :> ratings {
                ref occurrence :>> capability = architectureCapability;
                attribute :>> currentLevel = SECapability::CapabilityLevel::managed;
                attribute :>> targetLevel = SECapability::CapabilityLevel::established;
                attribute :>> priority = 2;
            }
            occurrence verificationRating :> ratings {
                ref occurrence :>> capability = droneVerificationCapability;
                attribute :>> currentLevel = SECapability::CapabilityLevel::performed;
                attribute :>> targetLevel = SECapability::CapabilityLevel::established;
                attribute :>> priority = 1;
            }
        }
        analysis competencyAssessment : SECompetency::CompetencyAssessment :> analyses {
            doc /* The level of the people who take on the roles, compared with the level that the roles require. */
            occurrence requirementsWritingRating :> ratings {
                ref occurrence :>> competency = requirementsEngineer.requirementsWritingCompetency;
                attribute :>> currentLevel = MBSEMethodology::CompetencyLevel::independent;
            }
            occurrence architectureDesignRating :> ratings {
                ref occurrence :>> competency = systemArchitect.architectureDesignCompetency;
                attribute :>> currentLevel = MBSEMethodology::CompetencyLevel::independent;
                attribute :>> priority = 2;
            }
            occurrence verificationCaseDesignRating :> ratings {
                ref occurrence :>> competency = verificationEngineer.verificationCaseDesignCompetency;
                attribute :>> currentLevel = MBSEMethodology::CompetencyLevel::assisted;
                attribute :>> priority = 1;
            }
        }

        // SYSMOD as the methodology of the environment (SYSMODEnvironment::sysmod): its roles, tools, and role connections
        // are inherited; the redefinition adds only what is specific to the Delivery Drone project.
        part :>> sysmod {
            // Objectives: the capabilities to which the methodology shall contribute. SYSMOD does not cover flight risks.
            ref occurrence :>> capabilities = (requirementsCapability, architectureCapability, droneVerificationCapability);

            //
            // Products: the model elements of the Delivery Drone project
            //
            item :>> projectDescription {
                ref item project :> modelElements = sysmodProject;
            }
            item :>> brownfieldArchitectureDescription {
                ref part brownfieldArchitecture :> modelElements = sysmodProject.deliveryDroneBrownfieldContext;
                ref part brownfieldArchitectureImpl :> modelElements = sysmodProject.deliveryDroneBrownfieldContextImpl;
            }
            item :>> problemStatementDescription {
                ref concern problemStatement :> modelElements = sysmodProject.problemStatement;
            }
            item :>> stakeholdersDescription {
                ref part stakeholders :> modelElements = sysmodProject.projectStakeholders;
            }
            item :>> stakeholderNeedsDescription {
                ref concern stakeholderNeeds :> modelElements = sysmodProject.stakeholderNeeds;
            }
            item :>> systemIdeaArchitectureDescription {
                ref part systemIdeaArchitecture :> modelElements = sysmodProject.deliveryDroneSystemIdeaContext;
                ref part systemIdeaArchitectureImpl :> modelElements = sysmodProject.deliveryDroneSystemIdeaContextImpl;
            }
            item :>> systemObjectivesDescription {
                ref concern systemObjectives :> modelElements = sysmodProject.systemObjectives;
            }
            item :>> specificationArchitectureDescription {
                ref part specificationArchitecture :> modelElements = sysmodProject.deliveryDroneSpecificationContext;
                ref part specificationArchitectureImpl :> modelElements = sysmodProject.deliveryDroneSpecificationContextImpl;
            }
            item :>> useCaseDescriptions {
                ref use case useCases :> modelElements = sysmodProject.deliveryDroneSpecificationContextImpl.useCases;
            }
            item :>> systemRequirementsDescription {
                ref requirement systemRequirements :> modelElements = sysmodProject.deliveryDroneSystemRequirementsSpecification;
            }
            item :>> verificationArchitectureDescription {
                ref part verificationArchitecture :> modelElements = sysmodProject.deliveryDroneVerificationContext;
            }
            item :>> functionalArchitectureDescription {
                ref part functionalArchitecture :> modelElements = sysmodProject.deliveryDroneFunctionalContext;
                ref part functionalArchitectureImpl :> modelElements = sysmodProject.deliveryDroneFunctionalContextImpl;
            }
            item :>> logicalArchitectureDescription {
                ref part logicalArchitecture :> modelElements = sysmodProject.deliveryDroneLogicalContext;
                ref part logicalArchitectureImpl :> modelElements = sysmodProject.deliveryDroneLogicalContextImpl;
            }
            item :>> productArchitectureDescription {
                ref part productArchitecture :> modelElements = sysmodProject.deliveryDroneProductContext;
                ref part productArchitectureImpl :> modelElements = sysmodProject.deliveryDroneProductContextImpl;
            }

            //
            // Process Status
            //
            action :>> defaultProcess {
                doc
                /* The status of the SYSMOD steps in the Delivery Drone project (the rootProduct of this
                * environment). The redefinition of the defaultProcess of SYSMODMethodologyDef redefines the
                * steps and sets their @StepStatus; the defaultProcess of the project stays untailored. The SYSMOD Map reads it with
                * scripts/generate_map_status.py. The charging concept trade study is done, the control
                * station sub-project is modeled and its product architecture integrated. Verification has
                * only started: MaxPayloadTest is the first verification case of the verification context;
                * it is specified in specifySystem and bound to the product system in specifyVerificationContext. */
                action :>> setupProject {
                    @StepStatus { status = StepStatusKind::done; percentage = 1.0 as Percentage; }
                    action :>> setupMBSEInfrastructure { @StepStatus { status = StepStatusKind::done; percentage = 1.0 as Percentage; } }
                }
                action :>> modelBrownfieldSystem { @StepStatus { status = StepStatusKind::done; percentage = 1.0 as Percentage; } }
                action :>> describeProblemStatement { @StepStatus { status = StepStatusKind::done; percentage = 1.0 as Percentage; } }
                action :>> identifyStakeholders { @StepStatus { status = StepStatusKind::done; percentage = 1.0 as Percentage; } }
                action :>> identifyStakeholderNeeds { @StepStatus { status = StepStatusKind::done; percentage = 1.0 as Percentage; } }
                action :>> describeSystemIdea { @StepStatus { status = StepStatusKind::done; percentage = 1.0 as Percentage; } }
                action :>> defineSystemObjectives { @StepStatus { status = StepStatusKind::done; percentage = 1.0 as Percentage; } }
                action :>> specifySystem {
                    @StepStatus { status = StepStatusKind::inProgress; percentage = 0.9 as Percentage; }
                    action :>> modelSpecificationContext { @StepStatus { status = StepStatusKind::done; percentage = 1.0 as Percentage; } }
                    action :>> identifyUseCases { @StepStatus { status = StepStatusKind::done; percentage = 1.0 as Percentage; } }
                    action :>> specifySystemRequirements { @StepStatus { status = StepStatusKind::done; percentage = 1.0 as Percentage; } }
                    action :>> specifyVerificationCases { @StepStatus { status = StepStatusKind::inProgress; percentage = 0.2 as Percentage; } }
                }
                action :>> modelSolutionArchitecture {
                    @StepStatus { status = StepStatusKind::done; percentage = 1.0 as Percentage; }
                    action :>> modelFunctionalArchitecture { @StepStatus { status = StepStatusKind::done; percentage = 1.0 as Percentage; } }
                    action :>> modelLogicalArchitecture { @StepStatus { status = StepStatusKind::done; percentage = 1.0 as Percentage; } }
                    action :>> modelProductArchitecture { @StepStatus { status = StepStatusKind::done; percentage = 1.0 as Percentage; } }
                }
                action :>> modelSubProject { @StepStatus { status = StepStatusKind::done; percentage = 1.0 as Percentage; } }
                action :>> integrateSubProjects { @StepStatus { status = StepStatusKind::done; percentage = 1.0 as Percentage; } }
                action :>> specifyVerificationContext { @StepStatus { status = StepStatusKind::inProgress; percentage = 0.2 as Percentage; } }
                action :>> performVerification { @StepStatus { status = StepStatusKind::open; percentage = 0.0 as Percentage; } }
                action :>> specifyTradeStudy { @StepStatus { status = StepStatusKind::done; percentage = 1.0 as Percentage; } }
            }
        }

        occurrence sysmodProject : 'Delivery Drone Project' :>> rootProduct;
    }


    #project occurrence def <PRJ> 'Delivery Drone Project' {
        doc
        /* Project Charter: Delivery Drone
         *
         * Client: A logistics company wants to speed up last-mile deliveries 
         * to remote places and reduce delivery costs.
         *
         * Contractor: Our company Quite Remote Deliveries, an established drone manufacturer, will
         * design and develop the delivery drone system.
         *
         * Goal: An autonomous drone system that delivers small packages
         * faster and cheaper than the client's current ground-based delivery.
         *
         */

        attribute :>> purpose = "Develop an autonomous delivery drone system for remote last-mile deliveries that is faster and cheaper than the client's ground-based delivery.";
        attribute :>> scope = "The project covers the model-based systems engineering of the delivery drone system with in-flight recharging between drones: the model of the existing system, the problem statement, the stakeholders and their needs, the system idea, the system specification with the verification cases, and the functional, logical, and product architectures. Included: a flying prototype for a first test flight. Not included: the detailed design of the mechanics, electronics, and software for series production, series production itself, and running the delivery service for the client, which stakeholders could expect as a result of the project.";
        
        part johnFinch : Roles::ProductOwner :>> projectOwner {
            doc /* John Finch is the head of drone engineering at the contractor
                   and accountable for the Delivery Drone project. As project owner,
                   he plays the ProductOwner role, i.e., he is responsible for the
                   problem statement (ISO 15288 Business or Mission Analysis). */
            attribute :>> name = "John Finch";
        }

        concern :>> problemStatement {
            doc /* How can we deliver small packages to remote places faster and
                   at lower cost than today's ground-based delivery, using our
                   existing electric delivery drone platform? The current drones
                   must return to a ground dock to recharge, which limits their
                   range and makes remote deliveries slow and expensive. */
            subject :>> brownfieldSystem = deliveryDroneBrownfieldContextImpl.deliveryDroneSystemImpl;
            stakeholder :>> projectOwner = johnFinch;
        }

        //------------------------- Stakeholders
        private import DD_STAKEHOLDERS::*;
        part logisticCompany : LogisticCompany, ISO15288::Roles::Acquirer :> projectStakeholders {
            doc /* The client who has the problem. It plays the Acquirer role and must
                   agree with the problem statement (ISO 15288 Business or Mission Analysis). */
            attribute :>> name = "Hollowmere Logistics";
        }
        part droneOperator : DroneOperator, DD_BROWNFIELD::Operator :> projectStakeholders {
            doc /* The drone operator is also the operator actor of the brownfield context
                   and is therefore also typed by the actor definition Operator. */
            attribute :>> name = "Drone Operator";
        }
        part recipient : Recipient :> projectStakeholders {
            attribute :>> name = "Recipient";
        }
        part regulator : Regulator :> projectStakeholders {
            attribute :>> name = "Aviation Authority";
        }
        part flightTestTeam : Roles::VerificationEngineer :> projectStakeholders {
            doc /* The flight test team of the contractor plays the VerificationEngineer role
                   (ISO 15288 Verification). It joins the project while the system is specified
                   and specifies the verification cases together with the systems engineers
                   (step specifySystem, nested step specifyVerificationCases). */
            attribute :>> name = "Flight Test Team";
            attribute :>> risk = LevelKind::middle;
            attribute :>> effort = LevelKind::middle;
            attribute :>> categories = StakeholderCategoryKind::expert;
        }

        //------------------------- Stakeholder Needs
        private import DD_STAKEHOLDERNEEDS::*;
        concern :>> stakeholderNeeds {
            subject :>> brownfieldSystem = deliveryDroneBrownfieldContextImpl.deliveryDroneSystemImpl;
            frame problemStatement :>> Project::stakeholderNeeds::problemStatement :> PRJ::problemStatement;
            concern reliableDelivery : ReliableDelivery {
                subject :>> brownfieldSystem = deliveryDroneBrownfieldContextImpl.deliveryDroneSystemImpl;
                stakeholder :>> logisticCompany = PRJ::logisticCompany;
            }
            concern safeOperation : SafeOperation {
                subject :>> brownfieldSystem = deliveryDroneBrownfieldContextImpl.deliveryDroneSystemImpl;
                stakeholder :>> droneOperator = PRJ::droneOperator;
            }
            concern lowDeliveryCost : LowDeliveryCost {
                subject :>> brownfieldSystem = deliveryDroneBrownfieldContextImpl.deliveryDroneSystemImpl;
                stakeholder :>> logisticCompany = PRJ::logisticCompany;
            }
        }

        //------------------------- Brownfield Architecture
        part deliveryDroneBrownfieldContext :>> brownfieldContext : DD_BROWNFIELD::DeliveryDroneSystemContext {
            part deliveryDroneSystem :>> DD_BROWNFIELD::DeliveryDroneSystemContext::deliveryDroneSystem, soi;
            part :>> operator = droneOperator;
        }
        part deliveryDroneBrownfieldContextImpl :>> brownfieldContextImpl : DD_BROWNFIELD::DeliveryDroneSystemContextImpl :> deliveryDroneBrownfieldContext {
            part deliveryDroneSystemImpl :>> deliveryDroneSystem, deliveryDroneSystemImpl, soiImpl;
        }

        //------------------------- System Idea
        part deliveryDroneSystemIdeaContext :>> systemIdeaContext : DD_SYSTEMIDEA::DeliveryDroneSystemIdeaContext :> deliveryDroneBrownfieldContext {
            part deliveryDroneSystem :>> deliveryDroneSystem, deliveryDroneBrownfieldContext::deliveryDroneSystem, Project::systemIdeaContext::soi;
        }
        part deliveryDroneSystemIdeaContextImpl :>> systemIdeaContextImpl : DD_SYSTEMIDEA::DeliveryDroneSystemIdeaContextImpl :> deliveryDroneSystemIdeaContext, deliveryDroneBrownfieldContextImpl {
            part deliveryDroneSystemImpl :>> deliveryDroneSystem, deliveryDroneSystemImpl, deliveryDroneBrownfieldContextImpl::deliveryDroneSystemImpl, Project::systemIdeaContextImpl::soiImpl;
            satisfy PRJ::problemStatement;
        }

        //------------------------- System Objectives
        concern :>> systemObjectives {
            doc /* The measurable goals of the system idea, agreed with the project owner.
                   They frame the stakeholder needs and are the basis for the system
                   requirements and for validation. */
            subject :>> systemIdea = deliveryDroneSystemIdeaContext.deliveryDroneSystem;
            stakeholder :>> projectOwner = johnFinch;
            frame stakeholderNeeds :>> Project::systemObjectives::stakeholderNeeds :> PRJ::stakeholderNeeds;
            concern fastRemoteDelivery : DD_SYSTEMIDEA::FastRemoteDelivery {
                subject :>> systemIdea = deliveryDroneSystemIdeaContext.deliveryDroneSystem;
            }
            concern lowCostPerDelivery : DD_SYSTEMIDEA::LowCostPerDelivery {
                subject :>> systemIdea = deliveryDroneSystemIdeaContext.deliveryDroneSystem;
            }
            concern onTimeDelivery : DD_SYSTEMIDEA::OnTimeDelivery {
                subject :>> systemIdea = deliveryDroneSystemIdeaContext.deliveryDroneSystem;
            }
        }

        //------------------------- Specification
        part deliveryDroneSpecificationContext :>> specificationContext : DD_SPECIFICATION::DeliveryDroneSystemContext :> deliveryDroneSystemIdeaContext {
            part deliveryDroneSystem :>> deliveryDroneSystem, deliveryDroneSystemIdeaContext::deliveryDroneSystem, Project::specificationContext::soi;
        }
        part deliveryDroneSpecificationContextImpl :>> specificationContextImpl : DD_SPECIFICATION::DeliveryDroneSystemContextImpl :> deliveryDroneSpecificationContext, deliveryDroneSystemIdeaContextImpl {
            part deliveryDroneSystemImpl :>> deliveryDroneSystem, deliveryDroneSystemImpl, deliveryDroneSystemIdeaContextImpl::deliveryDroneSystemImpl, Project::specificationContextImpl::soiImpl;
        }
        requirement deliveryDroneSystemRequirementsSpecification :>> systemRequirementSpecification : DD_SPECIFICATION::Requirements::DeliveryDroneSystemRequirements {
            subject deliveryDroneSystem :>> specificationSystemImpl, deliveryDroneSystem :> deliveryDroneSpecificationContextImpl.deliveryDroneSystemImpl;
            stakeholder :>> projectOwner = johnFinch;
        }

        //------------------------- Solution Architecture: Functional Architecture
        part deliveryDroneFunctionalContext :>> functionalContext : DD_FUNCTIONAL_ARCHITECTURE::DeliveryDroneFunctionalContext :> deliveryDroneSpecificationContext {
            part deliveryDroneSystem :>> deliveryDroneSystem, deliveryDroneSpecificationContext::deliveryDroneSystem, Project::functionalContext::functionalSystem;
        }
        part deliveryDroneFunctionalContextImpl :>> functionalContextImpl : DD_FUNCTIONAL_ARCHITECTURE::DeliveryDroneFunctionalContextImpl :> deliveryDroneFunctionalContext {
            part deliveryDroneSystemImpl :>> deliveryDroneSystemImpl, deliveryDroneFunctionalContext::deliveryDroneSystem, Project::functionalContextImpl::functionalSystemImpl;
        }

        //------------------------- Solution Architecture: Logical Architecture
        part deliveryDroneLogicalContext :>> logicalContext : DD_LOGICAL::DeliveryDroneLogicalContext :> deliveryDroneSpecificationContext {
            part deliveryDroneSystem :>> deliveryDroneSystem, deliveryDroneSpecificationContext::deliveryDroneSystem, Project::logicalContext::logicalSystem;
        }
        part deliveryDroneLogicalContextImpl :>> logicalContextImpl : DD_LOGICAL::DeliveryDroneLogicalContextImpl :> deliveryDroneLogicalContext, deliveryDroneSpecificationContextImpl {
            part deliveryDroneSystemImpl :>> deliveryDroneSystem, deliveryDroneSystemImpl, deliveryDroneSpecificationContextImpl::deliveryDroneSystemImpl, Project::logicalContextImpl::logicalSystemImpl;
        }

        //------------------------- Solution Architecture: Product Architecture
        part deliveryDroneProductContext :>> productContext : DD_PRODUCT::DeliveryDroneProductContext :> deliveryDroneSpecificationContext {
            part deliveryDroneSystem :>> deliveryDroneSystem, deliveryDroneSpecificationContext::deliveryDroneSystem, Project::productContext::productSystem;
        }
        variation part deliveryDroneProductContextImpl :>> productContextImpl :> deliveryDroneProductContext, deliveryDroneSpecificationContextImpl {
            @ModelingMetadata::Rationale {
                text = "Convertible drones: the highest evaluation in the charging concept trade study, without a separate charger fleet to buy, operate, and maintain.";
                explanation = PRJ::chargingConceptStudy meta SysML::Type;
            }
            variant part convertibleDeliveryDroneProductContextImpl : DD_PRODUCT::DeliveryDroneProductContextImpl {
                doc /* Convertible drones: every delivery drone can carry the optional air charger and serve as charger drone. Selected. */
                part deliveryDroneProduct :>> deliveryDroneSystem, deliveryDroneSystemImpl, deliveryDroneSpecificationContextImpl::deliveryDroneSystemImpl, Project::productContextImpl::productSystemImpl {
                    // Integration of the control station sub-project (integrateSubProjects)
                    part :>> DD_PRODUCT::DeliveryDroneProductSystemImpl::controlStation, DD_BROWNFIELD::DeliveryDroneSystemImpl::controlStation = controlStationProject.controlStationProductContextImpl.controlStationImpl;
                }
            }
            variant part dedicatedChargerProductContextImpl : DD_PRODUCT::DedicatedChargerProductContextImpl {
                doc /* Dedicated charger drones: a separate fleet of charger drones with large batteries recharges the delivery drones in flight. */
                part deliveryDroneProduct :>> deliveryDroneSystem, deliveryDroneSystemImpl, deliveryDroneSpecificationContextImpl::deliveryDroneSystemImpl, Project::productContextImpl::productSystemImpl {
                    // Integration of the control station sub-project (integrateSubProjects)
                    part :>> DD_PRODUCT::DedicatedChargerProductSystemImpl::controlStation, DD_BROWNFIELD::DeliveryDroneSystemImpl::controlStation = controlStationProject.controlStationProductContextImpl.controlStationImpl;
                }
            }
        }
        // References to the variants for the trade study: an analysis cannot reference variants directly
        ref part convertibleDronesAlternative : DD_PRODUCT::DeliveryDroneProductContextImpl = deliveryDroneProductContextImpl::convertibleDeliveryDroneProductContextImpl;
        ref part dedicatedChargerDronesAlternative : DD_PRODUCT::DedicatedChargerProductContextImpl = deliveryDroneProductContextImpl::dedicatedChargerProductContextImpl;

        // The allocations functional2logical, logical2product, functionalImpl2logicalImpl,
        // and logicalImpl2productImpl are inherited from SYSMOD::Project.

        //------------------------- Trade Studies
        analysis chargingConceptStudy : SYSMODTradeStudy :> tradeStudies {
            doc /* Which product architecture realizes the air charging of the system idea best?
                   The scores are expert judgments of the drone engineering team: convertible drones
                   find a charger nearby more often and need no extra fleet, while dedicated charger
                   drones are more punctual but cost more. The weights are the priorities of the
                   system objectives. Evaluation: A = 1.0 * 0.9 + 0.75 * 0.8 + 0.75 * 0.8 = 2.1,
                   B = 1.0 * 0.8 + 0.75 * 0.5 + 0.75 * 0.9 = 1.85; A is selected. */
            subject :>> alternatives = (convertibleDronesAlternative, dedicatedChargerDronesAlternative);
            ref concern :>> criteria = (systemObjectives.fastRemoteDelivery, systemObjectives.lowCostPerDelivery, systemObjectives.onTimeDelivery);
            // Alternative A: convertible drones
            attribute aFast :> assessments { ref part :>> alternative = convertibleDronesAlternative; ref concern :>> criterion = systemObjectives.fastRemoteDelivery; attribute :>> score = 0.9; }
            attribute aCost :> assessments { ref part :>> alternative = convertibleDronesAlternative; ref concern :>> criterion = systemObjectives.lowCostPerDelivery; attribute :>> score = 0.8; }
            attribute aOnTime :> assessments { ref part :>> alternative = convertibleDronesAlternative; ref concern :>> criterion = systemObjectives.onTimeDelivery; attribute :>> score = 0.8; }
            // Alternative B: dedicated charger drones
            attribute bFast :> assessments { ref part :>> alternative = dedicatedChargerDronesAlternative; ref concern :>> criterion = systemObjectives.fastRemoteDelivery; attribute :>> score = 0.8; }
            attribute bCost :> assessments { ref part :>> alternative = dedicatedChargerDronesAlternative; ref concern :>> criterion = systemObjectives.lowCostPerDelivery; attribute :>> score = 0.5; }
            attribute bOnTime :> assessments { ref part :>> alternative = dedicatedChargerDronesAlternative; ref concern :>> criterion = systemObjectives.onTimeDelivery; attribute :>> score = 0.9; }
        }


        //------------------------- Verification
        part deliveryDroneVerificationContext :>> verificationContext : DD_VV::DeliveryDroneVerificationContext :> convertibleDronesAlternative {
            // It specializes the selected variant of the product architecture (convertible drones) and
            // thereby the specification context, as required by SYSMOD::Project::verificationContext.
            doc /* The verification context holds the verification cases specified with the
                   system requirements (step specifySystem), adds the wind tunnel as test system,
                   and binds the verification cases to the product system as system of
                   interest (step specifyVerificationContext). */
            verification maxPayloadTest : DD_SPECIFICATION::Verification::MaxPayloadTest :> verificationCases {
                doc /* Specified together with the system requirements, before the solution
                       architecture: the flightTestTeam (VerificationEngineer) and the systems
                       engineers agree in SysML on the objective (verify MaxPayloadMass) and the
                       verdict (PassIf) against the black-box specification system. Bound to the
                       product system: the tested system is the white box product system, and the
                       drone under test is one of its drones. */
                subject :>> testedSystem : DD_PRODUCT::DeliveryDroneProductSystemImpl;
                in requirement :>> maxReq {
                    subject :>> deliveryDrone :> testedSystem.drones;
                }
            }
        }

        //------------------------- Sub-Projects
        occurrence controlStationProject : DDCS::DeliveryDroneControlStationProject :> subProjects {
            doc /* The control station is developed in a SYSMOD sub-project. It
                   subsets the subProjects list inherited from SYSMOD::Project. The handover
                   package DeliveryDroneControlStationHandover carries the sub-project contract:
                   the control station building block of the white box product context is typed
                   by the system of interest of the handover context, and the handoverRequirements
                   of the sub-project are typed by the handover requirements. */
        }
        #derivation connection airChargingFlowDown :> requirementFlowDowns {
            doc /* Requirement flow-down to the control station sub-project: the requirement AirCharging
                   flows down to the control station, which coordinates the air charging of the fleet. */
            end #original ::> deliveryDroneSystemRequirementsSpecification.airCharging;
            end #derive ::> controlStationProject.handoverRequirements.chargerAssignment;
            end #derive ::> controlStationProject.handoverRequirements.batteryTracking;
        }
    }
}
