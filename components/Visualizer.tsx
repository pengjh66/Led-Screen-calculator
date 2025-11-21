import React, { useMemo } from 'react';
import { CalculationResult } from '../types';

interface VisualizerProps {
  result: CalculationResult;
}

const Visualizer: React.FC<VisualizerProps> = ({ result }) => {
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

  return (
    <div className="w-full flex flex-col">
      {/* Header Bar */}
      <div className="flex items-center justify-between bg-white px-8 py-4 border-b border-gray-200">
        <div className="text-sm uppercase font-bold tracking-wider text-slate-500 flex items-center gap-3">
          <span className="w-2.5 h-2.5 bg-orange-500 rounded-full animate-pulse"></span>
          Schematic View
        </div>
        <div className="text-sm font-mono text-slate-500">
          ASPECT RATIO <span className="text-slate-800 font-bold ml-2 text-base">{result.aspectRatio.toFixed(2)}:1</span>
        </div>
      </div>

      {/* Visualization Area */}
      <div className="w-full min-h-[500px] flex flex-col items-center justify-center p-8 bg-gray-50 relative overflow-hidden group">
        
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-[0.03]" 
             style={{ 
               backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', 
               backgroundSize: '24px 24px' 
             }}>
        </div>

        {/* Constraint Container: Fixed height, max width */}
        <div className="relative z-10 w-full max-w-5xl h-[420px] flex items-center justify-center">
          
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
                       {result.actualWidth} mm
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
                       {result.actualHeight} mm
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