export function recommendRoute(path, roads) {

    if (!path || path.length < 2) {

        return {
            message: "No route available.",
            alternativeRoute: null,
            alternativeDistance: null,
            alternativeTime: null
        };

    }

    let highTraffic = false;
    let mediumTraffic = false;

    // Check traffic on current shortest route
    for (let i = 0; i < path.length - 1; i++) {

        const road = roads.find((r) => {

            return (
                (r.from === path[i] &&
                 r.to === path[i + 1]) ||

                (r.from === path[i + 1] &&
                 r.to === path[i])
            );

        });

        if (!road) {
            continue;
        }

        if (road.traffic === "High") {
            highTraffic = true;
        }

        if (road.traffic === "Medium") {
            mediumTraffic = true;
        }

    }

    /*
       Find an alternative direct road
       between start and destination.
    */

    const start = path[0];
    const destination = path[path.length - 1];

    const alternativeRoad = roads.find((road) => {

        const connectsStartAndDestination =
            (road.from === start &&
             road.to === destination) ||

            (road.from === destination &&
             road.to === start);

        // Do not select a road that is already the same
        // as the complete current route
        const isDifferentRoute =
            path.length > 2 ||
            road.distance !== undefined;

        return (
            connectsStartAndDestination &&
            isDifferentRoute
        );

    });

    let alternativeRoute = null;
    let alternativeDistance = null;
    let alternativeTime = null;

    if (alternativeRoad) {

        alternativeRoute =
            start + " ➜ " + destination;

        alternativeDistance =
            Number(alternativeRoad.distance);

        let speed = 30;

        if (alternativeRoad.traffic === "Medium") {
            speed = 20;
        }

        else if (alternativeRoad.traffic === "High") {
            speed = 10;
        }

        alternativeTime =
            Math.ceil(
                (alternativeDistance / speed) * 60
            );

    }

    let message;

    if (highTraffic) {

        message =
            "⚠️ Heavy traffic detected on shortest route.";

    }

    else if (mediumTraffic) {

        message =
            "🟡 Moderate traffic detected.";

    }

    else {

        message =
            "🟢 Traffic is normal. Shortest route recommended.";

    }

    return {

        message: message,

        alternativeRoute: alternativeRoute,

        alternativeDistance: alternativeDistance,

        alternativeTime: alternativeTime

    };

}