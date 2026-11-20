import React, { useEffect, useState } from 'react';

export default function Loader() {
  const [loaded, setLoaded] = useState(false);
  const [skip, setSkip] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem('loaderShown')) {
      setSkip(true);
      setLoaded(true);
      document.documentElement.classList.add('loader-skip');
    } else {
      const timer = setTimeout(() => {
        setLoaded(true);
        sessionStorage.setItem('loaderShown', 'true');
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, []);

  return (
    <div className={`loader-container ${skip ? 'loader-skip' : ''} ${loaded ? 'loaded' : ''}`}>
      <div className="loader">
        <div className="loader-logo">
          <img src="/car_logo_dark_badge.svg" alt="LuxeAuto Logo" className="loader-logo-img" />
        </div>
        <div className="loader-circle"></div>
      </div>
    </div>
  );
}
