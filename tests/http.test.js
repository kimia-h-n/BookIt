import { describe, it, expect, vi, beforeEach } from 'vitest';

// The HTTP client talks to the mock server through `handle`. Replace it with a spy
// so each test scripts exactly what the "server" answers.
const handle = vi.fn();
vi.mock('../src/mock/mockServer', () => ({ handle }));

let http, setSession, clearSession, setAuthFailHandler, ApiError;

beforeEach(async () => {
  handle.mockReset();
  localStorage.clear();
  vi.resetModules(); // http.js keeps module-level state (token, in-flight refresh): start clean
  ({ http, setSession, clearSession, setAuthFailHandler, ApiError } = await import('../api/http'));
});

const ok = (data, status = 200) => ({ status, data });
const unauthorized = () => ({ status: 401, data: { message: 'Unauthorized' } });

describe('http client: auth header and errors', () => {
  it('sends the access token with authenticated requests', async () => {
    setSession({ accessToken: 'AT', refreshToken: 'RT' });
    handle.mockResolvedValue(ok({ fine: true }));

    await expect(http.get('/bookings')).resolves.toEqual({ fine: true });
    expect(handle).toHaveBeenCalledWith(expect.objectContaining({ path: '/bookings', token: 'AT' }));
  });

  it('does not send a token when auth is turned off (login/register)', async () => {
    setSession({ accessToken: 'AT' });
    handle.mockResolvedValue(ok({}));
    await http.post('/auth/login', {}, { auth: false });
    expect(handle.mock.calls[0][0].token).toBeNull();
  });

  it('turns an error response into an ApiError with status and message', async () => {
    handle.mockResolvedValue({ status: 409, data: { message: 'Slot taken' } });
    await expect(http.post('/bookings', {})).rejects.toMatchObject({ status: 409, message: 'Slot taken' });
  });

  it('turns a thrown transport failure into a readable network error', async () => {
    handle.mockRejectedValue(new Error('boom'));
    const err = await http.get('/companies').catch((e) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err.status).toBe(0);
    expect(err.message).toMatch(/network/i);
  });
});

describe('http client: silent token refresh', () => {
  it('refreshes after a 401 and retries the original request once', async () => {
    setSession({ accessToken: 'OLD', refreshToken: 'RT1' });
    handle.mockImplementation(async ({ path, token }) => {
      if (path === '/auth/refresh') return ok({ accessToken: 'NEW', refreshToken: 'RT2' });
      return token === 'NEW' ? ok({ bookings: [] }) : unauthorized();
    });

    await expect(http.get('/bookings')).resolves.toEqual({ bookings: [] });

    const paths = handle.mock.calls.map(([c]) => c.path);
    expect(paths).toEqual(['/bookings', '/auth/refresh', '/bookings']);
    expect(localStorage.getItem('refresh_token')).toBe('RT2'); // rotated token is saved
  });

  it('shares ONE refresh call between requests that fail at the same time', async () => {
    setSession({ accessToken: 'OLD', refreshToken: 'RT1' });
    handle.mockImplementation(async ({ path, token }) => {
      if (path === '/auth/refresh') return ok({ accessToken: 'NEW', refreshToken: 'RT2' });
      return token === 'NEW' ? ok({ path }) : unauthorized();
    });

    await Promise.all([http.get('/bookings'), http.get('/companies'), http.get('/auth/me')]);

    const refreshes = handle.mock.calls.filter(([c]) => c.path === '/auth/refresh');
    expect(refreshes).toHaveLength(1); // not 3: refresh tokens are single-use
  });

  it('logs the user out when the refresh itself is rejected', async () => {
    setSession({ accessToken: 'OLD', refreshToken: 'RT1' });
    const onAuthFail = vi.fn();
    setAuthFailHandler(onAuthFail);
    handle.mockResolvedValue(unauthorized()); // every call, including /auth/refresh

    const err = await http.get('/bookings').catch((e) => e);

    expect(err.status).toBe(401);
    expect(onAuthFail).toHaveBeenCalledTimes(1);
  });

  it('does not try to refresh when there is no refresh token (guest)', async () => {
    clearSession();
    handle.mockResolvedValue(unauthorized());

    await expect(http.get('/bookings')).rejects.toMatchObject({ status: 401 });
    expect(handle.mock.calls.some(([c]) => c.path === '/auth/refresh')).toBe(false);
  });

  it('gives up after one retry instead of looping forever', async () => {
    setSession({ accessToken: 'OLD', refreshToken: 'RT1' });
    handle.mockImplementation(async ({ path }) =>
      path === '/auth/refresh' ? ok({ accessToken: 'NEW', refreshToken: 'RT2' }) : unauthorized());

    await expect(http.get('/bookings')).rejects.toMatchObject({ status: 401 });
    expect(handle.mock.calls.filter(([c]) => c.path === '/bookings')).toHaveLength(2); // original + 1 retry
  });
});
