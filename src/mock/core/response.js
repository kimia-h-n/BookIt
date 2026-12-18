export const reply = (data, status = 200) => ({
    status,
    data
});

export const pub = ({ id, name, email }) => ({
    id,
    name,
    email
});