// Templates for new documents and snippets for the Insert menu.
//
// The generated text refers to library elements by their qualified names (e.g. MBSEMethodology::Role) and needs no
// imports: the name keeps the context of the library element, and the namespace of the document stays small. Features
// that the environment inherits (tools, roles, methodology, processes, submethods, ...) are referred to by their names.

/** An empty package; the cursor goes to its empty body. */
export function emptyPackage(packageName) {
    return `package ${packageName} {
    
}
`;
}

/** The offset of the empty body line of emptyPackage, where the cursor goes after creating the document. */
export function emptyPackageCursor(packageName) {
    return `package ${packageName} {\n    `.length;
}

/** A minimal MBSE environment in a package: "occurrence def <name> :> MBSEMethodology::MBSEEnvironment { doc }". */
export function environmentLines(name) {
    return [`occurrence def ${name} :> MBSEMethodology::MBSEEnvironment {`,
        "    doc /* The MBSE environment: tools, roles, methodology and products. */",
        "}"];
}

/**
 * A package with an MBSE environment: its tools, roles and products, a methodology with a process whose steps are
 * methods performed by a role with a tool (the process steps of the flow analysis), a flow analysis and a tool policy rule.
 */
export function environmentDocument(packageName) {
    return `package ${packageName} {

    occurrence def ${packageName}Environment :> MBSEMethodology::MBSEEnvironment {
        doc /* The MBSE environment: tools, roles, methodology and products. */

        // Tools: the columns of the Tools Roles Methods Matrix
        part requirementsTool :> tools;
        part modelingTool :> tools;

        // Roles: the rows of the Tools Roles Methods Matrix
        part requirementsEngineer : MBSEMethodology::Role :> roles;
        part systemArchitect : MBSEMethodology::Role :> roles;

        // Products: the data of the digital thread
        item requirementsSpecification : MBSEMethodology::Product;
        item architectureModel : MBSEMethodology::Product;

        // Methodology: a process with its steps in their order. A method that a role performs with a tool is a
        // process step (a cell of the matrix); a product that one method produces and another one needs is handed over.
        part engineeringMethodology :>> methodology {
            action engineeringProcess : MBSEMethodology::Process :> processes {
                doc /* The engineering process: from the requirements to the architecture. */
                action textualRequirements : MBSEMethodology::Method :> submethods {
                    :>> primaryPerformer = requirementsEngineer;
                    :>> facilitationTools = requirementsTool;
                    :>> outputs = requirementsSpecification;
                }
                action architectureModeling : MBSEMethodology::Method :> submethods {
                    :>> primaryPerformer = systemArchitect;
                    :>> facilitationTools = modelingTool;
                    :>> inputs = requirementsSpecification;
                    :>> outputs = architectureModel;
                }
                first start then textualRequirements;
                first textualRequirements then architectureModeling;
                first architectureModeling then done;
            }
        }

        // Tool policy: rated facilitates connections
        connection modelingToolForArchitecture : DTFA::ToolPolicyRule connect modelingTool to engineeringMethodology.engineeringProcess.architectureModeling {
            :>> status = DTFA::PolicyStatus::recommended;
        }

        // Digital Thread Flow Analysis
        analysis flowAnalysis : DTFA::DigitalThreadFlowAnalysis :> analyses {
            // DTFA Step #2: rate the transitions between the tools
            connection requirementsToModel : DTFA::ToolTransition connect requirementsTool to modelingTool {
                :>> rating = DTFA::TransitionRating::unrated;
            }
        }
    }
}
`;
}

export const SNIPPETS = [
    {
        label: "MBSE environment",
        text: `occurrence def MyEnvironment :> MBSEMethodology::MBSEEnvironment {
    part myTool :> tools;
    part myRole : MBSEMethodology::Role :> roles;
    item myProduct : MBSEMethodology::Product;
    part myMethodology :>> methodology {
        action myProcess : MBSEMethodology::Process :> processes {
            action myMethod : MBSEMethodology::Method :> submethods {
                :>> primaryPerformer = myRole;
                :>> facilitationTools = myTool;
                :>> outputs = myProduct;
            }
            first start then myMethod;
            first myMethod then done;
        }
    }
    analysis flowAnalysis : DTFA::DigitalThreadFlowAnalysis :> analyses;
}`,
    },
    { label: "Role", text: "part myRole : MBSEMethodology::Role :> roles;" },
    { label: "Tool", text: "part myTool :> tools;" },
    {
        label: "Process",
        text: `action myProcess : MBSEMethodology::Process :> processes {
    action stepA : MBSEMethodology::Method :> submethods;
    action stepB : MBSEMethodology::Method :> submethods;
    first start then stepA;
    first stepA then stepB;
    first stepB then done;
}`,
    },
    { label: "Process step (method of a process)", text: "action myStep : MBSEMethodology::Method :> submethods;" },
    { label: "Succession (step order)", text: "first stepA then stepB;" },
    { label: "Method", text: "action myMethod : MBSEMethodology::Method;" },
    { label: "Product", text: "item myProduct : MBSEMethodology::Product;" },
    {
        label: "Process step (method as performed)",
        text: `action :>> myMethod {
    :>> primaryPerformer = myRole;
    :>> facilitationTools = myTool;
    :>> inputs = productA;
    :>> outputs = productB;
}`,
    },
    {
        label: "Step definition",
        text: `@stepDefinition : DTFA::StepDefinition {
    :>> goal = "Why the step is done";
    :>> viewpoints = ("Viewpoint 1", "Viewpoint 2");
    :>> automationSteps = "Automatic import";
}`,
    },
    {
        label: "Flow analysis",
        text: `analysis flowAnalysis : DTFA::DigitalThreadFlowAnalysis :> analyses {
    connection toolAToToolB : DTFA::ToolTransition connect toolA to toolB {
        :>> rating = DTFA::TransitionRating::unrated;
    }
}`,
    },
    {
        label: "Bottleneck tool transition",
        text: `connection toolAToToolB : DTFA::ToolTransition connect toolA to toolB {
    :>> rating = DTFA::TransitionRating::bottleneck;
    :>> priority = 1;
    :>> explanation = "Why the transition is a bottleneck";
    :>> conversions = "Manual copy";
}`,
    },
    {
        label: "Measure",
        text: `occurrence myMeasure : DTFA::Measure {
    doc /* What changes, and why it removes the bottleneck. */
    :>> addressedTransitions = toolAToToolB;
}`,
    },
    {
        label: "Tool policy rule",
        text: `connection myRule : DTFA::ToolPolicyRule connect myTool to myMethodology.myMethod {
    :>> status = DTFA::PolicyStatus::recommended;
}`,
    },
];
