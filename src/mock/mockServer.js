import { routes } from './core/router';
import { HttpError } from './core/errors';
import { sleep } from './core/utils';
import { authenticate } from './core/auth';

const LATENCY = [150, 400];

export async function handle({ method, path, body, token }) {
  await sleep(
    LATENCY[0] +
    Math.random() * (LATENCY[1] - LATENCY[0])
  );

  try {
    const url = new URL(path, 'http://mock.local');

    let params = null;

    const route = routes.find(r => {
      const match =
        r.method === method && r.re.exec(url.pathname);

      if (match) params = { ...match.groups };

      return match;
    });

    if (!route) throw new HttpError(404, 'Not found');

    const user = route.isPublic
      ? null
      : await authenticate(token);

    return await route.handler({
      params,
      query: url.searchParams,
      body,
      user
    });

  } catch (error) {
    if (error instanceof HttpError) {
      return {
        status: error.status,
        data: {
          message: error.message,
          ...error.details
        }
      };
    }

    console.error('[mockServer]', error);

    return {
      status: 500,
      data: { message: 'Internal server error' }
    };
  }
}