import React, { useMemo } from 'react';
import { CalculationResult, Language, ConnectionLayout } from '../types';
import { computeConnectionLayout } from '../services/connectionLayout';
import { translations } from '../translations';
import { Zap, Cable, Network, Cpu, Layers } from 'lucide-react';

interface ConnectionDiagramProps {
  result: CalculationResult;
  lang: Language;
}

const ConnectionDiagram: React.FC<ConnectionDiagramProps> = ({ result, lang }) => {
  const t = translations[lang];
  const layout = useMemo(() => computeConnectionLayout(result), [result]);

  const formatPower = (watts: number) => {
    if (watts >= 1000) return (watts / 1000).toFixed(2) + ' kW';
    return watts + ' W';
  };

  return (
    <div className="bg-white rounded-[40px] print:rounded-2xl border border-slate-200 overflow-hidden shadow-2xl shadow-slate-900/5 ring-1 ring-slate-900/5">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 flex-wrap gap-4 print:py-3 print:px-4">
        <div className="flex items-center gap-4">
          <div className="p-2.5 bg-amber-500 text-slate-900 rounded-xl shadow-lg shadow-amber-500/20">
            <Layers size={20} />
          </div>
          <div className="flex flex-col">
            <span className="text-[11px] font-bold text-amber-600 uppercase tracking-widest">
              {t.connectionDiagram}
            </span>
            <span className="text-xs font-bold text-slate-900">
              {t.powerAndSignal}
            </span>
          </div>
        </div>
      </div>

      {/* Connection Diagram Content */}
      <div className="p-6 print:p-3">
        {/* Power Chain Section */}
        <div className="mb-8 print:mb-4">
          <div className="flex items-center gap-2 mb-4">
            <div className="p-1.5 bg-amber-50 text-amber-600 rounded-lg">
              <Zap size={16} />
            </div>
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider">
              {t.powerChain}
            </h3>
            <div className="h-px flex-1 bg-gradient-to-r from-amber-200 to-transparent"></div>
          </div>

          <PowerChainDiagram result={result} layout={layout} t={t} formatPower={formatPower} />
        </div>

        {/* Signal Chain Section */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="p-1.5 bg-blue-50 text-blue-600 rounded-lg">
              <Network size={16} />
            </div>
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider">
              {t.signalChain}
            </h3>
            <div className="h-px flex-1 bg-gradient-to-r from-blue-200 to-transparent"></div>
          </div>

          <SignalChainDiagram result={result} layout={layout} t={t} />
        </div>

        {/* Summary Table */}
        <div className="mt-8 print:mt-4 pt-6 print:pt-3 border-t border-slate-100">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 print:gap-2">
            <SummaryItem
              icon={Cpu}
              label={t.powerSupplies}
              value={`${layout.psuList.length} ${t.units}`}
              subtext={formatPower(result.psuWatts)}
            />
            <SummaryItem
              icon={Layers}
              label={t.receivingCards}
              value={`${layout.receiverCardList.length} ${t.cards}`}
              subtext={layout.receiverCardList[0]?.model || ''}
            />
            <SummaryItem
              icon={Network}
              label={t.lanPorts}
              value={`${layout.controllerConnections.length} ${t.ports}`}
              subtext={t.requiredPorts}
            />
            <SummaryItem
              icon={Cable}
              label={t.powerCables}
              value={`${result.powerCables} ${t.sets}`}
              subtext="2.5mm 3-Core"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

/* ─── Power Chain ─── */

const PowerChainDiagram: React.FC<{
  result: CalculationResult;
  layout: ConnectionLayout;
  t: any;
  formatPower: (w: number) => string;
}> = ({ result, layout, t, formatPower }) => {
  const { cols, rows } = result;
  const cellW = 36;
  const cellH = 24;
  const gap = 3;
  const gridW = cols * (cellW + gap) - gap;
  const gridH = rows * (cellH + gap) - gap;
  const padding = { top: 20, bottom: 60, left: 30 };
  const svgW = Math.max(gridW + padding.left * 2, 500);
  const svgH = gridH + padding.top + 120;

  const getModuleCenter = (col: number, row: number) => ({
    x: padding.left + col * (cellW + gap) + cellW / 2,
    y: padding.top + row * (cellH + gap) + cellH / 2,
  });

  const psuY = padding.top + gridH + 40;
  const psuColors = ['#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899', '#f97316'];

  return (
    <div className="flex justify-center bg-slate-50/50 rounded-2xl p-4 print:p-2 overflow-x-auto">
      <svg width={svgW} height={svgH} viewBox={`0 0 ${svgW} ${svgH}`} className="max-w-full">
        {/* Module Grid */}
        {Array.from({ length: rows }).map((_, r) =>
          Array.from({ length: cols }).map((_, c) => {
            const cx = padding.left + c * (cellW + gap) + cellW / 2;
            const cy = padding.top + r * (cellH + gap) + cellH / 2;
            return (
              <rect
                key={`mod-${r}-${c}`}
                x={cx - cellW / 2}
                y={cy - cellH / 2}
                width={cellW}
                height={cellH}
                rx={3}
                fill="#1e293b"
                stroke="#334155"
                strokeWidth={0.5}
              />
            );
          })
        )}

        {/* Connection lines from module groups to PSUs */}
        {layout.psuList.map((psu, idx) => {
          const firstCenter = getModuleCenter(psu.group.startCol, psu.group.startRow);
          const lastCenter = getModuleCenter(psu.group.endCol, psu.group.endRow);
          const midX = (firstCenter.x + lastCenter.x) / 2;
          const color = psuColors[idx % psuColors.length];
          return (
            <g key={`psu-line-${idx}`}>
              <line
                x1={midX}
                y1={firstCenter.y + (gridH - firstCenter.y + firstCenter.y) / 2}
                x2={midX}
                y2={psuY}
                stroke={color}
                strokeWidth={1.5}
                strokeDasharray="4,3"
                opacity={0.6}
              />
              {/* DC label */}
              {idx % 2 === 0 && (
                <text
                  x={midX + 8}
                  y={(firstCenter.y + (gridH - firstCenter.y + firstCenter.y) / 2 + psuY) / 2}
                  fill={color}
                  fontSize={8}
                  fontWeight="bold"
                >
                  DC
                </text>
              )}
            </g>
          );
        })}

        {/* PSU Boxes */}
        {layout.psuList.map((psu, idx) => {
          const firstCenter = getModuleCenter(psu.group.startCol, psu.group.startRow);
          const lastCenter = getModuleCenter(psu.group.endCol, psu.group.endRow);
          const midX = (firstCenter.x + lastCenter.x) / 2;
          const color = psuColors[idx % psuColors.length];
          const boxW = 70;
          const boxH = 30;
          return (
            <g key={`psu-${idx}`}>
              <rect
                x={midX - boxW / 2}
                y={psuY - boxH / 2}
                width={boxW}
                height={boxH}
                rx={6}
                fill="white"
                stroke={color}
                strokeWidth={2}
              />
              <text x={midX} y={psuY - 3} textAnchor="middle" fill={color} fontSize={9} fontWeight="bold">
                PSU #{psu.id}
              </text>
              <text x={midX} y={psuY + 9} textAnchor="middle" fill="#64748b" fontSize={8}>
                {psu.watts}W
              </text>
            </g>
          );
        })}

        {/* 2.5mm cables to Grid */}
        {layout.psuList.map((psu, idx) => {
          const firstCenter = getModuleCenter(psu.group.startCol, psu.group.startRow);
          const lastCenter = getModuleCenter(psu.group.endCol, psu.group.endRow);
          const midX = (firstCenter.x + lastCenter.x) / 2;
          const gridY = svgH - 18;
          const color = psuColors[idx % psuColors.length];
          return (
            <g key={`grid-line-${idx}`}>
              <line
                x1={midX}
                y1={psuY + 15}
                x2={midX}
                y2={gridY}
                stroke={color}
                strokeWidth={1}
                strokeDasharray="3,3"
                opacity={0.4}
              />
            </g>
          );
        })}

        {/* Grid Mains Bar */}
        <rect
          x={padding.left - 10}
          y={svgH - 30}
          width={Math.max(gridW + 20, svgW - padding.left * 2 + 20)}
          height={24}
          rx={6}
          fill="#1e293b"
          stroke="#0f172a"
          strokeWidth={1}
        />
        <text
          x={svgW / 2}
          y={svgH - 14}
          textAnchor="middle"
          fill="white"
          fontSize={10}
          fontWeight="bold"
        >
          ⚡ {t.mainPowerGrid} ({t.powerCables}: {result.powerCables} × 2.5mm)
        </text>
      </svg>
    </div>
  );
};

/* ─── Signal Chain ─── */

const SignalChainDiagram: React.FC<{
  result: CalculationResult;
  layout: ConnectionLayout;
  t: any;
}> = ({ result, layout, t }) => {
  const { cols, rows } = result;
  const cellW = 28;
  const cellH = 18;
  const gap = 2;
  const rcs = layout.receiverCardList;
  const rcColors = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ec4899', '#f97316'];

  const padding = { top: 20, bottom: 40, left: 20 };
  const gridW = cols * (cellW + gap) - gap;
  const gridH = rows * (cellH + gap) - gap;
  const svgW = Math.max(gridW + padding.left * 2, 500);
  const rcY = padding.top + gridH + 30;
  const controllerY = rcY + 50;

  // Figure out total SVG height
  const totalH = controllerY + 50;

  const getModuleCenter = (col: number, row: number) => ({
    x: padding.left + col * (cellW + gap) + cellW / 2,
    y: padding.top + row * (cellH + gap) + cellH / 2,
  });

  return (
    <div className="flex justify-center bg-slate-50/50 rounded-2xl p-4 print:p-2 overflow-x-auto">
      <svg width={svgW} height={totalH} viewBox={`0 0 ${svgW} ${totalH}`} className="max-w-full">
        {/* Module Grid (smaller) */}
        {Array.from({ length: rows }).map((_, r) =>
          Array.from({ length: cols }).map((_, c) => {
            const cx = padding.left + c * (cellW + gap) + cellW / 2;
            const cy = padding.top + r * (cellH + gap) + cellH / 2;
            return (
              <rect
                key={`sig-mod-${r}-${c}`}
                x={cx - cellW / 2}
                y={cy - cellH / 2}
                width={cellW}
                height={cellH}
                rx={2}
                fill="#1e293b"
                stroke="#334155"
                strokeWidth={0.5}
              />
            );
          })
        )}

        {/* Flat cable lines from module groups to RC */}
        {rcs.map((rc, idx) => {
          const firstCenter = getModuleCenter(rc.group.startCol, rc.group.startRow);
          const lastCenter = getModuleCenter(rc.group.endCol, rc.group.endRow);
          const midX = (firstCenter.x + lastCenter.x) / 2;
          const color = rcColors[idx % rcColors.length];
          return (
            <g key={`rc-line-${idx}`}>
              <line
                x1={midX}
                y1={padding.top + gridH}
                x2={midX}
                y2={rcY}
                stroke={color}
                strokeWidth={1.5}
                strokeDasharray="3,3"
                opacity={0.6}
              />
              {idx % 2 === 0 && (
                <text
                  x={midX + 6}
                  y={(padding.top + gridH + rcY) / 2 + 3}
                  fill={color}
                  fontSize={7}
                  fontWeight="bold"
                >
                  {t.flatCable}
                </text>
              )}
            </g>
          );
        })}

        {/* Receiver Card Boxes */}
        {rcs.map((rc, idx) => {
          const firstCenter = getModuleCenter(rc.group.startCol, rc.group.startRow);
          const lastCenter = getModuleCenter(rc.group.endCol, rc.group.endRow);
          const midX = (firstCenter.x + lastCenter.x) / 2;
          const color = rcColors[idx % rcColors.length];
          const boxW = 65;
          const boxHVal = 26;

          // Check if we'd overlap with adjacent RC
          const adjustedX = Math.max(
            boxW / 2 + padding.left,
            Math.min(midX, svgW - boxW / 2 - padding.left)
          );

          return (
            <g key={`rc-${idx}`}>
              <rect
                x={adjustedX - boxW / 2}
                y={rcY - boxHVal / 2}
                width={boxW}
                height={boxHVal}
                rx={5}
                fill="white"
                stroke={color}
                strokeWidth={1.5}
              />
              <text x={adjustedX} y={rcY - 2} textAnchor="middle" fill={color} fontSize={8} fontWeight="bold">
                {t.receiverCard} #{rc.id}
              </text>
              <text x={adjustedX} y={rcY + 8} textAnchor="middle" fill="#64748b" fontSize={7}>
                {rc.model}
              </text>
            </g>
          );
        })}

        {/* RJ45 lines from RC to Controller */}
        {rcs.map((rc, idx) => {
          const firstCenter = getModuleCenter(rc.group.startCol, rc.group.startRow);
          const lastCenter = getModuleCenter(rc.group.endCol, rc.group.endRow);
          const midX = (firstCenter.x + lastCenter.x) / 2;
          const adjustedX = Math.max(
            32.5 + padding.left,
            Math.min(midX, svgW - 32.5 - padding.left)
          );
          const laneSpacing = Math.max(8, Math.min(30, (svgW - 80) / (rcs.length + 1)));
          const cx = padding.left + 30 + idx * laneSpacing;
          return (
            <g key={`rj45-${idx}`}>
              <line
                x1={cx}
                y1={rcY + 13}
                x2={cx}
                y2={controllerY}
                stroke={rcColors[idx % rcColors.length]}
                strokeWidth={1.5}
                strokeDasharray="4,2"
                opacity={0.5}
              />
              <text
                x={cx + 5}
                y={(rcY + 13 + controllerY) / 2 + 2}
                fill={rcColors[idx % rcColors.length]}
                fontSize={6}
                fontWeight="bold"
              >
                RJ45
              </text>
            </g>
          );
        })}

        {/* Controller Box */}
        <rect
          x={padding.left + 10}
          y={controllerY - 18}
          width={Math.max(gridW - 20, svgW - (padding.left + 10) * 2)}
          height={36}
          rx={8}
          fill="#1e293b"
          stroke="#0f172a"
          strokeWidth={1.5}
        />
        <text
          x={svgW / 2}
          y={controllerY + 1}
          textAnchor="middle"
          fill="white"
          fontSize={10}
          fontWeight="bold"
          letterSpacing="1"
        >
          {t.ledController} — {result.lanPorts}× {t.lanPorts} ({t.requiredPorts})
        </text>

        {/* Port indicators */}
        {Array.from({ length: Math.min(result.lanPorts, 8) }).map((_, i) => {
          const portSpacing = Math.min(50, (svgW - 80) / Math.min(result.lanPorts, 8));
          const px = padding.left + 30 + i * portSpacing;
          return (
            <g key={`port-${i}`}>
              <circle cx={px} cy={controllerY + 18} r={4} fill="#10b981" />
              <text x={px} y={controllerY + 28} textAnchor="middle" fill="#64748b" fontSize={6}>
                LAN{i + 1}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

/* ─── Summary Item ─── */

const SummaryItem: React.FC<{
  icon: React.ElementType;
  label: string;
  value: string;
  subtext: string;
}> = ({ icon: Icon, label, value, subtext }) => (
  <div className="bg-white border border-slate-200 rounded-xl p-3 print:p-2">
    <div className="flex items-center gap-2 mb-1">
      <div className="text-slate-500">
        <Icon size={14} />
      </div>
      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{label}</span>
    </div>
    <div className="text-base font-black text-slate-900">{value}</div>
    <div className="text-[10px] text-slate-500 font-medium">{subtext}</div>
  </div>
);

export default ConnectionDiagram;
