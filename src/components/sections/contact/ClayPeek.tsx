import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { tokenHex } from '@/lib/css-color';

/**
 * A plasticine me, peeking over the footer: swept-back hair, a full beard, a big grin. He
 * grabs the ledge, pulls himself up and watches the cursor. It is shot like stop motion: the
 * scene only updates twelve times a second, and each frame the clay "boils" a hair, the way
 * hand-moved models do. A click gets a boop.
 *
 * The ledge sits at LEDGE in world units. An invisible plane below it writes depth only, so
 * whatever is behind it (the neck, the head before it rises) is hidden, while the fingers hang
 * in front of it, over the footer.
 */

export const VIEW_H = 4.8;
export const LEDGE = -1.8;
const FPS = 12;
const S = 1.12; // overall scale of the figure
const OCCLUDER_Z = 1.3;

const usePalette = () =>
  useMemo(
    () => ({
      skin: tokenHex('--color-clay-skin', '#b07a55'),
      hair: tokenHex('--color-clay-hair', '#221a15'),
      ink: tokenHex('--color-clay-ink', '#1d1612'),
      iris: tokenHex('--color-clay-iris', '#4a3122'),
      mouth: tokenHex('--color-clay-mouth', '#80342b'),
      white: tokenHex('--color-clay-white', '#f6f1ea'),
      teeth: tokenHex('--color-clay-teeth', '#fbf8f2'),
      cheek: tokenHex('--color-clay-cheek', '#c47a62'),
      shirt: tokenHex('--color-clay-shirt', '#4d3427'),
    }),
    [],
  );

/** Fine, soft noise for a bump map: pressed clay, not a golf ball. */
function clayBump() {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d')!;
  g.fillStyle = 'rgb(128,128,128)';
  g.fillRect(0, 0, size, size);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 1400; i++) {
    const v = Math.round(118 + rnd() * 20);
    g.fillStyle = `rgba(${v},${v},${v},0.3)`;
    g.beginPath();
    g.arc(rnd() * size, rnd() * size, 1 + rnd() * 5, 0, Math.PI * 2);
    g.fill();
  }
  for (let i = 0; i < 16; i++) {
    g.strokeStyle = 'rgba(140,140,140,0.18)';
    g.lineWidth = 2 + rnd() * 3;
    g.beginPath();
    g.arc(rnd() * size, rnd() * size, 8 + rnd() * 16, rnd() * 6, rnd() * 6 + 1.2);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(2, 2);
  return t;
}

const useClay = (p: ReturnType<typeof usePalette>) =>
  useMemo(() => {
    const bump = clayBump();
    const clay = (color: string, roughness = 0.78, bumpScale = 0.5) =>
      new THREE.MeshStandardMaterial({ color, roughness, metalness: 0, bumpMap: bump, bumpScale });
    return {
      skin: clay(p.skin, 0.72, 0.35),
      hair: clay(p.hair, 0.42, 0.9),
      beard: clay(p.hair, 0.62, 1.2),
      shirt: clay(p.shirt, 0.8),
      ink: new THREE.MeshStandardMaterial({ color: p.ink, roughness: 0.25 }),
      iris: new THREE.MeshStandardMaterial({ color: p.iris, roughness: 0.3 }),
      white: new THREE.MeshStandardMaterial({ color: p.white, roughness: 0.3 }),
      shine: new THREE.MeshBasicMaterial({ color: p.white }),
      mouth: clay(p.mouth, 0.6, 0.2),
      teeth: new THREE.MeshStandardMaterial({ color: p.teeth, roughness: 0.35 }),
      cheek: new THREE.MeshStandardMaterial({ color: p.cheek, roughness: 0.9, transparent: true, opacity: 0.45, depthWrite: false }),
      occluder: new THREE.MeshBasicMaterial({ colorWrite: false }),
    };
  }, [p]);

type V3 = [number, number, number];

/** The hair: a cap, then locks swept up and back from the forehead, the way he wears it. */
const LOCKS: { p: V3; r: V3; s: V3 }[] = [
  // the front quiff, rising off the forehead
  { p: [-0.32, 0.86, 0.5], r: [-0.9, 0.1, 0.35], s: [0.34, 0.26, 0.5] },
  { p: [0.05, 0.94, 0.5], r: [-1.0, 0, -0.1], s: [0.38, 0.28, 0.52] },
  { p: [0.4, 0.86, 0.44], r: [-0.9, -0.1, -0.4], s: [0.34, 0.25, 0.5] },
  // the crown
  { p: [-0.5, 0.92, 0.05], r: [-0.4, 0.3, 0.6], s: [0.38, 0.27, 0.52] },
  { p: [0.0, 1.02, 0.05], r: [-0.3, 0, 0], s: [0.44, 0.28, 0.58] },
  { p: [0.5, 0.92, 0.02], r: [-0.4, -0.3, -0.6], s: [0.38, 0.27, 0.52] },
  // the sides, swept back over the ears
  { p: [-0.82, 0.5, -0.05], r: [0.2, 0.5, 0.9], s: [0.26, 0.34, 0.5] },
  { p: [0.82, 0.5, -0.05], r: [0.2, -0.5, -0.9], s: [0.26, 0.34, 0.5] },
  // the back
  { p: [-0.4, 0.62, -0.62], r: [0.6, 0.2, 0.3], s: [0.42, 0.34, 0.4] },
  { p: [0.4, 0.62, -0.62], r: [0.6, -0.2, -0.3], s: [0.42, 0.34, 0.4] },
  { p: [0, 0.3, -0.82], r: [0.8, 0, 0], s: [0.5, 0.36, 0.34] },
  // stray curls at the tips, for life
  { p: [-0.62, 1.02, 0.42], r: [0, 0, 0.8], s: [0.14, 0.12, 0.16] },
  { p: [0.24, 1.1, 0.3], r: [0, 0, -0.4], s: [0.13, 0.11, 0.15] },
  { p: [0.7, 0.96, 0.32], r: [0, 0, -0.9], s: [0.13, 0.11, 0.15] },
];

const Ortho: React.FC = () => {
  const { camera, size } = useThree();
  useEffect(() => {
    const cam = camera as THREE.OrthographicCamera;
    cam.zoom = size.height / VIEW_H;
    cam.updateProjectionMatrix();
  }, [camera, size]);
  return null;
};

interface FigureProps {
  visible: boolean;
  still: boolean;
  pointer: React.RefObject<{ x: number; y: number }>;
  boop: React.RefObject<number>;
}

const Figure: React.FC<FigureProps> = ({ visible, still, pointer, boop }) => {
  const m = useClay(usePalette());

  const head = useRef<THREE.Group>(null);
  const squash = useRef<THREE.Group>(null);
  const hands = useRef<THREE.Group>(null);
  const looks = useRef<THREE.Group[]>([]);
  const lids = useRef<THREE.Group>(null);
  const grin = useRef<THREE.Group>(null);
  const brows = useRef<THREE.Group>(null);

  const s = useRef({ hand: 0, handV: 0, rise: 0, riseV: 0, tick: 0, blinkAt: 30, blink: 0, squash: 0, squashV: 0, grin: 0, lx: 0, ly: 0 });

  useFrame(() => {
    const st = s.current;
    st.tick++;
    const boil = (k: number) => (still ? 0 : (Math.random() - 0.5) * k);

    if (still) {
      st.hand = 1;
      st.rise = 1;
    } else {
      // Hands grab first, then he pulls himself up
      st.handV = (st.handV + ((visible ? 1 : 0) - st.hand) * 0.4) * 0.5;
      st.hand += st.handV;
      st.riseV = (st.riseV + ((visible && st.hand > 0.85 ? 1 : 0) - st.rise) * 0.3) * 0.55;
      st.rise += st.riseV;
    }

    // A boop: squash, stretch, settle, and a bigger grin
    if (boop.current) {
      st.squashV -= 0.55;
      st.grin = 1;
      boop.current = 0;
    }
    st.squashV = (st.squashV - st.squash * 0.45) * 0.62;
    st.squash += st.squashV;
    st.grin *= 0.9;

    const p = pointer.current ?? { x: 0, y: 0 };
    st.lx += (p.x - st.lx) * 0.5;
    st.ly += (p.y - st.ly) * 0.5;

    if (head.current) {
      const bob = still ? 0 : Math.sin(st.tick * 0.35) * 0.025;
      head.current.position.set(boil(0.015), -3.9 + st.rise * 3.45 + bob + boil(0.012), 0);
      head.current.rotation.set(-st.ly * 0.16 + boil(0.015), st.lx * 0.3 + boil(0.015), -st.lx * 0.06 + 0.05 + boil(0.02));
    }
    if (squash.current) {
      const q = st.squash;
      squash.current.scale.set(1 - q * 0.15, 1 + q * 0.18, 1 - q * 0.08);
    }
    if (hands.current) hands.current.position.y = -0.9 + st.hand * 0.9 + boil(0.008);
    for (const g of looks.current) g?.position.set(st.lx * 0.055, st.ly * 0.045, 0);

    if (!still && st.tick >= st.blinkAt) {
      st.blink = 2;
      st.blinkAt = st.tick + 28 + Math.floor(Math.random() * 40);
    }
    if (lids.current) lids.current.scale.y = st.blink > 0 ? 0.1 : 1;
    if (st.blink > 0) st.blink--;

    if (grin.current) {
      const g = st.grin;
      grin.current.scale.set(1 + g * 0.18, 1 + g * 0.45, 1);
    }
    if (brows.current) brows.current.position.y = st.grin * 0.07 + st.ly * 0.02;
  });

  return (
    <group scale={S}>
      {/* The ledge's mask: depth only */}
      <mesh position={[0, LEDGE / S - 5, OCCLUDER_Z / S]} renderOrder={-1} material={m.occluder}>
        <planeGeometry args={[30, 10]} />
      </mesh>

      <group ref={head}>
        <group ref={squash}>
          {/* Neck and collar, mostly behind the ledge */}
          <mesh position={[0, -1.25, -0.12]} material={m.skin}>
            <cylinderGeometry args={[0.36, 0.42, 1.0, 24]} />
          </mesh>
          <mesh position={[0, -1.72, -0.1]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.7]} material={m.shirt}>
            <torusGeometry args={[0.46, 0.13, 12, 32]} />
          </mesh>

          {/* Head */}
          <mesh scale={[0.92, 1.0, 0.9]} material={m.skin}>
            <sphereGeometry args={[1, 48, 40]} />
          </mesh>
          {[-1, 1].map((side) => (
            <mesh key={side} position={[side * 0.9, 0.0, -0.04]} scale={[0.12, 0.21, 0.15]} material={m.skin}>
              <sphereGeometry args={[1, 20, 16]} />
            </mesh>
          ))}

          {/* Hair */}
          <mesh position={[0, 0.36, -0.1]} scale={[0.96, 0.66, 0.92]} material={m.hair}>
            <sphereGeometry args={[1, 40, 32, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
          </mesh>
          {LOCKS.map((l, i) => (
            <mesh key={i} position={l.p} rotation={l.r} scale={l.s} material={m.hair}>
              <sphereGeometry args={[1, 24, 18]} />
            </mesh>
          ))}

          {/* Beard: a jaw of clay under the face, and a moustache */}
          <mesh position={[0, -0.6, 0.1]} scale={[0.8, 0.48, 0.76]} material={m.beard}>
            <sphereGeometry args={[1, 40, 32]} />
          </mesh>
          {[-1, 1].map((side) => (
            <mesh key={side} position={[side * 0.15, -0.3, 0.89]} rotation={[0, 0, side * 1.3]} material={m.beard}>
              <capsuleGeometry args={[0.045, 0.16, 6, 12]} />
            </mesh>
          ))}

          {/* The grin: a smile with teeth, sitting in the beard */}
          <group ref={grin} position={[0, -0.45, 0.9]}>
            <mesh scale={[0.32, 0.16, 0.08]} material={m.mouth}>
              <sphereGeometry args={[1, 24, 16, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5]} />
            </mesh>
            <mesh position={[0, -0.03, 0.04]} scale={[0.26, 0.06, 0.05]} material={m.teeth}>
              <sphereGeometry args={[1, 20, 12]} />
            </mesh>
          </group>

          {/* Nose */}
          <mesh position={[0, -0.1, 0.92]} scale={[1.1, 0.9, 1]} material={m.skin}>
            <sphereGeometry args={[0.13, 24, 18]} />
          </mesh>
          {/* Cheeks */}
          {[-1, 1].map((side) => (
            <mesh key={side} position={[side * 0.5, -0.1, 0.74]} scale={[1, 0.6, 0.3]} material={m.cheek}>
              <sphereGeometry args={[0.13, 16, 12]} />
            </mesh>
          ))}

          {/* Eyes: white, a brown iris, a pupil and a catchlight; the whole eye blinks */}
          <group ref={lids} position={[0, 0.14, 0]}>
            {[-1, 1].map((side, k) => (
              <group key={side} position={[side * 0.31, 0, 0.76]}>
                <mesh scale={[1, 1.12, 0.62]} material={m.white}>
                  <sphereGeometry args={[0.17, 24, 18]} />
                </mesh>
                <group
                  ref={(g) => {
                    if (g) looks.current[k] = g;
                  }}
                >
                  <mesh position={[0, -0.01, 0.09]} scale={[1, 1.1, 0.5]} material={m.iris}>
                    <sphereGeometry args={[0.105, 20, 16]} />
                  </mesh>
                  <mesh position={[0, -0.01, 0.13]} scale={[1, 1.1, 0.5]} material={m.ink}>
                    <sphereGeometry args={[0.058, 16, 12]} />
                  </mesh>
                  <mesh position={[-0.035, 0.04, 0.155]} material={m.shine}>
                    <sphereGeometry args={[0.026, 10, 8]} />
                  </mesh>
                </group>
              </group>
            ))}
          </group>

          {/* Brows: thick and a little raised */}
          <group ref={brows}>
            {[-1, 1].map((side) => (
              <mesh key={side} position={[side * 0.31, 0.42, 0.8]} rotation={[0.2, 0, Math.PI / 2 - side * 0.16]} material={m.hair}>
                <capsuleGeometry args={[0.05, 0.2, 6, 12]} />
              </mesh>
            ))}
          </group>
        </group>
      </group>

      {/* Hands on the ledge, in rolled shirt sleeves, fingers over the edge */}
      <group ref={hands}>
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 1.34, LEDGE / S + 0.1, 1.42]} rotation={[0, 0, side * -0.06]}>
            <mesh position={[side * 0.18, 0.02, -0.42]} rotation={[0.9, 0, 0]} material={m.shirt}>
              <cylinderGeometry args={[0.2, 0.24, 0.5, 20]} />
            </mesh>
            <mesh scale={[0.44, 0.2, 0.34]} material={m.skin}>
              <sphereGeometry args={[1, 28, 20]} />
            </mesh>
            {[-1.5, -0.5, 0.5, 1.5].map((k) => (
              <mesh key={k} position={[k * 0.18, -0.22, 0.24]} rotation={[0.3, 0, k * -0.05]} material={m.skin}>
                <capsuleGeometry args={[0.078, 0.26, 6, 12]} />
              </mesh>
            ))}
          </group>
        ))}
      </group>
    </group>
  );
};

/** Drives the stop-motion clock: twelve renders a second while on screen. */
const Clock: React.FC<{ run: boolean }> = ({ run }) => {
  const { invalidate } = useThree();
  useEffect(() => {
    invalidate();
    if (!run) return;
    const id = window.setInterval(() => invalidate(), 1000 / FPS);
    return () => window.clearInterval(id);
  }, [run, invalidate]);
  return null;
};

export interface ClayPeekProps {
  visible: boolean;
  still: boolean;
}

const ClayPeek: React.FC<ClayPeekProps> = ({ visible, still }) => {
  const wrap = useRef<HTMLDivElement>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const boop = useRef(0);
  const light = useMemo(
    () => ({ sky: tokenHex('--color-clay-white', '#fff4e8'), ground: tokenHex('--color-clay-shirt', '#3b3550'), rim: tokenHex('--color-paper', '#f7f7fa') }),
    [],
  );

  useEffect(() => {
    if (still) return;
    const on = (e: PointerEvent) => {
      const r = wrap.current?.getBoundingClientRect();
      if (!r) return;
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height * 0.45;
      pointer.current.x = Math.max(-1, Math.min(1, (e.clientX - cx) / (window.innerWidth * 0.4)));
      pointer.current.y = Math.max(-1, Math.min(1, -(e.clientY - cy) / (window.innerHeight * 0.4)));
    };
    window.addEventListener('pointermove', on, { passive: true });
    return () => window.removeEventListener('pointermove', on);
  }, [still]);

  return (
    <div ref={wrap} className="h-full w-full" onClick={() => (boop.current = 1)}>
      <Canvas orthographic frameloop="demand" dpr={[1, 2]} camera={{ position: [0, 0, 10], near: 0.1, far: 40 }} gl={{ antialias: true, alpha: true }}>
        <Ortho />
        <Clock run={visible && !still} />
        <hemisphereLight args={[light.sky, light.ground, 1.1]} />
        <directionalLight position={[-3, 5, 7]} intensity={2.4} color={light.sky} />
        <directionalLight position={[4, 3, -6]} intensity={3.2} color={light.rim} />
        <directionalLight position={[3, -2, 5]} intensity={0.5} />
        <Figure visible={visible} still={still} pointer={pointer} boop={boop} />
      </Canvas>
    </div>
  );
};

export default ClayPeek;
