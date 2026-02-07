import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Dashboard from './Dashboard';
import Reporter from './Reporter';

/**
 * Main App Component
 * Routes:
 * - / : Command Center Dashboard (PC view)
 * - /reporter : Mobile Incident Reporter
 */
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/reporter" element={<Reporter />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
