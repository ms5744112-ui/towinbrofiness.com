import * as THREE from 'three';

function setAnisotropy(tex: THREE.Texture, renderer?: THREE.WebGLRenderer) {
  const maxAniso = renderer ? renderer.capabilities.getMaxAnisotropy() : 4;
  tex.anisotropy = Math.min(8, maxAniso || 4);
}

export function createRubberFloorTexture(renderer?: THREE.WebGLRenderer): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#15161a';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle rubber granule speckles
  for (let i = 0; i < 4500; i++) {
    const x = (i * 73) % 512;
    const y = ((i * 197) + Math.floor(i / 512) * 37) % 512;
    const r = (i % 13 === 0) ? 1.6 : 1;
    if (i % 41 === 0) {
      ctx.fillStyle = 'rgba(220, 38, 38, 0.22)';
    } else if (i % 3 === 0) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    } else {
      ctx.fillStyle = 'rgba(10, 10, 12, 0.45)';
    }
    ctx.fillRect(x, y, r, r);
  }

  // Tile seams (2x2 interlocking tiles)
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.6)';
  ctx.lineWidth = 3;
  ctx.strokeRect(0, 0, 256, 256);
  ctx.strokeRect(256, 0, 256, 256);
  ctx.strokeRect(0, 256, 256, 256);
  ctx.strokeRect(256, 256, 256, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 11);
  tex.colorSpace = THREE.SRGBColorSpace;
  setAnisotropy(tex, renderer);
  return tex;
}

export function createTurfLaneTexture(renderer?: THREE.WebGLRenderer): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#18181b';
  ctx.fillRect(0, 0, 512, 512);

  // Fine turf fiber noise
  for (let i = 0; i < 3000; i++) {
    const x = (i * 131) % 512;
    const y = (i * 257) % 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.25)';
    ctx.fillRect(x, y, 2, 2);
  }

  // Crimson lane borders and yard tick marks
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(0, 0, 18, 512);
  ctx.fillRect(494, 0, 18, 512);

  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  for (let y = 32; y < 512; y += 64) {
    ctx.fillRect(36, y, 40, 4);
    ctx.fillRect(436, y, 40, 4);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 5);
  tex.colorSpace = THREE.SRGBColorSpace;
  setAnisotropy(tex, renderer);
  return tex;
}

export function createOakPlatformTexture(renderer?: THREE.WebGLRenderer): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#5c4028';
  ctx.fillRect(0, 0, 512, 512);

  // Wood planks
  const plankCount = 8;
  const pw = 512 / plankCount;
  for (let p = 0; p < plankCount; p++) {
    const shade = (p % 2 === 0 ? 1 : -1) * 8;
    ctx.fillStyle = `rgb(${94 + shade}, ${66 + shade}, ${42 + shade})`;
    ctx.fillRect(p * pw, 0, pw - 2, 512);

    ctx.strokeStyle = 'rgba(40, 24, 12, 0.25)';
    ctx.lineWidth = 1;
    for (let g = 0; g < 18; g++) {
      const gx = p * pw + ((g * 7) % (pw - 4));
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx + ((g % 3) - 1) * 4, 512);
      ctx.stroke();
    }
  }

  // Center black rubber lifting strip
  ctx.fillStyle = '#141416';
  ctx.fillRect(156, 0, 200, 512);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(152, 0, 4, 512);
  ctx.fillRect(356, 0, 4, 512);

  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('TOWIN BRO', 256, 260);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  setAnisotropy(tex, renderer);
  return tex;
}

export function createConcreteWallTexture(renderer?: THREE.WebGLRenderer): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#1a1b20';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 3200; i++) {
    const x = (i * 101) % 512;
    const y = (i * 223) % 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.12)';
    ctx.fillRect(x, y, 3, 3);
  }

  // Architectural panel grid
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(0, 0, 256, 256);
  ctx.strokeRect(256, 0, 256, 256);
  ctx.strokeRect(0, 256, 256, 256);
  ctx.strokeRect(256, 256, 256, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  setAnisotropy(tex, renderer);
  return tex;
}

export function createSignTexture(
  title: string,
  subtitle: string,
  accentColor = '#dc2626',
  renderer?: THREE.WebGLRenderer,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#09090b';
  ctx.fillRect(0, 0, 1024, 256);

  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, 1012, 244);

  ctx.fillStyle = accentColor;
  ctx.fillRect(28, 32, 10, 192);

  ctx.fillStyle = '#fafafa';
  ctx.font = 'bold 74px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 64, 106);

  ctx.fillStyle = '#a1a1aa';
  ctx.font = '600 32px sans-serif';
  ctx.fillText(subtitle, 64, 178);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  setAnisotropy(tex, renderer);
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 62);
  grad.addColorStop(0, 'rgba(0,0,0,0.65)');
  grad.addColorStop(0.55, 'rgba(0,0,0,0.28)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
