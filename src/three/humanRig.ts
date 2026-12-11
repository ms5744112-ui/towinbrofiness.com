import * as THREE from 'three';
import { ExerciseAnimationKey } from '../types/fitness';

export interface HumanRig {
  root: THREE.Group;
  pelvis: THREE.Group;
  torso: THREE.Group;
  chest: THREE.Group;
  neck: THREE.Group;
  head: THREE.Group;
  leftShoulder: THREE.Group;
  leftElbow: THREE.Group;
  rightShoulder: THREE.Group;
  rightElbow: THREE.Group;
  leftHip: THREE.Group;
  leftKnee: THREE.Group;
  rightHip: THREE.Group;
  rightKnee: THREE.Group;
}

export interface HumanRigOptions {
  shirtColor?: string;
  shortsColor?: string;
  skinTone?: string;
  accentColor?: string;
  scale?: number;
  withBoxingGloves?: boolean;
}

export function createHumanAthlete(options: HumanRigOptions = {}): HumanRig {
  const {
    shirtColor = '#18181b',
    shortsColor = '#09090b',
    skinTone = '#b98360',
    accentColor = '#dc2626',
    scale = 1,
    withBoxingGloves = false,
  } = options;

  const root = new THREE.Group();
  root.scale.setScalar(scale);

  const skinMat = new THREE.MeshStandardMaterial({
    color: skinTone,
    roughness: 0.52,
    metalness: 0.04,
  });
  const shirtMat = new THREE.MeshStandardMaterial({
    color: shirtColor,
    roughness: 0.65,
    metalness: 0.08,
  });
  const shortsMat = new THREE.MeshStandardMaterial({
    color: shortsColor,
    roughness: 0.72,
    metalness: 0.05,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    roughness: 0.38,
    metalness: 0.2,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: '#141416',
    roughness: 0.85,
    metalness: 0.02,
  });
  const shoeMat = new THREE.MeshStandardMaterial({
    color: '#e4e4e7',
    roughness: 0.48,
    metalness: 0.1,
  });

  // Pelvis (centered at hip height ~0.94m)
  const pelvis = new THREE.Group();
  pelvis.position.set(0, 0.94, 0);
  root.add(pelvis);

  const pelvisMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.135, 0.16, 16), shortsMat);
  pelvisMesh.scale.set(1.15, 1, 0.82);
  pelvisMesh.castShadow = true;
  pelvis.add(pelvisMesh);

  // Waistband accent
  const beltMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.148, 0.148, 0.03, 16), accentMat);
  beltMesh.scale.set(1.15, 1, 0.83);
  beltMesh.position.y = 0.07;
  pelvis.add(beltMesh);

  // Torso (waist + abs)
  const torso = new THREE.Group();
  torso.position.set(0, 0.08, 0);
  pelvis.add(torso);

  const waistMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.136, 0.22, 16), shirtMat);
  waistMesh.scale.set(1.12, 1, 0.78);
  waistMesh.position.y = 0.11;
  waistMesh.castShadow = true;
  torso.add(waistMesh);

  // Chest / Upper Torso (V-taper athletic ribcage & pectorals)
  const chest = new THREE.Group();
  chest.position.set(0, 0.22, 0);
  torso.add(chest);

  const chestMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.156, 0.25, 18), shirtMat);
  chestMesh.scale.set(1.18, 1, 0.76);
  chestMesh.position.y = 0.12;
  chestMesh.castShadow = true;
  chest.add(chestMesh);

  // Sculpted pectoral blocks
  const pecGeo = new THREE.BoxGeometry(0.15, 0.11, 0.07);
  const leftPec = new THREE.Mesh(pecGeo, shirtMat);
  leftPec.position.set(-0.085, 0.14, 0.11);
  leftPec.rotation.z = -0.06;
  chest.add(leftPec);

  const rightPec = new THREE.Mesh(pecGeo, shirtMat);
  rightPec.position.set(0.085, 0.14, 0.11);
  rightPec.rotation.z = 0.06;
  chest.add(rightPec);

  // Subtle crimson athletic chest stripe
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.018, 0.012), accentMat);
  stripe.position.set(0, 0.18, 0.145);
  chest.add(stripe);

  // Neck & Traps
  const neck = new THREE.Group();
  neck.position.set(0, 0.25, 0);
  chest.add(neck);

  const trapMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.14, 0.07, 14), skinMat);
  trapMesh.scale.set(1.3, 1, 0.85);
  trapMesh.position.y = 0.02;
  neck.add(trapMesh);

  const neckMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.064, 0.1, 14), skinMat);
  neckMesh.position.y = 0.07;
  neckMesh.castShadow = true;
  neck.add(neckMesh);

  // Head
  const head = new THREE.Group();
  head.position.set(0, 0.12, 0);
  neck.add(head);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.102, 20, 18), skinMat);
  cranium.scale.set(0.9, 1.08, 0.98);
  cranium.position.y = 0.09;
  cranium.castShadow = true;
  head.add(cranium);

  // Jawline & nose bridge for realistic silhouette
  const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.07, 0.11), skinMat);
  jaw.position.set(0, 0.04, 0.025);
  head.add(jaw);

  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.036, 0.032), skinMat);
  nose.position.set(0, 0.082, 0.098);
  head.add(nose);

  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.105, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
  hairCap.scale.set(0.92, 1.02, 1.0);
  hairCap.position.set(0, 0.105, -0.01);
  head.add(hairCap);

  // Arms builder
  function createArm(side: -1 | 1): { shoulder: THREE.Group; elbow: THREE.Group } {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.24, 0.21, 0);
    chest.add(shoulder);

    // Deltoid cap
    const delt = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 14), shirtMat);
    delt.scale.set(1, 1.1, 0.95);
    delt.castShadow = true;
    shoulder.add(delt);

    // Upper arm (bicep/tricep)
    const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.046, 0.27, 14), skinMat);
    upperArm.position.y = -0.145;
    upperArm.castShadow = true;
    shoulder.add(upperArm);

    const elbow = new THREE.Group();
    elbow.position.set(0, -0.285, 0);
    shoulder.add(elbow);

    const elbowJoint = new THREE.Mesh(new THREE.SphereGeometry(0.044, 12, 12), skinMat);
    elbow.add(elbowJoint);

    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.033, 0.25, 14), skinMat);
    forearm.position.y = -0.13;
    forearm.castShadow = true;
    elbow.add(forearm);

    if (withBoxingGloves) {
      const glove = new THREE.Mesh(new THREE.SphereGeometry(0.072, 14, 14), accentMat);
      glove.scale.set(0.9, 1.2, 0.95);
      glove.position.y = -0.28;
      glove.castShadow = true;
      elbow.add(glove);
    } else {
      const hand = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.082, 0.034), skinMat);
      hand.position.y = -0.28;
      elbow.add(hand);
    }

    return { shoulder, elbow };
  }

  const leftArm = createArm(-1);
  const rightArm = createArm(1);

  // Legs builder
  function createLeg(side: -1 | 1): { hip: THREE.Group; knee: THREE.Group } {
    const hip = new THREE.Group();
    hip.position.set(side * 0.105, -0.04, 0);
    pelvis.add(hip);

    // Athletic shorts thigh sleeve
    const thighSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.074, 0.25, 14), shortsMat);
    thighSleeve.position.y = -0.13;
    thighSleeve.castShadow = true;
    hip.add(thighSleeve);

    const quad = new THREE.Mesh(new THREE.CylinderGeometry(0.073, 0.056, 0.2, 14), skinMat);
    quad.position.y = -0.33;
    quad.castShadow = true;
    hip.add(quad);

    const knee = new THREE.Group();
    knee.position.set(0, -0.44, 0);
    hip.add(knee);

    const kneeJoint = new THREE.Mesh(new THREE.SphereGeometry(0.054, 12, 12), skinMat);
    knee.add(kneeJoint);

    const calf = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.038, 0.39, 14), skinMat);
    calf.position.y = -0.2;
    calf.castShadow = true;
    knee.add(calf);

    // Sneaker
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.068, 0.22), shoeMat);
    shoe.position.set(0, -0.43, 0.045);
    shoe.castShadow = true;
    knee.add(shoe);

    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.02, 0.23), accentMat);
    sole.position.set(0, -0.458, 0.045);
    knee.add(sole);

    return { hip, knee };
  }

  const leftLeg = createLeg(-1);
  const rightLeg = createLeg(1);

  return {
    root,
    pelvis,
    torso,
    chest,
    neck,
    head,
    leftShoulder: leftArm.shoulder,
    leftElbow: leftArm.elbow,
    rightShoulder: rightArm.shoulder,
    rightElbow: rightArm.elbow,
    leftHip: leftLeg.hip,
    leftKnee: leftLeg.knee,
    rightHip: rightLeg.hip,
    rightKnee: rightLeg.knee,
  };
}

export function resetRigPose(rig: HumanRig) {
  rig.pelvis.position.set(0, 0.94, 0);
  rig.pelvis.rotation.set(0, 0, 0);
  rig.torso.rotation.set(0, 0, 0);
  rig.chest.rotation.set(0, 0, 0);
  rig.neck.rotation.set(0, 0, 0);
  rig.head.rotation.set(0, 0, 0);
  rig.leftShoulder.rotation.set(0, 0, 0);
  rig.leftElbow.rotation.set(0, 0, 0);
  rig.rightShoulder.rotation.set(0, 0, 0);
  rig.rightElbow.rotation.set(0, 0, 0);
  rig.leftHip.rotation.set(0, 0, 0);
  rig.leftKnee.rotation.set(0, 0, 0);
  rig.rightHip.rotation.set(0, 0, 0);
  rig.rightKnee.rotation.set(0, 0, 0);
}

export function animateWalkCycle(rig: HumanRig, speedRatio: number, t: number) {
  resetRigPose(rig);
  if (speedRatio < 0.05) {
    // Athletic breathing idle
    rig.chest.rotation.x = Math.sin(t * 2.2) * 0.025;
    rig.leftShoulder.rotation.z = -0.08;
    rig.rightShoulder.rotation.z = 0.08;
    rig.leftElbow.rotation.x = -0.15;
    rig.rightElbow.rotation.x = -0.15;
    return;
  }
  const freq = t * 8.5;
  const amp = 0.58 * Math.min(1, speedRatio);
  rig.pelvis.position.y = 0.94 + Math.abs(Math.sin(freq)) * 0.04;
  rig.torso.rotation.x = 0.08;
  rig.leftHip.rotation.x = Math.sin(freq) * amp;
  rig.rightHip.rotation.x = -Math.sin(freq) * amp;
  rig.leftKnee.rotation.x = Math.max(0, -Math.cos(freq) * amp * 1.15);
  rig.rightKnee.rotation.x = Math.max(0, Math.cos(freq) * amp * 1.15);
  rig.leftShoulder.rotation.x = -Math.sin(freq) * amp * 0.85;
  rig.rightShoulder.rotation.x = Math.sin(freq) * amp * 0.85;
  rig.leftElbow.rotation.x = -0.35;
  rig.rightElbow.rotation.x = -0.35;
}

export function animateExercisePose(rig: HumanRig, key: ExerciseAnimationKey, t: number) {
  resetRigPose(rig);
  const wave = (Math.sin(t * 2.2) + 1) * 0.5; // 0..1 smooth rep cycle

  switch (key) {
    case 'pullup': {
      rig.pelvis.position.y = 1.02 + wave * 0.44;
      rig.torso.rotation.x = 0.06;
      const armReach = 2.95 - wave * 1.35;
      rig.leftShoulder.rotation.x = -armReach;
      rig.rightShoulder.rotation.x = -armReach;
      rig.leftShoulder.rotation.z = -0.22;
      rig.rightShoulder.rotation.z = 0.22;
      rig.leftElbow.rotation.x = -wave * 1.85 - 0.1;
      rig.rightElbow.rotation.x = -wave * 1.85 - 0.1;
      rig.leftHip.rotation.x = -0.08;
      rig.rightHip.rotation.x = -0.08;
      rig.leftKnee.rotation.x = 0.22;
      rig.rightKnee.rotation.x = 0.22;
      break;
    }
    case 'muscleup': {
      // 3-phase cycle: pull -> transition -> dip lockout
      const phase = (t * 0.42) % 1;
      if (phase < 0.4) {
        const p = phase / 0.4;
        rig.pelvis.position.y = 0.96 + p * 0.55;
        rig.torso.rotation.x = 0.12;
        rig.leftShoulder.rotation.x = -2.85 + p * 1.2;
        rig.rightShoulder.rotation.x = -2.85 + p * 1.2;
        rig.leftElbow.rotation.x = -0.2 - p * 1.5;
        rig.rightElbow.rotation.x = -0.2 - p * 1.5;
      } else if (phase < 0.7) {
        const p = (phase - 0.4) / 0.3;
        rig.pelvis.position.y = 1.51 + p * 0.36;
        rig.torso.rotation.x = 0.38 - p * 0.22;
        rig.leftShoulder.rotation.x = -1.65 + p * 1.35;
        rig.rightShoulder.rotation.x = -1.65 + p * 1.35;
        rig.leftElbow.rotation.x = -1.7 + p * 1.5;
        rig.rightElbow.rotation.x = -1.7 + p * 1.5;
      } else {
        const p = (phase - 0.7) / 0.3;
        rig.pelvis.position.y = 1.87 - p * 0.91;
        rig.leftShoulder.rotation.x = -0.3 - p * 2.55;
        rig.rightShoulder.rotation.x = -0.3 - p * 2.55;
        rig.leftElbow.rotation.x = -0.2;
        rig.rightElbow.rotation.x = -0.2;
      }
      break;
    }
    case 'handstand': {
      // Inverted vertical line
      rig.pelvis.position.y = 0.92;
      rig.pelvis.rotation.x = Math.PI;
      rig.torso.rotation.x = Math.sin(t * 1.6) * 0.03;
      rig.leftShoulder.rotation.x = -3.05;
      rig.rightShoulder.rotation.x = -3.05;
      rig.head.rotation.x = -0.45;
      break;
    }
    case 'one_arm_handstand': {
      rig.pelvis.position.y = 0.93;
      rig.pelvis.rotation.x = Math.PI;
      rig.pelvis.rotation.z = 0.12 + Math.sin(t * 1.5) * 0.03;
      rig.rightShoulder.rotation.x = -3.05;
      rig.leftShoulder.rotation.z = -1.25;
      rig.leftShoulder.rotation.x = -0.4;
      rig.leftHip.rotation.z = -0.38;
      rig.rightHip.rotation.z = 0.38;
      rig.head.rotation.x = -0.4;
      break;
    }
    case 'hspu': {
      const depth = wave * 0.28;
      rig.pelvis.position.y = 0.92 - depth;
      rig.pelvis.rotation.x = Math.PI;
      rig.leftShoulder.rotation.x = -3.05 + wave * 0.9;
      rig.rightShoulder.rotation.x = -3.05 + wave * 0.9;
      rig.leftShoulder.rotation.z = -wave * 0.45;
      rig.rightShoulder.rotation.z = wave * 0.45;
      rig.leftElbow.rotation.x = -wave * 1.45;
      rig.rightElbow.rotation.x = -wave * 1.45;
      rig.head.rotation.x = -0.4;
      break;
    }
    case 'hspu90': {
      // Oscillate between handstand and horizontal bent-arm planche
      rig.pelvis.position.y = 0.92 - wave * 0.42;
      rig.pelvis.rotation.x = Math.PI - wave * (Math.PI * 0.48);
      rig.leftShoulder.rotation.x = -3.05 + wave * 2.1;
      rig.rightShoulder.rotation.x = -3.05 + wave * 2.1;
      rig.leftElbow.rotation.x = -wave * 1.55;
      rig.rightElbow.rotation.x = -wave * 1.55;
      break;
    }
    case 'planche': {
      rig.pelvis.position.y = 0.56 + Math.sin(t * 2) * 0.015;
      rig.pelvis.rotation.x = Math.PI * 0.48;
      rig.torso.rotation.x = 0.06;
      rig.leftShoulder.rotation.x = -0.95;
      rig.rightShoulder.rotation.x = -0.95;
      rig.head.rotation.x = -0.5;
      break;
    }
    case 'front_lever': {
      rig.pelvis.position.y = 1.15 + Math.sin(t * 1.8) * 0.02;
      rig.pelvis.rotation.x = -Math.PI * 0.5;
      rig.leftShoulder.rotation.x = -1.55;
      rig.rightShoulder.rotation.x = -1.55;
      break;
    }
    case 'back_lever': {
      rig.pelvis.position.y = 1.12 + Math.sin(t * 1.8) * 0.02;
      rig.pelvis.rotation.x = Math.PI * 0.5;
      rig.leftShoulder.rotation.x = 1.35;
      rig.rightShoulder.rotation.x = 1.35;
      break;
    }
    case 'human_flag': {
      rig.pelvis.position.set(0.55, 1.35 + Math.sin(t * 1.8) * 0.02, 0);
      rig.pelvis.rotation.z = -Math.PI * 0.48;
      rig.leftShoulder.rotation.z = -1.45;
      rig.rightShoulder.rotation.z = 1.65;
      rig.leftHip.rotation.z = -0.05;
      rig.rightHip.rotation.z = 0.05;
      break;
    }
    case 'lsit': {
      rig.pelvis.position.y = 0.52 + Math.sin(t * 2) * 0.015;
      rig.torso.rotation.x = 0.05;
      rig.leftShoulder.rotation.z = -0.18;
      rig.rightShoulder.rotation.z = 0.18;
      rig.leftShoulder.rotation.x = 0.12;
      rig.rightShoulder.rotation.x = 0.12;
      rig.leftHip.rotation.x = -1.52;
      rig.rightHip.rotation.x = -1.52;
      break;
    }
    case 'dips': {
      rig.pelvis.position.y = 1.02 - wave * 0.34;
      rig.torso.rotation.x = 0.22;
      rig.leftShoulder.rotation.x = 0.15 + wave * 0.7;
      rig.rightShoulder.rotation.x = 0.15 + wave * 0.7;
      rig.leftShoulder.rotation.z = -0.2;
      rig.rightShoulder.rotation.z = 0.2;
      rig.leftElbow.rotation.x = -0.15 - wave * 1.45;
      rig.rightElbow.rotation.x = -0.15 - wave * 1.45;
      rig.leftKnee.rotation.x = 0.45;
      rig.rightKnee.rotation.x = 0.45;
      break;
    }
    case 'bench_press': {
      // Lying supine on bench
      rig.pelvis.position.set(0, 0.52, 0.1);
      rig.pelvis.rotation.x = -Math.PI * 0.48;
      rig.leftHip.rotation.x = 1.35;
      rig.rightHip.rotation.x = 1.35;
      rig.leftKnee.rotation.x = 1.45;
      rig.rightKnee.rotation.x = 1.45;
      // Press arms perpendicular to chest
      rig.leftShoulder.rotation.x = -1.45 + wave * 0.75;
      rig.rightShoulder.rotation.x = -1.45 + wave * 0.75;
      rig.leftShoulder.rotation.z = -0.35 - wave * 0.35;
      rig.rightShoulder.rotation.z = 0.35 + wave * 0.35;
      rig.leftElbow.rotation.x = -wave * 1.45;
      rig.rightElbow.rotation.x = -wave * 1.45;
      break;
    }
    case 'squat': {
      const s = wave;
      rig.pelvis.position.y = 0.94 - s * 0.42;
      rig.torso.rotation.x = s * 0.42;
      rig.leftHip.rotation.x = -s * 1.55;
      rig.rightHip.rotation.x = -s * 1.55;
      rig.leftHip.rotation.z = -0.12;
      rig.rightHip.rotation.z = 0.12;
      rig.leftKnee.rotation.x = s * 1.85;
      rig.rightKnee.rotation.x = s * 1.85;
      // Holding bar on upper back
      rig.leftShoulder.rotation.x = -0.9;
      rig.rightShoulder.rotation.x = -0.9;
      rig.leftShoulder.rotation.z = -0.65;
      rig.rightShoulder.rotation.z = 0.65;
      rig.leftElbow.rotation.x = -1.65;
      rig.rightElbow.rotation.x = -1.65;
      break;
    }
    case 'deadlift': {
      const h = wave;
      rig.pelvis.position.y = 0.94 - h * 0.25;
      rig.torso.rotation.x = h * 0.95;
      rig.leftHip.rotation.x = -h * 1.15;
      rig.rightHip.rotation.x = -h * 1.15;
      rig.leftKnee.rotation.x = h * 0.55;
      rig.rightKnee.rotation.x = h * 0.55;
      rig.leftShoulder.rotation.x = -h * 0.75;
      rig.rightShoulder.rotation.x = -h * 0.75;
      rig.head.rotation.x = -h * 0.35;
      break;
    }
    case 'dumbbell_curl': {
      rig.leftShoulder.rotation.x = 0.08;
      rig.rightShoulder.rotation.x = 0.08;
      rig.leftElbow.rotation.x = -0.25 - wave * 1.85;
      rig.rightElbow.rotation.x = -0.25 - (1 - wave) * 1.85;
      break;
    }
    case 'shoulder_press': {
      rig.leftShoulder.rotation.x = -1.35 - wave * 1.6;
      rig.rightShoulder.rotation.x = -1.35 - wave * 1.6;
      rig.leftShoulder.rotation.z = -0.35;
      rig.rightShoulder.rotation.z = 0.35;
      rig.leftElbow.rotation.x = -1.65 + wave * 1.5;
      rig.rightElbow.rotation.x = -1.65 + wave * 1.5;
      break;
    }
    case 'tricep_pushdown': {
      rig.torso.rotation.x = 0.14;
      rig.leftShoulder.rotation.x = -0.15;
      rig.rightShoulder.rotation.x = -0.15;
      rig.leftElbow.rotation.x = -1.85 + wave * 1.65;
      rig.rightElbow.rotation.x = -1.85 + wave * 1.65;
      break;
    }
    case 'chest_fly': {
      rig.torso.rotation.x = 0.12;
      rig.leftShoulder.rotation.x = -1.25;
      rig.rightShoulder.rotation.x = -1.25;
      rig.leftShoulder.rotation.z = -1.15 + wave * 0.95;
      rig.rightShoulder.rotation.z = 1.15 - wave * 0.95;
      rig.leftElbow.rotation.x = -0.45;
      rig.rightElbow.rotation.x = -0.45;
      break;
    }
    case 'lat_pulldown': {
      rig.pelvis.position.y = 0.62;
      rig.leftHip.rotation.x = -1.45;
      rig.rightHip.rotation.x = -1.45;
      rig.leftKnee.rotation.x = 1.45;
      rig.rightKnee.rotation.x = 1.45;
      rig.torso.rotation.x = -0.15;
      rig.leftShoulder.rotation.x = -2.85 + wave * 1.3;
      rig.rightShoulder.rotation.x = -2.85 + wave * 1.3;
      rig.leftShoulder.rotation.z = -0.35;
      rig.rightShoulder.rotation.z = 0.35;
      rig.leftElbow.rotation.x = -0.15 - wave * 1.7;
      rig.rightElbow.rotation.x = -0.15 - wave * 1.7;
      break;
    }
    case 'leg_press': {
      // Split squat lunge pattern
      rig.pelvis.position.y = 0.92 - wave * 0.34;
      rig.torso.rotation.x = 0.08;
      rig.leftHip.rotation.x = -0.45 - wave * 0.9;
      rig.leftKnee.rotation.x = 0.35 + wave * 1.25;
      rig.rightHip.rotation.x = 0.45 + wave * 0.35;
      rig.rightKnee.rotation.x = 0.3 + wave * 1.1;
      break;
    }
    case 'boxing_combo': {
      const cycle = (t * 1.55) % 2;
      const jab = cycle < 1 ? Math.sin(cycle * Math.PI) : 0;
      const cross = cycle >= 1 ? Math.sin((cycle - 1) * Math.PI) : 0;
      rig.pelvis.rotation.y = 0.45 - cross * 0.45 + jab * 0.18;
      rig.torso.rotation.y = 0.25 - cross * 0.5 + jab * 0.25;
      rig.torso.rotation.x = 0.1;
      rig.leftHip.rotation.x = -0.25;
      rig.rightHip.rotation.x = 0.22;
      rig.leftKnee.rotation.x = 0.25;
      rig.rightKnee.rotation.x = 0.25;
      // High guard + jab/cross extension
      rig.leftShoulder.rotation.x = -0.95 - jab * 0.55;
      rig.leftElbow.rotation.x = -1.75 + jab * 1.55;
      rig.rightShoulder.rotation.x = -0.95 - cross * 0.6;
      rig.rightElbow.rotation.x = -1.85 + cross * 1.65;
      break;
    }
    case 'boxing_footwork': {
      const bounce = Math.abs(Math.sin(t * 5.2));
      rig.pelvis.position.y = 0.92 + bounce * 0.05;
      rig.pelvis.position.x = Math.sin(t * 2.2) * 0.18;
      rig.torso.rotation.z = Math.sin(t * 3.1) * 0.22;
      rig.torso.rotation.y = Math.cos(t * 2.2) * 0.25;
      rig.leftShoulder.rotation.x = -1.0;
      rig.rightShoulder.rotation.x = -1.0;
      rig.leftElbow.rotation.x = -1.9;
      rig.rightElbow.rotation.x = -1.9;
      rig.leftKnee.rotation.x = 0.25;
      rig.rightKnee.rotation.x = 0.25;
      break;
    }
    case 'speed_bag': {
      const alt = Math.sin(t * 9.0);
      rig.leftShoulder.rotation.x = -1.45 + Math.max(0, alt) * 0.35;
      rig.rightShoulder.rotation.x = -1.45 + Math.max(0, -alt) * 0.35;
      rig.leftElbow.rotation.x = -1.4 + alt * 0.4;
      rig.rightElbow.rotation.x = -1.4 - alt * 0.4;
      break;
    }
    case 'treadmill_run': {
      animateWalkCycle(rig, 1, t * 1.5);
      break;
    }
    case 'warmup_prep': {
      // Dynamic jumping / arm circles
      const circle = t * 3.5;
      rig.leftShoulder.rotation.x = circle;
      rig.rightShoulder.rotation.x = circle;
      rig.leftShoulder.rotation.z = -0.35;
      rig.rightShoulder.rotation.z = 0.35;
      rig.torso.rotation.y = Math.sin(t * 2) * 0.25;
      break;
    }
    case 'stretch_flow': {
      // Lunge thoracic rotation stretch
      rig.pelvis.position.y = 0.68;
      rig.leftHip.rotation.x = -1.1;
      rig.leftKnee.rotation.x = 1.2;
      rig.rightHip.rotation.x = 0.7;
      rig.rightKnee.rotation.x = 0.6;
      rig.torso.rotation.y = Math.sin(t * 1.2) * 0.65;
      rig.leftShoulder.rotation.x = -1.4 * Math.abs(Math.sin(t * 1.2));
      rig.rightShoulder.rotation.z = 0.4;
      break;
    }
    case 'recovery_roll': {
      rig.pelvis.position.y = 0.36;
      rig.pelvis.position.z = Math.sin(t * 1.4) * 0.16;
      rig.pelvis.rotation.x = -Math.PI * 0.42;
      rig.leftShoulder.rotation.x = 0.65;
      rig.rightShoulder.rotation.x = 0.65;
      rig.leftHip.rotation.x = 0.9;
      rig.rightHip.rotation.x = 0.9;
      rig.leftKnee.rotation.x = 1.2;
      rig.rightKnee.rotation.x = 1.2;
      break;
    }
    default: {
      animateWalkCycle(rig, 0, t);
    }
  }
}
