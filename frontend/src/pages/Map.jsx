import CityMap from "../components/CityMap";
import { useState, useEffect } from "react";
import "./Map.css";
import {dijkstra} from "../utils/dijkstra";
import {buildGraph} from "../utils/graph";
import { updateSignals } from "../utils/aiSignal";
import { predictTraffic } from "../utils/predictTraffic";
import { recommendRoute } from "../utils/recommendRoute";


function Map() {
    const [route,setRoute]=useState([]);
    const [carPosition, setCarPosition] = useState(null);
    const [emergencyVehicle, setEmergencyVehicle] = useState(null);
    // Map Click Location
    const [clickedLocation, setClickedLocation] = useState(null);

    // Marker Selection
    const [selectedFrom, setSelectedFrom] = useState(null);
    const [selectedTo, setSelectedTo] = useState(null);

    // Junction
    const [junctionName, setJunctionName] = useState("");
    const [junctions, setJunctions] = useState([]);

    // Roads
    const [from, setFrom] = useState("");
    const [to, setTo] = useState("");
    const [distance, setDistance] = useState("");
    const [roads, setRoads] = useState([]);

    // Route Finder
    const [start, setStart] = useState("");
    const [destination, setDestination] = useState("");
    const [routeResult, setRouteResult] = useState(null);
    const [recommendation, setRecommendation] = useState(null);

    // Load Junctions
    useEffect(() => {

        const savedJunctions =
            localStorage.getItem("junctions");

        if (savedJunctions) {
            setJunctions(
                JSON.parse(savedJunctions)
            );
        }

    }, []);

    // Save Junctions
    useEffect(() => {

        localStorage.setItem(
            "junctions",
            JSON.stringify(junctions)
        );

    }, [junctions]);

    // Load Roads
    useEffect(() => {

        const savedRoads =
            localStorage.getItem("roads");

        if (savedRoads) {
            setRoads(
                JSON.parse(savedRoads)
            );
        }

    }, []);

    // Save Roads
useEffect(() => {

    localStorage.setItem(
        "roads",
        JSON.stringify(roads)
    );

}, [roads]);


// Automatic Traffic Simulation
useEffect(() => {

    const interval = setInterval(() => {

        setJunctions((prevJunctions) => {

            const updated = prevJunctions.map((junction) => {

                const randomVehicles =
                    Math.floor(Math.random() * 100);

                let traffic = "🟢 Low";

                if (randomVehicles >= 70)
                    traffic = "🔴 High";
                else if (randomVehicles >= 40)
                    traffic = "🟡 Medium";

                let prediction = "🟢 Low";

if (randomVehicles >= 70)
    prediction = "🔴 High";
else if (randomVehicles >= 40)
    prediction = "🟡 Medium";

return {
    ...junction,
    vehicles: randomVehicles,
    traffic,
    prediction
};
            });

            const predicted = predictTraffic(updated);

return updateSignals(predicted);

        });

    }, 5000);

    return () => clearInterval(interval);

}, []);


const totalVehicles = junctions.reduce(
    (sum, j) => sum + j.vehicles,
    0
);

const highTraffic = junctions.filter(
    j => j.traffic === "🔴 High"
).length;

const activeSignals = junctions.filter(
    j => j.signal === "🟢 Green"
).length;

const emergencies = junctions.filter(
    j => j.emergency !== "None"
).length;
const predictedHigh = junctions.filter(
    j => j.prediction === "🔴 High"
).length;


    function addJunction() {
        if (!clickedLocation) {
    alert("Please click on the map first.");
    return;
}

        if (junctionName.trim() === "") {
            alert("Please enter a junction name.");
            return;
        }

       const newJunction = {
    id: Date.now(),
    name: junctionName,
    latitude: clickedLocation.lat,
longitude: clickedLocation.lng,

    
    status: "Active",
    signal: "🔴 Red",
    vehicles: 0,
    traffic: "🟢 Low",
    emergency: "None"
};

        setJunctions([...junctions, newJunction]);
        setJunctionName("");
    }

    function deleteJunction(id) {
        setJunctions(junctions.filter((j) => j.id !== id));
    }
    function changeSignal(id) {

    setJunctions(

        junctions.map((junction) => {

            if (junction.id === id) {

                let nextSignal = "";

                if (junction.signal === "🔴 Red")
                    nextSignal = "🟡 Yellow";

                else if (junction.signal === "🟡 Yellow")
                    nextSignal = "🟢 Green";

                else
                    nextSignal = "🔴 Red";

                return {
                    ...junction,
                    signal: nextSignal
                };
            }

            return junction;

        })

    );

}
function addTraffic(id) {

    setJunctions(

        junctions.map((junction) => {

            if (junction.id === id) {

                let vehicles = junction.vehicles + 20;

                let traffic = "Low";

                if (vehicles >= 60)
                    traffic = "High";
                else if (vehicles >= 30)
                    traffic = "Medium";

                return {
                    ...junction,
                    vehicles,
                    traffic
                };
            }

            return junction;

        })

    );

}
function dispatchEmergency(id, type) {

    const junction = junctions.find(
        (j) => j.id === id
    );

    if (!junction) {
        return;
    }

    setJunctions(

        junctions.map((j) => {

            if (j.id === id) {

                return {
                    ...j,
                    emergency: type,
                    signal: "🟢 Green"
                };

            }

            return j;

        })

    );

    setEmergencyVehicle({
        type: type,
        junction: junction.name
    });

}

function findRoute() {

    if (!start || !destination) {
        alert("Select Start and Destination.");
        return;
    }

    const graph = buildGraph(junctions, roads);

    const result = dijkstra(
        graph,
        start,
        destination
    );

    if (result.length === 0) {

        setRouteResult({
            route: "No Route Found",
            distance: "-",
            time: "-"
        });

        setRoute([]);

        return;
    }

    let totalDistance = 0;
    let totalTime = 0;

    // Calculate distance and time
    for (let i = 0; i < result.length - 1; i++) {

        const road = roads.find((r) => {

            return (
                (r.from === result[i] &&
                 r.to === result[i + 1]) ||

                (r.from === result[i + 1] &&
                 r.to === result[i])
            );

        });

        if (!road) {
            continue;
        }

        const roadDistance = Number(road.distance);

        totalDistance += roadDistance;

        let speed = 30;

        if (road.traffic === "Low") {
            speed = 30;
        }
        else if (road.traffic === "Medium") {
            speed = 20;
        }
        else if (road.traffic === "High") {
            speed = 10;
        }

        const roadTime =
            (roadDistance / speed) * 60;

        totalTime += roadTime;

        console.log(
            "Road:",
            road.from,
            "→",
            road.to,
            "| Distance:",
            roadDistance,
            "km",
            "| Traffic:",
            road.traffic,
            "| Speed:",
            speed,
            "km/h",
            "| Time:",
            roadTime,
            "minutes"
        );
    }

    const estimatedTime = Math.ceil(totalTime);

    // AI Recommendation
    const aiRecommendation = recommendRoute(
        result,
        roads
    );

    console.log("Selected Route:", result);
    console.log("Total Distance:", totalDistance);
    console.log("Estimated Time:", estimatedTime);
    console.log("AI Recommendation:", aiRecommendation);

    // Show route on map
    setRoute(result);

    // Show result on screen
   setRouteResult({
    route: result.join(" ➜ "),
    distance: totalDistance,
    time: estimatedTime,
    path: result,
    recommendation: aiRecommendation
});

    // Start car animation
    setTimeout(() => {

        startCar(result);

    }, 300);
}


async function startCar(path) {

    if (!path || path.length < 2) {
        return;
    }

    for (let i = 0; i < path.length - 1; i++) {

        const startJunction = junctions.find(
            j => j.name === path[i]
        );

        const endJunction = junctions.find(
            j => j.name === path[i + 1]
        );

        if (!startJunction || !endJunction) {
            continue;
        }

        await moveBetween(
            startJunction,
            endJunction
        );
    }
}
function moveBetween(start, end) {

    return new Promise((resolve) => {

        let step = 0;
        const totalSteps = 150;

        const interval = setInterval(() => {

            const lat =
                start.latitude +
                ((end.latitude - start.latitude) * step) /
                totalSteps;

            const lng =
                start.longitude +
                ((end.longitude - start.longitude) * step) /
                totalSteps;

            setCarPosition([lat, lng]);

            step++;

            if (step > totalSteps) {

                clearInterval(interval);
                resolve();

            }

        }, 20);

    });

}

function changeTraffic(id) {

    setJunctions(

        junctions.map((junction) => {

            if (junction.id === id) {

                let nextTraffic = "";

                if (junction.traffic === "🟢 Low")
                    nextTraffic = "🟡 Medium";

                else if (junction.traffic === "🟡 Medium")
                    nextTraffic = "🔴 High";

                else
                    nextTraffic = "🟢 Low";

                return {
                    ...junction,
                    traffic: nextTraffic
                };
            }

            return junction;

        })

    );

}

    function addRoad() {

        if (from === "" || to === "" || distance === "") {
            alert("Fill all road details.");
            return;
        }

        if (from === to) {
            alert("Choose two different junctions.");
            return;
        }

       const newRoad = {
    id: Date.now(),
    from,
    to,
    distance,
    traffic: "Low"
};

        setRoads([...roads, newRoad]);

        setFrom("");
        setTo("");
        setDistance("");
    }
    function changeRoadTraffic(id) {

    setRoads(

        roads.map((road) => {

            if (road.id === id) {

                let nextTraffic = "";

                if (road.traffic === "Low")
                    nextTraffic = "Medium";

                else if (road.traffic === "Medium")
                    nextTraffic = "High";

                else
                    nextTraffic = "Low";

                return {
                    ...road,
                    traffic: nextTraffic
                };
            }

            return road;

        })

    );

}
    function clearData() {

    localStorage.removeItem("junctions");
    localStorage.removeItem("roads");

    setJunctions([]);
    setRoads([]);

    alert("All data cleared.");

}

    return (

        <div className="map-page">

            <h1>🗺 City Map</h1>
            <div className="dashboard">

    <div className="dashboard-card">
        <h3>🚗 Total Vehicles</h3>
        <h2>{totalVehicles}</h2>
    </div>

    <div className="dashboard-card">
        <h3>🔴 High Traffic</h3>
        <h2>{highTraffic}</h2>
    </div>

    <div className="dashboard-card">
        <h3>🟢 Green Signals</h3>
        <h2>{activeSignals}</h2>
    </div>

    <div className="dashboard-card">
        <h3>🚑 Emergencies</h3>
        <h2>{emergencies}</h2>
    </div>

</div>
            <div className="dashboard">

    <div className="card">
        <h3>Junctions</h3>
        <h2>{junctions.length}</h2>
    </div>

    <div className="card">
        <h3>Roads</h3>
        <h2>{roads.length}</h2>
    </div>

    <div className="card">
        <h3>Vehicles</h3>
        <h2>{totalVehicles}</h2>
    </div>

    <div className="card">
        <h3>High Traffic</h3>
        <h2>{highTraffic}</h2>
    </div>

    <div className="card">
        <h3>Green Signals</h3>
        <h2>{activeSignals}</h2>
    </div>

    <div className="card">
        <h3>Emergencies</h3>
        <h2>{emergencies}</h2>
    </div>

</div>

            <p className="subtitle">
                Build and manage your city's road network.
            </p>
      <CityMap
    junctions={junctions}
    roads={roads}
    route={route}
    routeResult={routeResult}
     carPosition={carPosition}
    onMapClick={setClickedLocation}
    onMarkerClick={(junction) => {

    if (!selectedFrom) {
        setSelectedFrom(junction);
    }
    else if (!selectedTo) {
        setSelectedTo(junction);
    }
    else {
        setSelectedFrom(junction);
        setSelectedTo(null);
    }

}}
/>


<p>
    Selected Location:
    {
        clickedLocation &&
        `${clickedLocation.lat}, ${clickedLocation.lng}`
    }
</p>
<h3>Selected Junctions</h3>

<p>
<b>From:</b> {selectedFrom ? selectedFrom.name : "None"}
</p>

<p>
<b>To:</b> {selectedTo ? selectedTo.name : "None"}
</p>

<hr />

            <input
                type="text"
                placeholder="Enter Junction Name"
                value={junctionName}
                onChange={(e) => setJunctionName(e.target.value)}
                className="input-box"
            />

            <button
                className="add-btn"
                onClick={addJunction}
            >
                Add Junction
            </button>

            <hr />

            <h2>Connect Junctions</h2>

            <select
                value={from}
                onChange={(e) => setFrom(e.target.value)}
            >
                <option value="">Select From</option>

                {junctions.map((j) => (
                    <option key={j.id} value={j.name}>
                        {j.name}
                    </option>
                ))}

            </select>

            <select
                value={to}
                onChange={(e) => setTo(e.target.value)}
            >
                <option value="">Select To</option>

                {junctions.map((j) => (
                    <option key={j.id} value={j.name}>
                        {j.name}
                    </option>
                ))}

            </select>

            <input
                type="number"
                placeholder="Distance (km)"
                value={distance}
                onChange={(e) => setDistance(e.target.value)}
            />

            <button
                className="add-btn"
                onClick={addRoad}
            >
                Connect Road
            </button>

            <hr />

            <h2>Junctions</h2>

            <div className="junction-list">

                {junctions.map((junction) => (

                    <div
                        key={junction.id}
                        className="junction-card"
                    >

                        <h3>📍 {junction.name}</h3>

                        <p><strong>ID:</strong> {junction.id}</p>

<p><strong>Status:</strong> {junction.status}</p>

<p><strong>Signal:</strong> {junction.signal}</p>

<p><strong>Vehicles:</strong> {junction.vehicles}</p>

<p><strong>Traffic:</strong> {junction.traffic}</p>
<p>
    <strong>Prediction:</strong> {junction.prediction}
</p>
<p>
<strong>AI Prediction:</strong> {junction.prediction}
</p>
<p>
    <strong>Emergency:</strong> {junction.emergency}
</p>
{junction.emergency !== "None" && (

    <p className="emergency-active">
        🚨 Emergency Priority Active
    </p>

)}
<button
    className="signal-btn"
    onClick={() => changeSignal(junction.id)}
>
    Change Signal
</button>
<button
    className="traffic-btn"
    onClick={() => changeTraffic(junction.id)}
>
    🚗 Change Traffic
</button>
<div className="emergency-buttons">

<button
className="ambulance-btn"
onClick={() => dispatchEmergency(junction.id,"🚑 Ambulance")}
>
🚑 Ambulance
</button>

<button
className="fire-btn"
onClick={() => dispatchEmergency(junction.id,"🚒 Fire Truck")}
>
🚒 Fire
</button>

<button
className="police-btn"
onClick={() => dispatchEmergency(junction.id,"🚓 Police")}
>
🚓 Police
</button>

</div>

                        <button
                            className="delete-btn"
                            onClick={() => deleteJunction(junction.id)}
                        >
                            🗑 Delete
                        </button>

                    </div>

                ))}

            </div>

            <hr />

            <h2>Road Network</h2>
            <hr />
<h2>🛣 Shortest Route Finder</h2>

<select
    value={start}
    onChange={(e) => setStart(e.target.value)}
>
    <option value="">Start Junction</option>

    {junctions.map((j) => (
        <option key={j.id} value={j.name}>
            {j.name}
        </option>
    ))}
</select>

<select
    value={destination}
    onChange={(e) => setDestination(e.target.value)}
>
    <option value="">Destination Junction</option>

    {junctions.map((j) => (
        <option key={j.id} value={j.name}>
            {j.name}
        </option>
    ))}
</select>

<button
    className="route-btn"
    onClick={findRoute}
>
    Find Route
</button>
{emergencyVehicle && (

    <div className="route-card">

        <h3>🚨 Emergency Vehicle Active</h3>

        <p>
            <strong>Vehicle:</strong>{" "}
            {emergencyVehicle.type}
        </p>

        <p>
            <strong>Junction:</strong>{" "}
            {emergencyVehicle.junction}
        </p>

        <p>
            🟢 Signal priority has been given.
        </p>

    </div>

)}

{/* ROUTE RESULT */}

{routeResult && (
    <div className="route-card">

        <h3>🛣 Shortest Route</h3>

        <p>
            <strong>Route:</strong>{" "}
            {routeResult.route}
        </p>

        <p>
            <strong>Distance:</strong>{" "}
            {routeResult.distance} km
        </p>

        <p>
            <strong>Estimated Time:</strong>{" "}
            {routeResult.time} minutes
        </p>

        <p>
    <strong>🤖 AI Recommendation:</strong>{" "}
    {routeResult.recommendation?.message}
</p>

{routeResult.recommendation?.alternativeRoute && (
    <div className="alternative-route">

        <p>
            <strong>🔄 Alternative Route:</strong>{" "}
            {routeResult.recommendation.alternativeRoute}
        </p>

        <p>
            <strong>📏 Alternative Distance:</strong>{" "}
            {routeResult.recommendation.alternativeDistance} km
        </p>

        <p>
            <strong>⏱ Alternative Time:</strong>{" "}
            {routeResult.recommendation.alternativeTime} minutes
        </p>

    </div>
)}

    </div>
)}

<hr />

<h2>🛣 Road Network</h2>

{roads.length === 0 ? (

    <p>No roads connected yet.</p>

) : (

    roads.map((road) => (

        <div
            key={road.id}
            className="junction-card"
        >

            <p>
                🚗 <strong>{road.from}</strong>
                {" ➜ "}
                <strong>{road.to}</strong>
            </p>

            <p>
                <strong>Distance:</strong>{" "}
                {road.distance} km
            </p>

            <p>
                <strong>Traffic:</strong>{" "}
                {road.traffic}
            </p>

            <button
                className="traffic-btn"
                onClick={() => changeRoadTraffic(road.id)}
            >
                🚗 Change Road Traffic
            </button>

        </div>

    ))

)}

<hr />

<button
    className="clear-btn"
    onClick={clearData}
>
    🗑 Clear All Data
</button>

</div>

);
}

export default Map;