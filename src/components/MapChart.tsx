import React, { useMemo, useState, useRef, useEffect } from 'react';
import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
  ZoomableGroup
} from 'react-simple-maps';
import { scaleLinear } from 'd3-scale';
import { motion, AnimatePresence } from 'motion/react';
import { Search, MapPin, ZoomIn, ZoomOut, Maximize } from 'lucide-react';
import { ClimateData } from '../types';

const geoUrl = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

interface MapChartProps {
  data: ClimateData[];
  setTooltipContent: (content: string) => void;
}

export const MapChart: React.FC<MapChartProps> = ({ data, setTooltipContent }) => {
  const [position, setPosition] = useState({ coordinates: [0, 20] as [number, number], zoom: 1 });
  const [searchQuery, setSearchQuery] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  // Calculate average temperature per country for the given filtered data
  const aggregatedData = useMemo(() => {
    const map = new Map<string, { lat: number, lon: number, tempSum: number, count: number }>();
    data.forEach(d => {
      if (!map.has(d.Country)) {
        map.set(d.Country, { lat: d.Latitude, lon: d.Longitude, tempSum: 0, count: 0 });
      }
      const entry = map.get(d.Country)!;
      entry.tempSum += d.Temperature;
      entry.count += 1;
    });
    
    return Array.from(map.entries()).map(([country, stats]) => ({
      country,
      lat: stats.lat,
      lon: stats.lon,
      avgTemp: stats.tempSum / stats.count
    })).sort((a, b) => a.country.localeCompare(b.country));
  }, [data]);

  const filteredCountries = useMemo(() => {
    if (!searchQuery.trim()) return aggregatedData;
    const query = searchQuery.toLowerCase();
    return aggregatedData.filter(d => d.country.toLowerCase().includes(query));
  }, [aggregatedData, searchQuery]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleZoomIn = () => {
    if (position.zoom >= 8) return;
    setPosition(pos => ({ ...pos, zoom: pos.zoom * 1.5 }));
  };

  const handleZoomOut = () => {
    if (position.zoom <= 1) return;
    setPosition(pos => ({ ...pos, zoom: pos.zoom / 1.5 }));
  };

  const handleResetZoom = () => {
    setPosition({ coordinates: [0, 20], zoom: 1 });
  };

  const handleMoveEnd = (newPosition: { coordinates: [number, number]; zoom: number }) => {
    setPosition(newPosition);
  };

  const colorScale = scaleLinear<string>()
    .domain([-10, 15, 40])
    .range(["#3b82f6", "#fde047", "#ef4444"]);

  return (
    <div className="w-full h-[350px] sm:h-[400px] bg-transparent rounded-2xl relative overflow-hidden">
      
      {/* Map Controls & Search */}
      <div className="absolute top-2 right-2 sm:top-4 sm:right-4 z-10 flex flex-col items-end gap-2">
        <div ref={searchRef} className="relative w-48 sm:w-64 group">
          <div className="relative flex items-center bg-white/60 backdrop-blur-xl rounded-xl border border-slate-200 shadow-[0_4px_16px_0_rgba(0,0,0,0.05)] px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm text-slate-700 group-hover:border-indigo-500/50 transition-colors">
            <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400 mr-2 group-hover:text-indigo-500 transition-colors" />
            <input
              type="text"
              placeholder="Search region..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowDropdown(true);
              }}
              onFocus={() => setShowDropdown(true)}
              className="bg-transparent border-none outline-none w-full placeholder-slate-400 font-medium"
            />
          </div>
          
          <AnimatePresence>
            {showDropdown && filteredCountries.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="absolute top-10 sm:top-12 left-0 right-0 bg-white/90 backdrop-blur-xl border border-slate-200 rounded-xl shadow-2xl max-h-48 overflow-y-auto z-20 overflow-hidden custom-scrollbar"
              >
                {filteredCountries.map(item => (
                  <button
                    key={item.country}
                    onClick={() => {
                      setPosition({ coordinates: [item.lon, item.lat], zoom: 4 });
                      setSearchQuery("");
                      setShowDropdown(false);
                    }}
                    className="w-full text-left px-3 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm text-slate-700 hover:bg-gradient-to-r hover:from-indigo-50 hover:to-transparent transition-all flex items-center justify-between group/item"
                  >
                    <span className="font-medium group-hover/item:text-slate-900 transition-colors">{item.country}</span>
                    <MapPin className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-indigo-500 opacity-0 group-hover/item:opacity-100 transition-all transform group-hover/item:scale-110" />
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="flex flex-col gap-1 bg-white/60 backdrop-blur-xl rounded-xl border border-slate-200 shadow-[0_4px_16px_0_rgba(0,0,0,0.05)] p-0.5 sm:p-1">
          <button onClick={handleZoomIn} className="p-1.5 sm:p-2 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-slate-800 transition-colors" title="Zoom In">
            <ZoomIn className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
          <div className="h-[1px] w-full bg-slate-200 my-0.5"></div>
          <button onClick={handleZoomOut} className="p-1.5 sm:p-2 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-slate-800 transition-colors" title="Zoom Out">
            <ZoomOut className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
          <div className="h-[1px] w-full bg-slate-200 my-0.5"></div>
          <button onClick={handleResetZoom} className="p-1.5 sm:p-2 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-slate-800 transition-colors" title="Reset Map">
            <Maximize className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
        </div>
      </div>

      <ComposableMap projectionConfig={{ scale: 140 }} width={800} height={400}>
        <ZoomableGroup 
          center={position.coordinates} 
          zoom={position.zoom}
          onMoveEnd={handleMoveEnd}
        >
          <Geographies geography={geoUrl}>
            {({ geographies }) =>
              geographies.map((geo) => (
                <Geography
                  key={geo.rsmKey}
                  geography={geo}
                  fill="#e2e8f0"
                  stroke="#ffffff"
                  strokeWidth={0.5}
                  style={{
                    default: { outline: "none", transition: "all 150ms ease" },
                    hover: { outline: "none", fill: "#cbd5e1", transition: "all 150ms ease" },
                    pressed: { outline: "none" },
                  }}
                />
              ))
            }
          </Geographies>
          
          {aggregatedData.map(({ country, lat, lon, avgTemp }) => (
            <Marker 
              key={country} 
              coordinates={[lon, lat]}
              onMouseEnter={() => {
                setTooltipContent(`${country}: ${avgTemp.toFixed(1)}°C`);
              }}
              onMouseLeave={() => {
                setTooltipContent("");
              }}
            >
              <motion.circle 
                initial={{ r: 8, strokeWidth: 1 }}
                whileHover={{ r: 10, strokeWidth: 2 }}
                fill={colorScale(avgTemp)} 
                stroke="#ffffff"
                strokeWidth={1.5}
                className="cursor-pointer hover:drop-shadow-[0_0_8px_rgba(0,0,0,0.3)]"
                style={{ opacity: 0.9 }}
                transition={{ duration: 0.15 }}
              />
            </Marker>
          ))}
        </ZoomableGroup>
      </ComposableMap>
      
      {/* Legend */}
      <div className="absolute bottom-2 right-2 sm:bottom-4 sm:right-4 bg-white/80 backdrop-blur-xl p-3 sm:p-4 rounded-xl sm:rounded-2xl shadow-[0_8px_24px_rgba(0,0,0,0.08)] border border-slate-200 text-[10px] sm:text-xs pointer-events-none transition-all">
        <div className="font-semibold mb-1.5 sm:mb-2 text-slate-700">Avg Temperature</div>
        <div className="flex items-center h-2 sm:h-2.5 w-32 sm:w-48 rounded-full overflow-hidden shadow-inner bg-gradient-to-r from-[#3b82f6] via-[#fde047] to-[#ef4444] border border-slate-100">
        </div>
        <div className="flex justify-between mt-1.5 sm:mt-2 text-slate-500 font-medium text-[8px] sm:text-[10px]">
          <span>-10°C</span>
          <span>15°C</span>
          <span>40°C</span>
        </div>
      </div>
    </div>
  );
};
