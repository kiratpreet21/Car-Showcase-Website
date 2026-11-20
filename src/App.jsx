import React from 'react';
import { Routes, Route } from 'react-router-dom';
import ScrollToHash from './components/ScrollToHash';
import LegacyRedirect from './components/LegacyRedirect';
import Index from './pages/Index';
import Detail from './pages/Detail';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Register from './pages/Register';
import Presentation from './pages/Presentation';

export default function App() {
  return (
    <>
      <ScrollToHash />
      <Routes>
        <Route path="/" element={<Index />} />
        <Route path="/detail" element={<Detail />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/presentation" element={<Presentation />} />

        {/* Legacy .html redirects (preserves query params & hash) */}
        <Route path="/index.html" element={<LegacyRedirect to="/" />} />
        <Route path="/detail.html" element={<LegacyRedirect to="/detail" />} />
        <Route path="/contact.html" element={<LegacyRedirect to="/contact" />} />
        <Route path="/login.html" element={<LegacyRedirect to="/login" />} />
        <Route path="/register.html" element={<LegacyRedirect to="/register" />} />
        <Route path="/presentation.html" element={<LegacyRedirect to="/presentation" />} />

        {/* Fallback */}
        <Route path="*" element={<LegacyRedirect to="/" />} />
      </Routes>
    </>
  );
}
