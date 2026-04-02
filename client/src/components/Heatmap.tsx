import React, { useState } from 'react';
import type { Availability } from '../types';

interface Props {
  dates: string[];
  timeStart: number;
  timeEnd: number;
  availabilities: Availability[];
}

function slotKey(date: string, minutes: number): string {
  const h = Math.floor(minutes / 60).toString().padStart(2, '0');
  const m = (minutes % 60).toString().padStart(2, '0');
  return `${date} ${h}:${m}`;
}

function minutesToLabel(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  const ampm = h < 12 ? 'AM' : 'PM';
  const displayH = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${displayH}:${m.toString().padStart(2, '0')} ${ampm}`;
}

function getColor(count: number, total: number): string {
  if (total === 0 || count === 0) return '#f9fafb';
  const ratio = count / total;
  const r = Math.round(22 + (240 - 22) * (1 - ratio));
  const g = Math.round(163 + (253 - 163) * (1 - ratio) + (ratio * 163));
  const b = Math.round(74 + (244 - 74) * (1 - ratio));
  // green-500 = #22c55e, fading to near-white
  const intensity = Math.round(ratio * 255);
  const base = 240;
  const rv = base - Math.round((base - 34) * ratio);
  const gv = base - Math.round((base - 197) * ratio);
  const bv = base - Math.round((base - 94) * ratio);
  return `rgb(${rv},${gv},${bv})`;
}

export default function Heatmap({ dates, timeStart, timeEnd, availabilities }: Props) {
  const [tooltip, setTooltip] = useState<{ key: string; names: string[] } | null>(null);
  const total = availabilities.length;

  const slotCounts = new Map<string, string[]>();
  for (const av of availabilities) {
    for (const slot of av.slots) {
      if (!slotCounts.has(slot)) slotCounts.set(slot, []);
      slotCounts.get(slot)!.push(av.name);
    }
  }

  const slots: number[] = [];
  for (let m = timeStart; m < timeEnd; m += 30) slots.push(m);

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  };

  if (total === 0) {
    return (
      <div className="flex items-center justify-center h-32 text-gray-400 text-sm">
        No responses yet. Share the link to get availability!
      </div>
    );
  }

  return (
    <div className="overflow-auto select-none relative">
      <table className="border-collapse text-xs">
        <thead>
          <tr>
            <th className="w-16 text-right pr-2 text-gray-400 font-normal"></th>
            {dates.map(date => (
              <th key={date} className="text-center pb-1 min-w-[48px] font-medium text-gray-700 text-xs">
                {formatDate(date)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {slots.map(minutes => (
            <tr key={minutes}>
              <td className="text-right pr-2 text-gray-400 text-xs leading-none w-16">
                {minutes % 60 === 0 ? minutesToLabel(minutes) : ''}
              </td>
              {dates.map(date => {
                const key = slotKey(date, minutes);
                const names = slotCounts.get(key) ?? [];
                const count = names.length;
                const bgColor = getColor(count, total);
                return (
                  <td
                    key={date}
                    className="w-12 h-4 border border-gray-200 cursor-pointer relative"
                    style={{ backgroundColor: bgColor }}
                    onMouseEnter={() => setTooltip({ key, names })}
                    onMouseLeave={() => setTooltip(null)}
                  />
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      {tooltip && tooltip.names.length > 0 && (
        <div className="fixed z-50 bg-gray-800 text-white text-xs rounded px-2 py-1 pointer-events-none"
          style={{ top: 0, right: 0 }}>
          <div className="font-semibold">{tooltip.names.length}/{total} available</div>
          {tooltip.names.map(n => <div key={n}>{n}</div>)}
        </div>
      )}

      <div className="mt-3 flex items-center gap-2 text-xs text-gray-500">
        <span>0/{total}</span>
        <div className="flex">
          {[0, 0.25, 0.5, 0.75, 1].map(r => (
            <div key={r} className="w-5 h-3" style={{ backgroundColor: getColor(Math.round(r * total), total) }} />
          ))}
        </div>
        <span>{total}/{total}</span>
      </div>
    </div>
  );
}
