
import { useContext } from 'react';
import { useParams } from 'react-router-dom';

import ServiceList from '../Service/List/ServiceList';
import CompanyImage from '../Image/CompanyImage';
import { useCompany } from '../../../context/CompanyContext';

import './CompanyDetails.css';

const CompanyDetails = () => {
    const { id: companyId } = useParams();
    const { companies } = useCompany();

    const company = companies.find(
        (company) => company.id.toString() === companyId
    );

    if (!company) {
        return <h2>Company not found!</h2>;
    }

    return (
        <main className="companyDetails">

            <CompanyImage
                className="companyDetails__image"
                company={company}
                width={1200}
                height={375}
                eager
            />

            <div className="companyDetails__content">

                <section className="servicesBox">
                    <h2 className='title'>Services</h2>

                    <ServiceList services={company.services}
                        companyId={companyId} />
                </section>

                <section className="infoBox">
                    <h1>{company.name}</h1>

                    <div className="infoBox__meta">
                        <span>📍 {company.city}</span>
                        <span>⭐ {company.rate.toFixed(1)}</span>
                    </div>

                    <p className="infoBox__description">
                        {company.desc}
                    </p>

                    <span className="badge">
                        {company.cat}
                    </span>
                </section>

            </div>
        </main>
    );
};

export default CompanyDetails;
