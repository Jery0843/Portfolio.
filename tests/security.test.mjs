import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { checkRateLimit, readContactRequest, visitorAddress } from '../src/lib/server/contact-security.js';
import { securityHeaders } from '../src/lib/server/security-headers.js';
import { escapeHtml } from '../src/lib/validation.js';

const valid = { name: 'Visitor', email: 'visitor@example.com', subject: 'Hello', message: 'Let us collaborate.\nThank you.' };
function request(body = JSON.stringify(valid), headers = {}) {
    return new Request('https://jerome.co.in/api/send-email', {
        method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body
    });
}
const rejectsWith = (req, status) => assert.rejects(readContactRequest(req), error => error.status === status);

test('valid same-origin contact JSON is preserved, including multiline messages', async () => {
    assert.deepEqual(await readContactRequest(request(undefined, { origin: 'https://jerome.co.in' })), valid);
});

test('cross-origin and non-JSON contact requests are rejected', async () => {
    await rejectsWith(request(undefined, { origin: 'https://attacker.example' }), 403);
    await rejectsWith(request(undefined, { 'content-type': 'text/plain' }), 415);
});

test('malformed JSON, invalid shapes, oversized fields and header injection are rejected', async () => {
    for (const body of ['{', 'null', '[]', '42', '{}', JSON.stringify({ ...valid, name: {} }),
        JSON.stringify({ ...valid, name: 'a'.repeat(101) }), JSON.stringify({ ...valid, message: 'a'.repeat(1001) }),
        JSON.stringify({ ...valid, email: 'visitor@example.com\r\nBcc: victim@example.com' }),
        JSON.stringify({ ...valid, subject: 'Hello\r\nBcc: victim@example.com' })]) {
        await rejectsWith(request(body), 400);
    }
});

test('body size is bounded by actual bytes even without a truthful Content-Length', async () => {
    await rejectsWith(request('{}', { 'content-length': '20000' }), 413);
    await rejectsWith(request('x'.repeat(16 * 1024 + 1), { 'content-length': '2' }), 413);
    // Character count is below the byte limit, but UTF-8 byte count exceeds it.
    await rejectsWith(request('€'.repeat(6000)), 413);
    let cancelled = false;
    const stream = new ReadableStream({
        pull(controller) { controller.enqueue(new Uint8Array(1024)); },
        cancel() { cancelled = true; }
    });
    await rejectsWith(new Request('https://jerome.co.in/api/send-email', {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: stream, duplex: 'half'
    }), 413);
    assert.equal(cancelled, true, 'stop consuming an oversized streaming body');
});

test('rate limits expire and tracking stays bounded without evicting active limits', t => {
    t.mock.timers.enable({ apis: ['Date'], now: 1_000_000 });
    try {
        for (let i = 0; i < 3; i++) assert.equal(checkRateLimit('limited-client'), true);
        assert.equal(checkRateLimit('limited-client'), false);
        for (let i = 0; i < 9999; i++) assert.equal(checkRateLimit(`client-${i}`), true);
        assert.equal(checkRateLimit('overflow-client'), false);
        assert.equal(checkRateLimit('limited-client'), false);
        t.mock.timers.tick(15 * 60 * 1000);
        assert.equal(checkRateLimit('overflow-client'), true);
        assert.equal(checkRateLimit('limited-client'), true);
    } finally {
        t.mock.timers.reset();
    }
});

test('SvelteKit resolves a cookie serializer that rejects delimiter injection', () => {
    const requireFromKit = createRequire(import.meta.resolve('@sveltejs/kit'));
    const { parse, serialize } = requireFromKit('cookie');
    assert.equal(serialize('session', 'value', { path: '/', httpOnly: true }), 'session=value; Path=/; HttpOnly');
    assert.equal(parse('session=value').session, 'value');
    assert.throws(() => serialize('session; injected', 'value'), TypeError);
    assert.throws(() => serialize('session', 'value', { path: '/; injected' }), TypeError);
    assert.throws(() => serialize('session', 'value', { domain: 'example.com; injected' }), TypeError);
});

test('the visitor address header is believed only when Cloudflare made the connection', () => {
    const headers = new Headers({ 'cf-connecting-ip': '203.0.113.9' });
    assert.equal(visitorAddress('162.158.10.1', headers), '203.0.113.9');
    assert.equal(visitorAddress('2606:4700::1', headers), '203.0.113.9');
    assert.equal(visitorAddress('198.51.100.7', headers), '198.51.100.7', 'a direct caller cannot choose an address');
    assert.equal(visitorAddress('162.158.10.1', new Headers({ 'cf-connecting-ip': 'nonsense' })), '162.158.10.1');
    assert.equal(visitorAddress('162.158.10.1', new Headers()), '162.158.10.1');
});

test('changing address inside one IPv6 block does not reset the rate limit', () => {
    for (const ip of ['2001:db8:1:2::1', '2001:0db8:0001:0002::2', '2001:db8:1:2:aaaa:bbbb:cccc:3']) assert.equal(checkRateLimit(ip), true);
    assert.equal(checkRateLimit('2001:db8:1:2::4'), false);
    assert.equal(checkRateLimit('2001:db8:1:3::1'), true, 'a neighbour is a different client');
});

test('text placed in the HTML email is escaped, not deleted', () => {
    assert.equal(escapeHtml(`<img src=x onerror="a('b')"> & co`), '&#60;img src=x onerror=&#34;a(&#39;b&#39;)&#34;&#62; &#38; co');
});

test('pages and server responses send the same security headers', async () => {
    const lines = (await readFile(new URL('../_headers', import.meta.url), 'utf8')).split(/\r?\n/).filter((l) => /^\s+\S/.test(l));
    assert.deepEqual(Object.fromEntries(lines.map((l) => { const i = l.indexOf(':'); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; })), securityHeaders);
});
