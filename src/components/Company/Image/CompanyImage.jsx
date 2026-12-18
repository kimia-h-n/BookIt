import { useState } from "react";
import { getCompanyImage, FALLBACK_IMAGE } from "../../../utils/companyImage";

/**
 * The one place company photos are rendered (cards, detail page, My Bookings).
 * Handles sizing, lazy loading, and falls back to a placeholder if the photo fails to load.
 */
export default function CompanyImage({ company, width = 600, height = 400, className, eager = false }) {
    const [failed, setFailed] = useState(false);

    return (
        <img
            className={className}
            src={failed ? FALLBACK_IMAGE : getCompanyImage(company, { width, height })}
            alt={company.name}
            width={width}
            height={height}
            loading={eager ? "eager" : "lazy"}
            decoding="async"
            onError={() => setFailed(true)}
        />
    );
}
