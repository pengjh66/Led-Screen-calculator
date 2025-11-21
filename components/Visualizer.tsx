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

  return (
    <div className="w-full flex flex-col">
      {/* Header Bar */}
      <div className="flex items-center justify-between bg-[#0F0F0F] px-6 py-3 border-b border-zinc-800">
        <div className="text-[11px] uppercase font-bold tracking-wider text-zinc-400 flex items-center gap-2">
          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
          Schematic Preview
        </div>
        <div className="text-[11px] font-mono text-zinc-500">
          ASPECT RATIO <span className="text-zinc-300 ml-1">{result.aspectRatio.toFixed(2)}:1</span>
        </div>
      </div>

      {/* Visualization Area */}
      <div className="w-full min-h-[450px] flex flex-col items-center justify-center p-12 bg-[#050505] relative overflow-hidden group">
        
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-[0.05]" 
             style={{ 
               backgroundImage: 'radial-gradient(#333 1px, transparent 1px)', 
               backgroundSize: '20px 20px' 
             }}>
        </div>

        <div className="relative w-full max-w-3xl flex items-center justify-center z-10">
          
          {/* Top Dimension Line */}
          <div className="absolute -top-8 w-full flex flex-col items-center opacity-50 group-hover:opacity-100 transition-opacity">
            <div className="flex items-center gap-2 w-full">
               <div className="h-2 w-px bg-zinc-600"></div>
               <div className="h-px w-full bg-zinc-700 flex items-center justify-center">
                  <span className="bg-[#050505] px-2 text-[10px] font-mono text-zinc-300">
                    {result.actualWidth} mm
                  </span>
               </div>
               <div className="h-2 w-px bg-zinc-600"></div>
            </div>
          </div>

          {/* Left Dimension Line */}
          <div className="absolute -left-8 h-full flex flex-col justify-center opacity-50 group-hover:opacity-100 transition-opacity">
            <div className="h-full flex flex-col items-center justify-between py-0">
               <div className="w-2 h-px bg-zinc-600"></div>
               <div className="w-px h-full bg-zinc-700 flex items-center justify-center relative">
                  <span className="absolute -rotate-90 bg-[#050505] px-2 text-[10px] font-mono text-zinc-300 whitespace-nowrap">
                    {result.actualHeight} mm
                  </span>
               </div>
               <div className="w-2 h-px bg-zinc-600"></div>
            </div>
          </div>

          {/* The Screen Schematic */}
          <div 
            className="relative transition-all duration-500 ease-out shadow-2xl shadow-black"
            style={{ 
              aspectRatio: `${result.actualWidth} / ${result.actualHeight}`,
              width: '100%',
              maxHeight: '380px',
            }}
          >
            {/* Screen Frame */}
            <div className="absolute -inset-[1px] bg-zinc-800"></div>
            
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
                   <span className="text-zinc-700 text-xs font-mono">High Density Grid</span>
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