package MicroStory_TheProject {
    private import SYSMOD::*;

    #project occurrence def 'Delivery Drone Project' {
        doc /* Charter: a logistics company wants faster and cheaper
             * last-mile deliveries to remote places. Quite Remote Deliveries designs
             * and develops the delivery drone system. */

        attribute :>> purpose = "Develop an autonomous delivery drone system for remote last-mile deliveries that is faster and cheaper than the client's ground-based delivery.";

        attribute :>> scope = "Covers the model-based engineering of the delivery drone system, from the existing system to the product architecture, and a flying prototype for a first test flight. Not included: series production and running the delivery service for the client, which the client could expect.";

        part johnFinch :>> projectOwner {
            doc /* Head of drone engineering at Quite Remote Deliveries, accountable
                 * for the Delivery Drone project. */
            attribute :>> name = "John Finch";
        }

        // Two views for the project cover (purpose, scope, owner): one standard and one AI-enhanced.
        view projectCoverView   : SYSMODMethodology::ViewDefinitions::ProjectView   { expose this; }
        view projectCoverAIView : SYSMODMethodology::ViewDefinitions::ProjectAIView { expose this; }
    }
}
