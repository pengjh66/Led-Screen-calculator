import React from 'react';
import { CalculationResult, PixelPitch } from '../types';

interface StatsPanelProps {
  result: CalculationResult;
  pitch: PixelPitch;
}

const StatsPanel: React.FC<StatsPanelProps> = ({ result, pitch }) => {
  
  const StatCard = ({ label, value, subtext, icon }: { label: string, value: React.ReactNode, subtext?: string, icon: React.ReactNode }) => (
    <div className="bg-zinc-900/40 border border-zinc-800 p-6 rounded-2xl flex flex-col justify-between hover:border-zinc-600 transition-colors group h-full">
      <div className="flex justify-between items-start mb-6">
        <div className="text-sm font-semibold text-zinc-400 uppercase tracking-wide group-hover:text-zinc-300 transition-colors">{label}</div>
        <div className="text-zinc-500 group-hover:text-blue-400 transition-colors transform group-hover:scale-110 duration-300">
          {icon}
        </div>
      </div>
      <div>
        <div className="text-3xl xl:text-4xl font-bold text-white font-mono tracking-tight">{value}</div>
        {subtext && <div className="text-sm text-zinc-500 mt-2 font-medium">{subtext}</div>}
      </div>
    </div>
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      
      {/* Resolution */}
      <div className="md:col-span-2 bg-gradient-to-br from-zinc-900 to-black border border-zinc-800 p-8 rounded-2xl flex flex-col justify-between relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-40 bg-blue-600/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none group-hover:bg-blue-600/20 transition-all duration-700"></div>
        
        <div className="flex justify-between items-start mb-4 relative z-10">
          <div className="text-sm font-bold text-blue-400 uppercase tracking-wider">Total Resolution</div>
          <svg className="w-6 h-6 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
        
        <div className="relative z-10">
          <div className="text-4xl lg:text-6xl font-bold text-white font-mono tracking-tight flex items-baseline gap-3 mb-2">
            {result.resolutionX} <span className="text-zinc-600 text-3xl font-light">×</span> {result.resolutionY}
          </div>
          <div className="flex items-center gap-3 mt-4">
             <span className="bg-blue-500/10 border border-blue-500/20 text-blue-400 px-3 py-1 rounded-md text-sm font-medium">
                {(result.totalPixels / 1000000).toFixed(2)} Megapixels
             </span>
             <span className="text-zinc-500 text-sm">Pitch: P{pitch}</span>
          </div>
        </div>
      </div>

      {/* Physical Size */}
      <StatCard 
        label="Dimensions" 
        value={
            <div className="flex flex-col leading-none gap-1">
                <span>{result.actualWidth}<span className="text-lg text-zinc-500 ml-1 font-sans font-normal">mm</span></span>
                <span className="text-zinc-600 text-2xl">× {result.actualHeight}<span className="text-sm ml-1 font-sans font-normal">mm</span></span>
            </div>
        }
        icon={
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
        }
      />

      {/* Modules */}
      <StatCard 
        label="Configuration" 
        value={`${result.cols} × ${result.rows}`}
        subtext={`${result.totalModules} Total Cabinets`}
        icon={
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 14v6m-3-3h6M6 10h2a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v2a2 2 0 002 2zm10 0h2a2 2 0 002-2V6a2 2 0 00-2-2h-2a2 2 0 00-2 2v2a2 2 0 002 2zM6 20h2a2 2 0 002-2v-2a2 2 0 00-2-2H6a2 2 0 00-2 2v2a2 2 0 002 2z" />
            </svg>
        }
      />
    </div>
  );
};

export default StatsPanel;