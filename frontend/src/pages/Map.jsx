import CityMap from "../components/CityMap";

import {
    useState,
    useEffect,
    useRef,
    useCallback
} from "react";

import "./Map.css";

import { dijkstra } from "../utils/dijkstra";

import { buildGraph } from "../utils/graph";

import { updateSignals } from "../utils/aiSignal";

import { predictTraffic } from "../utils/predictTraffic";

import { recommendRoute } from "../utils/recommendRoute";
import {
    getRoadGeometry,
    isValidRoadGeometry
} from "../utils/roadGeometry";


function Map() {


    /* =====================================================
       ROUTE
    ===================================================== */

    const [route, setRoute] =
        useState([]);


    /* =====================================================
       CAR
    ===================================================== */

    const [carPosition, setCarPosition] =
        useState(null);

    const [carRoadPath, setCarRoadPath] =
        useState([]);


    /*
     * Stores current animation frame.
     */

    const carAnimationRef =
        useRef(null);


    /*
     * Every new animation receives
     * a new ID.
     *
     * This prevents an old animation
     * from moving the car.
     */

    const carAnimationIdRef =
        useRef(0);


    /* =====================================================
       EMERGENCY
    ===================================================== */

    const [emergencyVehicle, setEmergencyVehicle] =
        useState(null);


    /* =====================================================
       MAP CLICK
    ===================================================== */

    const [clickedLocation, setClickedLocation] =
        useState(null);


    /* =====================================================
       MARKER SELECTION
    ===================================================== */

    const [selectedFrom, setSelectedFrom] =
        useState(null);

    const [selectedTo, setSelectedTo] =
        useState(null);


    /* =====================================================
       JUNCTION
    ===================================================== */

    const [junctionName, setJunctionName] =
        useState("");

    const [junctions, setJunctions] =
        useState([]);


    /* =====================================================
       ROADS
    ===================================================== */

    const [from, setFrom] =
        useState("");

    const [to, setTo] =
        useState("");

    const [distance, setDistance] =
        useState("");

    const [roads, setRoads] =
        useState([]);

    const handleRoadGeometryReady = useCallback(
        (roadId, geometry) => {
            setRoads((previousRoads) => {
                let changed = false;

                const updatedRoads = previousRoads.map((road) => {
                    if (
                        road.id !== roadId ||
                        isValidRoadGeometry(road.geometry)
                    ) {
                        return road;
                    }

                    changed = true;
                    return {
                        ...road,
                        geometry
                    };
                });

                return changed ? updatedRoads : previousRoads;
            });
        },
        []
    );

    function getRoadPath(start, end) {
        const road = roads.find(
            (item) =>
                (item.from === start.name && item.to === end.name) ||
                (item.from === end.name && item.to === start.name)
        );

        if (road && isValidRoadGeometry(road.geometry)) {
            return Promise.resolve(
                road.from === start.name
                    ? road.geometry
                    : [...road.geometry].reverse()
            );
        }

        return getRoadGeometry(start, end);
    }


    /* =====================================================
       ROUTE FINDER
    ===================================================== */

    const [start, setStart] =
        useState("");

    const [destination, setDestination] =
        useState("");

    const [routeResult, setRouteResult] =
        useState(null);

    const [weather, setWeather] =
        useState("Clear");


    /* =====================================================
       LOAD JUNCTIONS
    ===================================================== */

    useEffect(() => {

        const savedJunctions =
            localStorage.getItem(
                "junctions"
            );


        if (savedJunctions) {

            try {

                setJunctions(
                    JSON.parse(
                        savedJunctions
                    )
                );

            } catch (error) {

                console.error(
                    "Junction loading error:",
                    error
                );

            }

        }

    }, []);


    /* =====================================================
       SAVE JUNCTIONS
    ===================================================== */

    useEffect(() => {

        localStorage.setItem(
            "junctions",
            JSON.stringify(
                junctions
            )
        );

    }, [junctions]);


    /* =====================================================
       LOAD ROADS
    ===================================================== */

    useEffect(() => {

        const savedRoads =
            localStorage.getItem(
                "roads"
            );


        if (savedRoads) {

            try {

                setRoads(
                    JSON.parse(
                        savedRoads
                    )
                );

            } catch (error) {

                console.error(
                    "Road loading error:",
                    error
                );

            }

        }

    }, []);


    /* =====================================================
       SAVE ROADS
    ===================================================== */

    useEffect(() => {

        localStorage.setItem(
            "roads",
            JSON.stringify(
                roads
            )
        );

    }, [roads]);


    /* =====================================================
       AUTOMATIC TRAFFIC SIMULATION
       
       This can update junctions every 5 seconds.
       
       IMPORTANT:
       It will NOT restart the car.
    ===================================================== */

    useEffect(() => {

        const interval =
            setInterval(() => {

                setJunctions(
                    (prevJunctions) => {

                        const updated =
                            prevJunctions.map(
                                (junction) => {

                                    const randomVehicles =
                                        Math.floor(
                                            Math.random() *
                                            100
                                        );


                                    let traffic =
                                        "🟢 Low";


                                    if (
                                        randomVehicles >=
                                        70
                                    ) {

                                        traffic =
                                            "🔴 High";

                                    }

                                    else if (
                                        randomVehicles >=
                                        40
                                    ) {

                                        traffic =
                                            "🟡 Medium";

                                    }


                                    let prediction =
                                        "🟢 Low";


                                    if (
                                        randomVehicles >=
                                        70
                                    ) {

                                        prediction =
                                            "🔴 High";

                                    }

                                    else if (
                                        randomVehicles >=
                                        40
                                    ) {

                                        prediction =
                                            "🟡 Medium";

                                    }


                                    return {

                                        ...junction,

                                        vehicles:
                                            randomVehicles,

                                        traffic:
                                            traffic,

                                        prediction:
                                            prediction

                                    };

                                }
                            );


                        const predicted =
                            predictTraffic(
                                updated
                            );


                        return updateSignals(
                            predicted
                        );

                    }
                );

            }, 5000);


        return () => {

            clearInterval(
                interval
            );

        };

    }, []);


    /* =====================================================
       STOP CAR ANIMATION
    ===================================================== */

    function stopCarAnimation() {

        if (
            carAnimationRef.current
        ) {

            cancelAnimationFrame(
                carAnimationRef.current
            );

            carAnimationRef.current =
                null;

        }


        /*
         * Invalidate old animation.
         */

        carAnimationIdRef.current++;

    }


    /* =====================================================
       DISTANCE BETWEEN TWO GPS POINTS
       
       Used to create smooth movement.
    ===================================================== */

    function distanceBetweenPoints(
        a,
        b
    ) {

        const lat1 =
            Number(a[0]);

        const lon1 =
            Number(a[1]);

        const lat2 =
            Number(b[0]);

        const lon2 =
            Number(b[1]);


        const R =
            6371;


        const dLat =
            (
                lat2 - lat1
            ) *
            Math.PI /
            180;


        const dLon =
            (
                lon2 - lon1
            ) *
            Math.PI /
            180;


        const x =
            Math.sin(
                dLat / 2
            ) *
            Math.sin(
                dLat / 2
            ) +
            Math.cos(
                lat1 *
                Math.PI /
                180
            ) *
            Math.cos(
                lat2 *
                Math.PI /
                180
            ) *
            Math.sin(
                dLon / 2
            ) *
            Math.sin(
                dLon / 2
            );


        const c =
            2 *
            Math.atan2(
                Math.sqrt(x),
                Math.sqrt(
                    1 - x
                )
            );


        return R * c;

    }

    function createPathInterpolator(path) {
        const cumulativeDistances = [0];
        let totalDistance = 0;

        for (let i = 1; i < path.length; i++) {
            totalDistance += distanceBetweenPoints(
                path[i - 1],
                path[i]
            );
            cumulativeDistances.push(totalDistance);
        }

        return (progress) => {
            if (totalDistance <= 0) {
                return path[0];
            }

            const currentDistance = totalDistance * progress;

            for (let i = 0; i < path.length - 1; i++) {
                const segmentEndDistance = cumulativeDistances[i + 1];

                if (currentDistance > segmentEndDistance) {
                    continue;
                }

                const segmentLength =
                    segmentEndDistance - cumulativeDistances[i];
                const segmentProgress =
                    segmentLength > 0
                        ? (currentDistance - cumulativeDistances[i]) /
                          segmentLength
                        : 0;

                return [
                    path[i][0] +
                        (path[i + 1][0] - path[i][0]) * segmentProgress,
                    path[i][1] +
                        (path[i + 1][1] - path[i][1]) * segmentProgress
                ];
            }

            return path[path.length - 1];
        };
    }

    function animateAlongPath(path, updatePosition) {
        const getPosition = createPathInterpolator(path);

        return new Promise((resolve) => {
            let step = 0;
            const totalSteps = 100;
            const interval = setInterval(() => {
                updatePosition(getPosition(step / totalSteps));
                step++;

                if (step > totalSteps) {
                    clearInterval(interval);
                    updatePosition(path[path.length - 1]);
                    resolve();
                }
            }, 30);
        });
    }


    /* =====================================================
       START CAR ON REAL OSRM ROAD
       
       IMPORTANT:
       This animates over the COMPLETE path.
       
       It does NOT restart at every road point.
    ===================================================== */

    function startRealRoadCar(
        path
    ) {

        if (
            !path ||
            path.length < 2
        ) {

            return;

        }


        /*
         * Stop old animation.
         */

        stopCarAnimation();


        const animationId =
            carAnimationIdRef.current;


        /*
         * Clean coordinates.
         */

        const cleanPath =
            path
                .filter(
                    point =>
                        Array.isArray(
                            point
                        ) &&
                        point.length >=
                            2 &&
                        Number.isFinite(
                            Number(
                                point[0]
                            )
                        ) &&
                        Number.isFinite(
                            Number(
                                point[1]
                            )
                        )
                )
                .map(
                    point => [
                        Number(
                            point[0]
                        ),
                        Number(
                            point[1]
                        )
                    ]
                );


        if (
            cleanPath.length < 2
        ) {

            return;

        }


        console.log(
            "🚗 Car path:",
            cleanPath
        );


        /*
         * Calculate distance of
         * every path segment.
         */

        const cumulativeDistances =
            [0];


        let totalDistance =
            0;


        for (
            let i = 1;
            i < cleanPath.length;
            i++
        ) {

            const segmentDistance =
                distanceBetweenPoints(
                    cleanPath[i - 1],
                    cleanPath[i]
                );


            totalDistance +=
                segmentDistance;


            cumulativeDistances.push(
                totalDistance
            );

        }


        if (
            totalDistance <= 0
        ) {

            setCarPosition(
                cleanPath[0]
            );

            return;

        }


        /*
         * Total animation duration.
         *
         * 30 seconds for complete route.
         *
         * You can change this:
         *
         * 20000 = 20 seconds
         * 30000 = 30 seconds
         * 45000 = 45 seconds
         */

        const animationDuration =
            30000;


        const startTime =
            performance.now();


        /*
         * Start at A.
         */

        setCarPosition(
            cleanPath[0]
        );


        function animate(
            currentTime
        ) {

            /*
             * Check whether this animation
             * is still active.
             */

            if (
                animationId !==
                carAnimationIdRef.current
            ) {

                return;

            }


            const elapsed =
                currentTime -
                startTime;


            /*
             * Progress from 0 to 1.
             */

            let progress =
                elapsed /
                animationDuration;


            if (
                progress > 1
            ) {

                progress = 1;

            }


            /*
             * Find exact distance
             * along the route.
             */

            const currentDistance =
                totalDistance *
                progress;


            /*
             * Find which OSRM segment
             * the car is currently on.
             */

            let segmentIndex = 0;


            while (
                segmentIndex <
                    cumulativeDistances.length -
                        1 &&
                cumulativeDistances[
                    segmentIndex + 1
                ] <
                    currentDistance
            ) {

                segmentIndex++;

            }


            /*
             * Destination reached.
             */

            if (
                progress >= 1
            ) {

                setCarPosition(
                    cleanPath[
                        cleanPath.length -
                            1
                    ]
                );


                carAnimationRef.current =
                    null;


                console.log(
                    "🚗 Vehicle reached destination."
                );


                return;

            }


            const segmentStart =
                cleanPath[
                    segmentIndex
                ];


            const segmentEnd =
                cleanPath[
                    segmentIndex + 1
                ];


            const segmentStartDistance =
                cumulativeDistances[
                    segmentIndex
                ];


            const segmentEndDistance =
                cumulativeDistances[
                    segmentIndex + 1
                ];


            const segmentLength =
                segmentEndDistance -
                segmentStartDistance;


            let segmentProgress =
                0;


            if (
                segmentLength > 0
            ) {

                segmentProgress =
                    (
                        currentDistance -
                        segmentStartDistance
                    ) /
                    segmentLength;

            }


            /*
             * Interpolate GPS position.
             */

            const lat =
                segmentStart[0] +
                (
                    segmentEnd[0] -
                    segmentStart[0]
                ) *
                segmentProgress;


            const lng =
                segmentStart[1] +
                (
                    segmentEnd[1] -
                    segmentStart[1]
                ) *
                segmentProgress;


            /*
             * Move car.
             */

            setCarPosition([
                lat,
                lng
            ]);


            /*
             * Continue.
             */

            carAnimationRef.current =
                requestAnimationFrame(
                    animate
                );

        }


        carAnimationRef.current =
            requestAnimationFrame(
                animate
            );

    }


    /* =====================================================
       START CAR WHEN CITYMAP SENDS REAL ROAD PATH
       
       This effect runs ONLY when carRoadPath changes.
       
       Traffic changes won't restart it.
    ===================================================== */

    useEffect(() => {

        if (
            carRoadPath &&
            carRoadPath.length > 1
        ) {

            console.log(
                "🚗 Starting car on shortest path"
            );


            startRealRoadCar(
                carRoadPath
            );

        }


        return () => {

            stopCarAnimation();

        };

    }, [carRoadPath]);


    /* =====================================================
       CLEAN CAR WHEN COMPONENT UNMOUNTS
    ===================================================== */

    useEffect(() => {

        return () => {

            stopCarAnimation();

        };

    }, []);


    /* =====================================================
       TOTAL VEHICLES
    ===================================================== */

    const totalVehicles =
        junctions.reduce(
            (
                sum,
                j
            ) =>
                sum +
                Number(
                    j.vehicles || 0
                ),
            0
        );


    const highTraffic =
        junctions.filter(
            j =>
                j.traffic ===
                "🔴 High"
        ).length;


    const activeSignals =
        junctions.filter(
            j =>
                j.signal ===
                "🟢 Green"
        ).length;


    const emergencies =
        junctions.filter(
            j =>
                j.emergency !==
                "None"
        ).length;


    /* =====================================================
       ADD JUNCTION
    ===================================================== */

    function addJunction() {

        if (
            !clickedLocation
        ) {

            alert(
                "Please click on the map first."
            );

            return;

        }


        if (
            junctionName.trim() === ""
        ) {

            alert(
                "Please enter a junction name."
            );

            return;

        }


        /*
         * Prevent duplicate names.
         */

        const exists =
            junctions.some(
                j =>
                    j.name.toLowerCase() ===
                    junctionName.trim().toLowerCase()
            );


        if (exists) {

            alert(
                "Junction name already exists."
            );

            return;

        }


        const newJunction = {

            id:
                Date.now(),

            name:
                junctionName.trim(),

            latitude:
                Number(
                    clickedLocation.lat
                ),

            longitude:
                Number(
                    clickedLocation.lng
                ),

            status:
                "Active",

            signal:
                "🔴 Red",

            vehicles:
                0,

            traffic:
                "🟢 Low",

            prediction:
                "🟢 Low",

            emergency:
                "None"

        };


        setJunctions(
            prev => [
                ...prev,
                newJunction
            ]
        );


        setJunctionName("");

    }


    /* =====================================================
       DELETE JUNCTION
    ===================================================== */

    function deleteJunction(
        id
    ) {

        const junction =
            junctions.find(
                j =>
                    j.id === id
            );


        if (!junction) {

            return;

        }


        /*
         * Remove roads connected
         * to this junction too.
         */

        setRoads(
            prev =>
                prev.filter(
                    road =>
                        road.from !==
                            junction.name &&
                        road.to !==
                            junction.name
                )
        );


        setJunctions(
            prev =>
                prev.filter(
                    j =>
                        j.id !== id
                )
        );


        /*
         * Clear route if deleted.
         */

        setRoute([]);

        setRouteResult(null);

        setCarRoadPath([]);

        setCarPosition(null);

    }


    /* =====================================================
       CHANGE SIGNAL
    ===================================================== */

    function changeSignal(
        id
    ) {

        setJunctions(
            prev =>
                prev.map(
                    junction => {

                        if (
                            junction.id !==
                            id
                        ) {

                            return junction;

                        }


                        let nextSignal;


                        if (
                            junction.signal ===
                            "🔴 Red"
                        ) {

                            nextSignal =
                                "🟡 Yellow";

                        }

                        else if (
                            junction.signal ===
                            "🟡 Yellow"
                        ) {

                            nextSignal =
                                "🟢 Green";

                        }

                        else {

                            nextSignal =
                                "🔴 Red";

                        }


                        return {

                            ...junction,

                            signal:
                                nextSignal

                        };

                    }
                )
        );

    }


    /* =====================================================
       CHANGE JUNCTION TRAFFIC
    ===================================================== */

    function changeTraffic(
        id
    ) {

        setJunctions(
            prev =>
                prev.map(
                    junction => {

                        if (
                            junction.id !==
                            id
                        ) {

                            return junction;

                        }


                        let nextTraffic;


                        if (
                            junction.traffic ===
                            "🟢 Low"
                        ) {

                            nextTraffic =
                                "🟡 Medium";

                        }

                        else if (
                            junction.traffic ===
                            "🟡 Medium"
                        ) {

                            nextTraffic =
                                "🔴 High";

                        }

                        else {

                            nextTraffic =
                                "🟢 Low";

                        }


                        return {

                            ...junction,

                            traffic:
                                nextTraffic

                        };

                    }
                )
        );

    }


    /* =====================================================
       DISPATCH EMERGENCY
    ===================================================== */

    function dispatchEmergency(id, type) {

    const emergencyJunction = junctions.find(
        (junction) => junction.id === id
    );

    if (!emergencyJunction) {
        return;
    }

    alert(
        `${type} dispatched to ${emergencyJunction.name}`
    );

    // Give emergency junction green signal
    setJunctions((prevJunctions) =>
        prevJunctions.map((junction) => {

            if (junction.id === id) {

                return {
                    ...junction,
                    emergency: type,
                    signal: "🟢 Green",
                    status: "Emergency Active"
                };

            }

            return junction;
        })
    );

    // Set emergency vehicle at the first junction
    const firstJunction = junctions[0];

    if (!firstJunction) {
        return;
    }

    setEmergencyVehicle({
        type: type,
        junction: emergencyJunction.name,
        latitude: firstJunction.latitude,
        longitude: firstJunction.longitude
    });

    // Start emergency vehicle movement
    startEmergencyVehicle(
        firstJunction,
        emergencyJunction,
        type
    );
}
async function startEmergencyVehicle(
    startJunction,
    destinationJunction,
    type
) {

    if (
        !startJunction ||
        !destinationJunction
    ) {
        return;
    }

    // If already at destination
    if (
        startJunction.name ===
        destinationJunction.name
    ) {

        setEmergencyVehicle((prev) => ({
            ...prev,
            latitude: destinationJunction.latitude,
            longitude: destinationJunction.longitude
        }));

        return;
    }

    // Build road graph
    const graph = buildGraph(
        junctions,
        roads
    );

    // Find shortest route
    const emergencyRoute = dijkstra(
        graph,
        startJunction.name,
        destinationJunction.name
    );

    if (
        !emergencyRoute ||
        emergencyRoute.length < 2
    ) {

        alert(
            `No emergency route available to ${destinationJunction.name}`
        );

        return;
    }

    console.log(
        "🚨 Emergency Route:",
        emergencyRoute
    );

    // Move through every junction
    for (
        let i = 0;
        i < emergencyRoute.length - 1;
        i++
    ) {

        const start = junctions.find(
            j => j.name === emergencyRoute[i]
        );

        const end = junctions.find(
            j => j.name === emergencyRoute[i + 1]
        );

        if (!start || !end) {
            continue;
        }

        await moveEmergencyBetween(
            start,
            end
        );
    }

    console.log(
        `🚨 ${type} reached ${destinationJunction.name}`
    );

    // Keep vehicle at destination
    setEmergencyVehicle((prev) => ({
        ...prev,
        latitude: destinationJunction.latitude,
        longitude: destinationJunction.longitude
    }));
}
function moveEmergencyBetween(start, end) {

    return getRoadPath(start, end)
        .catch((error) => {
            console.warn(
                `Unable to load street geometry for emergency route ${start.name} → ${end.name}; using the fallback path.`,
                error
            );
            return [
                [Number(start.latitude), Number(start.longitude)],
                [Number(end.latitude), Number(end.longitude)]
            ];
        })
        .then((path) =>
            animateAlongPath(path, ([latitude, longitude]) => {
                setEmergencyVehicle((previous) =>
                    previous
                        ? {
                              ...previous,
                              latitude,
                              longitude
                          }
                        : previous
                );
            })
        );
}

    /* =====================================================
       EMERGENCY ROUTE
    ===================================================== */

    function findEmergencyRoute(
        destination
    ) {

        if (
            !destination ||
            junctions.length < 2
        ) {

            return;

        }


        /*
         * First junction = emergency vehicle start.
         */

        const emergencyStart =
            junctions[0].name;


        if (
            emergencyStart ===
            destination
        ) {

            return;

        }


        const graph =
            buildGraph(
                junctions,
                roads
            );


        const result =
            dijkstra(
                graph,
                emergencyStart,
                destination
            );


        if (
            !result ||
            result.length < 2
        ) {

            alert(
                "❌ No route available for emergency vehicle."
            );

            return;

        }


        console.log(
            "🚨 Emergency Route:",
            result
        );


        setRoute(
            result
        );


        /*
         * Car follows emergency route too.
         */

        setCarRoadPath([]);

    }


    /* =====================================================
       ADD ROAD
    ===================================================== */

    function addRoad() {

        if (
            from === "" ||
            to === "" ||
            distance === ""
        ) {

            alert(
                "Fill all road details."
            );

            return;

        }


        if (
            from === to
        ) {

            alert(
                "Choose two different junctions."
            );

            return;

        }


        const distanceNumber =
            Number(distance);


        if (
            !Number.isFinite(
                distanceNumber
            ) ||
            distanceNumber <= 0
        ) {

            alert(
                "Enter a valid distance."
            );

            return;

        }


        /*
         * Prevent duplicate road.
         */

        const exists =
            roads.some(
                road =>
                    (
                        road.from ===
                            from &&
                        road.to ===
                            to
                    ) ||
                    (
                        road.from ===
                            to &&
                        road.to ===
                            from
                    )
            );


        if (exists) {

            alert(
                "Road already exists."
            );

            return;

        }

const newRoad = {
    id: Date.now(),
    from,
    to,
    distance: Number(distance),
    traffic: "Low",
    accident: false
};


        setRoads(
            prev => [
                ...prev,
                newRoad
            ]
        );


        setFrom("");

        setTo("");

        setDistance("");

    }


    /* =====================================================
       CHANGE ROAD TRAFFIC
    ===================================================== */

    function changeRoadTraffic(
        id
    ) {

        setRoads(
            prev =>
                prev.map(
                    road => {

                        if (
                            road.id !==
                            id
                        ) {

                            return road;

                        }


                        let nextTraffic;


                        if (
                            road.traffic ===
                            "Low"
                        ) {

                            nextTraffic =
                                "Medium";

                        }

                        else if (
                            road.traffic ===
                            "Medium"
                        ) {

                            nextTraffic =
                                "High";

                        }

                        else {

                            nextTraffic =
                                "Low";

                        }


                        return {

                            ...road,

                            traffic:
                                nextTraffic

                        };

                    }
                )
        );

    }


    /* =====================================================
       ACCIDENT
    ===================================================== */

  function simulateAccident(id) {

    setRoads((prevRoads) => {

        return prevRoads.map((road) => {

            if (road.id === id) {

                return {
                    ...road,
                    accident: true,
                    traffic: "High"
                };

            }

            return road;

        });

    });

    alert("🚨 Accident reported! Road is now blocked.");

}


  function clearAccident(id) {

    setRoads((prevRoads) => {

        return prevRoads.map((road) => {

            if (road.id === id) {

                return {
                    ...road,
                    accident: false,
                    traffic: "Low"
                };

            }

            return road;

        });

    });

    alert("✅ Accident cleared. Road is available again.");

}

    /* =====================================================
       FIND SHORTEST ROUTE
    ===================================================== */
function findRoute() {

    if (!start || !destination) {
        alert("Select Start and Destination.");
        return;
    }

    /* Check if start and destination are same */
    if (start === destination) {
        alert("Start and destination cannot be the same.");
        return;
    }

    /* --------------------------------
       BUILD ACCIDENT-AWARE GRAPH
    -------------------------------- */

    const availableRoads = roads.filter(
        road => !road.accident
    );

    console.log("🛣 Available Roads:", availableRoads);

    /* Build graph WITHOUT accident roads */

    

const graph = buildGraph(
    junctions,
    availableRoads
);

    console.log("🧠 Accident-Aware Graph:", graph);

    /* --------------------------------
       FIND SHORTEST ROUTE
    -------------------------------- */

    const result = dijkstra(
        graph,
        start,
        destination
    );

    console.log(
        "🧠 Accident-Aware Route:",
        result
    );

    /* --------------------------------
       NO ROUTE
    -------------------------------- */

    if (!result || result.length === 0) {

        setRouteResult({
            route: "No Route Found",
            distance: "-",
            time: "-",
            recommendation: {
                message:
                    "⚠️ No available route. Roads may be blocked by accidents."
            }
        });

        setRoute([]);

        return;
    }

    /* --------------------------------
       CALCULATE DISTANCE + TIME
    -------------------------------- */

    let totalDistance = 0;
    let totalTime = 0;

    for (
        let i = 0;
        i < result.length - 1;
        i++
    ) {

       const road = availableRoads.find((r) => {
            

                return (
                    (
                        r.from === result[i] &&
                        r.to === result[i + 1]
                    ) ||
                    (
                        r.from === result[i + 1] &&
                        r.to === result[i]
                    )
                );

            }
        );

        if (!road) {
            continue;
        }

        const roadDistance =
            Number(road.distance) || 0;

        totalDistance += roadDistance;

        /* -------------------------
           TRAFFIC SPEED
        ------------------------- */

        let speed = 60;

        if (road.traffic === "Low") {
            speed = 60;
        }
        else if (road.traffic === "Medium") {
            speed = 40;
        }
        else if (road.traffic === "High") {
            speed = 20;
        }

        /* -------------------------
           WEATHER EFFECT
        ------------------------- */

        if (weather === "Rain") {
            speed = speed * 0.8;
        }
        else if (weather === "Heavy Rain") {
            speed = speed * 0.6;
        }

        const roadTime =
            (roadDistance / speed) * 60;

        totalTime += roadTime;
    }

    const estimatedTime =
        Math.ceil(totalTime);

    /* --------------------------------
       AI RECOMMENDATION
    -------------------------------- */

    const aiRecommendation =
        recommendRoute(
            result,
            availableRoads
        );

    /* --------------------------------
       CHECK WHETHER ACCIDENT WAS AVOIDED
    -------------------------------- */

    const accidentExists =
        roads.some(
            road => road.accident === true
        );

    let recommendationMessage =
        aiRecommendation?.message ||
        "✅ Shortest available route selected.";

    if (accidentExists) {

        recommendationMessage =
            "⚠️ Accident detected. Alternative accident-free route selected.";

    }

    /* --------------------------------
       SHOW ROUTE
    -------------------------------- */

    setRoute(result);

    /* --------------------------------
       SHOW RESULT
    -------------------------------- */

    setRouteResult({

        route: result.join(" ➜ "),

        distance: totalDistance,

        time: estimatedTime,

        path: result,

        recommendation: {

            ...aiRecommendation,

            message: recommendationMessage

        }

    });

    console.log(
        "🚗 Selected Route:",
        result
    );

    console.log(
        "📏 Distance:",
        totalDistance,
        "km"
    );

    console.log(
        "⏱ Estimated Time:",
        estimatedTime,
        "minutes"
    );
    setTimeout(() => {
    startCar(result);
}, 300);
}
async function startCar(path) {

    if (!path || path.length < 2) {
        return;
    }

    console.log("🚗 Starting car:", path);

    for (let i = 0; i < path.length - 1; i++) {

        const startJunction = junctions.find(
            j => j.name === path[i]
        );

        const endJunction = junctions.find(
            j => j.name === path[i + 1]
        );

        if (!startJunction || !endJunction) {
            console.log(
                "Junction not found:",
                path[i],
                path[i + 1]
            );
            continue;
        }

        await moveBetween(
            startJunction,
            endJunction
        );
    }

    console.log("🚗 Car reached destination");
}


function moveBetween(start, end) {

    return getRoadPath(start, end)
        .catch((error) => {
            console.warn(
                `Unable to load street geometry for route ${start.name} → ${end.name}; using the fallback path.`,
                error
            );
            return [
                [Number(start.latitude), Number(start.longitude)],
                [Number(end.latitude), Number(end.longitude)]
            ];
        })
        .then((path) =>
            animateAlongPath(path, setCarPosition)
        );

}


    /* =====================================================
       CLEAR ALL DATA
    ===================================================== */

    function clearData() {

        stopCarAnimation();


        localStorage.removeItem(
            "junctions"
        );

        localStorage.removeItem(
            "roads"
        );


        setJunctions([]);

        setRoads([]);

        setRoute([]);

        setRouteResult(null);

        setCarRoadPath([]);

        setCarPosition(null);

        setEmergencyVehicle(null);


        alert(
            "All data cleared."
        );

    }


    /* =====================================================
       RETURN UI
    ===================================================== */

    return (

        <div className="map-page">

            <h1>
                🗺 City Map
            </h1>


            {/* =================================================
                TOP DASHBOARD
            ================================================= */}

            <div className="dashboard">

                <div className="dashboard-card">

                    <h3>
                        🚗 Total Vehicles
                    </h3>

                    <h2>
                        {totalVehicles}
                    </h2>

                </div>


                <div className="dashboard-card">

                    <h3>
                        🔴 High Traffic
                    </h3>

                    <h2>
                        {highTraffic}
                    </h2>

                </div>


                <div className="dashboard-card">

                    <h3>
                        🟢 Green Signals
                    </h3>

                    <h2>
                        {activeSignals}
                    </h2>

                </div>


                <div className="dashboard-card">

                    <h3>
                        🚑 Emergencies
                    </h3>

                    <h2>
                        {emergencies}
                    </h2>

                </div>

            </div>


            {/* =================================================
                SECOND DASHBOARD
            ================================================= */}

            <div className="dashboard">

                <div className="card">

                    <h3>
                        Junctions
                    </h3>

                    <h2>
                        {junctions.length}
                    </h2>

                </div>


                <div className="card">

                    <h3>
                        Roads
                    </h3>

                    <h2>
                        {roads.length}
                    </h2>

                </div>


                <div className="card">

                    <h3>
                        Vehicles
                    </h3>

                    <h2>
                        {totalVehicles}
                    </h2>

                </div>


                <div className="card">

                    <h3>
                        High Traffic
                    </h3>

                    <h2>
                        {highTraffic}
                    </h2>

                </div>


                <div className="card">

                    <h3>
                        Green Signals
                    </h3>

                    <h2>
                        {activeSignals}
                    </h2>

                </div>


                <div className="card">

                    <h3>
                        Emergencies
                    </h3>

                    <h2>
                        {emergencies}
                    </h2>

                </div>

            </div>


            <p className="subtitle">

                Build and manage your city's
                road network.

            </p>


            {/* =================================================
                CITY MAP
            ================================================= */}

            <CityMap

                junctions={
                    junctions
                }

                roads={
                    roads
                }

                route={
                    route
                }

                routeResult={
                    routeResult
                }

                carPosition={
                    carPosition
                }
                emergencyVehicle={emergencyVehicle}

                onRoadPathReady={
                    setCarRoadPath
                }

                onRoadGeometryReady={
                    handleRoadGeometryReady
                }

                onMapClick={
                    setClickedLocation
                }

                onMarkerClick={(
                    junction
                ) => {

                    if (
                        !selectedFrom
                    ) {

                        setSelectedFrom(
                            junction
                        );

                    }

                    else if (
                        !selectedTo
                    ) {

                        setSelectedTo(
                            junction
                        );

                    }

                    else {

                        setSelectedFrom(
                            junction
                        );

                        setSelectedTo(
                            null
                        );

                    }

                }}

            />


            {/* =================================================
                SELECTED LOCATION
            ================================================= */}

            <p>

                Selected Location:

                {clickedLocation &&
                    ` ${clickedLocation.lat},
                    ${clickedLocation.lng}`}

            </p>


            <h3>
                Selected Junctions
            </h3>


            <p>

                <b>
                    From:
                </b>{" "}

                {
                    selectedFrom
                        ? selectedFrom.name
                        : "None"
                }

            </p>


            <p>

                <b>
                    To:
                </b>{" "}

                {
                    selectedTo
                        ? selectedTo.name
                        : "None"
                }

            </p>


            <hr />


            {/* =================================================
                ADD JUNCTION
            ================================================= */}

            <input

                type="text"

                placeholder="Enter Junction Name"

                value={
                    junctionName
                }

                onChange={
                    e =>
                        setJunctionName(
                            e.target.value
                        )
                }

                className="input-box"

            />


            <button

                className="add-btn"

                onClick={
                    addJunction
                }

            >

                Add Junction

            </button>


            <hr />


            {/* =================================================
                CONNECT JUNCTIONS
            ================================================= */}

            <h2>
                Connect Junctions
            </h2>


            <select

                value={
                    from
                }

                onChange={
                    e =>
                        setFrom(
                            e.target.value
                        )
                }

            >

                <option value="">
                    Select From
                </option>


                {junctions.map(
                    j => (

                        <option
                            key={
                                j.id
                            }
                            value={
                                j.name
                            }
                        >

                            {
                                j.name
                            }

                        </option>

                    )
                )}

            </select>


            <select

                value={
                    to
                }

                onChange={
                    e =>
                        setTo(
                            e.target.value
                        )
                }

            >

                <option value="">
                    Select To
                </option>


                {junctions.map(
                    j => (

                        <option
                            key={
                                j.id
                            }
                            value={
                                j.name
                            }
                        >

                            {
                                j.name
                            }

                        </option>

                    )
                )}

            </select>


            <input

                type="number"

                placeholder="Distance (km)"

                value={
                    distance
                }

                onChange={
                    e =>
                        setDistance(
                            e.target.value
                        )
                }

            />


            <button

                className="add-btn"

                onClick={
                    addRoad
                }

            >

                Connect Road

            </button>


            <hr />


            {/* =================================================
                JUNCTIONS
            ================================================= */}

            <h2>
                Junctions
            </h2>


            <div className="junction-list">

                {junctions.map(
                    junction => (

                        <div

                            key={
                                junction.id
                            }

                            className="junction-card"

                        >

                            <h3>
                                📍{" "}
                                {
                                    junction.name
                                }
                            </h3>


                            <p>

                                <strong>
                                    ID:
                                </strong>{" "}

                                {
                                    junction.id
                                }

                            </p>


                            <p>

                                <strong>
                                    Status:
                                </strong>{" "}

                                {
                                    junction.status
                                }

                            </p>


                            <p>

                                <strong>
                                    Signal:
                                </strong>{" "}

                                {
                                    junction.signal
                                }

                            </p>


                            <p>

                                <strong>
                                    Vehicles:
                                </strong>{" "}

                                {
                                    junction.vehicles
                                }

                            </p>


                            <p>

                                <strong>
                                    Traffic:
                                </strong>{" "}

                                {
                                    junction.traffic
                                }

                            </p>


                            <p>

                                <strong>
                                    AI Prediction:
                                </strong>{" "}

                                {
                                    junction.prediction
                                }

                            </p>


                            <p>

                                <strong>
                                    Emergency:
                                </strong>{" "}

                                {
                                    junction.emergency
                                }

                            </p>


                            {junction.emergency !==
                                "None" && (

                                <p className="emergency-active">

                                    🚨 Emergency Priority Active

                                </p>

                            )}


                            <button

                                className="signal-btn"

                                onClick={() =>
                                    changeSignal(
                                        junction.id
                                    )
                                }

                            >

                                Change Signal

                            </button>


                            <button

                                className="traffic-btn"

                                onClick={() =>
                                    changeTraffic(
                                        junction.id
                                    )
                                }

                            >

                                🚗 Change Traffic

                            </button>


                            <div className="emergency-buttons">


                                <button

                                    className="ambulance-btn"

                                    onClick={() =>
                                        dispatchEmergency(
                                            junction.id,
                                            "🚑 Ambulance"
                                        )
                                    }

                                >

                                    🚑 Ambulance

                                </button>


                                <button

                                    className="fire-btn"

                                    onClick={() =>
                                        dispatchEmergency(
                                            junction.id,
                                            "🚒 Fire Truck"
                                        )
                                    }

                                >

                                    🚒 Fire

                                </button>


                                <button

                                    className="police-btn"

                                    onClick={() =>
                                        dispatchEmergency(
                                            junction.id,
                                            "🚓 Police"
                                        )
                                    }

                                >

                                    🚓 Police

                                </button>


                            </div>


                            <button

                                className="delete-btn"

                                onClick={() =>
                                    deleteJunction(
                                        junction.id
                                    )
                                }

                            >

                                🗑 Delete

                            </button>


                        </div>

                    )
                )}

            </div>


            <hr />


            {/* =================================================
                WEATHER
            ================================================= */}

            <h2>
                🛣 Shortest Route Finder
            </h2>


            <div className="weather-section">

                <h3>
                    🌦️ Weather Condition
                </h3>


                <select

                    value={
                        weather
                    }

                    onChange={
                        e =>
                            setWeather(
                                e.target.value
                            )
                    }

                >

                    <option value="Clear">
                        ☀️ Clear
                    </option>

                    <option value="Rain">
                        🌧️ Rain
                    </option>

                    <option value="Heavy Rain">
                        ⛈️ Heavy Rain
                    </option>

                </select>


                <p>

                    <strong>
                        Current Weather:
                    </strong>{" "}

                    {
                        weather
                    }

                </p>

            </div>


            {/* =================================================
                START
            ================================================= */}

            <select

                value={
                    start
                }

                onChange={
                    e =>
                        setStart(
                            e.target.value
                        )
                }

            >

                <option value="">
                    Start Junction
                </option>


                {junctions.map(
                    j => (

                        <option

                            key={
                                j.id
                            }

                            value={
                                j.name
                            }

                        >

                            {
                                j.name
                            }

                        </option>

                    )
                )}

            </select>


            {/* =================================================
                DESTINATION
            ================================================= */}

            <select

                value={
                    destination
                }

                onChange={
                    e =>
                        setDestination(
                            e.target.value
                        )
                }

            >

                <option value="">
                    Destination Junction
                </option>


                {junctions.map(
                    j => (

                        <option

                            key={
                                j.id
                            }

                            value={
                                j.name
                            }

                        >

                            {
                                j.name
                            }

                        </option>

                    )
                )}

            </select>


            <button

                className="route-btn"

                onClick={
                    findRoute
                }

            >

                Find Route

            </button>


            {/* =================================================
                EMERGENCY STATUS
            ================================================= */}

            {emergencyVehicle && (

                <div className="route-card">

                    <h3>
                        🚨 Emergency Vehicle Active
                    </h3>


                    <p>

                        <strong>
                            Vehicle:
                        </strong>{" "}

                        {
                            emergencyVehicle.type
                        }

                    </p>


                    <p>

                        <strong>
                            Junction:
                        </strong>{" "}

                        {
                            emergencyVehicle.junction
                        }

                    </p>


                    <p>

                        🟢 Signal priority
                        has been given.

                    </p>

                </div>

            )}


            {/* =================================================
                ROUTE RESULT
            ================================================= */}

            {routeResult && (

                <div className="route-card">

                    <h3>
                        🛣 Shortest Route
                    </h3>


                    <p>

                        <strong>
                            Route:
                        </strong>{" "}

                        {
                            routeResult.route
                        }

                    </p>


                    <p>

                        <strong>
                            Distance:
                        </strong>{" "}

                        {
                            routeResult.distance
                        } km

                    </p>


                    <p>

                        <strong>
                            🌦️ Weather:
                        </strong>{" "}

                        {
                            weather
                        }

                    </p>


                    <p>

                        <strong>
                            Estimated Time:
                        </strong>{" "}

                        {
                            routeResult.time
                        } minutes

                    </p>


                    {routeResult.recommendation && (

                        <p>

                            <strong>
                                🤖 AI Recommendation:
                            </strong>{" "}

                            {
                                routeResult
                                    .recommendation
                                    ?.message
                            }

                        </p>

                    )}


                    {routeResult
                        .recommendation
                        ?.alternativeRoute && (

                        <>

                            <p>

                                <strong>
                                    🔄 Alternative Route:
                                </strong>{" "}

                                {
                                    routeResult
                                        .recommendation
                                        .alternativeRoute
                                }

                            </p>


                            <p>

                                <strong>
                                    📏 Alternative Distance:
                                </strong>{" "}

                                {
                                    routeResult
                                        .recommendation
                                        .alternativeDistance
                                } km

                            </p>


                            <p>

                                <strong>
                                    ⏱ Alternative Time:
                                </strong>{" "}

                                {
                                    routeResult
                                        .recommendation
                                        .alternativeTime
                                } minutes

                            </p>

                        </>

                    )}

                </div>

            )}


            <hr />


            {/* =================================================
                ROAD NETWORK
            ================================================= */}

            <h2>
                🛣 Road Network
            </h2>


            {roads.length === 0 ? (

                <p>
                    No roads connected yet.
                </p>

            ) : (

                roads.map(
                    road => (

                        <div

                            key={
                                road.id
                            }

                            className="junction-card"

                        >

                            <p>

                                🚗{" "}

                                <strong>
                                    {
                                        road.from
                                    }
                                </strong>

                                {" ➜ "}

                                <strong>
                                    {
                                        road.to
                                    }
                                </strong>

                            </p>


                            <p>

                                <strong>
                                    Distance:
                                </strong>{" "}

                                {
                                    road.distance
                                } km

                            </p>


                            <p>

                                <strong>
                                    Traffic:
                                </strong>{" "}

                                {
                                    road.traffic
                                }

                            </p>


                            {road.accident && (

                                <p className="emergency-active">

                                    🚨 Accident Active

                                </p>

                            )}


                            <button
    className="traffic-btn"
    onClick={() => changeRoadTraffic(road.id)}
>
    🚗 Change Road Traffic
</button>

{road.accident ? (

    <button
        className="clear-btn"
        onClick={() => clearAccident(road.id)}
    >
        ✅ Clear Accident
    </button>

) : (

    <button
        className="delete-btn"
        onClick={() => simulateAccident(road.id)}
    >
        🚨 Simulate Accident
    </button>

)}
<p>
    <strong>Accident:</strong>{" "}

    {road.accident
        ? "🚨 Accident"
        : "✅ Clear"
    }

</p>


                            

                        </div>

                    )
                )

            )}


            <hr />


            {/* =================================================
                CLEAR
            ================================================= */}

            <button

                className="clear-btn"

                onClick={
                    clearData
                }

            >

                🗑 Clear All Data

            </button>


        </div>

    );

}


export default Map;