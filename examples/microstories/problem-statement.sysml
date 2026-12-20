package MicroStory_ProblemStatement {
    private import SYSMOD::*;
    private import ISO15288::Roles::*;

    #project occurrence def 'Delivery Drone Project' {
        // John is the project owner and plays the ISO 15288 role
        // responsible for Business or Mission Analysis.
        part johnFinch : ProductManager :>> projectOwner {
            attribute :>> name = "John Finch";
        }
        // The client has the problem and must agree with it.
        part logisticCompany : Acquirer :> projectStakeholders {
            attribute :>> name = "Hollowmere Logistics";
        }

        // Inherited from SYSMOD::Project: an ExtendedConcern with
        // priority critical and the brownfield system as subject.
        concern :>> problemStatement {
            doc /* How can we deliver small packages to remote places faster
                 * and at lower cost than today's ground-based delivery?
                 * Today's drones must return to a ground dock to recharge,
                 * which limits range and makes remote deliveries slow. */
            subject;
            stakeholder :>> projectOwner = johnFinch;
        }
        // The views of the problem statement (ProblemStatementView and
        // ProblemStatementAIView) come from the SYSMOD layer: the product
        // ProblemStatement of SYSMODMethodology declares them.
    }
}
