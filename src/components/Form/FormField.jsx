import "./FormField.css"

const FormField = ({ label,
    name,
    type = 'text',
    value,
    onChange,
    placeholder
}) => {
    return (
        <div className="formField">
            <label htmlFor={name}>{label}</label>

            <input
                id={name}
                name={name}
                type={type}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
            />
        </div>
    );
}

export default FormField
