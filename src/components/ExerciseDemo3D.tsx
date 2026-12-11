import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { ExerciseAnimationKey } from '../types/fitness';
import { animateExercisePose, createHumanAthlete } from '../three/humanRig';
import { createContactShadowTexture } from '../three/textures';

interface ExerciseDemo3DProps {
  animationKey: ExerciseAnimationKey;
  exerciseName: string;
}

function isSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const gpu = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export const ExerciseDemo3D: React.FC<ExerciseDemo3DProps> = ({ animationKey, exerciseName }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState<0.5 | 1 | 1.5>(1);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;
  const speedRef = useRef(speed);
  speedRef.current = speed;
  const animTimeRef = useRef(0);
  const resetCamRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    animTimeRef.current = 0;
  }, [animationKey]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let disposed = false;
    let frameId = 0;
    const softwareGl = isSoftwareWebGL();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: !softwareGl, powerPreference: 'high-performance' });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const w = container.clientWidth || 560;
    const h = container.clientHeight || 420;
    renderer.setSize(w, h);
    renderer.setPixelRatio(softwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = !softwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0c0c0f');
    scene.fog = new THREE.FogExp2('#0c0c0f', 0.045);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 60);
    camera.position.set(2.4, 1.85, 3.35);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !softwareGl;
    controls.dampingFactor = 0.06;
    controls.target.set(0, 1.0, 0);
    controls.minDistance = 1.6;
    controls.maxDistance = 7;
    controls.maxPolarAngle = Math.PI / 2 - 0.02;
    controls.update();

    resetCamRef.current = () => {
      camera.position.set(2.4, 1.85, 3.35);
      controls.target.set(0, 1.0, 0);
      controls.update();
    };

    const disposables: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(d: T): T => {
      disposables.push(d);
      return d;
    };

    // Studio floor disc & grid ring
    const floorMat = track(new THREE.MeshStandardMaterial({ color: '#18181b', roughness: 0.8, metalness: 0.1 }));
    const floorDisc = new THREE.Mesh(track(new THREE.CylinderGeometry(2.6, 2.6, 0.04, 48)), floorMat);
    floorDisc.position.y = -0.02;
    floorDisc.receiveShadow = true;
    scene.add(floorDisc);

    const rimRing = new THREE.Mesh(
      track(new THREE.RingGeometry(2.52, 2.58, 48)),
      track(new THREE.MeshBasicMaterial({ color: '#dc2626', side: THREE.DoubleSide })),
    );
    rimRing.rotation.x = -Math.PI / 2;
    rimRing.position.y = 0.004;
    scene.add(rimRing);

    const shadowTex = track(createContactShadowTexture());
    const contactShadow = new THREE.Mesh(
      track(new THREE.PlaneGeometry(1.6, 1.6)),
      track(new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.6 })),
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = 0.006;
    scene.add(contactShadow);

    // Apparatus props matched to exercise
    const steelMat = track(new THREE.MeshStandardMaterial({ color: '#27272a', roughness: 0.35, metalness: 0.8 }));
    const chromeMat = track(new THREE.MeshStandardMaterial({ color: '#e4e4e7', roughness: 0.16, metalness: 0.95 }));
    const padMat = track(new THREE.MeshStandardMaterial({ color: '#111114', roughness: 0.5 }));
    const redMat = track(new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.4, metalness: 0.2 }));

    if (['pullup', 'muscleup', 'front_lever', 'back_lever'].includes(animationKey)) {
      for (const px of [-0.9, 0.9]) {
        const post = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 2.45, 0.08)), steelMat);
        post.position.set(px, 1.225, 0);
        scene.add(post);
      }
      const bar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.022, 0.022, 1.88, 16)), chromeMat);
      bar.rotation.z = Math.PI / 2;
      bar.position.set(0, 2.38, 0);
      scene.add(bar);
    } else if (animationKey === 'human_flag') {
      const pole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.032, 0.032, 2.5, 16)), chromeMat);
      pole.position.set(-0.22, 1.25, 0);
      scene.add(pole);
    } else if (animationKey === 'dips') {
      for (const dx of [-0.32, 0.32]) {
        const rail = new THREE.Mesh(track(new THREE.CylinderGeometry(0.025, 0.025, 1.25, 14)), chromeMat);
        rail.rotation.x = Math.PI / 2;
        rail.position.set(dx, 1.12, 0);
        scene.add(rail);
        for (const dz of [-0.55, 0.55]) {
          const leg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.028, 0.028, 1.12, 12)), steelMat);
          leg.position.set(dx, 0.56, dz);
          scene.add(leg);
        }
      }
    } else if (['bench_press'].includes(animationKey)) {
      const bench = new THREE.Mesh(track(new THREE.BoxGeometry(0.34, 0.1, 1.2)), padMat);
      bench.position.set(0, 0.44, 0.1);
      scene.add(bench);
      const benchLeg = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 0.38, 0.9)), steelMat);
      benchLeg.position.set(0, 0.2, 0.1);
      scene.add(benchLeg);
    } else if (['boxing_combo', 'speed_bag'].includes(animationKey)) {
      const bag = new THREE.Mesh(track(new THREE.CylinderGeometry(0.2, 0.2, 1.2, 18)), redMat);
      bag.position.set(0, 1.35, 0.85);
      scene.add(bag);
    } else if (['planche', 'lsit', 'handstand', 'hspu', 'hspu90', 'one_arm_handstand'].includes(animationKey)) {
      for (const px of [-0.26, 0.26]) {
        const rail = new THREE.Mesh(track(new THREE.CylinderGeometry(0.022, 0.022, 0.52, 12)), chromeMat);
        rail.rotation.x = Math.PI / 2;
        rail.position.set(px, 0.12, 0);
        scene.add(rail);
      }
    }

    // Articulated 3D Athlete
    const athlete = createHumanAthlete({
      shirtColor: '#18181b',
      shortsColor: '#09090b',
      accentColor: '#dc2626',
      withBoxingGloves: animationKey === 'boxing_combo' || animationKey === 'boxing_footwork' || animationKey === 'speed_bag',
    });
    scene.add(athlete.root);

    // 3-Point Studio Lighting
    scene.add(new THREE.HemisphereLight('#cbd5e1', '#18181b', 0.9));
    const key = new THREE.DirectionalLight('#fff7ed', 1.8);
    key.position.set(3.5, 5.5, 4);
    if (!softwareGl) {
      key.castShadow = true;
      key.shadow.mapSize.set(1024, 1024);
      key.shadow.bias = -0.0005;
    }
    scene.add(key);

    const rim = new THREE.DirectionalLight('#f87171', 0.8);
    rim.position.set(-4, 3, -4);
    scene.add(rim);

    const onResize = () => {
      if (!container) return;
      const rw = container.clientWidth || 560;
      const rh = container.clientHeight || 420;
      camera.aspect = rw / rh;
      camera.updateProjectionMatrix();
      renderer.setSize(rw, rh);
    };
    window.addEventListener('resize', onResize);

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
      if (isPlayingRef.current) {
        animTimeRef.current += dt * speedRef.current;
      }
      animateExercisePose(athlete, animationKey, animTimeRef.current);
      controls.update();
      renderer.render(scene, camera);

      if (softwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      controls.dispose();
      envTex.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, [animationKey]);

  if (webglUnavailable) {
    return (
      <div className="w-full h-[380px] rounded-xl bg-zinc-900 border border-white/10 flex flex-col items-center justify-center p-6 text-center">
        <p className="font-display text-2xl font-bold text-white">{exerciseName}</p>
        <p className="text-sm text-zinc-400 mt-2 max-w-md">
          3D WebGL preview is unavailable on this browser. Follow the step-by-step form breakdown and level prescriptions below.
        </p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[380px] md:h-[440px] rounded-xl overflow-hidden bg-[#0c0c0f] border border-white/10">
      <div ref={mountRef} className="w-full h-full" />

      <div className="absolute top-3 left-3 bg-zinc-950/85 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-zinc-300 pointer-events-none">
        3D Biomechanical Demo · Drag to rotate 360° · Scroll to zoom
      </div>

      <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 bg-zinc-950/90 border border-white/10 rounded-lg px-3 py-2">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setIsPlaying((p) => !p)}
            className="px-3 py-1.5 rounded-md bg-red-600 hover:bg-red-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isPlaying ? 'Pause' : 'Play'}
          </button>
          <button
            onClick={() => {
              animTimeRef.current = 0;
              setIsPlaying(true);
            }}
            className="px-3 py-1.5 rounded-md bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium flex items-center gap-1.5 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Replay
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          {([0.5, 1, 1.5] as const).map((s) => (
            <button
              key={s}
              onClick={() => setSpeed(s)}
              className={`px-2.5 py-1 rounded-md text-xs font-mono-tabular transition-colors ${
                speed === s ? 'bg-white text-zinc-950 font-semibold' : 'bg-zinc-900 text-zinc-400 hover:text-white'
              }`}
            >
              {s}x
            </button>
          ))}
          <button
            onClick={() => resetCamRef.current?.()}
            className="px-2.5 py-1 rounded-md text-xs bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-white/10 transition-colors"
          >
            Reset Angle
          </button>
        </div>
      </div>
    </div>
  );
};
