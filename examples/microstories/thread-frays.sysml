package MicroStory_ThreadFrays {
    private import MBSEMethodology::*;
    private import DTFA::*;

    occurrence def 'Drone Team Environment' :> MBSEEnvironment {
        // DTFA Step 1, flow mapping: the tools (columns), the roles (rows) and the methods (cells)
        part requirementsTool : Tool :> MBSEEnvironment::tools;
        part modelingTool : Tool :> MBSEEnvironment::tools;
        part spreadsheet : Tool :> MBSEEnvironment::tools;
        part testTool : Tool :> MBSEEnvironment::tools;

        part requirementsEngineer : Role :> MBSEEnvironment::roles;
        part systemArchitect : Role :> MBSEEnvironment::roles;
        part testEngineer : Role :> MBSEEnvironment::roles;

        item requirementsSpecification : Product;
        item architectureModel : Product;
        item testSpecification : Product;

        part :>> methodology {
            action writeRequirements : Method {
                :>> primaryPerformer = requirementsEngineer;
                :>> facilitationTools = requirementsTool;
                :>> outputs = requirementsSpecification;
            }
            action modelArchitecture : Method {
                :>> primaryPerformer = systemArchitect;
                :>> facilitationTools = modelingTool;
                :>> inputs = requirementsSpecification;
                :>> outputs = architectureModel;
            }
            action planTests : Method {
                :>> primaryPerformer = testEngineer;
                :>> facilitationTools = testTool;
                :>> inputs = requirementsSpecification;
                :>> outputs = testSpecification;
            }
        }

        analysis flowAnalysis : DigitalThreadFlowAnalysis :> analyses {
            // DTFA Step 2, rating: which hand-over hurts?
            connection requirementsToModel : ToolTransition connect requirementsTool to modelingTool {
                :>> rating = TransitionRating::bottleneck;
                :>> priority = 1;
                :>> explanation = "The requirements travel as an e-mail attachment and are copied by hand into the model.";
                :>> conversions = "Requirements copied by hand from the requirements tool into the model";
            }
            connection requirementsToTests : ToolTransition connect requirementsTool to testTool {
                :>> rating = TransitionRating::efficient;
            }

            // DTFA Step 4, measures: one small fix, no transformation
            occurrence importRequirements : Measure {
                doc /* Import the requirements into the model automatically instead of copying them by hand. */
                :>> addressedTransitions = requirementsToModel;
            }
        }
    }
}
