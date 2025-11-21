import React, { useState, useEffect, useCallback } from 'react';
import { ScreenConfig, PixelPitch, CalculationResult } from '../types';
import { MODULE_WIDTH_MM, MODULE_HEIGHT_MM, PIXEL_PITCH_OPTIONS, PRESET_SIZES, ASPECT_RATIOS, RESOLUTION_TARGETS } from '../constants';
import Visualizer from './Visualizer';
import StatsPanel from './StatsPanel';

const Calculator: React.FC = () => {
  const [config, setConfig] = useState<ScreenConfig>({
    targetWidth: 4800,
    targetHeight: 2700,
    pitch: PixelPitch.P1_86,
  });

  const [result, setResult] = useState<CalculationResult | null>(null);
  
  // Custom Aspect Ratio State
  const [customRatioW, setCustomRatioW] = useState<string>('');
  const [customRatioH, setCustomRatioH] = useState<string>('');

  // Core Calculation Logic
  const calculate = useCallback(() => {
    const modW = MODULE_WIDTH_MM;
    const modH = MODULE_HEIGHT_MM;

    // Calculate module count based on target dimensions
    const cols = Math.max(1, Math.round(config.targetWidth / modW));
    const rows = Math.max(1, Math.round(config.targetHeight / modH));

    // Calculate actual physical dimensions
    const actualWidth = cols * modW;
    const actualHeight = rows * modH;
    const totalModules = cols * rows;

    // Calculate resolution based on pitch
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

  // Handlers
  const handleDimensionChange = (e: React.ChangeEvent<HTMLInputElement>, dim: 'w' | 'h') => {
    const val = parseInt(e.target.value) || 0;
    setConfig(prev => ({
      ...prev,
      [dim === 'w' ? 'targetWidth' : 'targetHeight']: val
    }));
  };

  const handleAspectRatio = (ratio: number) => {
    // Keep width, adjust height to match ratio (snapped to nearest module)
    const newHeight = config.targetWidth / ratio;
    setConfig(prev => ({ ...prev, targetHeight: newHeight }));
  };

  const handleCustomRatioApply = () => {
    const w = parseFloat(customRatioW);
    const h = parseFloat(customRatioH);
    if (w > 0 && h > 0) {
      handleAspectRatio(w / h);
    }
  };

  const handleResolutionTarget = (targetWidthPx: number) => {
    const idealPitch = config.targetWidth / targetWidthPx;
    const closestOption = PIXEL_PITCH_OPTIONS.reduce((prev, curr) => {
      return (Math.abs(curr.value - idealPitch) < Math.abs(prev.value - idealPitch) ? curr : prev);
    });
    setConfig(prev => ({ ...prev, pitch: closestOption.value }));
  };

  return (
    <div className="max-w-[1600px] mx-auto px-4 md:px-8">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 xl:gap-12">
        
        {/* Left Column: Controls */}
        <div className="xl:col-span-4 space-y-8">
          
          <div className="pb-2 border-b border-zinc-800">
            <h1 className="text-3xl font-bold text-white tracking-tight mb-2">
              Screen Config
            </h1>
            <p className="text-zinc-400 text-base">
              Customize dimensions and resolution.
            </p>
          </div>

          {/* Section 1: Dimensions */}
          <div className="bg-zinc-900/30 rounded-2xl p-6 border border-zinc-800">
            <h2 className="text-white font-semibold text-lg mb-5 flex items-center gap-2">
                <span className="w-1 h-5 bg-blue-500 rounded-full"></span>
                Dimensions (mm)
            </h2>
            
            <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="group">
                    <label className="block text-zinc-400 text-sm font-medium mb-2">Total Width</label>
                    <input
                        type="number"
                        value={config.targetWidth}
                        onChange={(e) => handleDimensionChange(e, 'w')}
                        className="w-full bg-black/40 border border-zinc-700 focus:border-blue-500 text-white px-4 py-3 rounded-xl text-xl font-mono outline-none transition-all group-hover:bg-black/60"
                    />
                </div>
                <div className="group">
                    <label className="block text-zinc-400 text-sm font-medium mb-2">Total Height</label>
                    <input
                        type="number"
                        value={config.targetHeight}
                        onChange={(e) => handleDimensionChange(e, 'h')}
                        className="w-full bg-black/40 border border-zinc-700 focus:border-blue-500 text-white px-4 py-3 rounded-xl text-xl font-mono outline-none transition-all group-hover:bg-black/60"
                    />
                </div>
            </div>

            <div className="space-y-3">
                <label className="block text-zinc-400 text-sm font-medium">Force Aspect Ratio</label>
                <div className="grid grid-cols-3 gap-3">
                    {ASPECT_RATIOS.map((ratio) => (
                    <button
                        key={ratio.label}
                        onClick={() => handleAspectRatio(ratio.value)}
                        className="bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 hover:border-zinc-500 text-zinc-200 rounded-lg py-2 flex flex-col items-center justify-center transition-all"
                    >
                        <span className="font-bold text-sm">{ratio.label}</span>
                        <span className="text-[10px] text-zinc-500 font-mono mt-1">{ratio.desc}</span>
                    </button>
                    ))}
                    
                    {/* Custom Ratio Inputs */}
                    <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-2 flex flex-col justify-center gap-2">
                        <div className="flex items-center gap-1">
                            <input 
                                type="number" 
                                placeholder="W"
                                value={customRatioW}
                                onChange={(e) => setCustomRatioW(e.target.value)}
                                className="w-full bg-black border border-zinc-700 text-center text-white text-xs rounded py-1 focus:border-blue-500 outline-none font-mono"
                            />
                            <span className="text-zinc-500 text-xs">:</span>
                            <input 
                                type="number" 
                                placeholder="H"
                                value={customRatioH}
                                onChange={(e) => setCustomRatioH(e.target.value)}
                                className="w-full bg-black border border-zinc-700 text-center text-white text-xs rounded py-1 focus:border-blue-500 outline-none font-mono"
                            />
                        </div>
                        <button 
                            onClick={handleCustomRatioApply}
                            className="w-full bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold py-1 rounded transition-colors"
                        >
                            Apply
                        </button>
                    </div>
                </div>
            </div>
          </div>

          {/* Section 2: Pixel Pitch */}
          <div className="bg-zinc-900/30 rounded-2xl p-6 border border-zinc-800">
            <h2 className="text-white font-semibold text-lg mb-5 flex items-center gap-2">
                <span className="w-1 h-5 bg-purple-500 rounded-full"></span>
                Pixel Pitch
            </h2>

            {/* Pitch Selection Cards */}
            <div className="grid grid-cols-1 gap-3 mb-6">
                {PIXEL_PITCH_OPTIONS.map(opt => (
                    <button
                        key={opt.value}
                        onClick={() => setConfig(prev => ({ ...prev, pitch: opt.value }))}
                        className={`relative flex items-center justify-between p-4 rounded-xl border transition-all text-left group ${
                            config.pitch === opt.value 
                            ? 'bg-purple-500/10 border-purple-500 shadow-lg shadow-purple-900/20' 
                            : 'bg-black/40 border-zinc-800 hover:border-zinc-600 hover:bg-zinc-800/50'
                        }`}
                    >
                        <div>
                            <div className={`text-lg font-bold font-mono ${config.pitch === opt.value ? 'text-white' : 'text-zinc-300'}`}>
                                P{opt.value}
                            </div>
                            <div className="text-sm text-zinc-500 group-hover:text-zinc-400">{opt.label}</div>
                        </div>
                        {config.pitch === opt.value && (
                            <div className="w-4 h-4 rounded-full bg-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.5)]"></div>
                        )}
                    </button>
                ))}
            </div>

            <div className="pt-4 border-t border-zinc-800/50">
                <label className="block text-zinc-400 text-sm font-medium mb-3">
                    Auto-select Pitch for Resolution
                </label>
                <div className="grid grid-cols-4 gap-2">
                    {RESOLUTION_TARGETS.map((res) => (
                    <button
                        key={res.label}
                        onClick={() => handleResolutionTarget(res.width)}
                        className="bg-zinc-800 hover:bg-purple-600/20 border border-zinc-700 hover:border-purple-500 text-zinc-300 hover:text-white rounded-lg py-2.5 px-1 transition-all"
                    >
                        <div className="font-bold text-sm">{res.label}</div>
                        <div className="text-[10px] opacity-60 font-mono mt-0.5">≥{res.width}</div>
                    </button>
                    ))}
                </div>
            </div>
          </div>

          {/* Section 3: Quick Presets */}
          <div className="bg-zinc-900/30 rounded-2xl p-6 border border-zinc-800">
             <h2 className="text-white font-semibold text-lg mb-4">Common Sizes</h2>
             <div className="grid grid-cols-1 gap-2">
                {PRESET_SIZES.map((preset, idx) => (
                    <button
                    key={idx}
                    onClick={() => setConfig(prev => ({ ...prev, targetWidth: preset.width, targetHeight: preset.height }))}
                    className="w-full text-sm bg-zinc-800/50 hover:bg-zinc-800 text-zinc-300 hover:text-white px-4 py-3 rounded-lg border border-transparent hover:border-zinc-600 transition-all text-left flex items-center justify-between"
                    >
                    <span className="font-medium">{preset.label}</span>
                    <span className="text-zinc-500 font-mono text-xs">{preset.width}×{preset.height}</span>
                    </button>
                ))}
             </div>
          </div>
        </div>

        {/* Right Column: Visualization & Stats */}
        <div className="xl:col-span-8 space-y-8">
          {result && (
            <div className="animate-fade-in space-y-8 sticky top-24">
               {/* Visualizer Section */}
               <div className="bg-zinc-900/20 rounded-3xl border border-zinc-800 overflow-hidden">
                  <Visualizer result={result} />
               </div>

               {/* Stats Grid */}
               <div>
                 <StatsPanel result={result} pitch={config.pitch} />
               </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Calculator;