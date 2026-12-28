package MicroStory_ProductLineScope {
    private import PLEML::*;

    // One drone is not a family: the product line is the family of drones that the board decides to build.
    // The first feature model only names what differs between the members.
    #featureModel occurrence def DroneProductLineFeatureModel {
        doc /* Scope of the product line: what varies between the drones of the family. */
        #featureTree occurrence droneProductLineFeatureTree :> featureTrees {
            #feature occurrence missionKind[1..2];
            #feature occurrence deliveryMission[0..1] :> missionKind default null;
            #feature occurrence observationMission[0..1] :> missionKind default null;
        }
    }
}
