import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

export interface BurstRequest {
  id: number;
  point: THREE.Vector3;
  normal: THREE.Vector3;
  color: string;
}

interface ActiveBurst {
  id: number;
  age: number;
  duration: number;
  ringMesh: THREE.Mesh;
  ringGeo: THREE.RingGeometry;
  ringMat: THREE.MeshBasicMaterial;
  points: THREE.Points;
  pointsGeo: THREE.BufferGeometry;
  pointsMat: THREE.PointsMaterial;
  velocities: Float32Array;
  basePositions: Float32Array;
}

interface ClickBurstManagerProps {
  requests: BurstRequest[];
  onBurstFinished: (id: number) => void;
  reducedMotion: boolean;
}

export function ClickBurstManager({
  requests,
  onBurstFinished,
  reducedMotion,
}: ClickBurstManagerProps) {
  const { scene } = useThree();
  const activeRef = useRef<Map<number, ActiveBurst>>(new Map());
  const spawnedIdsRef = useRef<Set<number>>(new Set());

  useEffect(() => {
    for (const req of requests) {
      if (spawnedIdsRef.current.has(req.id)) continue;
      spawnedIdsRef.current.add(req.id);

      const quat = new THREE.Quaternion().setFromUnitVectors(
        new THREE.Vector3(0, 0, 1),
        req.normal.clone().normalize()
      );

      // Expanding ripple ring
      const ringGeo = new THREE.RingGeometry(0.06, 0.085, 36);
      const ringMat = new THREE.MeshBasicMaterial({
        color: req.color,
        transparent: true,
        opacity: 0.9,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.position.copy(req.point);
      ringMesh.quaternion.copy(quat);
      scene.add(ringMesh);

      // Particle burst
      const particleCount = reducedMotion ? 10 : 28;
      const positions = new Float32Array(particleCount * 3);
      const basePositions = new Float32Array(particleCount * 3);
      const velocities = new Float32Array(particleCount * 3);

      for (let i = 0; i < particleCount; i++) {
        positions[i * 3] = req.point.x;
        positions[i * 3 + 1] = req.point.y;
        positions[i * 3 + 2] = req.point.z;

        basePositions[i * 3] = req.point.x;
        basePositions[i * 3 + 1] = req.point.y;
        basePositions[i * 3 + 2] = req.point.z;

        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const speed = 0.65 + Math.random() * 1.1;

        velocities[i * 3] = Math.sin(phi) * Math.cos(theta) * speed;
        velocities[i * 3 + 1] = Math.sin(phi) * Math.sin(theta) * speed;
        velocities[i * 3 + 2] = Math.cos(phi) * speed;
      }

      const pointsGeo = new THREE.BufferGeometry();
      pointsGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

      const pointsMat = new THREE.PointsMaterial({
        color: req.color,
        size: 0.055,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        sizeAttenuation: true,
      });

      const points = new THREE.Points(pointsGeo, pointsMat);
      scene.add(points);

      activeRef.current.set(req.id, {
        id: req.id,
        age: 0,
        duration: reducedMotion ? 0.55 : 0.95,
        ringMesh,
        ringGeo,
        ringMat,
        points,
        pointsGeo,
        pointsMat,
        velocities,
        basePositions,
      });
    }
  }, [requests, scene, reducedMotion]);

  // Cleanup all bursts if component unmounts
  useEffect(() => {
    const activeMap = activeRef.current;
    return () => {
      activeMap.forEach((burst) => {
        scene.remove(burst.ringMesh);
        scene.remove(burst.points);
        burst.ringGeo.dispose();
        burst.ringMat.dispose();
        burst.pointsGeo.dispose();
        burst.pointsMat.dispose();
      });
      activeMap.clear();
    };
  }, [scene]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const finishedIds: number[] = [];

    activeRef.current.forEach((burst, id) => {
      burst.age += dt;
      const progress = Math.min(burst.age / burst.duration, 1);

      // Ease-out expansion for ripple ring
      const eased = 1 - Math.pow(1 - progress, 3);
      const ringScale = 1 + eased * 6.5;
      burst.ringMesh.scale.set(ringScale, ringScale, 1);
      burst.ringMat.opacity = (1 - progress) * 0.85;

      // Particle drift and fade
      const posAttr = burst.pointsGeo.getAttribute(
        'position'
      ) as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      const drag = 1 - progress * 0.35;
      for (let i = 0; i < arr.length; i += 3) {
        arr[i] = burst.basePositions[i] + burst.velocities[i] * burst.age * drag;
        arr[i + 1] =
          burst.basePositions[i + 1] +
          burst.velocities[i + 1] * burst.age * drag;
        arr[i + 2] =
          burst.basePositions[i + 2] +
          burst.velocities[i + 2] * burst.age * drag;
      }
      posAttr.needsUpdate = true;
      burst.pointsMat.opacity = (1 - progress) * 0.95;

      if (progress >= 1) {
        finishedIds.push(id);
      }
    });

    for (const id of finishedIds) {
      const burst = activeRef.current.get(id);
      if (burst) {
        scene.remove(burst.ringMesh);
        scene.remove(burst.points);
        burst.ringGeo.dispose();
        burst.ringMat.dispose();
        burst.pointsGeo.dispose();
        burst.pointsMat.dispose();
        activeRef.current.delete(id);
      }
      onBurstFinished(id);
    }
  });

  return null;
}
