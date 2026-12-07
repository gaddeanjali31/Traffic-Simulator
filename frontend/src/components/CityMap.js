import {
    MapContainer,
    TileLayer,
    Marker,
    Popup,
    Polyline,
    useMapEvents
} from "react-leaflet";

import "leaflet/dist/leaflet.css";

import L from "leaflet";

import { useEffect, useState } from "react";
import {
    getRoadGeometry,
    isValidRoadGeometry
} from "../utils/roadGeometry";

/* =========================================================
   FIX LEAFLET DEFAULT MARKER
========================================================= */

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
    iconRetinaUrl:
        "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",

    iconUrl:
        "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",

    shadowUrl:
        "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png"
});

const carIcon = L.divIcon({
    className: "car-marker",
    html: "🚗",
    iconSize: [40, 40],
    iconAnchor: [20, 20],
    popupAnchor: [0, -20]
});
const emergencyIcon = L.divIcon({
    className: "emergency-marker",
    html: "🚑",
    iconSize: [40, 40],
    iconAnchor: [20, 20],
    popupAnchor: [0, -20]
});
/* =========================================================
   MAP CLICK HANDLER
========================================================= */

function MapClickHandler({ onMapClick }) {

    useMapEvents({

        click(e) {

            if (onMapClick) {
                onMapClick(e.latlng);
            }

        }

    });

    return null;
}


/* =========================================================
   CREATE SMOOTH ROAD PATH
========================================================= */

function createRoadPath(start, end) {

    const lat1 = Number(start.latitude);
    const lng1 = Number(start.longitude);

    const lat2 = Number(end.latitude);
    const lng2 = Number(end.longitude);

    const latDiff = lat2 - lat1;
    const lngDiff = lng2 - lng1;

    /*
       Create intermediate points so roads
       don't look like simple straight lines.
    */

    const point1 = [
        lat1 + latDiff * 0.20,
        lng1 + lngDiff * 0.10
    ];

    const point2 = [
        lat1 + latDiff * 0.40,
        lng1 + lngDiff * 0.45
    ];

    const point3 = [
        lat1 + latDiff * 0.60,
        lng1 + lngDiff * 0.65
    ];

    const point4 = [
        lat1 + latDiff * 0.80,
        lng1 + lngDiff * 0.90
    ];

    return [
        [lat1, lng1],
        point1,
        point2,
        point3,
        point4,
        [lat2, lng2]
    ];
}


/* =========================================================
   GET COMPLETE ROUTE PATH
========================================================= */

function getRoadPath(road, start, end) {
    if (road && isValidRoadGeometry(road.geometry)) {
        return road.from === start.name
            ? road.geometry
            : [...road.geometry].reverse();
    }

    return createRoadPath(start, end);
}


function getFullRoutePath(route, junctions, roads) {

    if (!route || route.length < 2) {
        return [];
    }

    const fullPath = [];

    for (let i = 0; i < route.length - 1; i++) {

        const start = junctions.find(
            j => j.name === route[i]
        );

        const end = junctions.find(
            j => j.name === route[i + 1]
        );

        if (!start || !end) {
            continue;
        }

        const road = roads.find(
            (item) =>
                (item.from === start.name && item.to === end.name) ||
                (item.from === end.name && item.to === start.name)
        );
        const roadPath = getRoadPath(road, start, end);

        /*
           Avoid duplicating the connecting point
           between two road segments.
        */

        if (i === 0) {

            fullPath.push(...roadPath);

        } else {

            fullPath.push(...roadPath.slice(1));

        }

    }

    return fullPath;
}


/* =========================================================
   CITY MAP
========================================================= */

function CityMap({
    junctions,
    roads,
    route,
    routeResult,
    carPosition,
    emergencyVehicle,
    onMapClick,
    onMarkerClick,
    onRoadGeometryReady
}) {

    const [mapReady, setMapReady] =
        useState(false);


    /* =====================================================
       MAP READY
    ===================================================== */

    useEffect(() => {

        setMapReady(true);

    }, []);

    useEffect(() => {
        let cancelled = false;

        roads.forEach((road) => {
            if (isValidRoadGeometry(road.geometry)) {
                return;
            }

            const start = junctions.find(
                (junction) => junction.name === road.from
            );
            const end = junctions.find(
                (junction) => junction.name === road.to
            );

            if (!start || !end) {
                return;
            }

            getRoadGeometry(start, end)
                .then((geometry) => {
                    if (!cancelled && onRoadGeometryReady) {
                        onRoadGeometryReady(road.id, geometry);
                    }
                })
                .catch((error) => {
                    if (!cancelled) {
                        console.warn(
                            `Unable to load street geometry for road ${road.from} → ${road.to}; using the fallback path.`,
                            error
                        );
                    }
                });
        });

        return () => {
            cancelled = true;
        };
    }, [junctions, roads, onRoadGeometryReady]);


    /* =====================================================
       COMPLETE SHORTEST ROUTE
    ===================================================== */

    const fullRoutePath =
        getFullRoutePath(
            route,
            junctions,
            roads
        );


    return (

        <div
            style={{
                width: "100%",
                height: "600px",
                borderRadius: "15px",
                overflow: "hidden"
            }}
        >

            <MapContainer

                center={[
                    17.3850,
                    78.4867
                ]}

                zoom={13}

                style={{
                    width: "100%",
                    height: "100%"
                }}

            >

                {/* =================================================
                    OPEN STREET MAP
                ================================================= */}

                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a> | Routing: <a href="https://project-osrm.org/">OSRM</a> (ODbL)'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />


                {/* =================================================
                    MAP CLICK
                ================================================= */}

                <MapClickHandler
                    onMapClick={onMapClick}
                />


                {/* =================================================
                    ROADS
                ================================================= */}

                {roads.map((road) => {

                    const start =
                        junctions.find(
                            j => j.name === road.from
                        );

                    const end =
                        junctions.find(
                            j => j.name === road.to
                        );


                    if (!start || !end) {
                        return null;
                    }


                    const roadPath =
                        getRoadPath(
                            road,
                            start,
                            end
                        );


                    /* Default road */

                    let roadColor = "#2563eb";


                    /* High traffic */

                    if (
                        road.traffic === "High" ||
                        road.traffic === "🔴 High"
                    ) {

                        roadColor = "#dc2626";

                    }


                    /* Medium traffic */

                    else if (
                        road.traffic === "Medium" ||
                        road.traffic === "🟡 Medium"
                    ) {

                        roadColor = "#f59e0b";

                    }


                    return (

                        <Polyline

                            key={road.id}

                            positions={roadPath}

                            pathOptions={{
                                color: roadColor,
                                weight: 7,
                                opacity: 0.9,
                                lineCap: "round",
                                lineJoin: "round"
                            }}

                        />

                    );

                })}


                {/* =================================================
                    SHORTEST ROUTE
                ================================================= */}

                {fullRoutePath.length > 1 && (

                    <Polyline

                        positions={fullRoutePath}

                        pathOptions={{
                            color: "#7c3aed",
                            weight: 10,
                            opacity: 0.95,
                            lineCap: "round",
                            lineJoin: "round"
                        }}

                    />

                )}


                {/* =================================================
                    JUNCTION MARKERS
                ================================================= */}

                {junctions.map(
                    (junction) => (

                        <Marker

                            key={junction.id}

                            position={[
                                Number(junction.latitude),
                                Number(junction.longitude)
                            ]}

                            eventHandlers={{
                                click: () => {

                                    if (onMarkerClick) {

                                        onMarkerClick(
                                            junction
                                        );

                                    }

                                }
                            }}

                        >

                            <Popup>

                                <strong>
                                    📍 {junction.name}
                                </strong>

                                <br />

                                🚗 Vehicles:
                                {" "}
                                {junction.vehicles ?? 0}

                                <br />

                                🚦 Traffic:
                                {" "}
                                {junction.traffic ?? "🟢 Low"}

                                <br />

                                🚥 Signal:
                                {" "}
                                {junction.signal ?? "🔴 Red"}

                                <br />

                                🤖 Prediction:
                                {" "}
                                {junction.prediction ?? "🟢 Low"}

                                <br />

                                🚨 Emergency:
                                {" "}
                                {junction.emergency ?? "None"}

                            </Popup>

                        </Marker>

                    )
                )}


                {/* =================================================
                    MOVING CAR
                ================================================= */}

                {carPosition && (

    <Marker
        position={carPosition}
        icon={carIcon}
    >

        <Popup>
            🚗 Vehicle
            <br />
            Moving along selected route.
        </Popup>

    </Marker>

)}
{emergencyVehicle && (

    <Marker
        position={[
            Number(emergencyVehicle.latitude),
            Number(emergencyVehicle.longitude)
        ]}
        icon={emergencyIcon}
    >

        <Popup>

            <strong>🚨 Emergency Vehicle</strong>

            <br />

            Vehicle:
            {" "}
            {emergencyVehicle.type}

            <br />

            Destination:
            {" "}
            {emergencyVehicle.junction}

        </Popup>

    </Marker>

)}

            </MapContainer>

        </div>

    );

}


export default CityMap;