import { describe, it, expect, vi, beforeEach } from 'vitest';

// Remove the artificial 150-400ms latency so the suite runs in milliseconds.
vi.mock('../src/mock/core/utils', () => ({ sleep: () => Promise.resolve() }));

let handle, resetDb;

beforeEach(async () => {
  vi.resetModules();
  localStorage.clear();
  ({ handle } = await import('../src/mock/mockServer'));
  ({ resetDb } = await import('../src/mock/mockDb'));
  resetDb();
});

const call = (method, path, body, token) => handle({ method, path, body, token });
const iso = (offsetDays) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

async function signIn(email = 'demo@bookit.dev', password = 'Demo1234') {
  const res = await call('POST', '/auth/login', { email, password });
  return res.data.accessToken;
}

// A date in the booking window with at least one free slot, on a day that's not today
// (so the time can't already have passed).
async function findFreeSlot(companyId = 1, serviceId = 1) {
  for (let offset = 1; offset <= 10; offset++) {
    const date = iso(offset);
    const { data } = await call('GET', `/companies/${companyId}/services/${serviceId}/slots?date=${date}`);
    const free = data.slots.find((s) => s.available);
    if (free) return { companyId, serviceId, date, time: free.time };
  }
  throw new Error('no free slot found in the booking window');
}

describe('auth', () => {
  it('logs in the seeded demo user', async () => {
    const res = await call('POST', '/auth/login', { email: 'demo@bookit.dev', password: 'Demo1234' });
    expect(res.status).toBe(200);
    expect(res.data.user.email).toBe('demo@bookit.dev');
    expect(res.data.user).not.toHaveProperty('hash'); // never leak credentials
  });

  it('rejects a wrong password with 401', async () => {
    const res = await call('POST', '/auth/login', { email: 'demo@bookit.dev', password: 'wrong' });
    expect(res.status).toBe(401);
    expect(res.data.message).toBe('Invalid email or password');
  });

  it('locks the account after 5 failed attempts (429), even for the right password', async () => {
    for (let i = 0; i < 5; i++) await call('POST', '/auth/login', { email: 'demo@bookit.dev', password: 'bad' });
    const res = await call('POST', '/auth/login', { email: 'demo@bookit.dev', password: 'Demo1234' });
    expect(res.status).toBe(429);
    expect(res.data.retryAfter).toBeGreaterThan(0);
  });

  it('registers a new user, and refuses a duplicate email (409)', async () => {
    const body = { name: 'Sara', email: 'sara@example.com', password: 'Passw0rd1' };
    expect((await call('POST', '/auth/register', body)).status).toBe(201);
    expect((await call('POST', '/auth/register', body)).status).toBe(409);
  });

  it('rejects a weak password (422)', async () => {
    const res = await call('POST', '/auth/register', { name: 'A', email: 'a@b.co', password: 'short' });
    expect(res.status).toBe(422);
  });

  it('rotates refresh tokens: a used token cannot be used again', async () => {
    const { data } = await call('POST', '/auth/login', { email: 'demo@bookit.dev', password: 'Demo1234' });
    const first = await call('POST', '/auth/refresh', { refreshToken: data.refreshToken });
    expect(first.status).toBe(200);
    const replay = await call('POST', '/auth/refresh', { refreshToken: data.refreshToken });
    expect(replay.status).toBe(401);
  });

  it('protects private routes without a token (401)', async () => {
    expect((await call('GET', '/bookings')).status).toBe(401);
  });
});

describe('slots', () => {
  it('rejects a malformed date (422) and an unknown service (404)', async () => {
    expect((await call('GET', '/companies/1/services/1/slots?date=nope')).status).toBe(422);
    expect((await call('GET', `/companies/99/services/1/slots?date=${iso(1)}`)).status).toBe(404);
  });

  it('rejects dates outside the 14-day booking window (422)', async () => {
    expect((await call('GET', `/companies/1/services/1/slots?date=${iso(60)}`)).status).toBe(422);
  });
});

describe('bookings', () => {
  it('creates a booking, and then reports that slot as unavailable', async () => {
    const token = await signIn();
    const slot = await findFreeSlot();

    const res = await call('POST', '/bookings', slot, token);
    expect(res.status).toBe(201);
    expect(res.data.status).toBe('confirmed');
    expect(res.data).not.toHaveProperty('userId'); // owner stays server-side

    const after = await call('GET', `/companies/1/services/1/slots?date=${slot.date}`);
    expect(after.data.slots.find((s) => s.time === slot.time).available).toBe(false);
  });

  it('refuses to book the same slot twice (409)', async () => {
    const token = await signIn();
    const slot = await findFreeSlot();

    await call('POST', '/bookings', slot, token);
    const second = await call('POST', '/bookings', slot, token);

    expect(second.status).toBe(409);
  });

  it('lets only one of two simultaneous requests win the last slot', async () => {
    const demo = await signIn();
    await call('POST', '/auth/register', { name: 'Other', email: 'o@x.dev', password: 'Passw0rd1' });
    const other = await signIn('o@x.dev', 'Passw0rd1');
    const slot = await findFreeSlot();

    const [a, b] = await Promise.all([
      call('POST', '/bookings', slot, demo),
      call('POST', '/bookings', slot, other),
    ]);

    expect([a.status, b.status].sort()).toEqual([201, 409]);
  });

  it('rejects a time in the past (422) and a time the company does not offer (422)', async () => {
    const token = await signIn();
    const slot = await findFreeSlot();
    expect((await call('POST', '/bookings', { ...slot, time: '03:33' }, token)).status).toBe(422);
    expect((await call('POST', '/bookings', { ...slot, date: iso(-1) }, token)).status).toBe(422);
  });

  it('cancels a booking, frees the slot, and is idempotent', async () => {
    const token = await signIn();
    const slot = await findFreeSlot();
    const { data: booking } = await call('POST', '/bookings', slot, token);

    const first = await call('POST', `/bookings/${booking.id}/cancel`, undefined, token);
    expect(first.status).toBe(200);
    expect(first.data.status).toBe('cancelled');

    expect((await call('POST', `/bookings/${booking.id}/cancel`, undefined, token)).status).toBe(200);

    const slots = await call('GET', `/companies/1/services/1/slots?date=${slot.date}`);
    expect(slots.data.slots.find((s) => s.time === slot.time).available).toBe(true);
  });

  it("does not let a user see or cancel someone else's booking", async () => {
    const demo = await signIn();
    const slot = await findFreeSlot();
    const { data: booking } = await call('POST', '/bookings', slot, demo);

    await call('POST', '/auth/register', { name: 'Other', email: 'o@x.dev', password: 'Passw0rd1' });
    const other = await signIn('o@x.dev', 'Passw0rd1');

    expect((await call('GET', '/bookings', undefined, other)).data).toEqual([]);
    expect((await call('POST', `/bookings/${booking.id}/cancel`, undefined, other)).status).toBe(404);
  });
});
