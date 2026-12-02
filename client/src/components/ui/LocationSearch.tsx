'use client';

import { useState, useRef, useEffect } from 'react';
import { MapPin, Search, Loader2, X } from 'lucide-react';

interface Suggestion {
  display_name: string;
  lat: string;
  lon: string;
  place_id: number;
}

interface Props {
  value: string;
  onChange: (address: string, lat: string, lng: string) => void;
  placeholder?: string;
}

export default function LocationSearch({ value, onChange, placeholder = 'Search for a location...' }: Props) {
  const [query, setQuery] = useState(value);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const timer = useRef<NodeJS.Timeout | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  // Sync external value
  useEffect(() => { setQuery(value); }, [value]);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const search = (q: string) => {
    if (timer.current) clearTimeout(timer.current);
    setQuery(q);
    if (q.length < 3) { setSuggestions([]); setOpen(false); return; }

    timer.current = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&addressdetails=1&limit=6`,
          { headers: { 'Accept-Language': 'en' } }
        );
        const data: Suggestion[] = await res.json();
        setSuggestions(data);
        setOpen(data.length > 0);
      } catch {
        setSuggestions([]);
      }
      setLoading(false);
    }, 400); // Debounce 400ms
  };

  const select = (s: Suggestion) => {
    // Shorten the display name — take first 3 parts
    const short = s.display_name.split(',').slice(0, 3).join(',').trim();
    setQuery(short);
    setSuggestions([]);
    setOpen(false);
    onChange(short, s.lat, s.lon);
  };

  const clear = () => {
    setQuery('');
    setSuggestions([]);
    setOpen(false);
    onChange('', '', '');
  };

  return (
    <div ref={ref} className="relative">
      <MapPin className="absolute left-3 top-3 w-4 h-4 text-gray-400 z-10" />
      <input
        value={query}
        onChange={(e) => search(e.target.value)}
        onFocus={() => suggestions.length > 0 && setOpen(true)}
        className="input pl-10 pr-16"
        placeholder={placeholder}
      />
      <div className="absolute right-2 top-1.5 flex items-center gap-1">
        {loading && <Loader2 className="w-4 h-4 text-gray-400 animate-spin" />}
        {query && !loading && (
          <button onClick={clear} className="p-1 text-gray-400 hover:text-gray-600 dark:text-gray-400"><X className="w-3.5 h-3.5" /></button>
        )}
        <Search className="w-4 h-4 text-gray-300" />
      </div>

      {/* Dropdown */}
      {open && suggestions.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-[#1e2030] border border-gray-200 dark:border-white/10 rounded-xl shadow-lg z-50 max-h-64 overflow-y-auto">
          {suggestions.map((s) => (
            <button
              key={s.place_id}
              onClick={() => select(s)}
              className="flex items-start gap-3 w-full px-4 py-3 text-left hover:bg-gray-50 dark:hover:bg-white/5 dark:bg-[#13151f] transition-colors border-b border-gray-50 dark:border-white/5 last:border-0"
            >
              <MapPin className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
              <div className="min-w-0">
                <p className="text-sm text-gray-900 dark:text-gray-100 leading-snug">{s.display_name.split(',').slice(0, 2).join(',')}</p>
                <p className="text-[11px] text-gray-400 truncate mt-0.5">{s.display_name}</p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
