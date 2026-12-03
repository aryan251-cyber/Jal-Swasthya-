'use client';

import React from 'react';
import 'leaflet/dist/leaflet.css';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';

function getMarkerColor(level) {
  switch (level) {
    case 'Critical':
      return '#b91c1c'; // dark red
    case 'High':
      return '#ef4444'; // red
    case 'Moderate':
      return '#f59e0b'; // amber
    default:
      return '#10b981'; // green
  }
}

export default function VillageRiskMap({ villages = [] }) {
  const center =
    villages.length > 0
      ? [villages[0].lat || 26.85, villages[0].lng || 80.95]
      : [26.85, 80.95];

  return (
    <div className="h-[380px] w-full overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
      <MapContainer
        center={center}
        zoom={12}
        scrollWheelZoom={false}
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {villages.map((v) => {
          const color = getMarkerColor(v.level);
          return (
            <CircleMarker
              key={v.village}
              center={[v.lat, v.lng]}
              radius={14}
              pathOptions={{
                color,
                fillColor: color,
                fillOpacity: 0.72,
                weight: 2,
              }}
            >
              <Popup>
                <div className="text-xs leading-relaxed">
                  <div className="text-sm font-bold">{v.village}</div>
                  <div>
                    Risk Score: <strong>{v.score}/100</strong> ({v.level})
                  </div>
                  <div>Active Cases: {v.activeCases}</div>
                  <div>
                    Unsafe Water: {v.unsafeSourcesCount} / {v.totalSourcesCount}
                  </div>
                </div>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>
    </div>
  );
}
