import { useCompany } from "../../context/CompanyContext";

import HeroSection from "../../components/Home/HeroSection/HeroSection";
import CategoryFilter from "../../components/Company/CategoryFilter/CategoryFilter";
import TopCompanies from "../../components/Home/TopCompanies/TopCompanies";
import HowItWorks from "../../components/Home/HowItWorks/HowItWorks";

import "./HomePage.css";

export default function HomePage() {
    const { searchResults, error, isLoading, isError } = useCompany();

    return (
        <main className="home">
            <HeroSection />

            <section className="homeExplore">
                <CategoryFilter />

                {isLoading && (
                    <p className="statusMsg">Loading companies...</p>
                )}

                {isError && (
                    <p className="statusMsg error">
                        {error?.message || "Failed to load companies."}
                    </p>
                )}

                {!isLoading && !isError && (
                    <TopCompanies companies={searchResults} />
                )}
            </section>

            <HowItWorks />
        </main>
    );
}