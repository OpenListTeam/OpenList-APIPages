import { Hono } from 'hono/quick'
import type { Context } from 'hono'
import * as goapi from '../driver/googleui_oa'

const app = new Hono()

app.get('/googleui/requests', (c: Context) => goapi.oneLogin(c))
app.get('/googleui/callback', (c: Context) => goapi.oneToken(c))
app.get('/googleui/renewapi', (c: Context) => goapi.genToken(c))

export function onRequest(context: {
    request: Request;
    params: Record<string, string>;
    env: Record<string, any>;
}): Response | Promise<Response> {
    return app.fetch(context.request, context.env);
}
