
import "./StepCard.css";

export default function StepCard({ number, icon, title, description }) {
    return (
        <article className="stepCard">
            <div className="stepIcon">{icon}</div>
            <span className="stepNumber">{number}</span>
            <h3>{title}</h3>
            <p>{description}</p>
        </article>
    );
}
