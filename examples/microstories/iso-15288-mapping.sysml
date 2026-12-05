package MicroStory_ISO15288Mapping {
    private import SYSMOD::*;
    private import ISO15288Processes::Stakeholders::*;

    // The thread, defined in the SYSMOD library:
    //   process     ISO15288Processes::SystemArchitectureDefinition
    //   stakeholder SystemArchitect
    //   concern     ISO15288Processes::Concerns::ProblemSolutionIntegration
    //   viewpoint   SYSMODMethodology::Viewpoints::ArchitectureViewpoint (frames the concern)
    //   view        SYSMODMethodology::ViewDefinitions::ProductArchitectureView (satisfies the viewpoint)
    //   step        ModelSolutionArchitecture creates the viewed productContextImpl
    //               (nested step modelProductArchitecture)
    //               and refines ISO15288Processes::SystemArchitectureDefinition. The loop is closed.

    // The brownfield: what Hollowmere Logistics already runs.
    part def DeliveryDroneSystemImpl {
        part drones[1..*];
        part controlStation;
        part droneDocks[1..*];
    }
    // The twist: the product system specializes the brownfield system.
    // Control station and docks are inherited, not redrawn.
    part def DeliveryDroneProductSystem :> DeliveryDroneSystemImpl {
        part airChargingAdapter;
    }

    #systemContext part def DeliveryDroneBrownfieldContextImpl {
        #system part deliveryDroneSystemImpl : DeliveryDroneSystemImpl :>> soi;
    }
    #systemContext part def DeliveryDroneProductContextImpl :> DeliveryDroneBrownfieldContextImpl {
        #system part deliveryDroneProductSystem : DeliveryDroneProductSystem :>> deliveryDroneSystemImpl;
    }

    #project occurrence def 'Delivery Drone Project' {
        part johnFinch : ProductManager :>> projectOwner {
            attribute :>> name = "John Finch";
        }
        part logisticCompany : Acquirer :> projectStakeholders {
            attribute :>> name = "Hollowmere Logistics";
        }

        // SYSMOD::Project chains the white box contexts:
        // productContextImpl :> specificationContextImpl :> systemIdeaContextImpl :> brownfieldContextImpl
        part :>> brownfieldContextImpl : DeliveryDroneBrownfieldContextImpl;
        part :>> productContextImpl : DeliveryDroneProductContextImpl;

        // The view for the System Architecture Definition process,
        // and the view of the system it builds on.
        view productArchitectureView : SYSMODMethodology::ViewDefinitions::ProductArchitectureView {
            expose productContextImpl;
        }
        view brownfieldArchitectureView : SYSMODMethodology::ViewDefinitions::SystemContextView {
            expose brownfieldContextImpl;
        }
    }
}
