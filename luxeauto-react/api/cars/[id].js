import {
  CONFIG_DB,
  FEATURED_CARS,
  getBasePriceForCar,
} from '../../src/data/cars.js';
import { getQueryParams, handleOptions, sendJson } from '../_utils.js';

export default function handler(req, res) {
  if (handleOptions(req, res)) return;

  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  const query = getQueryParams(req);
  const pathname = new URL(req.url || '/', 'http://localhost').pathname;
  const segments = pathname.split('/').filter(Boolean);
  const id = query.id || segments[segments.length - 1];

  const car = FEATURED_CARS.find((c) => c.id === id);
  if (!car) {
    return sendJson(res, 404, { error: `Vehicle "${id}" could not be found.` });
  }

  const configuratorData = {
    ...CONFIG_DB,
    basePrice: car.basePrice || getBasePriceForCar(car.id),
  };
  const relatedCars = FEATURED_CARS.filter((c) => c.id !== car.id).slice(0, 3);

  return sendJson(res, 200, {
    car,
    configuratorData,
    relatedCars,
  });
}
