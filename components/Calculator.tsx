
import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Settings2, 
  Maximize2, 
  Monitor, 
  Layers, 
  Zap, 
  Cpu, 
  Layout, 
  Printer, 
  ChevronDown,
  Info,
  Box,
  Scaling,
  Sun,
  CloudSun,
  Activity
} from 'lucide-react';
import { ScreenConfig, CalculationResult } from '../types';
import { 
  MODULE_WIDTH_MM, 
  MODULE_HEIGHT_MM, 
  PIXEL_PITCH_OPTIONS, 
  PRESET_SIZES, 
  ASPECT_RATIOS, 
  RESOLUTION_TARGETS, 
  POWER_CONSUMPTION, 
  LAN_PORT_CAPACITY, 
  PSU_SPECS 
} from '../constants';
import Visualizer from './Visualizer';
import StatsPanel from './StatsPanel';

const Calculator: React.FC = () => {
  const [config, setConfig] = useState<ScreenConfig>({
    wallWidth: 4800, // stored in mm
    wallHeight: 2700, // stored in mm
    pitch: 1.86,
    environment: 'indoor',
    orientation: 'landscape',
    pricePerSqm: 0,
  });

  const [screenLabel, setScreenLabel] = useState<string>('Main Display Wall');
  const [result, setResult] = useState<CalculationResult | null>(null);
  
  // Locking State: 'w' means Width is fixed, 'h' means Height is fixed
  const [lockedAxis, setLockedAxis] = useState<'w' | 'h'>('w');

  // Custom Aspect Ratio State
  const [customRatioW, setCustomRatioW] = useState<string>('');
  const [customRatioH, setCustomRatioH] = useState<string>('');

  // Fixed unit factor for Meters (1m = 1000mm)
  const UNIT_FACTOR = 1000;

  const getDisplayValue = useCallback((mmValue: number) => {
    return parseFloat((mmValue / UNIT_FACTOR).toFixed(3));
  }, []);

  // Local string states for inputs to allow clearing and easy editing
  const [widthInput, setWidthInput] = useState<string>(getDisplayValue(4800).toString());
  const [heightInput, setHeightInput] = useState<string>(getDisplayValue(2700).toString());
  const [priceInput, setPriceInput] = useState<string>("0");

  // Sync inputs when config changes externally (presets, aspect ratios)
  useEffect(() => {
    setWidthInput(getDisplayValue(config.wallWidth).toString());
    setHeightInput(getDisplayValue(config.wallHeight).toString());
  }, [config.wallWidth, config.wallHeight, getDisplayValue]);

  useEffect(() => {
    setPriceInput((config.pricePerSqm ?? 0).toString());
  }, [config.pricePerSqm]);

  // Core Calculation Logic
  const calculate = useCallback(() => {
    const modW = config.orientation === 'landscape' ? MODULE_WIDTH_MM : MODULE_HEIGHT_MM;
    const modH = config.orientation === 'landscape' ? MODULE_HEIGHT_MM : MODULE_WIDTH_MM;

    // Use Math.floor to ensure the screen is always smaller than or equal to the wall dimension
    const cols = Math.max(1, Math.floor(config.wallWidth / modW));
    const rows = Math.max(1, Math.floor(config.wallHeight / modH));

    const actualWidth = cols * modW;
    const actualHeight = rows * modH;
    const totalModules = cols * rows;

    const resolutionX = Math.round(actualWidth / config.pitch);
    const resolutionY = Math.round(actualHeight / config.pitch);
    const totalPixels = resolutionX * resolutionY;

    const powerRates = POWER_CONSUMPTION[config.environment];
    const maxPower = totalModules * powerRates.max;
    const avgPower = totalModules * powerRates.avg;

    const psuSpec = PSU_SPECS[config.environment];
    const psuCount = Math.ceil(totalModules / psuSpec.modulesPerPsu);
    const psuWatts = psuSpec.watts;

    // Receiving Card Logic
    let rcModel = 'MRV412';
    let rcCapacity = 6;

    if (config.environment === 'indoor') {
      if (config.pitch === 1.25) {
        rcModel = 'MRV532';
        rcCapacity = 6;
      } else {
        rcModel = 'MRV412';
        rcCapacity = 6;
      }
    } else {
      if (config.pitch === 2.5) {
        rcModel = 'MRV412';
        rcCapacity = 9;
      } else {
        rcModel = 'MRV412';
        rcCapacity = 18;
      }
    }
    const receivingCardCount = Math.ceil(totalModules / rcCapacity);
    const lanPorts = Math.ceil(totalPixels / LAN_PORT_CAPACITY);

    const estimatedCost = (actualWidth / 1000) * (actualHeight / 1000) * (config.pricePerSqm || 0);

    setResult({
      cols,
      rows,
      totalModules,
      actualWidth,
      actualHeight,
      resolutionX,
      resolutionY,
      totalPixels,
      aspectRatio: actualWidth / actualHeight,
      maxPower,
      avgPower,
      lanPorts,
      psuCount,
      psuWatts,
      receivingCardCount,
      receivingCardModel: rcModel,
      estimatedCost,
    });
  }, [config]);

  useEffect(() => {
    calculate();
  }, [calculate]);

  const handleWidthInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value;
    setWidthInput(rawValue);
    const value = parseFloat(rawValue);
    if (!isNaN(value) && value > 0) {
      setConfig(prev => ({ ...prev, wallWidth: value * UNIT_FACTOR }));
      setLockedAxis('w');
    }
  };

  const handleHeightInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value;
    setHeightInput(rawValue);
    const value = parseFloat(rawValue);
    if (!isNaN(value) && value > 0) {
      setConfig(prev => ({ ...prev, wallHeight: value * UNIT_FACTOR }));
      setLockedAxis('h');
    }
  };

  const handleAspectRatio = (ratio: number) => {
    if (lockedAxis === 'w') {
      const newHeight = config.wallWidth / ratio;
      setConfig(prev => ({ ...prev, wallHeight: newHeight }));
    } else {
      const newWidth = config.wallHeight * ratio;
      setConfig(prev => ({ ...prev, wallWidth: newWidth }));
    }
  };

  const handleCustomRatioApply = () => {
    const w = parseFloat(customRatioW);
    const h = parseFloat(customRatioH);
    if (w > 0 && h > 0) handleAspectRatio(w / h);
  };

  const handleResolutionTarget = (targetWidthPx: number) => {
    const idealPitch = config.wallWidth / targetWidthPx;
    const closestOption = PIXEL_PITCH_OPTIONS.reduce((prev, curr) => {
      return (Math.abs(curr.value - idealPitch) < Math.abs(prev.value - idealPitch) ? curr : prev);
    });
    setConfig(prev => ({ ...prev, pitch: closestOption.value, environment: closestOption.environment }));
  };

  const selectedPitchOption = PIXEL_PITCH_OPTIONS.find(opt => opt.value === config.pitch && opt.environment === config.environment) || PIXEL_PITCH_OPTIONS[0];

  return (
    <div className="max-w-[1600px] mx-auto px-4 md:px-8 print:px-0 print:max-w-none">
      {/* Print Header */}
      <div className="hidden print:flex flex-col items-center justify-center mb-4 border-b-2 border-amber-500 pb-4">
         <h1 className="text-2xl font-black uppercase text-black">WEFONE LED CALCULATION</h1>
         <p className="text-gray-600 font-bold text-xs mt-1">Professional LED Display Specification</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 xl:gap-10 print:block">
        {/* Sidebar Controls */}
        <div className="xl:col-span-4 space-y-6 no-print">
          
          {/* Project Header */}
          <div className="bg-white shadow-sm rounded-2xl p-6 border border-gray-200">
             <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-amber-50 rounded-lg text-amber-600">
                  <Settings2 size={20} />
                </div>
                <h2 className="text-lg font-bold text-slate-900 uppercase tracking-tight">Project Setup</h2>
             </div>
             <div className="space-y-4">
                <div>
                    <label className="block text-[10px] font-black text-amber-600 mb-1.5 uppercase tracking-widest">Screen Label</label>
                    <input 
                        type="text" 
                        value={screenLabel}
                        onChange={(e) => setScreenLabel(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-200 text-slate-900 px-4 py-3 rounded-xl outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all font-bold text-base"
                        placeholder="e.g. Lobby Main Wall"
                    />
                </div>
             </div>
          </div>

          {/* Wall Dimensions */}
          <div className="bg-white shadow-sm rounded-2xl p-6 border border-gray-200">
        <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-50 rounded-lg text-amber-600">
                <Maximize2 size={20} />
              </div>
              <div className="flex flex-col">
                <h2 className="text-lg font-bold text-slate-900 uppercase tracking-tight">Wall Dimensions</h2>
                {result && (
                  <span className="text-[10px] font-black text-amber-600 uppercase tracking-widest">
                    {(config.wallWidth * config.wallHeight / 1000000).toFixed(2)} m² Total Area
                  </span>
                )}
              </div>
            </div>
            <span className="bg-slate-100 text-slate-600 text-[10px] font-black px-2 py-1 rounded uppercase">Meters</span>
        </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="space-y-2">
                    <div className="flex justify-between items-center">
                        <label className={`text-[10px] font-black uppercase tracking-widest ${lockedAxis === 'w' ? 'text-amber-600' : 'text-slate-400'}`}>Wall Width (m)</label>
                        <button onClick={() => setLockedAxis('w')} className={`transition-colors ${lockedAxis === 'w' ? 'text-amber-500' : 'text-slate-300 hover:text-slate-400'}`}>
                            <Scaling size={14} />
                        </button>
                    </div>
                    <input type="number" step="0.001" value={widthInput} onChange={handleWidthInputChange} className={`w-full bg-gray-50 border text-slate-900 px-4 py-3 rounded-xl text-xl font-black font-mono outline-none transition-all ${lockedAxis === 'w' ? 'border-amber-500 ring-4 ring-amber-500/10' : 'border-gray-200 focus:border-amber-500'}`} />
                </div>
                <div className="space-y-2">
                    <div className="flex justify-between items-center">
                        <label className={`text-[10px] font-black uppercase tracking-widest ${lockedAxis === 'h' ? 'text-amber-600' : 'text-slate-400'}`}>Wall Height (m)</label>
                        <button onClick={() => setLockedAxis('h')} className={`transition-colors ${lockedAxis === 'h' ? 'text-amber-500' : 'text-slate-300 hover:text-slate-400'}`}>
                            <Scaling size={14} />
                        </button>
                    </div>
                    <input type="number" step="0.001" value={heightInput} onChange={handleHeightInputChange} className={`w-full bg-gray-50 border text-slate-900 px-4 py-3 rounded-xl text-xl font-black font-mono outline-none transition-all ${lockedAxis === 'h' ? 'border-amber-500 ring-4 ring-amber-500/10' : 'border-gray-200 focus:border-amber-500'}`} />
                </div>
            </div>

            <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Layout size={14} className="text-slate-400" />
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Aspect Ratio Presets</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                    {ASPECT_RATIOS.map((ratio) => (
                    <button key={ratio.label} onClick={() => handleAspectRatio(ratio.value)} className="bg-white hover:bg-amber-50 border border-gray-200 hover:border-amber-300 text-slate-900 rounded-xl py-2 flex flex-col items-center justify-center transition-all shadow-sm group">
                        <span className="font-black text-xs">{ratio.label}</span>
                        <span className="text-[9px] text-slate-400 font-bold uppercase mt-0.5 group-hover:text-amber-600">{ratio.desc}</span>
                    </button>
                    ))}
                    <div className="bg-gray-50 border border-gray-200 rounded-xl p-1.5 flex flex-col justify-center gap-1.5">
                        <div className="flex items-center gap-1">
                            <input type="number" placeholder="W" value={customRatioW} onChange={(e) => setCustomRatioW(e.target.value)} className="w-full bg-white border border-gray-200 text-center text-slate-900 font-bold text-[10px] rounded py-1 outline-none font-mono" />
                            <span className="text-slate-300 text-[10px] font-bold">:</span>
                            <input type="number" placeholder="H" value={customRatioH} onChange={(e) => setCustomRatioH(e.target.value)} className="w-full bg-white border border-gray-200 text-center text-slate-900 font-bold text-[10px] rounded py-1 outline-none font-mono" />
                        </div>
                        <button onClick={handleCustomRatioApply} className="w-full bg-amber-500 hover:bg-amber-600 text-white text-[10px] font-black uppercase py-1 rounded-lg transition-colors">Apply</button>
                    </div>
                </div>
            </div>
          </div>

          {/* Orientation & Environment */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white shadow-sm rounded-2xl p-5 border border-gray-200">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Orientation</label>
              <div className="flex gap-2">
                <button
                  onClick={() => setConfig(prev => ({ ...prev, orientation: 'landscape' }))}
                  className={`flex-1 py-2 rounded-xl text-[10px] font-black transition-all border ${config.orientation === 'landscape' ? 'bg-amber-50 text-amber-600 border-amber-200' : 'bg-gray-50 text-slate-400 border-transparent hover:bg-gray-100'}`}
                >
                  LANDSCAPE
                </button>
                <button
                  onClick={() => setConfig(prev => ({ ...prev, orientation: 'portrait' }))}
                  className={`flex-1 py-2 rounded-xl text-[10px] font-black transition-all border ${config.orientation === 'portrait' ? 'bg-amber-50 text-amber-600 border-amber-200' : 'bg-gray-50 text-slate-400 border-transparent hover:bg-gray-100'}`}
                >
                  PORTRAIT
                </button>
              </div>
            </div>
            <div className="bg-white shadow-sm rounded-2xl p-5 border border-gray-200">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Environment</label>
              <div className="flex gap-2">
                <button
                  onClick={() => setConfig(prev => ({ ...prev, environment: 'indoor' }))}
                  className={`flex-1 py-2 rounded-xl text-[10px] font-black transition-all border flex items-center justify-center gap-1.5 ${config.environment === 'indoor' ? 'bg-blue-50 text-blue-600 border-blue-200' : 'bg-gray-50 text-slate-400 border-transparent hover:bg-gray-100'}`}
                >
                  <CloudSun size={12} /> INDOOR
                </button>
                <button
                  onClick={() => setConfig(prev => ({ ...prev, environment: 'outdoor' }))}
                  className={`flex-1 py-2 rounded-xl text-[10px] font-black transition-all border flex items-center justify-center gap-1.5 ${config.environment === 'outdoor' ? 'bg-orange-50 text-orange-600 border-orange-200' : 'bg-gray-50 text-slate-400 border-transparent hover:bg-gray-100'}`}
                >
                  <Sun size={12} /> OUTDOOR
                </button>
              </div>
            </div>
          </div>

          {/* Pixel Size Selector */}
          <div className="bg-white shadow-sm rounded-2xl p-6 border border-gray-200 ring-1 ring-amber-500/5">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-50 rounded-lg text-amber-600">
                  <Cpu size={20} />
                </div>
                <h2 className="text-lg font-bold text-slate-900 uppercase tracking-tight">Pixel Size</h2>
              </div>
              <div className={`px-2 py-1 rounded text-[10px] font-black uppercase tracking-wider ${config.environment === 'indoor' ? 'bg-blue-50 text-blue-600 border border-blue-100' : 'bg-orange-50 text-orange-600 border border-orange-100'}`}>
                {config.environment}
              </div>
            </div>

            <div className="relative group">
              <select
                  value={JSON.stringify({ val: config.pitch, env: config.environment })}
                  onChange={(e) => {
                      const { val, env } = JSON.parse(e.target.value);
                      setConfig(prev => ({ ...prev, pitch: val, environment: env }));
                  }}
                  className="w-full appearance-none bg-gray-50 border border-gray-200 text-slate-900 px-5 py-4 rounded-xl text-lg font-black outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 shadow-sm cursor-pointer transition-all"
              >
                  {PIXEL_PITCH_OPTIONS.map((opt, idx) => (
                      <option key={idx} value={JSON.stringify({ val: opt.value, env: opt.environment })}>
                        {opt.label} - {opt.moduleRes} pixels
                      </option>
                  ))}
              </select>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 group-hover:text-amber-500 transition-colors">
                <ChevronDown size={20} />
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                <div className="text-[10px] font-black text-slate-400 uppercase mb-1">Module Res</div>
                <div className="text-sm font-black text-slate-900 font-mono">{selectedPitchOption.moduleRes}</div>
              </div>
              <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                <div className="text-[10px] font-black text-slate-400 uppercase mb-1">Size Value</div>
                <div className="text-sm font-black text-slate-900 font-mono">P{config.pitch}</div>
              </div>
            </div>
          </div>

          {/* Price per Sqm */}
          <div className="bg-white shadow-sm rounded-2xl p-6 border border-gray-200">
            <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-amber-50 rounded-lg text-amber-600">
                  <Activity size={20} />
                </div>
                <h2 className="text-lg font-bold text-slate-900 uppercase tracking-tight">Pricing</h2>
            </div>
            <div className="space-y-2">
                <label className="block text-[10px] font-black text-amber-600 mb-1.5 uppercase tracking-widest">Price per m² (AED)</label>
                <input 
                    type="number" 
                    value={priceInput}
                    onChange={(e) => {
                      const val = e.target.value;
                      setPriceInput(val);
                      const numericVal = parseFloat(val);
                      if (!isNaN(numericVal)) {
                        setConfig(prev => ({ ...prev, pricePerSqm: numericVal }));
                      } else if (val === "") {
                        setConfig(prev => ({ ...prev, pricePerSqm: 0 }));
                      }
                    }}
                    className="w-full bg-gray-50 border border-gray-200 text-slate-900 px-4 py-3 rounded-xl outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all font-bold text-base"
                    placeholder="Enter price per square meter"
                />
            </div>
          </div>

          {/* Quick Presets */}
          <div className="bg-white shadow-sm rounded-2xl p-6 border border-gray-200">
             <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-amber-50 rounded-lg text-amber-600">
                  <Monitor size={20} />
                </div>
                <h2 className="text-lg font-bold text-slate-900 uppercase tracking-tight">Presets</h2>
             </div>
             <div className="space-y-2">
                {PRESET_SIZES.map((preset, idx) => (
                    <button key={idx} onClick={() => setConfig(prev => ({ ...prev, wallWidth: preset.width, wallHeight: preset.height }))} className="w-full text-xs bg-gray-50 hover:bg-white text-slate-700 px-4 py-3 rounded-xl border border-transparent hover:border-amber-200 transition-all text-left flex items-center justify-between group">
                    <span className="font-bold">{preset.label}</span>
                    <span className="text-slate-400 font-mono text-[10px] font-bold">{(preset.width/1000).toFixed(1)}m × {(preset.height/1000).toFixed(1)}m</span>
                    </button>
                ))}
             </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="xl:col-span-8 space-y-8 print:space-y-2 print-full-width">
          {result && (
            <div className="space-y-8 print:space-y-2">
               {/* Action Bar */}
               <div className="flex items-center justify-between no-print">
                  <div className="flex flex-col">
                    <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tight print:text-xl">{screenLabel}</h2>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="h-1 w-12 bg-amber-500 rounded-full"></div>
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Module Summary</span>
                    </div>
                  </div>
                  <button onClick={() => window.print()} className="flex items-center gap-2 bg-slate-900 hover:bg-amber-600 text-white px-6 py-3 rounded-2xl font-black uppercase transition-all shadow-xl shadow-slate-900/10 active:scale-95">
                    <Printer size={18} />
                    Export PDF
                  </button>
               </div>

               {/* Visualizer Section */}
               <div className="space-y-4 print:space-y-2 break-inside-avoid">
                  <div className="hidden print:block">
                    <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">{screenLabel}</h2>
                    <div className="h-1 w-12 bg-amber-500 rounded-full mt-1"></div>
                  </div>
                  <div className="bg-white rounded-[32px] print:rounded-2xl border border-gray-200 overflow-hidden shadow-sm ring-1 ring-slate-900/5">
                     <Visualizer result={result} unit="m" />
                  </div>
               </div>

               {/* Stats Section */}
               <div className="break-inside-avoid">
                 <StatsPanel result={result} pitch={config.pitch} unit="m" />
               </div>

               {/* Additional Technical Info */}
               <div className="grid grid-cols-1 md:grid-cols-3 gap-6 no-print">
                  <div className="bg-slate-900 rounded-2xl p-6 text-white relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
                      <Zap size={80} />
                    </div>
                    <div className="relative z-10">
                      <div className="text-[10px] font-black text-amber-500 uppercase tracking-widest mb-4">Power Infrastructure</div>
                      <div className="text-2xl font-black mb-1">{result.psuCount} Units</div>
                      <div className="text-xs text-slate-400 font-bold">Total {result.psuWatts}W Power Supplies</div>
                    </div>
                  </div>
                  <div className="bg-white rounded-2xl p-6 border border-gray-200 group">
                    <div className="text-[10px] font-black text-amber-600 uppercase tracking-widest mb-4">Control System</div>
                    <div className="text-2xl font-black text-slate-900 mb-1">{result.receivingCardCount} Cards</div>
                    <div className="text-xs text-slate-500 font-bold">Model: {result.receivingCardModel}</div>
                  </div>
                  <div className="bg-white rounded-2xl p-6 border border-gray-200">
                    <div className="text-[10px] font-black text-amber-600 uppercase tracking-widest mb-4">Data Bandwidth</div>
                    <div className="text-2xl font-black text-slate-900 mb-1">{result.lanPorts} Ports</div>
                    <div className="text-xs text-slate-500 font-bold">Based on 600,000 px/port</div>
                  </div>
               </div>

               {/* Print Footer */}
               <div className="hidden print:block text-center pt-4 mt-4 border-t border-gray-100">
                  <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">wefoneled.com</p>
               </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Calculator;
