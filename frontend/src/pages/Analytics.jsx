import { useState, useEffect } from "react";

import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend
} from "chart.js";

import { Bar, Pie } from "react-chartjs-2";

import "./Analytics.css";


ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend
);


function Analytics() {

    const [junctions, setJunctions] = useState([]);
    const [roads, setRoads] = useState([]);


    /* LOAD DATA */

    useEffect(() => {

        function loadData() {

            const savedJunctions =
                JSON.parse(
                    localStorage.getItem("junctions")
                ) || [];

            const savedRoads =
                JSON.parse(
                    localStorage.getItem("roads")
                ) || [];

            setJunctions(savedJunctions);
            setRoads(savedRoads);

        }

        loadData();

        const interval = setInterval(
            loadData,
            2000
        );

        return () => clearInterval(interval);

    }, []);


    /* TRAFFIC */

    const low = junctions.filter(
        j => j.traffic === "🟢 Low"
    ).length;

    const medium = junctions.filter(
        j => j.traffic === "🟡 Medium"
    ).length;

    const high = junctions.filter(
        j => j.traffic === "🔴 High"
    ).length;


    /* AI PREDICTION */

    const predictedLow = junctions.filter(
        j => j.prediction === "🟢 Low"
    ).length;

    const predictedMedium = junctions.filter(
        j => j.prediction === "🟡 Medium"
    ).length;

    const predictedHigh = junctions.filter(
        j => j.prediction === "🔴 High"
    ).length;


    /* SIGNALS */

    const green = junctions.filter(
        j => j.signal === "🟢 Green"
    ).length;

    const yellow = junctions.filter(
        j => j.signal === "🟡 Yellow"
    ).length;

    const red = junctions.filter(
        j => j.signal === "🔴 Red"
    ).length;


    /* VEHICLES */

    const totalVehicles =
        junctions.reduce(
            (sum, j) =>
                sum + (Number(j.vehicles) || 0),
            0
        );


    /* EMERGENCIES */

    const emergencies =
        junctions.filter(
            j =>
                j.emergency &&
                j.emergency !== "None"
        ).length;


    /* ACCIDENTS */

    const accidents =
        roads.filter(
            road => road.accident
        ).length;


    /* TRAFFIC BAR */

    const trafficData = {

        labels: [
            "Low",
            "Medium",
            "High"
        ],

        datasets: [
            {
                label: "Number of Junctions",

                data: [
                    low,
                    medium,
                    high
                ],

                backgroundColor: [
                    "green",
                    "orange",
                    "red"
                ],

                borderWidth: 1
            }
        ]

    };


    /* AI PREDICTION BAR */

    const predictionData = {

        labels: [
            "Low",
            "Medium",
            "High"
        ],

        datasets: [
            {
                label: "AI Predicted Traffic",

                data: [
                    predictedLow,
                    predictedMedium,
                    predictedHigh
                ],

                backgroundColor: [
                    "green",
                    "orange",
                    "red"
                ],

                borderWidth: 1
            }
        ]

    };


    /* SIGNAL PIE */

    const signalData = {

        labels: [
            "Green",
            "Yellow",
            "Red"
        ],

        datasets: [
            {
                data: [
                    green,
                    yellow,
                    red
                ],

                backgroundColor: [
                    "green",
                    "gold",
                    "red"
                ],

                borderWidth: 1
            }
        ]

    };


    return (

        <div className="analytics-page">

            <h1>
                📊 Traffic Analytics
            </h1>

            <p className="analytics-subtitle">
                Real-time analysis of your smart traffic network.
            </p>


            {/* =========================
                STATISTICS
            ========================= */}

            <div className="analytics-stats">


                <div className="analytics-card">

                    <h3>
                        📍 Junctions
                    </h3>

                    <h2>
                        {junctions.length}
                    </h2>

                </div>


                <div className="analytics-card">

                    <h3>
                        🛣️ Roads
                    </h3>

                    <h2>
                        {roads.length}
                    </h2>

                </div>


                <div className="analytics-card">

                    <h3>
                        🚗 Vehicles
                    </h3>

                    <h2>
                        {totalVehicles}
                    </h2>

                </div>


                <div className="analytics-card high">

                    <h3>
                        🔴 High Traffic
                    </h3>

                    <h2>
                        {high}
                    </h2>

                </div>


                <div className="analytics-card medium">

                    <h3>
                        🟡 Medium Traffic
                    </h3>

                    <h2>
                        {medium}
                    </h2>

                </div>


                {/* NEW LOW TRAFFIC CARD */}

                <div className="analytics-card low">

                    <h3>
                        🟢 Low Traffic
                    </h3>

                    <h2>
                        {low}
                    </h2>

                </div>


                <div className="analytics-card emergency">

                    <h3>
                        🚑 Emergencies
                    </h3>

                    <h2>
                        {emergencies}
                    </h2>

                </div>


                {/* NEW ACCIDENT CARD */}

                <div className="analytics-card accident">

                    <h3>
                        🚨 Accidents
                    </h3>

                    <h2>
                        {accidents}
                    </h2>

                </div>

            </div>


            {/* =========================
                CHARTS
            ========================= */}

            <div className="charts-container">


                {/* AI PREDICTION */}

                <div className="chart-card">

                    <h2>
                        🤖 AI Traffic Prediction
                    </h2>

                    <Bar
                        data={predictionData}
                        options={{
                            responsive: true,
                            maintainAspectRatio: false
                        }}
                    />

                </div>


                {/* TRAFFIC */}

                <div className="chart-card">

                    <h2>
                        📊 Traffic Distribution
                    </h2>

                    <Bar
                        data={trafficData}
                        options={{
                            responsive: true,
                            maintainAspectRatio: false
                        }}
                    />

                </div>


                {/* SIGNAL */}

                <div className="chart-card pie-chart">

                    <h2>
                        🚦 Signal Distribution
                    </h2>

                    <Pie
                        data={signalData}
                        options={{
                            responsive: true,
                            maintainAspectRatio: false
                        }}
                    />

                </div>

            </div>


            {/* =========================
                TRAFFIC SUMMARY
            ========================= */}

            <div className="analytics-summary">

                <h2>
                    📋 Traffic Summary
                </h2>

                <p>
                    🟢 Low Traffic Junctions:
                    <strong> {low}</strong>
                </p>

                <p>
                    🟡 Medium Traffic Junctions:
                    <strong> {medium}</strong>
                </p>

                <p>
                    🔴 High Traffic Junctions:
                    <strong> {high}</strong>
                </p>

                <p>
                    🚗 Total Vehicles:
                    <strong> {totalVehicles}</strong>
                </p>

                <p>
                    🚑 Active Emergencies:
                    <strong> {emergencies}</strong>
                </p>

                <p>
                    🚨 Active Accidents:
                    <strong> {accidents}</strong>
                </p>

            </div>


            {/* =========================
                AI PREDICTION SUMMARY
            ========================= */}

            <div className="analytics-summary">

                <h2>
                    🤖 AI Prediction Summary
                </h2>

                <p>
                    🟢 Predicted Low Traffic:
                    <strong> {predictedLow}</strong>
                </p>

                <p>
                    🟡 Predicted Medium Traffic:
                    <strong> {predictedMedium}</strong>
                </p>

                <p>
                    🔴 Predicted High Traffic:
                    <strong> {predictedHigh}</strong>
                </p>

            </div>


            {/* =========================
                SIGNAL SUMMARY
            ========================= */}

            <div className="analytics-summary">

                <h2>
                    🚦 Signal Summary
                </h2>

                <p>
                    🟢 Green Signals:
                    <strong> {green}</strong>
                </p>

                <p>
                    🟡 Yellow Signals:
                    <strong> {yellow}</strong>
                </p>

                <p>
                    🔴 Red Signals:
                    <strong> {red}</strong>
                </p>

            </div>


        </div>

    );

}


export default Analytics;