package MicroStory_SystemObjectives {
    private import SYSMOD::*;

    part def DeliveryDroneSystem;

    // An objective is only an objective if you can tell whether you reached it.
    #extendedConcern concern def FastRemoteDelivery :> SystemObjective {
        doc /* A delivery to a remote place takes at most half the time of today's ground-based delivery. */
        subject systemIdea : DeliveryDroneSystem;
        attribute deliveryTimeRatio :> measuresOfEffectiveness : ScalarValues::Real {
            doc /* MOE: delivery time with the drone divided by the delivery time of today's ground-based delivery. */
        }
        attribute airChargingTime :> measuresOfPerformance, ISQ::duration {
            doc /* MOP: how long a drone needs to recharge from a charger drone in flight. */
        }
        attribute maxDeliveryTimeRatio : ScalarValues::Real = 0.5 {
            doc /* The target value. */
        }
        require constraint { deliveryTimeRatio <= maxDeliveryTimeRatio }
        attribute :>> priority = LevelKind::critical;
    }
}
