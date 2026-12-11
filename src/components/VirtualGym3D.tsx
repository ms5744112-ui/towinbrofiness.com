import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ChevronDown,
  ChevronUp,
  Compass,
  Dumbbell,
  Eye,
  Footprints,
  Layers,
  MessageSquare,
  Play,
  RotateCcw,
  UserCheck,
  X,
} from 'lucide-react';
import { buildVirtualGym, GymInteractable, ZONE_CAMERA_PRESETS } from '../three/gymBuilder';
import { animateExercisePose, animateWalkCycle, createHumanAthlete } from '../three/humanRig';
import { ExerciseItem, GymZoneId, TrainerProfile } from '../types/fitness';

type ExplorationMode = 'orbit' | 'first-person' | 'third-person';

interface VirtualGym3DProps {
  trainers: TrainerProfile[];
  exercises: ExerciseItem[];
  initialZone?: GymZoneId | 'overview';
  onOpenExercise: (exerciseId: string) => void;
  onOpenZonePage: (zone: GymZoneId) => void;
  onAskTrainerAI: (prompt: string) => void;
}

const _vec3A = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export const VirtualGym3D: React.FC<VirtualGym3DProps> = ({
  trainers,
  exercises,
  initialZone = 'overview',
  onOpenExercise,
  onOpenZonePage,
  onAskTrainerAI,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [mode, setMode] = useState<ExplorationMode>('orbit');
  const [activeZone, setActiveZone] = useState<GymZoneId | 'overview'>(initialZone);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [lowPower2D, setLowPower2D] = useState(false);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);
  const [selectedInteractable, setSelectedInteractable] = useState<GymInteractable | null>(null);

  // Refs synced into the Three.js loop without tearing down the WebGL context
  const modeRef = useRef<ExplorationMode>(mode);
  modeRef.current = mode;

  const keysRef = useRef<Record<string, boolean>>({});
  const mobileMoveRef = useRef<{ x: number; z: number }>({ x: 0, z: 0 });
  const cameraTransitionRef = useRef<{
    active: boolean;
    targetPos: THREE.Vector3;
    targetLook: THREE.Vector3;
  }>({
    active: false,
    targetPos: new THREE.Vector3(...ZONE_CAMERA_PRESETS[initialZone].pos),
    targetLook: new THREE.Vector3(...ZONE_CAMERA_PRESETS[initialZone].target),
  });
  const resetViewFnRef = useRef<((zone: GymZoneId | 'overview') => void) | null>(null);

  const glideToZone = (zone: GymZoneId | 'overview') => {
    setActiveZone(zone);
    if (resetViewFnRef.current) {
      resetViewFnRef.current(zone);
    }
  };

  useEffect(() => {
    if (initialZone) {
      glideToZone(initialZone);
    }
  }, [initialZone]);

  useEffect(() => {
    if (lowPower2D) return;
    const container = mountRef.current;
    if (!container) return;

    let disposed = false;
    let frameId = 0;

    const isSoftwareGl = detectSoftwareGl();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError('WebGL is unavailable on this device. Switched to Lightweight 2D Floorplan Mode.');
      setLowPower2D(true);
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError('3D graphics context paused. You can restore or use 2D Floorplan Mode.');
    };
    const onContextRestored = () => {
      setWebglError(null);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#09090b');
    scene.fog = new THREE.FogExp2('#09090b', 0.022);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const startPreset = ZONE_CAMERA_PRESETS[initialZone] || ZONE_CAMERA_PRESETS.overview;
    const camera = new THREE.PerspectiveCamera(56, width / height, 0.1, 100);
    camera.position.set(...startPreset.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 1.6;
    controls.maxDistance = 24;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.target.set(...startPreset.target);
    controls.update();

    controls.addEventListener('start', () => {
      cameraTransitionRef.current.active = false;
    });

    const gym = buildVirtualGym(renderer, trainers, isSoftwareGl);
    scene.add(gym.root);

    // 3rd-person player athlete avatar
    const playerAvatar = createHumanAthlete({
      shirtColor: '#dc2626',
      shortsColor: '#09090b',
      accentColor: '#ffffff',
    });
    playerAvatar.root.position.set(0, 0, 7.5);
    playerAvatar.root.visible = false;
    scene.add(playerAvatar.root);

    // First-person / Third-person yaw & pitch state
    let walkYaw = 0;
    let walkPitch = -0.05;
    let pointerDownPos = { x: 0, y: 0 };
    let isDraggingLook = false;

    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointerNDC = new THREE.Vector2();
    let lastHoverCheck = 0;

    resetViewFnRef.current = (zone: GymZoneId | 'overview') => {
      const preset = ZONE_CAMERA_PRESETS[zone];
      if (modeRef.current === 'orbit') {
        cameraTransitionRef.current.targetPos.set(...preset.pos);
        cameraTransitionRef.current.targetLook.set(...preset.target);
        cameraTransitionRef.current.active = true;
      } else {
        playerAvatar.root.position.set(preset.pos[0], 0, Math.min(9.5, Math.max(-9.5, preset.pos[2])));
        const dx = preset.target[0] - preset.pos[0];
        const dz = preset.target[2] - preset.pos[2];
        walkYaw = Math.atan2(-dx, -dz);
        walkPitch = -0.05;
      }
    };

    const updateNDC = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const pickInteractable = (clientX: number, clientY: number): GymInteractable | null => {
      updateNDC(clientX, clientY);
      raycaster.setFromCamera(pointerNDC, camera);
      const targets = gym.interactables.map((i) => i.mesh);
      const hits = raycaster.intersectObjects(targets, true);
      if (hits.length === 0) return null;
      let curr: THREE.Object3D | null = hits[0].object;
      while (curr) {
        if (curr.userData?.interactableId) {
          return gym.interactables.find((i) => i.id === curr?.userData.interactableId) ?? null;
        }
        curr = curr.parent;
      }
      return null;
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
      if (modeRef.current !== 'orbit') {
        isDraggingLook = true;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (modeRef.current !== 'orbit' && isDraggingLook) {
        const dx = e.movementX || 0;
        const dy = e.movementY || 0;
        walkYaw -= dx * 0.0045;
        walkPitch = THREE.MathUtils.clamp(walkPitch - dy * 0.0035, -0.65, 0.55);
        return;
      }

      const now = performance.now();
      if (now - lastHoverCheck < 75) return;
      lastHoverCheck = now;

      const hit = pickInteractable(e.clientX, e.clientY);
      if (hit) {
        renderer.domElement.style.cursor = 'pointer';
        setHoveredLabel(`${hit.label} — ${hit.subtitle}`);
      } else {
        renderer.domElement.style.cursor = modeRef.current === 'orbit' ? 'grab' : 'crosshair';
        setHoveredLabel(null);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      isDraggingLook = false;
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 7) return; // Was a camera drag, not a click

      const hit = pickInteractable(e.clientX, e.clientY);
      if (hit) {
        if (hit.type === 'door') {
          setSelectedInteractable(null);
          glideToZone(hit.zone);
        } else {
          setSelectedInteractable(hit);
          if (modeRef.current === 'orbit') {
            cameraTransitionRef.current.targetPos.set(...hit.cameraPos);
            cameraTransitionRef.current.targetLook.set(...hit.cameraTarget);
            cameraTransitionRef.current.active = true;
          }
        }
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (document.activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
      keysRef.current[e.code] = true;
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('resize', onResize);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync && gl.deleteSync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      // Animate 3D Trainers
      for (let i = 0; i < gym.animatedTrainers.length; i++) {
        const actor = gym.animatedTrainers[i];
        animateExercisePose(actor.rig, actor.animationKey, elapsed + i * 0.9);
      }

      // Gentle heavy punching bag sway
      gym.heavyBagGroup.rotation.z = Math.sin(elapsed * 1.4) * 0.04;
      gym.heavyBagGroup.rotation.x = Math.cos(elapsed * 1.1) * 0.025;

      const currentMode = modeRef.current;

      if (currentMode === 'orbit') {
        playerAvatar.root.visible = false;
        controls.enabled = true;

        if (cameraTransitionRef.current.active) {
          camera.position.x = THREE.MathUtils.damp(camera.position.x, cameraTransitionRef.current.targetPos.x, 4.5, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, cameraTransitionRef.current.targetPos.y, 4.5, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, cameraTransitionRef.current.targetPos.z, 4.5, dt);

          controls.target.x = THREE.MathUtils.damp(controls.target.x, cameraTransitionRef.current.targetLook.x, 4.5, dt);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, cameraTransitionRef.current.targetLook.y, 4.5, dt);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, cameraTransitionRef.current.targetLook.z, 4.5, dt);

          if (
            camera.position.distanceTo(cameraTransitionRef.current.targetPos) < 0.06 &&
            controls.target.distanceTo(cameraTransitionRef.current.targetLook) < 0.06
          ) {
            cameraTransitionRef.current.active = false;
          }
        }
        controls.update();
      } else {
        controls.enabled = false;
        playerAvatar.root.visible = currentMode === 'third-person';

        const keys = keysRef.current;
        const moveInputZ =
          (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0) -
          (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0) +
          mobileMoveRef.current.z;
        const moveInputX =
          (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0) -
          (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0) +
          mobileMoveRef.current.x;

        if (keys['KeyQ']) walkYaw += dt * 1.8;
        if (keys['KeyE']) walkYaw -= dt * 1.8;

        _forward.set(-Math.sin(walkYaw), 0, -Math.cos(walkYaw));
        _right.set(Math.cos(walkYaw), 0, -Math.sin(walkYaw));

        _vec3A.set(0, 0, 0);
        _vec3A.addScaledVector(_forward, moveInputZ);
        _vec3A.addScaledVector(_right, moveInputX);
        const speedMag = Math.min(1, _vec3A.length());
        if (speedMag > 0.01) {
          _vec3A.normalize();
          const walkSpeed = 4.4;
          playerAvatar.root.position.addScaledVector(_vec3A, walkSpeed * dt * speedMag);
          playerAvatar.root.position.x = THREE.MathUtils.clamp(playerAvatar.root.position.x, -12.8, 12.8);
          playerAvatar.root.position.z = THREE.MathUtils.clamp(playerAvatar.root.position.z, -9.8, 9.8);
          playerAvatar.root.rotation.y = Math.atan2(_vec3A.x, _vec3A.z);
        }

        animateWalkCycle(playerAvatar, speedMag, elapsed);

        if (currentMode === 'first-person') {
          _vec3B.set(playerAvatar.root.position.x, 1.68, playerAvatar.root.position.z);
          camera.position.lerp(_vec3B, 1 - Math.exp(-12 * dt));
          const lookTarget = _vec3A.set(
            camera.position.x - Math.sin(walkYaw) * 4,
            1.68 + Math.sin(walkPitch) * 3.5,
            camera.position.z - Math.cos(walkYaw) * 4,
          );
          camera.lookAt(lookTarget);
        } else {
          // Third-person smooth chase camera
          _vec3B.set(
            playerAvatar.root.position.x + Math.sin(walkYaw) * 3.8,
            2.35 - Math.sin(walkPitch) * 1.2,
            playerAvatar.root.position.z + Math.cos(walkYaw) * 3.8,
          );
          _vec3B.x = THREE.MathUtils.clamp(_vec3B.x, -13.2, 13.2);
          _vec3B.z = THREE.MathUtils.clamp(_vec3B.z, -10.2, 10.2);
          camera.position.lerp(_vec3B, 1 - Math.exp(-8 * dt));
          const chaseTarget = _vec3A.set(
            playerAvatar.root.position.x,
            1.32,
            playerAvatar.root.position.z,
          );
          camera.lookAt(chaseTarget);
        }
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      envTex.dispose();
      gym.dispose();
      renderer.dispose();
    };
  }, [lowPower2D, trainers]);

  const activeTrainer: TrainerProfile | undefined = selectedInteractable?.trainerId
    ? trainers.find((t) => t.id === selectedInteractable.trainerId)
    : undefined;

  const relatedExercises = selectedInteractable
    ? activeTrainer
      ? exercises.filter((e) => activeTrainer.featuredExerciseIds.includes(e.id))
      : exercises.filter((e) => e.zone === selectedInteractable.zone)
    : [];

  return (
    <div className="relative w-full h-full min-h-[580px] bg-[#09090B] overflow-hidden select-none">
      {/* 2D Lightweight Interactive Floorplan Fallback */}
      {lowPower2D ? (
        <div className="w-full h-full overflow-y-auto p-6 md:p-10 flex flex-col justify-between bg-[#09090B]">
          <div className="max-w-5xl mx-auto w-full">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div>
                <p className="text-xs font-medium text-red-500 uppercase tracking-wider">2D Interactive Floorplan</p>
                <h2 className="font-display text-3xl font-bold text-white mt-1">
                  TOWIN BRO FITNESS — Segun Bagicha Flagship Layout
                </h2>
              </div>
              <button
                onClick={() => {
                  setWebglError(null);
                  setLowPower2D(false);
                }}
                className="px-4 py-2 text-xs font-semibold bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors whitespace-nowrap"
              >
                Enable 3D Virtual Gym
              </button>
            </div>

            {webglError && (
              <div className="mb-4 p-3 rounded-lg bg-zinc-900 border border-red-600/40 text-xs text-zinc-300">
                {webglError}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {([
                {
                  zone: 'calisthenics' as GymZoneId,
                  title: 'Calisthenics Zone',
                  trainer: trainers.find((t) => t.zone === 'calisthenics'),
                  eq: 'Pull-up Rig · Muscle-Up Bar · Dip Bars · Parallettes · Human Flag Pole',
                },
                {
                  zone: 'strength' as GymZoneId,
                  title: 'Strength Training Zone',
                  trainer: trainers.find((t) => t.zone === 'strength'),
                  eq: 'Squat Rack · Bench Press · Oak Deadlift Platform · Dumbbells · Cable Tower',
                },
                {
                  zone: 'boxing' as GymZoneId,
                  title: 'Combat Boxing Zone',
                  trainer: trainers.find((t) => t.zone === 'boxing'),
                  eq: 'Heavy Leather Bag · Championship Ring · Speed Bag Platform',
                },
                {
                  zone: 'cardio' as GymZoneId,
                  title: 'Cardio, Warm-Up & Recovery',
                  trainer: trainers.find((t) => t.zone === 'cardio'),
                  eq: 'Commercial Treadmills · Turf Lane · Stretching & Foam Rollers',
                },
              ]).map((card) => (
                <div
                  key={card.zone}
                  className="p-5 rounded-xl bg-zinc-900/90 border border-white/10 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-2xl font-bold text-white">{card.title}</h3>
                      <span className="text-xs text-red-400 font-medium">{card.trainer?.name}</span>
                    </div>
                    <p className="text-sm text-zinc-400 mt-2">{card.eq}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => onOpenZonePage(card.zone)}
                      className="px-3.5 py-2 text-xs font-semibold bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
                    >
                      Open Training Zone
                    </button>
                    {card.trainer && (
                      <button
                        onClick={() =>
                          onAskTrainerAI(`I am exploring the ${card.title}. How should I start training with ${card.trainer?.name}?`)
                        }
                        className="px-3.5 py-2 text-xs font-medium bg-zinc-800 hover:bg-zinc-700 text-zinc-100 rounded-lg transition-colors"
                      >
                        Ask AI Coach
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Isolated WebGL Canvas Container */}
          <div ref={mountRef} className="absolute inset-0 w-full h-full" />

          {/* Minimal Top-Left Context Strip (Never blocks center 3D scene) */}
          <div className="pointer-events-none absolute top-4 left-4 right-4 z-10 flex items-start justify-between gap-3">
            <div className="pointer-events-auto bg-zinc-950/85 border border-white/10 rounded-lg px-3.5 py-2 max-w-md">
              <div className="flex items-center gap-2 text-xs text-zinc-400">
                <span className="font-semibold text-white">TOWIN BRO 3D GYM</span>
                <span aria-hidden="true">·</span>
                <span className="text-red-400 font-medium">{ZONE_CAMERA_PRESETS[activeZone].label}</span>
              </div>
              <p className="text-[11px] text-zinc-400 mt-0.5 truncate">
                {hoveredLabel || 'Drag to rotate 360° · Scroll/pinch to zoom · Click any trainer, machine, or glass door'}
              </p>
            </div>

            <button
              onClick={() => setLowPower2D(true)}
              className="pointer-events-auto px-3 py-2 text-xs font-medium bg-zinc-950/85 hover:bg-zinc-900 text-zinc-200 border border-white/10 rounded-lg transition-colors whitespace-nowrap"
              title="Switch to fast 2D floorplan mode for low-power devices"
            >
              2D Mode
            </button>
          </div>

          {/* Mobile & Walk Mode Touch D-Pad (Only shown in 1st/3rd person walking modes) */}
          {mode !== 'orbit' && (
            <div className="absolute bottom-28 left-4 z-20 flex flex-col items-center gap-1 bg-zinc-950/85 border border-white/10 p-2 rounded-xl">
              <button
                onPointerDown={() => (mobileMoveRef.current.z = 1)}
                onPointerUp={() => (mobileMoveRef.current.z = 0)}
                onPointerLeave={() => (mobileMoveRef.current.z = 0)}
                className="w-11 h-10 rounded-lg bg-zinc-800 active:bg-red-600 text-white text-xs font-bold flex items-center justify-center"
                aria-label="Walk forward"
              >
                W
              </button>
              <div className="flex items-center gap-1">
                <button
                  onPointerDown={() => (mobileMoveRef.current.x = -1)}
                  onPointerUp={() => (mobileMoveRef.current.x = 0)}
                  onPointerLeave={() => (mobileMoveRef.current.x = 0)}
                  className="w-11 h-10 rounded-lg bg-zinc-800 active:bg-red-600 text-white text-xs font-bold flex items-center justify-center"
                  aria-label="Walk left"
                >
                  A
                </button>
                <button
                  onPointerDown={() => (mobileMoveRef.current.z = -1)}
                  onPointerUp={() => (mobileMoveRef.current.z = 0)}
                  onPointerLeave={() => (mobileMoveRef.current.z = 0)}
                  className="w-11 h-10 rounded-lg bg-zinc-800 active:bg-red-600 text-white text-xs font-bold flex items-center justify-center"
                  aria-label="Walk backward"
                >
                  S
                </button>
                <button
                  onPointerDown={() => (mobileMoveRef.current.x = 1)}
                  onPointerUp={() => (mobileMoveRef.current.x = 0)}
                  onPointerLeave={() => (mobileMoveRef.current.x = 0)}
                  className="w-11 h-10 rounded-lg bg-zinc-800 active:bg-red-600 text-white text-xs font-bold flex items-center justify-center"
                  aria-label="Walk right"
                >
                  D
                </button>
              </div>
              <span className="text-[10px] text-zinc-400">Drag screen to look</span>
            </div>
          )}

          {/* Selected Trainer or Equipment Interactive Drawer */}
          {selectedInteractable && (
            <div className="absolute top-20 right-4 z-30 w-[min(360px,calc(100vw-2rem))] bg-zinc-950/95 border border-white/15 rounded-xl p-4 shadow-2xl">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-semibold text-red-500 uppercase tracking-wider">
                    {selectedInteractable.type === 'trainer' ? '3D AI Human Trainer' : 'Gym Station'}
                  </span>
                  <h3 className="font-display text-2xl font-bold text-white leading-tight mt-0.5">
                    {selectedInteractable.label}
                  </h3>
                  <p className="text-xs text-zinc-400 mt-0.5">{selectedInteractable.subtitle}</p>
                </div>
                <button
                  onClick={() => setSelectedInteractable(null)}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
                  aria-label="Close details"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {activeTrainer && (
                <div className="mt-3 pt-3 border-t border-white/10 space-y-2 text-xs text-zinc-300">
                  <p>{activeTrainer.bio}</p>
                  <p className="text-zinc-400">
                    <span className="text-white font-medium">Coaching focus:</span> {activeTrainer.coachingStyle}
                  </p>
                </div>
              )}

              {relatedExercises.length > 0 && (
                <div className="mt-3 pt-3 border-t border-white/10">
                  <p className="text-xs font-semibold text-zinc-300 mb-2">
                    {activeTrainer ? 'Interactive 3D Demonstrations' : 'Station Exercises'}
                  </p>
                  <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                    {relatedExercises.slice(0, 5).map((ex) => (
                      <button
                        key={ex.id}
                        onClick={() => onOpenExercise(ex.id)}
                        className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-white/5 text-left transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-white truncate">{ex.name}</div>
                          <div className="text-[11px] text-zinc-400">{ex.difficulty}</div>
                        </div>
                        <Play className="w-3.5 h-3.5 text-red-500 shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-4 flex flex-wrap gap-2">
                {selectedInteractable.exerciseId && (
                  <button
                    onClick={() => onOpenExercise(selectedInteractable.exerciseId!)}
                    className="flex-1 px-3 py-2 text-xs font-semibold bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <Dumbbell className="w-3.5 h-3.5" />
                    3D Exercise Guide
                  </button>
                )}
                <button
                  onClick={() =>
                    onAskTrainerAI(
                      activeTrainer
                        ? `Coach ${activeTrainer.name}, give me a structured session for ${activeTrainer.specialty}.`
                        : `How do I properly train on the ${selectedInteractable.label}?`,
                    )
                  }
                  className="flex-1 px-3 py-2 text-xs font-medium bg-zinc-800 hover:bg-zinc-700 text-white rounded-lg transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  Ask AI Coach
                </button>
              </div>
            </div>
          )}

          {/* Collapsible Bottom Control Dock (Zero Viewport Occlusion) */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center max-w-[95vw]">
            <button
              onClick={() => setDockCollapsed((c) => !c)}
              className="mb-1.5 px-3 py-1 rounded-t-lg bg-zinc-950/90 border border-white/10 text-[11px] font-medium text-zinc-300 hover:text-white flex items-center gap-1.5"
            >
              {dockCollapsed ? (
                <>
                  <ChevronUp className="w-3.5 h-3.5" />
                  Show Gym Controls
                </>
              ) : (
                <>
                  <ChevronDown className="w-3.5 h-3.5" />
                  Hide Controls
                </>
              )}
            </button>

            {!dockCollapsed && (
              <div className="bg-zinc-950/92 border border-white/15 rounded-xl p-2.5 shadow-2xl flex flex-col gap-2 w-full">
                {/* Row 1: Camera Mode & Reset */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1 bg-zinc-900 p-1 rounded-lg">
                    <button
                      onClick={() => setMode('orbit')}
                      className={`px-2.5 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                        mode === 'orbit' ? 'bg-red-600 text-white' : 'text-zinc-300 hover:text-white'
                      }`}
                    >
                      <Compass className="w-3.5 h-3.5" />
                      360° Orbit
                    </button>
                    <button
                      onClick={() => setMode('first-person')}
                      className={`px-2.5 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                        mode === 'first-person' ? 'bg-red-600 text-white' : 'text-zinc-300 hover:text-white'
                      }`}
                    >
                      <Eye className="w-3.5 h-3.5" />
                      1st Person
                    </button>
                    <button
                      onClick={() => setMode('third-person')}
                      className={`px-2.5 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                        mode === 'third-person' ? 'bg-red-600 text-white' : 'text-zinc-300 hover:text-white'
                      }`}
                    >
                      <Footprints className="w-3.5 h-3.5" />
                      3rd Person Walk
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {activeZone !== 'overview' && (
                      <button
                        onClick={() => onOpenZonePage(activeZone)}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white text-zinc-950 hover:bg-zinc-200 transition-colors flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <Layers className="w-3.5 h-3.5" />
                        Zone Guide
                      </button>
                    )}
                    <button
                      onClick={() => glideToZone('overview')}
                      className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-white/10 transition-colors flex items-center gap-1 whitespace-nowrap"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Overview
                    </button>
                  </div>
                </div>

                {/* Row 2: Training Zone Teleport Bar */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                  {(
                    [
                      ['overview', 'All Zones'],
                      ['calisthenics', 'Calisthenics'],
                      ['strength', 'Strength'],
                      ['boxing', 'Boxing'],
                      ['cardio', 'Cardio'],
                      ['warmup', 'Warm-Up'],
                      ['recovery', 'Stretching & Recovery'],
                    ] as [GymZoneId | 'overview', string][]
                  ).map(([zoneKey, label]) => (
                    <button
                      key={zoneKey}
                      onClick={() => glideToZone(zoneKey)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        activeZone === zoneKey
                          ? 'bg-zinc-100 text-zinc-950 font-semibold'
                          : 'bg-zinc-900 text-zinc-300 hover:bg-zinc-800 hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                  {trainers.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => {
                        const found = gymInteractableFallback(t);
                        setSelectedInteractable(found);
                        glideToZone(t.zone);
                      }}
                      className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-zinc-900/80 hover:bg-zinc-800 text-red-400 border border-red-600/25 transition-colors flex items-center gap-1 whitespace-nowrap shrink-0"
                    >
                      <UserCheck className="w-3 h-3" />
                      {t.name.replace('Coach ', '')}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

function gymInteractableFallback(trainer: TrainerProfile): GymInteractable {
  return {
    mesh: new THREE.Object3D(),
    type: 'trainer',
    id: trainer.id,
    label: trainer.name,
    subtitle: trainer.title,
    zone: trainer.zone,
    trainerId: trainer.id,
    exerciseId: trainer.featuredExerciseIds[0],
    cameraPos: ZONE_CAMERA_PRESETS[trainer.zone].pos,
    cameraTarget: ZONE_CAMERA_PRESETS[trainer.zone].target,
  };
}
