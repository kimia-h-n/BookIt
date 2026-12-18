import { createContext, useState, useContext, useMemo } from "react";

import { useCompanies } from "../queries/companies";

const CompanyContext = createContext(null);

export function useCompany() {
    const ctx = useContext(CompanyContext);

    if (!ctx) {
        throw new Error("useCompany must be used inside <CompanyProvider>");
    }

    return ctx;
}

export const CompanyProvider = ({ children }) => {

    const { data: companies = [], isLoading, error, isError } = useCompanies();
    const [search, setSearch] = useState("");
    const [selectedCat, setSelectedCat] = useState("All");

    const searchResults = useMemo(() => {
        const normalizedSearch = search.trim().toLowerCase();

        return companies.filter(company => {
            const matchesSearch =
                company.name.toLowerCase().includes(normalizedSearch) ||
                company.cat.toLowerCase().includes(normalizedSearch) ||
                company.city.toLowerCase().includes(normalizedSearch) ||
                company.services.some(service =>
                    service.name.toLowerCase().includes(normalizedSearch)
                );

            const matchesCategory =
                selectedCat === "All" ||
                company.cat === selectedCat;

            return matchesSearch && matchesCategory;
        });
    }, [companies, search, selectedCat]);

    const status = isLoading
        ? "loading"
        : isError
            ? "error"
            : "ready";

    return (
        <CompanyContext.Provider value={{
            companies,
            searchResults,
            search,
            setSearch,
            selectedCat,
            setSelectedCat,
            status,
            error
        }}>
            {children}
        </CompanyContext.Provider>
    );
};

export default CompanyContext;