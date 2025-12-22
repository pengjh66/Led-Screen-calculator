
import React, { useState, useEffect, useCallback } from 'react';
import { ScreenConfig, CalculationResult } from '../types';
import { MODULE_WIDTH_MM, MODULE_HEIGHT_MM, PIXEL_PITCH_OPTIONS, PRESET_SIZES, ASPECT_RATIOS, RESOLUTION_TARGETS, POWER_CONSUMPTION, LAN_PORT_CAPACITY, PSU_SPECS } from '../constants';
import Visualizer from './Visualizer';
import StatsPanel from './StatsPanel';

const Calculator: React.FC = () => {
  const [config, setConfig] = useState<ScreenConfig>({
    targetWidth: 4800, // stored in mm
    targetHeight: 2700, // stored in mm
    pitch: 1.86,
    environment: 'indoor',
    orientation: 'landscape',
  });

  const [screenLabel, setScreenLabel] = useState<string>('Sample Screen');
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

  // Sync inputs when config changes externally (presets, aspect ratios)
  useEffect(() => {
    setWidthInput(getDisplayValue(config.targetWidth).toString());
    setHeightInput(getDisplayValue(config.targetHeight).toString());
  }, [config.targetWidth, config.targetHeight, getDisplayValue]);

  // Core Calculation Logic
  const calculate = useCallback(() => {
    const modW = config.orientation === 'landscape' ? MODULE_WIDTH_MM : MODULE_HEIGHT_MM;
    const modH = config.orientation === 'landscape' ? MODULE_HEIGHT_MM : MODULE_WIDTH_MM;

    const cols = Math.max(1, Math.round(config.targetWidth / modW));
    const rows = Math.max(1, Math.round(config.targetHeight / modH));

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
      setConfig(prev => ({ ...prev, targetWidth: value * UNIT_FACTOR }));
      setLockedAxis('w');
    }
  };

  const handleHeightInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value;
    setHeightInput(rawValue);
    const value = parseFloat(rawValue);
    if (!isNaN(value) && value > 0) {
      setConfig(prev => ({ ...prev, targetHeight: value * UNIT_FACTOR }));
      setLockedAxis('h');
    }
  };

  const handleAspectRatio = (ratio: number) => {
    if (lockedAxis === 'w') {
      const newHeight = config.targetWidth / ratio;
      setConfig(prev => ({ ...prev, targetHeight: newHeight }));
    } else {
      const newWidth = config.targetHeight * ratio;
      setConfig(prev => ({ ...prev, targetWidth: newWidth }));
    }
  };

  const handleCustomRatioApply = () => {
    const w = parseFloat(customRatioW);
    const h = parseFloat(customRatioH);
    if (w > 0 && h > 0) handleAspectRatio(w / h);
  };

  const handleResolutionTarget = (targetWidthPx: number) => {
    const idealPitch = config.targetWidth / targetWidthPx;
    const closestOption = PIXEL_PITCH_OPTIONS.reduce((prev, curr) => {
      return (Math.abs(curr.value - idealPitch) < Math.abs(prev.value - idealPitch) ? curr : prev);
    });
    setConfig(prev => ({ ...prev, pitch: closestOption.value, environment: closestOption.environment }));
  };

  return (
    <div className="max-w-[1600px] mx-auto px-4 md:px-8">
      <div className="hidden print:flex flex-col items-center justify-center mb-1 border-b-2 border-amber-500 pb-1">
         <h1 className="text-xl font-black uppercase text-black">Wefone LED Calculator Report</h1>
         <p className="text-black font-bold text-[10px] mt-0.5">Generated Configuration Specification</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 xl:gap-12">
        <div className="xl:col-span-4 space-y-8 no-print">
          
          <div className="pb-2 border-b border-gray-200">
            <h1 className="text-2xl font-extrabold text-amber-600 uppercase tracking-wide mb-1">Screen Config</h1>
            <p className="text-black font-bold text-sm">Configure screen in meters.</p>
          </div>

          <div className="bg-white shadow-sm rounded-2xl p-6 border border-gray-200 hover:border-amber-400 transition-colors">
             <h2 className="text-amber-600 font-extrabold text-lg uppercase mb-4 flex items-center gap-2">
                <span className="w-1 h-5 bg-black rounded-full"></span>
                Project Details
             </h2>
             <div>
                <label className="block text-sm font-bold text-amber-700 mb-2 uppercase">Screen Label / Reference</label>
                <input 
                    type="text" 
                    value={screenLabel}
                    onChange={(e) => setScreenLabel(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 text-black px-4 py-3 rounded-xl outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-200 transition-all font-black text-lg placeholder:text-gray-300"
                    placeholder="Enter project name"
                />
             </div>
          </div>

          <div className="bg-white shadow-sm rounded-2xl p-6 border border-gray-200 hover:border-amber-400 transition-colors">
            <div className="flex items-center justify-between mb-5">
                <h2 className="text-amber-600 font-extrabold text-lg uppercase flex items-center gap-2">
                    <span className="w-1 h-5 bg-amber-500 rounded-full"></span>
                    Dimensions (m)
                </h2>
                <span className="bg-amber-50 text-amber-700 text-[10px] font-black px-2 py-1 rounded uppercase border border-amber-100">Fixed Unit: Meters</span>
            </div>

            <div className="mb-6 bg-gray-50 rounded-xl p-3 border border-gray-100">
              <label className="block text-xs font-bold text-amber-700 uppercase tracking-wider mb-2">Module Orientation</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setConfig(prev => ({ ...prev, orientation: 'landscape' }))}
                  className={`px-3 py-2 rounded-lg text-sm font-bold transition-all flex flex-col items-center justify-center gap-1 ${config.orientation === 'landscape' ? 'bg-white text-amber-600 shadow-sm border border-amber-200 ring-1 ring-amber-100' : 'text-slate-500 hover:bg-white hover:text-black border border-transparent'}`}
                >
                  <div className="w-8 h-4 border border-current rounded-sm opacity-50 mb-0.5"></div>
                  Landscape
                </button>
                <button
                  onClick={() => setConfig(prev => ({ ...prev, orientation: 'portrait' }))}
                  className={`px-3 py-2 rounded-lg text-sm font-bold transition-all flex flex-col items-center justify-center gap-1 ${config.orientation === 'portrait' ? 'bg-white text-amber-600 shadow-sm border border-amber-200 ring-1 ring-amber-100' : 'text-slate-500 hover:bg-white hover:text-black border border-transparent'}`}
                >
                  <div className="w-4 h-8 border border-current rounded-sm opacity-50 mb-0.5"></div>
                  Portrait
                </button>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="group">
                    <div className="flex justify-between mb-2">
                        <label className={`text-sm font-bold uppercase transition-colors ${lockedAxis === 'w' ? 'text-amber-600' : 'text-slate-500'}`}>Width (m)</label>
                        <button onClick={() => setLockedAxis('w')} className="text-slate-400 hover:text-amber-500 transition-colors">
                            {lockedAxis === 'w' ? (<svg className="w-4 h-4 text-amber-500" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" /></svg>) : (<svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M10 2a5 5 0 00-5 5v2a2 2 0 00-2 2v5a2 2 0 002 2h10a2 2 0 002-2v-5a2 2 0 00-2-2H7V7a3 3 0 016 0 1 1 0 002 0V7a5 5 0 00-5-5z" /></svg>)}
                        </button>
                    </div>
                    <input type="number" step="0.001" value={widthInput} onChange={handleWidthInputChange} className={`w-full bg-gray-50 border text-black px-4 py-3 rounded-xl text-xl font-black font-mono outline-none transition-all ${lockedAxis === 'w' ? 'border-amber-500 ring-1 ring-amber-200' : 'border-gray-200 focus:border-amber-500'}`} />
                </div>
                <div className="group">
                    <div className="flex justify-between mb-2">
                        <label className={`text-sm font-bold uppercase transition-colors ${lockedAxis === 'h' ? 'text-amber-600' : 'text-slate-500'}`}>Height (m)</label>
                        <button onClick={() => setLockedAxis('h')} className="text-slate-400 hover:text-amber-500 transition-colors">
                            {lockedAxis === 'h' ? (<svg className="w-4 h-4 text-amber-500" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" /></svg>) : (<svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M10 2a5 5 0 00-5 5v2a2 2 0 00-2 2v5a2 2 0 002 2h10a2 2 0 002-2v-5a2 2 0 00-2-2H7V7a3 3 0 016 0 1 1 0 002 0V7a5 5 0 00-5-5z" /></svg>)}
                        </button>
                    </div>
                    <input type="number" step="0.001" value={heightInput} onChange={handleHeightInputChange} className={`w-full bg-gray-50 border text-black px-4 py-3 rounded-xl text-xl font-black font-mono outline-none transition-all ${lockedAxis === 'h' ? 'border-amber-500 ring-1 ring-amber-200' : 'border-gray-200 focus:border-amber-500'}`} />
                </div>
            </div>

            <div className="space-y-3">
                <label className="block text-amber-700 text-sm font-bold uppercase">Aspect Ratio presets</label>
                <div className="grid grid-cols-3 gap-3">
                    {ASPECT_RATIOS.map((ratio) => (
                    <button key={ratio.label} onClick={() => handleAspectRatio(ratio.value)} className="bg-white hover:bg-amber-50 border border-gray-200 hover:border-amber-300 text-black rounded-lg py-2 flex flex-col items-center justify-center transition-all shadow-sm">
                        <span className="font-black text-sm">{ratio.label}</span>
                        <span className="text-[10px] text-slate-500 font-bold uppercase mt-1">{ratio.desc}</span>
                    </button>
                    ))}
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-2 flex flex-col justify-center gap-2">
                        <div className="flex items-center gap-1">
                            <input type="number" placeholder="W" value={customRatioW} onChange={(e) => setCustomRatioW(e.target.value)} className="w-full bg-white border border-gray-300 text-center text-black font-bold text-xs rounded py-1 outline-none font-mono" />
                            <span className="text-slate-400 text-xs font-bold">:</span>
                            <input type="number" placeholder="H" value={customRatioH} onChange={(e) => setCustomRatioH(e.target.value)} className="w-full bg-white border border-gray-300 text-center text-black font-bold text-xs rounded py-1 outline-none font-mono" />
                        </div>
                        <button onClick={handleCustomRatioApply} className="w-full bg-amber-500 hover:bg-amber-600 text-white text-xs font-black uppercase py-1 rounded transition-colors">Apply</button>
                    </div>
                </div>
            </div>
          </div>

          <div className="bg-white shadow-sm rounded-2xl p-6 border border-gray-200 hover:border-amber-400 transition-colors">
            <h2 className="text-amber-600 font-extrabold text-lg uppercase mb-5">Pixel Pitch</h2>
            <select
                value={JSON.stringify({ val: config.pitch, env: config.environment })}
                onChange={(e) => {
                    const { val, env } = JSON.parse(e.target.value);
                    setConfig(prev => ({ ...prev, pitch: val, environment: env }));
                }}
                className="w-full appearance-none bg-gray-50 border border-gray-200 text-black px-5 py-4 rounded-xl text-lg font-black outline-none focus:border-amber-500 shadow-sm cursor-pointer"
            >
                {PIXEL_PITCH_OPTIONS.map((opt, idx) => (
                    <option key={idx} value={JSON.stringify({ val: opt.value, env: opt.environment })}>{opt.label}</option>
                ))}
            </select>
            <div className="mt-6 pt-4 border-t border-gray-100">
                <label className="block text-amber-700 text-sm font-bold uppercase mb-3">Auto-target Resolution</label>
                <div className="grid grid-cols-3 gap-2">
                    {RESOLUTION_TARGETS.map((res) => (
                    <button key={res.label} onClick={() => handleResolutionTarget(res.width)} className="bg-white border border-gray-200 hover:border-amber-400 text-slate-700 rounded-lg py-2 shadow-sm">
                        <div className="font-black text-sm">{res.label}</div>
                        <div className="text-[10px] font-bold opacity-60 font-mono">{res.desc}</div>
                    </button>
                    ))}
                </div>
            </div>
          </div>

          <div className="bg-white shadow-sm rounded-2xl p-6 border border-gray-200 hover:border-amber-400 transition-colors">
             <h2 className="text-amber-600 font-extrabold text-lg uppercase mb-4">Common Sizes</h2>
             <div className="grid grid-cols-1 gap-2">
                {PRESET_SIZES.map((preset, idx) => (
                    <button key={idx} onClick={() => setConfig(prev => ({ ...prev, targetWidth: preset.width, targetHeight: preset.height }))} className="w-full text-sm bg-gray-50 hover:bg-white text-slate-700 px-4 py-3 rounded-lg border border-transparent hover:border-gray-300 transition-all text-left flex items-center justify-between group">
                    <span className="font-bold">{preset.label}</span>
                    <span className="text-slate-400 font-mono text-xs font-bold">{(preset.width/1000).toFixed(1)}m × {(preset.height/1000).toFixed(1)}m</span>
                    </button>
                ))}
             </div>
          </div>
        </div>

        <div className="xl:col-span-8 space-y-8 print:space-y-2 print-full-width">
          {result && (
            <div className="animate-fade-in space-y-8 print:space-y-2">
               <div className="flex justify-end no-print">
                  <button onClick={() => window.print()} className="flex items-center gap-2 bg-black hover:bg-amber-600 text-white px-6 py-3 rounded-xl font-black uppercase transition-all shadow-lg">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 00-2 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
                    Print Result
                  </button>
               </div>

               <div>
                 <h2 className="text-3xl font-black text-black uppercase tracking-tight print:text-xl">{screenLabel}</h2>
                 <div className="h-1.5 w-20 bg-amber-500 mt-2"></div>
               </div>

               <div className="bg-gray-100 rounded-3xl border border-gray-200 overflow-hidden shadow-inner break-inside-avoid">
                  <Visualizer result={result} unit="m" />
               </div>

               <div className="break-inside-avoid">
                 <StatsPanel result={result} pitch={config.pitch} unit="m" />
               </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Calculator;
