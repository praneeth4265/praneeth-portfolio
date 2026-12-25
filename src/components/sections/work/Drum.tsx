import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import type { ThreeEvent } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';

/**
 * The work drum: project frames bent onto a cylinder. One mutable state object is shared
 * with the section (scroll, drag, clicks write to it; the frame loop reads it), so nothing
 * here re-renders React while it spins.
 */

import { GAP, R, REPEAT, drumStep, frontPanel } from './drum-math';
import type { DrumState } from './drum-math';
import { setCursorOverride } from '@/components/cursor/cursor-store';

const vertex = /* glsl */ `
  uniform float uVel;
  uniform float uHover;
  varying vec2 vUv;
  varying float vDepth;
  void main() {
    vUv = uv;
    vec3 p = position;
    float bend = sin(uv.x * 3.14159265);
    // Speed stretches the middle of the frame; hover lifts it off the drum.
    p.y *= 1.0 + min(abs(uVel), 6.0) * 0.022 * bend;
    p += normal * uHover * 0.16;
    vec4 world = modelMatrix * vec4(p, 1.0);
    vDepth = world.z;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const fragment = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uImgAspect;
  uniform float uPlaneAspect;
  uniform float uActive;
  uniform float uVel;
  uniform vec3 uBack;
  uniform vec3 uRing;
  varying vec2 vUv;
  varying float vDepth;

  vec2 cover(vec2 uv) {
    vec2 s = vec2(1.0);
    if (uPlaneAspect > uImgAspect) s.y = uImgAspect / uPlaneAspect;
    else s.x = uPlaneAspect / uImgAspect;
    return (uv - 0.5) * s + 0.5;
  }

  void main() {
    if (!gl_FrontFacing) {
      // The back of a frame: the stage tone, with a hairline edge so it reads as an object, not a hole.
      vec2 e = abs(vUv - 0.5) * 2.0;
      float edge = step(0.992, e.x) + step(0.985, e.y);
      gl_FragColor = vec4(mix(uBack, uRing * 0.35, clamp(edge, 0.0, 1.0)), 1.0);
      #include <colorspace_fragment>
      return;
    }
    vec2 uv = cover(vUv);
    // Chromatic split along the spin direction, only while it moves.
    float shift = clamp(uVel, -6.0, 6.0) * 0.0035;
    vec3 c;
    c.r = texture2D(uMap, uv + vec2(shift, 0.0)).r;
    c.g = texture2D(uMap, uv).g;
    c.b = texture2D(uMap, uv - vec2(shift, 0.0)).b;
    float g = dot(c, vec3(0.299, 0.587, 0.114));
    c = mix(vec3(g) * 0.85, c, 0.15 + 0.85 * uActive);
    // Frames turning away fall into the dark.
    c *= mix(0.07, 1.0, pow(smoothstep(0.6, 3.95, vDepth), 1.7));
    // Selection ring, Figma-style, on the active frame.
    vec2 d = abs(vUv - 0.5) * 2.0;
    float ring = step(0.988, d.x) + step(0.978, d.y);
    c = mix(c, uRing, clamp(ring, 0.0, 1.0) * uActive);
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
  }
`;

interface PanelProps {
  index: number;
  step: number;
  texture: THREE.Texture;
  height: number;
  state: React.RefObject<DrumState>;
  visVel: React.RefObject<number>;
  active: React.RefObject<number>;
  hovered: React.RefObject<number>;
  grade: React.RefObject<Grade>;
  onPick: (panel: number) => void;
  onHover: (panel: number) => void;
}

/** The active project's light, as three.js colours: the ring and the backface tint. */
export interface Grade {
  ring: THREE.Color;
  back: THREE.Color;
}

const Panel: React.FC<PanelProps> = ({ index, step, texture, height, state, visVel, active, hovered, grade, onPick, onHover }) => {
  const theta = step * GAP;
  const geometry = useMemo(
    () => new THREE.CylinderGeometry(R, R, height, 40, 1, true, index * step - theta / 2, theta),
    [index, step, theta, height],
  );
  const material = useMemo(() => {
    const img = texture.image as { width: number; height: number } | undefined;
    return new THREE.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      side: THREE.DoubleSide,
      uniforms: {
        uMap: { value: texture },
        uImgAspect: { value: img ? img.width / img.height : 1 },
        uPlaneAspect: { value: (R * theta) / height },
        uActive: { value: 0 },
        uVel: { value: 0 },
        uHover: { value: 0 },
        uBack: { value: grade.current.back.clone() },
        uRing: { value: grade.current.ring.clone() },
      },
    });
    // The grade is read once to seed the uniforms; useFrame eases them toward it after that.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [texture, theta, height]);

  useEffect(() => () => {
    geometry.dispose();
    material.dispose();
  }, [geometry, material]);

  useFrame((_, delta) => {
    const u = material.uniforms;
    const k = 1 - Math.pow(0.0015, delta);
    u.uActive.value += ((active.current === index ? 1 : 0) - u.uActive.value) * k;
    u.uHover.value += ((hovered.current === index && !state.current.dragging ? 1 : 0) - u.uHover.value) * k;
    u.uVel.value = visVel.current;
    // The grade crossfades with the stage behind it.
    (u.uRing.value as THREE.Color).lerp(grade.current.ring, k * 0.35);
    (u.uBack.value as THREE.Color).lerp(grade.current.back, k * 0.35);
  });

  const click = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (state.current.moved > 6) return;
    onPick(index);
  };

  return (
    <mesh
      geometry={geometry}
      material={material}
      onClick={click}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover(index);
      }}
      onPointerOut={() => onHover(-1)}
    />
  );
};

interface SceneProps {
  images: string[];
  state: React.RefObject<DrumState>;
  onActive: (panel: number) => void;
  /** CSS colours for the active project's ring and backface. */
  ringColor: string;
  backColor: string;
  onPick: (panel: number) => void;
}

const Scene: React.FC<SceneProps> = ({ images, state, onActive, onPick, ringColor, backColor }) => {
  const grade = useRef<Grade>({ ring: new THREE.Color(ringColor), back: new THREE.Color(backColor) });
  useEffect(() => {
    grade.current.ring.set(ringColor);
    grade.current.back.set(backColor);
  }, [ringColor, backColor]);
  const textures = useTexture(images);
  const { gl, camera } = useThree();
  const group = useRef<THREE.Group>(null);
  const tilt = useRef<THREE.Group>(null);
  const visVel = useRef(0);
  const last = useRef<number | null>(null);
  const active = useRef(-1);
  const hovered = useRef(-1);
  const panels = images.length * REPEAT;
  const step = drumStep(images.length);
  const height = R * step * GAP * 0.62;

  useEffect(() => {
    textures.forEach((t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
      t.needsUpdate = true;
    });
  }, [textures, gl]);

  const onHover = (panel: number) => {
    hovered.current = panel;
    // Side frames offer to come forward; the front frame keeps the stage's "drag".
    setCursorOverride(panel >= 0 && panel !== active.current ? 'select' : null);
  };
  useEffect(() => () => setCursorOverride(null), []);

  useFrame((_, rawDelta) => {
    const s = state.current;
    const dt = Math.min(rawDelta, 1 / 30);

    // Throw → land: a slightly under-damped spring carries the release velocity.
    if (!s.dragging && s.target !== null) {
      const k = 42;
      const c = 9.4;
      s.vel += ((s.target - s.angle) * k - s.vel * c) * dt;
      s.angle += s.vel * dt;
      if (Math.abs(s.target - s.angle) < 0.0004 && Math.abs(s.vel) < 0.003) {
        s.angle = s.target;
        s.vel = 0;
        s.target = null;
      }
    }

    const intro = s.intro;
    const wind = (1 - intro) * 1.1;
    const total = s.angle + s.scroll;
    if (group.current) group.current.rotation.y = total + wind;

    // Visual velocity (scroll + drag + spring), smoothed, drives the shader.
    if (last.current !== null) {
      const v = (total - last.current) / Math.max(dt, 1e-4);
      visVel.current += (v - visVel.current) * Math.min(1, dt * 12);
    }
    last.current = total;

    // Camera: dolly in as the section arrives, drift a little with the pointer.
    const cz = 10.6 + (1 - intro) * 4.5;
    camera.position.x += (s.px * 0.35 - camera.position.x) * Math.min(1, dt * 3);
    camera.position.y += (0.55 - s.py * 0.25 + (1 - intro) * 0.8 - camera.position.y) * Math.min(1, dt * 3);
    camera.position.z += (cz - camera.position.z) * Math.min(1, dt * 4);
    camera.lookAt(0, -1.0, 0);
    if (tilt.current) tilt.current.rotation.z = -0.05 + visVel.current * -0.006;

    const front = frontPanel(total + wind, step, panels);
    if (front !== active.current) {
      active.current = front;
      onActive(front);
    }
  });

  return (
    <group ref={tilt} rotation={[0.08, 0, -0.05]}>
      <group ref={group}>
        {Array.from({ length: panels }, (_, i) => (
          <Panel
            key={i}
            index={i}
            step={step}
            height={height}
            texture={textures[i % images.length]}
            state={state}
            visVel={visVel}
            active={active}
            hovered={hovered}
            grade={grade}
            onPick={onPick}
            onHover={onHover}
          />
        ))}
      </group>
    </group>
  );
};

interface DrumProps extends SceneProps {
  running: boolean;
}

export const Drum: React.FC<DrumProps> = ({ running, ...scene }) => (
  <Canvas
    frameloop={running ? 'always' : 'never'}
    dpr={[1, 1.75]}
    camera={{ fov: 30, position: [0, 0.55, 14], near: 0.1, far: 40 }}
    gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
    style={{ touchAction: 'pan-y' }}
  >
    <React.Suspense fallback={null}>
      <Scene {...scene} />
    </React.Suspense>
  </Canvas>
);

export default Drum;
