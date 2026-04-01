import { MapContainer, TileLayer, CircleMarker, Marker } from "react-leaflet";
import L from "leaflet";

// Arrow icon for current position on mini-map
const arrowIcon = (heading) => L.divIcon({
  className: "",
  html: `<div style="
    width:24px; height:24px; background:#ff5722; border:2px solid white;
    border-radius:50%; display:flex; align-items:center; justify-content:center;
    transform: rotate(${heading ?? 0}deg); font-size:14px; line-height:1
  ">▲</div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

export default function StreetViewPanel({
  photo, index, total, onNavigate, onClose, apiBase, allPhotos, onMapClick
}) {
  const hasPrev = index > 0;
  const hasNext = index < total - 1;

  return (
    <div className="streetview-panel">
      {/* Main photo */}
      <div className="photo-container">
        <img
          src={`${apiBase}${photo.url}`}
          alt={photo.fileName}
          className="main-photo"
        />

        {/* Navigation arrows */}
        <button
          className={`nav-arrow left ${!hasPrev ? "disabled" : ""}`}
          onClick={() => hasPrev && onNavigate(-1)}
        >‹</button>
        <button
          className={`nav-arrow right ${!hasNext ? "disabled" : ""}`}
          onClick={() => hasNext && onNavigate(1)}
        >›</button>

        {/* Heading compass */}
        {photo.heading != null && (
          <div className="compass" style={{ transform: `rotate(${photo.heading}deg)` }}>
            ↑
          </div>
        )}

        {/* Info overlay */}
        <div className="photo-info">
          <span>{index + 1} / {total}</span>
          <span>{photo.fileName}</span>
          {photo.takenAt && <span>{new Date(photo.takenAt).toLocaleString()}</span>}
        </div>
      </div>

      {/* Mini map */}
      <div className="mini-map">
        <MapContainer
          center={[photo.latitude, photo.longitude]}
          zoom={17}
          zoomControl={false}
          attributionControl={false}
          style={{ width: "100%", height: "100%" }}
        >
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

          {allPhotos.map((p, i) => (
            <CircleMarker
              key={p.id}
              center={[p.latitude, p.longitude]}
              radius={4}
              fillColor={p.id === photo.id ? "#ff5722" : "#4a90e2"}
              color="#fff"
              weight={1.5}
              fillOpacity={0.9}
              eventHandlers={{ click: () => onMapClick(p) }}
            />
          ))}

          <Marker
            position={[photo.latitude, photo.longitude]}
            icon={arrowIcon(photo.heading)}
          />
        </MapContainer>
      </div>

      <button className="close-btn" onClick={onClose}>✕ Back to Map</button>
    </div>
  );
}