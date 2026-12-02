'use client';

import { useEffect, useState } from 'react';
import { getEmergencyContacts } from '@/lib/api';
import { navigateTo, navigateToName } from '@/lib/navigate';
import { Phone, Shield, Flame, Heart, Building2, Navigation, MapPin, Loader2, RefreshCw, LocateFixed } from 'lucide-react';

const QUICK = [
  { label: 'Police', number: '100', icon: Shield, color: 'bg-blue-500' },
  { label: 'Fire Service', number: '101', icon: Flame, color: 'bg-red-500' },
  { label: 'Ambulance', number: '102', icon: Heart, color: 'bg-green-500' },
];

interface NearbyPlace {
  id: string;
  name: string;
  type: 'police' | 'fire' | 'hospital';
  lat: number;
  lng: number;
  distance: string;
  distKm: number;
  fullAddress: string;
}

function haversine(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

async function searchNearby(lat: number, lng: number, query: string, type: 'police' | 'fire' | 'hospital'): Promise<NearbyPlace[]> {
  // Build a viewbox: ~5km box around the user
  const delta = 0.05;
  const viewbox = `${lng - delta},${lat + delta},${lng + delta},${lat - delta}`;
  const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=8&viewbox=${viewbox}&bounded=1&addressdetails=1`;

  const res = await fetch(url, { headers: { 'Accept-Language': 'en' } });
  if (!res.ok) return [];
  const data = await res.json();

  return data
    .filter((r: any) => r.lat && r.lon && r.display_name)
    .map((r: any) => {
      const rLat = parseFloat(r.lat);
      const rLng = parseFloat(r.lon);
      const dist = haversine(lat, lng, rLat, rLng);
      return {
        id: `${type}-${r.place_id}`,
        name: r.display_name.split(',')[0].trim(),
        type,
        lat: rLat,
        lng: rLng,
        distKm: dist,
        distance: dist < 1 ? `${Math.round(dist * 1000)} m` : `${dist.toFixed(1)} km`,
        fullAddress: r.display_name.split(',').slice(0, 3).join(',').trim(),
      };
    })
    .filter((p: NearbyPlace) => p.distKm < 10); // Only within 10km
}

async function fetchAllNearby(lat: number, lng: number): Promise<NearbyPlace[]> {
  const queries: [string, 'police' | 'fire' | 'hospital'][] = [
    ['police station', 'police'],
    ['hospital', 'hospital'],
    ['fire station', 'fire'],
    ['clinic', 'hospital'],
  ];

  const results = await Promise.all(queries.map(([q, t]) => searchNearby(lat, lng, q, t)));
  const all = results.flat();

  // Deduplicate by name similarity + proximity
  const unique: NearbyPlace[] = [];
  for (const place of all) {
    const dup = unique.find((u) => u.name.toLowerCase() === place.name.toLowerCase() && Math.abs(u.lat - place.lat) < 0.001);
    if (!dup) unique.push(place);
  }

  return unique.sort((a, b) => a.distKm - b.distKm);
}

const typeIcons: Record<string, any> = { police: Shield, fire: Flame, hospital: Heart };
const typeBg: Record<string, string> = { police: 'bg-blue-50', fire: 'bg-red-50', hospital: 'bg-green-50' };
const typeColor: Record<string, string> = { police: 'text-blue-500', fire: 'text-red-500', hospital: 'text-green-500' };

export default function EmergencyPage() {
  const [dbContacts, setDbContacts] = useState<any[]>([]);
  const [nearbyPlaces, setNearbyPlaces] = useState<NearbyPlace[]>([]);
  const [loadingDb, setLoadingDb] = useState(true);
  const [loadingNearby, setLoadingNearby] = useState(true);
  const [userPos, setUserPos] = useState<{ lat: number; lng: number } | null>(null);
  const [nearbyError, setNearbyError] = useState('');
  const [showAll, setShowAll] = useState(false);
  const [filter, setFilter] = useState('');

  useEffect(() => { getEmergencyContacts().then(setDbContacts).catch(console.error).finally(() => setLoadingDb(false)); }, []);

  const loadNearby = () => {
    if (!navigator.geolocation) { setNearbyError('Geolocation not supported'); setLoadingNearby(false); return; }
    setLoadingNearby(true); setNearbyError(''); setNearbyPlaces([]);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserPos(coords);
        try {
          const places = await fetchAllNearby(coords.lat, coords.lng);
          if (places.length === 0) setNearbyError('No services found within 5 km. Showing saved contacts.');
          setNearbyPlaces(places);
        } catch (err) {
          console.error('Nearby fetch error:', err);
          setNearbyError('Could not search for nearby services. Showing saved contacts.');
        }
        setLoadingNearby(false);
      },
      (err) => {
        console.error('Geolocation error:', err);
        setNearbyError('Location access denied. Showing saved contacts instead.');
        setLoadingNearby(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  useEffect(() => { loadNearby(); }, []);

  const filtered = filter ? nearbyPlaces.filter((p) => p.type === filter) : nearbyPlaces;
  const displayed = showAll ? filtered : filtered.slice(0, 8);

  return (
    <div className="p-6 lg:p-8">
      <h1 className="text-2xl font-bold mb-1">Emergency Contacts</h1>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Quick access to emergency services near you</p>

      {/* Quick Dial */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {QUICK.map((q) => {
          const Icon = q.icon;
          return (
            <a key={q.number} href={`tel:${q.number}`} className="card flex flex-col items-center gap-2 py-6 hover:shadow-md transition-shadow">
              <div className={`w-14 h-14 ${q.color} rounded-2xl flex items-center justify-center`}>
                <Icon className="w-7 h-7 text-white" />
              </div>
              <p className="font-semibold text-sm">{q.label}</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{q.number}</p>
              <p className="text-[11px] text-gray-400">Emergency Number</p>
            </a>
          );
        })}
      </div>

      {/* Nearby Services */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="font-semibold text-lg flex items-center gap-2">
            <LocateFixed className="w-5 h-5 text-accent" /> Nearby Services
          </h2>
          {userPos && <p className="text-[11px] text-gray-400 mt-0.5">Distances shown are straight-line. Road distance may differ.</p>}
        </div>
        <button onClick={loadNearby} disabled={loadingNearby} className="btn-ghost text-xs flex items-center gap-1.5 disabled:opacity-50">
          <RefreshCw className={`w-3.5 h-3.5 ${loadingNearby ? 'animate-spin' : ''}`} /> Refresh
        </button>
      </div>

      {nearbyPlaces.length > 0 && (
        <div className="flex gap-2 mb-4">
          {[{ id: '', label: 'All' }, { id: 'police', label: 'Police' }, { id: 'fire', label: 'Fire' }, { id: 'hospital', label: 'Hospital / Clinic' }].map((f) => (
            <button key={f.id} onClick={() => { setFilter(f.id); setShowAll(false); }}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${filter === f.id ? 'bg-accent text-white' : 'bg-gray-100 dark:bg-white/5 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-white/15 dark:bg-white/10'}`}>
              {f.label} {f.id && <span className="ml-0.5 opacity-70">({nearbyPlaces.filter((p) => !f.id || p.type === f.id).length})</span>}
            </button>
          ))}
        </div>
      )}

      {nearbyError && <div className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5 mb-4">{nearbyError}</div>}

      {loadingNearby ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <Loader2 className="w-6 h-6 text-accent animate-spin" />
          <p className="text-sm text-gray-500 dark:text-gray-400">Searching for services near you...</p>
          <p className="text-[11px] text-gray-400">This uses OpenStreetMap data</p>
        </div>
      ) : displayed.length > 0 ? (
        <div className="space-y-3">
          {displayed.map((place) => {
            const Icon = typeIcons[place.type] || Building2;
            return (
              <div key={place.id} className="card flex items-center gap-4">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${typeBg[place.type] || 'bg-gray-50 dark:bg-[#13151f]'}`}>
                  <Icon className={`w-5 h-5 ${typeColor[place.type] || 'text-gray-500 dark:text-gray-400'}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold truncate">{place.name}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1 mt-0.5 truncate">
                    <MapPin className="w-3 h-3 flex-shrink-0" />
                    {place.fullAddress}
                  </p>
                </div>
                <span className="text-xs font-semibold text-accent whitespace-nowrap" title="Straight-line distance">~{place.distance}</span>
                <span className="badge bg-gray-100 dark:bg-white/5 text-gray-500 dark:text-gray-400 capitalize text-[10px]">{place.type}</span>
                <button onClick={() => {
                    // Get user's GPS first, then open directions to exact coordinates
                    if (navigator.geolocation) {
                      navigator.geolocation.getCurrentPosition(
                        (pos) => {
                          window.open(`https://www.google.com/maps/dir/${pos.coords.latitude},${pos.coords.longitude}/${place.lat},${place.lng}`, '_blank');
                        },
                        () => {
                          // Fallback: open place on map by coordinates
                          window.open(`https://www.google.com/maps/@${place.lat},${place.lng},17z`, '_blank');
                        },
                        { enableHighAccuracy: true, timeout: 3000 }
                      );
                    } else {
                      window.open(`https://www.google.com/maps/@${place.lat},${place.lng},17z`, '_blank');
                    }
                  }}
                  className="flex items-center gap-1.5 px-3 py-2 bg-accent/10 text-accent rounded-lg text-xs font-medium hover:bg-accent/20 transition-colors whitespace-nowrap">
                  <Navigation className="w-3.5 h-3.5" /> Navigate
                </button>
              </div>
            );
          })}
          {!showAll && filtered.length > 8 && (
            <div className="text-center pt-2">
              <button onClick={() => setShowAll(true)} className="text-sm text-accent font-medium hover:underline">Show all {filtered.length} results</button>
            </div>
          )}
        </div>
      ) : !nearbyError ? (
        <p className="text-center text-gray-400 py-8 text-sm">No nearby services found.</p>
      ) : null}

      {/* DB Saved Contacts */}
      {dbContacts.length > 0 && (
        <div className="mt-10">
          <h2 className="font-semibold text-lg mb-4">Saved Emergency Contacts</h2>
          <div className="space-y-3">
            {dbContacts.map((c) => (
              <div key={c._id} className="card flex items-center gap-4">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${c.type === 'police' ? 'bg-blue-50' : c.type === 'fire' ? 'bg-red-50' : c.type === 'ambulance' ? 'bg-green-50' : 'bg-purple-50'}`}>
                  {c.type === 'police' ? <Shield className="w-5 h-5 text-blue-500" /> : c.type === 'fire' ? <Flame className="w-5 h-5 text-red-500" /> : c.type === 'ambulance' ? <Heart className="w-5 h-5 text-green-500" /> : <Building2 className="w-5 h-5 text-purple-500" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold">{c.name}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{c.address} {c.distance && `· ${c.distance}`}</p>
                </div>
                <a href={`tel:${c.phone}`} className="p-2 text-gray-400 hover:text-accent"><Phone className="w-4 h-4" /></a>
                <button onClick={() => c.location?.lat ? navigateTo(c.location.lat, c.location.lng) : navigateToName(c.name)}
                  className="flex items-center gap-1 px-3 py-2 bg-accent/10 text-accent rounded-lg text-xs font-medium hover:bg-accent/20">
                  <Navigation className="w-3.5 h-3.5" /> Navigate
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
