import { Link } from "react-router-dom";
import "./Home.css";

function Home() {

    return (

        <div className="home-page">

            {/* HERO */}

            <section className="hero">

                <div className="hero-content">

                    <h1>
                        🚦 Smart Traffic Simulator
                    </h1>

                    <h2>
                        AI-Powered Traffic Management System
                    </h2>

                    <p>
                        Simulate city traffic, analyze congestion,
                        find shortest routes, predict traffic
                        conditions and manage emergency vehicles.
                    </p>

                    <div className="hero-buttons">

                        <Link
                            to="/dashboard"
                            className="primary-btn"
                        >
                            🚀 Open Dashboard
                        </Link>

                        <Link
                            to="/map"
                            className="secondary-btn"
                        >
                            🗺️ Explore City Map
                        </Link>

                    </div>

                </div>

            </section>


            {/* QUICK ACCESS */}

            <section className="quick-access">

                <h2>
                    🚀 Quick Access
                </h2>

                <div className="quick-grid">

                    <Link
                        to="/dashboard"
                        className="quick-card"
                    >
                        <span>📊</span>
                        <h3>Dashboard</h3>
                        <p>View the complete system overview.</p>
                    </Link>


                    <Link
                        to="/map"
                        className="quick-card"
                    >
                        <span>🗺️</span>
                        <h3>City Map</h3>
                        <p>Manage junctions, roads and routes.</p>
                    </Link>


                    <Link
                        to="/analytics"
                        className="quick-card"
                    >
                        <span>📈</span>
                        <h3>Analytics</h3>
                        <p>View live traffic analytics.</p>
                    </Link>


                    <Link
                        to="/settings"
                        className="quick-card"
                    >
                        <span>⚙️</span>
                        <h3>Settings</h3>
                        <p>Configure simulator settings.</p>
                    </Link>

                </div>

            </section>


            {/* FEATURES */}

            <section className="features">

                <h2>
                    ⚡ System Features
                </h2>

                <p className="feature-subtitle">
                    Click any feature to open its actual functionality.
                </p>


                <div className="feature-grid">

                    <Link
                        to="/map"
                        className="feature-card"
                    >

                        <div className="feature-icon">
                            🗺️
                        </div>

                        <h3>
                            Smart City Map
                        </h3>

                        <p>
                            Create junctions and roads and
                            build your city's road network.
                        </p>

                    </Link>


                    <Link
                        to="/map"
                        className="feature-card"
                    >

                        <div className="feature-icon">
                            🧭
                        </div>

                        <h3>
                            Shortest Route
                        </h3>

                        <p>
                            Find the shortest route using
                            Dijkstra's algorithm.
                        </p>

                    </Link>


                    <Link
                        to="/analytics"
                        className="feature-card"
                    >

                        <div className="feature-icon">
                            🤖
                        </div>

                        <h3>
                            AI Prediction
                        </h3>

                        <p>
                            Monitor AI-based traffic predictions
                            and congestion.
                        </p>

                    </Link>


                    <Link
                        to="/map"
                        className="feature-card"
                    >

                        <div className="feature-icon">
                            🚑
                        </div>

                        <h3>
                            Emergency Dispatch
                        </h3>

                        <p>
                            Manage ambulances, fire trucks
                            and police vehicles.
                        </p>

                    </Link>


                    <Link
                        to="/analytics"
                        className="feature-card"
                    >

                        <div className="feature-icon">
                            📊
                        </div>

                        <h3>
                            Traffic Analytics
                        </h3>

                        <p>
                            Monitor traffic levels and
                            signal conditions.
                        </p>

                    </Link>


                    <Link
                        to="/map"
                        className="feature-card"
                    >

                        <div className="feature-icon">
                            🔀
                        </div>

                        <h3>
                            Route Recommendation
                        </h3>

                        <p>
                            Get route recommendations when
                            heavy traffic is detected.
                        </p>

                    </Link>

                </div>

            </section>


            {/* HOW IT WORKS */}

            <section className="how-section">

                <h2>
                    ⚙️ How It Works
                </h2>

                <div className="steps">

                    <div className="step">
                        <span>1</span>
                        <h3>Build City</h3>
                        <p>
                            Add junctions and connect roads.
                        </p>
                    </div>


                    <div className="step">
                        <span>2</span>
                        <h3>Simulate Traffic</h3>
                        <p>
                            Monitor changing traffic conditions.
                        </p>
                    </div>


                    <div className="step">
                        <span>3</span>
                        <h3>AI Analysis</h3>
                        <p>
                            Predict traffic and congestion.
                        </p>
                    </div>


                    <div className="step">
                        <span>4</span>
                        <h3>Optimize Routes</h3>
                        <p>
                            Find and recommend better routes.
                        </p>
                    </div>

                </div>

            </section>


            {/* CTA */}

            <section className="cta">

                <h2>
                    🚀 Start Managing Your Smart City
                </h2>

                <p>
                    Explore the complete traffic management system.
                </p>

                <Link
                    to="/dashboard"
                    className="primary-btn"
                >
                    Open Dashboard
                </Link>

            </section>

        </div>

    );

}

export default Home;