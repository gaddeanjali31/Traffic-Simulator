function Dashboard({ predictedHigh = 0 }) {
    return (
        <div>

            <h2>📊 Dashboard</h2>

            <div className="card">
                <h3>🤖 Predicted High Traffic</h3>
                <h2>{predictedHigh}</h2>
            </div>

        </div>
    );
}

export default Dashboard;