library package SECapability {
    doc
    /* Systems Engineering Capabilities and their Assessment
     *
     * Capabilities are properties of organizations. Competencies are properties of people: see the library package
     * SECompetency.
     *
     * - Capabilities: the 15 capabilities that an organization needs for a SYSMOD project. A step is what an organization
     *   does, the capability is what it can achieve; the step alone does not give the capability. The SYSMOD steps and the
     *   ISO/IEC/IEEE 15288 processes that they refine declare the capabilities to which they contribute
     *   (providedCapabilities). Each capability names the competencies that it requires.
     *   Specialize one of them or Capability itself for your organization.
     * - CapabilityAssessment: rates the capabilities of an MBSE environment with a current and a target level. The names
     *   of the levels are those of the process capability levels of ISO/IEC 33020.
     *
     * This library does not replace an assessment according to the ISO/IEC 33000 series.
     *
     * Version v5.1.8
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
    private import ScalarValues::*;
    private import MBSEMethodology::*;

    package Capabilities {
        doc /* The capabilities that an organization needs for a SYSMOD project. */
        private import SECompetency::Competencies::*;

        abstract occurrence def SystemsEngineeringCapability :> Capability {
            doc /* The common base of the capabilities of this package. */
        }

        abstract occurrence def PreparationCapability :> SystemsEngineeringCapability {
            doc /* The abilities to start a project on solid ground. */
        }
        occurrence def ProjectSetupCapability :> PreparationCapability {
            attribute :>> desiredEffect default "Everyone knows the owner, the purpose and the scope of the project.";
            ref occurrence projectScopingCompetency : ProjectScoping :> requiredCompetencies;
            ref occurrence projectSteeringCompetency : ProjectSteering :> requiredCompetencies;
        }
        occurrence def ModelingEnvironmentCapability :> PreparationCapability {
            attribute :>> desiredEffect default "The project team can work together in one working model.";
            ref occurrence modelingEnvironmentAdministrationCompetency : ModelingEnvironmentAdministration :> requiredCompetencies;
        }

        abstract occurrence def ProblemCapability :> SystemsEngineeringCapability {
            doc /* The abilities to understand what is needed before a solution is chosen. */
        }
        occurrence def BrownfieldUnderstandingCapability :> ProblemCapability {
            attribute :>> desiredEffect default "The existing system and its limits are known and modeled.";
            ref occurrence brownfieldAnalysisCompetency : BrownfieldAnalysis :> requiredCompetencies;
            ref occurrence sysmlModelingCompetency : SysMLModeling :> requiredCompetencies;
        }
        occurrence def ProblemFramingCapability :> ProblemCapability {
            attribute :>> desiredEffect default "The problem is described without a solution, and the project owner agrees.";
            ref occurrence problemAnalysisCompetency : ProblemAnalysis :> requiredCompetencies;
            ref occurrence domainKnowledgeCompetency : DomainKnowledge :> requiredCompetencies;
        }
        occurrence def StakeholderEngagementCapability :> ProblemCapability {
            attribute :>> desiredEffect default "The stakeholders and their needs are known, and the stakeholders feel heard.";
            ref occurrence stakeholderDialogCompetency : StakeholderDialog :> requiredCompetencies;
            ref occurrence workshopModerationCompetency : WorkshopModeration :> requiredCompetencies;
        }
        occurrence def SystemIdeaDevelopmentCapability :> ProblemCapability {
            attribute :>> desiredEffect default "There is a shared idea of the system that answers the problem.";
            ref occurrence workshopModerationCompetency : WorkshopModeration :> requiredCompetencies;
            ref occurrence domainKnowledgeCompetency : DomainKnowledge :> requiredCompetencies;
        }
        occurrence def ObjectiveSettingCapability :> ProblemCapability {
            attribute :>> desiredEffect default "The success of the system can be measured.";
            ref occurrence objectiveQuantificationCompetency : ObjectiveQuantification :> requiredCompetencies;
        }

        abstract occurrence def SpecificationCapability :> SystemsEngineeringCapability {
            doc /* The abilities to say precisely what the system must do and how that is shown. */
        }
        occurrence def SystemSpecificationCapability :> SpecificationCapability {
            attribute :>> desiredEffect default "The use cases and requirements describe the system completely, without prescribing a solution.";
            ref occurrence requirementsWritingCompetency : RequirementsWriting :> requiredCompetencies;
            ref occurrence useCaseAnalysisCompetency : UseCaseAnalysis :> requiredCompetencies;
            ref occurrence sysmlModelingCompetency : SysMLModeling :> requiredCompetencies;
            ref occurrence sysmodApplicationCompetency : SYSMODApplication :> requiredCompetencies;
        }
        occurrence def VerificationPreparationCapability :> SpecificationCapability {
            attribute :>> desiredEffect default "It is defined before the solution exists how each requirement is verified.";
            ref occurrence verificationCaseDesignCompetency : VerificationCaseDesign :> requiredCompetencies;
        }

        abstract occurrence def SolutionCapability :> SystemsEngineeringCapability {
            doc /* The abilities to develop the solution, alone or with partners. */
        }
        occurrence def ArchitectureDevelopmentCapability :> SolutionCapability {
            attribute :>> desiredEffect default "The functional, logical and product architectures satisfy the specification and can be extended and reused.";
            ref occurrence architectureDesignCompetency : ArchitectureDesign :> requiredCompetencies;
            ref occurrence functionalDecompositionCompetency : FunctionalDecomposition :> requiredCompetencies;
            ref occurrence interfaceDesignCompetency : InterfaceDesign :> requiredCompetencies;
            ref occurrence componentDesignCompetency : ComponentDesign :> requiredCompetencies;
            ref occurrence sysmlModelingCompetency : SysMLModeling :> requiredCompetencies;
            ref occurrence sysmodApplicationCompetency : SYSMODApplication :> requiredCompetencies;
        }
        occurrence def ArchitectureDecisionCapability :> SolutionCapability {
            attribute :>> desiredEffect default "Architecture decisions are based on compared alternatives and stay understandable later.";
            ref occurrence alternativeEvaluationCompetency : AlternativeEvaluation :> requiredCompetencies;
        }
        occurrence def SubProjectCollaborationCapability :> SolutionCapability {
            attribute :>> desiredEffect default "Other teams and suppliers can develop building blocks independently.";
            ref occurrence interfaceDesignCompetency : InterfaceDesign :> requiredCompetencies;
            ref occurrence supplierCoordinationCompetency : SupplierCoordination :> requiredCompetencies;
        }
        occurrence def SubProjectIntegrationCapability :> SolutionCapability {
            attribute :>> desiredEffect default "The separately developed building blocks fit together in the architecture.";
            ref occurrence buildingBlockIntegrationCompetency : BuildingBlockIntegration :> requiredCompetencies;
        }

        abstract occurrence def ProofCapability :> SystemsEngineeringCapability {
            doc /* The abilities to show that the solution is right. */
        }
        occurrence def SystemVerificationCapability :> ProofCapability {
            attribute :>> desiredEffect default "There is evidence that the system fulfills its requirements.";
            ref occurrence testExecutionCompetency : TestExecution :> requiredCompetencies;
            ref occurrence resultAssessmentCompetency : ResultAssessment :> requiredCompetencies;
        }
        occurrence def SystemValidationCapability :> ProofCapability {
            attribute :>> desiredEffect default "There is evidence that the system solves the problem of its stakeholders.";
            ref occurrence fitnessAssessmentCompetency : FitnessAssessment :> requiredCompetencies;
        }
    }

    enum def CapabilityLevel :> Integer {
        doc /* How well an organization masters a capability (names: ISO/IEC 33020). It does not measure people: that is
             * MBSEMethodology::CompetencyLevel.
             */
        incomplete = 0;
        performed = 1;
        managed = 2;
        established = 3;
        predictable = 4;
        innovating = 5;
    }

    occurrence def CapabilityRating {
        doc /* The rating of one capability in a capability assessment. */
        ref occurrence capability : Capability {
            doc /* The rated capability of the environment. */
        }
        attribute currentLevel : CapabilityLevel[0..1] {
            doc /* The level at the time of the assessment. No level: not rated yet. */
        }
        attribute targetLevel : CapabilityLevel[0..1] {
            doc /* The level the organization needs. It is not necessarily the highest one. */
        }
        derived attribute gap : Integer[0..1] = targetLevel - currentLevel {
            doc /* The number of levels to the target; zero or negative: no gap. */
        }
        attribute evidence : String[*] {
            doc /* What the current level is based on, e.g., a work product or an interview. */
        }
        attribute priority : Positive[0..1] {
            doc /* The priority of closing the gap: 1 is the highest priority. */
        }
    }

    analysis def CapabilityAssessment {
        doc
        /* Assesses the capabilities of an MBSE environment. Declare it as an analysis of the environment, e.g.,
         *   analysis capabilityAssessment : CapabilityAssessment :> analyses { ... }
         */
        subject environment : MBSEEnvironment {
            doc /* The assessed MBSE environment: the environment that owns the analysis. */
        }
        occurrence ratings[*] : CapabilityRating {
            doc /* The ratings of the assessed capabilities. */
        }
    }
} // library package SECapability
