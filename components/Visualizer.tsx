import React, { useMemo, useState } from 'react';
import { 
  ZoomIn, 
  ZoomOut, 
  Maximize, 
  Monitor, 
  Grid3X3,
  Square
} from 'lucide-react';
import { CalculationResult, DimensionUnit } from '../types';

interface VisualizerProps {
  result: CalculationResult;
  unit: DimensionUnit;
}

const Visualizer: React.FC<VisualizerProps> = ({ result, unit }) => {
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
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-amber-50 rounded-lg text-amber-600">
            <Monitor size={18} />
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] font-black text-amber-600 uppercase tracking-widest">Schematic View</span>
            <span className="text-xs font-bold text-slate-400">Scale: {Math.round(scale * 100)}%</span>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="hidden md:flex items-center gap-4">
            <div className="flex flex-col items-end">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Aspect Ratio</span>
              <span className="text-sm font-black text-slate-900">{result.aspectRatio.toFixed(2)}:1</span>
            </div>
            <div className="h-8 w-px bg-gray-100"></div>
            <div className="flex flex-col items-end">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Resolution</span>
              <span className="text-sm font-black text-slate-900">{result.resolutionX} × {result.resolutionY}</span>
            </div>
          </div>

          {/* Zoom Controls */}
          <div className="flex items-center bg-gray-50 rounded-xl p-1 gap-1 no-print border border-gray-100">
              <button 
                  onClick={handleZoomOut} 
                  className="p-2 hover:bg-white hover:shadow-sm rounded-lg text-slate-400 hover:text-amber-600 transition-all" 
                  title="Zoom Out"
              >
                  <ZoomOut size={16} />
              </button>
              <button 
                  onClick={handleZoomIn} 
                  className="p-2 hover:bg-white hover:shadow-sm rounded-lg text-slate-400 hover:text-amber-600 transition-all" 
                  title="Zoom In"
              >
                  <ZoomIn size={16} />
              </button>
              <div className="w-px h-4 bg-gray-200 mx-1"></div>
              <button 
                  onClick={handleFit} 
                  className="px-3 py-1.5 text-[10px] font-black text-slate-600 hover:bg-white hover:shadow-sm rounded-lg transition-all uppercase tracking-widest"
                  title="Reset to Fit"
              >
                  Fit
              </button>
          </div>
        </div>
      </div>

      {/* Visualization Area */}
      <div className="w-full min-h-[500px] xl:min-h-[650px] print:min-h-[300px] flex flex-col items-center justify-center bg-gray-50/50 relative overflow-hidden group">
        
        {/* Background Grid */}
        <div className="absolute inset-0 opacity-[0.05]" 
             style={{ 
               backgroundImage: 'linear-gradient(#000 1px, transparent 1px), linear-gradient(90deg, #000 1px, transparent 1px)', 
               backgroundSize: '40px 40px' 
             }}>
        </div>

        {/* Transform Container */}
        <div 
            className="w-full h-full absolute inset-0 flex items-center justify-center transition-transform duration-300 ease-out"
            style={{ transform: `scale(${scale})` }}
        >
          
          {/* The Screen Schematic Box */}
          <div 
            className="relative transition-all duration-500 ease-out"
            style={{ 
              aspectRatio: `${result.actualWidth} / ${result.actualHeight}`,
              width: isUltrawide ? 'calc(100% - 160px)' : 'auto',
              height: isUltrawide ? 'auto' : 'calc(100% - 100px)',
              maxWidth: 'calc(100% - 160px)', 
              maxHeight: 'calc(100% - 100px)', 
            }}
          >
            
            {/* Dimension Labels */}
            {/* Top */}
            <div className="absolute -top-10 w-full flex flex-col items-center pointer-events-none">
               <div className="flex items-center gap-3 w-full">
                  <div className="h-3 w-px bg-slate-300"></div>
                  <div className="h-px w-full bg-slate-200 flex items-center justify-center">
                     <span className="bg-white px-3 py-1 text-[10px] font-black font-mono text-slate-900 border border-gray-200 rounded-full shadow-sm uppercase tracking-widest">
                       {formatDim(result.actualWidth)} {unit}
                     </span>
                  </div>
                  <div className="h-3 w-px bg-slate-300"></div>
               </div>
            </div>

            {/* Left */}
            <div className="absolute -left-12 h-full flex flex-col justify-center pointer-events-none">
               <div className="h-full flex flex-col items-center justify-between">
                  <div className="w-3 h-px bg-slate-300"></div>
                  <div className="w-px h-full bg-slate-200 flex items-center justify-center relative">
                     <span className="absolute -rotate-90 bg-white px-3 py-1 text-[10px] font-black font-mono text-slate-900 border border-gray-200 rounded-full shadow-sm uppercase tracking-widest whitespace-nowrap">
                       {formatDim(result.actualHeight)} {unit}
                     </span>
                  </div>
                  <div className="w-3 h-px bg-slate-300"></div>
               </div>
            </div>

            {/* Screen Content Area */}
            <div className="relative w-full h-full bg-slate-900 rounded-lg overflow-hidden shadow-2xl ring-8 ring-slate-900/5">
              {showGrid ? (
                <div style={gridStyle}>
                  {Array.from({ length: result.totalModules }).map((_, i) => (
                    <div 
                      key={i} 
                      className="border-[0.5px] border-white/5 transition-colors relative"
                    >
                        <div className="absolute inset-0 bg-amber-500/0 hover:bg-amber-500/20 transition-colors"></div>
                    </div>
                  ))}
                </div>
              ) : (
                <div 
                    className="w-full h-full flex items-center justify-center"
                    style={ledPatternStyle}
                >
                   <div className="flex flex-col items-center gap-2 bg-black/40 backdrop-blur-md px-6 py-4 rounded-2xl border border-white/10">
                       <Grid3X3 className="text-amber-500" size={24} />
                       <span className="text-white text-xs font-black uppercase tracking-widest">
                           {result.totalModules} Modules
                       </span>
                   </div>
                </div>
              )}
            </div>

            {/* Corner Markers */}
            <div className="absolute -top-1 -left-1 w-2 h-2 border-t-2 border-l-2 border-amber-500"></div>
            <div className="absolute -top-1 -right-1 w-2 h-2 border-t-2 border-r-2 border-amber-500"></div>
            <div className="absolute -bottom-1 -left-1 w-2 h-2 border-b-2 border-l-2 border-amber-500"></div>
            <div className="absolute -bottom-1 -right-1 w-2 h-2 border-b-2 border-r-2 border-amber-500"></div>
          </div>
        </div>

        {/* Info Badge */}
        <div className="absolute bottom-6 right-6 no-print">
          <div className="bg-white/80 backdrop-blur-md border border-gray-200 px-4 py-2 rounded-xl shadow-sm flex items-center gap-3">
            <div className="flex flex-col">
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Module Grid</span>
              <span className="text-xs font-black text-slate-900">{result.cols}W × {result.rows}H</span>
            </div>
            <div className="w-px h-6 bg-gray-200"></div>
            <div className="flex flex-col">
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Total Area</span>
              <span className="text-xs font-black text-slate-900">{(result.actualWidth * result.actualHeight / 1000000).toFixed(2)} m²</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Visualizer;
