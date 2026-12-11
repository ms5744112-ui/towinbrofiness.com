import * as THREE from 'three';
import {
  createConcreteWallTexture,
  createContactShadowTexture,
  createOakPlatformTexture,
  createRubberFloorTexture,
  createSignTexture,
  createTurfLaneTexture,
} from './textures';
import { animateExercisePose, createHumanAthlete, HumanRig } from './humanRig';
import { GymZoneId, TrainerProfile } from '../types/fitness';

export interface GymInteractable {
  mesh: THREE.Object3D;
  type: 'trainer' | 'equipment' | 'door';
  id: string;
  label: string;
  subtitle: string;
  zone: GymZoneId;
  exerciseId?: string;
  trainerId?: string;
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
}

export interface AnimatedGymActor {
  rig: HumanRig;
  trainer: TrainerProfile;
  animationKey: Parameters<typeof animateExercisePose>[1];
  baseRotationY: number;
}

export interface GymSceneBuild {
  root: THREE.Group;
  interactables: GymInteractable[];
  animatedTrainers: AnimatedGymActor[];
  heavyBagGroup: THREE.Group;
  treadmillBelts: THREE.Mesh[];
  dispose: () => void;
}

export const ZONE_CAMERA_PRESETS: Record<
  GymZoneId | 'overview',
  { label: string; pos: [number, number, number]; target: [number, number, number] }
> = {
  overview: {
    label: 'Gym Overview',
    pos: [0, 7.2, 13.5],
    target: [0, 1.3, -1.5],
  },
  calisthenics: {
    label: 'Calisthenics Zone',
    pos: [-3.2, 2.5, -0.4],
    target: [-7.5, 1.4, -5.8],
  },
  strength: {
    label: 'Strength Zone',
    pos: [2.6, 2.6, -0.2],
    target: [7.6, 1.3, -5.5],
  },
  boxing: {
    label: 'Boxing Zone',
    pos: [-2.2, 2.3, 1.8],
    target: [-7.5, 1.3, 5.8],
  },
  cardio: {
    label: 'Cardio Zone',
    pos: [2.4, 2.4, 2.0],
    target: [7.2, 1.2, 4.6],
  },
  warmup: {
    label: 'Warm-Up Zone',
    pos: [0, 2.4, 5.2],
    target: [0, 1.0, 0.5],
  },
  stretching: {
    label: 'Stretching Zone',
    pos: [4.2, 2.2, 8.6],
    target: [9.5, 0.8, 7.6],
  },
  recovery: {
    label: 'Recovery Zone',
    pos: [5.4, 2.1, 8.8],
    target: [10.4, 0.7, 7.6],
  },
};

export function buildVirtualGym(
  renderer: THREE.WebGLRenderer,
  trainers: TrainerProfile[],
  isSoftwareGl: boolean,
): GymSceneBuild {
  const root = new THREE.Group();
  const interactables: GymInteractable[] = [];
  const animatedTrainers: AnimatedGymActor[] = [];
  const treadmillBelts: THREE.Mesh[] = [];
  const disposables: { dispose: () => void }[] = [];

  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // ==================== SHARED MATERIALS ====================
  const floorTex = track(createRubberFloorTexture(renderer));
  const turfTex = track(createTurfLaneTexture(renderer));
  const oakTex = track(createOakPlatformTexture(renderer));
  const concreteTex = track(createConcreteWallTexture(renderer));
  const contactTex = track(createContactShadowTexture());

  const floorMat = track(
    new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.78,
      metalness: 0.08,
    }),
  );
  const turfMat = track(
    new THREE.MeshStandardMaterial({
      map: turfTex,
      roughness: 0.92,
      metalness: 0.02,
    }),
  );
  const concreteMat = track(
    new THREE.MeshStandardMaterial({
      map: concreteTex,
      roughness: 0.86,
      metalness: 0.05,
    }),
  );
  const blackSteelMat = track(
    new THREE.MeshStandardMaterial({
      color: '#1c1d22',
      roughness: 0.36,
      metalness: 0.78,
    }),
  );
  const chromeSteelMat = track(
    new THREE.MeshStandardMaterial({
      color: '#d4d4d8',
      roughness: 0.16,
      metalness: 0.95,
    }),
  );
  const redAccentMat = track(
    new THREE.MeshStandardMaterial({
      color: '#dc2626',
      roughness: 0.35,
      metalness: 0.25,
    }),
  );
  const leatherMat = track(
    new THREE.MeshStandardMaterial({
      color: '#18181b',
      roughness: 0.45,
      metalness: 0.12,
    }),
  );
  const redLeatherMat = track(
    new THREE.MeshStandardMaterial({
      color: '#991b1b',
      roughness: 0.42,
      metalness: 0.1,
    }),
  );
  const woodMat = track(
    new THREE.MeshStandardMaterial({
      color: '#9a6f47',
      roughness: 0.62,
      metalness: 0.04,
    }),
  );
  const mirrorMat = track(
    new THREE.MeshPhysicalMaterial({
      color: '#a1a8b3',
      metalness: 0.92,
      roughness: 0.06,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      envMapIntensity: 1.5,
    }),
  );
  const glassPartitionMat = track(
    new THREE.MeshPhysicalMaterial({
      color: '#d4e4f7',
      metalness: 0.05,
      roughness: 0.08,
      transmission: isSoftwareGl ? 0 : 0.75,
      transparent: true,
      opacity: isSoftwareGl ? 0.24 : 0.9,
      ior: 1.5,
      thickness: 0.1,
      depthWrite: false,
    }),
  );
  const contactShadowMat = track(
    new THREE.MeshBasicMaterial({
      map: contactTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
    }),
  );
  const ledStripMat = track(
    new THREE.MeshStandardMaterial({
      color: '#ffffff',
      emissive: '#f4f4f5',
      emissiveIntensity: 1.8,
      roughness: 0.2,
    }),
  );
  const redNeonMat = track(
    new THREE.MeshStandardMaterial({
      color: '#ef4444',
      emissive: '#dc2626',
      emissiveIntensity: 1.6,
      roughness: 0.25,
    }),
  );

  function addContactShadow(x: number, z: number, sx: number, sz: number) {
    const plane = new THREE.Mesh(track(new THREE.PlaneGeometry(sx, sz)), contactShadowMat);
    plane.rotation.x = -Math.PI / 2;
    plane.position.set(x, 0.006, z);
    root.add(plane);
  }

  function registerInteractable(
    obj: THREE.Object3D,
    meta: Omit<GymInteractable, 'mesh'>,
  ) {
    obj.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.layers.enable(1);
        child.userData.interactableId = meta.id;
      }
    });
    interactables.push({ mesh: obj, ...meta });
  }

  // ==================== FLOOR & ARCHITECTURE ====================
  const floor = new THREE.Mesh(track(new THREE.PlaneGeometry(28, 22)), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  root.add(floor);

  // Central Sprint & Warm-up Turf Lane (Y offset +0.015 to avoid z-fighting)
  const turfLane = new THREE.Mesh(track(new THREE.PlaneGeometry(3.0, 17.0)), turfMat);
  turfLane.rotation.x = -Math.PI / 2;
  turfLane.position.set(0, 0.015, 0.2);
  turfLane.receiveShadow = true;
  root.add(turfLane);

  // Perimeter Walls (28m x 22m, height 6.4m)
  const wallHeight = 6.4;
  const backWall = new THREE.Mesh(track(new THREE.BoxGeometry(28, wallHeight, 0.35)), concreteMat);
  backWall.position.set(0, wallHeight / 2, -11);
  backWall.receiveShadow = true;
  root.add(backWall);

  const frontWall = new THREE.Mesh(track(new THREE.BoxGeometry(28, wallHeight, 0.35)), concreteMat);
  frontWall.position.set(0, wallHeight / 2, 11);
  root.add(frontWall);

  const leftWall = new THREE.Mesh(track(new THREE.BoxGeometry(0.35, wallHeight, 22)), concreteMat);
  leftWall.position.set(-14, wallHeight / 2, 0);
  leftWall.receiveShadow = true;
  root.add(leftWall);

  const rightWall = new THREE.Mesh(track(new THREE.BoxGeometry(0.35, wallHeight, 22)), concreteMat);
  rightWall.position.set(14, wallHeight / 2, 0);
  rightWall.receiveShadow = true;
  root.add(rightWall);

  // Ceiling Structure & Exposed Steel Trusses + Linear LED Softboxes
  const ceiling = new THREE.Mesh(
    track(new THREE.PlaneGeometry(28, 22)),
    track(new THREE.MeshStandardMaterial({ color: '#0c0d10', roughness: 0.9 })),
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = wallHeight;
  root.add(ceiling);

  for (let z = -8; z <= 8; z += 4) {
    const beam = new THREE.Mesh(track(new THREE.BoxGeometry(27.6, 0.22, 0.2)), blackSteelMat);
    beam.position.set(0, wallHeight - 0.15, z);
    root.add(beam);

    // Suspended LED light bars
    for (const lx of [-7.5, 0, 7.5]) {
      const fixture = new THREE.Mesh(track(new THREE.BoxGeometry(3.2, 0.08, 0.24)), blackSteelMat);
      fixture.position.set(lx, wallHeight - 0.45, z);
      root.add(fixture);

      const strip = new THREE.Mesh(track(new THREE.BoxGeometry(3.0, 0.04, 0.16)), ledStripMat);
      strip.position.set(lx, wallHeight - 0.48, z);
      root.add(strip);
    }
  }

  // Flagship Center Brand Wall ("TOWIN BRO FITNESS")
  const mainSignTex = track(
    createSignTexture('TOWIN BRO FITNESS', 'SEGUN BAGICHA · DHAKA · VIRTUAL GYM', '#dc2626', renderer),
  );
  const mainSign = new THREE.Mesh(
    track(new THREE.PlaneGeometry(6.8, 1.7)),
    track(new THREE.MeshStandardMaterial({ map: mainSignTex, roughness: 0.4, metalness: 0.1 })),
  );
  mainSign.position.set(0, 4.1, -10.78);
  root.add(mainSign);

  // Crimson architectural wall accents
  const backGlowBar = new THREE.Mesh(track(new THREE.BoxGeometry(26, 0.06, 0.06)), redNeonMat);
  backGlowBar.position.set(0, 5.4, -10.78);
  root.add(backGlowBar);

  // ==================== WALL MIRRORS ====================
  function createWallMirror(x: number, y: number, z: number, rotY: number, width: number, height: number) {
    const group = new THREE.Group();
    group.position.set(x, y, z);
    group.rotation.y = rotY;

    const frame = new THREE.Mesh(track(new THREE.BoxGeometry(width + 0.14, height + 0.14, 0.05)), blackSteelMat);
    group.add(frame);

    const glass = new THREE.Mesh(track(new THREE.PlaneGeometry(width, height)), mirrorMat);
    glass.position.z = 0.03;
    group.add(glass);

    root.add(group);
  }

  // Mirrors along Strength right wall & Calisthenics back-left wall
  createWallMirror(13.78, 1.85, -5.5, -Math.PI / 2, 7.6, 2.7);
  createWallMirror(-8.5, 1.85, -10.78, 0, 6.2, 2.7);

  // ==================== GLASS PARTITIONS & INTERACTIVE ZONE DOORS ====================
  function createGlassZoneDivider(
    x: number,
    z: number,
    length: number,
    rotY: number,
    doorLabel: string,
    targetZone: GymZoneId,
  ) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    group.rotation.y = rotY;

    // Left glass panel
    const panelW = (length - 1.8) / 2;
    for (const side of [-1, 1]) {
      const px = side * (0.9 + panelW / 2);
      const glass = new THREE.Mesh(track(new THREE.BoxGeometry(panelW, 2.8, 0.04)), glassPartitionMat);
      glass.position.set(px, 1.4, 0);
      group.add(glass);

      const topBar = new THREE.Mesh(track(new THREE.BoxGeometry(panelW + 0.06, 0.08, 0.08)), blackSteelMat);
      topBar.position.set(px, 2.84, 0);
      group.add(topBar);

      const botBar = new THREE.Mesh(track(new THREE.BoxGeometry(panelW + 0.06, 0.08, 0.08)), blackSteelMat);
      botBar.position.set(px, 0.04, 0);
      group.add(botBar);
    }

    // Center interactive portal / glass doorway
    const doorPortal = new THREE.Group();
    const leftPost = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 2.9, 0.1)), blackSteelMat);
    leftPost.position.set(-0.9, 1.45, 0);
    doorPortal.add(leftPost);

    const rightPost = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 2.9, 0.1)), blackSteelMat);
    rightPost.position.set(0.9, 1.45, 0);
    doorPortal.add(rightPost);

    const lintel = new THREE.Mesh(track(new THREE.BoxGeometry(1.9, 0.14, 0.12)), redAccentMat);
    lintel.position.set(0, 2.9, 0);
    doorPortal.add(lintel);

    const hitPlane = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.75, 2.8, 0.18)),
      track(new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.04, color: '#dc2626', depthWrite: false })),
    );
    hitPlane.position.set(0, 1.4, 0);
    doorPortal.add(hitPlane);

    group.add(doorPortal);
    root.add(group);

    const preset = ZONE_CAMERA_PRESETS[targetZone];
    registerInteractable(doorPortal, {
      type: 'door',
      id: `door-${targetZone}`,
      label: doorLabel,
      subtitle: 'Click portal to walk into zone',
      zone: targetZone,
      cameraPos: preset.pos,
      cameraTarget: preset.target,
    });
  }

  createGlassZoneDivider(-7.5, 0.9, 9.6, 0, 'Enter Boxing Zone', 'boxing');
  createGlassZoneDivider(7.8, 0.9, 9.2, 0, 'Enter Cardio & Recovery', 'cardio');

  // ==================== 1. CALISTHENICS ZONE (BACK-LEFT) ====================
  const calSignTex = track(createSignTexture('CALISTHENICS ZONE', 'PULL-UPS · MUSCLE-UPS · HANDSTAND · PLANCHE', '#dc2626', renderer));
  const calSign = new THREE.Mesh(
    track(new THREE.PlaneGeometry(4.4, 1.1)),
    track(new THREE.MeshStandardMaterial({ map: calSignTex, roughness: 0.45 })),
  );
  calSign.position.set(-8.5, 4.3, -10.76);
  root.add(calSign);

  // Pull-Up & Muscle-Up Rig (Multi-part steel structure)
  const rigGroup = new THREE.Group();
  rigGroup.position.set(-8.5, 0, -6.2);
  const postCoords: [number, number][] = [
    [-2.2, -1.0],
    [0, -1.0],
    [2.2, -1.0],
    [-2.2, 1.0],
    [0, 1.0],
    [2.2, 1.0],
  ];
  for (const [px, pz] of postCoords) {
    const post = new THREE.Mesh(track(new THREE.BoxGeometry(0.11, 2.85, 0.11)), blackSteelMat);
    post.position.set(px, 1.425, pz);
    post.castShadow = true;
    rigGroup.add(post);

    const basePlate = new THREE.Mesh(track(new THREE.BoxGeometry(0.26, 0.03, 0.26)), redAccentMat);
    basePlate.position.set(px, 0.015, pz);
    rigGroup.add(basePlate);
  }
  // Crossbars & Pull-up Chrome Bars
  for (const bz of [-1.0, 1.0]) {
    const topBeam = new THREE.Mesh(track(new THREE.BoxGeometry(4.5, 0.09, 0.09)), blackSteelMat);
    topBeam.position.set(0, 2.82, bz);
    rigGroup.add(topBeam);
  }
  const highMuscleUpBar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.024, 0.024, 2.2, 16)), chromeSteelMat);
  highMuscleUpBar.rotation.z = Math.PI / 2;
  highMuscleUpBar.position.set(-1.1, 2.68, 0);
  rigGroup.add(highMuscleUpBar);

  const pullUpBar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.022, 0.022, 2.2, 16)), chromeSteelMat);
  pullUpBar.rotation.z = Math.PI / 2;
  pullUpBar.position.set(1.1, 2.42, 0);
  rigGroup.add(pullUpBar);

  // Gymnastic Rings suspended from rig
  for (const rx of [-1.45, -0.75]) {
    const strap = new THREE.Mesh(track(new THREE.BoxGeometry(0.03, 1.15, 0.015)), leatherMat);
    strap.position.set(rx, 2.25, 1.0);
    rigGroup.add(strap);

    const ring = new THREE.Mesh(track(new THREE.TorusGeometry(0.12, 0.018, 12, 24)), woodMat);
    ring.position.set(rx, 1.62, 1.0);
    rigGroup.add(ring);
  }

  // Vertical Human Flag Pole
  const flagPole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.032, 0.032, 2.85, 16)), chromeSteelMat);
  flagPole.position.set(2.85, 1.425, 0);
  flagPole.castShadow = true;
  rigGroup.add(flagPole);

  const flagBase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.22, 0.25, 0.06, 16)), redAccentMat);
  flagBase.position.set(2.85, 0.03, 0);
  rigGroup.add(flagBase);

  root.add(rigGroup);
  addContactShadow(-8.5, -6.2, 5.8, 2.8);
  registerInteractable(rigGroup, {
    type: 'equipment',
    id: 'eq-calisthenics-rig',
    label: 'Calisthenics Power Rig',
    subtitle: 'Pull-Ups · Muscle-Ups · Front/Back Lever · Human Flag',
    zone: 'calisthenics',
    exerciseId: 'cal-muscleup',
    cameraPos: [-5.5, 2.2, -2.5],
    cameraTarget: [-8.5, 1.5, -6.2],
  });

  // Parallel Dip Bars
  const dipGroup = new THREE.Group();
  dipGroup.position.set(-4.6, 0, -4.4);
  for (const dx of [-0.32, 0.32]) {
    const bar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.028, 0.028, 1.6, 16)), chromeSteelMat);
    bar.rotation.x = Math.PI / 2;
    bar.position.set(dx, 1.24, 0);
    dipGroup.add(bar);

    for (const dz of [-0.65, 0.65]) {
      const leg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.032, 0.032, 1.24, 12)), blackSteelMat);
      leg.position.set(dx, 0.62, dz);
      leg.castShadow = true;
      dipGroup.add(leg);
    }
    const foot = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.04, 1.65)), blackSteelMat);
    foot.position.set(dx, 0.02, 0);
    dipGroup.add(foot);
  }
  root.add(dipGroup);
  addContactShadow(-4.6, -4.4, 1.2, 1.8);
  registerInteractable(dipGroup, {
    type: 'equipment',
    id: 'eq-dip-bars',
    label: 'Parallel Dip Station',
    subtitle: 'Dips · L-Sit · Straight-Arm Support',
    zone: 'calisthenics',
    exerciseId: 'cal-dips',
    cameraPos: [-3.2, 1.9, -2.2],
    cameraTarget: [-4.6, 1.1, -4.4],
  });

  // Handstand Parallettes & Wooden Canes
  const paralletteGroup = new THREE.Group();
  paralletteGroup.position.set(-8.6, 0, -2.8);
  for (const px of [-0.28, 0.28]) {
    const handle = new THREE.Mesh(track(new THREE.CylinderGeometry(0.022, 0.022, 0.56, 14)), woodMat);
    handle.rotation.x = Math.PI / 2;
    handle.position.set(px, 0.18, 0);
    paralletteGroup.add(handle);
    for (const pz of [-0.22, 0.22]) {
      const leg = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 0.18, 0.04)), blackSteelMat);
      leg.position.set(px, 0.09, pz);
      paralletteGroup.add(leg);
    }
  }
  root.add(paralletteGroup);
  registerInteractable(paralletteGroup, {
    type: 'equipment',
    id: 'eq-parallettes',
    label: 'Handstand & Planche Parallettes',
    subtitle: 'Handstand · 90° HSPU · Planche · L-Sit',
    zone: 'calisthenics',
    exerciseId: 'cal-planche',
    cameraPos: [-6.8, 1.6, -1.0],
    cameraTarget: [-8.6, 0.4, -2.8],
  });

  // ==================== 2. STRENGTH TRAINING ZONE (BACK-RIGHT) ====================
  const strSignTex = track(createSignTexture('STRENGTH LAB', 'SQUAT RACKS · BENCH · DEADLIFT · CABLES', '#dc2626', renderer));
  const strSign = new THREE.Mesh(
    track(new THREE.PlaneGeometry(4.4, 1.1)),
    track(new THREE.MeshStandardMaterial({ map: strSignTex, roughness: 0.45 })),
  );
  strSign.position.set(8.0, 4.3, -10.76);
  root.add(strSign);

  // Helper to build a loaded Olympic Barbell
  function createBarbell(plateColor = '#dc2626', platesPerSide = 2): THREE.Group {
    const barGroup = new THREE.Group();
    const shaft = new THREE.Mesh(track(new THREE.CylinderGeometry(0.016, 0.016, 2.2, 14)), chromeSteelMat);
    shaft.rotation.z = Math.PI / 2;
    shaft.castShadow = true;
    barGroup.add(shaft);

    const plateMat = track(new THREE.MeshStandardMaterial({ color: plateColor, roughness: 0.42, metalness: 0.2 }));
    for (const side of [-1, 1]) {
      for (let i = 0; i < platesPerSide; i++) {
        const plate = new THREE.Mesh(track(new THREE.CylinderGeometry(0.225, 0.225, 0.045, 24)), i === 0 ? plateMat : leatherMat);
        plate.rotation.z = Math.PI / 2;
        plate.position.x = side * (0.76 + i * 0.06);
        plate.castShadow = true;
        barGroup.add(plate);
      }
    }
    return barGroup;
  }

  // Squat Rack
  const squatRack = new THREE.Group();
  squatRack.position.set(5.4, 0, -7.8);
  for (const rx of [-0.62, 0.62]) {
    for (const rz of [-0.55, 0.55]) {
      const post = new THREE.Mesh(track(new THREE.BoxGeometry(0.09, 2.35, 0.09)), blackSteelMat);
      post.position.set(rx, 1.175, rz);
      post.castShadow = true;
      squatRack.add(post);
    }
    const safetyArm = new THREE.Mesh(track(new THREE.BoxGeometry(0.07, 0.07, 1.1)), redAccentMat);
    safetyArm.position.set(rx, 0.78, 0);
    squatRack.add(safetyArm);
  }
  const rackTop = new THREE.Mesh(track(new THREE.BoxGeometry(1.34, 0.09, 0.09)), blackSteelMat);
  rackTop.position.set(0, 2.32, -0.55);
  squatRack.add(rackTop);
  const squatBar = createBarbell('#dc2626', 2);
  squatBar.position.set(0, 1.45, 0.52);
  squatRack.add(squatBar);

  root.add(squatRack);
  addContactShadow(5.4, -7.8, 2.2, 1.8);
  registerInteractable(squatRack, {
    type: 'equipment',
    id: 'eq-squat-rack',
    label: 'Competition Power Squat Rack',
    subtitle: 'Barbell Back Squats · Overhead Press',
    zone: 'strength',
    exerciseId: 'str-squat',
    cameraPos: [4.0, 2.0, -4.6],
    cameraTarget: [5.4, 1.2, -7.8],
  });

  // Flat Bench Press Station
  const benchGroup = new THREE.Group();
  benchGroup.position.set(9.4, 0, -7.4);
  const benchPad = new THREE.Mesh(track(new THREE.BoxGeometry(0.34, 0.1, 1.25)), leatherMat);
  benchPad.position.set(0, 0.45, 0.25);
  benchPad.castShadow = true;
  benchGroup.add(benchPad);

  const benchFrame = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 0.38, 1.1)), blackSteelMat);
  benchFrame.position.set(0, 0.22, 0.25);
  benchGroup.add(benchFrame);

  for (const ux of [-0.58, 0.58]) {
    const upright = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 1.25, 0.08)), blackSteelMat);
    upright.position.set(ux, 0.625, -0.35);
    upright.castShadow = true;
    benchGroup.add(upright);
  }
  const benchBar = createBarbell('#dc2626', 2);
  benchBar.position.set(0, 1.04, -0.35);
  benchGroup.add(benchBar);

  root.add(benchGroup);
  addContactShadow(9.4, -7.4, 2.4, 2.0);
  registerInteractable(benchGroup, {
    type: 'equipment',
    id: 'eq-bench-press',
    label: 'Olympic Bench Press Station',
    subtitle: 'Bench Press · Chest Power',
    zone: 'strength',
    exerciseId: 'str-bench-press',
    cameraPos: [7.6, 1.9, -4.6],
    cameraTarget: [9.4, 0.9, -7.4],
  });

  // Oak Deadlift Platform
  const deadliftGroup = new THREE.Group();
  deadliftGroup.position.set(6.2, 0, -4.0);
  const platformDeck = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.6, 0.06, 2.0)),
    track(new THREE.MeshStandardMaterial({ map: oakTex, roughness: 0.55 })),
  );
  platformDeck.position.y = 0.03;
  platformDeck.receiveShadow = true;
  deadliftGroup.add(platformDeck);

  const deadliftBar = createBarbell('#dc2626', 3);
  deadliftBar.position.set(0, 0.28, 0);
  deadliftGroup.add(deadliftBar);

  root.add(deadliftGroup);
  registerInteractable(deadliftGroup, {
    type: 'equipment',
    id: 'eq-deadlift-platform',
    label: 'Olympic Oak Deadlift Platform',
    subtitle: 'Deadlifts · Posterior Chain Power',
    zone: 'strength',
    exerciseId: 'str-deadlift',
    cameraPos: [4.2, 1.7, -1.8],
    cameraTarget: [6.2, 0.4, -4.0],
  });

  // Tiered Dumbbell Rack (along mirror wall)
  const dbRack = new THREE.Group();
  dbRack.position.set(12.6, 0, -5.5);
  const rackFrame = new THREE.Mesh(track(new THREE.BoxGeometry(0.65, 0.85, 3.8)), blackSteelMat);
  rackFrame.position.y = 0.425;
  rackFrame.castShadow = true;
  dbRack.add(rackFrame);

  for (let i = 0; i < 8; i++) {
    const zOff = -1.55 + i * 0.44;
    const radius = 0.055 + i * 0.005;
    for (const tierY of [0.58, 0.9]) {
      const handle = new THREE.Mesh(track(new THREE.CylinderGeometry(0.016, 0.016, 0.28, 10)), chromeSteelMat);
      handle.rotation.z = Math.PI / 2;
      handle.position.set(tierY === 0.9 ? -0.08 : 0.1, tierY, zOff);
      dbRack.add(handle);

      for (const s of [-0.14, 0.14]) {
        const bell = new THREE.Mesh(track(new THREE.CylinderGeometry(radius, radius, 0.08, 6)), leatherMat);
        bell.rotation.z = Math.PI / 2;
        bell.position.set((tierY === 0.9 ? -0.08 : 0.1) + s, tierY, zOff);
        dbRack.add(bell);
      }
    }
  }
  root.add(dbRack);
  registerInteractable(dbRack, {
    type: 'equipment',
    id: 'eq-dumbbell-rack',
    label: 'Pro Hex Dumbbell Rack',
    subtitle: 'Dumbbell Training · Arms & Shoulders',
    zone: 'strength',
    exerciseId: 'str-dumbbell',
    cameraPos: [9.8, 1.8, -5.5],
    cameraTarget: [12.6, 0.8, -5.5],
  });

  // Dual-Pulley Cable Machine
  const cableMachine = new THREE.Group();
  cableMachine.position.set(11.4, 0, -1.8);
  for (const cx of [-1.05, 1.05]) {
    const tower = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 2.3, 0.45)), blackSteelMat);
    tower.position.set(cx, 1.15, 0);
    tower.castShadow = true;
    cableMachine.add(tower);

    const stack = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 1.45, 0.3)), redAccentMat);
    stack.position.set(cx, 0.85, 0.08);
    cableMachine.add(stack);
  }
  const bridge = new THREE.Mesh(track(new THREE.BoxGeometry(2.3, 0.12, 0.25)), blackSteelMat);
  bridge.position.set(0, 2.26, 0);
  cableMachine.add(bridge);

  root.add(cableMachine);
  addContactShadow(11.4, -1.8, 2.8, 1.2);
  registerInteractable(cableMachine, {
    type: 'equipment',
    id: 'eq-cable-machine',
    label: 'Dual Functional Cable Tower',
    subtitle: 'Chest Fly · Lat Pulldown · Triceps & Biceps',
    zone: 'strength',
    exerciseId: 'str-chest',
    cameraPos: [8.4, 1.9, -1.2],
    cameraTarget: [11.4, 1.2, -1.8],
  });

  // ==================== 3. BOXING ZONE (FRONT-LEFT) ====================
  const boxSignTex = track(createSignTexture('COMBAT BOXING', 'HEAVY BAGS · FOOTWORK · RING · SPEED BAG', '#dc2626', renderer));
  const boxSign = new THREE.Mesh(
    track(new THREE.PlaneGeometry(4.2, 1.05)),
    track(new THREE.MeshStandardMaterial({ map: boxSignTex, roughness: 0.45 })),
  );
  boxSign.position.set(-13.78, 3.8, 5.8);
  boxSign.rotation.y = Math.PI / 2;
  root.add(boxSign);

  // Heavy Bag Frame + Swaying Leather Punching Bag
  const bagFrame = new THREE.Group();
  bagFrame.position.set(-6.4, 0, 4.6);
  const bagUpright = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 2.85, 0.14)), blackSteelMat);
  bagUpright.position.set(-0.9, 1.425, 0);
  bagUpright.castShadow = true;
  bagFrame.add(bagUpright);

  const bagArm = new THREE.Mesh(track(new THREE.BoxGeometry(1.2, 0.1, 0.1)), blackSteelMat);
  bagArm.position.set(-0.35, 2.8, 0);
  bagFrame.add(bagArm);

  const heavyBagGroup = new THREE.Group();
  heavyBagGroup.position.set(0.18, 2.75, 0);
  const chain = new THREE.Mesh(track(new THREE.CylinderGeometry(0.015, 0.015, 0.45, 8)), chromeSteelMat);
  chain.position.y = -0.22;
  heavyBagGroup.add(chain);

  const bagBody = new THREE.Mesh(track(new THREE.CylinderGeometry(0.22, 0.22, 1.35, 20)), redLeatherMat);
  bagBody.position.y = -1.12;
  bagBody.castShadow = true;
  heavyBagGroup.add(bagBody);

  const bagCollar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.225, 0.225, 0.16, 20)), leatherMat);
  bagCollar.position.y = -0.58;
  heavyBagGroup.add(bagCollar);

  bagFrame.add(heavyBagGroup);
  root.add(bagFrame);
  addContactShadow(-6.2, 4.6, 1.2, 1.2);
  registerInteractable(bagFrame, {
    type: 'equipment',
    id: 'eq-heavy-bag',
    label: 'Heavy Leather Punching Bag',
    subtitle: 'Boxing Combos · Power Strikes',
    zone: 'boxing',
    exerciseId: 'box-combo',
    cameraPos: [-3.4, 1.8, 3.2],
    cameraTarget: [-6.4, 1.3, 4.6],
  });

  // Boxing Ring Canvas Platform
  const ringGroup = new THREE.Group();
  ringGroup.position.set(-9.8, 0, 7.2);
  const ringDeck = new THREE.Mesh(
    track(new THREE.BoxGeometry(4.4, 0.35, 4.4)),
    track(new THREE.MeshStandardMaterial({ color: '#1f2937', roughness: 0.72 })),
  );
  ringDeck.position.y = 0.175;
  ringDeck.receiveShadow = true;
  ringGroup.add(ringDeck);

  for (const cx of [-2.05, 2.05]) {
    for (const cz of [-2.05, 2.05]) {
      const cornerPost = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.06, 0.06, 1.45, 12)),
        cx < 0 && cz > 0 ? redAccentMat : blackSteelMat,
      );
      cornerPost.position.set(cx, 0.9, cz);
      ringGroup.add(cornerPost);
    }
  }
  for (const ry of [0.65, 1.0, 1.35]) {
    for (const side of [-1, 1]) {
      const ropeX = new THREE.Mesh(track(new THREE.CylinderGeometry(0.015, 0.015, 4.1, 8)), ry === 1.35 ? redAccentMat : chromeSteelMat);
      ropeX.rotation.z = Math.PI / 2;
      ropeX.position.set(0, ry, side * 2.05);
      ringGroup.add(ropeX);

      const ropeZ = new THREE.Mesh(track(new THREE.CylinderGeometry(0.015, 0.015, 4.1, 8)), ry === 1.35 ? redAccentMat : chromeSteelMat);
      ropeZ.rotation.x = Math.PI / 2;
      ropeZ.position.set(side * 2.05, ry, 0);
      ringGroup.add(ropeZ);
    }
  }
  root.add(ringGroup);
  registerInteractable(ringGroup, {
    type: 'equipment',
    id: 'eq-boxing-ring',
    label: 'Championship Boxing Ring',
    subtitle: 'Footwork · Slip Drills · Conditioning',
    zone: 'boxing',
    exerciseId: 'box-footwork',
    cameraPos: [-5.5, 2.3, 6.8],
    cameraTarget: [-9.8, 1.1, 7.2],
  });

  // ==================== 4. CARDIO, STRETCHING & RECOVERY ZONES (FRONT-RIGHT) ====================
  const cardSignTex = track(createSignTexture('CARDIO & RECOVERY', 'TREADMILLS · STRETCHING · RECOVERY', '#dc2626', renderer));
  const cardSign = new THREE.Mesh(
    track(new THREE.PlaneGeometry(4.2, 1.05)),
    track(new THREE.MeshStandardMaterial({ map: cardSignTex, roughness: 0.45 })),
  );
  cardSign.position.set(13.78, 3.8, 5.8);
  cardSign.rotation.y = -Math.PI / 2;
  root.add(cardSign);

  // 3 Commercial Treadmills
  const treadmillCluster = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const tm = new THREE.Group();
    tm.position.set(5.4 + i * 1.55, 0, 4.2);
    tm.rotation.y = Math.PI;

    const base = new THREE.Mesh(track(new THREE.BoxGeometry(0.92, 0.16, 2.05)), blackSteelMat);
    base.position.y = 0.08;
    base.castShadow = true;
    tm.add(base);

    const belt = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.68, 0.02, 1.65)),
      track(new THREE.MeshStandardMaterial({ color: '#09090b', roughness: 0.85 })),
    );
    belt.position.set(0, 0.17, -0.1);
    tm.add(belt);
    treadmillBelts.push(belt);

    for (const sx of [-0.4, 0.4]) {
      const upright = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 1.25, 0.1)), blackSteelMat);
      upright.position.set(sx, 0.72, 0.72);
      upright.rotation.x = -0.18;
      tm.add(upright);
    }

    const consoleBox = new THREE.Mesh(track(new THREE.BoxGeometry(0.86, 0.34, 0.24)), blackSteelMat);
    consoleBox.position.set(0, 1.32, 0.62);
    consoleBox.rotation.x = -0.45;
    tm.add(consoleBox);

    const screen = new THREE.Mesh(
      track(new THREE.PlaneGeometry(0.56, 0.22)),
      track(new THREE.MeshStandardMaterial({ color: '#111827', emissive: '#991b1b', emissiveIntensity: 0.55 })),
    );
    screen.position.set(0, 1.34, 0.51);
    screen.rotation.x = -0.45;
    tm.add(screen);

    treadmillCluster.add(tm);
    addContactShadow(5.4 + i * 1.55, 4.2, 1.1, 2.2);
  }
  root.add(treadmillCluster);
  registerInteractable(treadmillCluster, {
    type: 'equipment',
    id: 'eq-treadmills',
    label: 'Commercial Sprint Treadmills',
    subtitle: 'HIIT Intervals · Zone 2 Endurance',
    zone: 'cardio',
    exerciseId: 'car-treadmill',
    cameraPos: [4.2, 2.0, 7.6],
    cameraTarget: [7.0, 1.0, 4.2],
  });

  // Stretching & Recovery Mats + Foam Rollers
  const recoveryGroup = new THREE.Group();
  recoveryGroup.position.set(9.6, 0, 8.2);
  for (let m = 0; m < 3; m++) {
    const mat = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.85, 0.03, 1.9)),
      track(new THREE.MeshStandardMaterial({ color: m === 1 ? '#7f1d1d' : '#27272a', roughness: 0.82 })),
    );
    mat.position.set(-1.1 + m * 1.1, 0.015, 0);
    mat.receiveShadow = true;
    recoveryGroup.add(mat);

    const roller = new THREE.Mesh(track(new THREE.CylinderGeometry(0.075, 0.075, 0.42, 16)), redAccentMat);
    roller.rotation.z = Math.PI / 2;
    roller.position.set(-1.1 + m * 1.1, 0.1, 0.55);
    recoveryGroup.add(roller);
  }
  root.add(recoveryGroup);
  registerInteractable(recoveryGroup, {
    type: 'equipment',
    id: 'eq-recovery-zone',
    label: 'Stretching & Recovery Zone',
    subtitle: 'Mobility Flow · Foam Rolling · Breathwork',
    zone: 'recovery',
    exerciseId: 'mob-recovery',
    cameraPos: [6.4, 1.9, 8.6],
    cameraTarget: [9.6, 0.4, 8.2],
  });

  // Warm-Up Kettlebell & Plyo Box Station (Center Turf)
  const warmupGroup = new THREE.Group();
  warmupGroup.position.set(0, 0, 2.5);
  const plyoBox = new THREE.Mesh(track(new THREE.BoxGeometry(0.6, 0.5, 0.5)), woodMat);
  plyoBox.position.set(-0.6, 0.25, 0);
  plyoBox.castShadow = true;
  warmupGroup.add(plyoBox);

  for (let k = 0; k < 3; k++) {
    const kb = new THREE.Mesh(track(new THREE.SphereGeometry(0.11 + k * 0.015, 14, 14)), blackSteelMat);
    kb.position.set(0.4 + k * 0.3, 0.12 + k * 0.015, 0);
    kb.castShadow = true;
    warmupGroup.add(kb);
  }
  root.add(warmupGroup);
  registerInteractable(warmupGroup, {
    type: 'equipment',
    id: 'eq-warmup-zone',
    label: 'Turf Warm-Up Station',
    subtitle: 'Dynamic Joint Prep · Activation',
    zone: 'warmup',
    exerciseId: 'mob-warmup',
    cameraPos: [0, 1.9, 5.4],
    cameraTarget: [0, 0.6, 2.5],
  });

  // ==================== 5. REALISTIC 3D HUMAN AI TRAINERS ====================
  const trainerAnimationMap: Record<string, Parameters<typeof animateExercisePose>[1]> = {
    'trainer-tariq': 'pullup',
    'trainer-rashed': 'squat',
    'trainer-farhan': 'boxing_combo',
    'trainer-nadia': 'warmup_prep',
  };

  for (const trainer of trainers) {
    const rig = createHumanAthlete({
      shirtColor: trainer.attireColor,
      shortsColor: '#09090b',
      accentColor: trainer.accentColor,
      withBoxingGloves: trainer.zone === 'boxing',
      scale: 1.03,
    });

    rig.root.position.set(trainer.position3D[0], 0, trainer.position3D[2]);
    rig.root.rotation.y = trainer.rotationY;

    // Grounded subtle ring marker under trainer
    const ringMarker = new THREE.Mesh(
      track(new THREE.RingGeometry(0.45, 0.52, 32)),
      track(new THREE.MeshBasicMaterial({ color: '#dc2626', side: THREE.DoubleSide, transparent: true, opacity: 0.7 })),
    );
    ringMarker.rotation.x = -Math.PI / 2;
    ringMarker.position.y = 0.012;
    rig.root.add(ringMarker);

    root.add(rig.root);
    addContactShadow(trainer.position3D[0], trainer.position3D[2], 1.1, 1.1);

    animatedTrainers.push({
      rig,
      trainer,
      animationKey: trainerAnimationMap[trainer.id] ?? 'warmup_prep',
      baseRotationY: trainer.rotationY,
    });

    registerInteractable(rig.root, {
      type: 'trainer',
      id: trainer.id,
      label: trainer.name,
      subtitle: trainer.title,
      zone: trainer.zone,
      trainerId: trainer.id,
      cameraPos: [
        trainer.position3D[0] + Math.sin(trainer.rotationY) * 2.7,
        1.75,
        trainer.position3D[2] + Math.cos(trainer.rotationY) * 2.7,
      ],
      cameraTarget: [trainer.position3D[0], 1.25, trainer.position3D[2]],
    });
  }

  // ==================== 6. STUDIO GYM LIGHTING RIG ====================
  const hemiLight = new THREE.HemisphereLight('#cbd5e1', '#18181b', 0.85);
  hemiLight.position.set(0, 12, 0);
  root.add(hemiLight);

  const keyLight = new THREE.DirectionalLight('#fff7ed', 1.65);
  keyLight.position.set(6, 11, 8);
  if (!isSoftwareGl) {
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 36;
    keyLight.shadow.camera.left = -15;
    keyLight.shadow.camera.right = 15;
    keyLight.shadow.camera.top = 15;
    keyLight.shadow.camera.bottom = -15;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
  }
  root.add(keyLight);

  const rimLight = new THREE.DirectionalLight('#e2e8f0', 0.75);
  rimLight.position.set(-10, 7, -10);
  root.add(rimLight);

  // Zone practical ceiling spotlights (no shadows for high FPS)
  const zoneLightCoords: [number, number, number, string][] = [
    [-7.5, 5.2, -5.5, '#f8fafc'],
    [7.5, 5.2, -5.5, '#f8fafc'],
    [-7.5, 5.2, 5.5, '#fee2e2'],
    [7.5, 5.2, 5.5, '#f8fafc'],
  ];
  for (const [lx, ly, lz, color] of zoneLightCoords) {
    const pt = new THREE.PointLight(color, 18, 16, 1.6);
    pt.position.set(lx, ly, lz);
    root.add(pt);
  }

  return {
    root,
    interactables,
    animatedTrainers,
    heavyBagGroup,
    treadmillBelts,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
