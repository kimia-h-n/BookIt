import CompanyList from "../List/CompaniesList";
import CategoryFilter from "../CategoryFilter/CategoryFilter";
import SearchCompanies from "../Search/SearchCompanies";
import "./CompanyFeed.css";


const CompanyFeed = ({ companies }) => {
    return (
        <section>
            <div className="wrap">
                <h2 className="heading">Companies & services</h2>

                <SearchCompanies />

                <CategoryFilter />

                <div id="companiesList" className="grid">
                    <CompanyList companies={companies} />
                </div>
            </div>
        </section>
    );
};

export default CompanyFeed;