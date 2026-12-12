'use client';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { createNoise3D } from 'simplex-noise';
import { loadWorld, nationName, oceanMask, ownerOf, paintMap, type MapMode, type MapState, type World } from '@/lib/mapImage';
import { PLAYER_ID } from '@/lib/constants';
import { rng } from '@/data/avatarParts';

/** Point on the sphere matching three's SphereGeometry UVs. */
const onSphere = (u: number, v: number, r: number) => {
  const phi = u * Math.PI * 2, theta = v * Math.PI;
  return new THREE.Vector3(-r * Math.cos(phi) * Math.sin(theta), r * Math.cos(theta), r * Math.sin(phi) * Math.sin(theta));
};

function cloudTexture() {
  const w = 512, h = 256;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(w, h);
  const noise = createNoise3D(rng(99));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const p = onSphere(x / w, y / h, 1);
    const n = noise(p.x * 2.2, p.y * 4, p.z * 2.2) + noise(p.x * 6, p.y * 9, p.z * 6) * 0.5;
    const i = (y * w + x) * 4;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = 255;
    img.data[i + 3] = Math.max(0, n - 0.35) * 230;
  }
  ctx.putImageData(img, 0, 0);
  return new THREE.CanvasTexture(c);
}

interface Props { state?: MapState; playerName?: string; interactive?: boolean; mode?: MapMode; className?: string; onSelect?: (id: number) => void }
const EMPTY: MapState = { conquered: [], relations: null, playerColor: '#e5b93b' };

export default function GlobeView({ state = EMPTY, playerName = '', interactive = true, mode = 'earth', className = '', onSelect }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState('');
  const [error, setError] = useState('');
  const api = useRef<{ paint: (m: MapMode, s: MapState) => void } | null>(null);
  const latest = useRef({ mode, state, playerName, onSelect });
  latest.current = { mode, state, playerName, onSelect };

  useEffect(() => {
    const el = host.current!;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); }
    catch { setError('This browser cannot draw the 3D globe. Use the flat map instead.'); return; }
    let dead = false, raf = 0, world: World | null = null;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    let dist = 3.4;
    scene.add(new THREE.AmbientLight(0xbfd4ff, 0.85));
    const sun = new THREE.DirectionalLight(0xfff2dd, 2.3);
    sun.position.set(-3, 2, 4);
    camera.add(sun);
    scene.add(camera);

    const globe = new THREE.Group();
    scene.add(globe);
    const material = new THREE.MeshPhongMaterial({ color: 0x1b3a6b, shininess: 16, specular: new THREE.Color(0x3a5a80) });
    const earth = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), material);
    const clouds = new THREE.Mesh(new THREE.SphereGeometry(1.012, 64, 48), new THREE.MeshLambertMaterial({ map: cloudTexture(), transparent: true, opacity: 0.55, depthWrite: false }));
    globe.add(earth, clouds);
    // atmosphere: a soft blue glow that is strongest at the edge of the planet
    const glow = (radius: number, side: THREE.Side, power: number, strength: number) => new THREE.Mesh(new THREE.SphereGeometry(radius, 64, 48), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side,
      uniforms: { power: { value: power }, strength: { value: strength }, back: { value: side === THREE.BackSide ? 1 : 0 } },
      vertexShader: 'varying vec3 n; varying vec3 v; void main(){ vec4 p = modelViewMatrix * vec4(position,1.0); n = normalize(normalMatrix*normal); v = normalize(-p.xyz); gl_Position = projectionMatrix*p; }',
      fragmentShader: 'uniform float power; uniform float strength; uniform float back; varying vec3 n; varying vec3 v; void main(){ float d = dot(n,v); float a = back > 0.5 ? pow(clamp(-d*2.2,0.0,1.0), power) : pow(1.0-clamp(d,0.0,1.0), power); gl_FragColor = vec4(0.35,0.65,1.0, a*strength); }',
    }));
    scene.add(glow(1.018, THREE.FrontSide, 2.6, 0.9), glow(1.13, THREE.BackSide, 2.2, 0.75));
    const r = rng(5);
    const stars = new Float32Array(1500 * 3).map(() => (r() - 0.5) * 40);
    const starGeo = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(stars, 3));
    scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.03 })));
    const pin = new THREE.Mesh(new THREE.RingGeometry(0.022, 0.034, 32), new THREE.MeshBasicMaterial({ color: 0xffd76a, side: THREE.DoubleSide }));
    pin.visible = false;
    globe.add(pin);

    const paint = (m: MapMode, s: MapState) => {
      if (!world) return;
      const tex = new THREE.CanvasTexture(paintMap(world, m, m === 'alliances' ? s : { ...s, relations: null }));
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      material.map?.dispose();
      material.map = tex;
      material.bumpMap = tex;
      material.bumpScale = m === 'earth' ? 2.5 : 0;
      material.specularMap ??= new THREE.CanvasTexture(oceanMask(world));
      material.color.set(0xffffff);
      material.needsUpdate = true;
    };
    api.current = { paint };
    loadWorld().then((w) => {
      if (dead) return;
      world = w;
      paint(latest.current.mode, latest.current.state);
      const me = w.nations[PLAYER_ID - 1];
      const at = onSphere(me.x / w.w, me.y / w.h, 1.016);
      pin.position.copy(at);
      pin.lookAt(at.clone().multiplyScalar(2));
      pin.visible = interactive;
      // turn the player's island towards the camera
      globe.rotation.y = -Math.atan2(at.x, at.z);
      globe.rotation.x = Math.atan2(at.y, Math.hypot(at.x, at.z)) * 0.8;
    }, () => setError('Map failed to load. Reload the page.'));

    let drag: { x: number; y: number } | null = null;
    let idle = 0;
    const ray = new THREE.Raycaster();
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canvas = renderer.domElement;
    canvas.style.touchAction = 'none';
    const down = (e: PointerEvent) => { drag = { x: e.clientX, y: e.clientY }; travelled = 0; canvas.setPointerCapture(e.pointerId); move(e); };
    let travelled = 0, over = 0;
    const up = () => { if (drag && travelled < 8 && over) latest.current.onSelect?.(over); drag = null; };
    const move = (e: PointerEvent) => {
      if (drag) {
        travelled += Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y);
        globe.rotation.y += (e.clientX - drag.x) * 0.005 * (dist / 3.4);
        globe.rotation.x = Math.max(-1.3, Math.min(1.3, globe.rotation.x + (e.clientY - drag.y) * 0.005 * (dist / 3.4)));
        drag = { x: e.clientX, y: e.clientY };
        idle = 0;
      }
      if (!world) return;
      const b = canvas.getBoundingClientRect();
      ray.setFromCamera(new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1), camera);
      const uv = ray.intersectObject(earth)[0]?.uv;
      const id = uv ? world.ids[Math.floor((1 - uv.y) * world.h) * world.w + Math.floor(uv.x * world.w)] : 0;
      over = id ? ownerOf(id, latest.current.state.conquered) : 0;
      setHover(over ? nationName(over, latest.current.playerName) : '');
    };
    const wheel = (e: WheelEvent) => { e.preventDefault(); dist = Math.max(1.35, Math.min(5, dist * Math.exp(e.deltaY * 0.001))); };
    if (interactive) {
      canvas.addEventListener('pointerdown', down);
      canvas.addEventListener('pointerup', up);
      canvas.addEventListener('pointercancel', up);
      canvas.addEventListener('pointermove', move);
      canvas.addEventListener('wheel', wheel, { passive: false });
    }
    const resize = new ResizeObserver(() => {
      renderer.setSize(el.clientWidth, el.clientHeight);
      camera.aspect = el.clientWidth / Math.max(1, el.clientHeight);
      camera.updateProjectionMatrix();
    });
    resize.observe(el);
    const loop = (t: number) => {
      idle++;
      if (!drag && !still && idle > 240) globe.rotation.y += 0.0012;
      clouds.rotation.y += still ? 0 : 0.00035;
      pin.scale.setScalar(1 + (still ? 0 : Math.sin(t / 250) * 0.3));
      // keep the whole globe visible on narrow screens
      camera.position.z = dist / Math.min(1, camera.aspect * 1.1);
      renderer.render(scene, camera);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      dead = true;
      api.current = null;
      cancelAnimationFrame(raf);
      resize.disconnect();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mat = m.material as THREE.MeshBasicMaterial | undefined;
        mat?.map?.dispose();
        mat?.dispose();
      });
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    };
  }, [interactive]);

  useEffect(() => { api.current?.paint(mode, state); }, [mode, state]);

  return (
    <div className={`relative ${className}`}>
      <div ref={host} className="h-full w-full cursor-grab active:cursor-grabbing" aria-label="3D globe of the world" />
      {error && <p className="absolute inset-0 grid place-items-center p-6 text-center">{error}</p>}
      {interactive && hover && <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-black/70 px-4 py-1 font-semibold">{hover}</div>}
    </div>
  );
}
