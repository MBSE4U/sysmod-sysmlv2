library package SECompetency {
    doc
    /* Systems Engineering Competencies and their Assessment
     *
     * Competencies are properties of people. Capabilities are properties of organizations: see the library package
     * SECapability, which uses this one.
     *
     * - Competencies: the 24 competencies that the roles of a SYSMOD project need, derived from the steps, products and roles
     *   of SYSMOD. Specialize one of them or Competency itself for your organization, e.g., for a domain or a tool.
     * - CompetencyAssessment: rates the competencies that the roles of an MBSE environment require with the level of the
     *   people who take on the roles. It rates per role, not per person: do not enter personal data in the model.
     *
     * For a comprehensive competency framework for systems engineers see the INCOSE Systems Engineering Competency Framework.
     * This library is independent of it.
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

    package Competencies {
        doc /* The competencies that the roles of a SYSMOD project need. */
        abstract occurrence def SystemsEngineeringCompetency :> Competency {
            doc /* The common base of the competencies of this package. */
        }

        abstract occurrence def ModelingCompetency :> SystemsEngineeringCompetency {
            doc /* The competencies for working with the model. */
        }
        occurrence def SysMLModeling :> ModelingCompetency {
            doc /* Expresses engineering knowledge as a SysML v2 model with a modeling tool, and reads the models of others. */
        }
        occurrence def SYSMODApplication :> ModelingCompetency {
            doc /* Applies the steps and products of SYSMOD and tailors them to the project. */
        }
        occurrence def ModelingEnvironmentAdministration :> ModelingCompetency {
            doc /* Sets up and operates the tools, repositories and libraries of the modeling environment. */
        }

        abstract occurrence def ProblemCompetency :> SystemsEngineeringCompetency {
            doc /* The competencies for understanding the problem and what is needed. */
        }
        occurrence def DomainKnowledge :> ProblemCompetency {
            doc /* Knows the domain, the market and the use of the system. */
        }
        occurrence def ProblemAnalysis :> ProblemCompetency {
            doc /* Separates the problem from its possible solutions and gets to its cause. */
        }
        occurrence def BrownfieldAnalysis :> ProblemCompetency {
            doc /* Reconstructs the relevant structure and limits of an existing system from documents, people and the system itself. */
        }
        occurrence def StakeholderDialog :> ProblemCompetency {
            doc /* Finds the right stakeholders and learns in conversations what they need and why. */
        }
        occurrence def WorkshopModeration :> ProblemCompetency {
            doc /* Leads a group with different interests to a shared result. */
        }
        occurrence def ObjectiveQuantification :> ProblemCompetency {
            doc /* Turns goals into measures with target values. */
        }
        occurrence def UseCaseAnalysis :> ProblemCompetency {
            doc /* Describes the services of the system from the view of its actors. */
        }
        occurrence def RequirementsWriting :> ProblemCompetency {
            doc /* Writes requirements that are clear, solution-free and verifiable. */
        }

        abstract occurrence def SolutionCompetency :> SystemsEngineeringCompetency {
            doc /* The competencies for developing the solution. */
        }
        occurrence def FunctionalDecomposition :> SolutionCompetency {
            doc /* Breaks the behavior of the system down into functions and their flows. */
        }
        occurrence def ArchitectureDesign :> SolutionCompetency {
            doc /* Structures a system into building blocks with clear responsibilities, on the logical and the product level. */
        }
        occurrence def InterfaceDesign :> SolutionCompetency {
            doc /* Defines the connections between building blocks and to the actors so that both sides can work independently. */
        }
        occurrence def ComponentDesign :> SolutionCompetency {
            doc /* Develops a building block in its engineering discipline. */
        }
        occurrence def AlternativeEvaluation :> SolutionCompetency {
            doc /* Compares alternatives with sound criteria, analyses and data. */
        }
        occurrence def BuildingBlockIntegration :> SolutionCompetency {
            doc /* Puts separately developed building blocks together and resolves their conflicts. */
        }

        abstract occurrence def ProofCompetency :> SystemsEngineeringCompetency {
            doc /* The competencies for showing that the solution is right. */
        }
        occurrence def VerificationCaseDesign :> ProofCompetency {
            doc /* Designs verification cases that show whether a requirement is fulfilled. */
        }
        occurrence def TestExecution :> ProofCompetency {
            doc /* Prepares test systems, executes verification cases and records what happened. */
        }
        occurrence def ResultAssessment :> ProofCompetency {
            doc /* Judges what the results of a verification really prove. */
        }
        occurrence def FitnessAssessment :> ProofCompetency {
            doc /* Judges with the stakeholders whether the system serves its purpose. */
        }

        abstract occurrence def ProjectCompetency :> SystemsEngineeringCompetency {
            doc /* The competencies for keeping the project together. */
        }
        occurrence def ProjectScoping :> ProjectCompetency {
            doc /* Agrees on the purpose, the scope and the owner of a project. */
        }
        occurrence def ProjectSteering :> ProjectCompetency {
            doc /* Plans the steps, follows the progress and reacts to deviations. */
        }
        occurrence def SupplierCoordination :> ProjectCompetency {
            doc /* Agrees on the contract of a sub-project with another team or a supplier and follows it up. */
        }
    }

    occurrence def CompetencyRating {
        doc /* The rating of one required competency of a role in a competency assessment. */
        ref occurrence competency : Competency {
            doc /* The rated competency of a role, e.g., systemArchitect.architectureDesignCompetency. */
        }
        attribute currentLevel : CompetencyLevel[0..1] {
            doc /* The level of the people who take on the role. No level: not rated yet. */
        }
        derived attribute gap : Integer[0..1] = competency.requiredLevel - currentLevel {
            doc /* The number of levels to the required level; zero or negative: no gap. */
        }
        attribute evidence : String[*] {
            doc /* What the rating is based on, e.g., a certification or work experience. */
        }
        attribute priority : Positive[0..1] {
            doc /* The priority of closing the gap: 1 is the highest priority. */
        }
    }

    analysis def CompetencyAssessment {
        doc
        /* Assesses the competencies that the roles of an MBSE environment require. Declare it as an analysis of the
         * environment, e.g.,
         *   analysis competencyAssessment : CompetencyAssessment :> analyses { ... }
         */
        subject environment : MBSEEnvironment {
            doc /* The assessed MBSE environment: the environment that owns the analysis. */
        }
        occurrence ratings[*] : CompetencyRating {
            doc /* The ratings of the required competencies. */
        }
    }
} // library package SECompetency
