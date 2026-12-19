// frontend/src/config/api.js

const DEV_API_URL = 'http://localhost:3001/api';
const configuredApiUrl = process.env.NEXT_PUBLIC_API_URL;

/**
 * Resolve the API base once for both browser and server code.
 *
 * - Local dev: the backend runs at http://localhost:3001/api
 * - Production: prefer same-origin /api, which next.config.mjs rewrites to the
 *   deployed backend (BACKEND_URL). On the server we build an absolute URL,
 *   because Node's fetch cannot resolve a relative one.
 */
function resolveApiUrl() {
    if (configuredApiUrl) return configuredApiUrl;

    if (process.env.NODE_ENV === 'production') {
        if (typeof window === 'undefined') {
            if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}/api`;
            if (process.env.NEXT_PUBLIC_SITE_URL) {
                return `${process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, '')}/api`;
            }
            return 'http://localhost:3000/api';
        }
        return '/api';
    }

    return DEV_API_URL;
}

export const API_BASE_URL = resolveApiUrl();

/** Origin of the backend service, used for Socket.io / rewrite configuration. */
export function getBackendOrigin() {
    const source = process.env.BACKEND_URL || configuredApiUrl || DEV_API_URL;
    return source.replace(/\/api\/?$/, '');
}
