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

    useEffect(() => {

        function loadData() {

            const data =
                JSON.parse(localStorage.getItem("junctions")) || [];

            setJunctions(data);

        }

        loadData();

        const interval = setInterval(loadData, 5000);

        return () => clearInterval(interval);

    }, []);

    const low = junctions.filter(
        j => j.traffic === "🟢 Low"
    ).length;

    const medium = junctions.filter(
        j => j.traffic === "🟡 Medium"
    ).length;

    const high = junctions.filter(
        j => j.traffic === "🔴 High"
    ).length;

    const green = junctions.filter(
        j => j.signal === "🟢 Green"
    ).length;

    const yellow = junctions.filter(
        j => j.signal === "🟡 Yellow"
    ).length;

    const red = junctions.filter(
        j => j.signal === "🔴 Red"
    ).length;

    const barData = {
        labels: ["Low", "Medium", "High"],
        datasets: [
            {
                label: "Traffic",
                data: [low, medium, high],
                backgroundColor: [
                    "green",
                    "orange",
                    "red"
                ]
            }
        ]
    };

    const pieData = {
        labels: ["Green", "Yellow", "Red"],
        datasets: [
            {
                data: [green, yellow, red],
                backgroundColor: [
                    "green",
                    "gold",
                    "red"
                ]
            }
        ]
    };

    return (

        <div>

            <h1>📊 Live Traffic Analytics</h1>

            <div style={{width:"700px",margin:"30px auto"}}>
                <Bar data={barData}/>
            </div>

            <div style={{width:"450px",margin:"40px auto"}}>
                <Pie data={pieData}/>
            </div>

        </div>

    );

}

export default Analytics;