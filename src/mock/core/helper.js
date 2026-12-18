class HttpError extends Error {
    constructor(status, message, details) { super(message); this.status = status; this.details = details; }
}
const reply = (data, status = 200) => ({ status, data });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const pub = ({ id, name, email }) => ({ id, name, email });    