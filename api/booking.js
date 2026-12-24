// Custom booking for /free-website-thank-you, on the GoHighLevel "Ai Smart Website Demo" calendar.
//   GET  /api/booking?tz=America/Chicago  -> open times for the next two weeks
//   POST /api/booking                     -> books one of them for the lead
// Needs GHL_API_TOKEN (a GoHighLevel Private Integration token with contacts.write,
// calendars.readonly and calendars/events.write) in the Vercel project's environment
// variables. Without it this answers 503 and the page falls back to the GoHighLevel embed.
const LOCATION_ID = 'rqfDKEvso1ofKq2wgy5d';
const CALENDAR_ID = process.env.GHL_BOOKING_CALENDAR_ID || 'ENuL6sDG8M0JJfkrAiyv';
const API = 'https://services.leadconnectorhq.com';
const DEFAULT_TZ = 'America/Chicago';
const SLOT_MINUTES = 30;
const DAYS_AHEAD = 14;

function cleanTz(tz) {
  tz = String(tz || '');
  if (!/^[A-Za-z_]+(\/[A-Za-z0-9_+-]+){1,2}$/.test(tz)) return DEFAULT_TZ;
  try { new Intl.DateTimeFormat('en-US', { timeZone: tz }); return tz; } catch (e) { return DEFAULT_TZ; }
}

async function ghl(token, path, version, options) {
  const res = await fetch(API + path, Object.assign({}, options, {
    headers: {
      Authorization: 'Bearer ' + token,
      Version: version,
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
  }));
  let data = {};
  try { data = await res.json(); } catch (e) {}
  return { ok: res.ok, status: res.status, data };
}

async function openDays(token, tz) {
  const start = Date.now();
  const end = start + DAYS_AHEAD * 864e5;
  const r = await ghl(token,
    '/calendars/' + CALENDAR_ID + '/free-slots?startDate=' + start + '&endDate=' + end + '&timezone=' + encodeURIComponent(tz),
    '2021-04-15', { method: 'GET' });
  if (!r.ok) return null;
  return Object.keys(r.data)
    .filter(k => /^\d{4}-\d{2}-\d{2}$/.test(k) && r.data[k] && Array.isArray(r.data[k].slots) && r.data[k].slots.length)
    .sort()
    .map(k => ({ date: k, slots: r.data[k].slots }));
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const token = process.env.GHL_API_TOKEN;
  if (!token) { res.status(503).json({ error: 'not_configured' }); return; }

  try {
    if (req.method === 'GET') {
      const tz = cleanTz(req.query && req.query.tz);
      const days = await openDays(token, tz);
      if (!days) { res.status(502).json({ error: 'slots_unavailable' }); return; }
      res.status(200).json({ tz, minutes: SLOT_MINUTES, days });
      return;
    }

    if (req.method !== 'POST') { res.status(405).json({ error: 'method_not_allowed' }); return; }

    const b = (req.body && typeof req.body === 'object') ? req.body : {};
    const str = (v, max) => String(v == null ? '' : v).trim().slice(0, max);
    const firstName = str(b.firstName, 60);
    const lastName = str(b.lastName, 60);
    const email = str(b.email, 120).toLowerCase();
    const phone = str(b.phone, 30).replace(/\D/g, '');
    const startTime = str(b.startTime, 40);
    const tz = cleanTz(b.tz);

    if (!firstName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || phone.length < 10) {
      res.status(400).json({ error: 'missing_details' }); return;
    }
    const startMs = Date.parse(startTime);
    if (!startMs || startMs < Date.now()) { res.status(400).json({ error: 'bad_time' }); return; }

    // Only book a time the calendar is still offering
    const days = await openDays(token, tz);
    if (!days) { res.status(502).json({ error: 'slots_unavailable' }); return; }
    const stillOpen = days.some(d => d.slots.some(s => Date.parse(s) === startMs));
    if (!stillOpen) { res.status(409).json({ error: 'slot_taken' }); return; }

    const contact = await ghl(token, '/contacts/upsert', '2021-07-28', {
      method: 'POST',
      body: JSON.stringify({
        locationId: LOCATION_ID,
        firstName,
        lastName,
        email,
        phone: (phone.length === 10 ? '+1' : '+') + phone,
      }),
    });
    const contactId = contact.data && contact.data.contact && contact.data.contact.id;
    if (!contact.ok || !contactId) { res.status(502).json({ error: 'contact_failed' }); return; }

    const appt = await ghl(token, '/calendars/events/appointments', '2021-04-15', {
      method: 'POST',
      body: JSON.stringify({
        calendarId: CALENDAR_ID,
        locationId: LOCATION_ID,
        contactId,
        startTime: new Date(startMs).toISOString(),
        endTime: new Date(startMs + SLOT_MINUTES * 6e4).toISOString(),
        title: (firstName + ' ' + lastName).trim(),
        appointmentStatus: 'confirmed',
      }),
    });
    if (!appt.ok) {
      res.status(appt.status === 400 || appt.status === 422 ? 409 : 502).json({ error: 'booking_failed' });
      return;
    }
    res.status(200).json({ ok: true, startTime: new Date(startMs).toISOString() });
  } catch (err) {
    res.status(502).json({ error: 'booking_failed' });
  }
};
