import React from 'react';
import { FilterState } from '../types';
import { Download } from 'lucide-react';

interface FiltersProps {
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  countries: string[];
  minDate: string;
  maxDate: string;
  onExport: () => void;
}

export const Filters: React.FC<FiltersProps> = ({ filters, setFilters, countries, minDate, maxDate, onExport }) => {
  return (
    <div className="flex flex-col gap-4 p-5">
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1">
          <label className="block text-sm font-medium text-slate-500 mb-1.5 ml-1">Country / Region</label>
          <select
            value={filters.country}
            onChange={(e) => setFilters(prev => ({ ...prev, country: e.target.value }))}
            className="w-full rounded-xl bg-white/50 backdrop-blur-md border-slate-200 text-slate-700 shadow-inner focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 focus:bg-white/90 sm:text-sm p-3 border transition-all outline-none"
          >
            <option value="All">Global (All Regions)</option>
            {countries.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div className="flex-1">
          <label className="block text-sm font-medium text-slate-500 mb-1.5 ml-1">Compare With</label>
          <select
            value={filters.compareCountry || 'None'}
            onChange={(e) => setFilters(prev => ({ ...prev, compareCountry: e.target.value }))}
            className="w-full rounded-xl bg-white/50 backdrop-blur-md border-slate-200 text-slate-700 shadow-inner focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 focus:bg-white/90 sm:text-sm p-3 border transition-all outline-none"
          >
            <option value="None">None</option>
            <option value="All">Global (All Regions)</option>
            {countries.filter(c => c !== filters.country).map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div className="flex-1">
          <label className="block text-sm font-medium text-slate-500 mb-1.5 ml-1">Start Date</label>
          <input
            type="date"
            value={filters.startDate}
            min={minDate}
            max={filters.endDate || maxDate}
            onChange={(e) => setFilters(prev => ({ ...prev, startDate: e.target.value }))}
            className="w-full rounded-xl bg-white/50 backdrop-blur-md border-slate-200 text-slate-700 shadow-inner focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 focus:bg-white/90 sm:text-sm p-3 border [color-scheme:light] transition-all outline-none"
          />
        </div>
        <div className="flex-1">
          <label className="block text-sm font-medium text-slate-500 mb-1.5 ml-1">End Date</label>
          <input
            type="date"
            value={filters.endDate}
            min={filters.startDate || minDate}
            max={maxDate}
            onChange={(e) => setFilters(prev => ({ ...prev, endDate: e.target.value }))}
            className="w-full rounded-xl bg-white/50 backdrop-blur-md border-slate-200 text-slate-700 shadow-inner focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 focus:bg-white/90 sm:text-sm p-3 border [color-scheme:light] transition-all outline-none"
          />
        </div>
      </div>
      
      <div className="flex flex-col md:flex-row gap-4 items-end">
        <div className="flex-1 flex gap-2">
          <div className="flex-1">
            <label className="block text-sm font-medium text-slate-500 mb-1.5 ml-1">Min Temp (°C)</label>
            <input
              type="number"
              value={filters.minTemp ?? ''}
              onChange={(e) => setFilters(prev => ({ ...prev, minTemp: e.target.value ? Number(e.target.value) : undefined }))}
              placeholder="Min"
              className="w-full rounded-xl bg-white/50 backdrop-blur-md border-slate-200 text-slate-700 shadow-inner focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 focus:bg-white/90 sm:text-sm p-3 border transition-all outline-none"
            />
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium text-slate-500 mb-1.5 ml-1">Max Temp (°C)</label>
            <input
              type="number"
              value={filters.maxTemp ?? ''}
              onChange={(e) => setFilters(prev => ({ ...prev, maxTemp: e.target.value ? Number(e.target.value) : undefined }))}
              placeholder="Max"
              className="w-full rounded-xl bg-white/50 backdrop-blur-md border-slate-200 text-slate-700 shadow-inner focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 focus:bg-white/90 sm:text-sm p-3 border transition-all outline-none"
            />
          </div>
        </div>
        
        <div className="flex-1 flex gap-2">
          <div className="flex-1">
            <label className="block text-sm font-medium text-slate-500 mb-1.5 ml-1">Min Humidity (%)</label>
            <input
              type="number"
              value={filters.minHumidity ?? ''}
              onChange={(e) => setFilters(prev => ({ ...prev, minHumidity: e.target.value ? Number(e.target.value) : undefined }))}
              placeholder="Min"
              className="w-full rounded-xl bg-white/50 backdrop-blur-md border-slate-200 text-slate-700 shadow-inner focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 focus:bg-white/90 sm:text-sm p-3 border transition-all outline-none"
            />
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium text-slate-500 mb-1.5 ml-1">Max Humidity (%)</label>
            <input
              type="number"
              value={filters.maxHumidity ?? ''}
              onChange={(e) => setFilters(prev => ({ ...prev, maxHumidity: e.target.value ? Number(e.target.value) : undefined }))}
              placeholder="Max"
              className="w-full rounded-xl bg-white/50 backdrop-blur-md border-slate-200 text-slate-700 shadow-inner focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 focus:bg-white/90 sm:text-sm p-3 border transition-all outline-none"
            />
          </div>
        </div>

        <div className="w-full md:w-auto mt-4 md:mt-0 flex items-end">
          <button
            onClick={onExport}
            className="w-full md:w-auto flex items-center justify-center gap-2 px-6 h-[46px] bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl shadow-[0_4px_16px_rgba(99,102,241,0.4)] hover:shadow-[0_8px_24px_rgba(99,102,241,0.6)] transform hover:-translate-y-0.5 border border-white/10 transition-all font-semibold"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        </div>
      </div>
    </div>
  );
};
