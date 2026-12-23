import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { latLonToVector3 } from './geoUtils';
import { EARTH_RADIUS } from './EarthGlobe';

export interface HotspotConfig {
  id: 'ocean' | 'sky' | 'core';
  title: string;
  action: string;
  metric: string;
  route: string;
  lat: number;
  lon: number;
  altitudeOffset: number;
  color: string;
}

export const HOTSPOTS: HotspotConfig[] = [
  {
    id: 'ocean',
    title: 'DEEP OCEAN',
    action: 'GO DEEP',
    metric: '0 – 10,935 m',
    route: '/ocean',
    lat: 11.3,
    lon: 142.2,
    altitudeOffset: 0.05,
    color: '#00E5FF',
  },
  {
    id: 'sky',
    title: 'SKY',
    action: 'LOOK UP',
    metric: '0 – 100 km',
    route: '/sky',
    lat: 44.0,
    lon: -42.0,
    altitudeOffset: 0.24,
    color: '#7C3AED',
  },
  {
    id: 'core',
    title: 'EARTH CORE',
    action: 'DIG DOWN',
    metric: '0 – 6,371 km',
    route: '/core',
    lat: -12.0,
    lon: 24.0,
    altitudeOffset: 0.05,
    color: '#FF6B6B',
  },
];

interface HotspotMarkerProps {
  config: HotspotConfig;
  hovered: boolean;
  reducedMotion: boolean;
  labelRefs: MutableRefObject<Record<HotspotConfig['id'], HTMLButtonElement | null>>;
  onSelect: (worldPos: THREE.Vector3, route: string) => void;
  onHoverChange: (hotspot: HotspotConfig | null) => void;
}

function HotspotMarker({
  config,
  hovered,
  reducedMotion,
  labelRefs,
  onSelect,
  onHoverChange,
}: HotspotMarkerProps) {
  const { camera, size } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const labelAnchorRef = useRef<THREE.Group>(null);
  const pulseRingRef = useRef<THREE.Mesh>(null);
  const coreMeshRef = useRef<THREE.Mesh>(null);

  const worldVec = useMemo(() => new THREE.Vector3(), []);
  const anchorWorld = useMemo(() => new THREE.Vector3(), []);
  const beaconWorld = useMemo(() => new THREE.Vector3(), []);
  const camWorld = useMemo(() => new THREE.Vector3(), []);
  const normalVec = useMemo(() => new THREE.Vector3(), []);
  const toCamVec = useMemo(() => new THREE.Vector3(), []);
  const projVec = useMemo(() => new THREE.Vector3(), []);

  const radius = EARTH_RADIUS + config.altitudeOffset;

  const { position, quaternion, surfaceHeight } = useMemo(() => {
    const pos = latLonToVector3(config.lat, config.lon, radius);
    const normal = pos.clone().normalize();
    const quat = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      normal
    );
    return {
      position: pos,
      quaternion: quat,
      surfaceHeight: config.altitudeOffset,
    };
  }, [config.lat, config.lon, config.altitudeOffset, radius]);

  useEffect(() => {
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (pulseRingRef.current) {
      const cycle = reducedMotion ? 0.3 : (t * 0.72 + config.lat * 0.04) % 1;
      const s = 1 + cycle * 1.55;
      pulseRingRef.current.scale.set(s, s, 1);
      const mat = pulseRingRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = (1 - cycle) * (hovered ? 0.92 : 0.6);
    }
    if (coreMeshRef.current) {
      const targetScale = hovered
        ? 1.5
        : 1.0 + (reducedMotion ? 0 : Math.sin(t * 2.5) * 0.12);
      coreMeshRef.current.scale.lerp(
        worldVec.set(targetScale, targetScale, targetScale),
        0.16
      );
    }

    // Project 3D anchor directly to DOM overlay badge (avoids @react-three/drei <Html> unmount race in React 19)
    const el = labelRefs.current[config.id];
    if (el && labelAnchorRef.current && groupRef.current) {
      labelAnchorRef.current.getWorldPosition(anchorWorld);
      groupRef.current.getWorldPosition(beaconWorld);
      camera.getWorldPosition(camWorld);

      normalVec.copy(beaconWorld).normalize();
      toCamVec.copy(camWorld).sub(beaconWorld).normalize();
      const facing = normalVec.dot(toCamVec);

      projVec.copy(anchorWorld).project(camera);
      const inFrustum = projVec.z >= -1 && projVec.z <= 1;
      const x = (projVec.x * 0.5 + 0.5) * size.width;
      const y = (-projVec.y * 0.5 + 0.5) * size.height;

      const opacity = !inFrustum
        ? 0
        : facing > 0.06
          ? 1
          : facing > -0.18
            ? 0.24
            : 0;

      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -100%)`;
      el.style.opacity = String(opacity);
      el.style.pointerEvents = opacity > 0.5 ? 'auto' : 'none';
    }
  });

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    onHoverChange(config);
    document.body.style.cursor = 'pointer';
  };

  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    onHoverChange(null);
    document.body.style.cursor = 'auto';
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (groupRef.current) {
      const targetWorld = new THREE.Vector3();
      groupRef.current.getWorldPosition(targetWorld);
      document.body.style.cursor = 'auto';
      onSelect(targetWorld, config.route);
    }
  };

  return (
    <group ref={groupRef} position={position} quaternion={quaternion}>
      {/* Precision tether line */}
      <mesh position={[0, -surfaceHeight * 0.5, 0]}>
        <cylinderGeometry args={[0.005, 0.005, Math.max(0.05, surfaceHeight), 8]} />
        <meshBasicMaterial color={config.color} transparent opacity={0.65} />
      </mesh>

      {/* Surface Anchor Ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
        <ringGeometry args={[0.04, 0.062, 32]} />
        <meshBasicMaterial
          color={config.color}
          side={THREE.DoubleSide}
          transparent
          opacity={0.88}
        />
      </mesh>

      {/* Expanding Pulse Ring */}
      <mesh ref={pulseRingRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]}>
        <ringGeometry args={[0.06, 0.082, 32]} />
        <meshBasicMaterial
          color={config.color}
          side={THREE.DoubleSide}
          transparent
          opacity={0.62}
          depthWrite={false}
        />
      </mesh>

      {/* Luminous Spherical Beacon */}
      <mesh ref={coreMeshRef} position={[0, 0.065, 0]}>
        <sphereGeometry args={[0.042, 18, 18]} />
        <meshStandardMaterial
          color="#FFFFFF"
          emissive={config.color}
          emissiveIntensity={hovered ? 3.2 : 2.0}
          roughness={0.15}
        />
      </mesh>

      {/* Soft Halo */}
      <mesh position={[0, 0.065, 0]}>
        <sphereGeometry args={[0.125, 16, 16]} />
        <meshBasicMaterial
          color={config.color}
          transparent
          opacity={hovered ? 0.38 : 0.16}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Hit Target */}
      <mesh
        position={[0, 0.065, 0]}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        onClick={handleClick}
      >
        <sphereGeometry args={[0.26, 12, 12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Projected DOM Anchor Point */}
      <group ref={labelAnchorRef} position={[0, 0.21, 0]} />
    </group>
  );
}

interface HotspotsProps {
  reducedMotion: boolean;
  hoveredId: HotspotConfig['id'] | null;
  labelRefs: MutableRefObject<Record<HotspotConfig['id'], HTMLButtonElement | null>>;
  onSelect: (worldPos: THREE.Vector3, route: string) => void;
  onHoverChange: (hotspot: HotspotConfig | null) => void;
}

export function Hotspots({
  reducedMotion,
  hoveredId,
  labelRefs,
  onSelect,
  onHoverChange,
}: HotspotsProps) {
  return (
    <group>
      {HOTSPOTS.map((spot) => (
        <HotspotMarker
          key={spot.id}
          config={spot}
          hovered={hoveredId === spot.id}
          reducedMotion={reducedMotion}
          labelRefs={labelRefs}
          onSelect={onSelect}
          onHoverChange={onHoverChange}
        />
      ))}
    </group>
  );
}
