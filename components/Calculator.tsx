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
    // Module dimensions are fixed as per request (320x160mm)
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
    <div className="max-w-7xl mx-auto p-4 md:p-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-white tracking-tight">
          <span className="text-blue-500">LumiCalc</span> Configurator
        </h1>
        <p className="text-slate-400 mt-2">Professional LED Screen Specification Tool</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Controls */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-slate-800/50 backdrop-blur rounded-xl p-6 border border-slate-700">
            <h2 className="text-white font-semibold mb-4 flex items-center gap-2">
              <span className="w-1 h-6 bg-blue-500 rounded-full"></span>
              Dimensions
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-slate-400 text-xs uppercase font-bold mb-1">Target Width (mm)</label>
                <input
                  type="number"
                  value={config.targetWidth}
                  onChange={(e) => handleDimensionChange(e, 'w')}
                  className="w-full bg-slate-900 border border-slate-700 text-white px-4 py-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                />
              </div>
              <div>
                <label className="block text-slate-400 text-xs uppercase font-bold mb-1">Target Height (mm)</label>
                <input
                  type="number"
                  value={config.targetHeight}
                  onChange={(e) => handleDimensionChange(e, 'h')}
                  className="w-full bg-slate-900 border border-slate-700 text-white px-4 py-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                />
              </div>

              <div className="pt-2">
                 <label className="block text-slate-500 text-xs mb-2">Quick Presets</label>
                 <div className="flex flex-wrap gap-2">
                   {PRESET_SIZES.map((preset, idx) => (
                     <button
                      key={idx}
                      onClick={() => setConfig(prev => ({ ...prev, targetWidth: preset.width, targetHeight: preset.height }))}
                      className="text-xs bg-slate-700 hover:bg-slate-600 text-slate-300 px-3 py-1 rounded transition"
                     >
                       {preset.label}
                     </button>
                   ))}
                 </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-800/50 backdrop-blur rounded-xl p-6 border border-slate-700">
            <h2 className="text-white font-semibold mb-4 flex items-center gap-2">
              <span className="w-1 h-6 bg-purple-500 rounded-full"></span>
              Specs
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-slate-400 text-xs uppercase font-bold mb-1">Pixel Pitch</label>
                <select
                  value={config.pitch}
                  onChange={(e) => setConfig(prev => ({ ...prev, pitch: parseFloat(e.target.value) }))}
                  className="w-full bg-slate-900 border border-slate-700 text-white px-4 py-2 rounded focus:ring-2 focus:ring-purple-500 outline-none"
                >
                  {PIXEL_PITCH_OPTIONS.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Visualization & Stats */}
        <div className="lg:col-span-8 space-y-6">
          {result && (
            <>
              <Visualizer result={result} />
              <StatsPanel result={result} pitch={config.pitch} />
              <AIAdvisor result={result} pitch={config.pitch} />
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Calculator;