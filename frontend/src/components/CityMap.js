import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  useMapEvents
} from "react-leaflet";

import L from "leaflet";
const carIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/744/744465.png",
  iconSize: [35, 35],
  iconAnchor: [17, 17]
});

function MapClickHandler({ onMapClick }) {
  useMapEvents({
    click(e) {
      console.log(e.latlng);
      onMapClick(e.latlng);
    },
  });

  return null;
}

function CityMap({
  junctions,
  roads,
  routeResult,
  carPosition,
  onMapClick,
  onMarkerClick
}) {
  return (
    <MapContainer
      center={[17.3850, 78.4867]}
      zoom={13}
      style={{ height: "500px", width: "100%" }}
    >
      <TileLayer
        attribution="© OpenStreetMap contributors"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <MapClickHandler onMapClick={onMapClick} />

      {/* Junction Markers */}
      {junctions.map((junction) => (
        <Marker
          key={junction.id}
          position={[
            junction.latitude,
            junction.longitude
          ]}
          eventHandlers={{
            click: () => onMarkerClick(junction)
          }}
        >
          <Popup>
            <h3>{junction.name}</h3>
            <p>Traffic: {junction.traffic}</p>
            <p>Signal: {junction.signal}</p>
          </Popup>
        </Marker>
      ))}

      {/* All Roads */}
      {roads.map((road) => {
        const start = junctions.find(
          (j) => j.name === road.from
        );

        const end = junctions.find(
          (j) => j.name === road.to
        );

        if (!start || !end) return null;

        return (
          <Polyline
            key={road.id}
            positions={[
              [start.latitude, start.longitude],
              [end.latitude, end.longitude]
            ]}
            pathOptions={{
              color: "black",
              weight: 5
            }}
          />
        );
      })}

      {/* Shortest Route (Green Line) */}
      {routeResult &&
        routeResult.path &&
        routeResult.path.length > 1 &&
        routeResult.path.map((name, index) => {

          if (index === routeResult.path.length - 1)
            return null;

          const start = junctions.find(
            (j) => j.name === name
          );

          const end = junctions.find(
            (j) => j.name === routeResult.path[index + 1]
          );

          if (!start || !end)
            return null;

          return (
            <Polyline
              key={"route-" + index}
              positions={[
                [start.latitude, start.longitude],
                [end.latitude, end.longitude]
              ]}
              pathOptions={{
                color: "green",
                weight: 8
              }}
            />
          );
        })}
{carPosition && (
  <Marker
    position={carPosition}
    icon={carIcon}
  >
    <Popup>
      🚗 Vehicle
    </Popup>
  </Marker>
)}
    </MapContainer>
  );
}

export default CityMap;