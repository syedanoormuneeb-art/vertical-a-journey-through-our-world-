import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface FloatingObjectsProps {
  reducedMotion: boolean;
  planetRadius?: number;
}

/**
 * Precision orbital rings and micro-telemetry satellites surrounding Earth
 * to convey scientific orbital scale without toy-like silhouettes.
 */
export function FloatingObjects({
  reducedMotion,
  planetRadius = 2.24,
}: FloatingObjectsProps) {
  const ringARef = useRef<THREE.Group>(null);
  const ringBRef = useRef<THREE.Group>(null);
  const satARef = useRef<THREE.Group>(null);
  const satBRef = useRef<THREE.Group>(null);

  const { orbitGeoA, orbitGeoB } = useMemo(() => {
    const buildRing = (radius: number, segments = 160) => {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i < segments; i++) {
        const theta = (i / segments) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(theta) * radius, 0, Math.sin(theta) * radius));
      }
      return new THREE.BufferGeometry().setFromPoints(pts);
    };
    return {
      orbitGeoA: buildRing(planetRadius * 1.24),
      orbitGeoB: buildRing(planetRadius * 1.38),
    };
  }, [planetRadius]);

  const lineMatA = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: '#00E5FF',
        transparent: true,
        opacity: 0.16,
      }),
    []
  );

  const lineMatB = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: '#7C3AED',
        transparent: true,
        opacity: 0.14,
      }),
    []
  );

  const ringLoopA = useMemo(() => new THREE.LineLoop(orbitGeoA, lineMatA), [orbitGeoA, lineMatA]);
  const ringLoopB = useMemo(() => new THREE.LineLoop(orbitGeoB, lineMatB), [orbitGeoB, lineMatB]);

  useEffect(() => {
    return () => {
      orbitGeoA.dispose();
      orbitGeoB.dispose();
      lineMatA.dispose();
      lineMatB.dispose();
    };
  }, [orbitGeoA, orbitGeoB, lineMatA, lineMatB]);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    const rA = planetRadius * 1.24;
    const rB = planetRadius * 1.38;

    if (satARef.current) {
      const a = t * 0.24;
      satARef.current.position.set(Math.cos(a) * rA, 0, Math.sin(a) * rA);
      satARef.current.rotation.y = -a;
    }

    if (satBRef.current) {
      const b = -t * 0.16 + 2.1;
      satBRef.current.position.set(Math.cos(b) * rB, 0, Math.sin(b) * rB);
      satBRef.current.rotation.y = -b;
    }

    if (ringARef.current) {
      ringARef.current.rotation.y = t * 0.015;
    }
    if (ringBRef.current) {
      ringBRef.current.rotation.y = -t * 0.01;
    }
  });

  return (
    <group>
      {/* Low-Earth inclination orbital track */}
      <group ref={ringARef} rotation={[0.42, 0.28, -0.32]}>
        <primitive object={ringLoopA} />
        <group ref={satARef} position={[planetRadius * 1.24, 0, 0]}>
          <mesh>
            <boxGeometry args={[0.026, 0.014, 0.014]} />
            <meshStandardMaterial color="#E6F1FF" metalness={0.85} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0, 0.028]}>
            <boxGeometry args={[0.018, 0.002, 0.036]} />
            <meshStandardMaterial color="#38BDF8" metalness={0.6} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0, -0.028]}>
            <boxGeometry args={[0.018, 0.002, 0.036]} />
            <meshStandardMaterial color="#38BDF8" metalness={0.6} roughness={0.25} />
          </mesh>
        </group>
      </group>

      {/* High-inclination polar survey orbital track */}
      <group ref={ringBRef} rotation={[-1.08, -0.45, 0.22]}>
        <primitive object={ringLoopB} />
        <group ref={satBRef} position={[planetRadius * 1.38, 0, 0]}>
          <mesh>
            <octahedronGeometry args={[0.016, 0]} />
            <meshStandardMaterial
              color="#A78BFA"
              emissive="#7C3AED"
              emissiveIntensity={1.4}
              metalness={0.65}
              roughness={0.2}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
}
