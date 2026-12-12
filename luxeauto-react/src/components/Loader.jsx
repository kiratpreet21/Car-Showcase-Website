import { useEffect, useState } from 'react';

export default function Loader() {
  const [loaded, setLoaded] = useState(() => Boolean(sessionStorage.getItem('loaderShown')));

  useEffect(() => {
    if (sessionStorage.getItem('loaderShown')) {
      setLoaded(true);
      return;
    }

    const timer = setTimeout(() => {
      setLoaded(true);
      sessionStorage.setItem('loaderShown', 'true');
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className={`loader-container${loaded ? ' loaded' : ''}`}>
      <div className="loader">
        <div className="loader-logo">
          <img
            src="/car_logo_dark_badge.svg"
            alt="LuxeAuto Logo"
            className="loader-logo-img"
          />
        </div>
        <div className="loader-circle" />
      </div>
    </div>
  );
}
