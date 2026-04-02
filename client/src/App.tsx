import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import CreateEvent from './pages/CreateEvent';
import EventView from './pages/EventView';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<CreateEvent />} />
        <Route path="/event/:id" element={<EventView />} />
      </Routes>
    </BrowserRouter>
  );
}
