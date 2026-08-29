import React, { useCallback } from 'react';
import Papa from 'papaparse';
import { UploadCloud, Database } from 'lucide-react';
import { ClimateData } from '../types';

interface FileUploadProps {
  onDataLoaded: (data: ClimateData[]) => void;
  onLoadDefault?: () => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onDataLoaded, onLoadDefault }) => {
  const handleFileUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      Papa.parse(file, {
        header: true,
        dynamicTyping: true,
        skipEmptyLines: true,
        complete: (results) => {
          onDataLoaded(results.data as ClimateData[]);
        },
        error: (error) => {
          console.error('Error parsing CSV:', error);
          alert('Failed to parse CSV file.');
        }
      });
    }
  }, [onDataLoaded]);

  return (
    <div className="flex flex-col items-center justify-center p-8 border hover:border-indigo-500/30 border-slate-200 rounded-3xl bg-white/60 backdrop-blur-xl shadow-[0_8px_32px_0_rgba(0,0,0,0.05)] transition-all duration-300 relative h-full overflow-hidden group">
      <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl group-hover:bg-indigo-500/10 transition-colors"></div>
      <input
        type="file"
        accept=".csv"
        onChange={handleFileUpload}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
      />
      <UploadCloud className="w-12 h-12 text-slate-400 mb-4 group-hover:text-indigo-500 group-hover:-translate-y-1 transition-all duration-300 drop-shadow-sm" />
      <p className="text-lg font-medium text-slate-600 group-hover:text-slate-800 transition-colors text-center relative z-10">Upload Climate Dataset (CSV)</p>
      <p className="text-sm text-slate-400 mt-1 opacity-0 group-hover:opacity-100 transition-opacity">Drag and drop or click</p>
      
      {onLoadDefault && (
        <div className="mt-4 flex flex-col items-center z-20 relative">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 relative flex items-center w-full justify-center gap-2">
            <span className="h-[1px] w-8 bg-slate-300"></span>
            Or
            <span className="h-[1px] w-8 bg-slate-300"></span>
          </p>
          <button 
            onClick={(e) => {
              e.stopPropagation();
              onLoadDefault();
            }}
            className="flex items-center gap-2 px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-sm font-semibold transition-all shadow-[0_2px_8px_rgba(0,0,0,0.05)] border border-slate-200 hover:border-slate-300"
          >
            <Database className="w-4 h-4 text-emerald-500" />
            <span className="text-slate-700">Load sample data</span>
          </button>
        </div>
      )}
    </div>
  );
};
