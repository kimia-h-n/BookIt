import SearchCompanies from "../../Company/Search/SearchCompanies";
import "./HeroSection.css";

export default function HeroSection() {
    const scrollToResults = () => {
        document.getElementById("topCompanies")?.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    };

    return (
        <section className="hero">
            <div className="heroContent">
                <span className="heroEyebrow">
                    YOUR TIME, YOUR CHOICE
                </span>

                <h1>
                    Book any service
                    <br />
                    <span>online, effortlessly.</span>
                </h1>

                <p>
                    Discover trusted businesses, explore their services,
                    and book your perfect time in just a few clicks.
                </p>

                <div className="heroSearch">
                    <span className="searchIcon">⌕</span>

                    <SearchCompanies
                        className="heroSearchInput"
                        placeholder="Search for a company or service..."
                        onSearchStart={scrollToResults}
                    />
                </div>

                <div className="heroHighlights">
                    <span>✓ Easy booking</span>
                    <span>✓ Trusted businesses</span>
                    <span>✓ Instant confirmation</span>
                </div>
            </div>

            <div className="heroDecoration">
                <div className="decorationCircle circleOne" />
                <div className="decorationCircle circleTwo" />
            </div>
        </section>
    );
}