package MicroStory_MasterCopy {
    private import MBSEMethodology::*;

    // Who does what, with which tool: the Tools Roles Methods view of one small corner of the project.
    occurrence def 'Interface Corner' :> MBSEEnvironment {
        // The tools: four of them touch the same interface list
        part spreadsheet : Tool :> MBSEEnvironment::tools { doc /* Where the list started. */ }
        part modelingTool : Tool :> MBSEEnvironment::tools { doc /* Where the architecture lives. */ }
        part cad : Tool :> MBSEEnvironment::tools;
        part simulation : Tool :> MBSEEnvironment::tools;

        // The roles
        part systemArchitect : Role :> MBSEEnvironment::roles;
        part mechanicalEngineer : Role :> MBSEEnvironment::roles;
        part simulationEngineer : Role :> MBSEEnvironment::roles;

        // The data of the digital thread
        item interfaceList : Product;
        item mechanicalInterfaces : Product;

        part :>> methodology {
            action defineInterfaces : Method {
                doc /* The master copy is decided here: the interface list is owned by one role, in one tool. */
                :>> primaryPerformer = systemArchitect;
                :>> facilitationTools = modelingTool;
                :>> outputs = interfaceList;
            }
            action designMounting : Method {
                :>> primaryPerformer = mechanicalEngineer;
                :>> facilitationTools = cad;
                :>> inputs = interfaceList;
                :>> outputs = mechanicalInterfaces;
            }
            action prepareSimulationModel : Method {
                :>> primaryPerformer = simulationEngineer;
                :>> facilitationTools = simulation;
                :>> inputs = interfaceList;
            }
        }
    }
}
