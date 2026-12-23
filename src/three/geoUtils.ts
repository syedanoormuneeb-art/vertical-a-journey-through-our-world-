import * as THREE from 'three';

/**
 * Converts geographic latitude/longitude (degrees) to a 3D point matching
 * Three.js SphereGeometry UV mapping and our equirectangular procedural textures.
 */
export function latLonToVector3(
  lat: number,
  lon: number,
  radius: number,
  target = new THREE.Vector3()
): THREE.Vector3 {
  const polar = (90 - lat) * (Math.PI / 180);
  const azimuth = (lon + 180) * (Math.PI / 180);

  const sinPolar = Math.sin(polar);
  target.set(
    -radius * sinPolar * Math.cos(azimuth),
    radius * Math.cos(polar),
    radius * sinPolar * Math.sin(azimuth)
  );
  return target;
}

export const SUN_DIRECTION = new THREE.Vector3(6.5, 2.8, 5.2).normalize();
