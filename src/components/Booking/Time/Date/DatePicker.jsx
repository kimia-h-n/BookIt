import "./DatePicker.css"

const DatePicker = ({selectedDate, onDateChange}) => {
    return (
        <div className="datePicker">
            <label>Date</label>

            <input
                type="date"
                value={selectedDate}
                onChange={(e) => onDateChange(e.target.value)}
            />
        </div>
    );
}

export default DatePicker
