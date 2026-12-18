import { db } from '../mockDb';
import { uid } from '../mockDb';
import { HttpError } from './errors';

const ACCESS_TTL = 60_000;

const b64 = (o) =>
    btoa(JSON.stringify(o)).replace(/=/g, '');

export const signAccess = (user) =>
    `${b64({ alg: 'none' })}.${b64({
        sub: user.id,
        exp: Date.now() + ACCESS_TTL
    })}.mock`;

export function verifyAccess(token) {
    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        return payload.exp > Date.now() ? payload.sub : null;
    } catch {
        return null;
    }
}

export function issueSession(d, user) {
    const refreshToken = uid();

    d.refreshTokens[refreshToken] = {
        userId: user.id,
        expiresAt: Date.now() + 7 * 24 * 3600_000
    };

    return {
        accessToken: signAccess(user),
        refreshToken,
        user: { id: user.id, name: user.name, email: user.email }
    };
}

export async function authenticate(token) {
    const userId = token && verifyAccess(token);

    const user = userId &&
        await db.read(d => d.users.find(u => u.id === userId));

    if (!user) throw new HttpError(401, 'Unauthorized');

    return user;
}