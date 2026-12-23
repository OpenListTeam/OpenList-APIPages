import type {Context} from "hono";

export interface QRFlowState {
    ck?: string;
    t?: string;
    exp: number;
    fp?: string;
}

const encoder = new TextEncoder();
const decoder = new TextDecoder();
const keyCache = new Map<string, Promise<CryptoKey>>();

function toBase64Url(bytes: Uint8Array): string {
    let binary = "";
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
        binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
    }
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(value: string): Uint8Array {
    const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
}

async function getKey(secret: string): Promise<CryptoKey> {
    let cached = keyCache.get(secret);
    if (!cached) {
        cached = (async () => {
            const digest = await crypto.subtle.digest("SHA-256", encoder.encode(secret));
            return crypto.subtle.importKey(
                "raw",
                digest,
                {name: "AES-GCM"},
                false,
                ["encrypt", "decrypt"]
            );
        })();
        keyCache.set(secret, cached);
        cached.catch(() => keyCache.delete(secret));
    }
    return cached;
}

export async function sealQRState(secret: string, state: QRFlowState): Promise<string> {
    const key = await getKey(secret);
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const plaintext = encoder.encode(JSON.stringify(state));
    const ciphertext = new Uint8Array(await crypto.subtle.encrypt(
        {name: "AES-GCM", iv},
        key,
        plaintext
    ));
    const combined = new Uint8Array(iv.length + ciphertext.length);
    combined.set(iv, 0);
    combined.set(ciphertext, iv.length);
    return "v1." + toBase64Url(combined);
}

export async function unsealQRState(secret: string, token: string): Promise<QRFlowState | null> {
    if (!token || !token.startsWith("v1.")) return null;
    try {
        const combined = fromBase64Url(token.slice(3));
        if (combined.length < 12 + 16) return null;
        const iv = combined.subarray(0, 12);
        const ciphertext = combined.subarray(12);
        const key = await getKey(secret);
        const plaintext = await crypto.subtle.decrypt(
            {name: "AES-GCM", iv},
            key,
            ciphertext
        );
        const parsed = JSON.parse(decoder.decode(plaintext)) as Partial<QRFlowState>;
        if (!parsed || typeof parsed.exp !== "number" || !Number.isFinite(parsed.exp)) {
            return null;
        }
        if (Date.now() > parsed.exp) return null;
        return {
            ck: typeof parsed.ck === "string" ? parsed.ck : undefined,
            t: typeof parsed.t === "string" ? parsed.t : undefined,
            exp: parsed.exp,
            fp: typeof parsed.fp === "string" ? parsed.fp : undefined,
        };
    } catch {
        return null;
    }
}

export function getQRStateSecret(c: Context): string {
    const env = (c.env ?? {}) as Record<string, unknown>;
    const explicit = typeof env.ALICLOUD2_STATE_SECRET === "string"
        ? env.ALICLOUD2_STATE_SECRET.trim()
        : "";
    if (explicit) return explicit;
    const names = [
        "MAIN_URLS",
        "alicloud_key",
        "baiduyun_ext",
        "onedrive_key",
        "cloud115_key",
        "googleui_key",
        "yandexui_key",
        "dropboxs_key",
        "quarkpan_key",
        "cloud123_key",
    ];
    const parts = names
        .map(name => typeof env[name] === "string" ? env[name] as string : "")
        .filter(Boolean);
    return ["openlist-alicloud2-qr-state-v1", ...parts].join("|");
}
