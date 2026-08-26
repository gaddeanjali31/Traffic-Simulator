export function updateSignals(junctions) {

    return junctions.map((junction) => {

        let signal = junction.signal;

        /*
         * High traffic gets green priority.
         */

        if (junction.traffic === "🔴 High") {

            signal = "🟢 Green";

        }

        /*
         * Medium traffic gets yellow.
         */

        else if (junction.traffic === "🟡 Medium") {

            signal = "🟡 Yellow";

        }

        /*
         * Low traffic stays green.
         */

        else {

            signal = "🟢 Green";

        }

        /*
         * Emergency vehicles
         * always get green.
         */

        if (
            junction.emergency &&
            junction.emergency !== "None"
        ) {

            signal = "🟢 Green";

        }

        return {
            ...junction,
            signal
        };

    });

}