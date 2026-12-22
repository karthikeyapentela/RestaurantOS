import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { lampPower, stage, TABLES, track, type Vec3 } from "@/lib/stage";
import {
  bowlGeometry, chairGeometry, cushionGeometry, cutleryGeometry, glassGeometry, plateGeometry, shadeGeometry, tableGeometry, trayGeometry,
} from "./geometry";
import { Box, Brass, getGlow, Instances } from "./parts";
import { kitchenScreen, seeded, tableCard, ticket, woodFloor } from "./textures";

const DEPTH = 18;
const LAMP_Y = 2.05;
const TOP = 0.78;
const WALL = "#3a4f49";
const FEATURED = 2; // table 3 gets the thali and the close-up

function Lamp({ index, shadows }: { index: number; shadows: boolean }) {
  const [x, z] = TABLES[index];
  const light = useRef<THREE.SpotLight>(null);
  const bulb = useRef<THREE.MeshStandardMaterial>(null);
  const halo = useRef<THREE.SpriteMaterial>(null);
  const shade = useMemo(() => shadeGeometry(), []);
  const target = useMemo(() => {
    const object = new THREE.Object3D();
    object.position.set(x, 0, z);
    return object;
  }, [x, z]);

  useFrame(({ clock }) => {
    const choosing = track([[3.9, 0], [4.15, 1], [4.85, 1], [5.05, 0]], stage.t);
    const chosen = stage.table === index + 1 ? 1.7 : 0.22;
    const flicker = 1 + Math.sin(clock.elapsedTime * 2.1 + index * 9) * 0.015;
    const power = lampPower(index, stage.t) * (1 + (chosen - 1) * choosing) * flicker;
    if (light.current) light.current.intensity = 30 * power;
    if (bulb.current) bulb.current.emissiveIntensity = 4 * power;
    if (halo.current) halo.current.opacity = Math.min(0.6, 0.42 * power);
  });

  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 3.25, 0]}><cylinderGeometry args={[0.006, 0.006, 2, 6]} /><meshStandardMaterial color="#101010" /></mesh>
      <mesh geometry={shade} position={[0, LAMP_Y, 0]}><meshStandardMaterial color="#a87b3c" metalness={0.9} roughness={0.34} side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, LAMP_Y + 0.05, 0]}>
        <sphereGeometry args={[0.055, 16, 12]} />
        <meshStandardMaterial ref={bulb} color="#ffe2b0" emissive="#ffb35c" />
      </mesh>
      <sprite position={[0, LAMP_Y, 0]} scale={1.5}>
        <spriteMaterial ref={halo} map={getGlow()} color="#ffa64d" transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
      <primitive object={target} position={[0, 0, 0]} />
      <spotLight
        ref={light} target={target} position={[0, LAMP_Y + 0.02, 0]} color="#ffc78c" angle={1.12} penumbra={0.75} distance={7} decay={1.7}
        castShadow={shadows} shadow-mapSize={[512, 512]} shadow-bias={-0.002} shadow-normalBias={0.02} shadow-camera-near={0.3} shadow-radius={5}
      />
    </group>
  );
}

/** Soft light the lamps throw back off the walls and ceiling, which spotlights alone don't give. */
function Bounce() {
  const lights = useRef<THREE.Group>(null);
  useFrame(() => {
    const lit = TABLES.reduce((sum, _, i) => sum + lampPower(i, stage.t), 0) / TABLES.length;
    // brighter while the visitor is on the street, so the windows glow
    const glow = track([[0.5, 4], [1, 1]], stage.t);
    lights.current?.children.forEach((light) => { (light as THREE.PointLight).intensity = 17 * lit * glow; });
  });
  return (
    <group ref={lights}>
      {[-3, -9, -15].map((z) => <pointLight key={z} position={[0, 3, z]} color="#ffb877" distance={11} decay={1.5} />)}
    </group>
  );
}

/** Light running from every table to the kitchen: the "everything connected" moment. */
function Connections() {
  const lines = useRef<THREE.Group>(null);
  const curves = useMemo(
    () => TABLES.map(([x, z]) => new THREE.CatmullRomCurve3([
      new THREE.Vector3(x, LAMP_Y + 0.28, z), new THREE.Vector3(x * 0.9, 3.35, z - 0.3),
      new THREE.Vector3(x * 0.4, 3.6, (z - DEPTH) / 2), new THREE.Vector3(x * 0.12, 3.35, -DEPTH + 0.4),
    ])),
    [],
  );
  const tubes = useMemo(() => curves.map((c) => new THREE.TubeGeometry(c, 60, 0.009, 5)), [curves]);

  useFrame(({ clock }) => {
    const shown = track([[2.3, 0], [2.9, 1], [3.9, 1], [4.05, 0]], stage.t);
    if (!lines.current) return;
    lines.current.visible = shown > 0;
    lines.current.children.forEach((child, i) => {
      const [tube, pulse] = child.children as [THREE.Mesh, THREE.Sprite];
      const drawn = THREE.MathUtils.clamp(shown * 2 - i * 0.12, 0, 1);
      tube.geometry.setDrawRange(0, Math.floor(drawn * 60) * 30);
      pulse.visible = drawn === 1;
      pulse.position.copy(curves[i].getPoint((clock.elapsedTime * 0.22 + i * 0.37) % 1));
    });
  });

  return (
    <group ref={lines}>
      {tubes.map((tube, i) => (
        <group key={i}>
          <mesh geometry={tube}><meshBasicMaterial color="#ffb65e" transparent opacity={0.75} toneMapped={false} /></mesh>
          <sprite scale={0.36}><spriteMaterial map={getGlow()} color="#ffd9a0" transparent depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>
        </group>
      ))}
    </group>
  );
}

function Kitchen() {
  const tickets = useRef<THREE.Group>(null);
  const screen = useRef<THREE.MeshBasicMaterial>(null);
  const heat = useRef<THREE.PointLight>(null);
  const { paper, display, slips } = useMemo(() => {
    const rand = seeded(31);
    return {
      paper: ticket(),
      display: kitchenScreen(),
      slips: Array.from({ length: 22 }, (_, i) => ({
        x: -2.3 + (i % 11) * 0.46 + (rand() - 0.5) * 0.2, y: 2.27 - (i > 10 ? 0.16 : 0) - rand() * 0.05, z: 0.1 + i * 0.002, tilt: (rand() - 0.5) * 0.28,
      })),
    };
  }, []);

  useFrame(() => {
    const { t } = stage;
    const waiting = track([[1.1, 3], [1.85, 22], [2.15, 22], [2.5, 0]], t);
    tickets.current?.children.forEach((slip, i) => { slip.visible = (i * 7) % 22 < waiting; });
    screen.current?.color.setScalar(track([[2.1, 0.03], [2.3, 1]], t));
    if (heat.current) heat.current.intensity = track([[0.9, 14], [1.2, 7], [2.1, 7], [2.5, 16]], t);
  });

  return (
    <group position={[0, 0, -DEPTH]}>
      {/* the wall around the pass */}
      <Box at={[0, 0.5, 0]} size={[12, 1, 0.2]} color={WALL} />
      <Box at={[0, 3.4, 0]} size={[12, 1.7, 0.2]} color={WALL} />
      <Box at={[-4.35, 1.8, 0]} size={[3.3, 1.7, 0.2]} color={WALL} />
      <Box at={[4.35, 1.8, 0]} size={[3.3, 1.7, 0.2]} color={WALL} />
      <mesh position={[0, 1.02, 0.12]} receiveShadow><boxGeometry args={[5.6, 0.06, 0.6]} /><meshStandardMaterial color="#9aa0a3" metalness={0.9} roughness={0.32} /></mesh>
      <mesh position={[0, 2.42, 0.1]}><boxGeometry args={[5.4, 0.05, 0.03]} /><meshStandardMaterial color="#9aa0a3" metalness={0.9} roughness={0.3} /></mesh>
      <group ref={tickets}>
        {slips.map((s, i) => (
          <mesh key={i} position={[s.x, s.y, s.z]} rotation={[0, 0, s.tilt]}>
            <planeGeometry args={[0.2, 0.35]} />
            <meshStandardMaterial map={paper} side={THREE.DoubleSide} emissive="#8a7a60" emissiveIntensity={0.25} />
          </mesh>
        ))}
      </group>
      <Box at={[0, 3.18, 0.13]} size={[2.06, 1.08, 0.08]} color="#0d0f10" />
      <mesh position={[0, 3.18, 0.18]}><planeGeometry args={[1.96, 0.98]} /><meshBasicMaterial ref={screen} map={display} toneMapped={false} /></mesh>
      {/* the kitchen behind it */}
      <Box at={[0, 2, -3]} size={[7, 4, 0.1]} color="#4b5254" />
      <Box at={[-3.5, 2, -1.5]} size={[0.1, 4, 3]} color="#4b5254" />
      <Box at={[3.5, 2, -1.5]} size={[0.1, 4, 3]} color="#4b5254" />
      <mesh position={[0, 0.94, -2.4]}><boxGeometry args={[6.6, 0.08, 1]} /><meshStandardMaterial color="#8d9497" metalness={0.85} roughness={0.35} /></mesh>
      <mesh position={[0, 2.6, -2.5]}><boxGeometry args={[4, 0.6, 0.9]} /><meshStandardMaterial color="#8d9497" metalness={0.9} roughness={0.3} /></mesh>
      {[-1.6, -0.7, 0.5, 1.5].map((x, i) => (
        <mesh key={x} position={[x, 1.1 + (i % 2) * 0.05, -2.3]}><cylinderGeometry args={[0.2, 0.18, 0.24 + (i % 2) * 0.1, 24]} /><meshStandardMaterial color={i % 2 ? "#a86a3c" : "#7d8386"} metalness={0.9} roughness={0.3} /></mesh>
      ))}
      <pointLight ref={heat} position={[0, 2.2, -1]} color="#ffd3a0" distance={9} decay={1.6} />
    </group>
  );
}

function Thali() {
  const [x, z] = TABLES[FEATURED];
  const steam = useRef<THREE.Group>(null);
  const { tray, bowl, grains, curries } = useMemo(() => {
    const rand = seeded(41);
    return {
      tray: trayGeometry(),
      bowl: bowlGeometry(),
      curries: ["#a8451c", "#c98a1d", "#5b7a2e", "#efe2c6", "#7c2f16"].map((color, i) => {
        const a = -2.65 + i * 0.56;
        return { color, at: [Math.cos(a) * 0.148, 0.006, Math.sin(a) * 0.148] as Vec3 };
      }),
      grains: Array.from({ length: 420 }, () => {
        const a = rand() * Math.PI * 2;
        const r = Math.sqrt(rand()) * 0.06;
        return { at: [r * Math.cos(a) - 0.045, 0.012 + (1 - (r / 0.062) ** 2) * 0.034, r * Math.sin(a) + 0.05] as Vec3, turn: rand() * 3 };
      }),
    };
  }, []);
  const grain = useMemo(() => new THREE.CapsuleGeometry(0.0021, 0.007, 2, 5).rotateZ(Math.PI / 2), []);

  useFrame(({ clock }) => {
    if (!steam.current) return;
    steam.current.visible = stage.t > 4.7;
    steam.current.children.forEach((puff, i) => {
      const life = (clock.elapsedTime * 0.16 + i / 7) % 1;
      puff.position.set(Math.sin(life * 5 + i) * 0.03 + (i % 3) * 0.05 - 0.05, 0.05 + life * 0.42, -0.05);
      puff.scale.setScalar(0.08 + life * 0.22);
      ((puff as THREE.Sprite).material as THREE.SpriteMaterial).opacity = Math.sin(life * Math.PI) * 0.09;
    });
  });

  return (
    <group position={[x + 0.4, TOP + 0.002, z + 0.12]} scale={1.15}>
      <mesh geometry={tray} castShadow receiveShadow><Brass /></mesh>
      {curries.map(({ color, at }) => (
        <group key={color} position={at}>
          <mesh geometry={bowl} castShadow><Brass /></mesh>
          <mesh position={[0, 0.029, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.039, 28]} /><meshPhysicalMaterial color={color} roughness={0.35} clearcoat={0.5} /></mesh>
          {[0, 1, 2, 3].map((n) => (
            <mesh key={n} position={[Math.cos(n * 2.1) * 0.018, 0.031, Math.sin(n * 2.1) * 0.018]}>
              <icosahedronGeometry args={[0.0055 - n * 0.0008, 1]} /><meshStandardMaterial color={n % 2 ? "#4f7a35" : color} roughness={0.6} />
            </mesh>
          ))}
        </group>
      ))}
      <mesh position={[-0.045, 0.006, 0.05]} scale={[1, 0.58, 1]}><sphereGeometry args={[0.062, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#e9dfca" /></mesh>
      <Instances geometry={grain} spots={grains} shadows={false}><meshStandardMaterial color="#f6eedc" roughness={0.7} /></Instances>
      {[0, 1, 2].map((n) => (
        <mesh key={n} position={[0.082, 0.011 + n * 0.0065, 0.062]} rotation={[0.03 * n, n * 0.7, 0.04]} scale={[1, 1, 0.86]} castShadow>
          <cylinderGeometry args={[0.063, 0.061, 0.0055, 26]} /><meshStandardMaterial color={["#c99455", "#d6a566", "#cf9c5c"][n]} roughness={0.9} />
        </mesh>
      ))}
      <group ref={steam}>
        {Array.from({ length: 7 }, (_, i) => <sprite key={i}><spriteMaterial map={getGlow()} color="#fff3e2" transparent depthWrite={false} /></sprite>)}
      </group>
    </group>
  );
}

export default function DiningRoom({ shadows }: { shadows: boolean }) {
  const roof = useRef<THREE.Group>(null);
  const a = useMemo(() => {
    const floor = woodFloor();
    floor.repeat.set(3, 4.5);
    const seats = TABLES.flatMap(([x, z]) => [0, 1, 2, 3].map((n) => ({ x, z, a: (n * Math.PI) / 2 + Math.PI / 4 })));
    const ring = (r: number, y: number, nudge = 0) =>
      seats.map((s) => ({ at: [s.x + Math.sin(s.a + nudge) * r, y, s.z + Math.cos(s.a + nudge) * r] as Vec3, turn: s.a }));
    // the thali takes the setting at the front right of its table
    const settings = ring(0.53, TOP).filter((_, i) => i !== FEATURED * 4);
    const rand = seeded(13);
    return {
      floor, settings, chairs: ring(0.98, 0), glasses: ring(0.42, TOP, 0.42),
      cards: TABLES.map(([x, z]) => ({ at: [x - 0.02, TOP + 0.09, z] as Vec3, turn: x < 0 ? 0.5 : -0.5 })),
      candles: TABLES.map(([x, z]) => ({ at: [x + 0.04, TOP + 0.035, z - 0.17] as Vec3 })),
      bottles: Array.from({ length: 54 }, (_, i) => ({
        at: [(i % 2 ? 1 : -1) * (3.1 + ((i >> 1) % 9) * 0.29 + rand() * 0.06), 1.17 + Math.floor(i / 18) * 0.52, -DEPTH + 0.24] as Vec3, scale: 0.85 + rand() * 0.3,
      })),
      table: tableGeometry(), chair: chairGeometry(), cushion: cushionGeometry(), plate: plateGeometry(), glass: glassGeometry(),
      cutlery: cutleryGeometry(), card: tableCard(),
      cardShape: new THREE.PlaneGeometry(0.13, 0.18), candle: new THREE.CylinderGeometry(0.03, 0.026, 0.07, 18),
      bottle: new THREE.LatheGeometry([[0, 0], [0.042, 0], [0.044, 0.19], [0.015, 0.26], [0.015, 0.33], [0, 0.33]].map(([x, y]) => new THREE.Vector2(x, y)), 14),
    };
  }, []);

  useFrame(({ camera }) => {
    if (roof.current) roof.current.visible = camera.position.y < 4;
  });

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -DEPTH / 2]} receiveShadow>
        <planeGeometry args={[12, DEPTH]} /><meshStandardMaterial map={a.floor} roughness={0.6} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 6, 0, -DEPTH / 2]}>
          <Box at={[0, 2.1, 0]} size={[0.1, 4.2, DEPTH]} color={WALL} roughness={0.85} />
          <Box at={[-side * 0.07, 0.55, 0]} size={[0.06, 1.1, DEPTH]} color="#2c3d38" />
          <Box at={[-side * 0.1, 1.12, 0]} size={[0.1, 0.05, DEPTH]} color="#33453f" />
          {Array.from({ length: 5 }, (_, i) => (
            <group key={i} position={[-side * 0.08, 2.05, -7 + i * 3.5]}>
              <mesh><boxGeometry args={[0.03, 1.02, 0.78]} /><Brass /></mesh>
              <Box at={[-side * 0.02, 0, 0]} size={[0.02, 0.92, 0.68]} color={["#5a3b28", "#39463c", "#6a4a2c", "#2f3d44", "#543528"][i]} roughness={0.9} />
            </group>
          ))}
        </group>
      ))}
      <group ref={roof}>
        <Box at={[0, 4.25, -DEPTH / 2]} size={[12, 0.1, DEPTH]} color="#1b1a19" roughness={0.95} />
        {Array.from({ length: 6 }, (_, i) => <Box key={i} at={[0, 4.08, -1.6 - i * 3]} size={[12, 0.26, 0.2]} color="#2e2119" />)}
      </group>

      <Instances geometry={a.table} spots={TABLES.map(([x, z]) => ({ at: [x, 0, z] }))}><meshStandardMaterial color="#513a2a" roughness={0.42} /></Instances>
      <Instances geometry={a.chair} spots={a.chairs}><meshStandardMaterial color="#38241a" roughness={0.5} /></Instances>
      <Instances geometry={a.cushion} spots={a.chairs}><meshStandardMaterial color="#8a5a2b" roughness={0.75} /></Instances>
      <Instances geometry={a.plate} spots={a.settings}><meshStandardMaterial color="#efe8dc" roughness={0.22} /></Instances>
      <Instances geometry={a.cutlery} spots={a.settings} shadows={false}><Brass /></Instances>
      <Instances geometry={a.glass} spots={a.glasses} shadows={false}><meshStandardMaterial color="#fff" transparent opacity={0.24} roughness={0.04} metalness={0.3} side={THREE.DoubleSide} depthWrite={false} /></Instances>
      <Instances geometry={a.cardShape} spots={a.cards} shadows={false}><meshStandardMaterial map={a.card} side={THREE.DoubleSide} roughness={0.8} /></Instances>
      <Instances geometry={a.candle} spots={a.candles} shadows={false}><meshStandardMaterial color="#ffd9a0" emissive="#ff8f2e" emissiveIntensity={0.7} transparent opacity={0.85} /></Instances>
      <Instances geometry={a.bottle} spots={a.bottles} shadows={false}><meshStandardMaterial color="#6d4a22" metalness={0.3} roughness={0.15} /></Instances>
      {[-1, 1].flatMap((side) => [0, 1, 2].map((n) => <Box key={`${side}${n}`} at={[side * 4.3, 1.15 + n * 0.52, -DEPTH + 0.24]} size={[2.7, 0.04, 0.28]} color="#4a2e1c" />))}

      {TABLES.map((_, i) => <Lamp key={i} index={i} shadows={shadows} />)}
      <Bounce />
      <Connections />
      <Kitchen />
      <Thali />
    </group>
  );
}
