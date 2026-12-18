import { useCompany } from "../../../context/CompanyContext";
import CATEGORIES from "../../../constants/categories";
import "./CategoryFilter.css";

export default function CategoryFilter() {
    const { selectedCat, setSelectedCat } = useCompany();

    return (
        <div className="cats">
            <button
                type="button"
                className={`chip ${selectedCat === "All" ? "on" : ""}`}
                onClick={() => setSelectedCat("All")}
            >
                All
            </button>

            {CATEGORIES.map(cat => (
                <button
                    key={cat}
                    type="button"
                    className={`chip ${selectedCat === cat ? "on" : ""}`}
                    onClick={() => setSelectedCat(cat)}
                >
                    {cat}
                </button>
            ))}
        </div>
    );
}