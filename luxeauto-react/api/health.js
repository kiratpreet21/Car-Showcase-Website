import { handleOptions, sendJson } from './_utils.js';

export default function handler(req, res) {
  if (handleOptions(req, res)) return;

  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  return sendJson(res, 200, {
    status: 'ok',
    service: 'LuxeAuto REST API',
    timestamp: new Date().toISOString(),
  });
}
