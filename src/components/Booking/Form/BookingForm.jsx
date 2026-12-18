
import "./BookingForm.css";

import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "../../../context/AuthContext";
import { useCreateBooking } from "../../../mutations/bookings";

import { getBookingDateRange } from "../../../../api/api";
import { useAvailableSlots } from "../../../queries/slots";

import DatePicker from "../Time/Date/DatePicker";

import TimeSlotList from "../Time/Slot/List/TimeSlotsList";

const BookForm = ({ name, companyId, serviceId }) => {
    const { user } = useAuth();

    const navigate = useNavigate();
    const location = useLocation();

    const createBookingMutation = useCreateBooking(user?.id);

    const { min, max } = getBookingDateRange();

    //If we're coming back from login page:
    const bookingDraft = location.state?.bookingDraft;

    const [selectedDate, setSelectedDate] = useState(bookingDraft?.selectedDate || min);

    const [selectedTime, setSelectedTime] = useState(bookingDraft?.selectedTime || null);

    const [formError, setFormError] = useState("");

    const {
        data: slots = [],
        isLoading: loading,
        isError,
        error,
        refetch
    } = useAvailableSlots(companyId, serviceId, selectedDate);

    const allBooked =
        slots.length > 0 &&
        slots.every(slot => !slot.available);

    function handleDateChange(date) {
        setSelectedDate(date);
        setSelectedTime(null);
        setFormError("");
        createBookingMutation.reset();
    }

    async function handleBooking() {
        if (!user) {
            navigate("/login", {
                state: {
                    from: location,
                    bookingDraft: { selectedDate, selectedTime }
                }
            });
            return;
        }

        if (!selectedTime) {
            setFormError("Please select a time.");
            return;
        }

        setFormError("");

        try {
            await createBookingMutation.mutateAsync({
                companyId,
                serviceId,
                date: selectedDate,
                time: selectedTime
            });

            navigate("/my-bookings");

        } catch (err) {
            if (err.status === 409) {
                setSelectedTime(null);
                refetch();
            }
        }
    }

    return (
        <div className="bookingForm">
            <h2>Book: {name}</h2>

            <DatePicker
                selectedDate={selectedDate}
                onDateChange={handleDateChange}
                min={min}
                max={max}
            />

            {loading && (
                <p className="meta">Loading available times…</p>
            )}

            {isError && (
                <div className="form-alert" role="alert">
                    {error?.message || "Failed to load available slots."}
                </div>
            )}

            {!loading && !isError && slots.length === 0 && (
                <p className="meta">
                    No times are offered on this date.
                </p>
            )}

            {!loading && !isError && allBooked && (
                <p className="meta">
                    Fully booked on this date. Please try another day.
                </p>
            )}

            {!loading && !isError && slots.length > 0 && (
                <TimeSlotList
                    slots={slots}
                    selectedTime={selectedTime}
                    onTimeSelect={(time) => {
                        setSelectedTime(time);
                        setFormError("");
                        createBookingMutation.reset();
                    }}
                />
            )}

            {formError && (
                <div className="form-alert" role="alert">
                    {formError}
                </div>
            )}

            {createBookingMutation.isError && (
                <div className="form-alert" role="alert">
                    {createBookingMutation.error?.message ||
                        "Failed to create booking."}
                </div>
            )}

            <button
                className="confirmButton"
                onClick={handleBooking}
                disabled={createBookingMutation.isPending || loading}
            >
                {createBookingMutation.isPending
                    ? "Booking…"
                    : "Book"}
            </button>
        </div>
    );
};

export default BookForm;
