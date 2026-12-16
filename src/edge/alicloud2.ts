import { Hono } from 'hono/quick'
import type { Context } from 'hono'
import * as aliqr from '../driver/alicloud_cs'

const app = new Hono()

app.get('/alicloud2/generate_qr', (c: Context) => aliqr.generateQR(c))
app.get('/alicloud2/check_login', (c: Context) => aliqr.checkLogin(c))
app.get('/alicloud2/renewapi', (c: Context) => aliqr.genToken(c))
app.get('/alicloud2/get_user_info', (c: Context) => aliqr.getUserInfo(c))
app.get('/alicloud2/logout', (c: Context) => aliqr.logout(c))

export function onRequest(context: {
    request: Request;
    params: Record<string, string>;
    env: Record<string, any>;
}): Response | Promise<Response> {
    return app.fetch(context.request, context.env);
}
