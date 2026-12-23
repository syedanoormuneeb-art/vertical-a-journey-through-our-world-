/**
 * Resolves a static file inside `/public` using Vite's `BASE_URL`
 * so assets work reliably on both root deployments and subpath hosts.
 */
export function assetPath(relativePath: string): string {
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}${relativePath.replace(/^\/+/, '')}`;
}
