import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { FEATURED_CARS, formatCurrency } from '../data/cars';
import '../styles/pages.css';

const COMPARE_ROWS = [
  { key: 'basePrice', label: 'Starting Price', format: (v) => formatCurrency(v) },
  { key: 'hp', label: 'Horsepower' },
  { key: 'torque', label: 'Torque' },
  { key: 'accel', label: '0 – 100 km/h' },
  { key: 'speed', label: 'Top Speed' },
  { key: 'engine', label: 'Engine / Motor' },
  { key: 'fuel', label: 'Fuel / Powertrain' },
  { key: 'trans', label: 'Transmission' },
  { key: 'drive', label: 'Drivetrain' },
  { key: 'bodyStyle', label: 'Body Style' },
];

export default function ComparePage() {
  const [searchParams] = useSearchParams();

  const [selectedIds, setSelectedIds] = useState(() => {
    const param = searchParams.get('cars');
    if (param) {
      const ids = param
        .split(',')
        .filter((id) => FEATURED_CARS.some((c) => c.id === id))
        .slice(0, 3);
      if (ids.length >= 2) return ids;
    }
    return ['bmw-m4', 'ferrari-812'];
  });

  useEffect(() => {
    document.title = 'Compare Vehicles | LuxeAuto';
    window.scrollTo(0, 0);
  }, []);

  const selectedCars = useMemo(
    () =>
      selectedIds
        .map((id) => FEATURED_CARS.find((c) => c.id === id))
        .filter(Boolean),
    [selectedIds]
  );

  const handleSlotChange = (index, newId) => {
    setSelectedIds((prev) => {
      const next = [...prev];
      next[index] = newId;
      return next;
    });
  };

  const handleAddThird = () => {
    if (selectedIds.length >= 3) return;
    const unused = FEATURED_CARS.find((c) => !selectedIds.includes(c.id));
    if (unused) {
      setSelectedIds((prev) => [...prev, unused.id]);
    }
  };

  const handleRemoveSlot = (index) => {
    if (selectedIds.length <= 2) return;
    setSelectedIds((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <>
      <Navbar solidDark />
      <main className="page-shell">
        <section className="page-hero">
          <span className="page-eyebrow">Side-by-Side Specification Matrix</span>
          <h1>Compare Vehicles</h1>
          <p>
            Evaluate powertrain, performance figures, and chassis architecture
            across two or three LuxeAuto models.
          </p>
        </section>

        <section className="page-container">
          <div className="compare-toolbar">
            <div className="compare-selectors">
              {selectedIds.map((id, idx) => (
                <div key={idx} className="compare-select-slot">
                  <label htmlFor={`compare-slot-${idx}`}>
                    Vehicle {idx + 1}
                  </label>
                  <div className="compare-select-row">
                    <select
                      id={`compare-slot-${idx}`}
                      value={id}
                      onChange={(e) => handleSlotChange(idx, e.target.value)}
                    >
                      {FEATURED_CARS.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                    {selectedIds.length > 2 && (
                      <button
                        type="button"
                        className="compare-remove-btn"
                        onClick={() => handleRemoveSlot(idx)}
                        aria-label={`Remove vehicle ${idx + 1}`}
                      >
                        &times;
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {selectedIds.length < 3 && (
              <button
                type="button"
                className="btn-outline-luxury"
                onClick={handleAddThird}
              >
                + Add 3rd Vehicle
              </button>
            )}
          </div>

          <div className="compare-table-wrap">
            <table className="compare-table">
              <thead>
                <tr>
                  <th className="compare-spec-col">Specification</th>
                  {selectedCars.map((car, idx) => (
                    <th key={`${car.id}-${idx}`} className="compare-car-col">
                      <div className="compare-car-header">
                        <img src={car.img} alt={car.name} loading="lazy" />
                        <span className="compare-car-year">
                          {car.manufacturer} &middot; {car.year}
                        </span>
                        <h3>{car.name}</h3>
                        <div className="compare-car-actions">
                          <Link
                            to={`/detail?car=${car.id}#configurator`}
                            className="btn-red-sm"
                          >
                            Configure
                          </Link>
                          <Link
                            to={`/detail?car=${car.id}`}
                            className="btn-ghost-sm"
                          >
                            Details
                          </Link>
                        </div>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COMPARE_ROWS.map((row) => {
                  const rawValues = selectedCars.map((c) => c[row.key]);
                  const hasDifference = new Set(rawValues).size > 1;
                  return (
                    <tr
                      key={row.key}
                      className={hasDifference ? 'compare-row-diff' : ''}
                    >
                      <td className="compare-label">
                        {row.label}
                        {hasDifference && (
                          <span className="diff-dot" title="Differs across selection" />
                        )}
                      </td>
                      {selectedCars.map((car, idx) => {
                        const val = car[row.key];
                        return (
                          <td key={`${car.id}-${idx}-${row.key}`}>
                            {row.format ? row.format(val) : val || 'Unavailable'}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
