export function predictTraffic(junctions) {

    return junctions.map(junction => {

        let prediction = "🟢 Low";

        if (junction.vehicles >= 70) {
            prediction = "🔴 High";
        }
        else if (junction.vehicles >= 40) {
            prediction = "🟡 Medium";
        }

        return {
            ...junction,
            prediction
        };

    });

}