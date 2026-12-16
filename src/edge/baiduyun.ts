import { Hono } from 'hono/quick'
import type { Context } from 'hono'
import * as baidu from '../driver/baiduyun_oa'

const app = new Hono()

app.get('/baiduyun/requests', (c: Context) => baidu.oneLogin(c))
app.get('/baiduyun/callback', (c: Context) => baidu.oneToken(c))
app.get('/baiduyun/renewapi', (c: Context) => baidu.genToken(c))

export function onRequest(context: {
    request: Request;
    params: Record<string, string>;
    env: Record<string, any>;
}): Response | Promise<Response> {
    return app.fetch(context.request, context.env);
}
