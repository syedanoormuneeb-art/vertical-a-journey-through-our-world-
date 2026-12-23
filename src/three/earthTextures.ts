import * as THREE from 'three';
import { assetPath } from '../utils/assetPath';

export interface EarthTextureBundle {
  albedoMap: THREE.Texture;
  normalMap: THREE.Texture;
  specularMap: THREE.Texture;
  nightMap: THREE.Texture;
  cloudMap: THREE.Texture;
  dispose: () => void;
}

function loadTexture(
  loader: THREE.TextureLoader,
  url: string,
  isColor: boolean
): Promise<THREE.Texture> {
  return new Promise((resolve, reject) => {
    loader.load(
      url,
      (tex) => {
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
        tex.anisotropy = 8;
        tex.needsUpdate = true;
        resolve(tex);
      },
      undefined,
      (err) => reject(err)
    );
  });
}

export async function generateEarthTextures(
  options: { highRes?: boolean; onProgress?: (pct: number) => void } = {}
): Promise<EarthTextureBundle> {
  const { onProgress } = options;
  const loader = new THREE.TextureLoader();

  onProgress?.(16);

  const sources: Array<{
    key: 'albedo' | 'normal' | 'specular' | 'night' | 'clouds';
    path: string;
    isColor: boolean;
  }> = [
    { key: 'albedo', path: assetPath('assets/earth/earth_day.jpg'), isColor: true },
    { key: 'normal', path: assetPath('assets/earth/earth_normal.jpg'), isColor: false },
    { key: 'specular', path: assetPath('assets/earth/earth_specular.jpg'), isColor: false },
    { key: 'night', path: assetPath('assets/earth/earth_night.png'), isColor: true },
    { key: 'clouds', path: assetPath('assets/earth/earth_clouds.png'), isColor: true },
  ];

  let completed = 0;
  const results = await Promise.all(
    sources.map(async (item) => {
      const tex = await loadTexture(loader, item.path, item.isColor);
      completed += 1;
      onProgress?.(16 + Math.round((completed / sources.length) * 82));
      return [item.key, tex] as const;
    })
  );

  const map = Object.fromEntries(results) as Record<
    'albedo' | 'normal' | 'specular' | 'night' | 'clouds',
    THREE.Texture
  >;

  onProgress?.(100);

  return {
    albedoMap: map.albedo,
    normalMap: map.normal,
    specularMap: map.specular,
    nightMap: map.night,
    cloudMap: map.clouds,
    dispose: () => {
      map.albedo.dispose();
      map.normal.dispose();
      map.specular.dispose();
      map.night.dispose();
      map.clouds.dispose();
    },
  };
}
