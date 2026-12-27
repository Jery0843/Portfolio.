import { dev } from '$app/environment';
import { securityHeaders } from '$lib/server/security-headers.js';

/** @type {import('@sveltejs/kit').Handle} */
export async function handle({ event, resolve }) {
    const response = await resolve(event);
    if (!dev) for (const [name, value] of Object.entries(securityHeaders)) response.headers.set(name, value);
    // Answers from the API belong to one visitor and must never be stored by a cache.
    if (event.url.pathname.startsWith('/api/')) response.headers.set('Cache-Control', 'no-store');
    return response;
}
