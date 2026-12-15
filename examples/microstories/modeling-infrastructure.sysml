package MicroStory_ModelingInfrastructure {
    private import SYSMOD::*;
    private import MBSEMethodology::*;
    private import SYSMODMethodology::*;

    // The MBSE environment of Quite Remote Deliveries: SYSMOD is its methodology.
    // It inherits the ten roles and their connections to the methodology from SYSMODEnvironment
    // and adds the tools: the ones that are there today and the ones that are missing.
    occurrence def 'Quite Remote MBSE Environment' :> SYSMODEnvironment {
        // What is there: the systems that already hold the engineering data
        part plm : Tool :> MBSEEnvironment::tools { doc /* parts, baselines, change requests */ }
        part cad : Tool :> MBSEEnvironment::tools;
        part simulation : Tool :> MBSEEnvironment::tools;
        part softwareModels : Tool :> MBSEEnvironment::tools { doc /* the software team's own models */ }

        // What is missing
        part sysmlV2Tool : Tool :> MBSEEnvironment::tools { doc /* textual and graphical modeling, SysML v2 API */ }
        part modelRepository : Tool :> MBSEEnvironment::tools { doc /* versions, reviews, automatic checks */ }

        // The digital thread: the model connects to what is already there
        connection modelToPlm connect sysmlV2Tool to plm;
        connection modelToSoftwareModels connect sysmlV2Tool to softwareModels;
        connection modelToSimulation connect sysmlV2Tool to simulation;
    }

    // The environment is an enabling system (ISO 15288) with its own owner: it serves every
    // project of the organization, not only the drone, so it is a project of its own.
    #project occurrence def 'MBSE Environment Project' {
        attribute :>> purpose = "Give every engineering project a working MBSE environment that is part of the company's digital thread.";
        attribute :>> scope = "Covers the tools, the repository, the training and the coaching for model-based engineering with SYSMOD at Quite Remote Deliveries. Not included: the engineering projects that use the environment.";
        part rafaelOrtiz :>> projectOwner {
            doc /* Head of engineering IT at Quite Remote Deliveries. */
            attribute :>> name = "Rafael Ortiz";
        }
    }
}
