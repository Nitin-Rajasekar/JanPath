"use client";

import { useEffect, useRef } from "react";
import { Cluster, CATEGORY_CONFIG } from "@/lib/mock-data";

interface DelhiMapProps {
  clusters: Cluster[];
}

export function DelhiMap({ clusters }: DelhiMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    let cancelled = false;

    (async () => {
      const L = (await import("leaflet")).default;
      await import("leaflet/dist/leaflet.css");

      if (cancelled || !mapRef.current) return;

      const map = L.map(mapRef.current, {
        center: [28.6139, 77.209],
        zoom: 11,
        zoomControl: false,
        attributionControl: false,
      });

      L.control.zoom({ position: "topright" }).addTo(map);

      L.tileLayer(
        "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
        { maxZoom: 19 }
      ).addTo(map);

      clusters
        .filter((c) => c.status === "active")
        .forEach((cluster) => {
          const config = CATEGORY_CONFIG[cluster.category];
          const radius = Math.max(400, cluster.impactScore.total * 12);

          const popupContent = `<div style="font-family: system-ui; min-width: 180px;">
                <div style="font-weight: 600; font-size: 13px; margin-bottom: 4px;">${cluster.title}</div>
                <div style="display: flex; gap: 8px; font-size: 11px; color: #64748b; margin-bottom: 6px;">
                  <span>Score: <strong style="color: ${config.color}">${cluster.impactScore.total}</strong></span>
                  <span>&middot;</span>
                  <span>${cluster.complaintCount} complaints</span>
                </div>
                <div style="font-size: 11px; color: #475569;">${cluster.estimatedAffectedCitizens.toLocaleString()} citizens affected</div>
              </div>`;

          L.circle([cluster.center.lat, cluster.center.lng], {
            radius,
            color: config.color,
            fillColor: config.color,
            fillOpacity: 0.15,
            weight: 1.5,
            opacity: 0.6,
          })
            .addTo(map)
            .bindPopup(popupContent, { className: "janpath-popup" });

          const icon = L.divIcon({
            html: `<div style="
              background: ${config.color};
              color: white;
              font-size: 10px;
              font-weight: 700;
              width: 24px;
              height: 24px;
              border-radius: 50%;
              display: flex;
              align-items: center;
              justify-content: center;
              border: 2px solid rgba(0,0,0,0.3);
              box-shadow: 0 2px 8px rgba(0,0,0,0.4);
              cursor: pointer;
            ">${cluster.impactScore.total}</div>`,
            className: "",
            iconSize: [24, 24],
            iconAnchor: [12, 12],
          });

          L.marker([cluster.center.lat, cluster.center.lng], { icon })
            .addTo(map)
            .bindPopup(popupContent, { className: "janpath-popup" });
        });

      mapInstanceRef.current = map;
    })();

    return () => {
      cancelled = true;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [clusters]);

  return (
    <div className="overflow-hidden rounded-xl border border-gov-border bg-gov-card shadow-sm">
      <div className="flex flex-col gap-2 border-b border-gov-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div>
          <h2 className="text-sm font-semibold text-gov-text">Delhi District Map</h2>
          <p className="text-[11px] text-gov-text-muted">Cluster hotspots across districts</p>
        </div>
        <div className="flex flex-wrap gap-x-3 gap-y-1">
          {(["electricity", "water", "roads", "sanitation"] as const).map((cat) => (
            <div key={cat} className="flex items-center gap-1.5">
              <div
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: CATEGORY_CONFIG[cat].color }}
              />
              <span className="text-[10px] text-gov-text-muted">
                {CATEGORY_CONFIG[cat].label}
              </span>
            </div>
          ))}
        </div>
      </div>
      <div ref={mapRef} className="h-[280px] w-full sm:h-[400px]" />
      <style jsx global>{`
        .janpath-popup .leaflet-popup-content-wrapper {
          background: #ffffff;
          color: #1a2332;
          border-radius: 10px;
          border: 1px solid #e2e8f0;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
        }
        .janpath-popup .leaflet-popup-tip {
          background: #ffffff;
          border: 1px solid #e2e8f0;
        }
        .leaflet-control-zoom a {
          background: #ffffff !important;
          color: #475569 !important;
          border-color: #1a2332 !important;
        }
        .leaflet-control-zoom a:hover {
          background: #f8fafc !important;
          color: #1a2332 !important;
        }
      `}</style>
    </div>
  );
}
