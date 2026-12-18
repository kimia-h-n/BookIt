import "./TimeSlot.css"


export default function TimeSlot({
    time,
    disabled,
    selected,
    onSelect
}) {
    return (
        <button
            className={`timeSlot ${selected ? "selected" : ""}`}
            disabled={disabled}
            onClick={() => onSelect(time)}
        >
            {time}
        </button>
    );
}