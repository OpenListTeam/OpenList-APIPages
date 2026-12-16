import { Hono } from 'hono/quick'
import type { Context } from 'hono'
import * as ui115 from '../driver/115cloud_oa'

const app = new Hono()

app.get('/115cloud/requests', (c: Context) => ui115.oneLogin(c))
app.get('/115cloud/callback', (c: Context) => ui115.oneToken(c))
app.get('/115cloud/renewapi', (c: Context) => ui115.genToken(c))

export function onRequest(context: {
    request: Request;
    params: Record<string, string>;
    env: Record<string, any>;
}): Response | Promise<Response> {
    return app.fetch(context.request, context.env);
}
