import React, { useMemo, useState } from 'react';
import { 
  ZoomIn, 
  ZoomOut, 
  Maximize, 
  Monitor, 
  Grid3X3,
  Square
} from 'lucide-react';
import { CalculationResult, DimensionUnit, Language } from '../types';
import { translations } from '../translations';

interface VisualizerProps {
  result: CalculationResult;
  unit: DimensionUnit;
  lang: Language;
}

const Visualizer: React.FC<VisualizerProps> = ({ result, unit, lang }) => {
  const t = translations[lang];
  const [scale, setScale] = useState(1);

  // LED Dot Pattern Style
  const ledPatternStyle = {
    backgroundColor: '#0a0a0a',
    backgroundImage: 'radial-gradient(circle, rgba(255, 255, 255, 0.05) 1px, transparent 1px)',
    backgroundSize: '4px 4px',
  };

  const gridStyle = useMemo(() => {
    return {
      display: 'grid',
      gridTemplateColumns: `repeat(${result.cols}, 1fr)`,
      gridTemplateRows: `repeat(${result.rows}, 1fr)`,
      width: '100%',
      height: '100%',
      ...ledPatternStyle,
    };
  }, [result]);

  const showGrid = result.totalModules < 1200;

  const handleZoomIn = () => setScale(prev => Math.min(3, prev + 0.1));
  const handleZoomOut = () => setScale(prev => Math.max(0.2, prev - 0.1));
  const handleFit = () => setScale(1);

  const formatDim = (mm: number) => {
    let val = mm;
    if (unit === 'cm') val = mm / 10;
    if (unit === 'm') val = mm / 1000;
    return parseFloat(val.toFixed(3));
  };

  const isUltrawide = result.aspectRatio > 2.2;

  return (
    <div className="w-full flex flex-col bg-white">
      {/* Header Bar */}
      <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 flex-wrap gap-4 print:py-3 print:px-4">
        <div className="flex items-center gap-4">
          <div className="p-2.5 bg-amber-500 text-slate-900 rounded-xl shadow-lg shadow-amber-500/20">
            <Monitor size={20} />
          </div>
          <div className="flex flex-col">
            <span className="text-[11px] font-bold text-amber-600 uppercase tracking-widest print:text-xs">{t.info}</span>
            <span className="text-xs font-bold text-slate-900 print:text-sm">{t.scale}: {Math.round(scale * 100)}%</span>
          </div>
        </div>

        <div className="flex items-center gap-8">
          <div className="hidden md:flex items-center gap-6">
            <div className="flex flex-col items-end">
              <span className="text-[11px] font-bold text-slate-900 uppercase tracking-widest mb-0.5 print:text-xs">{t.aspectRatio}</span>
              <span className="text-base font-black text-slate-900 print:text-lg">{result.aspectRatio.toFixed(2)}:1</span>
            </div>
            <div className="h-10 w-px bg-slate-100"></div>
            <div className="flex flex-col items-end">
              <span className="text-[11px] font-bold text-slate-900 uppercase tracking-widest mb-0.5 print:text-xs">{t.resolution}</span>
              <span className="text-base font-black text-slate-900 print:text-lg">{result.resolutionX} × {result.resolutionY}</span>
            </div>
          </div>

          {/* Zoom Controls */}
          <div className="flex items-center bg-slate-50 rounded-xl p-1.5 gap-1 no-print border border-slate-100 shadow-inner">
              <button 
                  onClick={handleZoomOut} 
                  className="p-2 hover:bg-white hover:shadow-md rounded-lg text-slate-900 hover:text-amber-600 transition-all active:scale-90" 
                  title="Zoom Out"
              >
                  <ZoomOut size={18} />
              </button>
              <button 
                  onClick={handleZoomIn} 
                  className="p-2 hover:bg-white hover:shadow-md rounded-lg text-slate-900 hover:text-amber-600 transition-all active:scale-90" 
                  title="Zoom In"
              >
                  <ZoomIn size={18} />
              </button>
              <div className="w-px h-5 bg-slate-200 mx-1"></div>
              <button 
                  onClick={handleFit} 
                  className="px-4 py-2 text-[11px] font-bold text-slate-900 hover:bg-white hover:shadow-md rounded-lg transition-all uppercase tracking-widest active:scale-95"
                  title={t.reset}
              >
                  {t.reset}
              </button>
          </div>
        </div>
      </div>

      {/* Visualization Area */}
      <div className="w-full min-h-[500px] xl:min-h-[650px] print:min-h-[350px] flex flex-col items-center justify-center bg-slate-50/30 relative overflow-hidden group">
        
        {/* Background Grid */}
        <div className="absolute inset-0 opacity-[0.03]" 
             style={{ 
               backgroundImage: 'linear-gradient(#000 1px, transparent 1px), linear-gradient(90deg, #000 1px, transparent 1px)', 
               backgroundSize: '50px 50px' 
             }}>
        </div>

        {/* Transform Container */}
        <div 
            className="w-full h-full absolute inset-0 flex items-center justify-center transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]"
            style={{ transform: `scale(${scale})` }}
        >
          
          {/* The Screen Schematic Box */}
          <div 
            className="relative transition-all duration-700 ease-[cubic-bezier(0.23,1,0.32,1)]"
            style={{ 
              aspectRatio: `${result.actualWidth} / ${result.actualHeight}`,
              width: isUltrawide ? 'calc(100% - 200px)' : 'auto',
              height: isUltrawide ? 'auto' : 'calc(100% - 140px)',
              maxWidth: 'calc(100% - 200px)', 
              maxHeight: 'calc(100% - 140px)', 
            }}
          >
            
            {/* Dimension Labels */}
            {/* Top */}
            <div className="absolute -top-12 w-full flex flex-col items-center pointer-events-none">
               <div className="flex items-center gap-4 w-full">
                  <div className="h-4 w-0.5 bg-slate-900 rounded-full"></div>
                  <div className="h-px w-full bg-slate-900 flex items-center justify-center relative">
                     <div className="absolute inset-0 bg-gradient-to-r from-transparent via-slate-900 to-transparent opacity-50"></div>
                     <span className="relative z-10 bg-white px-4 py-1.5 text-[11px] font-bold font-mono text-slate-900 border-2 border-slate-100 rounded-full shadow-sm uppercase tracking-widest print:text-xs print:px-3 print:py-1">
                       {formatDim(result.actualWidth)} {t.meters}
                     </span>
                  </div>
                  <div className="h-4 w-0.5 bg-slate-900 rounded-full"></div>
               </div>
            </div>

            {/* Left */}
            <div className="absolute -left-14 h-full flex flex-col justify-center pointer-events-none">
               <div className="h-full flex flex-col items-center justify-between">
                  <div className="w-4 h-0.5 bg-slate-900 rounded-full"></div>
                  <div className="w-px h-full bg-slate-900 flex items-center justify-center relative">
                     <div className="absolute inset-0 bg-gradient-to-b from-transparent via-slate-900 to-transparent opacity-50"></div>
                     <span className="absolute -rotate-90 bg-white px-4 py-1.5 text-[11px] font-bold font-mono text-slate-900 border-2 border-slate-100 rounded-full shadow-sm uppercase tracking-widest whitespace-nowrap print:text-xs print:px-3 print:py-1">
                       {formatDim(result.actualHeight)} {t.meters}
                     </span>
                  </div>
                  <div className="w-4 h-0.5 bg-slate-900 rounded-full"></div>
               </div>
            </div>

            {/* Screen Content Area */}
            <div className="relative w-full h-full bg-slate-950 rounded-xl overflow-hidden shadow-[0_35px_60px_-15px_rgba(0,0,0,0.3)] ring-1 ring-white/10">
              {showGrid ? (
                <div style={gridStyle}>
                  {Array.from({ length: result.totalModules }).map((_, i) => (
                    <div 
                      key={i} 
                      className="border-[0.5px] border-white/10 transition-colors relative"
                    >
                        <div className="absolute inset-0 bg-amber-500/0 hover:bg-amber-500/30 transition-colors cursor-crosshair"></div>
                    </div>
                  ))}
                </div>
              ) : (
                <div 
                    className="w-full h-full flex items-center justify-center"
                    style={ledPatternStyle}
                >
                   <div className="flex flex-col items-center gap-3 bg-black/60 backdrop-blur-xl px-8 py-6 rounded-[2rem] border border-white/20 shadow-2xl">
                       <div className="p-3 bg-amber-500 rounded-2xl shadow-lg shadow-amber-500/20">
                          <Grid3X3 className="text-slate-900" size={28} />
                       </div>
                       <span className="text-white text-sm font-black uppercase tracking-[0.2em]">
                           {result.totalModules} {t.modules}
                       </span>
                   </div>
                </div>
              )}
            </div>

            {/* Corner Markers */}
            <div className="absolute -top-2 -left-2 w-4 h-4 border-t-2 border-l-2 border-amber-500 rounded-tl-sm"></div>
            <div className="absolute -top-2 -right-2 w-4 h-4 border-t-2 border-r-2 border-amber-500 rounded-tr-sm"></div>
            <div className="absolute -bottom-2 -left-2 w-4 h-4 border-b-2 border-l-2 border-amber-500 rounded-bl-sm"></div>
            <div className="absolute -bottom-2 -right-2 w-4 h-4 border-b-2 border-r-2 border-amber-500 rounded-br-sm"></div>
          </div>
        </div>

        {/* Info Badge */}
        <div className="absolute bottom-8 right-8 no-print">
          <div className="bg-white/90 backdrop-blur-xl border border-slate-200 px-6 py-3 rounded-2xl shadow-xl flex items-center gap-6">
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-slate-900 uppercase tracking-widest mb-0.5">{t.moduleGridShort}</span>
              <span className="text-sm font-black text-slate-900">{result.cols}W × {result.rows}H</span>
            </div>
            <div className="w-px h-8 bg-slate-200"></div>
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-slate-900 uppercase tracking-widest mb-0.5">{t.totalAreaShort}</span>
              <span className="text-sm font-black text-slate-900">{(result.actualWidth * result.actualHeight / 1000000).toFixed(2)} {t.meters}²</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Visualizer;
