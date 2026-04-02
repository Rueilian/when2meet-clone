import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createEvent } from '../api';

const TIME_OPTIONS: { label: string; value: number }[] = [];
for (let h = 0; h < 24; h++) {
  for (let m = 0; m < 60; m += 30) {
    const total = h * 60 + m;
    const ampm = h < 12 ? 'AM' : 'PM';
    const displayH = h === 0 ? 12 : h > 12 ? h - 12 : h;
    TIME_OPTIONS.push({ label: `${displayH}:${m.toString().padStart(2, '0')} ${ampm}`, value: total });
  }
}

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function formatDateKey(year: number, month: number, day: number) {
  return `${year}-${(month + 1).toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'];

export default function CreateEvent() {
  const navigate = useNavigate();
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDates, setSelectedDates] = useState<Set<string>>(new Set());
  const [eventName, setEventName] = useState('');
  const [timeStart, setTimeStart] = useState(540); // 9:00 AM
  const [timeEnd, setTimeEnd] = useState(1020);    // 5:00 PM
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const daysInMonth = getDaysInMonth(viewYear, viewMonth);
  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();

  const toggleDate = (key: string) => {
    setSelectedDates(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key); else next.add(key);
      return next;
    });
  };

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
    else setViewMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
    else setViewMonth(m => m + 1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventName.trim()) { setError('Please enter an event name.'); return; }
    if (selectedDates.size === 0) { setError('Please select at least one date.'); return; }
    if (timeStart >= timeEnd) { setError('"No earlier than" must be before "No later than".'); return; }
    setLoading(true);
    setError('');
    try {
      const event = await createEvent({
        name: eventName.trim(),
        dates: Array.from(selectedDates).sort(),
        timeStart,
        timeEnd,
      });
      navigate(`/event/${event.id}`);
    } catch {
      setError('Failed to create event. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const cells: (number | null)[] = [
    ...Array(firstDayOfWeek).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const todayKey = formatDateKey(today.getFullYear(), today.getMonth(), today.getDate());

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-lg w-full max-w-2xl p-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-1">Create a new event</h1>
        <p className="text-gray-500 text-sm mb-6">Find the best time for everyone to meet.</p>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Event name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Event Name</label>
            <input
              type="text"
              value={eventName}
              onChange={e => setEventName(e.target.value)}
              placeholder="e.g. Team Weekly Sync"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>

          {/* Date picker */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Dates
              {selectedDates.size > 0 && (
                <span className="ml-2 text-green-600 font-normal">{selectedDates.size} selected</span>
              )}
            </label>
            <div className="border border-gray-200 rounded-xl p-4">
              {/* Month nav */}
              <div className="flex items-center justify-between mb-3">
                <button type="button" onClick={prevMonth} className="p-1 rounded hover:bg-gray-100 text-gray-600">
                  ‹
                </button>
                <span className="font-semibold text-gray-700">{MONTHS[viewMonth]} {viewYear}</span>
                <button type="button" onClick={nextMonth} className="p-1 rounded hover:bg-gray-100 text-gray-600">
                  ›
                </button>
              </div>
              {/* Weekday headers */}
              <div className="grid grid-cols-7 mb-1">
                {WEEKDAYS.map(d => (
                  <div key={d} className="text-center text-xs text-gray-400 font-medium py-1">{d}</div>
                ))}
              </div>
              {/* Calendar grid */}
              <div className="grid grid-cols-7 gap-1">
                {cells.map((day, i) => {
                  if (day === null) return <div key={i} />;
                  const key = formatDateKey(viewYear, viewMonth, day);
                  const selected = selectedDates.has(key);
                  const isToday = key === todayKey;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => toggleDate(key)}
                      className={[
                        'rounded-lg py-1.5 text-sm font-medium transition-colors',
                        selected ? 'bg-green-500 text-white' : 'hover:bg-green-50 text-gray-700',
                        isToday && !selected ? 'ring-1 ring-green-400' : '',
                      ].join(' ')}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Time range */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">No earlier than</label>
              <select
                value={timeStart}
                onChange={e => setTimeStart(Number(e.target.value))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                {TIME_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">No later than</label>
              <select
                value={timeEnd}
                onChange={e => setTimeEnd(Number(e.target.value))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                {TIME_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
          </div>

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-500 hover:bg-green-600 disabled:bg-green-300 text-white font-semibold py-2.5 rounded-lg transition-colors"
          >
            {loading ? 'Creating...' : 'Create Event →'}
          </button>
        </form>
      </div>
    </div>
  );
}
