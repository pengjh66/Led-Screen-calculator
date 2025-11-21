import React from 'react';
import { CalculationResult, PixelPitch } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface StatsPanelProps {
  result: CalculationResult;
  pitch: PixelPitch;
}

const StatsPanel: React.FC<StatsPanelProps> = ({ result, pitch }) => {
  const data = [
    { name: 'Horizontal', value: result.resolutionX },
    { name: 'Vertical', value: result.resolutionY },
  ];

  // Standard comparison
  const standards = [
    { name: '720p', h: 1280, v: 720 },
    { name: '1080p', h: 1920, v: 1080 },
    { name: '4K', h: 3840, v: 2160 },
  ];
  
  const closestStandard = standards.reduce((prev, curr) => {
    return (Math.abs(curr.h - result.resolutionX) < Math.abs(prev.h - result.resolutionX) ? curr : prev);
  });

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        {/* Resolution Card */}
        <div className="col-span-2 bg-slate-800 p-4 rounded-lg border border-slate-700">
          <h3 className="text-slate-400 text-xs uppercase tracking-wider mb-1">Total Resolution</h3>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-white font-mono">
              {result.resolutionX} <span className="text-slate-500">x</span> {result.resolutionY}
            </span>
            <span className="text-xs text-slate-400 font-mono bg-slate-700 px-1.5 py-0.5 rounded">
              {(result.totalPixels / 1000000).toFixed(2)} MP
            </span>
          </div>
          <div className="mt-2 text-xs text-slate-500">
            Comparison: {Math.round((result.resolutionX / closestStandard.h) * 100)}% width of {closestStandard.name}
          </div>
        </div>

        {/* Module Count */}
        <div className="bg-slate-800 p-4 rounded-lg border border-slate-700">
          <h3 className="text-slate-400 text-xs uppercase tracking-wider mb-1">Module Config</h3>
          <div className="text-xl font-semibold text-white">
            {result.cols} <span className="text-slate-500 text-sm">cols</span> × {result.rows} <span className="text-slate-500 text-sm">rows</span>
          </div>
          <div className="text-sm text-blue-400 mt-1">{result.totalModules} Modules Total</div>
        </div>

        {/* Density */}
        <div className="bg-slate-800 p-4 rounded-lg border border-slate-700">
          <h3 className="text-slate-400 text-xs uppercase tracking-wider mb-1">Pixel Density</h3>
          <div className="text-xl font-semibold text-white">
            P{pitch}
          </div>
          <div className="text-sm text-slate-400 mt-1">
            {Math.round(1000000 / (pitch * pitch)).toLocaleString()} px/m²
          </div>
        </div>
      </div>

      {/* Simple Visualization Chart */}
      <div className="h-48 bg-slate-800 rounded-lg p-4 border border-slate-700">
        <h3 className="text-slate-400 text-xs uppercase tracking-wider mb-2">Resolution Breakdown</h3>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart layout="vertical" data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <XAxis type="number" hide />
            <YAxis dataKey="name" type="category" width={70} tick={{fontSize: 12, fill: '#94a3b8'}} />
            <Tooltip 
              contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f8fafc' }} 
              cursor={{fill: 'rgba(255,255,255,0.05)'}}
            />
            <Bar dataKey="value" barSize={20} radius={[0, 4, 4, 0]}>
               {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={index === 0 ? '#3b82f6' : '#8b5cf6'} />
                ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default StatsPanel;
