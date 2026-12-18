import { getOfferedSlots } from './convertor/schedule';
import { addDays, toISODate } from '../utils/date';
import companiesData from '../../data/companies.json';
const DB_KEY = 'mock_db_v5';

export const uid = () => crypto.randomUUID();

export async function hashPassword(password, salt) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + password));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/**BK3F9A2C. */
export function newBookingId(data) {
  let id;
  do { id = 'BK' + uid().slice(0, 6).toUpperCase(); } while (data.bookings.some((b) => b.id === id));
  return id;
}

async function seed() {
  const salt = uid();
  const demo = { id: uid(), name: 'Demo User', email: 'demo@bookit.dev', salt, hash: await hashPassword('Demo1234', salt) };
  const data = {
    companies: companiesData.companies,
    users: [demo], bookings: [], refreshTokens: {}, loginAttempts: {}
  };
  const samples = [
    { companyId: 1, serviceId: 1, offset: 1, status: 'confirmed' },
    { companyId: 2, serviceId: 1, offset: 3, status: 'confirmed' },
    { companyId: 3, serviceId: 2, offset: 2, status: 'cancelled' },
    { companyId: 1, serviceId: 2, offset: -5, status: 'confirmed' }, // already in the past
  ];
  for (const s of samples) {
    const date = toISODate(addDays(new Date(), s.offset));
    const time = getOfferedSlots(s.companyId, s.serviceId, date).find((slot) => slot.available)?.time;
    if (!time) continue;
    const now = new Date().toISOString();
    data.bookings.push({
      id: newBookingId(data), userId: demo.id,
      companyId: s.companyId, serviceId: s.serviceId, date, time,
      status: s.status, createdAt: now,
      ...(s.status === 'cancelled' && { cancelledAt: now }),
    });
  }


  commit(data);
}

const load = () => JSON.parse(localStorage.getItem(DB_KEY));
const commit = (data) => localStorage.setItem(DB_KEY, JSON.stringify(data));

let ready = null;
async function ensureReady() {
  try { if (load()) return; } catch { /* corrupted data: reseed */ }
  await seed();
}

let queue = Promise.resolve();
function enqueue(task) {
  const run = queue.then(async () => { await (ready ||= ensureReady()); return task(); });
  queue = run.catch(() => { }); // a failed task must not block the next one
  return run;
}

export const db = {
  read: (fn) => enqueue(() => fn(load())),
  write: (fn) => enqueue(async () => {
    const data = load();
    const result = await fn(data);
    commit(data);
    return result;
  }),
};

export function resetDb() {
  localStorage.removeItem(DB_KEY);
  ready = null;
}
