
import { Link } from "react-router-dom";
import CompanyImage from "../Image/CompanyImage";
import "./CompanyCard.css";

const CompanyCard = ({ company }) => {
    return (
        <li>
            <article className="companyCard">
                <Link
                    to={`/company/${company.id}`}
                    className="companyCard__link"
                >
                    <CompanyImage
                        className="companyCard__image"
                        company={company}
                        width={600}
                        height={338}
                    />

                    <div className="companyCard__body">
                        <h3 className="companyCard__name">
                            {company.name}
                        </h3>

                        <div className="companyCard__meta">
                            <span>📍 {company.city}</span>
                            <span>
                                ⭐ {company.rate.toString()}
                            </span>
                        </div>

                        <div className="companyCard__category">
                            <span className="companyCard__badge">
                                {company.cat}
                            </span>
                        </div>
                    </div>
                </Link>
            </article>
        </li>
    );
};

export default CompanyCard;
