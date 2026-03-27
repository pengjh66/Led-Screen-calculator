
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
import { ScreenConfig, CalculationResult, Language } from '../types';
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
import { translations } from '../translations';
import Visualizer from './Visualizer';
import StatsPanel from './StatsPanel';

const Calculator: React.FC = () => {
  const [lang, setLang] = useState<Language>('en');
  const t = translations[lang];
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
      <div className="hidden print:flex flex-col items-center justify-center mb-4 border-b-2 border-amber-500 pb-3">
         <h1 className="text-3xl font-black uppercase text-slate-900 tracking-tighter">{t.printHeaderTitle}</h1>
         <p className="text-slate-900 font-bold text-xs mt-1 uppercase tracking-[0.3em]">{t.printHeaderSubtitle}</p>
      </div>

      {/* Language Switcher */}
      <div className="flex justify-end mb-4 no-print">
        <div className="bg-white p-1 rounded-xl border border-slate-100 shadow-sm flex gap-1">
          <button
            onClick={() => setLang('en')}
            className={`px-4 py-1.5 rounded-lg text-[10px] font-black transition-all ${lang === 'en' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-900 hover:bg-slate-50'}`}
          >
            ENGLISH
          </button>
          <button
            onClick={() => setLang('zh')}
            className={`px-4 py-1.5 rounded-lg text-[10px] font-black transition-all ${lang === 'zh' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-900 hover:bg-slate-50'}`}
          >
            中文
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 xl:gap-10 print:block">
        {/* Sidebar Controls */}
        <div className="xl:col-span-4 space-y-6 no-print">
          
          {/* Project Header */}
          <div className="bg-white shadow-sm rounded-2xl p-6 border border-slate-100">
             <div className="flex items-center gap-3 mb-6">
                <div className="p-2.5 bg-amber-500 text-white rounded-xl shadow-lg shadow-amber-500/20">
                  <Settings2 size={22} />
                </div>
                <div>
                  <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight leading-none">{t.projectSetup}</h2>
                  <p className="text-[10px] font-bold text-slate-900 uppercase tracking-widest mt-1">{t.basicInfo}</p>
                </div>
             </div>
             <div className="space-y-4">
                <div>
                    <label className="block text-[11px] font-bold text-slate-900 mb-2 uppercase tracking-wider">{t.screenLabel}</label>
                    <input 
                        type="text" 
                        value={screenLabel}
                        onChange={(e) => setScreenLabel(e.target.value)}
                        className="w-full bg-white border-2 border-slate-100 text-slate-900 px-4 py-3 rounded-xl outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all font-bold text-sm shadow-sm"
                        placeholder={t.screenLabelPlaceholder}
                    />
                </div>
             </div>
          </div>

          {/* Wall Dimensions */}
          <div className="bg-white shadow-sm rounded-2xl p-6 border border-slate-100">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-amber-500 text-white rounded-xl shadow-lg shadow-amber-500/20">
                    <Maximize2 size={22} />
                  </div>
                  <div className="flex flex-col">
                    <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight leading-none">{t.wallDimensions}</h2>
                    {result && (
                      <span className="text-[10px] font-bold text-amber-600 uppercase tracking-widest mt-1">
                        {(config.wallWidth * config.wallHeight / 1000000).toFixed(2)} {t.meters}² {t.totalArea}
                      </span>
                    )}
                  </div>
                </div>
                <span className="bg-slate-100 text-slate-900 text-[10px] font-black px-2 py-1 rounded-lg uppercase tracking-wider">{t.meters}</span>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="space-y-2">
                    <div className="flex justify-between items-center">
                        <label className={`text-[11px] font-bold uppercase tracking-wider ${lockedAxis === 'w' ? 'text-amber-600' : 'text-slate-900'}`}>{t.width} ({t.meters})</label>
                        <button onClick={() => setLockedAxis('w')} className={`transition-colors ${lockedAxis === 'w' ? 'text-amber-500' : 'text-slate-900 hover:text-slate-900'}`}>
                            <Scaling size={16} />
                        </button>
                    </div>
                    <input type="number" step="0.001" value={widthInput} onChange={handleWidthInputChange} className={`w-full bg-white border-2 text-slate-900 px-4 py-3 rounded-xl text-lg font-black font-mono outline-none transition-all shadow-sm ${lockedAxis === 'w' ? 'border-amber-500 ring-4 ring-amber-500/10' : 'border-slate-100 focus:border-slate-300'}`} />
                </div>
                <div className="space-y-2">
                    <div className="flex justify-between items-center">
                        <label className={`text-[11px] font-bold uppercase tracking-wider ${lockedAxis === 'h' ? 'text-amber-600' : 'text-slate-900'}`}>{t.height} ({t.meters})</label>
                        <button onClick={() => setLockedAxis('h')} className={`transition-colors ${lockedAxis === 'h' ? 'text-amber-500' : 'text-slate-900 hover:text-slate-900'}`}>
                            <Scaling size={16} />
                        </button>
                    </div>
                    <input type="number" step="0.001" value={heightInput} onChange={handleHeightInputChange} className={`w-full bg-white border-2 text-slate-900 px-4 py-3 rounded-xl text-lg font-black font-mono outline-none transition-all shadow-sm ${lockedAxis === 'h' ? 'border-amber-500 ring-4 ring-amber-500/10' : 'border-slate-100 focus:border-slate-300'}`} />
                </div>
            </div>

            <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Layout size={14} className="text-slate-900" />
                  <span className="text-[11px] font-bold text-slate-900 uppercase tracking-wider">{t.aspectRatioPresets}</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                    {ASPECT_RATIOS.map((ratio) => (
                    <button key={ratio.label} onClick={() => handleAspectRatio(ratio.value)} className="bg-white hover:bg-amber-50 border-2 border-slate-100 hover:border-amber-200 text-slate-900 rounded-xl py-2.5 flex flex-col items-center justify-center transition-all shadow-sm group">
                        <span className="font-black text-xs">{ratio.label}</span>
                        <span className="text-[9px] text-slate-900 font-bold uppercase mt-0.5 group-hover:text-amber-600">{lang === 'zh' ? (ratio.label === '16:9' ? '高清' : ratio.label === '21:9' ? '宽屏' : '自定义') : ratio.desc}</span>
                    </button>
                    ))}
                    <div className="bg-slate-50 border-2 border-slate-100 rounded-xl p-1.5 flex flex-col justify-center gap-1.5">
                        <div className="flex items-center gap-1">
                            <input type="number" placeholder="W" value={customRatioW} onChange={(e) => setCustomRatioW(e.target.value)} className="w-full bg-white border border-slate-200 text-center text-slate-900 font-bold text-[10px] rounded py-1 outline-none font-mono" />
                            <span className="text-slate-900 text-[10px] font-bold">:</span>
                            <input type="number" placeholder="H" value={customRatioH} onChange={(e) => setCustomRatioH(e.target.value)} className="w-full bg-white border border-slate-200 text-center text-slate-900 font-bold text-[10px] rounded py-1 outline-none font-mono" />
                        </div>
                        <button onClick={handleCustomRatioApply} className="w-full bg-amber-500 hover:bg-amber-600 text-white text-[10px] font-black uppercase py-1.5 rounded-lg transition-colors shadow-sm">{t.apply}</button>
                    </div>
                </div>
            </div>
          </div>

          {/* Orientation & Environment */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white shadow-sm rounded-2xl p-5 border border-slate-100">
              <label className="block text-[11px] font-bold text-slate-900 uppercase tracking-wider mb-4">{t.orientation}</label>
              <div className="flex gap-2">
                <button
                  onClick={() => setConfig(prev => ({ ...prev, orientation: 'landscape' }))}
                  className={`flex-1 py-2.5 rounded-xl text-[10px] font-black transition-all border-2 ${config.orientation === 'landscape' ? 'bg-amber-500 text-white border-amber-500 shadow-md shadow-amber-500/20' : 'bg-white text-slate-900 border-slate-100 hover:border-slate-200'}`}
                >
                  {t.landscape}
                </button>
                <button
                  onClick={() => setConfig(prev => ({ ...prev, orientation: 'portrait' }))}
                  className={`flex-1 py-2.5 rounded-xl text-[10px] font-black transition-all border-2 ${config.orientation === 'portrait' ? 'bg-amber-500 text-white border-amber-500 shadow-md shadow-amber-500/20' : 'bg-white text-slate-900 border-slate-100 hover:border-slate-200'}`}
                >
                  {t.portrait}
                </button>
              </div>
            </div>
            <div className="bg-white shadow-sm rounded-2xl p-5 border border-slate-100">
              <label className="block text-[11px] font-bold text-slate-900 uppercase tracking-wider mb-4">{t.environment}</label>
              <div className="flex gap-2">
                <button
                  onClick={() => setConfig(prev => ({ ...prev, environment: 'indoor' }))}
                  className={`flex-1 py-2.5 rounded-xl text-[10px] font-black transition-all border-2 flex items-center justify-center gap-1.5 ${config.environment === 'indoor' ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-600/20' : 'bg-white text-slate-900 border-slate-100 hover:border-slate-200'}`}
                >
                  <CloudSun size={14} /> {t.indoor}
                </button>
                <button
                  onClick={() => setConfig(prev => ({ ...prev, environment: 'outdoor' }))}
                  className={`flex-1 py-2.5 rounded-xl text-[10px] font-black transition-all border-2 flex items-center justify-center gap-1.5 ${config.environment === 'outdoor' ? 'bg-orange-600 text-white border-orange-600 shadow-md shadow-orange-600/20' : 'bg-white text-slate-900 border-slate-100 hover:border-slate-200'}`}
                >
                  <Sun size={14} /> {t.outdoor}
                </button>
              </div>
            </div>
          </div>

          {/* Pixel Size Selector */}
          <div className="bg-white shadow-sm rounded-2xl p-6 border border-slate-100">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-amber-500 text-white rounded-xl shadow-lg shadow-amber-500/20">
                  <Cpu size={22} />
                </div>
                <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight leading-none">{t.pixelSize}</h2>
              </div>
              <div className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider ${config.environment === 'indoor' ? 'bg-blue-50 text-blue-900 border border-blue-100' : 'bg-orange-50 text-orange-900 border border-orange-100'}`}>
                {lang === 'zh' ? (config.environment === 'indoor' ? '室内' : '室外') : config.environment}
              </div>
            </div>

            <div className="relative group">
              <div className="grid grid-cols-1 gap-2">
                {PIXEL_PITCH_OPTIONS.filter(opt => opt.environment === config.environment).map((opt) => (
                  <button
                    key={`${opt.value}-${opt.environment}`}
                    onClick={() => setConfig(prev => ({ ...prev, pitch: opt.value }))}
                    className={`flex items-center justify-between px-4 py-3.5 rounded-xl border-2 transition-all group ${
                      config.pitch === opt.value
                        ? 'border-amber-500 bg-amber-50 shadow-sm'
                        : 'border-slate-100 bg-white hover:border-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg transition-colors ${
                        config.pitch === opt.value
                          ? 'bg-amber-500 text-white'
                          : 'bg-slate-100 text-slate-900 group-hover:bg-slate-200'
                      }`}>
                        <Box size={16} />
                      </div>
                      <div className="text-left">
                        <div className={`text-base font-black ${config.pitch === opt.value ? 'text-slate-900' : 'text-slate-900'}`}>P{opt.value}</div>
                        <div className="text-[10px] font-bold text-slate-900 uppercase tracking-widest">{t.pixelPitch}</div>
                      </div>
                    </div>
                    {config.pitch === opt.value && (
                      <div className="w-2.5 h-2.5 bg-amber-500 rounded-full shadow-[0_0_10px_rgba(245,158,11,0.6)]"></div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Price per Sqm */}
          <div className="bg-white shadow-sm rounded-2xl p-6 border border-slate-100">
            <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                  <Activity size={20} />
                </div>
                <h2 className="text-lg font-bold text-slate-900 uppercase tracking-tight">{t.pricing}</h2>
            </div>
            <div className="space-y-2">
                <label className="block text-[11px] font-bold text-slate-900 mb-2 uppercase tracking-wider">{t.pricePerSqm} (AED)</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-900 font-bold text-sm">AED</span>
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
                      className="w-full bg-white border-2 border-slate-100 text-slate-900 pl-14 pr-4 py-3 rounded-xl outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all font-bold text-base shadow-sm"
                      placeholder="0.00"
                  />
                </div>
            </div>
          </div>

          {/* Quick Presets */}
          <div className="bg-white shadow-sm rounded-2xl p-6 border border-slate-100">
             <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-slate-50 text-slate-900 rounded-lg">
                  <Monitor size={20} />
                </div>
                <h2 className="text-lg font-bold text-slate-900 uppercase tracking-tight">{t.presets}</h2>
             </div>
             <div className="space-y-2">
                {PRESET_SIZES.map((preset, idx) => (
                    <button 
                      key={idx} 
                      onClick={() => setConfig(prev => ({ ...prev, wallWidth: preset.width, wallHeight: preset.height }))} 
                      className="w-full text-xs bg-white hover:bg-slate-50 text-slate-900 px-4 py-3 rounded-xl border-2 border-slate-50 hover:border-slate-200 transition-all text-left flex items-center justify-between group shadow-sm"
                    >
                      <span className="font-bold">{lang === 'zh' ? (preset.label === 'Small Wall' ? '小型屏幕' : preset.label === 'Medium Wall' ? '中型屏幕' : preset.label === 'Large Wall' ? '大型屏幕' : '超大型屏幕') : preset.label}</span>
                      <span className="text-slate-900 font-mono text-[10px] font-bold group-hover:text-slate-900">{(preset.width/1000).toFixed(1)}m × {(preset.height/1000).toFixed(1)}m</span>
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
               <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8 print:mb-4">
                  <div>
                    <h1 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight uppercase">
                      {t.titleMain} <span className="text-amber-500">{t.titleSub}</span>
                    </h1>
                    <div className="flex items-center gap-3 mt-2">
                      <div className="h-1.5 w-16 bg-amber-500 rounded-full"></div>
                      <span className="text-[11px] font-bold text-slate-900 uppercase tracking-[0.2em]">{t.subtitle}</span>
                    </div>
                  </div>
                  <button onClick={() => window.print()} className="flex items-center justify-center gap-3 bg-slate-900 hover:bg-amber-600 text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest transition-all shadow-2xl shadow-slate-900/20 active:scale-95 group no-print">
                    <Printer size={20} className="group-hover:rotate-12 transition-transform" />
                    {t.exportPdf}
                  </button>
               </div>

               {/* Visualizer Section */}
               <div className="space-y-6 print:space-y-2 break-inside-avoid">
                  <div className="hidden print:flex justify-between items-end border-b-2 border-slate-100 pb-4 mb-6">
                    <div>
                      <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">{screenLabel}</h2>
                      <div className="h-1.5 w-16 bg-amber-500 rounded-full mt-2"></div>
                    </div>
                    {config.pricePerSqm !== undefined && config.pricePerSqm > 0 && (
                      <div className="text-right">
                        <div className="text-[11px] font-bold text-amber-600 uppercase tracking-widest">{t.unitPrice}</div>
                        <div className="text-2xl font-black text-slate-900">{config.pricePerSqm.toLocaleString()} <span className="text-sm">AED/m²</span></div>
                      </div>
                    )}
                  </div>
                  <div className="bg-white rounded-[40px] print:rounded-2xl border border-slate-200 overflow-hidden shadow-2xl shadow-slate-900/5 ring-1 ring-slate-900/5">
                     <Visualizer result={result} unit="m" lang={lang} />
                  </div>
               </div>

               {/* Stats Section */}
               <div className="break-inside-avoid mt-8">
                 <StatsPanel result={result} pitch={config.pitch} unit="m" pricePerSqm={config.pricePerSqm} lang={lang} />
               </div>

               {/* Additional Technical Info */}
               <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8 no-print">
                  <div className="bg-slate-900 rounded-[2rem] p-8 text-white relative overflow-hidden group shadow-2xl shadow-slate-900/20">
                    <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:scale-110 transition-transform duration-500">
                      <Zap size={100} className="text-amber-500" />
                    </div>
                    <div className="relative z-10">
                      <div className="text-[11px] font-bold text-amber-500 uppercase tracking-[0.2em] mb-6">{t.powerInfrastructure}</div>
                      <div className="text-3xl font-black mb-2">{result.psuCount} {t.units}</div>
                      <div className="text-sm text-slate-200 font-bold uppercase tracking-wider">{t.total} {result.psuWatts}W PSU</div>
                    </div>
                  </div>
                  <div className="bg-white rounded-[2rem] p-8 border border-slate-200 group shadow-xl shadow-slate-900/5 hover:border-amber-500/50 transition-colors">
                    <div className="text-[11px] font-bold text-amber-600 uppercase tracking-[0.2em] mb-6">{t.controlSystem}</div>
                    <div className="text-3xl font-black text-slate-900 mb-2">{result.receivingCardCount} {t.cards}</div>
                    <div className="text-sm text-slate-900 font-bold uppercase tracking-wider">{t.model}: {result.receivingCardModel}</div>
                  </div>
                  <div className="bg-white rounded-[2rem] p-8 border border-slate-200 group shadow-xl shadow-slate-900/5 hover:border-amber-500/50 transition-colors">
                    <div className="text-[11px] font-bold text-amber-600 uppercase tracking-[0.2em] mb-6">{t.dataBandwidth}</div>
                    <div className="text-3xl font-black text-slate-900 mb-2">{result.lanPorts} {t.ports}</div>
                    <div className="text-sm text-slate-900 font-bold uppercase tracking-wider">{t.pxPerPort}</div>
                  </div>
               </div>

               {/* Print Footer */}
               <div className="hidden print:block text-center pt-8 mt-8 border-t-2 border-slate-100">
                  <div className="flex justify-between items-center">
                    <div className="flex flex-col items-start">
                      <p className="text-slate-900 text-xs font-black uppercase tracking-widest mb-1">wefoneled.com</p>
                      <p className="text-slate-900 text-[10px] font-bold uppercase tracking-widest opacity-60">{t.subtitle}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-bold text-slate-900 uppercase tracking-widest opacity-60">{t.generatedOn}</p>
                      <p className="text-xs font-black text-slate-900">{new Date().toLocaleDateString()}</p>
                    </div>
                  </div>
               </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Calculator;
