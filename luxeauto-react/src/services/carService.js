import { CONFIG_DB, FEATURED_CARS, getBasePriceForCar } from '../data/cars';

/**
 * Mock Asynchronous Car Data Service (Frontend Simulation).
 * Uses JavaScript Promises to simulate realistic asynchronous API calls
 * without a backend server.
 */

const SIMULATED_DELAY_MS = 220;

export function fetchCarCollection({
  category = 'All',
  search = '',
  simulateError = false,
} = {}) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (simulateError) {
        reject(new Error('Unable to load the LuxeAuto collection. Please try again.'));
        return;
      }

      const query = search.trim().toLowerCase();
      const filtered = FEATURED_CARS.filter((car) => {
        const matchesCategory =
          category === 'All' || car.category === category;
        const matchesSearch =
          !query ||
          car.name.toLowerCase().includes(query) ||
          car.brand.toLowerCase().includes(query) ||
          car.model.toLowerCase().includes(query) ||
          car.category.toLowerCase().includes(query) ||
          car.fuel.toLowerCase().includes(query);
        return matchesCategory && matchesSearch;
      });

      resolve(filtered);
    }, SIMULATED_DELAY_MS);
  });
}

export function fetchCarById(carId) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const found =
        FEATURED_CARS.find((c) => c.id === carId) ||
        (!carId ? FEATURED_CARS[0] : null);

      if (!found) {
        reject(new Error(`Vehicle "${carId}" could not be found.`));
        return;
      }
      resolve(found);
    }, SIMULATED_DELAY_MS);
  });
}

export function fetchConfiguratorOptions(carId) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const car = FEATURED_CARS.find((c) => c.id === carId) || FEATURED_CARS[0];
      resolve({
        ...CONFIG_DB,
        basePrice: car ? car.basePrice : getBasePriceForCar(''),
      });
    }, 150);
  });
}

export function fetchRelatedCars(carId, limit = 3) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const related = FEATURED_CARS.filter((c) => c.id !== carId).slice(0, limit);
      resolve(related);
    }, 150);
  });
}

/**
 * Loads individual vehicle details, configurator options, and related vehicles
 * concurrently using Promise.all().
 */
export async function fetchVehicleBundle(carId) {
  const [car, configuratorData, relatedCars] = await Promise.all([
    fetchCarById(carId),
    fetchConfiguratorOptions(carId),
    fetchRelatedCars(carId, 3),
  ]);

  return { car, configuratorData, relatedCars };
}
