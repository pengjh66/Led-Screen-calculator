
import React from 'react';
import { CalculationResult, DimensionUnit } from '../types';

interface StatsPanelProps {
  result: CalculationResult;
  pitch: number;
  unit: DimensionUnit;
}

const StatsPanel: React.FC<StatsPanelProps> = ({ result, pitch, unit }) => {
  
  const getFactor = () => {
    switch(unit) {
      case 'm': return 1000;
      case 'cm': return 10;
      default: return 1;
    }
  };

  const formatDim = (mm: number) => {
    const val = mm / getFactor();
    return parseFloat(val.toFixed(3));
  };

  // Helper to format power: if > 1000W show in kW, else W
  const formatPower = (watts: number) => {
    if (watts >= 1000) {
        return (watts / 1000).toFixed(2) + ' kW';
    }
    return watts + ' W';
  };

  const StatCard = ({ label, value, subtext, icon }: { label: string, value: React.ReactNode, subtext?: string, icon: React.ReactNode }) => (
    <div className="bg-white border border-gray-200 p-6 print:p-3 rounded-2xl flex flex-col justify-between hover:border-amber-400 hover:shadow-lg hover:shadow-amber-500/10 transition-all duration-300 group h-full shadow-sm break-inside-avoid">
      <div className="flex justify-between items-start mb-6 print:mb-1">
        {/* Updated: Amber color, Extra Bold weight */}
        <div className="text-sm font-extrabold text-amber-600 uppercase tracking-wide group-hover:text-amber-700 transition-colors print:text-xs">{label}</div>
        {/* Updated: Amber color */}
        <div className="text-amber-500 group-hover:text-amber-600 transition-colors transform group-hover:scale-110 duration-300 print:scale-75 print:origin-top-right">
          {icon}
        </div>
      </div>
      <div>
        {/* Updated: Black color, Black weight */}
        <div className="text-3xl xl:text-4xl print:text-xl font-black text-black font-mono tracking-tight">{value}</div>
        {/* Updated: Black color, Bold weight */}
        {subtext && <div className="text-sm text-black mt-2 print:mt-0.5 font-bold print:text-[10px]">{subtext}</div>}
      </div>
    </div>
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 print:grid-cols-4 gap-6 print:gap-3">
      
      {/* Resolution */}
      <div className="md:col-span-2 print:col-span-2 bg-white border border-gray-200 p-8 print:p-3 rounded-2xl flex flex-col justify-between relative overflow-hidden group shadow-sm hover:shadow-lg transition-all duration-300 hover:border-amber-400 break-inside-avoid">
        {/* Gradient background subtle */}
        <div className="absolute inset-0 bg-gradient-to-br from-white via-amber-50/50 to-amber-100/20"></div>
        <div className="absolute top-0 right-0 p-40 bg-amber-500/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>
        
        <div className="flex justify-between items-start mb-4 print:mb-1 relative z-10">
          <div className="text-sm font-extrabold text-amber-600 uppercase tracking-wider print:text-xs">Total Resolution</div>
          <svg className="w-6 h-6 text-amber-500 print:w-4 print:h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
        
        <div className="relative z-10">
          <div className="text-4xl lg:text-6xl print:text-2xl font-black text-black font-mono tracking-tight flex items-baseline gap-3 mb-2 print:mb-0">
            {result.resolutionX} <span className="text-amber-400 text-3xl print:text-lg font-black">×</span> {result.resolutionY}
          </div>
          <div className="flex items-center gap-3 mt-4 print:mt-1">
             <span className="bg-amber-100 border border-amber-200 text-black px-3 py-1 print:px-2 print:py-0.5 rounded-md text-sm print:text-[10px] font-bold">
                {(result.totalPixels / 1000000).toFixed(2)} Megapixels
             </span>
             <span className="text-black font-bold text-sm print:text-[10px]">Pitch: P{pitch}</span>
          </div>
        </div>
      </div>

      {/* Physical Size */}
      <StatCard 
        label="Dimensions" 
        value={
            <div className="flex flex-col leading-none gap-1">
                <span>{formatDim(result.actualWidth)}<span className="text-lg print:text-xs text-gray-600 ml-1 font-sans font-bold">{unit}</span></span>
                <span className="text-gray-500 text-2xl print:text-base">× {formatDim(result.actualHeight)}<span className="text-sm print:text-[10px] ml-1 font-sans font-bold">{unit}</span></span>
            </div>
        }
        icon={
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
        }
      />

      {/* Modules */}
      <StatCard 
        label="Configuration" 
        value={`${result.cols} × ${result.rows}`}
        subtext={`${result.totalModules} Total Modules`}
        icon={
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 14v6m-3-3h6M6 10h2a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v2a2 2 0 002 2zm10 0h2a2 2 0 002-2V6a2 2 0 00-2-2h-2a2 2 0 00-2 2v2a2 2 0 002 2zM6 20h2a2 2 0 002-2v-2a2 2 0 00-2-2H6a2 2 0 00-2 2v2a2 2 0 002 2z" />
            </svg>
        }
      />

      {/* Power Consumption */}
      <StatCard 
        label="Power Consumption" 
        value={
          <div className="flex flex-col leading-none gap-1">
            <span className="text-2xl print:text-lg">{formatPower(result.avgPower)} <span className="text-sm font-sans font-bold text-gray-500 print:text-[10px]">Avg</span></span>
            <span className="text-lg print:text-sm text-gray-400">{formatPower(result.maxPower)} <span className="text-xs font-sans font-bold text-gray-400 print:text-[9px]">Max</span></span>
          </div>
        }
        subtext="Estimated Draw"
        icon={
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
        }
      />

      {/* Power Supplies (New) */}
      <StatCard 
        label="Power Supplies" 
        value={
          <div className="flex flex-col leading-none gap-1">
            <span>{result.psuCount} <span className="text-lg print:text-xs text-gray-600 ml-1 font-sans font-bold">Units</span></span>
          </div>
        }
        subtext={`${result.psuWatts}W per PSU`}
        icon={
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
            </svg>
        }
      />

       {/* Receiving Cards (New) */}
       <StatCard 
        label="Receiving Cards" 
        value={
          <div className="flex flex-col leading-none gap-1">
            <span>{result.receivingCardCount} <span className="text-lg print:text-xs text-gray-600 ml-1 font-sans font-bold">Cards</span></span>
          </div>
        }
        subtext={`Model: ${result.receivingCardModel}`}
        icon={
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
            </svg>
        }
      />

      {/* Controller Info */}
      <StatCard 
        label="Controller Info" 
        value={
          <span className="text-4xl print:text-xl">{result.lanPorts} <span className="text-xl print:text-xs text-gray-500 font-sans font-bold">Ports</span></span>
        }
        subtext="600k Pixels per Port"
        icon={
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
        }
      />

    </div>
  );
};

export default StatsPanel;
