export interface WebGLCapabilitiesInfo {
  available: boolean;
  isSoftwareGl: boolean;
  isMobile: boolean;
}

let cachedInfo: WebGLCapabilitiesInfo | null = null;

export function getWebGLCapabilities(): WebGLCapabilitiesInfo {
  if (cachedInfo) return cachedInfo;

  if (typeof window === 'undefined' || typeof document === 'undefined') {
    cachedInfo = { available: false, isSoftwareGl: false, isMobile: false };
    return cachedInfo;
  }

  const isMobile =
    window.innerWidth < 768 ||
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);

  try {
    const canvas = document.createElement('canvas');
    const gl =
      (canvas.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (canvas.getContext('webgl') as WebGLRenderingContext | null);

    if (!gl) {
      cachedInfo = { available: false, isSoftwareGl: false, isMobile };
      return cachedInfo;
    }

    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();

    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(
      gpu
    );

    cachedInfo = { available: true, isSoftwareGl, isMobile };
    return cachedInfo;
  } catch {
    cachedInfo = { available: false, isSoftwareGl: false, isMobile };
    return cachedInfo;
  }
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
