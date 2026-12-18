
import './ServiceItem.css';
import { useNavigate } from 'react-router-dom';

const ServiceItem = ({ service, companyId }) => {


    const navigate = useNavigate();

    const onClick = (serviceId, companyId) => {
        navigate(`/book/${companyId}/${serviceId}`);
    }


    return (
        <li className="serviceItem" onClick={() => onClick(service.id, companyId)}>
            <div className="serviceItem__details">
                <h3>{service.name}</h3>

                <div className="serviceItem__meta">
                    <span>⏱ {service.dur} min</span>
                    <span>💰 ${service.price}</span>
                </div>
            </div>

            <button className="serviceItem__reserve">
                Book
            </button>
        </li>
    );
};

export default ServiceItem;
