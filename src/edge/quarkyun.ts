import { Hono } from 'hono/quick'
import type { Context } from 'hono'
import * as quark from '../driver/quarkpan_oa'

const app = new Hono()

app.get('/quarkyun/requests', (c: Context) => quark.getLogin(c))
app.get('/quarkyun/callback', (c: Context) => quark.urlParse(c))
app.get('/quarkyun/renewapi', (c: Context) => quark.apiRenew(c))

export function onRequest(context: {
    request: Request;
    params: Record<string, string>;
    env: Record<string, any>;
}): Response | Promise<Response> {
    return app.fetch(context.request, context.env);
}
