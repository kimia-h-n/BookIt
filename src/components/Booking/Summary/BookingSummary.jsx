import "./BookingSummary.css"


export default function BookingSummary({ bookingInfo }) {

    const { companyName, serviceName, duration, price } =
        bookingInfo;

    return (
        <aside className="bookingSummary">

            <h2>{companyName}</h2>

            <p>{serviceName}</p>

            <span>◷ {duration} min</span>

            <h3>
                {price === 0 ? "Free" : `$${price}`}
            </h3>

        </aside>
    );
}