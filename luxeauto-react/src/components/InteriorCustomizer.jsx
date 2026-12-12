import { CONFIG_DB, formatCurrency } from '../data/cars';
import { useConfigurator } from '../context/ConfiguratorContext';

export default function InteriorCustomizer() {
  const { configState, updateField, toggleArrayField } = useConfigurator();

  return (
    <div className="panel-body">
      {/* Interior Color Options */}
      <h5>Interior Colour</h5>
      <div className="color-options" style={{ marginBottom: '1.6rem' }}>
        {CONFIG_DB.interiorColors.map((col) => {
          const isActive = configState.interiorColor === col.id;
          return (
            <div
              key={col.id}
              className={`color-btn-wrapper${isActive ? ' active' : ''}`}
              onClick={() => updateField('interiorColor', col.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  updateField('interiorColor', col.id);
                }
              }}
            >
              <div
                className={`color-btn${isActive ? ' active' : ''}`}
                style={{
                  background: `linear-gradient(135deg, ${col.hex} 0%, #151517 100%)`,
                }}
                title={`${col.name} (${col.price === 0 ? 'Standard' : '+' + formatCurrency(col.price)})`}
              />
              <div className="color-name">{col.name}</div>
            </div>
          );
        })}
      </div>

      {/* Interior Material Options */}
      <h5>Interior Material</h5>
      <div className="opt-list" style={{ marginBottom: '1.6rem' }}>
        {CONFIG_DB.interiorMaterials.map((mat) => {
          const isActive = configState.interiorMaterial === mat.id;
          return (
            <div
              key={mat.id}
              className={`opt-item${isActive ? ' active' : ''}`}
              onClick={() => updateField('interiorMaterial', mat.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  updateField('interiorMaterial', mat.id);
                }
              }}
            >
              <div className="opt-details">
                <div className="opt-name">{mat.name}</div>
                <div className="opt-price">
                  {mat.price === 0
                    ? 'Standard'
                    : `+${formatCurrency(mat.price)}`}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Interior Details / Zones */}
      <h5>Interior Details Applied To</h5>
      <div className="opt-list" style={{ marginBottom: '1.6rem' }}>
        {CONFIG_DB.interiorZones.map((zone) => {
          const checked = configState.interiorZones.includes(zone.id);
          return (
            <div
              key={zone.id}
              className={`opt-item-cb${checked ? ' active' : ''}`}
              onClick={() => toggleArrayField('interiorZones', zone.id)}
            >
              <input
                type="checkbox"
                className="custom-checkbox"
                checked={checked}
                onChange={() => {}}
                onClick={(e) => {
                  e.stopPropagation();
                  toggleArrayField('interiorZones', zone.id);
                }}
              />
              <div className="opt-details">
                <div className="opt-name">{zone.name}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Stitching Color */}
      <h5>Stitching Colour</h5>
      <div className="color-options" style={{ marginBottom: '1.6rem' }}>
        {CONFIG_DB.stitchingColors.map((st) => {
          const isActive = configState.stitchingColor === st.id;
          return (
            <div
              key={st.id}
              className={`color-btn-wrapper${isActive ? ' active' : ''}`}
              onClick={() => updateField('stitchingColor', st.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  updateField('stitchingColor', st.id);
                }
              }}
            >
              <div
                className={`color-btn${isActive ? ' active' : ''}`}
                style={{ background: st.hex }}
                title={`${st.name} (${st.price === 0 ? 'Standard' : '+' + formatCurrency(st.price)})`}
              />
              <div className="color-name">{st.name}</div>
            </div>
          );
        })}
      </div>

      {/* Interior Trim */}
      <h5>Interior Trim</h5>
      <div className="opt-list">
        {CONFIG_DB.interiorTrims.map((trim) => {
          const isActive = configState.interiorTrim === trim.id;
          return (
            <div
              key={trim.id}
              className={`opt-item${isActive ? ' active' : ''}`}
              onClick={() => updateField('interiorTrim', trim.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  updateField('interiorTrim', trim.id);
                }
              }}
            >
              <div
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  background: trim.hex,
                  border: '1px solid #333',
                  flexShrink: 0,
                }}
              />
              <div className="opt-details">
                <div className="opt-name">{trim.name}</div>
                <div className="opt-price">
                  {trim.price === 0
                    ? 'Standard'
                    : `+${formatCurrency(trim.price)}`}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
