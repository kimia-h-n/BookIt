import { db, hashPassword, uid } from '../mockDb';

import { HttpError } from '../core/errors';
import { reply, pub } from '../core/response';
import { issueSession } from '../core/auth';


const MAX_FAILED_LOGINS = 5;
const LOCK_MS = 60_000;

const emailOk = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
const passwordOk = (p) => p.length >= 8 && /[A-Za-z]/.test(p) && /\d/.test(p);

export async function register({ body }) {
    const name = String(body?.name ?? '').trim();
    const email = String(body?.email ?? '').trim().toLowerCase();
    const password = String(body?.password ?? '');
    if (!name || !emailOk(email) || !passwordOk(password)) throw new HttpError(422, 'Invalid input');

    const salt = uid();
    const hash = await hashPassword(password, salt);
    const session = await db.write((d) => {
        if (d.users.some((u) => u.email === email)) throw new HttpError(409, 'This email is already registered');
        const user = { id: uid(), name, email, salt, hash };
        d.users.push(user);
        return issueSession(d, user);
    });
    return reply(session, 201);
}

export async function login({ body }) {
    const email = String(body?.email ?? '').trim().toLowerCase();
    const password = String(body?.password ?? '');

    const outcome = await db.write(async (d) => {
        const attempt = d.loginAttempts[email] ?? { count: 0, lockedUntil: 0 };
        if (attempt.lockedUntil > Date.now()) {
            const retryAfter = Math.ceil((attempt.lockedUntil - Date.now()) / 1000);
            return { error: new HttpError(429, 'Too many attempts. Please try again later.', { retryAfter }) };
        }
        const user = d.users.find((u) => u.email === email);
        const valid = user && user.hash === (await hashPassword(password, user.salt));
        if (!valid) {
            attempt.count += 1;
            if (attempt.count >= MAX_FAILED_LOGINS) { attempt.lockedUntil = Date.now() + LOCK_MS; attempt.count = 0; }
            d.loginAttempts[email] = attempt;
            return { error: new HttpError(401, 'Invalid email or password') };
        }
        delete d.loginAttempts[email];
        return { session: issueSession(d, user) };
    });
    if (outcome.error) throw outcome.error;
    return reply(outcome.session);
}

export async function refresh({ body }) {
    const token = body?.refreshToken;
    const session = await db.write((d) => {
        const record = d.refreshTokens[token];
        delete d.refreshTokens[token];
        const user = record && record.expiresAt > Date.now() && d.users.find((u) => u.id === record.userId);
        return user ? issueSession(d, user) : null;
    });
    if (!session) throw new HttpError(401, 'Session expired');
    return reply(session);
}

export async function logout({ body }) {
    await db.write((d) => { delete d.refreshTokens[body?.refreshToken]; });
    return reply({});
}

export const me = async ({ user }) => reply({ user: pub(user) });
