
import "./MyBookingCard.css";

import { useCompany } from "../../../context/CompanyContext";
import { useAuth } from "../../../context/AuthContext";
import { useCancelBooking } from "../../../mutations/bookings";
import { useNavigate, useLocation } from "react-router-dom";
import CompanyImage from "../../Company/Image/CompanyImage";

export default function MyBookingCard({ booking }) {
    const {
        companies,
        isLoading: companiesLoading,
        isError: companiesError
    } = useCompany();

    const { user } = useAuth();

    const navigate = useNavigate();
    const location = useLocation();

    const cancelMutation = useCancelBooking(user?.id);

    if (companiesLoading) {
        return <p>Loading company information...</p>;
    }

    if (companiesError) {
        return <p>Failed to load company information.</p>;
    }

    const company = companies.find(
        company => company.id.toString() === booking.companyId.toString()
    );

    if (!company) {
        return <p>Company not found.</p>;
    }

    const service = company.services.find(
        service => service.id.toString() === booking.serviceId.toString()
    );

    if (!service) {
        return <p>Service not found.</p>;
    }

    async function handleCancelBooking() {
        if (!user) {
            navigate("/login", { state: { from: location } });
            return;
        }

        try {
            await cancelMutation.mutateAsync({
                bookingId: booking.id,
                companyId: booking.companyId,
                serviceId: booking.serviceId,
                date: booking.date //refresh slots for only this date
            });
        } catch (error) {
            // Error is available through cancelMutation.error.
        }
    }

    return (
        <article className="bookingCard">
            <div className="bookingImage">
                <CompanyImage company={company} width={84} height={84} />
            </div>

            <div className="bookingInfo">
                <h3>{company.name}</h3>

                <p className="bookingService">{service.name}</p>

                <div className="bookingMeta">
                    <span>🗓️ {booking.date}</span>
                    <span>🕒 {booking.time}</span>
                    <span>Code: {booking.id}</span>
                </div>

                {cancelMutation.isError && (
                    <p className="error">
                        {cancelMutation.error?.message ||
                            "Failed to cancel booking."}
                    </p>
                )}
            </div>

            <div className="bookingActions">
                {booking.status === "cancelled" ? (
                    <button
                        type="button"
                        className="cancelButton cancelled"
                        disabled
                    >
                        Cancelled
                    </button>
                ) : (
                    <button
                        type="button"
                        className="cancelButton"
                        onClick={handleCancelBooking}
                        disabled={cancelMutation.isPending}
                    >
                        {cancelMutation.isPending
                            ? "Cancelling..."
                            : "Cancel"}
                    </button>
                )}
            </div>
        </article>
    );
}
