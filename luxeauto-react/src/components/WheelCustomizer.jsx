import { CONFIG_DB, formatCurrency } from '../data/cars';
import { useConfigurator } from '../context/ConfiguratorContext';

function WheelDesignIcon({ designId, accentHex }) {
  const stroke = accentHex || '#cfd4da';

  const renderSpokes = () => {
    switch (designId) {
      case 'multi_spoke':
        return Array.from({ length: 15 }).map((_, i) => {
          const a = (i * 360) / 15;
          return (
            <line
              key={i}
              x1="24"
              y1="24"
              x2="24"
              y2="6"
              stroke={stroke}
              strokeWidth="1.2"
              transform={`rotate(${a} 24 24)`}
            />
          );
        });
      case 'twin_spoke':
        return Array.from({ length: 5 }).map((_, i) => {
          const a = (i * 360) / 5;
          return (
            <g key={i} transform={`rotate(${a} 24 24)`}>
              <line x1="22" y1="20" x2="21" y2="6" stroke={stroke} strokeWidth="1.8" />
              <line x1="26" y1="20" x2="27" y2="6" stroke={stroke} strokeWidth="1.8" />
            </g>
          );
        });
      case 'five_spoke':
        return Array.from({ length: 5 }).map((_, i) => {
          const a = (i * 360) / 5;
          return (
            <polygon
              key={i}
              points="21,20 27,20 25.5,6 22.5,6"
              fill={stroke}
              transform={`rotate(${a} 24 24)`}
            />
          );
        });
      case 'y_spoke':
        return Array.from({ length: 5 }).map((_, i) => {
          const a = (i * 360) / 5;
          return (
            <g key={i} transform={`rotate(${a} 24 24)`}>
              <line x1="24" y1="20" x2="24" y2="14" stroke={stroke} strokeWidth="2.2" />
              <line x1="24" y1="14" x2="19.5" y2="6" stroke={stroke} strokeWidth="1.6" />
              <line x1="24" y1="14" x2="28.5" y2="6" stroke={stroke} strokeWidth="1.6" />
            </g>
          );
        });
      case 'forged_perf':
        return (
          <>
            <circle cx="24" cy="24" r="10" fill="none" stroke={stroke} strokeWidth="1" opacity="0.6" />
            {Array.from({ length: 7 }).map((_, i) => {
              const a = (i * 360) / 7;
              return (
                <line
                  key={i}
                  x1="24"
                  y1="20"
                  x2="24"
                  y2="6"
                  stroke={stroke}
                  strokeWidth="2.1"
                  transform={`rotate(${a} 24 24)`}
                />
              );
            })}
          </>
        );
      case 'aero_wheels':
        return (
          <>
            <circle cx="24" cy="24" r="14" fill="#1e2024" stroke={stroke} strokeWidth="1.2" />
            {Array.from({ length: 10 }).map((_, i) => {
              const a = (i * 360) / 10;
              return (
                <path
                  key={i}
                  d="M24 20 Q28 13 26 6"
                  fill="none"
                  stroke={stroke}
                  strokeWidth="2"
                  transform={`rotate(${a} 24 24)`}
                />
              );
            })}
          </>
        );
      case 'black_edition':
        return Array.from({ length: 6 }).map((_, i) => {
          const a = (i * 360) / 6;
          return (
            <g key={i} transform={`rotate(${a} 24 24)`}>
              <line x1="22.5" y1="20" x2="21.5" y2="6" stroke={stroke} strokeWidth="1.6" />
              <line x1="25.5" y1="20" x2="26.5" y2="6" stroke={stroke} strokeWidth="1.6" />
            </g>
          );
        });
      case 'sport_alloy':
      default:
        return Array.from({ length: 10 }).map((_, i) => {
          const a = (i * 360) / 10;
          return (
            <line
              key={i}
              x1="24"
              y1="20"
              x2="24"
              y2="6"
              stroke={stroke}
              strokeWidth="1.6"
              transform={`rotate(${a} 24 24)`}
            />
          );
        });
    }
  };

  return (
    <svg
      viewBox="0 0 48 48"
      width="42"
      height="42"
      style={{ flexShrink: 0 }}
      aria-hidden="true"
    >
      <circle cx="24" cy="24" r="22" fill="#0d0e11" stroke="#333" strokeWidth="2" />
      <circle cx="24" cy="24" r="18" fill="#15171b" stroke={stroke} strokeWidth="1.6" />
      {renderSpokes()}
      <circle cx="24" cy="24" r="5" fill="#1b1d22" stroke={stroke} strokeWidth="1.4" />
      <circle cx="24" cy="24" r="1.8" fill="#E60000" />
    </svg>
  );
}

export default function WheelCustomizer() {
  const {
    configState,
    selectedWheelFinish,
    updateField,
  } = useConfigurator();

  return (
    <div className="panel-body">
      <h5>Wheel Design</h5>
      <div className="opt-list" style={{ marginBottom: '1.6rem' }}>
        {CONFIG_DB.wheelDesigns.map((design) => {
          const isActive = configState.wheelDesign === design.id;
          return (
            <div
              key={design.id}
              className={`opt-item${isActive ? ' active' : ''}`}
              onClick={() => updateField('wheelDesign', design.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  updateField('wheelDesign', design.id);
                }
              }}
            >
              <WheelDesignIcon
                designId={design.id}
                accentHex={selectedWheelFinish?.hex}
              />
              <div className="opt-details">
                <div className="opt-name">
                  {design.size} {design.name}
                </div>
                <div style={{ fontSize: '0.78rem', color: '#777' }}>
                  {design.desc}
                </div>
                <div className="opt-price">
                  {design.price === 0
                    ? 'Standard'
                    : `+${formatCurrency(design.price)}`}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <h5>Wheel Finish</h5>
      <div className="color-options" style={{ marginBottom: '0.5rem' }}>
        {CONFIG_DB.wheelFinishes.map((fin) => {
          const isActive = configState.wheelFinish === fin.id;
          const swatchBg = fin.twoTone
            ? `linear-gradient(135deg, ${fin.hex} 0%, ${fin.hex} 50%, #1a1c20 50%, #1a1c20 100%)`
            : `radial-gradient(circle at 35% 35%, ${fin.hex} 0%, #16171a 100%)`;
          return (
            <div
              key={fin.id}
              className={`color-btn-wrapper${isActive ? ' active' : ''}`}
              onClick={() => updateField('wheelFinish', fin.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  updateField('wheelFinish', fin.id);
                }
              }}
            >
              <div
                className={`color-btn${isActive ? ' active' : ''}`}
                style={{ background: swatchBg }}
                title={`${fin.name} (${fin.price === 0 ? 'Standard' : '+' + formatCurrency(fin.price)})`}
              />
              <div className="color-name">{fin.name}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
