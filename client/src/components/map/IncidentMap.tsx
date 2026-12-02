'use client';

import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, Circle } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

function icon(sev: string) {
  const c = sev === 'high' || sev === 'critical' ? '#ef4444' : sev === 'medium' ? '#f59e0b' : '#3b82f6';
  return L.divIcon({ html: `<div style="width:20px;height:20px;background:${c};border-radius:50%;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,.3)"></div>`, className: '', iconSize: [20, 20], iconAnchor: [10, 10] });
}

const userIcon = L.divIcon({
  html: `<div style="width:16px;height:16px;background:#6366f1;border-radius:50%;border:3px solid white;box-shadow:0 0 0 3px rgba(99,102,241,.3), 0 2px 8px rgba(0,0,0,.3)"></div>`,
  className: '', iconSize: [16, 16], iconAnchor: [8, 8],
});

function FitView({ pts, userPos }: { pts: any[]; userPos: [number, number] | null }) {
  const map = useMap();
  useEffect(() => {
    const coords: [number, number][] = pts.map((p) => [p.location.coordinates.lat, p.location.coordinates.lng]);
    if (userPos) coords.push(userPos);
    if (coords.length > 0) {
      map.fitBounds(L.latLngBounds(coords), { padding: [40, 40], maxZoom: 15 });
    } else if (userPos) {
      map.setView(userPos, 14);
    }
  }, [pts, userPos, map]);
  return null;
}

export default function IncidentMap({ incidents }: { incidents: any[] }) {
  const [userPos, setUserPos] = useState<[number, number] | null>(null);

  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => setUserPos([pos.coords.latitude, pos.coords.longitude]),
      () => { /* silent fail — use default view */ },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }, []);

  const center: [number, number] = userPos || [28.6139, 77.209];

  return (
    <MapContainer center={center} zoom={14} style={{ height: '100%', width: '100%' }} scrollWheelZoom>
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <FitView pts={incidents} userPos={userPos} />

      {/* User's location */}
      {userPos && (
        <>
          <Marker position={userPos} icon={userIcon}>
            <Popup><p className="text-xs font-bold">📍 Your Location</p></Popup>
          </Marker>
          <Circle center={userPos} radius={500} pathOptions={{ color: '#6366f1', fillColor: '#6366f1', fillOpacity: 0.06, weight: 1 }} />
        </>
      )}

      {/* Incident markers */}
      {incidents.map((inc) => (
        <Marker key={inc._id} position={[inc.location.coordinates.lat, inc.location.coordinates.lng]} icon={icon(inc.severity)}>
          <Popup><div className="text-xs"><p className="font-bold">{inc.title}</p><p className="text-gray-500 dark:text-gray-400">{inc.location.address}</p><p className="mt-1"><span className="capitalize">{inc.type}</span> · {inc.status}</p></div></Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
