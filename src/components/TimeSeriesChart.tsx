import React, { useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Area,
  AreaChart
} from 'recharts';
import { format, parseISO } from 'date-fns';
import { ClimateData } from '../types';

interface TimeSeriesChartProps {
  data: ClimateData[];
  selectedCountry: string;
  compareCountry?: string | 'None';
}

export const TimeSeriesChart: React.FC<TimeSeriesChartProps> = ({ data, selectedCountry, compareCountry }) => {
  const isComparing = !!compareCountry && compareCountry !== 'None';

  const baseChartData = useMemo(() => {
    const map = new Map<string, {
      temp1Sum: number, count1: number, hum1Sum: number,
      temp2Sum: number, count2: number, hum2Sum: number
    }>();

    data.forEach(d => {
      if (!map.has(d.Date)) {
        map.set(d.Date, { temp1Sum: 0, count1: 0, hum1Sum: 0, temp2Sum: 0, count2: 0, hum2Sum: 0 });
      }
      const entry = map.get(d.Date)!;

      // Primary
      if (selectedCountry === 'All' || d.Country === selectedCountry) {
        entry.temp1Sum += d.Temperature;
        entry.hum1Sum += (d.Humidity || 0);
        entry.count1 += 1;
      }

      // Secondary (compare)
      if (isComparing) {
        if (compareCountry === 'All' || d.Country === compareCountry) {
          entry.temp2Sum += d.Temperature;
          entry.hum2Sum += (d.Humidity || 0);
          entry.count2 += 1;
        }
      }
    });

    return Array.from(map.entries())
      .filter(([_, stats]) => stats.count1 > 0 || (isComparing && stats.count2 > 0))
      .map(([date, stats]) => {
        const result: any = {
          date,
          formattedDate: format(parseISO(date), 'MMM yyyy')
        };
        
        if (stats.count1 > 0) {
          result.temperature = parseFloat((stats.temp1Sum / stats.count1).toFixed(2));
          result.humidity = parseFloat((stats.hum1Sum / stats.count1).toFixed(2));
        }
        
        if (isComparing && stats.count2 > 0) {
          result.compareTemperature = parseFloat((stats.temp2Sum / stats.count2).toFixed(2));
          result.compareHumidity = parseFloat((stats.hum2Sum / stats.count2).toFixed(2));
        }

        return result;
    }).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [data, selectedCountry, compareCountry, isComparing]);

  if (baseChartData.length === 0) {
    return <div className="h-[400px] flex items-center justify-center text-slate-500">No data available for the selected filters.</div>;
  }

  const primaryName = selectedCountry === 'All' ? 'Global' : selectedCountry;
  const secondaryName = compareCountry === 'All' ? 'Global' : compareCountry;

  return (
    <div className="w-full h-full min-h-[350px] sm:min-h-[400px]">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xs sm:text-sm font-semibold text-slate-500 uppercase tracking-wider">
          {isComparing 
            ? `${primaryName} vs ${secondaryName}` 
            : `${primaryName} Trends`}
        </h3>
      </div>
      <ResponsiveContainer width="100%" height="90%">
        {isComparing ? (
          <LineChart data={baseChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#00000010" />
            <XAxis 
              dataKey="formattedDate" 
              tick={{ fill: '#64748b', fontSize: 10 }}
              tickMargin={8}
              minTickGap={20}
            />
            <YAxis 
              yAxisId="left"
              tick={{ fill: '#64748b', fontSize: 10 }}
              tickFormatter={(value) => `${value}°`}
              width={45}
              domain={['auto', 'auto']}
              label={{ value: primaryName, angle: -90, position: 'insideLeft', fill: '#ec4899', fontSize: 10, offset: 10 }}
            />
            <YAxis 
              yAxisId="right" 
              orientation="right"
              tick={{ fill: '#64748b', fontSize: 10 }}
              tickFormatter={(value) => `${value}°`}
              width={45}
              domain={['auto', 'auto']}
              label={{ value: secondaryName, angle: 90, position: 'insideRight', fill: '#0ea5e9', fontSize: 10, offset: 10 }}
            />
            <Tooltip 
              contentStyle={{ borderRadius: '12px', border: '1px solid rgba(0,0,0,0.1)', backgroundColor: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(8px)', color: '#1e293b', boxShadow: '0 8px 32px rgba(0,0,0,0.08)', fontSize: '12px', padding: '8px 12px' }}
              labelStyle={{ fontWeight: 'bold', color: '#1e293b', marginBottom: '4px' }}
            />
            <Legend verticalAlign="top" height={36} wrapperStyle={{ color: '#64748b', fontSize: '12px' }} iconSize={10} />
            <Line 
              yAxisId="left"
              type="monotone" 
              dataKey="temperature" 
              name={`${primaryName} Temp (°C)`}
              stroke="#ec4899" 
              strokeWidth={2.5}
              dot={false}
              animationDuration={500}
              activeDot={{ r: 5, fill: '#ec4899', strokeWidth: 0 }}
            />
            <Line 
              yAxisId="right"
              type="monotone" 
              dataKey="compareTemperature" 
              name={`${secondaryName} Temp (°C)`}
              stroke="#0ea5e9" 
              strokeWidth={2.5}
              dot={false}
              animationDuration={500}
              activeDot={{ r: 5, fill: '#0ea5e9', strokeWidth: 0 }}
            />
          </LineChart>
        ) : (
          <AreaChart data={baseChartData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f97316" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorHumidity" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#00000010" />
            <XAxis 
              dataKey="formattedDate" 
              tick={{ fill: '#64748b', fontSize: 10 }}
              tickMargin={8}
              minTickGap={20}
            />
            <YAxis 
              yAxisId="left"
              tick={{ fill: '#64748b', fontSize: 10 }}
              tickFormatter={(value) => `${value}°`}
              width={40}
              domain={['auto', 'auto']}
            />
            <YAxis 
              yAxisId="right" 
              orientation="right"
              tick={{ fill: '#64748b', fontSize: 10 }}
              tickFormatter={(value) => `${value}%`}
              width={40}
              domain={[0, 100]}
            />
            <Tooltip 
              contentStyle={{ borderRadius: '12px', border: '1px solid rgba(0,0,0,0.1)', backgroundColor: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(8px)', color: '#1e293b', boxShadow: '0 8px 32px rgba(0,0,0,0.08)', fontSize: '12px', padding: '8px 12px' }}
              labelStyle={{ fontWeight: 'bold', color: '#1e293b', marginBottom: '4px' }}
            />
            <Legend verticalAlign="top" height={36} wrapperStyle={{ color: '#64748b', fontSize: '12px' }} iconSize={10} />
            <Area 
              yAxisId="left"
              type="monotone" 
              dataKey="temperature" 
              name="Temperature (°C)"
              stroke="#f97316" 
              strokeWidth={2}
              fillOpacity={1} 
              fill="url(#colorTemp)" 
              animationDuration={500}
            />
            <Area 
              yAxisId="right"
              type="monotone" 
              dataKey="humidity" 
              name="Humidity (%)"
              stroke="#3b82f6" 
              strokeWidth={2}
              fillOpacity={1} 
              fill="url(#colorHumidity)" 
              animationDuration={500}
            />
          </AreaChart>
        )}
      </ResponsiveContainer>
    </div>
  );
};
