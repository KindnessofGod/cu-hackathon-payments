"use client";
/* Sophie as a liquid character (Three.js metaballs). She sits as a glossy
   green drop, a little droplet hops off her and splashes back, then she
   pulls herself up into a person, waves, and melts back down. Decorative. */
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { MarchingCubes } from "three/examples/jsm/objects/MarchingCubes.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

type V = [number, number, number];
// [x, y, z, strength] in the 0..1 marching-cubes box
const BODY: V[] = [
  [.5, .775, .5],  // 0 head
  [.5, .665, .5],  // 1 neck
  [.5, .56, .5],   // 2 chest
  [.5, .45, .5],   // 3 waist
  [.38, .58, .5],  // 4 left shoulder
  [.35, .49, .5],  // 5 left elbow
  [.32, .39, .5],  // 6 left hand, resting
  [.62, .6, .5],   // 7 right shoulder
  [.665, .675, .5], // 8 right elbow
  [.69, .755, .5],  // 9 right hand, waving
  [.42, .3, .5],   // 10 puddle she rises from
  [.58, .3, .5],   // 11 puddle
];
const STR = [.55, .17, .56, .47, .27, .2, .2, .27, .2, .21, .5, .5];
// resting drop: everything gathered low, so she reads as one glossy drop
const BLOB: V[] = BODY.map((_, i) => [.5 + .06 * Math.cos(i * 2.4), .34 + .03 * Math.sin(i * 1.9), .5 + .05 * Math.sin(i * 2.4)]);
const EYE_Z = .14;
const ease = (t: number) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function SophieLiquid() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); } catch { return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pm = new THREE.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
    const camera = new THREE.PerspectiveCamera(30, 1, .1, 100);
    camera.position.set(0, 0, 9.2);
    const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(-3, 4, 5); scene.add(key);

    const mat = new THREE.MeshPhysicalMaterial({ color: 0x12935c, roughness: .1, envMapIntensity: .7, metalness: 0, clearcoat: 1, clearcoatRoughness: .08, sheen: .4, sheenColor: new THREE.Color(0xc9f27a) });
    const mc = new MarchingCubes(56, mat, false, false, 60000);
    mc.scale.setScalar(2.6);
    scene.add(mc);
    // two little eyes that appear once she stands up (and blink)
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x0b2219, roughness: .3 });
    const eyes = [-1, 1].map((side) => { const e = new THREE.Mesh(new THREE.SphereGeometry(.028, 16, 12), eyeMat); e.userData.side = side; mc.add(e); return e; });

    const size = () => {
      const w = el.clientWidth, h = el.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix();
    };
    size();
    const ro = new ResizeObserver(size); ro.observe(el);

    const CYCLE = 9; // seconds: drop 3s, rise 1.2s, wave 3.4s, melt 1.4s
    const morphAt = (s: number) => (s < 3 ? 0 : s < 4.2 ? ease((s - 3) / 1.2) : s < 7.6 ? 1 : 1 - ease((s - 7.6) / 1.4));
    const draw = (t: number) => {
      const s = reduce ? 5 : t % CYCLE;
      const m = morphAt(s);
      mc.reset();
      for (let i = 0; i < BODY.length; i++) {
        const a = BLOB[i], b = BODY[i];
        const wob = .012 * Math.sin(t * 2.2 + i * 1.7) * (1 - m * .6);
        let x = a[0] + (b[0] - a[0]) * m + wob;
        let y = a[1] + (b[1] - a[1]) * m + .01 * Math.sin(t * 1.6 + i);
        if (i === 9 || i === 8) { x += (i === 9 ? .05 : .02) * m * Math.sin(t * 7); y += .02 * m * Math.cos(t * 7); } // wave
        if (i === 0) x += .012 * m * Math.sin(t * 1.3); // head tilt
        mc.addBall(x, y, a[2] + (b[2] - a[2]) * m + wob, (1 - m) * .32 + m * STR[i], 12);
      }
      // the cheeky droplet: hops off the drop and splashes back in
      if (!reduce && s < 3) {
        const p = Math.min(1, Math.max(0, (s - .6) / 1.6));
        const hop = Math.sin(p * Math.PI);
        mc.addBall(.5 + .16 * p - .08, .4 + .34 * hop, .5, .14 * (p > 0 && p < 1 ? 1 : 0), 12);
      }
      const hx = BODY[0][0] * 2 - 1 + .024 * m * Math.sin(t * 1.3), hy = BODY[0][1] * 2 - 1;
      const blink = reduce ? 1 : (t % 3.7 < .12 ? .15 : 1);
      for (const e of eyes) {
        e.visible = m > .85;
        e.position.set(hx + e.userData.side * .05, hy + .01, EYE_Z);
        e.scale.set(1, blink * 1.25, 1);
      }
      mc.update();
      mc.rotation.y = .25 * Math.sin(t * .5);
      renderer.render(scene, camera);
    };

    let raf = 0, visible = true, frozen: number | null = null;
    const t0 = performance.now();
    const loop = () => { if (visible) draw(frozen ?? (performance.now() - t0) / 1000); raf = requestAnimationFrame(loop); };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(el);
    if (reduce) draw(5); else loop();
    (el as HTMLDivElement & { sophieSeek?: (t: number) => void }).sophieSeek = (t: number) => { frozen = t; draw(t); }; // for screenshots

    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); mc.geometry.dispose(); eyeMat.dispose(); eyes.forEach((e) => e.geometry.dispose()); mat.dispose(); pm.dispose(); renderer.dispose(); renderer.domElement.remove(); };
  }, []);
  return <div ref={host} className="sf sl" aria-hidden="true" />;
}
