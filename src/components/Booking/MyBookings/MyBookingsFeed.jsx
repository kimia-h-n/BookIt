
import MyBookingCard from "../Card/MyBookingCard";

import "./MyBookingsFeed.css";

export default function MyBookingsFeed({ bookings }) {
    return (
        bookings.length > 0 ? (
            bookings.map(booking => (
                <MyBookingCard
                    key={booking.id}
                    booking={booking}
                />
            ))
        ) : (
            <p className="emptyBookings">
                You don't have any bookings yet.
            </p>
        )
    );
}
