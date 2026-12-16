import { Hono } from 'hono/quick'
import type { Context } from 'hono'
import * as qr115 from '../driver/115cloud_qr'

const app = new Hono()

app.get('/115cloud_qr/get_qr', (c: Context) => qr115.getQRCode(c))
app.post('/115cloud_qr/check_status', (c: Context) => qr115.getTokenStatus(c))

export function onRequest(context: {
    request: Request;
    params: Record<string, string>;
    env: Record<string, any>;
}): Response | Promise<Response> {
    return app.fetch(context.request, context.env);
}
