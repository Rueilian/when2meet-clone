import React, { useState, useCallback } from 'react';

interface Props {
  dates: string[];          // "YYYY-MM-DD"
  timeStart: number;        // minutes from midnight
  timeEnd: number;          // minutes from midnight
  selectedSlots: Set<string>;
  onChange: (slots: Set<string>) => void;
  readOnly?: boolean;
}

function minutesToLabel(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  const ampm = h < 12 ? 'AM' : 'PM';
  const displayH = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${displayH}:${m.toString().padStart(2, '0')} ${ampm}`;
}

function slotKey(date: string, minutes: number): string {
  const h = Math.floor(minutes / 60).toString().padStart(2, '0');
  const m = (minutes % 60).toString().padStart(2, '0');
  return `${date} ${h}:${m}`;
}

export default function TimeGrid({ dates, timeStart, timeEnd, selectedSlots, onChange, readOnly = false }: Props) {
  const [isDragging, setIsDragging] = useState(false);
  const [dragMode, setDragMode] = useState<'add' | 'remove'>('add');

  const slots: number[] = [];
  for (let m = timeStart; m < timeEnd; m += 30) {
    slots.push(m);
  }

  const handleMouseDown = useCallback((date: string, minutes: number) => {
    if (readOnly) return;
    const key = slotKey(date, minutes);
    const mode = selectedSlots.has(key) ? 'remove' : 'add';
    setDragMode(mode);
    setIsDragging(true);
    const next = new Set(selectedSlots);
    if (mode === 'add') next.add(key); else next.delete(key);
    onChange(next);
  }, [readOnly, selectedSlots, onChange]);

  const handleMouseEnter = useCallback((date: string, minutes: number) => {
    if (!isDragging || readOnly) return;
    const key = slotKey(date, minutes);
    const next = new Set(selectedSlots);
    if (dragMode === 'add') next.add(key); else next.delete(key);
    onChange(next);
  }, [isDragging, dragMode, readOnly, selectedSlots, onChange]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  };

  return (
    <div
      className="overflow-auto select-none"
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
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
          {slots.map((minutes, rowIdx) => (
            <tr key={minutes}>
              <td className="text-right pr-2 text-gray-400 text-xs leading-none w-16">
                {minutes % 60 === 0 ? minutesToLabel(minutes) : ''}
              </td>
              {dates.map(date => {
                const key = slotKey(date, minutes);
                const selected = selectedSlots.has(key);
                return (
                  <td
                    key={date}
                    className={[
                      'w-12 h-4 border border-gray-200 cursor-pointer transition-colors',
                      selected ? 'bg-green-500' : 'bg-white hover:bg-green-100',
                      rowIdx === 0 ? 'border-t-gray-400' : '',
                    ].join(' ')}
                    onMouseDown={() => handleMouseDown(date, minutes)}
                    onMouseEnter={() => handleMouseEnter(date, minutes)}
                  />
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
