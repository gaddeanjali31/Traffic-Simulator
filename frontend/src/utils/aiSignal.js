export function updateSignals(junctions) {

    return junctions.map(junction => {

        let signal = "🔴 Red";

        if (junction.traffic === "🔴 High") {
            signal = "🟢 Green";
        }
        else if (junction.traffic === "🟡 Medium") {
            signal = "🟡 Yellow";
        }

        return {
            ...junction,
            signal
        };

    });

}