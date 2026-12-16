import { Hono } from 'hono/quick'
import type { Context } from 'hono'
import * as aliui from '../driver/alicloud_oa'

const app = new Hono()

app.get('/alicloud/requests', (c: Context) => aliui.alyLogin(c))
app.get('/alicloud/callback', (c: Context) => aliui.alyToken(c))
app.get('/alicloud/renewapi', (c: Context) => aliui.genToken(c))

export function onRequest(context: {
    request: Request;
    params: Record<string, string>;
    env: Record<string, any>;
}): Response | Promise<Response> {
    return app.fetch(context.request, context.env);
}
