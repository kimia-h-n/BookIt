import CompanyList from "../../Company/List/CompaniesList";
import "./TopCompanies.css";

const TopCompanies = ({ companies }) => {
    const topCompanies = [...companies]
        .sort((a, b) => b.rate - a.rate)
        .slice(0, 3);

    return (
        <section className="topCompanies" id = "topCompanies">
            <div className="topCompaniesHeading">
                <div>
                    <span className="sectionEyebrow">
                        HANDPICKED FOR YOU
                    </span>

                    <h2>Top-rated companies</h2>

                    <p>
                        Discover some of the highest-rated businesses.
                    </p>
                </div>

                <a href="/companies" className="viewAllButton">
                    View all companies →
                </a>
            </div>

            {topCompanies.length > 0 ? (
                <CompanyList
                    companies={topCompanies}
                    className="topCompaniesList"
                />
            ) : (
                <p className="statusMsg">
                    No companies found.
                </p>
            )}
        </section>
    );
};

export default TopCompanies;