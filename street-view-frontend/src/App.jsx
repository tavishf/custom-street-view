import { useState, useEffect } from "react";
import MapView from "./components/MapView";
import StreetViewPanel from "./components/StreetViewPanel";
import axios from "axios";
import "leaflet/dist/leaflet.css";
import "./App.css";

const API = "http://localhost:5040";

export default function App() {
  const [photos, setPhotos] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0); // index into photos array
  const [mode, setMode] = useState("map"); // "map" | "streetview"

  useEffect(() => {
    axios.get(`${API}/api/photos`).then(r => setPhotos(r.data));
  }, []);

  const openStreetView = (photo) => {
    const idx = photos.findIndex(p => p.id === photo.id);
    setActiveIndex(idx);
    setMode("streetview");
  };

  const navigate = (delta) => {
    setActiveIndex(i => Math.max(0, Math.min(photos.length - 1, i + delta)));
  };

  const refresh = async () => {
    await axios.post(`${API}/api/photos/refresh`);
    const r = await axios.get(`${API}/api/photos`);
    setPhotos(r.data);
  };

  return (
    <div className="app">
      <header>
        <h1>📍 My Street View</h1>
        <div className="controls">
          <button onClick={() => setMode("map")} className={mode === "map" ? "active" : ""}>
            🗺 Map
          </button>
          {activeIndex !== null && (
            <button onClick={() => setMode("streetview")} className={mode === "streetview" ? "active" : ""}>
              📷 Street View
            </button>
          )}
          <button onClick={refresh} className="refresh">⟳ Refresh Photos</button>
        </div>
      </header>

      {mode === "map" && (
        <MapView photos={photos} onPhotoClick={openStreetView} activePhoto={photos[activeIndex]} />
      )}

      {mode === "streetview" && activeIndex !== null && (
        <StreetViewPanel
          photo={photos[activeIndex]}
          index={activeIndex}
          total={photos.length}
          onNavigate={navigate}
          onClose={() => setMode("map")}
          apiBase={API}
          allPhotos={photos}
          onMapClick={openStreetView}
        />
      )}

      {photos.length === 0 && (
        <div className="empty">No photos found — add GPS-tagged JPEGs to your photo directory and click Refresh.</div>
      )}
    </div>
  );
}