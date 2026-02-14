import { useEffect, useRef, useState } from "react";

interface MapCanvasProps {
  markers?: Array<{
    id: string;
    lat: number;
    lng: number;
    label: string;
    color?: string;
  }>;
  center?: [number, number];
  zoom?: number;
}

function StaticMapFallback() {
  return (
    <div
      className="absolute inset-0 w-full h-full"
      style={{
        background: "linear-gradient(135deg, #e8e8ec 0%, #d4d4d8 30%, #c8c8cc 60%, #b8b8bd 100%)",
      }}
      data-testid="map-canvas"
    >
      <div className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `
            linear-gradient(rgba(0,0,0,0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,0,0,0.03) 1px, transparent 1px)
          `,
          backgroundSize: "40px 40px",
        }}
      />
      <div className="absolute bottom-20 right-4 text-[10px] text-gray-400 font-mono">
        FRANKIE'S ELITE TRANSPORT
      </div>
    </div>
  );
}

export default function MapCanvas({ markers = [], center, zoom = 14 }: MapCanvasProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const [token, setToken] = useState<string | null>(null);
  const [mapError, setMapError] = useState(false);
  const [mapboxgl, setMapboxgl] = useState<any>(null);

  useEffect(() => {
    fetch("/api/mapbox-token")
      .then((r) => r.json())
      .then((d) => {
        if (d.token) setToken(d.token);
        else setMapError(true);
      })
      .catch(() => setMapError(true));
  }, []);

  useEffect(() => {
    if (!token) return;
    import("mapbox-gl")
      .then((mod) => {
        setMapboxgl(mod.default);
      })
      .catch(() => setMapError(true));
  }, [token]);

  useEffect(() => {
    if (!mapContainer.current || !token || !mapboxgl || map.current) return;

    try {
      mapboxgl.accessToken = token;

      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
      if (!gl) {
        setMapError(true);
        return;
      }

      map.current = new mapboxgl.Map({
        container: mapContainer.current,
        style: "mapbox://styles/mapbox/light-v11",
        center: center || [-73.985, 40.748],
        zoom,
        pitch: 55,
        bearing: -17,
        antialias: true,
      });

      map.current.on("error", () => {
        setMapError(true);
      });

      map.current.on("load", () => {
        const m = map.current!;
        try {
          const layers = m.getStyle()?.layers;
          const labelLayerId = layers?.find(
            (layer: any) => layer.type === "symbol" && layer.layout?.["text-field"]
          )?.id;

          m.addLayer(
            {
              id: "3d-buildings",
              source: "composite",
              "source-layer": "building",
              filter: ["==", "extrude", "true"],
              type: "fill-extrusion",
              minzoom: 12,
              paint: {
                "fill-extrusion-color": "#d4d4d8",
                "fill-extrusion-height": ["get", "height"],
                "fill-extrusion-base": ["get", "min_height"],
                "fill-extrusion-opacity": 0.7,
              },
            },
            labelLayerId
          );
        } catch {}
      });

      map.current.addControl(
        new mapboxgl.NavigationControl({ showCompass: false }),
        "top-right"
      );
    } catch {
      setMapError(true);
    }

    return () => {
      try {
        map.current?.remove();
      } catch {}
      map.current = null;
    };
  }, [token, mapboxgl]);

  useEffect(() => {
    if (!map.current || !mapboxgl) return;
    markersRef.current.forEach((m) => { try { m.remove(); } catch {} });
    markersRef.current = [];

    markers.forEach((pin) => {
      const el = document.createElement("div");
      el.className = "map-marker";
      el.innerHTML = `
        <div style="
          display:flex;flex-direction:column;align-items:center;gap:2px;
          filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3));
        ">
          <div style="
            background:${pin.color || "#dc2626"};
            color:white;
            font-size:10px;
            font-weight:700;
            letter-spacing:0.05em;
            padding:3px 8px;
            border-radius:4px;
            white-space:nowrap;
            text-transform:uppercase;
          ">${pin.label}</div>
          <div style="
            width:12px;height:12px;
            background:${pin.color || "#dc2626"};
            border:2px solid white;
            border-radius:50%;
            box-shadow:0 0 0 4px ${pin.color || "#dc2626"}33;
          "></div>
        </div>
      `;

      const marker = new mapboxgl.Marker({ element: el, anchor: "bottom" })
        .setLngLat([pin.lng, pin.lat])
        .addTo(map.current!);
      markersRef.current.push(marker);
    });

    if (markers.length > 0 && map.current) {
      if (markers.length === 1) {
        map.current.flyTo({ center: [markers[0].lng, markers[0].lat], zoom: 14 });
      } else {
        const bounds = new mapboxgl.LngLatBounds();
        markers.forEach((m: any) => bounds.extend([m.lng, m.lat]));
        map.current.fitBounds(bounds, { padding: 100 });
      }
    }
  }, [markers, mapboxgl]);

  useEffect(() => {
    if (center && map.current) {
      map.current.flyTo({ center, zoom });
    }
  }, [center, zoom]);

  if (mapError) {
    return <StaticMapFallback />;
  }

  return (
    <div ref={mapContainer} className="absolute inset-0 w-full h-full" data-testid="map-canvas" />
  );
}
