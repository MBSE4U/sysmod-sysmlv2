package MicroStory_MasterCopy {
    private import MBSEMethodology::*;
    private import DTFA::*;

    // Who does what, with which tool: the Tools Roles Methods view of one small corner of the project.
    occurrence def 'Interface Corner' :> MBSEEnvironment {
        // The tools: four of them touch the same interface list, a fifth holds the requirements
        part spreadsheet : Tool :> MBSEEnvironment::tools { doc /* Where the list started. */ }
        part modelingTool : Tool :> MBSEEnvironment::tools { doc /* Where the architecture lives. */ }
        part cad : Tool :> MBSEEnvironment::tools;
        part simulation : Tool :> MBSEEnvironment::tools;
        part requirementsTool : Tool :> MBSEEnvironment::tools;

        // The roles
        part systemArchitect : Role :> MBSEEnvironment::roles;
        part mechanicalEngineer : Role :> MBSEEnvironment::roles;
        part simulationEngineer : Role :> MBSEEnvironment::roles;
        part requirementsEngineer : Role :> MBSEEnvironment::roles;

        // The data of the digital thread
        item requirementsSpecification : Product;
        item interfaceList : Product;
        item mechanicalInterfaces : Product;

        part :>> methodology {
            action writeRequirements : Method {
                :>> primaryPerformer = requirementsEngineer;
                :>> facilitationTools = requirementsTool;
                :>> outputs = requirementsSpecification;
            }
            action defineInterfaces : Method {
                doc /* The master copy is decided here: the interface list is owned by one role, in one tool. */
                :>> primaryPerformer = systemArchitect;
                :>> facilitationTools = modelingTool;
                :>> inputs = requirementsSpecification;
                :>> outputs = interfaceList;
            }
            action filterInterfaceTable : Method {
                doc /* The spreadsheet exists because somebody wants a table to filter. That is a need for a view, not for a second master. */
                :>> primaryPerformer = mechanicalEngineer;
                :>> facilitationTools = spreadsheet;
                :>> inputs = interfaceList;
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

        analysis flowAnalysis : DigitalThreadFlowAnalysis :> analyses {
            // DTFA Step 2, rating: which hand-over hurts?
            connection modelToSpreadsheet : ToolTransition connect modelingTool to spreadsheet {
                :>> rating = TransitionRating::bottleneck;
                :>> priority = 1;
                :>> explanation = "The interface list leaves the model as an e-mail attachment, is edited in the spreadsheet and never returns.";
                :>> conversions = "Export to a spreadsheet, manual edits, no import back";
            }
            connection requirementsToModel : ToolTransition connect requirementsTool to modelingTool {
                :>> rating = TransitionRating::bottleneck;
                :>> priority = 2;
                :>> explanation = "The requirements travel as an e-mail attachment and are copied by hand into the model.";
                :>> conversions = "Requirements copied by hand from the requirements tool into the model";
            }
            connection modelToCad : ToolTransition connect modelingTool to cad {
                :>> rating = TransitionRating::efficient;
            }

            // DTFA Step 4, measures: one small fix, no new tool
            occurrence generateInterfaceTable : Measure {
                doc /* Generate the interface table from the model as a view. Nobody edits it back. */
                :>> addressedTransitions = modelToSpreadsheet;
            }
            occurrence importRequirements : Measure {
                doc /* Import the requirements into the model automatically instead of copying them by hand. */
                :>> addressedTransitions = requirementsToModel;
            }
        }
    }
}
