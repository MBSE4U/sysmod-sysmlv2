package <DD_METHODOLOGY> DeliveryDroneSystemMethodology {
    doc
    /* 
     * SYSMOD Example Model: Delivery Drone
     *
     * The organization behind the project: its capabilities, the competencies its roles require, and who has them.
     *
     * This is a separate topic from the project. The environment of the project specializes the organization defined here
     * (DeliveryDroneSystemProject.sysml); nothing here refers to the project. The example contains capability and competency
     * gaps on purpose; the SYSMOD viewer and the MBSE Methodology Editor show them (rules: doc/Capability-Gaps.md).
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

    private import SYSMODMethodology::*;

    occurrence def <DDMBSEEnvironment> 'Delivery Drone MBSE Environment' :> SYSMODEnvironment {
        doc /* The environment of the delivery drone company as an MBSE environment: organization units, the capabilities that it needs and has,
             * the competencies that the roles require and the people have, and their assessments. The project environment specializes it. */

        // Organization of the Delivery Drone MBSE Environment (MBSEMethodology::OrgUnit, a simplified OMG OSM)
        part droneCompany : MBSEMethodology::OrgUnit :> orgUnits {
            doc /* The company that develops the delivery drone system. */
            attribute :>> kind = MBSEMethodology::OrgUnitKind::company;
            part systemsEngineering : MBSEMethodology::OrgUnit :> subUnits {
                doc /* The department that specifies the system and designs its architecture. */
                attribute :>> kind = MBSEMethodology::OrgUnitKind::department;
                ref part :>> assignedRoles = (systemArchitect, requirementsEngineer);
                item :>> capabilities = (requirementsCapability, architectureCapability);
            }
            part testAndVerification : MBSEMethodology::OrgUnit :> subUnits {
                doc /* The department that verifies the system on the test bench and in flight tests. */
                attribute :>> kind = MBSEMethodology::OrgUnitKind::department;
                ref part :>> assignedRoles = verificationEngineer;
                item :>> capabilities = droneVerificationCapability;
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
        item requirementsCapability : SECapability::Capabilities::SystemSpecificationCapability :> capabilities {
            doc /* The company can turn the needs of its customers into verifiable requirements. */
            attribute :>> maturity = MBSEMethodology::Maturity::middle;
            attribute :>> indicator = "Every customer need of the last projects is traced to at least one requirement with a verification case.";
            attribute :>> levelDescription = "performed: requirements exist; managed: they are reviewed; established: all projects use the SYSMOD requirements boilerplates.";
        }
        item architectureCapability : SECapability::Capabilities::ArchitectureDevelopmentCapability :> capabilities {
            doc /* The company can develop drone architectures that it can extend and reuse. */
            attribute :>> maturity = MBSEMethodology::Maturity::low;
            attribute :>> indicator = "A new drone variant reuses at least 70 percent of the architecture of the previous one.";
            attribute :>> levelDescription = "performed: architectures exist per project; established: a common reference architecture is reused.";
        }
        item droneVerificationCapability : SECapability::Capabilities::SystemVerificationCapability :> capabilities {
            doc /* The company can show that its drones fulfill their requirements. */
            attribute :>> maturity = MBSEMethodology::Maturity::low;
            attribute :>> indicator = "Each requirement has a verification case with a result that is documented before the release.";
            attribute :>> levelDescription = "performed: tests are run; managed: they are planned; established: a defined verification process is followed.";
        }
        item def FlightRiskAssessment :> MBSEMethodology::Competency {
            doc /* Recognizes and assesses the risks of flights over people. A competency that the library does not contain. */
        }
        item def FlightRiskControlCapability :> MBSEMethodology::Capability {
            doc /* A capability that the library does not contain: it is specific for a company that lets drones fly. */
            attribute :>> desiredEffect default "Nobody on the ground is endangered by a flight.";
            item flightRiskAssessmentCompetency : FlightRiskAssessment :> requiredCompetencies;
        }
        item flightRiskCapability : FlightRiskControlCapability :> capabilities {
            doc /* The company can recognize and handle the risks of flying over people. Nobody has taken it on yet. */
            attribute :>> maturity = MBSEMethodology::Maturity::zero;
            attribute :>> indicator = "Every flight route over populated areas has a documented risk assessment.";
            attribute :>> levelDescription = "performed: risks are assessed for single flights; established: a defined risk process covers all routes.";
        }

        // Competencies of the people (SECompetency): the levels at which the roles require them
        part :>> requirementsEngineer {
            item :>> requirementsWritingCompetency { attribute :>> requiredLevel = MBSEMethodology::CompetencyLevel::independent;
                attribute :>> maturity = MBSEMethodology::Maturity::middle;
                attribute :>> indicator = "Requirements are atomic, testable and written with the boilerplates.";
                attribute :>> levelDescription = "independent: writes a complete requirements specification without review corrections.";
            }
        }
        part :>> systemArchitect {
            item :>> architectureDesignCompetency {
                attribute :>> requiredLevel = MBSEMethodology::CompetencyLevel::guiding;
                attribute :>> maturity = MBSEMethodology::Maturity::low;
                attribute :>> indicator = "The architect can justify the structure of a drone architecture against alternatives.";
            }
            item :>> interfaceDesignCompetency { attribute :>> requiredLevel = MBSEMethodology::CompetencyLevel::independent; }
        }
        part :>> verificationEngineer {
            item :>> verificationCaseDesignCompetency { attribute :>> requiredLevel = MBSEMethodology::CompetencyLevel::independent; }
        }

        analysis capabilityAssessment : SECapability::CapabilityAssessment :> analyses {
            doc /* How well the company masters the capabilities, compared with what the project needs. */
            occurrence requirementsRating :> ratings {
                item :>> capability = requirementsCapability;
                attribute :>> currentLevel = SECapability::CapabilityLevel::established;
                attribute :>> targetLevel = SECapability::CapabilityLevel::established;
            }
            occurrence architectureRating :> ratings {
                item :>> capability = architectureCapability;
                attribute :>> currentLevel = SECapability::CapabilityLevel::managed;
                attribute :>> targetLevel = SECapability::CapabilityLevel::established;
                attribute :>> priority = 2;
            }
            occurrence verificationRating :> ratings {
                item :>> capability = droneVerificationCapability;
                attribute :>> currentLevel = SECapability::CapabilityLevel::performed;
                attribute :>> targetLevel = SECapability::CapabilityLevel::established;
                attribute :>> priority = 1;
            }
        }
        analysis competencyAssessment : SECompetency::CompetencyAssessment :> analyses {
            doc /* The level of the people who take on the roles, compared with the level that the roles require. */
            occurrence requirementsWritingRating :> ratings {
                item :>> competency = requirementsEngineer.requirementsWritingCompetency;
                attribute :>> currentLevel = MBSEMethodology::CompetencyLevel::independent;
            }
            occurrence architectureDesignRating :> ratings {
                item :>> competency = systemArchitect.architectureDesignCompetency;
                attribute :>> currentLevel = MBSEMethodology::CompetencyLevel::independent;
                attribute :>> priority = 2;
            }
            occurrence verificationCaseDesignRating :> ratings {
                item :>> competency = verificationEngineer.verificationCaseDesignCompetency;
                attribute :>> currentLevel = MBSEMethodology::CompetencyLevel::assisted;
                attribute :>> priority = 1;
            }
        }

        // The objectives of SYSMOD as the methodology of the environment: the capabilities to which it shall contribute.
        // SYSMOD does not cover flight risks.
        part :>> sysmod {
            item :>> capabilities = (requirementsCapability, architectureCapability, droneVerificationCapability);
        }
    }
}
