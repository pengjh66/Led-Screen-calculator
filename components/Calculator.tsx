import React, { useState, useEffect, useCallback } from 'react';
import { ScreenConfig, PixelPitch, CalculationResult } from '../types';
import { MODULE_WIDTH_MM, MODULE_HEIGHT_MM, PIXEL_PITCH_OPTIONS, PRESET_SIZES } from '../constants';
import Visualizer from './Visualizer';
import StatsPanel from './StatsPanel';
import AIAdvisor from './AIAdvisor';

const Calculator: React.FC = () => {
  const [config, setConfig] = useState<ScreenConfig>({
    targetWidth: 3000,
    targetHeight: 2000,
    pitch: PixelPitch.P1_86,
  });

  const [result, setResult] = useState<CalculationResult | null>(null);

  const calculate = useCallback(() => {
    const modW = MODULE_WIDTH_MM;
    const modH = MODULE_HEIGHT_MM;

    const cols = Math.max(1, Math.round(config.targetWidth / modW));
    const rows = Math.max(1, Math.round(config.targetHeight / modH));

    const actualWidth = cols * modW;
    const actualHeight = rows * modH;
    const totalModules = cols * rows;

    const resolutionX = Math.round(actualWidth / config.pitch);
    const resolutionY = Math.round(actualHeight / config.pitch);

    setResult({
      cols,
      rows,
      totalModules,
      actualWidth,
      actualHeight,
      resolutionX,
      resolutionY,
      totalPixels: resolutionX * resolutionY,
      aspectRatio: actualWidth / actualHeight,
    });
  }, [config]);

  useEffect(() => {
    calculate();
  }, [calculate]);

  const handleDimensionChange = (e: React.ChangeEvent<HTMLInputElement>, dim: 'w' | 'h') => {
    const val = parseInt(e.target.value) || 0;
    setConfig(prev => ({
      ...prev,
      [dim === 'w' ? 'targetWidth' : 'targetHeight']: val
    }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        
        {/* Left Column: Controls */}
        <div className="lg:col-span-4 space-y-8">
          
          {/* Introduction */}
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight mb-2">
              Configure Your Wall
            </h1>
            <p className="text-zinc-400 text-sm leading-relaxed">
              Enter your target dimensions. The system will automatically calculate the nearest module configuration.
            </p>
          </div>

          {/* Configuration Panel */}
          <div className="space-y-8">
            
            {/* Dimensions Input Group */}
            <div className="bg-[#0A0A0A] rounded-2xl p-6 border border-zinc-800 shadow-2xl shadow-black/50">
              <div className="flex items-center justify-between mb-6">
                 <h2 className="text-zinc-100 font-semibold flex items-center gap-2">
                  <svg className="w-5 h-5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 4l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                  </svg>
                  Target Dimensions
                 </h2>
                 <span className="text-[10px] font-mono text-zinc-600 bg-zinc-900 px-2 py-1 rounded border border-zinc-800">MM</span>
              </div>
              
              <div className="space-y-5">
                <div className="relative group">
                  <label className="block text-zinc-500 text-[11px] uppercase font-bold tracking-wider mb-2 ml-1 group-focus-within:text-blue-500 transition-colors">Width</label>
                  <div className="relative">
                    <input
                      type="number"
                      value={config.targetWidth}
                      onChange={(e) => handleDimensionChange(e, 'w')}
                      className="w-full bg-zinc-900/50 border border-zinc-800 text-zinc-100 px-4 py-3 rounded-xl text-lg font-mono focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all pl-12"
                    />
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600 font-mono text-sm">W:</div>
                  </div>
                </div>

                <div className="relative group">
                  <label className="block text-zinc-500 text-[11px] uppercase font-bold tracking-wider mb-2 ml-1 group-focus-within:text-blue-500 transition-colors">Height</label>
                  <div className="relative">
                    <input
                      type="number"
                      value={config.targetHeight}
                      onChange={(e) => handleDimensionChange(e, 'h')}
                      className="w-full bg-zinc-900/50 border border-zinc-800 text-zinc-100 px-4 py-3 rounded-xl text-lg font-mono focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all pl-12"
                    />
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600 font-mono text-sm">H:</div>
                  </div>
                </div>
              </div>

              <div className="mt-8">
                 <label className="block text-zinc-600 text-[10px] uppercase font-bold tracking-wider mb-3">Quick Presets</label>
                 <div className="grid grid-cols-2 gap-2">
                   {PRESET_SIZES.map((preset, idx) => (
                     <button
                      key={idx}
                      onClick={() => setConfig(prev => ({ ...prev, targetWidth: preset.width, targetHeight: preset.height }))}
                      className="text-xs bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 px-3 py-2.5 rounded-lg border border-zinc-800 transition-all text-left flex items-center justify-between group"
                     >
                       <span>{preset.label}</span>
                       <span className="opacity-0 group-hover:opacity-100 transition-opacity text-blue-500">→</span>
                     </button>
                   ))}
                 </div>
              </div>
            </div>

            {/* Pitch Selection */}
            <div className="bg-[#0A0A0A] rounded-2xl p-6 border border-zinc-800 shadow-2xl shadow-black/50">
              <h2 className="text-zinc-100 font-semibold mb-4 flex items-center gap-2">
                <svg className="w-5 h-5 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                </svg>
                Pixel Pitch
              </h2>
              <div className="relative">
                <select
                  value={config.pitch}
                  onChange={(e) => setConfig(prev => ({ ...prev, pitch: parseFloat(e.target.value) }))}
                  className="w-full bg-zinc-900/50 border border-zinc-800 text-zinc-200 px-4 py-3 rounded-xl text-sm focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 outline-none appearance-none cursor-pointer transition-all"
                >
                  {PIXEL_PITCH_OPTIONS.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-500">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
              <p className="text-xs text-zinc-500 mt-3 leading-relaxed">
                Smaller pitch values (e.g., P1.25) offer higher resolution and closer viewing distances but are higher cost.
              </p>
            </div>

          </div>
        </div>

        {/* Right Column: Visualization & Stats */}
        <div className="lg:col-span-8 space-y-6">
          {result && (
            <div className="animate-fade-in">
               {/* Visualizer Section */}
               <div className="bg-[#0A0A0A] rounded-3xl border border-zinc-800 overflow-hidden shadow-2xl shadow-black/50">
                  <Visualizer result={result} />
               </div>

               {/* Stats Grid */}
               <div className="mt-6">
                 <StatsPanel result={result} pitch={config.pitch} />
               </div>

               {/* AI Section */}
               <div className="mt-6">
                 <AIAdvisor result={result} pitch={config.pitch} />
               </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Calculator;