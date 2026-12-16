import { Hono } from 'hono/quick'
import type { Context } from 'hono'
import * as drops from '../driver/dropboxs_oa'

const app = new Hono()

app.get('/dropboxs/requests', (c: Context) => drops.getLogin(c))
app.get('/dropboxs/callback', (c: Context) => drops.urlParse(c))
app.get('/dropboxs/renewapi', (c: Context) => drops.apiRenew(c))

export function onRequest(context: {
    request: Request;
    params: Record<string, string>;
    env: Record<string, any>;
}): Response | Promise<Response> {
    return app.fetch(context.request, context.env);
}
