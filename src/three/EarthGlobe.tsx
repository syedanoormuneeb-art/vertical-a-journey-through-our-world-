import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { EarthTextureBundle } from './earthTextures';
import { SUN_DIRECTION } from './geoUtils';

export const EARTH_RADIUS = 2.24;

interface EarthGlobeProps {
  textures: EarthTextureBundle;
  reducedMotion: boolean;
  children?: React.ReactNode;
}

export function EarthGlobe({
  textures,
  reducedMotion,
  children,
}: EarthGlobeProps) {
  const earthGroupRef = useRef<THREE.Group>(null);
  const cloudsRef = useRef<THREE.Mesh>(null);

  const earthMaterial = useMemo(() => {
    const mat = new THREE.MeshStandardMaterial({
      map: textures.albedoMap,
      normalMap: textures.normalMap,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughness: 0.85,
      metalness: 0.04,
      envMapIntensity: 0.45,
    });

    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uNightMap = { value: textures.nightMap };
      shader.uniforms.uSpecularMap = { value: textures.specularMap };
      shader.uniforms.uSunDir = { value: SUN_DIRECTION };

      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
           varying vec3 vWorldNormal;
           varying vec3 vWorldPos;
           varying vec2 vEarthUv;`
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
           vEarthUv = uv;
           vWorldNormal = normalize(mat3(modelMatrix) * normal);
           vWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`
        );

      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
           uniform sampler2D uNightMap;
           uniform sampler2D uSpecularMap;
           uniform vec3 uSunDir;
           varying vec3 vWorldNormal;
           varying vec3 vWorldPos;
           varying vec2 vEarthUv;`
        )
        .replace(
          '#include <roughnessmap_fragment>',
          `#include <roughnessmap_fragment>
           float oceanGloss = texture2D(uSpecularMap, vEarthUv).r;
           roughnessFactor = mix(0.88, 0.24, oceanGloss);`
        )
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
           vec3 nrm = normalize(vWorldNormal);
           vec3 sun = normalize(uSunDir);
           float sunDot = dot(nrm, sun);
           float nightMask = smoothstep(0.14, -0.22, sunDot);
           vec3 cityLights = texture2D(uNightMap, vEarthUv).rgb * nightMask * 1.45;

           // Subtle Rayleigh limb scatter on sunlit horizon
           vec3 viewVec = normalize(cameraPosition - vWorldPos);
           float fres = pow(1.0 - max(dot(nrm, viewVec), 0.0), 3.6);
           float dayRim = smoothstep(-0.22, 0.55, sunDot);
           vec3 limbScatter = vec3(0.08, 0.62, 0.98) * fres * (0.22 + 0.78 * dayRim);

           totalEmissiveRadiance += cityLights + limbScatter;`
        );
    };

    mat.customProgramCacheKey = () => 'vertical-photoreal-earth-v2';
    return mat;
  }, [textures]);

  const atmosphereMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uSunDir: { value: SUN_DIRECTION },
        uGlowColor: { value: new THREE.Color('#38BDF8') },
        uDeepColor: { value: new THREE.Color('#1E3A8A') },
      },
      vertexShader: `
        varying vec3 vNormalWorld;
        varying vec3 vWorldPos;
        void main() {
          vNormalWorld = normalize(mat3(modelMatrix) * normal);
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uSunDir;
        uniform vec3 uGlowColor;
        uniform vec3 uDeepColor;
        varying vec3 vNormalWorld;
        varying vec3 vWorldPos;
        void main() {
          vec3 viewDir = normalize(cameraPosition - vWorldPos);
          float rim = pow(clamp(0.68 - dot(vNormalWorld, -viewDir), 0.0, 1.0), 3.4);
          float sunSide = smoothstep(-0.42, 0.75, dot(vNormalWorld, normalize(uSunDir)));
          vec3 col = mix(uDeepColor, uGlowColor, 0.35 + 0.65 * sunSide);
          float alpha = rim * (0.20 + 0.66 * sunSide);
          gl_FragColor = vec4(col, alpha);
        }
      `,
      side: THREE.BackSide,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
  }, []);

  useEffect(() => {
    return () => {
      earthMaterial.dispose();
      atmosphereMaterial.dispose();
    };
  }, [earthMaterial, atmosphereMaterial]);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    if (earthGroupRef.current) {
      earthGroupRef.current.rotation.y += dt * 0.038;
    }
    if (cloudsRef.current) {
      cloudsRef.current.rotation.y += dt * 0.014;
    }
  });

  return (
    <group rotation={[0.14, -1.15, 0.18]}>
      <group ref={earthGroupRef}>
        {/* Primary Photorealistic Earth Sphere */}
        <mesh material={earthMaterial} receiveShadow>
          <sphereGeometry args={[EARTH_RADIUS, 96, 96]} />
        </mesh>

        {/* Drifting Cloud Layer */}
        <mesh ref={cloudsRef}>
          <sphereGeometry args={[EARTH_RADIUS * 1.015, 72, 72]} />
          <meshStandardMaterial
            map={textures.cloudMap}
            transparent
            opacity={0.78}
            roughness={0.96}
            metalness={0}
            depthWrite={false}
          />
        </mesh>

        {/* Destination beacons anchored to real planetary coordinates */}
        {children}
      </group>

      {/* Thin Rayleigh Atmospheric Rim */}
      <mesh material={atmosphereMaterial} scale={1.105}>
        <sphereGeometry args={[EARTH_RADIUS, 64, 64]} />
      </mesh>
    </group>
  );
}
