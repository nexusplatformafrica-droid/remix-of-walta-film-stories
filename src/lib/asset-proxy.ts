// Lovable-hosted media lives under /__l5e/assets-v1/. Lovable hosting serves that path itself;
// on any other host (Cloudflare Workers/Pages, Vercel) the worker forwards it to the Lovable origin.
export const DEFAULT_ASSET_ORIGIN = 'https://id-preview--20cb0bd1-3f8c-486b-a3b5-f38a36cb4a8d.lovable.app';

export function assetProxyTarget(requestUrl: string, origin: string = DEFAULT_ASSET_ORIGIN): string | null {
  const url = new URL(requestUrl);
  if (!url.pathname.startsWith('/__l5e/assets-v1/')) return null;
  const target = new URL(origin);
  if (target.host === url.host) return null;
  return `${target.origin}${url.pathname}${url.search}`;
}
