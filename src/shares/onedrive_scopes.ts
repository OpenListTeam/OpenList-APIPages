export const DEFAULT_ONEDRIVE_SCOPES = 'offline_access Files.ReadWrite';

export function resolveOneDriveScopes(envScopes?: string, allFiles?: boolean): string {
    const baseScopes = (envScopes || '').trim() || DEFAULT_ONEDRIVE_SCOPES;
    if (!allFiles) {
        return baseScopes;
    }

    const tokens = baseScopes.split(/\s+/).filter(Boolean);
    if (tokens.includes('Files.ReadWrite')) {
        const upgraded = tokens.map(token => token === 'Files.ReadWrite' ? 'Files.ReadWrite.All' : token);
        return Array.from(new Set(upgraded)).join(' ');
    }
    if (!tokens.includes('Files.ReadWrite.All')) {
        return [...tokens, 'Files.ReadWrite.All'].join(' ');
    }
    return tokens.join(' ');
}
