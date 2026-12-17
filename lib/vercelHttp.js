export function sendJson(res, result) {
    res.statusCode = result.status;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.end(JSON.stringify(result.body));
}
export async function readJsonBody(req) {
    if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
        return req.body;
    }
    if (typeof req.body === 'string') {
        return JSON.parse(req.body || '{}');
    }
    if (Buffer.isBuffer(req.body)) {
        return JSON.parse(req.body.toString('utf8') || '{}');
    }
    const chunks = [];
    let totalBytes = 0;
    const maxBytes = 25 * 1024 * 1024;
    for await (const chunk of req) {
        const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk));
        totalBytes += buf.byteLength;
        if (totalBytes > maxBytes) {
            throw Object.assign(new Error('Request payload too large.'), { statusCode: 413 });
        }
        chunks.push(buf);
    }
    const raw = Buffer.concat(chunks).toString('utf8').trim();
    if (!raw)
        return {};
    return JSON.parse(raw);
}
export async function runPostEndpoint(req, res, handler) {
    if (req.method === 'OPTIONS') {
        res.statusCode = 204;
        res.end();
        return;
    }
    if (req.method !== 'POST') {
        sendJson(res, { status: 405, body: { error: 'Method not allowed. Use POST.' } });
        return;
    }
    try {
        const body = await readJsonBody(req);
        const result = await handler(body);
        sendJson(res, result);
    }
    catch (err) {
        const status = Number(err?.statusCode || 400);
        const message = status === 413
            ? 'Image is too large. Please upload a smaller image.'
            : 'Invalid JSON request body.';
        sendJson(res, { status, body: { error: message } });
    }
}
