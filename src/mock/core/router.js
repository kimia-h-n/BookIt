import * as auth from '../handlers/authHandler';
import * as booking from '../handlers/bookingHandler';
import * as company from "../handlers/companyHandler";

export const routes = [
    ['POST', '/auth/register', auth.register, true],
    ['POST', '/auth/login', auth.login, true],
    ['POST', '/auth/refresh', auth.refresh, true],
    ['POST', '/auth/logout', auth.logout, true],
    ['GET', '/auth/me', auth.me],
    ['GET', '/companies', company.getCompanies, true],
    ['GET', '/companies/:companyId/services/:serviceId/slots',
        booking.getSlots, true],

    ['GET', '/bookings', booking.listBookings],
    ['POST', '/bookings', booking.createBooking],
    ['POST', '/bookings/:id/cancel', booking.cancelBooking],
].map(([method, path, handler, isPublic = false]) => ({
    method,
    handler,
    isPublic,
    re: new RegExp(
        '^' + path.replace(/:(\w+)/g, '(?<$1>[^/]+)') + '$'
    )
}));