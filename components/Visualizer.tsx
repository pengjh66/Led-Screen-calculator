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

  // Render a limited number of cells to prevent DOM overload if grid is huge
  const showGrid = result.totalModules < 1200;

  return (
    <div className="w-full flex flex-col gap-4">
      {/* Header Bar */}
      <div className="flex items-center justify-between bg-slate-800/50 p-3 rounded-lg border border-slate-700">
        <div className="text-sm font-medium text-slate-300 flex items-center gap-2">
          <svg className="w-4 h-4 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
          </svg>
          Technical Layout
        </div>
        <div className="px-3 text-xs font-mono text-blue-400/80 border-l border-slate-700 pl-3">
          AspectRatio: {result.aspectRatio.toFixed(2)}:1
        </div>
      </div>

      {/* Visualization Area */}
      <div className="w-full min-h-[400px] flex flex-col items-center justify-center p-12 bg-slate-900/80 rounded-xl border border-slate-700 relative overflow-hidden group">
        
        {/* Subtle grid background for the environment */}
        <div className="absolute inset-0 opacity-[0.03]" 
             style={{ 
               backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', 
               backgroundSize: '40px 40px' 
             }}>
        </div>

        <div className="relative w-full max-w-3xl flex items-center justify-center z-10">
          
          {/* Top Dimension Line */}
          <div className="absolute -top-8 w-full flex flex-col items-center opacity-70 group-hover:opacity-100 transition-opacity">
            <div className="flex items-center gap-2 w-full">
               <div className="h-2 w-px bg-slate-500"></div>
               <div className="h-px w-full bg-slate-500/50 flex items-center justify-center">
                  <span className="bg-slate-900 px-2 text-[10px] font-mono text-blue-400 border border-slate-700 rounded shadow-sm">
                    {result.actualWidth} mm
                  </span>
               </div>
               <div className="h-2 w-px bg-slate-500"></div>
            </div>
          </div>

          {/* Left Dimension Line */}
          <div className="absolute -left-8 h-full flex flex-col justify-center opacity-70 group-hover:opacity-100 transition-opacity">
            <div className="h-full flex flex-col items-center justify-between py-0">
               <div className="w-2 h-px bg-slate-500"></div>
               <div className="w-px h-full bg-slate-500/50 flex items-center justify-center relative">
                  <span className="absolute -rotate-90 bg-slate-900 px-2 text-[10px] font-mono text-blue-400 border border-slate-700 rounded shadow-sm whitespace-nowrap">
                    {result.actualHeight} mm
                  </span>
               </div>
               <div className="w-2 h-px bg-slate-500"></div>
            </div>
          </div>

          {/* The Screen Schematic */}
          <div 
            className="relative transition-all duration-700 ease-in-out shadow-xl shadow-black/50"
            style={{ 
              aspectRatio: `${result.actualWidth} / ${result.actualHeight}`,
              width: '100%',
              maxHeight: '450px',
            }}
          >
            {/* Bezel */}
            <div className="absolute -inset-[4px] bg-slate-800 rounded-sm ring-1 ring-white/10"></div>
            
            {/* Screen Content Area */}
            <div className="relative w-full h-full bg-slate-950 overflow-hidden ring-1 ring-white/5">
              <div className="w-full h-full relative bg-slate-900">
                {showGrid ? (
                  <div style={gridStyle}>
                    {Array.from({ length: result.totalModules }).map((_, i) => (
                      <div 
                        key={i} 
                        className="border-[0.5px] border-slate-700/50 bg-blue-500/5 hover:bg-blue-500/20 transition-colors"
                      />
                    ))}
                  </div>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-slate-900 border border-slate-800">
                      <div className="text-center p-4">
                        <div className="text-slate-600 mb-2 text-4xl font-thin">×</div>
                        <p className="text-slate-400 text-sm font-medium">High Density Grid</p>
                        <p className="text-slate-600 text-xs mt-1">{result.totalModules} Modules</p>
                      </div>
                  </div>
                )}
                
                {/* Module Info Overlay */}
                <div className="absolute bottom-2 right-2 bg-slate-900/90 backdrop-blur px-2 py-1 rounded border border-slate-700 text-[10px] text-slate-400 font-mono">
                  {result.cols}×{result.rows} Matrix
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Visualizer;