import "../mockServer";
import * as schedule from "../convertor/schedule";
import { isValidISODate, isPast } from "../../utils/date";
import { db, newBookingId } from "../mockDb";
import { reply } from "../core/response";
import { HttpError } from "../core/errors";

const toBookingDto = ({ userId, ...booking }) => booking;                 // owner stays server-side
const toId = (v) => {
    const n = Number(v);
    if (!Number.isInteger(n) || n < 1) throw new HttpError(422, 'Invalid id');
    return n;
};

function assertBookableDate(date) {
    if (!isValidISODate(date)) throw new HttpError(422, 'Date must be in YYYY-MM-DD format');
    const { min, max } = schedule.bookingDateRange();
    if (date < min || date > max) throw new HttpError(422, `Bookings are open from ${min} to ${max}`);
}

const isTaken = (d, { companyId, serviceId, date, time }) =>
    d.bookings.some((b) => b.status === 'confirmed' && b.companyId === companyId &&
        b.serviceId === serviceId && b.date === date && b.time === time);

export async function getSlots({ params, query }) {
    const companyId = toId(params.companyId);
    const serviceId = toId(params.serviceId);
    const date = query.get('date');
    if (!schedule.hasService(companyId, serviceId)) throw new HttpError(404, 'Service not found');
    assertBookableDate(date);

    const slots = await db.read((d) =>
        schedule.getOfferedSlots(companyId, serviceId, date).map(({ time, available }) => ({
            time,
            available: available && !isPast(date, time) && !isTaken(d, { companyId, serviceId, date, time }),
        }))
    );
    return reply({ companyId, serviceId, date, slots });
}
export async function listBookings({ user }) {
    const mine = await db.read((d) =>
        d.bookings.filter((b) => b.userId === user.id)
    );

    mine.sort((a, b) => {
        if (a.status === "confirmed" && b.status !== "confirmed") return -1;
        if (a.status !== "confirmed" && b.status === "confirmed") return 1;

        return (a.date + a.time).localeCompare(b.date + b.time);
    });

    return reply(mine.map(toBookingDto));
}

export async function createBooking({ body, user }) {

    const companyId = toId(body?.companyId);
    const serviceId = toId(body?.serviceId);
    const { date, time } = body ?? {};
    if (!schedule.hasService(companyId, serviceId)) throw new HttpError(404, 'Service not found');
    assertBookableDate(date);
    const offered = schedule.getOfferedSlots(companyId, serviceId, date).find((s) => s.time === time);
    if (!offered) throw new HttpError(422, 'Invalid time slot');
    if (isPast(date, time)) throw new HttpError(422, 'This time has already passed');


    const booking = await db.write((d) => {
        if (!offered.available || isTaken(d, { companyId, serviceId, date, time }))
            throw new HttpError(409, 'This time slot is no longer available');
        if (d.bookings.some((b) => b.userId === user.id && b.status === 'confirmed' && b.date === date && b.time === time))
            throw new HttpError(409, 'You already have a booking at this time');

        const created = {
            id: newBookingId(d), userId: user.id, companyId, serviceId, date, time,
            status: 'confirmed', createdAt: new Date().toISOString(),
        };
        d.bookings.push(created);
        return created;
    });
    return reply(toBookingDto(booking), 201);
}

export async function cancelBooking({ params, user }) {
    const booking = await db.write((d) => {
        const b = d.bookings.find((x) => x.id === params.id && x.userId === user.id);
        if (!b) throw new HttpError(404, 'Booking not found');
        if (b.status === 'cancelled') return b;                       // idempotent
        if (isPast(b.date, b.time)) throw new HttpError(409, 'Past bookings cannot be cancelled');
        b.status = 'cancelled';
        b.cancelledAt = new Date().toISOString();
        return b;
    });
    return reply(toBookingDto(booking));
}
