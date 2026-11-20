import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import ThreeViewer from '../components/ThreeViewer';
import { CONFIG_DB } from '../data/configuratorData';
import './Detail.css';

const formatCurrency = (val) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  }).format(val);

const exts = ['.avif', '.png', '.jpg', '.jpeg', '.webp'];

export default function Detail() {
  const navigate = useNavigate();
  const location = useLocation();

  // Load car from localStorage
  const [car, setCar] = useState(() => {
    try {
      const data = localStorage.getItem('selectedCar');
      const parsed = data ? JSON.parse(data) : {};
      if (!parsed.name) parsed.name = 'BMW M4 Competition';
      return parsed;
    } catch {
      return { name: 'BMW M4 Competition' };
    }
  });

  // Calculate base price & default initial color based on car name
  const { basePrice, defaultInitialColor } = useMemo(() => {
    const nameL = (car.name || '').toLowerCase();
    const imgL = (car.img || '').toLowerCase();

    let bp = 105000;
    if (nameL.includes('812') || nameL.includes('ferrari')) {
      bp = 335000;
    } else if (nameL.includes('570') || nameL.includes('mclaren') || nameL.includes('p1')) {
      bp = 195000;
    }

    let defColor = 'wht';
    if (car.defaultColor) {
      defColor = car.defaultColor;
    } else if (imgL.includes('red') || nameL.includes('911') || nameL.includes('porsche')) {
      defColor = 'red';
    } else if (imgL.includes('black') || nameL.includes('m8')) {
      defColor = 'blk';
    } else if (nameL.includes('570') || nameL.includes('mclaren') || imgL.includes('mclaren') || nameL.includes('p1')) {
      defColor = 'lav';
    } else if (imgL.includes('lambo') || nameL.includes('hurac')) {
      defColor = 'yel';
    }

    return { basePrice: bp, defaultInitialColor: defColor };
  }, [car]);

  // Initial configurator state (from URL query params or defaults)
  const [configState, setConfigState] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return {
      color: params.get('color') || defaultInitialColor,
      wheel: params.get('wheel') || 'w1',
      interior: params.get('interior') || 'int_blk',
      options: params.get('options') ? params.get('options').split(',').filter(Boolean) : [],
      accessories: params.get('accessories') ? params.get('accessories').split(',').filter(Boolean) : [],
      view: 'front'
    };
  });

  // Accordion open/close state
  const [openPanels, setOpenPanels] = useState({
    exterior: true,
    wheels: false,
    interior: false,
    options: false,
    accessories: false
  });

  // Summary modal state
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Stats element refs for telemetry counter animation
  const statsSectionRef = useRef(null);
  const accelRef = useRef(null);
  const powerRef = useRef(null);
  const powerPsRef = useRef(null);
  const speedRef = useRef(null);
  const rAFIdsRef = useRef([]);

  // Scoped body class and title
  useEffect(() => {
    document.body.classList.add('page-detail-body');
    document.title = (car.name || 'BMW M4 Competition') + ' | LuxeAuto';

    return () => {
      document.body.classList.remove('page-detail-body');
    };
  }, [car.name]);

  // When defaultInitialColor resolves, if color wasn't explicitly in URL, update color
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (!params.has('color')) {
      setConfigState((prev) => ({ ...prev, color: defaultInitialColor }));
    }
  }, [defaultInitialColor, location.search]);

  // Telemetry counter animation via IntersectionObserver
  useEffect(() => {
    const statsSection = statsSectionRef.current;
    if (!statsSection) return;

    const accelVal = parseFloat(car.accel ? car.accel.replace(' s', '') : '4.1');
    const speedVal = parseInt(car.speed ? car.speed.replace(' km/h', '') : '294', 10);
    let powerKwVal = 290;
    let powerPsVal = 394;
    if (car.power) {
      const parts = car.power.split(' / ');
      if (parts.length > 0) {
        powerKwVal = Math.round(parseInt(parts[0], 10) * 0.7457) || 290;
        powerPsVal = parseInt(parts[0], 10) || 394;
      }
    }

    const animateValue = (targetRef, start, end, duration, isFloat) => {
      let startTimestamp = null;
      const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        const easeOut = progress * (2 - progress);
        const current = easeOut * (end - start) + start;

        if (targetRef.current) {
          targetRef.current.textContent = isFloat ? current.toFixed(1) : Math.floor(current).toString();
        }

        if (progress < 1) {
          const id = window.requestAnimationFrame(step);
          rAFIdsRef.current.push(id);
        } else if (targetRef.current) {
          targetRef.current.textContent = isFloat ? end.toFixed(1) : end.toString();
        }
      };
      const id = window.requestAnimationFrame(step);
      rAFIdsRef.current.push(id);
    };

    let animated = false;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !animated) {
            animated = true;
            animateValue(accelRef, 0, accelVal, 2000, true);
            animateValue(powerRef, 0, powerKwVal, 2000, false);
            animateValue(powerPsRef, 0, powerPsVal, 2000, false);
            animateValue(speedRef, 0, speedVal, 2000, false);
          } else if (!entry.isIntersecting && animated) {
            animated = false;
            if (accelRef.current) accelRef.current.textContent = '0.0';
            if (powerRef.current) powerRef.current.textContent = '0';
            if (powerPsRef.current) powerPsRef.current.textContent = '0';
            if (speedRef.current) speedRef.current.textContent = '0';
          }
        });
      },
      { threshold: 0.3 }
    );

    observer.observe(statsSection);

    return () => {
      observer.disconnect();
      rAFIdsRef.current.forEach((id) => window.cancelAnimationFrame(id));
      rAFIdsRef.current = [];
    };
  }, [car]);

  // Image fallback handler
  const handleImageError = (e) => {
    const imgElement = e.currentTarget;
    let attempt = parseInt(imgElement.dataset.attempt || '0', 10);
    let currentSrc = imgElement.getAttribute('src');

    if (!currentSrc || currentSrc === window.location.href) {
      imgElement.style.display = 'none';
      return;
    }

    if (currentSrc.startsWith('http://') || currentSrc.startsWith('https://')) {
      return;
    }

    let decodedSrc = decodeURIComponent(currentSrc);
    let base = decodedSrc.replace(/\.[^/.]+$/, '');

    let extIdx = attempt % 5;
    if (attempt === 5) {
      base = base.replace(/ /g, '_');
      imgElement.dataset.baseName = base;
    } else if (attempt > 5) {
      base = imgElement.dataset.baseName || base;
    }

    if (attempt < 10) {
      imgElement.src = base + exts[extIdx];
      imgElement.dataset.attempt = (attempt + 1).toString();
    } else {
      imgElement.onerror = null;
      imgElement.style.display = 'none';
    }
  };

  // Color & Wheel lookups for 3D Viewer & Live Selection Strip
  const allColors = useMemo(() => {
    return Object.values(CONFIG_DB.exterior.categories).flat();
  }, []);

  const activeColorObj = useMemo(() => {
    return allColors.find((c) => c.id === configState.color) || allColors[0];
  }, [allColors, configState.color]);

  const activeWheelObj = useMemo(() => {
    return CONFIG_DB.wheels.find((w) => w.id === configState.wheel) || CONFIG_DB.wheels[0];
  }, [configState.wheel]);

  // Price calculations
  const prices = useMemo(() => {
    const extPrice = activeColorObj ? activeColorObj.price : 0;
    const whlPrice = activeWheelObj ? activeWheelObj.price : 0;
    const intObj = CONFIG_DB.interior.find((i) => i.id === configState.interior);
    const intPrice = intObj ? intObj.price : 0;

    let optPrice = 0;
    configState.options.forEach((optId) => {
      const o = CONFIG_DB.options.find((x) => x.id === optId);
      if (o) optPrice += o.price;
    });

    let accPrice = 0;
    configState.accessories.forEach((accId) => {
      const a = CONFIG_DB.accessories.find((x) => x.id === accId);
      if (a) accPrice += a.price;
    });

    const total = basePrice + extPrice + whlPrice + intPrice + optPrice + accPrice;

    return { extPrice, whlPrice, intPrice, optPrice, accPrice, total };
  }, [basePrice, activeColorObj, activeWheelObj, configState.interior, configState.options, configState.accessories]);

  // Handlers
  const togglePanel = (panelName) => {
    setOpenPanels((prev) => ({ ...prev, [panelName]: !prev[panelName] }));
  };

  const handleSelectColor = (id) => {
    setConfigState((prev) => ({ ...prev, color: id }));
  };

  const handleSelectWheel = (id) => {
    setConfigState((prev) => ({ ...prev, wheel: id }));
  };

  const handleSelectInterior = (id) => {
    setConfigState((prev) => ({ ...prev, interior: id }));
  };

  const handleToggleOption = (id) => {
    setConfigState((prev) => {
      const exists = prev.options.includes(id);
      return {
        ...prev,
        options: exists ? prev.options.filter((x) => x !== id) : [...prev.options, id]
      };
    });
  };

  const handleToggleAccessory = (id) => {
    setConfigState((prev) => {
      const exists = prev.accessories.includes(id);
      return {
        ...prev,
        accessories: exists ? prev.accessories.filter((x) => x !== id) : [...prev.accessories, id]
      };
    });
  };

  const handleResetConfig = (e) => {
    e.preventDefault();
    setConfigState({
      color: defaultInitialColor,
      wheel: 'w1',
      interior: 'int_blk',
      options: [],
      accessories: [],
      view: 'front'
    });
    window.history.replaceState({}, '', window.location.pathname);
  };

  const handleShareConfig = (e) => {
    e.preventDefault();
    const shareUrl = `${window.location.origin}${window.location.pathname}?color=${configState.color}&wheel=${configState.wheel}&interior=${configState.interior}&options=${configState.options.join(',')}&accessories=${configState.accessories.join(',')}`;
    navigator.clipboard.writeText(shareUrl).then(() => {
      alert('Configuration URL copied to clipboard.');
    });
  };

  const handleSaveConfig = () => {
    localStorage.setItem('savedConfig', JSON.stringify(configState));
    alert('Configuration saved locally.');
  };

  const handleOpenSummaryModal = (e) => {
    if (e) e.preventDefault();
    setIsModalOpen(true);
  };

  const handleCloseSummaryModal = () => {
    setIsModalOpen(false);
  };

  const handleConfirmRequest = () => {
    const payload = encodeURIComponent(JSON.stringify({ ...configState, total: prices.total }));
    navigate(`/contact?config=${payload}`);
  };

  // Image source normalization
  const normalizeSrc = (src, defaultFallback) => {
    const val = src || defaultFallback;
    return val.startsWith('/') ? val : `/${val}`;
  };

  const mainSrc = normalizeSrc(car.stickerMain || car.img, '/BMW sticker 1.png');
  const isSticker = mainSrc.toLowerCase().includes('sticker');

  const secondarySrc = normalizeSrc(car.stickerSecondary || car.img, '/BMW sticker 2.png');
  const isSecSticker = secondarySrc.toLowerCase().includes('sticker');

  const consumptionText =
    car.consumption ||
    'Fuel consumption combined (model range): 10.4 – 9.9 l/100 km, CO₂-emissions combined (model range): 237 – 227 g/km';

  return (
    <div className="page-detail">
      {/* Navbar */}
      <Navbar backgroundColor="#0a0a0a" logoSrc="/LUXEAUTO%20LOGO.png" />

      {/* Hero Detail */}
      <section className="hero-detail">
        <div className="watermark" id="watermark" style={{ display: 'none' }}></div>
        <Link to="/" className="btn-back-link">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
          Back to Collection
        </Link>
        <div className="car-image-container">
          <img
            id="mainImage"
            src={mainSrc}
            alt="Car Image"
            onError={handleImageError}
            style={{
              filter: 'none',
              mixBlendMode: isSticker ? 'multiply' : 'normal',
              objectFit: 'contain',
              borderRadius: isSticker ? '0' : '16px',
              boxShadow: isSticker ? 'none' : '0 20px 45px rgba(0,0,0,0.14)'
            }}
          />
        </div>
        <div className="car-info">
          <h1 className="car-title" id="carTitle">
            {car.name || 'BMW M4 Competition'}
          </h1>

          <div className="action-buttons">
            <a href="#configurator" className="btn-action btn-black">
              Change model variant
            </a>
            <a href="#configurator" className="btn-action btn-grey">
              Configure
            </a>
          </div>

          <div className="car-consumption-text" id="carConsumption">
            {consumptionText}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="stats-section" ref={statsSectionRef}>
        <div className="stats-left">
          <div className="stat-block">
            <div className="stat-value">
              <span id="statAccel" ref={accelRef} data-target={car.accel ? car.accel.replace(' s', '') : '4.1'}>
                0.0
              </span>{' '}
              <span className="stat-unit">s</span>
            </div>
            <div className="stat-label">Acceleration 0 - 100 km/h</div>
          </div>
          <div className="stat-block">
            <div className="stat-value">
              <span id="statPower" ref={powerRef} data-target="290">
                0
              </span>{' '}
              <span className="stat-unit">kW /</span>{' '}
              <span id="statPowerPS" ref={powerPsRef} data-target="394">
                0
              </span>{' '}
              <span className="stat-unit">PS</span>
            </div>
            <div className="stat-label">Power (kW) / Power (PS)</div>
          </div>
          <div className="stat-block">
            <div className="stat-value">
              <span id="statSpeed" ref={speedRef} data-target={car.speed ? car.speed.replace(' km/h', '') : '294'}>
                0
              </span>{' '}
              <span className="stat-unit">km/h</span>
            </div>
            <div className="stat-label">Top speed</div>
          </div>
          <div>
            <a href="#" className="btn-view-details" onClick={(e) => e.preventDefault()}>
              View all technical details
            </a>
          </div>
        </div>
        <div className="stats-right">
          <img
            id="secondaryImage"
            src={secondarySrc}
            alt="Car Front View"
            onError={handleImageError}
            style={{
              filter: 'none',
              mixBlendMode: isSecSticker ? 'multiply' : 'normal',
              objectFit: 'contain',
              borderRadius: isSecSticker ? '0' : '16px',
              boxShadow: isSecSticker ? 'none' : '0 20px 45px rgba(0,0,0,0.14)'
            }}
          />
        </div>
      </section>

      {/* Configurator Section */}
      <section id="configurator" className="config-section">
        <div className="config-header-sticky">
          <div>
            <h2 id="configTitle">{car.name || 'BMW M4 Competition'}</h2>
            <div className="config-subtitle" id="configSubtitle">
              Starting at {formatCurrency(basePrice)}
            </div>
          </div>
          <div className="config-header-links">
            <a href="#configurator" id="btnResetConfig" onClick={handleResetConfig}>
              Reset Configuration
            </a>
            <a href="#" id="btnShareConfig" style={{ color: '#E60000', fontWeight: 500 }} onClick={handleShareConfig}>
              Share
            </a>
          </div>
        </div>

        <div className="config-container">
          {/* Left: 3D Viewer */}
          <div className="config-viewer">
            <ThreeViewer
              carName={car.name || 'BMW M4 Competition'}
              selectedColor={activeColorObj ? activeColorObj.hex : '#f5f6f8'}
              selectedWheelColor={activeWheelObj ? activeWheelObj.hex : '#c8c8c8'}
            />

            {/* Live Selection Strip */}
            <div
              id="liveSelectionStrip"
              style={{
                background: '#111',
                border: '1px solid #1e1e1e',
                borderRadius: '8px',
                padding: '1rem 1.2rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '1rem',
                flexWrap: 'wrap'
              }}
            >
              {/* Colour chip */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div
                  id="liveColorDot"
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    background: activeColorObj ? activeColorObj.hex : '#f4f5f7',
                    border: '2px solid rgba(255,255,255,0.18)',
                    boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.5)',
                    flexShrink: 0,
                    transition: 'background 0.4s'
                  }}
                ></div>
                <div>
                  <div
                    style={{
                      fontSize: '0.65rem',
                      color: '#555',
                      textTransform: 'uppercase',
                      letterSpacing: '1.5px',
                      marginBottom: '2px'
                    }}
                  >
                    Exterior
                  </div>
                  <div id="liveColorName" style={{ fontSize: '0.88rem', color: '#ddd', fontWeight: 500 }}>
                    {activeColorObj ? activeColorObj.name : 'Carrara White'}
                  </div>
                </div>
              </div>

              {/* Divider */}
              <div style={{ width: '1px', height: '36px', background: '#222', flexShrink: 0 }}></div>

              {/* Wheel */}
              <div>
                <div
                  style={{
                    fontSize: '0.65rem',
                    color: '#555',
                    textTransform: 'uppercase',
                    letterSpacing: '1.5px',
                    marginBottom: '2px'
                  }}
                >
                  Wheels
                </div>
                <div id="liveWheelName" style={{ fontSize: '0.88rem', color: '#ddd', fontWeight: 500 }}>
                  {activeWheelObj ? activeWheelObj.name : 'M Double-spoke'}
                </div>
              </div>

              {/* Divider */}
              <div style={{ width: '1px', height: '36px', background: '#222', flexShrink: 0 }}></div>

              {/* Drag hint */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#aaa', fontSize: '0.78rem' }}>
                <svg
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  style={{ flexShrink: 0 }}
                >
                  <path d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
                </svg>
                Drag to rotate 360&deg;
              </div>
            </div>

            <div className="config-thumbnails" id="configViewThumbnails" style={{ display: 'none' }}></div>
          </div>

          {/* Right: Panels */}
          <div className="config-sidebar">
            {/* Exterior Colour */}
            <div className="config-panel">
              <div
                className={`panel-header ${openPanels.exterior ? 'is-open' : ''}`}
                onClick={() => togglePanel('exterior')}
              >
                <span>Exterior Colour</span>
                <span className="panel-arrow">
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </span>
              </div>
              <div
                className="panel-body"
                id="exteriorOptions"
                style={{ display: openPanels.exterior ? 'block' : 'none' }}
              >
                {Object.entries(CONFIG_DB.exterior.categories).map(([cat, colors]) => (
                  <div key={cat}>
                    <h5>{cat}</h5>
                    <div className="color-options">
                      {colors.map((c) => (
                        <div
                          key={c.id}
                          className={`color-btn-wrapper ${configState.color === c.id ? 'active' : ''}`}
                          data-type="color"
                          data-id={c.id}
                          onClick={() => handleSelectColor(c.id)}
                        >
                          <div
                            className={`color-btn ${configState.color === c.id ? 'active' : ''}`}
                            style={{ background: c.hex }}
                            title={`${c.name} (+${formatCurrency(c.price)})`}
                          ></div>
                          <div className="color-name">{c.name}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Wheels */}
            <div className="config-panel">
              <div
                className={`panel-header ${openPanels.wheels ? 'is-open' : ''}`}
                onClick={() => togglePanel('wheels')}
              >
                <span>Wheels</span>
                <span className="panel-arrow">
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </span>
              </div>
              <div
                className="panel-body"
                id="wheelOptions"
                style={{ display: openPanels.wheels ? 'block' : 'none' }}
              >
                <div className="opt-list">
                  {CONFIG_DB.wheels.map((w) => (
                    <div
                      key={w.id}
                      className={`opt-item ${configState.wheel === w.id ? 'active' : ''}`}
                      data-type="wheel"
                      data-id={w.id}
                      onClick={() => handleSelectWheel(w.id)}
                    >
                      <div
                        className="opt-color-swatch"
                        style={{
                          background: `radial-gradient(circle at center, #888 0%, ${w.hex} 100%)`,
                          width: '40px',
                          height: '40px',
                          borderRadius: '50%',
                          border: '2px solid #333',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          boxShadow: 'inset 0 2px 5px rgba(0,0,0,0.5)'
                        }}
                      >
                        <div
                          style={{
                            width: '12px',
                            height: '12px',
                            borderRadius: '50%',
                            background: '#111',
                            border: '1px solid #555'
                          }}
                        ></div>
                      </div>
                      <div className="opt-details">
                        <div className="opt-name">{w.name}</div>
                        <div className="opt-price">{w.price === 0 ? 'Standard' : '+' + formatCurrency(w.price)}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Interior */}
            <div className="config-panel">
              <div
                className={`panel-header ${openPanels.interior ? 'is-open' : ''}`}
                onClick={() => togglePanel('interior')}
              >
                <span>Interior</span>
                <span className="panel-arrow">
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </span>
              </div>
              <div
                className="panel-body"
                id="interiorOptions"
                style={{ display: openPanels.interior ? 'block' : 'none' }}
              >
                <div className="opt-list">
                  {CONFIG_DB.interior.map((i) => (
                    <div
                      key={i.id}
                      className={`opt-item ${configState.interior === i.id ? 'active' : ''}`}
                      data-type="interior"
                      data-id={i.id}
                      onClick={() => handleSelectInterior(i.id)}
                    >
                      <div
                        className="opt-color-swatch"
                        style={{
                          background: `linear-gradient(135deg, ${i.hex} 0%, #111 100%)`,
                          width: '40px',
                          height: '40px',
                          borderRadius: '8px',
                          border: '1px solid #444',
                          boxShadow: 'inset 0 0 10px rgba(0,0,0,0.8)'
                        }}
                      ></div>
                      <div className="opt-details">
                        <div className="opt-name">{i.name}</div>
                        <div className="opt-price">{i.price === 0 ? 'Standard' : '+' + formatCurrency(i.price)}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Features & Options */}
            <div className="config-panel">
              <div
                className={`panel-header ${openPanels.options ? 'is-open' : ''}`}
                onClick={() => togglePanel('options')}
              >
                <span>Features &amp; Options</span>
                <span className="panel-arrow">
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </span>
              </div>
              <div
                className="panel-body"
                id="featureOptions"
                style={{ display: openPanels.options ? 'block' : 'none' }}
              >
                <div className="opt-list">
                  {CONFIG_DB.options.map((o) => {
                    const isSelected = configState.options.includes(o.id);
                    return (
                      <div
                        key={o.id}
                        className={`opt-item-cb ${isSelected ? 'active' : ''}`}
                        data-type="options"
                        data-id={o.id}
                        onClick={() => handleToggleOption(o.id)}
                      >
                        <input
                          type="checkbox"
                          id={`chk_${o.id}`}
                          className="custom-checkbox"
                          checked={isSelected}
                          readOnly
                          style={{ pointerEvents: 'none' }}
                          tabIndex={-1}
                        />
                        <div className="opt-details">
                          <div className="opt-name">{o.name}</div>
                          <div className="opt-desc" style={{ fontSize: '0.85rem', color: '#888' }}>
                            {o.desc}
                          </div>
                          <div className="opt-price" style={{ color: '#E60000', fontWeight: 500 }}>
                            +{formatCurrency(o.price)}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Accessories */}
            <div className="config-panel">
              <div
                className={`panel-header ${openPanels.accessories ? 'is-open' : ''}`}
                onClick={() => togglePanel('accessories')}
              >
                <span>Accessories</span>
                <span className="panel-arrow">
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </span>
              </div>
              <div
                className="panel-body"
                id="accessoryOptions"
                style={{ display: openPanels.accessories ? 'block' : 'none' }}
              >
                <div className="opt-list">
                  {CONFIG_DB.accessories.map((a) => {
                    const isSelected = configState.accessories.includes(a.id);
                    return (
                      <div
                        key={a.id}
                        className={`opt-item-cb ${isSelected ? 'active' : ''}`}
                        data-type="accessories"
                        data-id={a.id}
                        onClick={() => handleToggleAccessory(a.id)}
                      >
                        <input
                          type="checkbox"
                          id={`chk_${a.id}`}
                          className="custom-checkbox"
                          checked={isSelected}
                          readOnly
                          style={{ pointerEvents: 'none' }}
                          tabIndex={-1}
                        />
                        <div className="opt-details">
                          <div className="opt-name">{a.name}</div>
                          <div className="opt-desc" style={{ fontSize: '0.85rem', color: '#888' }}>
                            {a.desc}
                          </div>
                          <div className="opt-price" style={{ color: '#E60000', fontWeight: 500 }}>
                            +{formatCurrency(a.price)}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Live Price Summary */}
            <div className="config-summary-panel">
              <h3>Configuration</h3>
              <div className="summary-row">
                <span>Base Price</span>
                <span id="summaryBasePrice">{formatCurrency(basePrice)}</span>
              </div>
              <div className="summary-row">
                <span>Exterior</span>
                <span id="summaryExtPrice">
                  {prices.extPrice === 0 ? 'Included' : '+' + formatCurrency(prices.extPrice)}
                </span>
              </div>
              <div className="summary-row">
                <span>Wheels</span>
                <span id="summaryWhlPrice">
                  {prices.whlPrice === 0 ? 'Included' : '+' + formatCurrency(prices.whlPrice)}
                </span>
              </div>
              <div className="summary-row">
                <span>Interior</span>
                <span id="summaryIntPrice">
                  {prices.intPrice === 0 ? 'Included' : '+' + formatCurrency(prices.intPrice)}
                </span>
              </div>
              <div className="summary-row">
                <span>Options</span>
                <span id="summaryOptPrice">
                  {prices.optPrice === 0 ? '$0' : '+' + formatCurrency(prices.optPrice)}
                </span>
              </div>
              <div className="summary-row">
                <span>Accessories</span>
                <span id="summaryAccPrice">
                  {prices.accPrice === 0 ? '$0' : '+' + formatCurrency(prices.accPrice)}
                </span>
              </div>
              <div className="summary-row total">
                <span>Total Price</span>
                <span id="summaryTotalPrice">{formatCurrency(prices.total)}</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '20px' }}>
                <button className="btn-build btn-secondary" id="btnSaveConfig" onClick={handleSaveConfig}>
                  Save Configuration
                </button>
                <button className="btn-build" id="btnRequestConfig" onClick={handleOpenSummaryModal}>
                  Request This Configuration
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="config-footer">
          <p>Ready to make this yours?</p>
          <button className="btn-build" onClick={handleOpenSummaryModal}>
            Request This Configuration
          </button>
        </div>
      </section>

      {/* Summary Modal */}
      {isModalOpen && (
        <div className="summary-modal-overlay" id="summaryModal" style={{ display: 'flex' }}>
          <div className="summary-modal-content">
            <button className="summary-modal-close" onClick={handleCloseSummaryModal}>
              &times;
            </button>
            <h2
              style={{
                marginTop: 0,
                fontFamily: 'Montserrat, sans-serif',
                fontWeight: 400,
                textTransform: 'uppercase',
                letterSpacing: '1px',
                borderBottom: '1px solid #333',
                paddingBottom: '15px'
              }}
            >
              Configuration Summary
            </h2>
            <div id="modalSummaryContent" style={{ margin: '1.5rem 0', fontFamily: 'Inter, sans-serif' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', fontSize: '1.05rem' }}>
                <span>Base Price:</span> <span>{formatCurrency(basePrice)}</span>
              </div>
              {activeColorObj && (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', color: '#aaa' }}>
                  <span>Exterior: {activeColorObj.name}</span>
                  <span>{activeColorObj.price === 0 ? 'Included' : '+' + formatCurrency(activeColorObj.price)}</span>
                </div>
              )}
              {activeWheelObj && (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', color: '#aaa' }}>
                  <span>Wheels: {activeWheelObj.name}</span>
                  <span>{activeWheelObj.price === 0 ? 'Included' : '+' + formatCurrency(activeWheelObj.price)}</span>
                </div>
              )}
              {(() => {
                const intObj = CONFIG_DB.interior.find((x) => x.id === configState.interior);
                return (
                  intObj && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', color: '#aaa' }}>
                      <span>Interior: {intObj.name}</span>
                      <span>{intObj.price === 0 ? 'Included' : '+' + formatCurrency(intObj.price)}</span>
                    </div>
                  )
                );
              })()}
              {configState.options.map((optId) => {
                const o = CONFIG_DB.options.find((x) => x.id === optId);
                return (
                  o && (
                    <div
                      key={optId}
                      style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', color: '#aaa' }}
                    >
                      <span>+ {o.name}</span> <span style={{ color: '#E60000' }}>+{formatCurrency(o.price)}</span>
                    </div>
                  )
                );
              })}
              {configState.accessories.map((accId) => {
                const a = CONFIG_DB.accessories.find((x) => x.id === accId);
                return (
                  a && (
                    <div
                      key={accId}
                      style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', color: '#aaa' }}
                    >
                      <span>+ {a.name} (Accessory)</span>{' '}
                      <span style={{ color: '#E60000' }}>+{formatCurrency(a.price)}</span>
                    </div>
                  )
                );
              })}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginTop: '20px',
                  paddingTop: '20px',
                  borderTop: '1px solid #333',
                  fontSize: '1.3rem',
                  fontWeight: 600,
                  color: '#fff'
                }}
              >
                <span>Total Estimated Price:</span> <span>{formatCurrency(prices.total)}</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '15px', justifyContent: 'flex-end' }}>
              <button
                className="btn-build btn-secondary"
                style={{ padding: '12px 24px' }}
                onClick={handleCloseSummaryModal}
              >
                Keep Editing
              </button>
              <button
                className="btn-build"
                style={{ padding: '12px 24px' }}
                id="btnConfirmRequest"
                onClick={handleConfirmRequest}
              >
                Confirm & Request
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
