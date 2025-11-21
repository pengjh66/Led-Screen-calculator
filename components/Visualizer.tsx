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
      <div className="flex items-center justify-between bg-zinc-900/80 px-8 py-4 border-b border-zinc-800">
        <div className="text-sm uppercase font-bold tracking-wider text-zinc-400 flex items-center gap-3">
          <span className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse"></span>
          Schematic View
        </div>
        <div className="text-sm font-mono text-zinc-400">
          ASPECT RATIO <span className="text-white font-bold ml-2 text-base">{result.aspectRatio.toFixed(2)}:1</span>
        </div>
      </div>

      {/* Visualization Area */}
      <div className="w-full min-h-[500px] flex flex-col items-center justify-center p-8 bg-[#050505] relative overflow-hidden group">
        
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-[0.07]" 
             style={{ 
               backgroundImage: 'radial-gradient(#555 1px, transparent 1px)', 
               backgroundSize: '24px 24px' 
             }}>
        </div>

        {/* Constraint Container: Fixed height, max width */}
        <div className="relative z-10 w-full max-w-5xl h-[420px] flex items-center justify-center">
          
          {/* The Screen Schematic Box */}
          <div 
            className="relative shadow-2xl shadow-black transition-all duration-500 ease-out"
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
                  <div className="h-3 w-px bg-zinc-600"></div>
                  <div className="h-px w-full bg-zinc-700 flex items-center justify-center">
                     <span className="bg-[#050505] px-2 py-0.5 text-sm font-bold font-mono text-zinc-200 border border-zinc-800 rounded">
                       {result.actualWidth} mm
                     </span>
                  </div>
                  <div className="h-3 w-px bg-zinc-600"></div>
               </div>
            </div>

            {/* Left Dimension Line (Positioned relative to the screen box) */}
            <div className="absolute -left-12 h-full flex flex-col justify-center whitespace-nowrap">
               <div className="h-full flex flex-col items-center justify-between py-0">
                  <div className="w-3 h-px bg-zinc-600"></div>
                  <div className="w-px h-full bg-zinc-700 flex items-center justify-center relative">
                     <span className="absolute -rotate-90 bg-[#050505] px-2 py-0.5 text-sm font-bold font-mono text-zinc-200 border border-zinc-800 rounded">
                       {result.actualHeight} mm
                     </span>
                  </div>
                  <div className="w-3 h-px bg-zinc-600"></div>
               </div>
            </div>

            {/* Screen Frame */}
            <div className="absolute -inset-[2px] bg-zinc-800 ring-1 ring-black/50"></div>
            
            {/* Screen Content Area */}
            <div className="relative w-full h-full bg-[#080808] overflow-hidden">
              {showGrid ? (
                <div style={gridStyle}>
                  {Array.from({ length: result.totalModules }).map((_, i) => (
                    <div 
                      key={i} 
                      className="border-[0.5px] border-zinc-800/60 bg-zinc-900/20 hover:bg-blue-500/10 transition-colors"
                    />
                  ))}
                </div>
              ) : (
                <div className="w-full h-full flex items-center justify-center border border-zinc-800">
                   <span className="text-zinc-600 text-sm font-mono">Dense Module Grid</span>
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