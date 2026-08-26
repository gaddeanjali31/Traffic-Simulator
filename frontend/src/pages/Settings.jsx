import { useState } from "react";
import "./Settings.css";

function Settings() {

    const [simulation, setSimulation] = useState(true);
    const [aiPrediction, setAiPrediction] = useState(true);
    const [autoTraffic, setAutoTraffic] = useState(true);

    function clearData() {

        const confirmClear = window.confirm(
            "Are you sure you want to delete all junctions and roads?"
        );

        if (!confirmClear) {
            return;
        }

        localStorage.removeItem("junctions");
        localStorage.removeItem("roads");

        alert("All traffic data has been cleared.");

    }

    function resetSettings() {

        setSimulation(true);
        setAiPrediction(true);
        setAutoTraffic(true);

        alert("Settings have been reset.");

    }

    return (

        <div className="settings-page">

            <h1>⚙️ Settings</h1>

            <p className="settings-subtitle">
                Configure your smart traffic simulation system.
            </p>


            {/* TRAFFIC SETTINGS */}

            <div className="settings-section">

                <h2>🚦 Traffic Simulation</h2>

                <div className="setting-row">

                    <div>
                        <h3>Traffic Simulation</h3>

                        <p>
                            Automatically update traffic conditions
                            at junctions.
                        </p>
                    </div>

                    <button
                        className={
                            simulation
                                ? "toggle active"
                                : "toggle"
                        }
                        onClick={() =>
                            setSimulation(!simulation)
                        }
                    >
                        {simulation ? "ON" : "OFF"}
                    </button>

                </div>


                <div className="setting-row">

                    <div>
                        <h3>Automatic Traffic</h3>

                        <p>
                            Generate changing traffic levels
                            automatically.
                        </p>
                    </div>

                    <button
                        className={
                            autoTraffic
                                ? "toggle active"
                                : "toggle"
                        }
                        onClick={() =>
                            setAutoTraffic(!autoTraffic)
                        }
                    >
                        {autoTraffic ? "ON" : "OFF"}
                    </button>

                </div>

            </div>


            {/* AI SETTINGS */}

            <div className="settings-section">

                <h2>🤖 AI Settings</h2>

                <div className="setting-row">

                    <div>

                        <h3>AI Traffic Prediction</h3>

                        <p>
                            Predict future traffic conditions
                            using the AI module.
                        </p>

                    </div>

                    <button
                        className={
                            aiPrediction
                                ? "toggle active"
                                : "toggle"
                        }
                        onClick={() =>
                            setAiPrediction(!aiPrediction)
                        }
                    >
                        {aiPrediction ? "ON" : "OFF"}
                    </button>

                </div>

            </div>


            {/* SYSTEM STATUS */}

            <div className="settings-section">

                <h2>📡 System Status</h2>

                <div className="status-item">

                    <span>
                        Traffic Engine
                    </span>

                    <strong className="status-online">
                        ● Running
                    </strong>

                </div>


                <div className="status-item">

                    <span>
                        AI Engine
                    </span>

                    <strong className="status-online">
                        ● Active
                    </strong>

                </div>


                <div className="status-item">

                    <span>
                        Route Engine
                    </span>

                    <strong className="status-online">
                        ● Dijkstra
                    </strong>

                </div>


                <div className="status-item">

                    <span>
                        Storage
                    </span>

                    <strong className="status-online">
                        ● LocalStorage
                    </strong>

                </div>

            </div>


            {/* DATA MANAGEMENT */}

            <div className="settings-section danger-section">

                <h2>🗑️ Data Management</h2>

                <p>
                    Clearing the data will remove all junctions
                    and roads created in the simulator.
                </p>

                <button
                    className="clear-data-btn"
                    onClick={clearData}
                >
                    🗑️ Clear All Traffic Data
                </button>

            </div>


            {/* RESET */}

            <div className="settings-section">

                <h2>🔄 Reset</h2>

                <p>
                    Restore all settings to their default values.
                </p>

                <button
                    className="reset-btn"
                    onClick={resetSettings}
                >
                    🔄 Reset Settings
                </button>

            </div>

        </div>

    );

}

export default Settings;