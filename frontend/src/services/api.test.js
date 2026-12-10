
import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach,
} from 'vitest';

const { axiosCreate, requestUse } = vi.hoisted(() => ({
  axiosCreate: vi.fn(),
  requestUse: vi.fn(),
}));

vi.mock('axios', () => ({
  default: {
    create: axiosCreate,
  },
}));

describe('Configuration du service API', () => {
  beforeEach(() => {
    vi.resetModules();
    localStorage.clear();

    axiosCreate.mockReset();
    requestUse.mockReset();

    axiosCreate.mockReturnValue({
      interceptors: {
        request: {
          use: requestUse,
        },
      },
    });
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    localStorage.clear();
  });

  it('utilise VITE_API_URL lorsqu elle est définie', async () => {
    vi.stubEnv('VITE_API_URL', 'http://api-test:8000');

    await import('./api.js');

    expect(axiosCreate).toHaveBeenCalledWith({
      baseURL: 'http://api-test:8000',
    });
  });

  it('utilise localhost lorsque VITE_API_URL est vide', async () => {
    vi.stubEnv('VITE_API_URL', '');

    await import('./api.js');

    expect(axiosCreate).toHaveBeenCalledWith({
      baseURL: 'http://localhost:8000',
    });
  });

  it('ajoute le token JWT dans les requêtes', async () => {
    localStorage.setItem('token', 'test-jwt-token');

    await import('./api.js');

    const interceptor = requestUse.mock.calls[0][0];
    const config = { headers: {} };

    const result = interceptor(config);

    expect(result).toBe(config);
    expect(config.headers.Authorization).toBe(
      'Bearer test-jwt-token'
    );
  });

  it('ne transmet pas de token lorsqu aucun utilisateur est connecté', async () => {
    localStorage.removeItem('token');

    await import('./api.js');

    const interceptor = requestUse.mock.calls[0][0];
    const config = { headers: {} };

    const result = interceptor(config);

    expect(result).toBe(config);
    expect(config.headers.Authorization).toBeUndefined();
  });
});
