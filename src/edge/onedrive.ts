import { Hono } from 'hono/quick'
import type { Context } from 'hono'
import * as oneui from '../driver/onedrive_oa'

const app = new Hono()

app.get('/onedrive/requests', (c: Context) => oneui.oneLogin(c))
app.get('/onedrive/callback', (c: Context) => oneui.oneToken(c))
app.get('/onedrive/renewapi', (c: Context) => oneui.genToken(c))

export function onRequest(context: {
    request: Request;
    params: Record<string, string>;
    env: Record<string, any>;
}): Response | Promise<Response> {
    return app.fetch(context.request, context.env);
}
