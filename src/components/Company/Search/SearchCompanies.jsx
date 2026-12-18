import { useRef } from "react";
import "./SearchCompanies.css";
import { useCompany } from "../../../context/CompanyContext";

const SearchCompanies = ({
    className = "searchBar",
    placeholder = "Search...",
    onSearchStart
}) => {
    const { setSearch } = useCompany();
    const hasStartedSearch = useRef(false);

    const handleChange = (e) => {
        const value = e.target.value;

        setSearch(value);

        if (value.trim() && !hasStartedSearch.current) {
            hasStartedSearch.current = true;
            onSearchStart?.();
        }

        if (!value.trim()) {
            hasStartedSearch.current = false;
        }
    };

    return (
        <input
            className={className}
            placeholder={placeholder}
            onChange={handleChange}
        />
    );
};

export default SearchCompanies;