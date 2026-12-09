import { describe, expect, it } from 'vitest';
import { assetProxyTarget, DEFAULT_ASSET_ORIGIN } from '@/lib/asset-proxy';

describe('asset proxy for external hosting', () => {
  it('forwards hosted media paths to the Lovable origin', () => {
    expect(assetProxyTarget('https://walta.pages.dev/__l5e/assets-v1/abc/photo.jpg')).toBe(`${DEFAULT_ASSET_ORIGIN}/__l5e/assets-v1/abc/photo.jpg`);
  });
  it('leaves normal pages alone', () => {
    expect(assetProxyTarget('https://walta.pages.dev/gallery')).toBeNull();
  });
  it('never loops back to the origin itself', () => {
    expect(assetProxyTarget(`${DEFAULT_ASSET_ORIGIN}/__l5e/assets-v1/abc/photo.jpg`)).toBeNull();
  });
});
