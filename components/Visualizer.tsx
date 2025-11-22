import React, { useMemo, useState } from 'react';
import { CalculationResult, DimensionUnit } from '../types';

interface VisualizerProps {
  result: CalculationResult;
  unit: DimensionUnit;
}

const Visualizer: React.FC<VisualizerProps> = ({ result, unit }) => {
  const [scale, setScale] = useState(1);

  const gridStyle = useMemo(() => {
    return {
      display: 'grid',
      gridTemplateColumns: `repeat(${result.cols}, 1fr)`,
      gridTemplateRows: `repeat(${result.rows}, 1fr)`,
      width: '100%',
      height: '100%',
    };
  }, [result]);

  const showGrid = result.totalModules < 1200;

  // Heuristic to decide fit strategy
  // Container is approx 2:1 (Max Width ~900px / Height 420px)
  // If screen is wider than 2:1, fit to Width. Otherwise fit to Height.
  const isUltrawide = result.aspectRatio > 2.0;

  const handleZoomIn = () => setScale(prev => Math.min(3, prev + 0.1));
  const handleZoomOut = () => setScale(prev => Math.max(0.2, prev - 0.1));
  const handleFit = () => setScale(1);

  const formatDim = (mm: number) => {
    let val = mm;
    if (unit === 'cm') val = mm / 10;
    if (unit === 'm') val = mm / 1000;
    return parseFloat(val.toFixed(3));
  };

  return (
    <div className="w-full flex flex-col">
      {/* Header Bar */}
      <div className="flex items-center justify-between bg-white px-4 md:px-8 py-4 print:py-2 print:px-4 border-b border-gray-200 flex-wrap gap-4">
        <div className="text-sm uppercase font-bold tracking-wider text-slate-500 flex items-center gap-3">
          <span className="w-2.5 h-2.5 bg-orange-500 rounded-full animate-pulse print:hidden"></span>
          Schematic View
        </div>

        {/* Zoom Controls - Hidden on Print */}
        <div className="flex items-center bg-gray-100 rounded-lg p-1 gap-1 order-3 md:order-2 no-print">
            <button 
                onClick={handleZoomOut} 
                className="p-1.5 hover:bg-white rounded-md text-slate-600 transition-colors focus:outline-none focus:ring-2 focus:ring-orange-200" 
                title="Zoom Out"
            >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                </svg>
            </button>
            <span className="text-xs font-mono text-slate-500 w-10 text-center select-none">{Math.round(scale * 100)}%</span>
            <button 
                onClick={handleZoomIn} 
                className="p-1.5 hover:bg-white rounded-md text-slate-600 transition-colors focus:outline-none focus:ring-2 focus:ring-orange-200" 
                title="Zoom In"
            >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
            </button>
            <div className="w-px h-4 bg-gray-300 mx-1"></div>
            <button 
                onClick={handleFit} 
                className="px-2 py-1 text-xs font-bold text-slate-600 hover:bg-white rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-orange-200"
                title="Reset to Fit"
            >
                FIT
            </button>
        </div>

        <div className="text-sm font-mono text-slate-500 order-2 md:order-3">
          ASPECT RATIO <span className="text-slate-800 font-bold ml-2 text-base">{result.aspectRatio.toFixed(2)}:1</span>
        </div>
      </div>

      {/* Visualization Area */}
      {/* Reduced min-height and padding for print to save vertical space */}
      <div className="w-full min-h-[500px] print:min-h-[260px] print:h-[260px] flex flex-col items-center justify-center p-8 print:p-4 bg-gray-50 relative overflow-hidden group">
        
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-[0.03]" 
             style={{ 
               backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', 
               backgroundSize: '24px 24px' 
             }}>
        </div>

        {/* Constraint Container: Fixed height, max width */}
        <div 
            className="relative z-10 w-full max-w-5xl h-[420px] print:h-[240px] flex items-center justify-center transition-transform duration-200 ease-out"
            style={{ transform: `scale(${scale})` }}
        >
          
          {/* The Screen Schematic Box */}
          <div 
            className="relative shadow-2xl shadow-slate-400/20 transition-all duration-500 ease-out"
            style={{ 
              aspectRatio: `${result.actualWidth} / ${result.actualHeight}`,
              // Dynamic constraints to ensure perfect aspect ratio fit
              height: isUltrawide ? 'auto' : '100%',
              width: isUltrawide ? '100%' : 'auto',
              maxHeight: '100%',
              maxWidth: '100%'
            }}
          >
            
            {/* Top Dimension Line (Positioned relative to the screen box) */}
            <div className="absolute -top-10 w-full flex flex-col items-center whitespace-nowrap">
               <div className="flex items-center gap-2 w-full">
                  <div className="h-3 w-px bg-slate-400"></div>
                  <div className="h-px w-full bg-slate-300 flex items-center justify-center">
                     <span className="bg-white px-2 py-0.5 text-sm font-bold font-mono text-slate-800 border border-gray-200 rounded shadow-sm">
                       {formatDim(result.actualWidth)} {unit}
                     </span>
                  </div>
                  <div className="h-3 w-px bg-slate-400"></div>
               </div>
            </div>

            {/* Left Dimension Line (Positioned relative to the screen box) */}
            <div className="absolute -left-12 h-full flex flex-col justify-center whitespace-nowrap">
               <div className="h-full flex flex-col items-center justify-between py-0">
                  <div className="w-3 h-px bg-slate-400"></div>
                  <div className="w-px h-full bg-slate-300 flex items-center justify-center relative">
                     <span className="absolute -rotate-90 bg-white px-2 py-0.5 text-sm font-bold font-mono text-slate-800 border border-gray-200 rounded shadow-sm">
                       {formatDim(result.actualHeight)} {unit}
                     </span>
                  </div>
                  <div className="w-3 h-px bg-slate-400"></div>
               </div>
            </div>

            {/* Screen Frame */}
            <div className="absolute -inset-[2px] bg-slate-800 ring-1 ring-black/10"></div>
            
            {/* Screen Content Area - Keeping this dark to represent an LED screen */}
            <div className="relative w-full h-full bg-[#1a1a1a] overflow-hidden">
              {showGrid ? (
                <div style={gridStyle}>
                  {Array.from({ length: result.totalModules }).map((_, i) => (
                    <div 
                      key={i} 
                      className="border-[0.5px] border-white/10 bg-white/5 hover:bg-orange-500/20 transition-colors"
                    />
                  ))}
                </div>
              ) : (
                <div className="w-full h-full flex items-center justify-center border border-white/10">
                   <span className="text-white/30 text-sm font-mono">Dense Module Grid</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Visualizer;