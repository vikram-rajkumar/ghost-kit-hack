import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Landing from './components/Landing';
import Builder from './Builder';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/create" element={<Builder />} />
    </Routes>
  );
}

export default App;