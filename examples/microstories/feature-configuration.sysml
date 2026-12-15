package MicroStory_FeatureConfiguration {
    private import PLEML::*;

    #featureModel occurrence def DroneProductLineFeatureModel {
        #featureTree occurrence droneProductLineFeatureTree :> featureTrees {
            #feature occurrence missionKind[1..2];
            #feature occurrence deliveryMission[0..1] :> missionKind default null;
            #feature occurrence missionTime;
            #feature occurrence standardMission[0..1] :> missionTime default null;
            #feature occurrence longMission[0..1] :> missionTime default null;
            #feature occurrence hasPayload[0..1] default null;
        }

        // Pick the features, get a member of the family
        #featureConfiguration occurrence deliveryDrone :> droneProductLineFeatureTree, featureConfigurations {
            #feature occurrence :>> missionKind[1] = (deliveryMission);
            #feature occurrence :>> deliveryMission[1];
            #feature occurrence :>> missionTime[1] = (longMission);
            #feature occurrence :>> longMission[1];
            #feature occurrence :>> hasPayload[1];
        }
    }

    // The shared asset: one battery variation, bound to a feature
    package SharedAssets {
        part def Drone {
            variation part battery {
                variant part standardBattery;
                variant part longDistanceBattery;
            }
        }
    }

    // The product model of the delivery drone binds the configuration and picks the variants
    package DeliveryDroneProductModel {
        @PLEML::FCFGB { featureConfiguration = "deliveryDrone"; }
        part def DeliveryDrone :> SharedAssets::Drone {
            part :>> battery = battery::longDistanceBattery;
        }
    }
}
