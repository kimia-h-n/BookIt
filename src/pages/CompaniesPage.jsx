import CompanyFeed from "../components/Company/Feed/CompanyFeed";
import { useCompany } from "../context/CompanyContext";

const CompaniesPage = () => {
    const { searchResults, error, isLoading, isError } = useCompany();

    return (
        <main className="Home">
            {isLoading && (
                <p className="statusMsg">Loading companies...</p>
            )}

            {isError && (
                <p className="statusMsg error">
                    {error?.message || "Failed to load companies."}
                </p>
            )}

            {!isLoading && !isError && (
                searchResults.length > 0
                    ? <CompanyFeed companies={searchResults} />
                    : <p className="statusMsg">No companies found.</p>
            )}
        </main>
    );
};

export default CompaniesPage;