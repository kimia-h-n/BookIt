
import "./MyBookingsPage.css";

import MyBookingsFeed from "../../components/Booking/MyBookings/MyBookingsFeed";
import { useAuth } from "../../context/AuthContext";
import { useMyBookings } from "../../queries/bookings";

export default function MyBookings() {
    const { user, status: authStatus } = useAuth();

    const {
        data: myBookings = [],
        isLoading,
        isError,
        error
    } = useMyBookings(user?.id);

    if (authStatus === "loading") {
        return (
            <main className="bookingsPage">
                <div className="bookingsContainer">
                    <p className="statusMsg">Loading...</p>
                </div>
            </main>
        );
    }

    if (!user) {
        return (
            <main className="bookingsPage">
                <div className="bookingsContainer">
                    <div className="bookingsEmptyState">
                        <span className="emptyIcon">📅</span>
                        <h2>Sign in to view your bookings</h2>
                        <p>
                            Your appointments and reservations will appear here.
                        </p>
                    </div>
                </div>
            </main>
        );
    }

    return (
        <main className="bookingsPage">
            <div className="bookingsContainer">

                <header className="bookingsHeader">
                    <div>
                        <span className="sectionEyebrow">
                            YOUR RESERVATIONS
                        </span>
                        <h1>My Bookings</h1>
                        <p>
                            Manage your appointments and keep track of your reservations.
                        </p>
                    </div>

                    {!isLoading && !isError && (
                        <span className="bookingCount">
                            {myBookings.length} bookings
                        </span>
                    )}
                </header>

                {isLoading && (
                    <div className="bookingsMessage">
                        <p>Loading your bookings...</p>
                    </div>
                )}

                {isError && (
                    <div className="bookingsMessage error">
                        <p>
                            {error?.message || "Failed to load bookings."}
                        </p>
                    </div>
                )}

                {!isLoading && !isError && (
                    <MyBookingsFeed bookings={myBookings} />
                )}

            </div>
        </main>
    );
}
