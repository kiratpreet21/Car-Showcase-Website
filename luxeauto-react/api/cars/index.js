import { FEATURED_CARS, CAR_CATEGORIES } from '../../src/data/cars.js';
import { getQueryParams, handleOptions, sendJson } from '../_utils.js';

export default function handler(req, res) {
  if (handleOptions(req, res)) return;

  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  const { category = 'All', search = '' } = getQueryParams(req);
  const query = String(search).trim().toLowerCase();

  const cars = FEATURED_CARS.filter((car) => {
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

  return sendJson(res, 200, {
    count: cars.length,
    categories: CAR_CATEGORIES,
    cars,
  });
}
