// src/mock/schedule.js
// Which time slots a company OFFERS for a service on a given day (before any booking).
// Pure functions, no storage. Adjust the JSON import depth to match where your data folder is.
import data from '../../../data/availability.json';
import { addDays, toISODate } from '../../utils/date';

export const WINDOW_DAYS = 14; // bookings are open for today + 14 days

export function bookingDateRange() {
  const now = new Date();
  return { min: toISODate(now), max: toISODate(addDays(now, WINDOW_DAYS)) };
}

const find = (companyId, serviceId) =>
  data.availability.find((a) => a.companyId === companyId && a.serviceId === serviceId);

export const hasService = (companyId, serviceId) => Boolean(find(companyId, serviceId));

const epochDay = (iso) => Math.floor(Date.parse(`${iso}T00:00:00Z`) / 86_400_000);

/**
 * The sample JSON only has 3 hard-coded days (16-18 Dec 2026), which would leave the demo
 * with no slots once those dates pass. So the 3 sample days are used as repeating day
 * templates: every calendar date maps to one of them, and the demo never goes stale.
 * Entries with `available: false` are treated as already taken by other customers.
 * (In a real backend this would be weekly working-hour rules per service.)
 */
export function getOfferedSlots(companyId, serviceId, date) {
  const entry = find(companyId, serviceId);

  if (!entry?.dates.length) return [];

  const baseDate = entry.dates[0].date;

  const index =
    ((epochDay(date) - epochDay(baseDate)) % entry.dates.length
      + entry.dates.length) % entry.dates.length;

  const day = entry.dates[index];

  return day.slots
    .map(({ time, available }) => ({ time, available }))
    .sort((a, b) => a.time.localeCompare(b.time));
}