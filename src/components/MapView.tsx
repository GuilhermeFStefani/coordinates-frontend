"use client";

// Mapa Leaflet (OpenStreetMap) em Leaflet puro — sem react-leaflet, para
// evitar incompatibilidades com React 19. Marcadores são CircleMarkers
// coloridos por zona; o ponto selecionado ganha destaque (halo).
import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export interface MapPoint {
  id: string;
  lat: number;
  lng: number;
  zona: "urbano" | "rural" | null;
  label: string;
}

interface MapViewProps {
  points: MapPoint[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

const ZONE_COLOR = {
  urbano: "#3D53D6",
  rural: "#C77A15",
  default: "#3D53D6",
};

function colorFor(zona: MapPoint["zona"]) {
  if (zona === "rural") return ZONE_COLOR.rural;
  return ZONE_COLOR.default;
}

export default function MapView({ points, selectedId, onSelect }: MapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;

  // Inicializa o mapa uma vez.
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current, {
      zoomControl: false,
      attributionControl: true,
    }).setView([-23.55052, -46.633308], 15);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "© OpenStreetMap",
    }).addTo(map);

    L.control.zoom({ position: "topright" }).addTo(map);

    layerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, []);

  // Redesenha marcadores quando pontos/seleção mudam.
  useEffect(() => {
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;
    layer.clearLayers();

    if (points.length === 0) return;

    points.forEach((p) => {
      const selected = p.id === selectedId;
      const color = colorFor(p.zona);
      const marker = L.circleMarker([p.lat, p.lng], {
        radius: selected ? 10 : 7,
        color: "#fff",
        weight: 2,
        fillColor: color,
        fillOpacity: 1,
      });
      if (selected) marker.setStyle({ weight: 3 });
      marker.bindTooltip(p.label, { direction: "top", offset: [0, -6] });
      marker.on("click", () => onSelectRef.current(p.id));
      marker.addTo(layer);

      // Halo no selecionado.
      if (selected) {
        L.circleMarker([p.lat, p.lng], {
          radius: 18,
          color,
          weight: 2,
          opacity: 0.35,
          fillColor: color,
          fillOpacity: 0.12,
        }).addTo(layer);
      }
    });

    // Enquadra os pontos.
    const bounds = L.latLngBounds(points.map((p) => [p.lat, p.lng]));
    map.fitBounds(bounds, { padding: [60, 60], maxZoom: 17 });
  }, [points, selectedId]);

  // Centraliza no ponto selecionado sem re-enquadrar tudo.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedId) return;
    const p = points.find((pt) => pt.id === selectedId);
    if (p) map.panTo([p.lat, p.lng], { animate: true });
  }, [selectedId, points]);

  return <div ref={containerRef} style={{ position: "absolute", inset: 0 }} />;
}
