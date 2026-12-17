"use client";
/* Sophie: a living, liquid orb of light (Three.js shader). The surface flows
   like jelly, the rim glows lime, colours drift. Decorative; static frame for
   people who prefer reduced motion. */
import { useEffect, useRef } from "react";
import * as THREE from "three";

const NOISE = `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857; vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z); vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`;

const VERT = NOISE + `
uniform float uT; varying vec3 vN; varying vec3 vP; varying float vD;
void main(){
  float d = snoise(normal*0.9 + vec3(uT*0.3)) * 0.11;
  vD = d;
  vec3 pos = position + normal * d;
  vec4 mv = modelViewMatrix * vec4(pos,1.0);
  vN = normalize(normalMatrix * normal); vP = -mv.xyz;
  gl_Position = projectionMatrix * mv;
}`;

const FRAG = NOISE + `
uniform float uT; varying vec3 vN; varying vec3 vP; varying float vD;
void main(){
  vec3 n = normalize(vN); vec3 v = normalize(vP);
  float fres = pow(1.0 - max(dot(n,v),0.0), 2.4);
  vec3 deep = vec3(0.02,0.16,0.10), mid = vec3(0.10,0.62,0.40), mint = vec3(0.62,0.98,0.78), lime = vec3(0.79,0.95,0.48);
  float band = snoise(n*2.0 + vec3(0.0,uT*0.25,0.0))*0.5+0.5;
  vec3 col = mix(deep, mid, smoothstep(-0.12,0.16,vD) );
  col = mix(col, mint, band*0.35);
  col += lime * fres * 1.25;
  vec3 L = normalize(vec3(-0.5,0.8,0.6)); vec3 H = normalize(L+v);
  col += vec3(1.0) * pow(max(dot(n,H),0.0), 80.0) * 0.9;
  col += mint * pow(max(dot(n,normalize(vec3(0.6,-0.4,0.7))),0.0),6.0)*0.25;
  gl_FragColor = vec4(col, 1.0);
}`;

export function SophieOrb() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let r: THREE.WebGLRenderer;
    try { r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); } catch { return; }
    r.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    el.appendChild(r.domElement);
    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(32, 1, .1, 50); cam.position.z = 5.4;
    const uni = { uT: { value: 0 } };
    const mesh = new THREE.Mesh(new THREE.IcosahedronGeometry(1.1, 64), new THREE.ShaderMaterial({ uniforms: uni, vertexShader: VERT, fragmentShader: FRAG }));
    scene.add(mesh);
    // drifting sparks
    const N = 70, pos = new Float32Array(N * 3), seed = new Float32Array(N);
    for (let i = 0; i < N; i++) { const a = Math.random() * Math.PI * 2, rr = 1.6 + Math.random() * 1.1; pos[i * 3] = Math.cos(a) * rr; pos[i * 3 + 1] = (Math.random() - .5) * 3; pos[i * 3 + 2] = Math.sin(a) * rr * .5; seed[i] = Math.random(); }
    const pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const dot = document.createElement("canvas"); dot.width = dot.height = 32; const g = dot.getContext("2d")!; const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, "rgba(226,251,180,1)"); gr.addColorStop(1, "rgba(226,251,180,0)"); g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
    const pts = new THREE.Points(pg, new THREE.PointsMaterial({ size: .09, map: new THREE.CanvasTexture(dot), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    scene.add(pts);

    const size = () => { const w = el.clientWidth, h = el.clientHeight; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
    size(); const ro = new ResizeObserver(size); ro.observe(el);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frozen: number | null = null, raf = 0, visible = true;
    const draw = (t: number) => {
      uni.uT.value = t;
      mesh.rotation.y = t * .12; mesh.scale.setScalar(1 + .025 * Math.sin(t * 1.4));
      const p = pg.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < N; i++) { const y = ((seed[i] * 3 + t * (.08 + seed[i] * .12)) % 3) - 1.5; p.setY(i, y); }
      p.needsUpdate = true; pts.rotation.y = t * .05;
      r.render(scene, cam);
    };
    const t0 = performance.now();
    const loop = () => { if (visible) draw(frozen ?? (performance.now() - t0) / 1000); raf = requestAnimationFrame(loop); };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }); io.observe(el);
    if (reduce) draw(2); else loop();
    (el as HTMLDivElement & { seek?: (t: number) => void }).seek = (t) => { frozen = t; draw(t); };
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); r.dispose(); r.domElement.remove(); };
  }, []);
  return <div ref={host} className="hx-orb" aria-hidden="true" />;
}
