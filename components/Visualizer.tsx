import React, { useMemo, useState } from 'react';
import { CalculationResult, DimensionUnit } from '../types';

interface VisualizerProps {
  result: CalculationResult;
  unit: DimensionUnit;
}

const Visualizer: React.FC<VisualizerProps> = ({ result, unit }) => {
  const [scale, setScale] = useState(1);

  // LED Dot Pattern Style - Moved to useMemo to be applied to container
  const ledPatternStyle = {
    backgroundColor: '#111',
    backgroundImage: 'radial-gradient(circle, rgba(60, 60, 60, 0.5) 1.5px, transparent 1.5px)',
    backgroundSize: '6px 6px', // Creates the dot matrix look
  };

  const gridStyle = useMemo(() => {
    return {
      display: 'grid',
      gridTemplateColumns: `repeat(${result.cols}, 1fr)`,
      gridTemplateRows: `repeat(${result.rows}, 1fr)`,
      width: '100%',
      height: '100%',
      ...ledPatternStyle, // Apply texture to the main container for performance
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

  // Logic to determine sizing strategy
  // If screen is very wide (> 2:1), we constrain by Width.
  // Otherwise (Standard 16:9, 4:3, or Portrait), we constrain by Height.
  const isUltrawide = result.aspectRatio > 2.2;

  return (
    <div className="w-full flex flex-col">
      {/* Header Bar */}
      <div className="flex items-center justify-between bg-white px-4 md:px-8 py-4 print:py-2 print:px-4 border-b border-gray-200 flex-wrap gap-4">
        <div className="text-sm uppercase font-extrabold tracking-wider text-amber-600 flex items-center gap-3">
          <span className="w-3 h-3 bg-amber-500 rounded-full animate-pulse print:hidden shadow shadow-amber-500/50"></span>
          Schematic View
        </div>

        {/* Zoom Controls - Hidden on Print */}
        <div className="flex items-center bg-gray-100 rounded-lg p-1 gap-1 order-3 md:order-2 no-print">
            <button 
                onClick={handleZoomOut} 
                className="p-1.5 hover:bg-white rounded-md text-slate-800 transition-colors focus:outline-none focus:ring-2 focus:ring-amber-200" 
                title="Zoom Out"
            >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M20 12H4" />
                </svg>
            </button>
            <span className="text-xs font-black text-black w-10 text-center select-none">{Math.round(scale * 100)}%</span>
            <button 
                onClick={handleZoomIn} 
                className="p-1.5 hover:bg-white rounded-md text-slate-800 transition-colors focus:outline-none focus:ring-2 focus:ring-amber-200" 
                title="Zoom In"
            >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" />
                </svg>
            </button>
            <div className="w-px h-4 bg-gray-300 mx-1"></div>
            <button 
                onClick={handleFit} 
                className="px-2 py-1 text-xs font-black text-slate-800 hover:bg-white rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-amber-200"
                title="Reset to Fit"
            >
                FIT
            </button>
        </div>

        <div className="text-sm font-bold text-amber-600 order-2 md:order-3 flex items-baseline gap-2">
          ASPECT RATIO <span className="text-black font-black text-xl">{result.aspectRatio.toFixed(2)}:1</span>
        </div>
      </div>

      {/* Visualization Area */}
      {/* Increased min-height for larger default view */}
      <div className="w-full min-h-[600px] xl:min-h-[750px] print:min-h-[240px] print:h-[240px] flex flex-col items-center justify-center bg-gray-50 relative overflow-hidden group">
        
        {/* Background Pattern (Environment) */}
        <div className="absolute inset-0 opacity-[0.03]" 
             style={{ 
               backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', 
               backgroundSize: '24px 24px' 
             }}>
        </div>

        {/* Transform Container for Zoom */}
        <div 
            className="w-full h-full absolute inset-0 flex items-center justify-center transition-transform duration-200 ease-out"
            style={{ transform: `scale(${scale})` }}
        >
          
          {/* The Screen Schematic Box */}
          <div 
            className="relative shadow-2xl shadow-slate-400/20 transition-all duration-500 ease-out ring-1 ring-black/10"
            style={{ 
              aspectRatio: `${result.actualWidth} / ${result.actualHeight}`,
              
              // Sizing Logic:
              // If Ultrawide: Fill Width, Height Auto
              // If Standard/Tall: Fill Height, Width Auto
              // We use calc() to reserve exactly 120px horizontal and 80px vertical for dimension labels
              width: isUltrawide ? 'calc(100% - 120px)' : 'auto',
              height: isUltrawide ? 'auto' : 'calc(100% - 80px)',
              
              // Safety caps to ensure it never exceeds the container minus margins
              maxWidth: 'calc(100% - 120px)', 
              maxHeight: 'calc(100% - 80px)', 
              
              minWidth: '0',
              minHeight: '0',
            }}
          >
            
            {/* Top Dimension Line */}
            <div className="absolute -top-8 w-full flex flex-col items-center whitespace-nowrap pointer-events-none">
               <div className="flex items-center gap-2 w-full">
                  <div className="h-2 w-px bg-slate-400"></div>
                  <div className="h-px w-full bg-slate-300 flex items-center justify-center">
                     <span className="bg-white px-2 py-0.5 text-xs font-black font-mono text-black border border-gray-200 rounded shadow-sm">
                       {formatDim(result.actualWidth)} {unit}
                     </span>
                  </div>
                  <div className="h-2 w-px bg-slate-400"></div>
               </div>
            </div>

            {/* Left Dimension Line */}
            <div className="absolute -left-10 h-full flex flex-col justify-center whitespace-nowrap pointer-events-none">
               <div className="h-full flex flex-col items-center justify-between py-0">
                  <div className="w-2 h-px bg-slate-400"></div>
                  <div className="w-px h-full bg-slate-300 flex items-center justify-center relative">
                     <span className="absolute -rotate-90 bg-white px-2 py-0.5 text-xs font-black font-mono text-black border border-gray-200 rounded shadow-sm">
                       {formatDim(result.actualHeight)} {unit}
                     </span>
                  </div>
                  <div className="w-2 h-px bg-slate-400"></div>
               </div>
            </div>

            
            {/* Screen Content Area */}
            <div className="relative w-full h-full bg-[#050505] overflow-hidden">
              {showGrid ? (
                <div style={gridStyle}>
                  {Array.from({ length: result.totalModules }).map((_, i) => (
                    <div 
                      key={i} 
                      className="border-[0.5px] border-white/5 transition-colors relative"
                    >
                        {/* Hover effect highlight */}
                        <div className="absolute inset-0 bg-amber-500/0 hover:bg-amber-500/30 transition-colors"></div>
                    </div>
                  ))}
                </div>
              ) : (
                // Dense mode: Apply texture to the whole container
                <div 
                    className="w-full h-full flex items-center justify-center border border-white/10"
                    style={ledPatternStyle}
                >
                   <span className="text-white/70 text-sm font-bold bg-black/60 px-3 py-1 rounded backdrop-blur-sm border border-white/10">
                       Dense Module Grid ({result.totalModules})
                   </span>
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