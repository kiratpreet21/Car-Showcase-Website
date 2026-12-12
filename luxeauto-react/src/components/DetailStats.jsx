import { useEffect, useRef, useState } from 'react';

function resolveAssetSrc(src, fallback) {
  const value = src || fallback;
  if (!value) return fallback;
  if (value.startsWith('http://') || value.startsWith('https://') || value.startsWith('/')) {
    return value;
  }
  return `/${value}`;
}

export default function DetailStats({ car }) {
  const sectionRef = useRef(null);
  const [accelDisplay, setAccelDisplay] = useState('0.0');
  const [powerDisplay, setPowerDisplay] = useState('0');
  const [powerPsDisplay, setPowerPsDisplay] = useState('0');
  const [speedDisplay, setSpeedDisplay] = useState('0');

  const accelTarget = parseFloat(car.accel ? car.accel.replace(' s', '') : '4.1') || 4.1;
  const speedTarget = parseInt(car.speed ? car.speed.replace(' km/h', '') : '294', 10) || 294;

  let powerKwTarget = 290;
  let powerPsTarget = 394;
  if (car.power) {
    const parts = car.power.split(' / ');
    if (parts.length > 0) {
      const hp = parseInt(parts[0], 10);
      if (!Number.isNaN(hp)) {
        powerKwTarget = Math.round(hp * 0.7457);
        powerPsTarget = hp;
      }
    }
  }

  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl) return;

    let rafIds = [];
    let animated = false;

    const animateValue = (setter, start, end, duration, isFloat) => {
      let startTimestamp = null;
      const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        const easeOut = progress * (2 - progress);
        const current = easeOut * (end - start) + start;
        setter(isFloat ? current.toFixed(1) : String(Math.floor(current)));

        if (progress < 1) {
          const id = requestAnimationFrame(step);
          rafIds.push(id);
        } else {
          setter(isFloat ? end.toFixed(1) : String(end));
        }
      };
      const id = requestAnimationFrame(step);
      rafIds.push(id);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !animated) {
            animated = true;
            animateValue(setAccelDisplay, 0, accelTarget, 2000, true);
            animateValue(setPowerDisplay, 0, powerKwTarget, 2000, false);
            animateValue(setPowerPsDisplay, 0, powerPsTarget, 2000, false);
            animateValue(setSpeedDisplay, 0, speedTarget, 2000, false);
          } else if (!entry.isIntersecting && animated) {
            animated = false;
            rafIds.forEach((id) => cancelAnimationFrame(id));
            rafIds = [];
            setAccelDisplay('0.0');
            setPowerDisplay('0');
            setPowerPsDisplay('0');
            setSpeedDisplay('0');
          }
        });
      },
      { threshold: 0.3 }
    );

    observer.observe(sectionEl);
    return () => {
      observer.disconnect();
      rafIds.forEach((id) => cancelAnimationFrame(id));
    };
  }, [accelTarget, powerKwTarget, powerPsTarget, speedTarget]);

  const secondarySrc = resolveAssetSrc(
    car.stickerSecondary || car.img,
    '/BMW sticker 2.png'
  );
  const isSecSticker = secondarySrc.toLowerCase().includes('sticker');

  const scrollToConfigurator = (e) => {
    e.preventDefault();
    const el = document.getElementById('configurator');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section ref={sectionRef} className="stats-section">
      <div className="stats-left">
        <div className="stat-block">
          <div className="stat-value">
            <span>{accelDisplay}</span> <span className="stat-unit">s</span>
          </div>
          <div className="stat-label">Acceleration 0 - 100 km/h</div>
        </div>
        <div className="stat-block">
          <div className="stat-value">
            <span>{powerDisplay}</span> <span className="stat-unit">kW /</span>{' '}
            <span>{powerPsDisplay}</span> <span className="stat-unit">PS</span>
          </div>
          <div className="stat-label">Power (kW) / Power (PS)</div>
        </div>
        <div className="stat-block">
          <div className="stat-value">
            <span>{speedDisplay}</span> <span className="stat-unit">km/h</span>
          </div>
          <div className="stat-label">Top speed</div>
        </div>
        <div>
          <a
            href="#configurator"
            onClick={scrollToConfigurator}
            className="btn-view-details"
          >
            View all technical details
          </a>
        </div>
      </div>

      <div className="stats-right">
        <img
          src={secondarySrc}
          alt={`${car.name} Side View`}
          style={
            isSecSticker
              ? {
                  mixBlendMode: 'multiply',
                  objectFit: 'contain',
                  borderRadius: 0,
                  boxShadow: 'none',
                }
              : {
                  mixBlendMode: 'normal',
                  objectFit: 'contain',
                  borderRadius: '16px',
                  boxShadow: '0 20px 45px rgba(0,0,0,0.14)',
                }
          }
        />
      </div>
    </section>
  );
}
