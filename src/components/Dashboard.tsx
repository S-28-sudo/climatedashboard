import React, { useState, useEffect, useMemo } from 'react';
import Papa from 'papaparse';
import { AnimatePresence, motion } from 'motion/react';
import { FileUpload } from './FileUpload';
import { Filters } from './Filters';
import { MapChart } from './MapChart';
import { TimeSeriesChart } from './TimeSeriesChart';
import { Chatbot } from './Chatbot';
import { ClimateData, FilterState } from '../types';
import { ThermometerSun, Droplets, Map as MapIcon, LineChart as LineChartIcon, Globe2, Loader2 } from 'lucide-react';
import { format, parseISO } from 'date-fns';

export const Dashboard: React.FC = () => {
  const [data, setData] = useState<ClimateData[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<FilterState>({
    country: 'All',
    startDate: '',
    endDate: ''
  });
  const [tooltipContent, setTooltipContent] = useState("");

  const loadDefaultDataset = () => {
    setLoading(true);
    fetch('/climate_data.csv')
      .then(response => response.text())
      .then(csvText => {
        Papa.parse(csvText, {
          header: true,
          dynamicTyping: true,
          skipEmptyLines: true,
          complete: (results) => {
            const parsedData = results.data as ClimateData[];
            setData(parsedData);
            
            // Set default date range
            if (parsedData.length > 0) {
              const dates = parsedData.map(d => new Date(d.Date).getTime());
              const minDate = new Date(Math.min(...dates)).toISOString().split('T')[0];
              const maxDate = new Date(Math.max(...dates)).toISOString().split('T')[0];
              setFilters(prev => ({ ...prev, country: 'All', startDate: minDate, endDate: maxDate }));
            }
            setLoading(false);
          }
        });
      })
      .catch(err => {
        console.error("Failed to load default dataset", err);
        setLoading(false);
      });
  };

  useEffect(() => {
    loadDefaultDataset();
  }, []);

  const handleDataLoaded = (newData: ClimateData[]) => {
    setData(newData);
    if (newData.length > 0) {
      const dates = newData.map(d => new Date(d.Date).getTime());
      const minDate = new Date(Math.min(...dates)).toISOString().split('T')[0];
      const maxDate = new Date(Math.max(...dates)).toISOString().split('T')[0];
      setFilters({ country: 'All', startDate: minDate, endDate: maxDate });
    }
  };

  const countries = useMemo(() => {
    return Array.from(new Set(data.map(d => d.Country))).sort();
  }, [data]);

  const { minDate, maxDate } = useMemo(() => {
    if (data.length === 0) return { minDate: '', maxDate: '' };
    const dates = data.map(d => new Date(d.Date).getTime());
    return {
      minDate: new Date(Math.min(...dates)).toISOString().split('T')[0],
      maxDate: new Date(Math.max(...dates)).toISOString().split('T')[0]
    };
  }, [data]);

  const filteredData = useMemo(() => {
    return data.filter(d => {
      const date = new Date(d.Date).getTime();
      const start = filters.startDate ? new Date(filters.startDate).getTime() : -Infinity;
      const end = filters.endDate ? new Date(filters.endDate).getTime() : Infinity;
      
      const dateMatch = date >= start && date <= end;
      const isGlobalSelected = filters.country === 'All' || filters.compareCountry === 'All';
      const countryMatch = isGlobalSelected || 
                           d.Country === filters.country || 
                           (!!filters.compareCountry && filters.compareCountry !== 'None' && d.Country === filters.compareCountry);
      
      const tempMatch = (filters.minTemp === undefined || d.Temperature >= filters.minTemp) &&
                        (filters.maxTemp === undefined || d.Temperature <= filters.maxTemp);
                        
      const humidityMatch = (filters.minHumidity === undefined || (d.Humidity !== undefined && d.Humidity >= filters.minHumidity)) &&
                            (filters.maxHumidity === undefined || (d.Humidity !== undefined && d.Humidity <= filters.maxHumidity));
      
      return dateMatch && countryMatch && tempMatch && humidityMatch;
    });
  }, [data, filters]);

  // Calculate summary statistics
  const stats = useMemo(() => {
    if (filteredData.length === 0) return { avgTemp: 0, avgHumidity: 0, maxTemp: 0, minTemp: 0 };
    
    let tempSum = 0, humiditySum = 0;
    let maxTemp = -Infinity, minTemp = Infinity;
    
    filteredData.forEach(d => {
      tempSum += d.Temperature;
      humiditySum += (d.Humidity || 0);
      if (d.Temperature > maxTemp) maxTemp = d.Temperature;
      if (d.Temperature < minTemp) minTemp = d.Temperature;
    });
    
    return {
      avgTemp: tempSum / filteredData.length,
      avgHumidity: humiditySum / filteredData.length,
      maxTemp,
      minTemp
    };
  }, [filteredData]);

  const handleExportCSV = () => {
    if (filteredData.length === 0) return;
    const csv = Papa.unparse(filteredData);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'filtered_climate_data.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 text-slate-800 relative overflow-hidden">
        {/* Atmospheric background */}
        <div className="absolute inset-0 z-0 pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-200/40 blur-[120px]"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-rose-200/40 blur-[120px]"></div>
        </div>
        
        <div className="relative z-10 flex flex-col items-center bg-white/60 backdrop-blur-xl p-10 rounded-3xl border border-slate-200 shadow-[0_8px_32px_0_rgba(0,0,0,0.05)]">
          <Loader2 className="w-16 h-16 animate-spin text-indigo-500 mb-6" />
          <h2 className="text-2xl font-semibold tracking-tight text-slate-800 mb-2">Loading Climate Data</h2>
          <p className="text-slate-500">Fetching and parsing global datasets...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans p-4 md:p-8 relative overflow-hidden">
      {/* Dynamic Animated Background */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-300/30 blur-[80px] md:blur-[150px] md:animate-pulse" style={{ animationDuration: '8s' }}></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-teal-300/30 blur-[80px] md:blur-[150px] md:animate-pulse" style={{ animationDuration: '10s', animationDelay: '2s' }}></div>
        <div className="absolute top-[40%] left-[20%] w-[30%] h-[30%] rounded-full bg-purple-300/30 blur-[60px] md:blur-[120px] md:animate-pulse" style={{ animationDuration: '12s', animationDelay: '4s' }}></div>
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] text-black brightness-100 contrast-150 mix-blend-overlay"></div>
      </div>
      
      <div className="max-w-7xl mx-auto space-y-6 relative z-10">
        
        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white/60 backdrop-blur-2xl p-6 rounded-3xl border border-slate-200 shadow-[0_8px_32px_0_rgba(0,0,0,0.05)] relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/5 to-teal-500/5 opacity-50"></div>
          <div className="flex items-center gap-4 z-10">
            <div className="p-3 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl shadow-lg shadow-indigo-500/20 text-white">
              <Globe2 className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-800 via-indigo-900 to-slate-600 tracking-tight">Global Climate Dashboard</h1>
              <p className="text-slate-500 mt-1 font-medium">Interactive visualization of temperature and humidity trends</p>
            </div>
          </div>
          <div className="bg-white/80 px-4 py-2.5 rounded-full shadow-[0_4px_16px_rgba(16,185,129,0.1)] border border-emerald-500/20 text-sm font-semibold text-emerald-600 flex items-center gap-2.5 z-10">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]"></span>
            </span>
            System Online
          </div>
        </header>

        {/* Upload & Filters */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 border border-slate-200 bg-white/40 rounded-3xl p-1 shadow-[0_8px_32px_0_rgba(0,0,0,0.05)] relative overflow-hidden">
             <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 z-0 pointer-events-none"></div>
             <div className="relative z-10 h-full">
                <FileUpload onDataLoaded={handleDataLoaded} onLoadDefault={loadDefaultDataset} />
             </div>
          </div>
          <div className="lg:col-span-2 flex flex-col gap-4">
            <div className="bg-white/60 backdrop-blur-xl rounded-3xl border border-slate-200 shadow-[0_8px_32px_0_rgba(0,0,0,0.05)] overflow-hidden">
              <Filters 
                filters={filters} 
                setFilters={setFilters} 
                countries={countries} 
                minDate={minDate} 
                maxDate={maxDate} 
                onExport={handleExportCSV}
              />
            </div>
            
            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-2">
              <div className="bg-gradient-to-br from-white/80 to-white/40 backdrop-blur-xl p-5 rounded-3xl border border-slate-200 shadow-[0_4px_24px_0_rgba(0,0,0,0.04)] flex flex-col relative overflow-hidden group hover:border-orange-500/50 transition-all duration-300 transform hover:-translate-y-1">
                <div className="absolute top-[-20%] right-[-20%] w-24 h-24 bg-orange-500/10 rounded-full blur-xl group-hover:bg-orange-500/20 transition-all"></div>
                <div className="flex items-center gap-2 mb-3 relative z-10"><ThermometerSun className="w-4 h-4 text-orange-400 group-hover:scale-110 transition-transform" /><span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Avg Temp</span></div>
                <span className="text-4xl font-light text-slate-800 relative z-10 tracking-tight">{stats.avgTemp.toFixed(1)}<span className="text-xl text-slate-400 ml-1">°C</span></span>
              </div>
              <div className="bg-gradient-to-br from-white/80 to-white/40 backdrop-blur-xl p-5 rounded-3xl border border-slate-200 shadow-[0_4px_24px_0_rgba(0,0,0,0.04)] flex flex-col relative overflow-hidden group hover:border-blue-500/50 transition-all duration-300 transform hover:-translate-y-1">
                <div className="absolute top-[-20%] right-[-20%] w-24 h-24 bg-blue-500/10 rounded-full blur-xl group-hover:bg-blue-500/20 transition-all"></div>
                <div className="flex items-center gap-2 mb-3 relative z-10"><Droplets className="w-4 h-4 text-blue-400 group-hover:scale-110 transition-transform" /><span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Avg Humidity</span></div>
                <span className="text-4xl font-light text-slate-800 relative z-10 tracking-tight">{stats.avgHumidity.toFixed(1)}<span className="text-xl text-slate-400 ml-1">%</span></span>
              </div>
              <div className="bg-gradient-to-br from-white/80 to-white/40 backdrop-blur-xl p-5 rounded-3xl border border-slate-200 shadow-[0_4px_24px_0_rgba(0,0,0,0.04)] flex flex-col relative overflow-hidden group hover:border-red-500/50 transition-all duration-300 transform hover:-translate-y-1">
                <div className="absolute top-[-20%] right-[-20%] w-24 h-24 bg-red-500/10 rounded-full blur-xl group-hover:bg-red-500/20 transition-all"></div>
                <div className="flex items-center gap-2 mb-3 relative z-10"><ThermometerSun className="w-4 h-4 text-red-500 group-hover:scale-110 transition-transform" /><span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Max Temp</span></div>
                <span className="text-4xl font-light text-slate-800 relative z-10 tracking-tight">{stats.maxTemp.toFixed(1)}<span className="text-xl text-slate-400 ml-1">°C</span></span>
              </div>
              <div className="bg-gradient-to-br from-white/80 to-white/40 backdrop-blur-xl p-5 rounded-3xl border border-slate-200 shadow-[0_4px_24px_0_rgba(0,0,0,0.04)] flex flex-col relative overflow-hidden group hover:border-sky-500/50 transition-all duration-300 transform hover:-translate-y-1">
                <div className="absolute top-[-20%] right-[-20%] w-24 h-24 bg-sky-500/10 rounded-full blur-xl group-hover:bg-sky-500/20 transition-all"></div>
                <div className="flex items-center gap-2 mb-3 relative z-10"><ThermometerSun className="w-4 h-4 text-sky-400 group-hover:scale-110 transition-transform" /><span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Min Temp</span></div>
                <span className="text-4xl font-light text-slate-800 relative z-10 tracking-tight">{stats.minTemp.toFixed(1)}<span className="text-xl text-slate-400 ml-1">°C</span></span>
              </div>
            </div>
          </div>
        </div>

        {/* Visualizations */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white/60 backdrop-blur-xl p-6 rounded-3xl shadow-[0_8px_32px_0_rgba(0,0,0,0.05)] border border-slate-200 flex flex-col relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl group-hover:bg-indigo-500/10 transition-colors"></div>
            <div className="flex items-center justify-between mb-6 relative z-10">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 rounded-xl shadow-inner border border-slate-200">
                  <MapIcon className="w-5 h-5 text-indigo-600" />
                </div>
                <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-800 to-slate-500 tracking-wide">
                  Global Heatmap
                </h2>
              </div>
            </div>
            <div className="relative flex-1 rounded-2xl overflow-hidden shadow-inner border border-slate-200 bg-slate-50/80 z-10">
              <MapChart data={filteredData} setTooltipContent={setTooltipContent} />
              <AnimatePresence>
                {tooltipContent && (
                  <motion.div
                    key="tooltip"
                    initial={{ opacity: 0, y: 5, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.15, ease: "easeOut" }}
                    className="absolute top-4 left-4 bg-white/95 backdrop-blur-xl text-slate-800 px-4 py-2 sm:px-5 sm:py-2.5 rounded-xl text-xs sm:text-sm font-semibold shadow-[0_8px_32px_rgba(0,0,0,0.1)] pointer-events-none z-10 border border-slate-200 tracking-wide"
                  >
                    {tooltipContent}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="bg-white/60 backdrop-blur-xl p-6 rounded-3xl shadow-[0_8px_32px_0_rgba(0,0,0,0.05)] border border-slate-200 flex flex-col relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-64 h-64 bg-teal-500/5 rounded-full blur-3xl group-hover:bg-teal-500/10 transition-colors"></div>
            <div className="flex items-center gap-3 mb-6 relative z-10">
              <div className="p-2.5 bg-gradient-to-br from-teal-500/20 to-emerald-500/20 rounded-xl shadow-inner border border-slate-200">
                <LineChartIcon className="w-5 h-5 text-teal-600" />
              </div>
              <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-800 to-slate-500 tracking-wide">Climate Trends</h2>
            </div>
            <div className="relative flex-1 rounded-2xl overflow-hidden shadow-inner border border-slate-200 bg-slate-50/80 z-10 p-4">
              <TimeSeriesChart 
                data={filteredData} 
                selectedCountry={filters.country} 
                compareCountry={filters.compareCountry}
              />
            </div>
          </div>
        </div>

      </div>
      <Chatbot 
        countries={countries} 
        onCountryChange={(country) => setFilters(prev => ({ ...prev, country }))} 
      />
    </div>
  );
};
