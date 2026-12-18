import "./BookingPage.css";
import BookingForm from "../../components/Booking/Form/BookingForm"
import BookingSummary from "../../components/Booking/Summary/BookingSummary";
import { useParams } from 'react-router-dom';
import { useCompany } from "../../context/CompanyContext";

export default function BookingPage() {
    const { companyId, serviceId } = useParams();
    const { companies, error, status } = useCompany();

    if (status === 'loading') return <p>Loading...</p>;

    if (status === 'error') return <p>{error}</p>;

    if (!companies.length) return <p>No companies found.</p>;

    const company = companies.find((company) => company.id.toString() === companyId);
    const service = company.services.find((service) => service.id.toString() === serviceId);

    const bookingInfo = {
        companyName: company.name,
        serviceName: service.name,
        duration: service.dur,
        price: service.price
    };

    return (
        <main className="bookingPage">

            <BookingForm name={bookingInfo.serviceName} companyId={company.id.toString()} serviceId={service.id} />

            <BookingSummary
                bookingInfo={bookingInfo}
            />

        </main>
    );
}