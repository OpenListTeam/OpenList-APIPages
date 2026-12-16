import { Hono } from 'hono/quick'
import type { Context } from 'hono'
import * as yanui from '../driver/yandexui_oa'

const app = new Hono()

app.get('/yandexui/requests', (c: Context) => yanui.yandexLogin(c))
app.get('/yandexui/callback', (c: Context) => yanui.yandexCallBack(c))
app.get('/yandexui/renewapi', (c: Context) => yanui.genToken(c))

export function onRequest(context: {
    request: Request;
    params: Record<string, string>;
    env: Record<string, any>;
}): Response | Promise<Response> {
    return app.fetch(context.request, context.env);
}
