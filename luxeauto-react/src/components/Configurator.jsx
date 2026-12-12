import { useState } from 'react';
import { CONFIG_DB, formatCurrency } from '../data/cars';
import {
  ConfiguratorProvider,
  useConfigurator,
} from '../context/ConfiguratorContext';
import CarViewer3D from './CarViewer3D';
import WheelCustomizer from './WheelCustomizer';
import InteriorCustomizer from './InteriorCustomizer';
import SummaryModal from './SummaryModal';

const CHEVRON_ICON = (
  <span className="panel-arrow">
    <svg
      viewBox="0 0 24 24"
      width="15"
      height="15"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  </span>
);

function ConfiguratorContent({ car }) {
  const {
    configState,
    justSaved,
    feedbackMsg,
    selectedColor,
    selectedWheelDesign,
    selectedWheelFinish,
    selectedInteriorColor,
    selectedInteriorMaterial,
    selectedStitching,
    selectedTrim,
    pricing,
    updateField,
    toggleArrayField,
    saveConfig,
    resetConfig,
    shareConfig,
  } = useConfigurator();

  const [openPanels, setOpenPanels] = useState({
    exterior: true,
    wheels: false,
    interior: false,
    options: false,
    accessories: false,
  });

  const [summaryOpen, setSummaryOpen] = useState(false);

  const togglePanel = (key) => {
    setOpenPanels((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <section id="configurator" className="config-section">
      <div className="config-header-sticky">
        <div>
          <h2>{car.name}</h2>
          <div className="config-subtitle">
            Starting at {formatCurrency(pricing.basePrice)}
          </div>
        </div>
        <div className="config-header-links">
          <a
            href="#configurator"
            onClick={(e) => {
              e.preventDefault();
              resetConfig();
            }}
          >
            Reset Configuration
          </a>
          <a
            href="#share"
            onClick={(e) => {
              e.preventDefault();
              shareConfig();
            }}
            style={{ color: '#E60000', fontWeight: 500 }}
          >
            Share
          </a>
        </div>
      </div>

      {feedbackMsg && (
        <div
          style={{
            maxWidth: '1400px',
            margin: '0 auto 1.5rem',
            padding: '0.75rem 1.25rem',
            background: 'rgba(230, 0, 0, 0.12)',
            border: '1px solid rgba(230, 0, 0, 0.35)',
            borderRadius: '6px',
            color: '#fff',
            fontSize: '0.88rem',
          }}
        >
          {feedbackMsg}
        </div>
      )}

      <div className="config-container">
        {/* Left: 3D Viewer */}
        <div className="config-viewer">
          <CarViewer3D
            carName={car.name}
            selectedColorHex={selectedColor.hex}
            wheelDesignId={selectedWheelDesign.id}
            wheelFinishPreset={selectedWheelFinish}
            interiorColor={selectedInteriorColor}
            interiorMaterial={selectedInteriorMaterial}
            interiorZones={configState.interiorZones}
            stitchingColor={selectedStitching}
            interiorTrim={selectedTrim}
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
              flexWrap: 'wrap',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  background: selectedColor.hex,
                  border: '2px solid rgba(255,255,255,0.18)',
                  boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.5)',
                  flexShrink: 0,
                  transition: 'background 0.4s',
                }}
              />
              <div>
                <div
                  style={{
                    fontSize: '0.65rem',
                    color: '#555',
                    textTransform: 'uppercase',
                    letterSpacing: '1.5px',
                    marginBottom: '2px',
                  }}
                >
                  Exterior
                </div>
                <div
                  style={{
                    fontSize: '0.88rem',
                    color: '#ddd',
                    fontWeight: 500,
                  }}
                >
                  {selectedColor.name}
                </div>
              </div>
            </div>

            <div
              style={{
                width: '1px',
                height: '36px',
                background: '#222',
                flexShrink: 0,
              }}
            />

            <div>
              <div
                style={{
                  fontSize: '0.65rem',
                  color: '#555',
                  textTransform: 'uppercase',
                  letterSpacing: '1.5px',
                  marginBottom: '2px',
                }}
              >
                Wheels
              </div>
              <div
                style={{
                  fontSize: '0.88rem',
                  color: '#ddd',
                  fontWeight: 500,
                }}
              >
                {selectedWheelDesign.size} {selectedWheelDesign.name} &middot;{' '}
                {selectedWheelFinish.name}
              </div>
            </div>

            <div
              style={{
                width: '1px',
                height: '36px',
                background: '#222',
                flexShrink: 0,
              }}
            />

            <div>
              <div
                style={{
                  fontSize: '0.65rem',
                  color: '#555',
                  textTransform: 'uppercase',
                  letterSpacing: '1.5px',
                  marginBottom: '2px',
                }}
              >
                Interior
              </div>
              <div
                style={{
                  fontSize: '0.88rem',
                  color: '#ddd',
                  fontWeight: 500,
                }}
              >
                {selectedInteriorColor.name} &middot;{' '}
                {selectedInteriorMaterial.name}
              </div>
            </div>

            <div
              style={{
                width: '1px',
                height: '36px',
                background: '#222',
                flexShrink: 0,
              }}
            />

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                color: '#aaa',
                fontSize: '0.78rem',
              }}
            >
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
              Click &amp; Drag to Rotate 360&deg;
            </div>
          </div>
        </div>

        {/* Right: Panels */}
        <div className="config-sidebar">
          {/* Exterior Colours */}
          <div className="config-panel">
            <div
              className={`panel-header${openPanels.exterior ? ' is-open' : ''}`}
              onClick={() => togglePanel('exterior')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') togglePanel('exterior');
              }}
            >
              <span>Exterior Colours</span>
              {CHEVRON_ICON}
            </div>
            {openPanels.exterior && (
              <div className="panel-body">
                {Object.entries(CONFIG_DB.exterior.categories).map(
                  ([cat, colors]) => (
                    <div key={cat}>
                      <h5>{cat}</h5>
                      <div className="color-options">
                        {colors.map((c) => {
                          const isActive = configState.color === c.id;
                          return (
                            <div
                              key={c.id}
                              className={`color-btn-wrapper${isActive ? ' active' : ''}`}
                              onClick={() => updateField('color', c.id)}
                            >
                              <div
                                className={`color-btn${isActive ? ' active' : ''}`}
                                style={{ background: c.hex }}
                                title={`${c.name} (+${formatCurrency(c.price)})`}
                              />
                              <div className="color-name">{c.name}</div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )
                )}
              </div>
            )}
          </div>

          {/* Custom Wheels */}
          <div className="config-panel">
            <div
              className={`panel-header${openPanels.wheels ? ' is-open' : ''}`}
              onClick={() => togglePanel('wheels')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') togglePanel('wheels');
              }}
            >
              <span>Wheels</span>
              {CHEVRON_ICON}
            </div>
            {openPanels.wheels && <WheelCustomizer />}
          </div>

          {/* Custom Interior */}
          <div className="config-panel">
            <div
              className={`panel-header${openPanels.interior ? ' is-open' : ''}`}
              onClick={() => togglePanel('interior')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') togglePanel('interior');
              }}
            >
              <span>Interior</span>
              {CHEVRON_ICON}
            </div>
            {openPanels.interior && <InteriorCustomizer />}
          </div>

          {/* Features & Options */}
          <div className="config-panel">
            <div
              className={`panel-header${openPanels.options ? ' is-open' : ''}`}
              onClick={() => togglePanel('options')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') togglePanel('options');
              }}
            >
              <span>Features &amp; Options</span>
              {CHEVRON_ICON}
            </div>
            {openPanels.options && (
              <div className="panel-body">
                <div className="opt-list">
                  {CONFIG_DB.options.map((o) => {
                    const checked = configState.options.includes(o.id);
                    return (
                      <div
                        key={o.id}
                        className={`opt-item-cb${checked ? ' active' : ''}`}
                        onClick={() => toggleArrayField('options', o.id)}
                      >
                        <input
                          type="checkbox"
                          className="custom-checkbox"
                          checked={checked}
                          onChange={() => {}}
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleArrayField('options', o.id);
                          }}
                        />
                        <div className="opt-details">
                          <div className="opt-name">{o.name}</div>
                          <div style={{ fontSize: '0.85rem', color: '#888' }}>
                            {o.desc}
                          </div>
                          <div
                            className="opt-price"
                            style={{ color: '#E60000', fontWeight: 500 }}
                          >
                            +{formatCurrency(o.price)}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Vehicle Accessories */}
          <div className="config-panel">
            <div
              className={`panel-header${openPanels.accessories ? ' is-open' : ''}`}
              onClick={() => togglePanel('accessories')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  togglePanel('accessories');
                }
              }}
            >
              <span>Vehicle Accessories</span>
              {CHEVRON_ICON}
            </div>
            {openPanels.accessories && (
              <div className="panel-body">
                <div className="opt-list">
                  {CONFIG_DB.accessories.map((a) => {
                    const checked = configState.accessories.includes(a.id);
                    return (
                      <div
                        key={a.id}
                        className={`opt-item-cb${checked ? ' active' : ''}`}
                        onClick={() => toggleArrayField('accessories', a.id)}
                      >
                        <input
                          type="checkbox"
                          className="custom-checkbox"
                          checked={checked}
                          onChange={() => {}}
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleArrayField('accessories', a.id);
                          }}
                        />
                        <div className="opt-details">
                          <div className="opt-name">{a.name}</div>
                          <div style={{ fontSize: '0.85rem', color: '#888' }}>
                            {a.desc}
                          </div>
                          <div
                            className="opt-price"
                            style={{ color: '#E60000', fontWeight: 500 }}
                          >
                            +{formatCurrency(a.price)}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Summary Panel */}
          <div className="config-summary-panel">
            <h3>Configuration Summary</h3>
            <div className="summary-row">
              <span>Base Vehicle</span>
              <span>{formatCurrency(pricing.basePrice)}</span>
            </div>
            <div className="summary-row">
              <span>Exterior ({selectedColor.name})</span>
              <span>{formatCurrency(pricing.extPrice)}</span>
            </div>
            <div className="summary-row">
              <span>
                Wheels ({selectedWheelDesign.name} / {selectedWheelFinish.name})
              </span>
              <span>{formatCurrency(pricing.wheelPrice)}</span>
            </div>
            <div className="summary-row">
              <span>
                Interior ({selectedInteriorColor.name} /{' '}
                {selectedInteriorMaterial.name})
              </span>
              <span>{formatCurrency(pricing.intPrice)}</span>
            </div>
            <div className="summary-row">
              <span>
                Stitching &amp; Trim ({selectedStitching.name} /{' '}
                {selectedTrim.name})
              </span>
              <span>Included</span>
            </div>
            <div className="summary-row">
              <span>Additional Features</span>
              <span>{formatCurrency(pricing.optPrice + pricing.accPrice)}</span>
            </div>
            <div className="summary-row total">
              <span>Total Price</span>
              <span>{formatCurrency(pricing.totalPrice)}</span>
            </div>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                marginTop: '1.5rem',
              }}
            >
              <button
                type="button"
                className="btn-build"
                style={{ width: '100%' }}
                onClick={() => setSummaryOpen(true)}
              >
                Request Configuration
              </button>
              <button
                type="button"
                className="btn-build btn-secondary"
                style={{
                  width: '100%',
                  background: justSaved ? '#1b5e20' : undefined,
                  color: justSaved ? '#ffffff' : undefined,
                }}
                onClick={saveConfig}
              >
                {justSaved ? 'Saved' : 'Save Locally'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="config-footer">
        <p>
          Pricing and equipment availability are subject to change without
          notice. Please consult with your authorized LuxeAuto dealer for final
          pricing.
        </p>
      </div>

      <SummaryModal isOpen={summaryOpen} onClose={() => setSummaryOpen(false)} />
    </section>
  );
}

export default function Configurator({ car }) {
  return (
    <ConfiguratorProvider car={car}>
      <ConfiguratorContent car={car} />
    </ConfiguratorProvider>
  );
}
