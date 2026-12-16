import { Hono } from 'hono/quick'
import type { Context } from 'hono'
import * as pds from '../driver/pds'

const app = new Hono()

app.get('/pds', (c: Context) => pds.page(c))
app.post('/pds/device_authorization', (c: Context) => pds.deviceAuthorization(c))
app.post('/pds/device_token', (c: Context) => pds.deviceToken(c))
app.post('/pds/refresh', (c: Context) => pds.refreshToken(c))
app.post('/pds/drives', (c: Context) => pds.drives(c))

export function onRequest(context: {
    request: Request;
    params: Record<string, string>;
    env: Record<string, any>;
}): Response | Promise<Response> {
    return app.fetch(context.request, context.env);
}
