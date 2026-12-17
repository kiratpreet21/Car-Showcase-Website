import { FEATURED_CARS } from '../src/data/cars.js';
import {
  getStore,
  handleOptions,
  readJsonBody,
  sendJson,
} from './_utils.js';

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;

  const store = getStore();

  if (req.method === 'GET') {
    return sendJson(res, 200, {
      count: store.testDrives.length,
      testDrives: store.testDrives,
    });
  }

  if (req.method === 'POST') {
    let body;
    try {
      body = await readJsonBody(req);
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }

    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim();
    const phone = String(body.phone || '').trim();
    const vehicleId = String(body.vehicleId || '').trim();
    const date = String(body.date || '').trim();
    const time = String(body.time || '').trim();
    const location = String(body.location || '').trim();
    const message = String(body.message || '').trim();

    if (!name || !email || !phone || !vehicleId || !date || !time || !location) {
      return sendJson(res, 400, {
        error: 'All required test-drive booking fields must be provided.',
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return sendJson(res, 400, { error: 'Please provide a valid email address.' });
    }

    const car = FEATURED_CARS.find((c) => c.id === vehicleId);
    if (!car) {
      return sendJson(res, 404, { error: `Unknown vehicle "${vehicleId}".` });
    }

    const record = {
      id: `td_${Date.now()}`,
      name,
      email,
      phone,
      vehicleId,
      vehicleName: car.name,
      date,
      time,
      location,
      message,
      userEmail: body.userEmail || 'guest',
      submittedAt: new Date().toISOString(),
    };

    store.testDrives.push(record);
    return sendJson(res, 201, {
      message: 'Test-drive booking received successfully.',
      testDrive: record,
    });
  }

  return sendJson(res, 405, { error: 'Method not allowed' });
}
