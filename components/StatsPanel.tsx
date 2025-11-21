import React from 'react';
import { CalculationResult, PixelPitch } from '../types';

interface StatsPanelProps {
  result: CalculationResult;
  pitch: PixelPitch;
}

const StatsPanel: React.FC<StatsPanelProps> = ({ result, pitch }) => {
  
  const StatCard = ({ label, value, subtext, icon }: { label: string, value: React.ReactNode, subtext?: string, icon: React.ReactNode }) => (
    <div className="bg-[#0A0A0A] border border-zinc-800 p-5 rounded-2xl flex flex-col justify-between hover:border-zinc-700 transition-colors group">
      <div className="flex justify-between items-start mb-4">
        <div className="text-[10px] uppercase tracking-widest font-bold text-zinc-500 group-hover:text-zinc-400 transition-colors">{label}</div>
        <div className="text-zinc-600 group-hover:text-blue-500 transition-colors">
          {icon}
        </div>
      </div>
      <div>
        <div className="text-2xl lg:text-3xl font-bold text-zinc-100 font-mono tracking-tight">{value}</div>
        {subtext && <div className="text-xs text-zinc-500 mt-1 font-medium">{subtext}</div>}
      </div>
    </div>
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      
      {/* Resolution */}
      <div className="md:col-span-2 bg-gradient-to-br from-zinc-900 to-[#0A0A0A] border border-zinc-800 p-5 rounded-2xl flex flex-col justify-between relative overflow-hidden">
        <div className="absolute top-0 right-0 p-32 bg-blue-600/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
        <div className="flex justify-between items-start mb-2 relative z-10">
          <div className="text-[10px] uppercase tracking-widest font-bold text-blue-400">Resolution</div>
          <svg className="w-5 h-5 text-zinc-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
        <div className="relative z-10">
          <div className="text-3xl lg:text-4xl font-bold text-white font-mono tracking-tight flex items-baseline gap-2">
            {result.resolutionX} <span className="text-zinc-600 text-xl">×</span> {result.resolutionY}
          </div>
          <div className="text-xs text-zinc-500 mt-2 font-medium flex items-center gap-2">
             <span className="bg-blue-500/10 text-blue-400 px-1.5 py-0.5 rounded">{(result.totalPixels / 1000000).toFixed(2)} MP</span>
             <span>Total Pixels</span>
          </div>
        </div>
      </div>

      {/* Physical Size */}
      <StatCard 
        label="Exact Dimensions" 
        value={
            <div className="flex flex-col">
                <span>{result.actualWidth}<span className="text-base text-zinc-600 ml-1">mm</span></span>
                <span className="text-zinc-600 text-lg -mt-1">× {result.actualHeight}<span className="text-xs ml-1">mm</span></span>
            </div>
        }
        icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
        }
      />

      {/* Modules */}
      <StatCard 
        label="Module Matrix" 
        value={`${result.cols} × ${result.rows}`}
        subtext={`Total: ${result.totalModules} Cabinets`}
        icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 14v6m-3-3h6M6 10h2a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v2a2 2 0 002 2zm10 0h2a2 2 0 002-2V6a2 2 0 00-2-2h-2a2 2 0 00-2 2v2a2 2 0 002 2zM6 20h2a2 2 0 002-2v-2a2 2 0 00-2-2H6a2 2 0 00-2 2v2a2 2 0 002 2z" />
            </svg>
        }
      />
    </div>
  );
};

export default StatsPanel;