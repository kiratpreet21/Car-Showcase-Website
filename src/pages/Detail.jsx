import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function Detail() {
  return (
    <div>
      <Navbar backgroundColor="#0a0a0a" logoSrc="/LUXEAUTO LOGO.png" />
      <div style={{ padding: '150px 20px', textAlign: 'center', color: '#fff' }}>
        <h1>Detail Page (Pending Phase 3 Conversion)</h1>
      </div>
      <Footer />
    </div>
  );
}
