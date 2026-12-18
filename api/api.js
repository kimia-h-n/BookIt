import { http } from './http';
import { addDays, toISODate } from "../src/utils/date"

/**
 * @typedef {Object} TimeSlot
 * @property {string} time              
 * @property {boolean} available  
 */

/**
 * @typedef {Object} Booking
 * @property {string} id                 e.g. "BK3F9A2C"
 * @property {number} companyId
 * @property {number} serviceId
 * @property {string} date               "YYYY-MM-DD"
 * @property {string} time               "HH:mm"
 * @property {'confirmed'|'cancelled'} status
 * @property {string} createdAt
 * @property {string} [cancelledAt]
 */

/**
 * @typedef {Object} Company
 */

export const BOOKING_WINDOW_DAYS = 14;

export function getBookingDateRange() {
  const now = new Date();
  return { min: toISODate(now), max: toISODate(addDays(now, BOOKING_WINDOW_DAYS)) };
}

/** @returns {Promise<TimeSlot[]>} every offered time for that day, sorted */
export const getAvailableSlots = async (companyId, serviceId, date) => {

  const res = await http.get(
    `/companies/${companyId}/services/${serviceId}/slots?date=${encodeURIComponent(date)}`
  );
  return res.slots;
};

/** @returns {Promise<Booking[]>} */
export const getMyBookings = () => http.get('/bookings');

/** @param {{companyId:number, serviceId:number, date:string, time:string}} data @returns {Promise<Booking>} */
export const createBooking = (data) => http.post('/bookings', data);

/** @returns {Promise<Booking>} the updated booking */
export const cancelBooking = (id) => http.post(`/bookings/${encodeURIComponent(id)}/cancel`);

/** @returns {Promise<Company[]>}  */
export const getCompanies = () => http.get('/companies');
