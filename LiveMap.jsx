import { useEffect, useRef, useState } from "react";
import { loadGoogleMaps } from "../lib/maps";

export default function LiveMap({ people, globe = false }) {
  const mapRef = useRef(null);
  const streetRef = useRef(null);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    let map;
    loadGoogleMaps().then(async (maps) => {
      if (globe) {
        const { Map3DElement } = await maps.importLibrary("maps3d");
        map = new Map3DElement({
          center: { lat: 22.5, lng: 79, altitude: 0 },
          range: 20000000,
          mode: "HYBRID",
          tilt: 0
        });
        map.style.width = "100%";
        map.style.height = "520px";
        map.style.borderRadius = "14px";
        mapRef.current.innerHTML = "";
        mapRef.current.appendChild(map);
        return;
      }
      const { Map } = await maps.importLibrary("maps");
      const { AdvancedMarkerElement } = await maps.importLibrary("marker");
      map = new Map(mapRef.current, {
        center: { lat: 22.5, lng: 79 }, zoom: 5, mapId: "DEMO_MAP_ID"
      });
      people.filter(p => p.location).forEach(person => {
        const marker = new AdvancedMarkerElement({
          map, position: { lat: person.location.lat, lng: person.location.lng },
          title: person.name
        });
        marker.addListener("click", () => setSelected(person));
      });
    }).catch(err => setError(err.message));
    return () => { if (map?.remove) map.remove(); };
  }, [people, globe]);

  useEffect(() => {
    if (!selected || globe) return;
    loadGoogleMaps().then(async (maps) => {
      const { StreetViewPanorama } = await maps.importLibrary("streetView");
      new StreetViewPanorama(streetRef.current, {
        position: { lat: selected.location.lat, lng: selected.location.lng },
        pov: { heading: 0, pitch: 0 }, zoom: 1
      });
    });
  }, [selected, globe]);

  return (
    <section className="panel" style={{ marginTop: 16 }}>
      <h2>{globe ? "Global operations globe" : "Employee live map"}</h2>
      {error && <p className="notice">{error}</p>}
      <div ref={mapRef} style={{ minHeight: 520, borderRadius: 14, overflow: "hidden" }} />
      {!globe && selected && (
        <>
          <h3>{selected.name} — Street View</h3>
          <div ref={streetRef} style={{ height: 320, borderRadius: 12, overflow: "hidden" }} />
        </>
      )}
    </section>
  );
}