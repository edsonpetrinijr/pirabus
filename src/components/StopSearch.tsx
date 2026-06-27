"use client";
import { useState, useEffect, useRef } from "react";
import type { Stop } from "@/types/api";

interface Props {
  label: string;
  onSelect: (stop: Stop) => void;
}

export function StopSearch({ label, onSelect }: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Stop[]>([]);
  const [selected, setSelected] = useState<Stop | null>(null);
  const [open, setOpen] = useState(false);
  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (query.length < 2) { setResults([]); return; }
    if (debounce.current) clearTimeout(debounce.current);
    debounce.current = setTimeout(async () => {
      const res = await fetch(`/api/stops?q=${encodeURIComponent(query)}`);
      if (res.ok) setResults(await res.json());
    }, 300);
  }, [query]);

  const pick = (stop: Stop) => {
    setSelected(stop);
    setQuery(stop.name);
    setResults([]);
    setOpen(false);
    onSelect(stop);
  };

  return (
    <div className="relative">
      <label className="text-xs text-slate-400 mb-1 block">{label}</label>
      <input
        value={selected ? selected.name : query}
        onChange={(e) => { setQuery(e.target.value); setSelected(null); setOpen(true); }}
        onFocus={() => setOpen(true)}
        placeholder="Digite o nome da parada..."
        className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
      />
      {open && results.length > 0 && (
        <ul className="absolute z-50 top-full left-0 right-0 mt-1 bg-slate-800 border border-white/10 rounded-lg overflow-auto max-h-48 shadow-xl">
          {results.map((s) => (
            <li key={s.stopId}>
              <button
                onClick={() => pick(s)}
                className="w-full text-left px-3 py-2 text-sm text-white hover:bg-white/10 transition-colors"
              >
                {s.name}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
