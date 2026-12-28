package MicroStory_FeatureTree {
    private import PLEML::*;

    #featureModel occurrence def DroneProductLineFeatureModel {
        #featureTree occurrence droneProductLineFeatureTree :> featureTrees {
            // Alternatives: the mission kinds
            #feature occurrence missionKind[1..2];
            #feature occurrence deliveryMission[0..1] :> missionKind default null;
            #feature occurrence observationMission[0..1] :> missionKind default null {
                // An observation drone excludes a payload.
                assert constraint :>> xorFeatures {
                    in occurrence constrainedFeatures = new FeatureOperand(that, hasPayload);
                }
            }
            #feature occurrence forestFireMission[0..1] :> observationMission default null {
                // Searching for fires needs the long mission time.
                assert constraint :>> requiresFeatures {
                    in occurrence constrainedFeatures = new FeatureOperand(that, longMission);
                }
            }

            #feature occurrence missionTime;
            #feature occurrence standardMission[0..1] :> missionTime default null;
            #feature occurrence longMission[0..1] :> missionTime default null;

            // An optional feature
            #feature occurrence hasPayload[0..1] default null;
        }
    }
}
