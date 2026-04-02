import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import TimeGrid from '../components/TimeGrid';
import Heatmap from '../components/Heatmap';
import { getEvent, submitAvailability } from '../api';
import type { Event, Availability } from '../types';

// Mock event used before backend is connected
const MOCK_EVENT: Event = {
  id: 'mock',
  name: 'Team Weekly Sync (Mock)',
  dates: ['2026-04-07', '2026-04-08', '2026-04-09', '2026-04-10'],
  timeStart: 540,
  timeEnd: 1020,
  createdAt: new Date().toISOString(),
  availabilities: [
    {
      id: '1', eventId: 'mock', name: 'Alice', createdAt: new Date().toISOString(),
      slots: ['2026-04-07 09:00', '2026-04-07 09:30', '2026-04-07 10:00',
        '2026-04-08 14:00', '2026-04-08 14:30'],
    },
    {
      id: '2', eventId: 'mock', name: 'Bob', createdAt: new Date().toISOString(),
      slots: ['2026-04-07 09:00', '2026-04-07 09:30',
        '2026-04-09 11:00', '2026-04-09 11:30'],
    },
  ],
};

type Mode = 'view' | 'edit';

export default function EventView() {
  const { id } = useParams<{ id: string }>();
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [mode, setMode] = useState<Mode>('view');
  const [participantName, setParticipantName] = useState('');
  const [selectedSlots, setSelectedSlots] = useState<Set<string>>(new Set());
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!id) return;
    if (id === 'mock') {
      setEvent(MOCK_EVENT);
      setLoading(false);
      return;
    }
    getEvent(id)
      .then(setEvent)
      .catch(() => setError('Event not found.'))
      .finally(() => setLoading(false));
  }, [id]);

  const startEditing = (av?: Availability) => {
    if (av) {
      setParticipantName(av.name);
      setSelectedSlots(new Set(av.slots));
    } else {
      setParticipantName('');
      setSelectedSlots(new Set());
    }
    setMode('edit');
    setSaveError('');
  };

  const handleSave = async () => {
    if (!participantName.trim()) { setSaveError('Please enter your name.'); return; }
    if (!event) return;
    setSaving(true);
    setSaveError('');
    try {
      if (id !== 'mock') {
        await submitAvailability(event.id, participantName.trim(), Array.from(selectedSlots));
        const updated = await getEvent(event.id);
        setEvent(updated);
      } else {
        // Mock: update local state
        const newAv: Availability = {
          id: Date.now().toString(),
          eventId: 'mock',
          name: participantName.trim(),
          slots: Array.from(selectedSlots),
          createdAt: new Date().toISOString(),
        };
        setEvent(prev => prev ? {
          ...prev,
          availabilities: [
            ...prev.availabilities.filter(a => a.name !== participantName.trim()),
            newAv,
          ],
        } : prev);
      }
      setMode('view');
    } catch {
      setSaveError('Failed to save. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-400">Loading...</div>
      </div>
    );
  }
  if (error || !event) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-red-500">{error || 'Event not found.'}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-sm p-6 mb-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">{event.name}</h1>
            <p className="text-gray-500 text-sm mt-1">
              {event.availabilities.length} response{event.availabilities.length !== 1 ? 's' : ''}
            </p>
          </div>
          <button
            onClick={copyLink}
            className="flex items-center gap-2 bg-green-50 hover:bg-green-100 text-green-700 border border-green-200 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            {copied ? '✓ Copied!' : '🔗 Copy Link'}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Left: Input Panel */}
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <h2 className="font-semibold text-gray-700 mb-4">
              {mode === 'view' ? 'Add Your Availability' : 'Your Availability'}
            </h2>

            {mode === 'view' ? (
              <div className="space-y-3">
                <p className="text-sm text-gray-500">Click below to add your availability, or select a name to edit.</p>
                <button
                  onClick={() => startEditing()}
                  className="w-full bg-green-500 hover:bg-green-600 text-white font-medium py-2 rounded-lg text-sm transition-colors"
                >
                  + Add My Availability
                </button>
                {event.availabilities.length > 0 && (
                  <div>
                    <p className="text-xs text-gray-400 mb-2 mt-4">Edit existing:</p>
                    <div className="space-y-1">
                      {event.availabilities.map(av => (
                        <button
                          key={av.id}
                          onClick={() => startEditing(av)}
                          className="w-full text-left px-3 py-2 rounded-lg hover:bg-gray-50 text-sm text-gray-700 border border-gray-100"
                        >
                          {av.name}
                          <span className="text-gray-400 text-xs ml-2">({av.slots.length} slots)</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Your Name</label>
                  <input
                    type="text"
                    value={participantName}
                    onChange={e => setParticipantName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                    autoFocus
                  />
                </div>
                <p className="text-xs text-gray-400">Click and drag to select your available times (green = available).</p>
                <div className="overflow-x-auto">
                  <TimeGrid
                    dates={event.dates}
                    timeStart={event.timeStart}
                    timeEnd={event.timeEnd}
                    selectedSlots={selectedSlots}
                    onChange={setSelectedSlots}
                  />
                </div>
                {saveError && <p className="text-red-500 text-xs">{saveError}</p>}
                <div className="flex gap-2">
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex-1 bg-green-500 hover:bg-green-600 disabled:bg-green-300 text-white font-medium py-2 rounded-lg text-sm transition-colors"
                  >
                    {saving ? 'Saving...' : 'Save Availability'}
                  </button>
                  <button
                    onClick={() => setMode('view')}
                    className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right: Heatmap Panel */}
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <h2 className="font-semibold text-gray-700 mb-4">Group Availability</h2>
            <div className="overflow-x-auto">
              <Heatmap
                dates={event.dates}
                timeStart={event.timeStart}
                timeEnd={event.timeEnd}
                availabilities={event.availabilities}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
