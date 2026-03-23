
import React from 'react';
import { 
  Maximize, 
  Box, 
  Zap, 
  Cpu, 
  Network, 
  Monitor, 
  Ruler,
  Activity,
  Layers
} from 'lucide-react';
import { CalculationResult, DimensionUnit } from '../types';

interface StatsPanelProps {
  result: CalculationResult;
  pitch: number;
  unit: DimensionUnit;
}

const StatsPanel: React.FC<StatsPanelProps> = ({ result, pitch }) => {
  
  const formatDim = (mm: number) => {
    return parseFloat((mm / 1000).toFixed(3));
  };

  const formatPower = (watts: number) => {
    if (watts >= 1000) return (watts / 1000).toFixed(2) + ' kW';
    return watts + ' W';
  };

  const StatCard = ({ label, value, subtext, icon: Icon, colorClass = "text-amber-600" }: { label: string, value: React.ReactNode, subtext?: string, icon: any, colorClass?: string }) => (
    <div className="bg-white border border-gray-200 p-6 print:p-3 rounded-2xl flex flex-col justify-between hover:border-amber-400 hover:shadow-xl hover:shadow-amber-500/5 transition-all duration-300 group h-full shadow-sm break-inside-avoid">
      <div className="flex justify-between items-start mb-6 print:mb-1">
        <div className={`text-[10px] font-black ${colorClass} uppercase tracking-widest group-hover:translate-x-1 transition-transform print:text-[7px]`}>{label}</div>
        <div className="text-slate-300 group-hover:text-amber-500 transition-colors transform group-hover:scale-110 duration-300 print:scale-50 print:origin-top-right">
          <Icon size={18} />
        </div>
      </div>
      <div>
        <div className="text-3xl xl:text-4xl print:text-lg font-black text-slate-900 font-mono tracking-tight">{value}</div>
        {subtext && <div className="text-[10px] text-slate-400 mt-2 print:mt-0.5 font-black uppercase tracking-wider print:text-[7px]">{subtext}</div>}
      </div>
    </div>
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 print:grid-cols-4 gap-6 print:gap-2">
      
      {/* Resolution */}
      <div className="md:col-span-2 print:col-span-2 bg-slate-900 p-8 print:p-3 rounded-3xl print:rounded-2xl flex flex-col justify-between relative overflow-hidden group shadow-xl shadow-slate-900/10 break-inside-avoid">
        <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform">
          <Monitor size={120} />
        </div>
        <div className="flex justify-between items-start mb-6 print:mb-1 relative z-10">
          <div className="text-[10px] font-black text-amber-500 uppercase tracking-widest print:text-[7px]">Total Resolution</div>
          <Activity size={18} className="text-amber-500 print:scale-75" />
        </div>
        <div className="relative z-10">
          <div className="text-4xl lg:text-6xl print:text-xl font-black text-white font-mono tracking-tighter flex items-baseline gap-3 mb-3 print:mb-0.5">
            {result.resolutionX} <span className="text-amber-500 text-3xl print:text-base font-black">×</span> {result.resolutionY}
          </div>
          <div className="flex items-center gap-3">
             <span className="bg-white/10 backdrop-blur-md border border-white/10 text-white px-3 py-1 print:px-1.5 print:py-0 rounded-lg text-[10px] font-black uppercase tracking-wider print:text-[7px]">
                {(result.totalPixels / 1000000).toFixed(2)} Megapixels
             </span>
             <span className="text-slate-400 font-black text-[10px] uppercase tracking-widest print:text-[7px]">Pitch: P{pitch}</span>
          </div>
        </div>
      </div>

      {/* Physical Size */}
      <StatCard 
        label="Screen Dimensions" 
        value={
            <div className="flex flex-col leading-none gap-1">
                <span>{formatDim(result.actualWidth)}<span className="text-sm print:text-xs text-slate-400 ml-1 font-sans font-bold uppercase">m</span></span>
                <span className="text-slate-300 text-2xl print:text-base">× {formatDim(result.actualHeight)}<span className="text-xs print:text-[10px] ml-1 font-sans font-bold uppercase">m</span></span>
            </div>
        }
        subtext={`${(result.actualWidth * result.actualHeight / 1000000).toFixed(2)} m² Total Area`}
        icon={Ruler}
      />

      {/* Modules */}
      <StatCard 
        label="Modules" 
        value={`${result.cols} × ${result.rows}`}
        subtext={`${result.totalModules} Modules Total`}
        icon={Box}
      />

      {/* Power Consumption */}
      <StatCard 
        label="Power Usage" 
        value={
          <div className="flex flex-col leading-none gap-1">
            <span className="text-2xl print:text-lg">{formatPower(result.avgPower)} <span className="text-[10px] font-sans font-black text-slate-400 uppercase print:text-[8px]">Avg</span></span>
            <span className="text-lg print:text-sm text-slate-300">{formatPower(result.maxPower)} <span className="text-[10px] font-sans font-black text-slate-300 uppercase print:text-[8px]">Max</span></span>
          </div>
        }
        subtext="Estimated Draw"
        icon={Zap}
      />

      {/* Power Supplies */}
      <StatCard 
        label="Power Supplies" 
        value={<span>{result.psuCount} <span className="text-sm print:text-xs text-slate-400 ml-1 font-sans font-bold uppercase">Units</span></span>}
        subtext={`${result.psuWatts}W units`}
        icon={Cpu}
      />

       {/* Receiving Cards */}
       <StatCard 
        label="Receiving Cards" 
        value={<span>{result.receivingCardCount} <span className="text-sm print:text-xs text-slate-400 ml-1 font-sans font-bold uppercase">Cards</span></span>}
        subtext={`${result.receivingCardModel}`}
        icon={Layers}
      />

      {/* Controller Ports */}
      <StatCard 
        label="Controller Info" 
        value={<span className="text-4xl print:text-xl">{result.lanPorts} <span className="text-sm print:text-xs text-slate-400 font-sans font-bold uppercase">Ports</span></span>}
        subtext="Required 600k ports"
        icon={Network}
      />

      {/* Estimated Cost */}
      {result.estimatedCost !== undefined && result.estimatedCost > 0 && (
        <StatCard 
          label="Estimated Cost" 
          value={
            <span className="text-3xl xl:text-4xl print:text-xl font-black text-emerald-600">
              {result.estimatedCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} <span className="text-sm">AED</span>
            </span>
          }
          subtext="Based on m² price"
          icon={Activity}
          colorClass="text-emerald-600"
        />
      )}

    </div>
  );
};

export default StatsPanel;
