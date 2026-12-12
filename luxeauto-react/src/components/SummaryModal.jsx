import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CONFIG_DB, formatCurrency } from '../data/cars';
import { useConfigurator } from '../context/ConfiguratorContext';

export default function SummaryModal({ isOpen, onClose }) {
  const navigate = useNavigate();
  const {
    configState,
    selectedColor,
    selectedWheelDesign,
    selectedWheelFinish,
    selectedInteriorColor,
    selectedInteriorMaterial,
    selectedStitching,
    selectedTrim,
    pricing,
  } = useConfigurator();

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleProceedToContact = () => {
    const payload = encodeURIComponent(
      JSON.stringify({
        color: configState.color,
        wheelDesign: configState.wheelDesign,
        wheelFinish: configState.wheelFinish,
        interiorColor: configState.interiorColor,
        interiorMaterial: configState.interiorMaterial,
        stitching: configState.stitchingColor,
        trim: configState.interiorTrim,
        options: configState.options,
        accessories: configState.accessories,
        total: pricing.totalPrice,
      })
    );
    onClose();
    navigate(`/contact?config=${payload}`);
  };

  return (
    <div
      className="summary-modal-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="summary-modal-content">
        <button
          type="button"
          className="summary-modal-close"
          onClick={onClose}
          aria-label="Close summary modal"
        >
          &times;
        </button>

        <h3
          style={{
            marginTop: 0,
            fontFamily: 'Montserrat, sans-serif',
            fontWeight: 400,
            fontSize: '1.5rem',
            marginBottom: '1.5rem',
            textTransform: 'uppercase',
            letterSpacing: '1px',
          }}
        >
          Your Configuration Summary
        </h3>

        <div style={{ marginBottom: '2rem', fontSize: '0.95rem', lineHeight: 1.6 }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: '12px',
              fontSize: '1.05rem',
            }}
          >
            <span>Base Price:</span>
            <span>{formatCurrency(pricing.basePrice)}</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', color: '#aaa' }}>
            <span>Exterior Paint: {selectedColor.name}</span>
            <span>{selectedColor.price === 0 ? 'Included' : `+${formatCurrency(selectedColor.price)}`}</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', color: '#aaa' }}>
            <span>Wheel Design: {selectedWheelDesign.size} {selectedWheelDesign.name}</span>
            <span>{selectedWheelDesign.price === 0 ? 'Included' : `+${formatCurrency(selectedWheelDesign.price)}`}</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', color: '#aaa' }}>
            <span>Wheel Finish: {selectedWheelFinish.name}</span>
            <span>{selectedWheelFinish.price === 0 ? 'Included' : `+${formatCurrency(selectedWheelFinish.price)}`}</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', color: '#aaa' }}>
            <span>Interior Colour: {selectedInteriorColor.name}</span>
            <span>{selectedInteriorColor.price === 0 ? 'Included' : `+${formatCurrency(selectedInteriorColor.price)}`}</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', color: '#aaa' }}>
            <span>Interior Material: {selectedInteriorMaterial.name}</span>
            <span>{selectedInteriorMaterial.price === 0 ? 'Included' : `+${formatCurrency(selectedInteriorMaterial.price)}`}</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', color: '#aaa' }}>
            <span>Stitching: {selectedStitching.name}</span>
            <span>{selectedStitching.price === 0 ? 'Included' : `+${formatCurrency(selectedStitching.price)}`}</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', color: '#aaa' }}>
            <span>Interior Trim: {selectedTrim.name}</span>
            <span>{selectedTrim.price === 0 ? 'Included' : `+${formatCurrency(selectedTrim.price)}`}</span>
          </div>

          {configState.options.map((optId) => {
            const o = CONFIG_DB.options.find((x) => x.id === optId);
            if (!o) return null;
            return (
              <div
                key={optId}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: '8px',
                  color: '#aaa',
                }}
              >
                <span>+ {o.name}</span>
                <span style={{ color: '#E60000' }}>
                  +{formatCurrency(o.price)}
                </span>
              </div>
            );
          })}

          {configState.accessories.map((accId) => {
            const a = CONFIG_DB.accessories.find((x) => x.id === accId);
            if (!a) return null;
            return (
              <div
                key={accId}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: '8px',
                  color: '#aaa',
                }}
              >
                <span>+ {a.name} (Accessory)</span>
                <span style={{ color: '#E60000' }}>
                  +{formatCurrency(a.price)}
                </span>
              </div>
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
              color: '#fff',
            }}
          >
            <span>Total Estimated Price:</span>
            <span>{formatCurrency(pricing.totalPrice)}</span>
          </div>
        </div>

        <div style={{ textAlign: 'right' }}>
          <button
            type="button"
            className="btn-build"
            style={{ width: '100%' }}
            onClick={handleProceedToContact}
          >
            Proceed to Contact Dealer
          </button>
        </div>
      </div>
    </div>
  );
}
