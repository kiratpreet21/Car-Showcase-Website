import { CONFIG_DB, FEATURED_CARS, getBasePriceForCar } from '../data/cars';

/**
 * Car & Concierge REST API Service.
 * Calls /api/* endpoints (served by Vite dev middleware locally and Vercel
 * Serverless Functions in production) with graceful fallback to local data.
 */

function filterCarsLocally(category = 'All', search = '') {
  const query = search.trim().toLowerCase();
  return FEATURED_CARS.filter((car) => {
    const matchesCategory = category === 'All' || car.category === category;
    const matchesSearch =
      !query ||
      car.name.toLowerCase().includes(query) ||
      car.brand.toLowerCase().includes(query) ||
      car.model.toLowerCase().includes(query) ||
      car.category.toLowerCase().includes(query) ||
      car.fuel.toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });
}

export async function fetchCarCollection({
  category = 'All',
  search = '',
  simulateError = false,
} = {}) {
  if (simulateError) {
    throw new Error('Unable to load the LuxeAuto collection. Please try again.');
  }

  const params = new URLSearchParams();
  if (category && category !== 'All') params.set('category', category);
  if (search && search.trim()) params.set('search', search.trim());

  const queryStr = params.toString();
  const url = queryStr ? `/api/cars?${queryStr}` : '/api/cars';

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (Array.isArray(data.cars)) return data.cars;
  } catch {
    // Fallback to local dataset when running without an API server (e.g. static preview)
  }

  return filterCarsLocally(category, search);
}

export async function fetchCarById(carId) {
  const targetId = carId || FEATURED_CARS[0].id;

  try {
    const res = await fetch(`/api/cars/${encodeURIComponent(targetId)}`);
    if (res.status === 404) {
      throw new Error(`Vehicle "${targetId}" could not be found.`);
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data.car) return data.car;
  } catch (err) {
    if (err.message.includes('could not be found')) throw err;
  }

  const found = FEATURED_CARS.find((c) => c.id === targetId);
  if (!found) {
    throw new Error(`Vehicle "${targetId}" could not be found.`);
  }
  return found;
}

export function fetchConfiguratorOptions(carId) {
  const car = FEATURED_CARS.find((c) => c.id === carId) || FEATURED_CARS[0];
  return Promise.resolve({
    ...CONFIG_DB,
    basePrice: car ? car.basePrice : getBasePriceForCar(''),
  });
}

export function fetchRelatedCars(carId, limit = 3) {
  const related = FEATURED_CARS.filter((c) => c.id !== carId).slice(0, limit);
  return Promise.resolve(related);
}

export async function fetchVehicleBundle(carId) {
  const targetId = carId || FEATURED_CARS[0].id;

  try {
    const res = await fetch(`/api/cars/${encodeURIComponent(targetId)}`);
    if (res.status === 404) {
      throw new Error(`Vehicle "${targetId}" could not be found.`);
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data.car && data.configuratorData && data.relatedCars) {
      return {
        car: data.car,
        configuratorData: data.configuratorData,
        relatedCars: data.relatedCars,
      };
    }
  } catch (err) {
    if (err.message.includes('could not be found')) throw err;
  }

  const [car, configuratorData, relatedCars] = await Promise.all([
    fetchCarById(targetId),
    fetchConfiguratorOptions(targetId),
    fetchRelatedCars(targetId, 3),
  ]);

  return { car, configuratorData, relatedCars };
}

export async function submitInquiry(payload) {
  try {
    const res = await fetch('/api/inquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to submit inquiry.');
    }
    return data.inquiry;
  } catch (err) {
    if (err.message && !err.message.includes('fetch')) {
      throw err;
    }
    return {
      id: `inq_${Date.now()}`,
      ...payload,
      date: new Date().toISOString(),
    };
  }
}

export async function submitTestDrive(payload) {
  try {
    const res = await fetch('/api/test-drives', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to submit test-drive request.');
    }
    return data.testDrive;
  } catch (err) {
    if (err.message && !err.message.includes('fetch')) {
      throw err;
    }
    const car = FEATURED_CARS.find((c) => c.id === payload.vehicleId);
    return {
      id: `td_${Date.now()}`,
      ...payload,
      vehicleName: car?.name || payload.vehicleId,
      submittedAt: new Date().toISOString(),
    };
  }
}
