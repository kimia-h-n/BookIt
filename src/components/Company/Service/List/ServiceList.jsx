
import ServiceItem from '../Item/ServiceItem';

const ServiceList = ({ services, companyId }) => {
    return (
        <ul className="serviceList">
            {services.map((service) => (
                <ServiceItem
                companyId={companyId}
                    key={service.id}
                    service={service}
                />
            ))}
        </ul>
    );
};

export default ServiceList;
