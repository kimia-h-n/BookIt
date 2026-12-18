
import StepCard from "./StepCard/StepCard";
import "./HowItWorks.css";

const steps = [
    {
        number: "01",
        icon: "⌕",
        title: "Choose a company",
        description: "Search and compare businesses to find the right one."
    },
    {
        number: "02",
        icon: "▤",
        title: "Pick a service",
        description: "Explore available services and choose what you need."
    },
    {
        number: "03",
        icon: "◷",
        title: "Select a time",
        description: "Find an available date and time that works for you."
    },
    {
        number: "04",
        icon: "✓",
        title: "Get confirmation",
        description: "Complete your booking and you're all set!"
    }
];

export default function HowItWorks() {
    return (
        <section className="howItWorks">
            <div className="howHeading">
                <span className="sectionEyebrow">SIMPLE & QUICK</span>
                <h2>How it works</h2>
                <p>
                    Booking your next appointment has never been easier.
                </p>
            </div>

            <div className="stepsGrid">
                {steps.map(step => (
                    <StepCard key={step.number} {...step} />
                ))}
            </div>
        </section>
    );
}
