import { Hono } from 'hono/quick'
import type { Context } from 'hono'
import * as ui123 from '../driver/123cloud_oa'

const app = new Hono()

app.get('/123cloud/requests', (c: Context) => ui123.oneLogin(c))
app.get('/123cloud/callback', (c: Context) => ui123.oneToken(c))
app.get('/123cloud/renewapi', (c: Context) => ui123.genToken(c))

export function onRequest(context: {
    request: Request;
    params: Record<string, string>;
    env: Record<string, any>;
}): Response | Promise<Response> {
    return app.fetch(context.request, context.env);
}
