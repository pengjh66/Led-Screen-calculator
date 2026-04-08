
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
  Layers,
  Cable
} from 'lucide-react';
import { CalculationResult, DimensionUnit, Language } from '../types';
import { translations } from '../translations';

interface StatsPanelProps {
  result: CalculationResult;
  pitch: number;
  unit: DimensionUnit;
  pricePerSqm?: number;
  lang: Language;
}

const StatsPanel: React.FC<StatsPanelProps> = ({ result, pitch, pricePerSqm, lang }) => {
  const t = translations[lang];
  
  const formatDim = (mm: number) => {
    return parseFloat((mm / 1000).toFixed(3));
  };

  const formatPower = (watts: number) => {
    if (watts >= 1000) return (watts / 1000).toFixed(2) + ' kW';
    return watts + ' W';
  };

  const StatCard = ({ label, value, subtext, icon: Icon, colorClass = "text-amber-600" }: { label: string, value: React.ReactNode, subtext?: string, icon: any, colorClass?: string }) => (
    <div className="bg-white border border-slate-200 p-6 print:p-2 rounded-2xl flex flex-col justify-between hover:border-amber-400 hover:shadow-xl hover:shadow-amber-500/5 transition-all duration-300 group h-full shadow-sm break-inside-avoid">
      <div className="flex justify-between items-start mb-6 print:mb-1">
        <div className={`text-[11px] font-bold ${colorClass} uppercase tracking-wider group-hover:translate-x-1 transition-transform print:text-[10px]`}>{label}</div>
        <div className="text-slate-900 group-hover:text-amber-500 transition-colors transform group-hover:scale-110 duration-300 print:scale-75 print:origin-top-right">
          <Icon size={20} />
        </div>
      </div>
      <div>
        <div className="text-3xl xl:text-4xl print:text-xl font-black text-slate-900 font-mono tracking-tight">{value}</div>
        {subtext && <div className="text-[11px] text-slate-900 mt-2 print:mt-0.5 font-medium uppercase tracking-wide print:text-[10px]">{subtext}</div>}
      </div>
    </div>
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 print:grid-cols-4 gap-6 print:gap-1">
      
      {/* Resolution */}
      <div className="md:col-span-2 print:col-span-2 bg-slate-900 p-8 print:p-2 rounded-3xl print:rounded-2xl flex flex-col justify-between relative overflow-hidden group shadow-xl shadow-slate-900/20 break-inside-avoid">
        <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
          <Monitor size={140} className="text-white" />
        </div>
        <div className="flex justify-between items-start mb-8 print:mb-1 relative z-10">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-pulse"></div>
            <div className="text-[11px] font-bold text-amber-500 uppercase tracking-widest print:text-[10px]">{t.totalResolution}</div>
          </div>
          <Activity size={20} className="text-amber-500 print:scale-90" />
        </div>
        <div className="relative z-10">
          <div className="text-5xl lg:text-7xl print:text-4xl font-black text-white font-mono tracking-tighter flex items-baseline gap-4 mb-4 print:mb-2">
            {result.resolutionX} <span className="text-amber-500 text-4xl print:text-2xl font-black opacity-80">×</span> {result.resolutionY}
          </div>
          <div className="flex items-center gap-4">
             <span className="bg-amber-500 text-slate-900 px-4 py-1.5 print:px-3 print:py-1 rounded-full text-[11px] font-black uppercase tracking-wider print:text-[10px] shadow-lg shadow-amber-500/20">
                {(result.totalPixels / 1000000).toFixed(2)} {t.megapixelsShort}
             </span>
             <div className="h-4 w-px bg-white/20"></div>
             <span className="text-slate-100 font-bold text-[11px] uppercase tracking-widest print:text-[10px]">{t.pitch}: P{pitch}</span>
          </div>
        </div>
      </div>

      {/* Physical Size */}
      <StatCard 
        label={t.screenDimensions} 
        value={
            <div className="flex flex-col leading-none gap-1">
                <span>{formatDim(result.actualWidth)}<span className="text-sm print:text-xs text-slate-900 ml-1 font-sans font-bold uppercase">{t.meters}</span></span>
                <span className="text-slate-900 text-2xl print:text-base">× {formatDim(result.actualHeight)}<span className="text-xs print:text-[10px] ml-1 font-sans font-bold uppercase">{t.meters}</span></span>
            </div>
        }
        subtext={`${(result.actualWidth * result.actualHeight / 1000000).toFixed(2)} ${t.meters}² ${t.totalArea}`}
        icon={Ruler}
      />

      {/* Modules */}
      <StatCard 
        label={t.modules} 
        value={`${result.cols} × ${result.rows}`}
        subtext={`${result.totalModules} ${t.totalModules}`}
        icon={Box}
      />

      {/* Power Consumption */}
      <StatCard 
        label={t.powerUsage} 
        value={
          <div className="flex flex-col leading-none gap-1">
            <span className="text-2xl print:text-lg">{formatPower(result.avgPower)} <span className="text-[10px] font-sans font-black text-slate-900 uppercase print:text-[10px]">{t.avg}</span></span>
            <span className="text-lg print:text-sm text-slate-900">{formatPower(result.maxPower)} <span className="text-[10px] font-sans font-black text-slate-900 uppercase print:text-[10px]">{t.max}</span></span>
          </div>
        }
        subtext={t.estimatedDraw}
        icon={Zap}
      />

      {/* Power Supplies */}
      <StatCard 
        label={t.powerSupplies} 
        value={<span>{result.psuCount} <span className="text-sm print:text-xs text-slate-900 ml-1 font-sans font-bold uppercase">{t.units}</span></span>}
        subtext={`${result.psuWatts}${t.psuWatts}`}
        icon={Cpu}
      />

       {/* Receiving Cards */}
       <StatCard 
        label={t.receivingCards} 
        value={<span>{result.receivingCardCount} <span className="text-sm print:text-xs text-slate-900 ml-1 font-sans font-bold uppercase">{t.cards}</span></span>}
        subtext={`${result.receivingCardModel}`}
        icon={Layers}
      />

      {/* Power Cables */}
      <StatCard 
        label={t.powerCables} 
        value={<span>{result.powerCables} <span className="text-sm print:text-xs text-slate-900 ml-1 font-sans font-bold uppercase">{t.sets}</span></span>}
        subtext={`${t.cableType} (${t.cableLoad})`}
        icon={Cable}
      />

      {/* Controller Ports */}
      <StatCard 
        label={t.controllerInfo} 
        value={<span className="text-4xl print:text-xl">{result.lanPorts} <span className="text-sm print:text-xs text-slate-900 font-sans font-bold uppercase">{t.ports}</span></span>}
        subtext={t.requiredPorts}
        icon={Network}
      />

      {/* Unit Price */}
      {pricePerSqm !== undefined && pricePerSqm > 0 && (
        <StatCard 
          label={t.unitPrice} 
          value={
            <span className="text-3xl xl:text-4xl print:text-xl font-black text-slate-900">
              {pricePerSqm.toLocaleString()} <span className="text-sm">AED/{t.meters}²</span>
            </span>
          }
          subtext={t.basedOnPrice}
          icon={Activity}
        />
      )}

      {/* Estimated Cost */}
      {pricePerSqm !== undefined && pricePerSqm > 0 && (
        <StatCard 
          label={t.estimatedCost} 
          value={
            <span className="text-3xl xl:text-4xl print:text-xl font-black text-emerald-600">
              {(result.estimatedCost || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} <span className="text-sm">AED</span>
            </span>
          }
          subtext={t.totalProjectEstimate}
          icon={Activity}
          colorClass="text-emerald-600"
        />
      )}

    </div>
  );
};

export default StatsPanel;
