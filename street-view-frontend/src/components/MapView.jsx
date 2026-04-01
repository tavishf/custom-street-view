import { MapContainer, TileLayer, CircleMarker, Polyline, Tooltip } from "react-leaflet";
import { useMemo } from "react";

export default function MapView({ photos, onPhotoClick, activePhoto }) {
  const center = useMemo(() => {
    if (!photos.length) return [51.505, -0.09];
    const avgLat = photos.reduce((s, p) => s + p.latitude, 0) / photos.length;
    const avgLng = photos.reduce((s, p) => s + p.longitude, 0) / photos.length;
    return [avgLat, avgLng];
  }, [photos]);

  const routeLine = photos.map(p => [p.latitude, p.longitude]);

  return (
    <MapContainer center={center} zoom={17} className="map-container">
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution="© OpenStreetMap"
      />

      {/* Draw the walk route */}
      {routeLine.length > 1 && (
        <Polyline positions={routeLine} color="#4a90e2" weight={3} opacity={0.6} />
      )}

      {/* Photo markers */}
      {photos.map((photo, i) => {
        const isActive = activePhoto?.id === photo.id;
        return (
          <CircleMarker
            key={photo.id}
            center={[photo.latitude, photo.longitude]}
            radius={isActive ? 10 : 6}
            fillColor={isActive ? "#ff5722" : "#4a90e2"}
            color="#fff"
            weight={2}
            fillOpacity={0.9}
            eventHandlers={{ click: () => onPhotoClick(photo) }}
          >
            <Tooltip>#{i + 1} — {photo.fileName}</Tooltip>
          </CircleMarker>
        );
      })}
    </MapContainer>
  );
}