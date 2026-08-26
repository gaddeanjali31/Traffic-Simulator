import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./Dashboard.css";

function Dashboard() {

    const [junctions, setJunctions] = useState([]);
    const [roads, setRoads] = useState([]);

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


    const totalVehicles =
        junctions.reduce(
            (sum, junction) =>
                sum + (Number(junction.vehicles) || 0),
            0
        );


    const highTraffic =
        junctions.filter(
            junction =>
                junction.traffic === "🔴 High"
        ).length;


    const greenSignals =
        junctions.filter(
            junction =>
                junction.signal === "🟢 Green"
        ).length;


    const emergencies =
        junctions.filter(
            junction =>
                junction.emergency &&
                junction.emergency !== "None"
        ).length;


    return (

        <div className="dashboard-page">

            <h1>📊 Traffic Dashboard</h1>

            <p className="dashboard-subtitle">
                Real-time overview of your smart traffic system.
            </p>


            <div className="dashboard-grid">


                <Link
                    to="/map"
                    className="dashboard-card"
                >

                    <div className="dashboard-icon">
                        📍
                    </div>

                    <div>

                        <h3>Junctions</h3>

                        <h2>
                            {junctions.length}
                        </h2>

                        <span>
                            View junctions →
                        </span>

                    </div>

                </Link>


                <Link
                    to="/map"
                    className="dashboard-card"
                >

                    <div className="dashboard-icon">
                        🛣️
                    </div>

                    <div>

                        <h3>Roads</h3>

                        <h2>
                            {roads.length}
                        </h2>

                        <span>
                            View road network →
                        </span>

                    </div>

                </Link>


                <Link
                    to="/analytics"
                    className="dashboard-card"
                >

                    <div className="dashboard-icon">
                        🚗
                    </div>

                    <div>

                        <h3>Total Vehicles</h3>

                        <h2>
                            {totalVehicles}
                        </h2>

                        <span>
                            View analytics →
                        </span>

                    </div>

                </Link>


                <Link
                    to="/analytics"
                    className="dashboard-card high"
                >

                    <div className="dashboard-icon">
                        🔴
                    </div>

                    <div>

                        <h3>High Traffic</h3>

                        <h2>
                            {highTraffic}
                        </h2>

                        <span>
                            View traffic →
                        </span>

                    </div>

                </Link>


                <Link
                    to="/map"
                    className="dashboard-card green"
                >

                    <div className="dashboard-icon">
                        🟢
                    </div>

                    <div>

                        <h3>Green Signals</h3>

                        <h2>
                            {greenSignals}
                        </h2>

                        <span>
                            Manage signals →
                        </span>

                    </div>

                </Link>


                <Link
                    to="/map"
                    className="dashboard-card emergency"
                >

                    <div className="dashboard-icon">
                        🚑
                    </div>

                    <div>

                        <h3>Emergencies</h3>

                        <h2>
                            {emergencies}
                        </h2>

                        <span>
                            Manage emergencies →
                        </span>

                    </div>

                </Link>

            </div>


            <div className="dashboard-summary">

                <h2>
                    📡 System Summary
                </h2>

                <p>
                    The dashboard is connected to the
                    traffic simulator and automatically
                    reads the latest data.
                </p>

                <div className="summary-status">

                    <span>
                        🚦 Traffic Engine
                    </span>

                    <strong>
                        ● Active
                    </strong>

                </div>

                <div className="summary-status">

                    <span>
                        🤖 AI Prediction
                    </span>

                    <strong>
                        ● Active
                    </strong>

                </div>

                <div className="summary-status">

                    <span>
                        🧭 Route Engine
                    </span>

                    <strong>
                        ● Dijkstra
                    </strong>

                </div>

            </div>

        </div>

    );

}

export default Dashboard;