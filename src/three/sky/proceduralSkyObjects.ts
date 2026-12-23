import * as THREE from 'three';
import type { SkyObjectModelType } from '../../data/skyData';

export interface ProceduralSkyObjectHandle {
  group: THREE.Group;
  update: (time: number, hoverBoost: number) => void;
  dispose: () => void;
}

function disposeGroup(group: THREE.Group) {
  const geos = new Set<THREE.BufferGeometry>();
  const mats = new Set<THREE.Material>();

  group.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const m = obj as THREE.Mesh;
      if (m.geometry) geos.add(m.geometry);
      if (Array.isArray(m.material)) {
        m.material.forEach((mat) => mats.add(mat));
      } else if (m.material) {
        mats.add(m.material);
      }
    }
  });

  geos.forEach((g) => g.dispose());
  mats.forEach((m) => m.dispose());
}

export function buildProceduralSkyObject(
  type: SkyObjectModelType,
  accentHex: string
): ProceduralSkyObjectHandle {
  const root = new THREE.Group();
  const accent = new THREE.Color(accentHex);

  let updateFn: (t: number, hover: number) => void = (t, hover) => {
    root.rotation.y = t * (0.28 + hover * 0.25);
    root.position.y = Math.sin(t * 1.3) * 0.06;
  };

  switch (type) {
    case 'hot-air-balloon': {
      const envelopePts = [
        new THREE.Vector2(0.11, -0.45),
        new THREE.Vector2(0.24, -0.26),
        new THREE.Vector2(0.45, 0.02),
        new THREE.Vector2(0.54, 0.34),
        new THREE.Vector2(0.46, 0.65),
        new THREE.Vector2(0.24, 0.86),
        new THREE.Vector2(0.0, 0.92),
      ];
      const envelope = new THREE.Mesh(
        new THREE.LatheGeometry(envelopePts, 24),
        new THREE.MeshStandardMaterial({
          color: '#FF6B6B',
          roughness: 0.62,
          metalness: 0.06,
        })
      );
      root.add(envelope);

      // Decorative latitude bands
      const goldBand = new THREE.Mesh(
        new THREE.CylinderGeometry(0.546, 0.52, 0.22, 24, 1, true),
        new THREE.MeshStandardMaterial({
          color: '#F59E0B',
          roughness: 0.55,
          side: THREE.DoubleSide,
        })
      );
      goldBand.position.y = 0.32;
      root.add(goldBand);

      const cyanBand = new THREE.Mesh(
        new THREE.CylinderGeometry(0.44, 0.49, 0.14, 24, 1, true),
        new THREE.MeshStandardMaterial({
          color: '#38BDF8',
          roughness: 0.5,
          side: THREE.DoubleSide,
        })
      );
      cyanBand.position.y = 0.62;
      root.add(cyanBand);

      // Burner flame
      const flameMat = new THREE.MeshStandardMaterial({
        color: '#FEF08A',
        emissive: '#FB923C',
        emissiveIntensity: 2.6,
        roughness: 0.2,
      });
      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.16, 12), flameMat);
      flame.position.y = -0.53;
      root.add(flame);

      // 4 suspension cables
      const cableMat = new THREE.MeshStandardMaterial({
        color: '#CBD5E1',
        roughness: 0.5,
        metalness: 0.5,
      });
      [
        [-0.09, -0.09],
        [0.09, -0.09],
        [-0.09, 0.09],
        [0.09, 0.09],
      ].forEach(([cx, cz]) => {
        const cable = new THREE.Mesh(
          new THREE.CylinderGeometry(0.008, 0.008, 0.36, 6),
          cableMat
        );
        cable.position.set(cx, -0.62, cz);
        root.add(cable);
      });

      // Wicker gondola basket
      const basket = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.2, 0.24),
        new THREE.MeshStandardMaterial({ color: '#B45309', roughness: 0.88 })
      );
      basket.position.y = -0.84;
      root.add(basket);

      root.position.y = -0.05;

      updateFn = (t, hover) => {
        root.position.y = -0.05 + Math.sin(t * 1.1) * 0.07;
        root.rotation.y = t * (0.28 + hover * 0.25);
        root.rotation.z = Math.sin(t * 0.8) * 0.05;
        const f = 1 + Math.sin(t * 8.0) * 0.14;
        flame.scale.set(1, f, 1);
        flameMat.emissiveIntensity = 2.2 + Math.sin(t * 8.0) * 0.6;
      };
      break;
    }

    case 'passenger-jet': {
      const fuselageMat = new THREE.MeshPhysicalMaterial({
        color: '#F1F5F9',
        roughness: 0.22,
        metalness: 0.35,
        clearcoat: 0.85,
      });
      const trimMat = new THREE.MeshStandardMaterial({
        color: '#0284C7',
        roughness: 0.32,
        metalness: 0.4,
      });
      const darkMetalMat = new THREE.MeshStandardMaterial({
        color: '#334155',
        roughness: 0.35,
        metalness: 0.85,
      });

      // Sleek fuselage profile (along Z axis)
      const bodyPts = [
        new THREE.Vector2(0.0, -1.05),
        new THREE.Vector2(0.07, -0.78),
        new THREE.Vector2(0.145, -0.25),
        new THREE.Vector2(0.15, 0.45),
        new THREE.Vector2(0.11, 0.78),
        new THREE.Vector2(0.04, 0.96),
        new THREE.Vector2(0.0, 1.02),
      ];
      const fuselage = new THREE.Mesh(new THREE.LatheGeometry(bodyPts, 24), fuselageMat);
      fuselage.rotation.x = Math.PI / 2;
      root.add(fuselage);

      // Cockpit dark windshield
      const cockpit = new THREE.Mesh(
        new THREE.SphereGeometry(0.105, 16, 12, 0, Math.PI, 0, Math.PI * 0.5),
        new THREE.MeshStandardMaterial({
          color: '#0F172A',
          roughness: 0.1,
          metalness: 0.7,
        })
      );
      cockpit.position.set(0, 0.05, 0.72);
      cockpit.rotation.x = -0.35;
      root.add(cockpit);

      // Swept main wings
      const wingShape = new THREE.Shape();
      wingShape.moveTo(0, 0.22);
      wingShape.lineTo(1.02, -0.32);
      wingShape.lineTo(1.02, -0.44);
      wingShape.lineTo(0, -0.18);
      wingShape.closePath();

      const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
        depth: 0.028,
        bevelEnabled: true,
        bevelThickness: 0.008,
        bevelSize: 0.008,
        bevelSegments: 2,
      });
      wingGeo.rotateX(-Math.PI / 2);

      const rightWing = new THREE.Mesh(wingGeo, fuselageMat);
      rightWing.position.set(0, -0.04, 0.06);
      root.add(rightWing);

      const leftWing = rightWing.clone();
      leftWing.scale.x = -1;
      root.add(leftWing);

      // Upturned winglets
      [-1, 1].forEach((side) => {
        const winglet = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.12, 0.11), trimMat);
        winglet.position.set(side * 1.02, 0.02, -0.31);
        winglet.rotation.z = side * -0.25;
        root.add(winglet);
      });

      // Twin under-wing turbofan engines
      const fanBlades: THREE.Mesh[] = [];
      [-0.42, 0.42].forEach((ex) => {
        const nacelle = new THREE.Mesh(
          new THREE.CylinderGeometry(0.068, 0.062, 0.28, 18),
          darkMetalMat
        );
        nacelle.rotation.x = Math.PI / 2;
        nacelle.position.set(ex, -0.11, 0.04);
        root.add(nacelle);

        const glowRing = new THREE.Mesh(
          new THREE.TorusGeometry(0.055, 0.008, 8, 20),
          new THREE.MeshBasicMaterial({ color: accent })
        );
        glowRing.position.set(ex, -0.11, 0.18);
        root.add(glowRing);

        const fan = new THREE.Mesh(
          new THREE.BoxGeometry(0.09, 0.014, 0.02),
          new THREE.MeshStandardMaterial({ color: '#E2E8F0', metalness: 0.9 })
        );
        fan.position.set(ex, -0.11, 0.16);
        root.add(fan);
        fanBlades.push(fan);
      });

      // Vertical tail fin & horizontal stabilizers
      const vFinShape = new THREE.Shape();
      vFinShape.moveTo(0, 0);
      vFinShape.lineTo(0.28, 0);
      vFinShape.lineTo(0.42, 0.34);
      vFinShape.lineTo(0.24, 0.34);
      vFinShape.closePath();

      const vFinGeo = new THREE.ExtrudeGeometry(vFinShape, {
        depth: 0.022,
        bevelEnabled: true,
        bevelSize: 0.005,
        bevelThickness: 0.005,
      });
      vFinGeo.rotateY(Math.PI / 2);
      const vFin = new THREE.Mesh(vFinGeo, trimMat);
      vFin.position.set(-0.011, 0.06, -0.68);
      root.add(vFin);

      const hStab = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.02, 0.16), fuselageMat);
      hStab.position.set(0, 0.03, -0.84);
      root.add(hStab);

      root.rotation.set(0.18, -0.65, -0.12);

      updateFn = (t, hover) => {
        root.position.y = Math.sin(t * 1.4) * 0.06;
        root.rotation.z = -0.12 + Math.sin(t * 0.9) * 0.08;
        root.rotation.y = -0.65 + Math.sin(t * 0.45) * 0.24 + hover * 0.2;
        fanBlades.forEach((f) => {
          f.rotation.z = t * 18;
        });
      };
      break;
    }

    case 'weather-balloon': {
      const balloonPts = [
        new THREE.Vector2(0.0, -0.32),
        new THREE.Vector2(0.16, -0.2),
        new THREE.Vector2(0.42, 0.05),
        new THREE.Vector2(0.52, 0.34),
        new THREE.Vector2(0.44, 0.62),
        new THREE.Vector2(0.22, 0.8),
        new THREE.Vector2(0.0, 0.85),
      ];
      const balloon = new THREE.Mesh(
        new THREE.LatheGeometry(balloonPts, 28),
        new THREE.MeshPhysicalMaterial({
          color: '#E0F2FE',
          emissive: '#0284C7',
          emissiveIntensity: 0.18,
          roughness: 0.25,
          transparent: true,
          opacity: 0.88,
          clearcoat: 0.6,
        })
      );
      root.add(balloon);

      // Recovery parachute dome mid-line
      const chute = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5),
        new THREE.MeshStandardMaterial({
          color: '#F97316',
          roughness: 0.6,
          side: THREE.DoubleSide,
        })
      );
      chute.position.y = -0.52;
      root.add(chute);

      // Suspension cord
      const cord = new THREE.Mesh(
        new THREE.CylinderGeometry(0.006, 0.006, 0.6, 6),
        new THREE.MeshStandardMaterial({ color: '#CBD5E1', roughness: 0.5 })
      );
      cord.position.y = -0.62;
      root.add(cord);

      // Radiosonde telemetry instrument package
      const sonde = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.12, 0.14),
        new THREE.MeshStandardMaterial({ color: '#F8FAFC', roughness: 0.4, metalness: 0.2 })
      );
      sonde.position.y = -0.92;
      root.add(sonde);

      // Telemetry antenna + blinking beacon
      const antenna = new THREE.Mesh(
        new THREE.CylinderGeometry(0.004, 0.004, 0.18, 6),
        new THREE.MeshStandardMaterial({ color: '#94A3B8', metalness: 0.8 })
      );
      antenna.position.set(0.04, -1.06, 0);
      root.add(antenna);

      const ledMat = new THREE.MeshStandardMaterial({
        color: accent,
        emissive: accent,
        emissiveIntensity: 2.5,
      });
      const led = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 10), ledMat);
      led.position.set(-0.05, -0.88, 0.075);
      root.add(led);

      updateFn = (t, hover) => {
        root.position.y = Math.sin(t * 1.15) * 0.08;
        root.rotation.z = Math.sin(t * 0.7) * 0.06;
        root.rotation.y = t * (0.25 + hover * 0.25);
        ledMat.emissiveIntensity = Math.sin(t * 5) > 0 ? 3.2 : 0.4;
      };
      break;
    }

    case 'satellite': {
      const goldFoilMat = new THREE.MeshPhysicalMaterial({
        color: '#F59E0B',
        roughness: 0.28,
        metalness: 0.92,
        anisotropy: 0.75,
        clearcoat: 0.4,
      });
      const solarMat = new THREE.MeshStandardMaterial({
        color: '#1D4ED8',
        emissive: '#1E3A8A',
        emissiveIntensity: 0.45,
        roughness: 0.18,
        metalness: 0.65,
      });
      const silverMat = new THREE.MeshStandardMaterial({
        color: '#CBD5E1',
        roughness: 0.25,
        metalness: 0.85,
      });

      // Hexagonal spacecraft bus wrapped in gold Kapton foil
      const bus = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.28, 0.48, 6),
        goldFoilMat
      );
      root.add(bus);

      // Parabolic high-gain dish on top
      const dishPts = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.12, 0.025),
        new THREE.Vector2(0.22, 0.09),
      ];
      const dish = new THREE.Mesh(
        new THREE.LatheGeometry(dishPts, 24),
        new THREE.MeshStandardMaterial({
          color: '#E2E8F0',
          roughness: 0.3,
          metalness: 0.7,
          side: THREE.DoubleSide,
        })
      );
      dish.position.y = 0.28;
      root.add(dish);

      const feedHorn = new THREE.Mesh(
        new THREE.CylinderGeometry(0.01, 0.016, 0.18, 8),
        silverMat
      );
      feedHorn.position.y = 0.38;
      root.add(feedHorn);

      // Optical Earth-observation lens barrel on underside
      const optics = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.13, 0.16, 16),
        new THREE.MeshStandardMaterial({ color: '#0F172A', roughness: 0.2, metalness: 0.8 })
      );
      optics.position.y = -0.3;
      root.add(optics);

      const lensGlow = new THREE.Mesh(
        new THREE.CircleGeometry(0.09, 18),
        new THREE.MeshBasicMaterial({ color: '#00E5FF', side: THREE.DoubleSide })
      );
      lensGlow.rotation.x = Math.PI / 2;
      lensGlow.position.y = -0.382;
      root.add(lensGlow);

      // Twin articulated solar array wings
      const wingPivot = new THREE.Group();
      [-1, 1].forEach((side) => {
        const boom = new THREE.Mesh(
          new THREE.CylinderGeometry(0.018, 0.018, 0.42, 8),
          silverMat
        );
        boom.rotation.z = Math.PI / 2;
        boom.position.x = side * 0.36;
        wingPivot.add(boom);

        const panel = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.02, 0.36), solarMat);
        panel.position.x = side * 0.8;
        wingPivot.add(panel);

        const frame = new THREE.Mesh(
          new THREE.BoxGeometry(0.78, 0.015, 0.38),
          silverMat
        );
        frame.position.x = side * 0.8;
        frame.position.y = -0.008;
        wingPivot.add(frame);
      });
      root.add(wingPivot);

      root.rotation.set(0.32, -0.4, 0.18);
      root.scale.setScalar(0.88);

      updateFn = (t, hover) => {
        wingPivot.rotation.x = Math.sin(t * 0.8) * 0.25;
        root.rotation.y = -0.4 + t * (0.24 + hover * 0.25);
        root.position.y = Math.sin(t * 1.1) * 0.05;
      };
      break;
    }

    case 'iss': {
      const moduleMat = new THREE.MeshStandardMaterial({
        color: '#E2E8F0',
        roughness: 0.32,
        metalness: 0.65,
      });
      const trussMat = new THREE.MeshStandardMaterial({
        color: '#94A3B8',
        roughness: 0.42,
        metalness: 0.78,
      });
      const solarWingMat = new THREE.MeshStandardMaterial({
        color: '#B45309',
        emissive: '#78350F',
        emissiveIntensity: 0.32,
        roughness: 0.22,
        metalness: 0.75,
      });
      const radiatorMat = new THREE.MeshStandardMaterial({
        color: '#F8FAFC',
        roughness: 0.28,
        metalness: 0.25,
      });

      // Integrated main truss backbone along X axis
      const truss = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.065, 0.075), trussMat);
      root.add(truss);

      // Central habitable module spine along Z axis
      const spine = new THREE.Mesh(
        new THREE.CylinderGeometry(0.085, 0.085, 0.92, 16),
        moduleMat
      );
      spine.rotation.x = Math.PI / 2;
      root.add(spine);

      // Cross laboratory modules (Columbus / Kibo)
      const crossLab = new THREE.Mesh(
        new THREE.CylinderGeometry(0.072, 0.072, 0.56, 14),
        moduleMat
      );
      crossLab.rotation.z = Math.PI / 2;
      crossLab.position.set(0, -0.02, 0.16);
      root.add(crossLab);

      // Node rings & docking sphere
      const node = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 14), trussMat);
      node.position.set(0, 0, 0.16);
      root.add(node);

      // Thermal radiator panels
      [-0.28, 0.28].forEach((rx) => {
        const rad = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.012, 0.42), radiatorMat);
        rad.position.set(rx, 0.02, -0.2);
        root.add(rad);
      });

      // 8 massive solar array wings (4 pairs on port & starboard truss)
      [-0.92, -0.7, 0.7, 0.92].forEach((sx) => {
        [-0.36, 0.36].forEach((sz) => {
          const panel = new THREE.Mesh(
            new THREE.BoxGeometry(0.15, 0.012, 0.58),
            solarWingMat
          );
          panel.position.set(sx, 0, sz);
          root.add(panel);
        });
      });

      root.rotation.set(0.45, -0.45, -0.18);
      root.scale.setScalar(0.82);

      updateFn = (t, hover) => {
        root.rotation.y = -0.45 + Math.sin(t * 0.4) * 0.35 + hover * 0.25;
        root.position.y = Math.sin(t * 0.95) * 0.05;
      };
      break;
    }
  }

  return {
    group: root,
    update: updateFn,
    dispose: () => disposeGroup(root),
  };
}
