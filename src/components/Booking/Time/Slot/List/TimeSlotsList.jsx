import TimeSlot from "../Item/TimeSlot";
import "./TimeSlotsList.css"


export default function TimeSlotList({
    slots,
    selectedTime,
    onTimeSelect
}) {
    return (
        <div className="timeSlotList">

            {slots.map((slot) => (
                <TimeSlot
                    key={slot.time}
                    time={slot.time}
                    disabled={!slot.available}
                    selected={selectedTime === slot.time}
                    onSelect={onTimeSelect}
                />
            ))}
        </div>
    );
}