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
      count: store.inquiries.length,
      inquiries: store.inquiries,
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
    const subject = String(body.subject || '').trim();
    const message = String(body.message || '').trim();
    const config = body.config || null;

    if (!name || !email || !subject || !message) {
      return sendJson(res, 400, {
        error: 'Fields name, email, subject, and message are required.',
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return sendJson(res, 400, { error: 'Please provide a valid email address.' });
    }

    const record = {
      id: `inq_${Date.now()}`,
      name,
      email,
      phone,
      subject,
      message,
      config,
      date: new Date().toISOString(),
    };

    store.inquiries.push(record);
    return sendJson(res, 201, {
      message: 'Inquiry received successfully.',
      inquiry: record,
    });
  }

  return sendJson(res, 405, { error: 'Method not allowed' });
}
