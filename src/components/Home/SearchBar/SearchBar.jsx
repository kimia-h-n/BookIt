
import "./SearchBar.css";

export default function SearchBar({ value, onChange }) {
    return (
        <div className="heroSearch">
            <span className="searchIcon">⌕</span>

            <input
                type="text"
                placeholder="Search for a company or service..."
                value={value}
                onChange={e => onChange(e.target.value)}
                aria-label="Search companies and services"
            />

            {value && (
                <button
                    className="clearSearch"
                    type="button"
                    onClick={() => onChange("")}
                    aria-label="Clear search"
                >
                    ×
                </button>
            )}
        </div>
    );
}
