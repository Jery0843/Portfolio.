import { BlockList, isIP } from 'node:net';
import { error } from '@sveltejs/kit';

const MAX_BODY_BYTES = 16 * 1024;
const RATE_LIMIT_WINDOW = 15 * 60 * 1000;
const MAX_CLIENTS = 10_000;
/** @type {Map<string, { count: number, resetTime: number }>} */
const clients = new Map();
let nextCleanup = 0;

// Cloudflare's published addresses (cloudflare.com/ips). The site sits behind it, so the host sees these, not the visitor.
const cloudflare = new BlockList();
for (const range of ['173.245.48.0/20', '103.21.244.0/22', '103.22.200.0/22', '103.31.4.0/22', '141.101.64.0/18', '108.162.192.0/18', '190.93.240.0/20', '188.114.96.0/20', '197.234.240.0/22', '198.41.128.0/17', '162.158.0.0/15', '104.16.0.0/13', '104.24.0.0/14', '172.64.0.0/13', '131.0.72.0/22', '2400:cb00::/32', '2606:4700::/32', '2803:f800::/32', '2405:b500::/32', '2405:8100::/32', '2a06:98c0::/29', '2c0f:f248::/32']) {
    const [net, bits] = range.split('/');
    cloudflare.addSubnet(net, Number(bits), net.includes(':') ? 'ipv6' : 'ipv4');
}

/** The visitor's address. The header is believed only when Cloudflare really made the connection,
 * because anyone who reaches the host directly could write whatever they like in it.
 * @param {string} connection
 * @param {Headers} headers
 */
export function visitorAddress(connection, headers) {
    const version = isIP(connection);
    if (!version || !cloudflare.check(connection, version === 6 ? 'ipv6' : 'ipv4')) return connection;
    const claimed = headers.get('cf-connecting-ip')?.trim() ?? '';
    return isIP(claimed) ? claimed : connection;
}

/** One IPv6 customer owns a whole /64, so count that block as one client.
 * @param {string} ip
 */
function clientKey(ip) {
    if (isIP(ip) !== 6) return ip;
    const [head, tail] = ip.toLowerCase().split('%')[0].split('::');
    const left = head ? head.split(':') : [], right = tail ? tail.split(':') : [];
    const groups = tail === undefined ? left : [...left, ...Array(Math.max(0, 8 - left.length - right.length)).fill('0'), ...right];
    return groups.slice(0, 4).map((g) => parseInt(g, 16).toString(16)).join(':');
}

/** Per-instance protection; distributed limits belong at the hosting edge.
 * @param {string} clientIP
 */
export function checkRateLimit(clientIP) {
    clientIP = clientKey(clientIP);
    const now = Date.now();
    if (now >= nextCleanup) {
        for (const [ip, entry] of clients) {
            if (now >= entry.resetTime) clients.delete(ip);
        }
        nextCleanup = now + 60_000;
    }
    const entry = clients.get(clientIP);
    if (entry && now < entry.resetTime) {
        if (entry.count >= 3) return false;
        entry.count++;
        return true;
    }
    // Fail closed at capacity instead of evicting active rate limits.
    if (!entry && clients.size >= MAX_CLIENTS) return false;
    clients.set(clientIP, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
    return true;
}

/** Validate the transport and bound actual bytes, including chunked requests.
 * @param {Request} request
 */
export async function readContactRequest(request) {
    const origin = request.headers.get('origin');
    if (origin && origin !== new URL(request.url).origin) error(403, 'Invalid request origin');
    if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
        error(415, 'Content-Type must be application/json');
    }
    if (Number(request.headers.get('content-length')) > MAX_BODY_BYTES) {
        error(413, 'Request body is too large');
    }
    if (!request.body) error(400, 'Missing request body');
    const reader = request.body.getReader();
    const chunks = [];
    let size = 0;
    try {
        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            size += value.byteLength;
            if (size > MAX_BODY_BYTES) {
                void reader.cancel().catch(() => {});
                error(413, 'Request body is too large');
            }
            chunks.push(value);
        }
    } finally {
        reader.releaseLock();
    }
    let data;
    try {
        data = JSON.parse(await new Blob(chunks).text());
    } catch {
        error(400, 'Invalid JSON body');
    }
    if (!data || typeof data !== 'object' || Array.isArray(data)) error(400, 'Invalid contact fields');
    for (const [field, limit] of Object.entries({ name: 100, email: 254, subject: 200, message: 1000 })) {
        if (typeof data[field] !== 'string' || !data[field].trim() || data[field].length > limit) {
            error(400, 'Invalid contact fields');
        }
    }
    if (/[\r\n\u0000]/.test(data.subject) || /[\r\n\u0000]/.test(data.email)) {
        error(400, 'Invalid contact fields');
    }
    return /** @type {{ name: string, email: string, subject: string, message: string }} */ (data);
}
