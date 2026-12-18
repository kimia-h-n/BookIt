import CompanyCard from "../Card/CompanyCard";
import "./CompaniesList.css";

const CompanyList = ({ companies, className = "CompanyList" }) => {
    return (
        <ul className={className}>
            {companies.map(company => (
                <CompanyCard
                    key={company.id}
                    company={company}
                />
            ))}
        </ul>
    );
};

export default CompanyList;