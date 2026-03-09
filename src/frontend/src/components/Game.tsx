import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import type { Screen } from "../App";
import { loadSettings } from "../lib/settings";
import {
  PALM_TREE_POSITIONS,
  TRACK_WAYPOINTS,
  TRACK_WIDTH,
  buildTrackSpline,
} from "../lib/trackData";

interface GameProps {
  onNavigate: (screen: Screen) => void;
}

// Controls state (updated via keyboard events)
interface Controls {
  accelerate: boolean;
  brake: boolean;
  left: boolean;
  right: boolean;
}

// Car physics state (stored in ref for performance)
interface CarState {
  position: THREE.Vector3;
  rotation: number; // Y axis angle in radians
  speed: number;
  wheelRotation: number;
}

// HUD data passed from game to DOM
interface HUDData {
  speed: number;
  lap: number;
  time: number; // elapsed ms
  raceComplete: boolean;
  finalTime: number;
}

// ---- Game Scene Components ----

function PalmTree({
  x,
  z,
  scale = 1,
  rot = 0,
}: { x: number; z: number; scale?: number; rot?: number }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.z =
        Math.sin(state.clock.elapsedTime * 0.6 + rot) * 0.03;
    }
  });

  return (
    <group
      ref={groupRef}
      position={[x, 0, z]}
      scale={scale}
      rotation={[0, rot, 0]}
    >
      {/* Trunk */}
      <mesh position={[0, 1.5, 0]}>
        <cylinderGeometry args={[0.1, 0.18, 3.2, 6]} />
        <meshLambertMaterial color="#7A5C10" />
      </mesh>
      {/* Fronds */}
      {[0, 1, 2, 3, 4, 5, 6].map((i) => {
        const angle = (i / 7) * Math.PI * 2;
        const tilt = Math.PI * 0.32;
        return (
          <group key={i} position={[0, 3.1, 0]} rotation={[0, angle, 0]}>
            <mesh position={[0.7, 0, 0]} rotation={[0, 0, tilt]}>
              <coneGeometry args={[0.12, 1.6, 4]} />
              <meshLambertMaterial color="#228B22" />
            </mesh>
          </group>
        );
      })}
      {/* Coconut cluster */}
      <mesh position={[0.18, 2.9, 0]}>
        <sphereGeometry args={[0.15, 5, 4]} />
        <meshLambertMaterial color="#4A2C11" />
      </mesh>
      <mesh position={[-0.2, 3.0, 0.12]}>
        <sphereGeometry args={[0.14, 5, 4]} />
        <meshLambertMaterial color="#4A2C11" />
      </mesh>
    </group>
  );
}

// Build a track mesh from waypoints using CatmullRom
function TrackMesh() {
  const spline = buildTrackSpline();
  const segments = 120;
  const points = spline.getPoints(segments);

  const vertices: number[] = [];
  const indices: number[] = [];
  const colors: number[] = [];

  const halfW = TRACK_WIDTH / 2;
  const edgeW = 0.8;

  for (let i = 0; i < points.length; i++) {
    const t = i / points.length;
    const tangent = spline.getTangent(t);
    const right = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();

    const p = points[i];

    // Left edge, left inner, right inner, right edge
    const leftEdge = p.clone().addScaledVector(right, -(halfW + edgeW));
    const leftInner = p.clone().addScaledVector(right, -halfW);
    const rightInner = p.clone().addScaledVector(right, halfW);
    const rightEdge = p.clone().addScaledVector(right, halfW + edgeW);

    vertices.push(
      leftEdge.x,
      leftEdge.y,
      leftEdge.z,
      leftInner.x,
      leftInner.y,
      leftInner.z,
      rightInner.x,
      rightInner.y,
      rightInner.z,
      rightEdge.x,
      rightEdge.y,
      rightEdge.z,
    );

    // Edge color: dark brown
    colors.push(0.3, 0.18, 0.05, 1);
    // Road color: sandy tan
    colors.push(0.78, 0.62, 0.38, 1);
    colors.push(0.78, 0.62, 0.38, 1);
    // Edge color
    colors.push(0.3, 0.18, 0.05, 1);
  }

  // Build quad indices (triangle pairs)
  for (let i = 0; i < points.length - 1; i++) {
    const base = i * 4;
    const next = (i + 1) * 4;
    for (let lane = 0; lane < 3; lane++) {
      indices.push(base + lane, next + lane, next + lane + 1);
      indices.push(base + lane, next + lane + 1, base + lane + 1);
    }
  }
  // Close the loop
  const lastBase = (points.length - 1) * 4;
  for (let lane = 0; lane < 3; lane++) {
    indices.push(lastBase + lane, lane, lane + 1);
    indices.push(lastBase + lane, lane + 1, lastBase + lane + 1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 4));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  return (
    <mesh geometry={geo}>
      <meshLambertMaterial vertexColors side={THREE.DoubleSide} />
    </mesh>
  );
}

// Finish line visual
function FinishLine() {
  const wp = TRACK_WAYPOINTS[0];
  const wp2 = TRACK_WAYPOINTS[1];
  const dir = new THREE.Vector3().subVectors(wp2, wp).normalize();
  const right = new THREE.Vector3(-dir.z, 0, dir.x);
  const angle = Math.atan2(right.x, right.z);

  return (
    <group position={[wp.x, 0.02, wp.z]}>
      <mesh rotation={[-Math.PI / 2, 0, angle]}>
        <planeGeometry args={[TRACK_WIDTH, 1.2, 4, 1]} />
        <meshBasicMaterial color="#FFFFFF" />
      </mesh>
      {/* Checkerboard stripes */}
      {([-1.8, -0.6, 0.6, 1.8] as const).map((offset, idx) => (
        <mesh
          key={offset}
          position={[right.x * offset, 0.03, right.z * offset]}
          rotation={[-Math.PI / 2, 0, angle]}
        >
          <planeGeometry args={[1.2, 1.2]} />
          <meshBasicMaterial color={idx % 2 === 0 ? "#000000" : "#FF6B35"} />
        </mesh>
      ))}
    </group>
  );
}

// Low-poly car
function CarMesh({ carRef }: { carRef: React.RefObject<CarState> }) {
  const groupRef = useRef<THREE.Group>(null);
  const wheelRefs = useRef<THREE.Mesh[]>([]);

  useFrame(() => {
    const car = carRef.current;
    if (!car || !groupRef.current) return;

    groupRef.current.position.copy(car.position);
    groupRef.current.rotation.y = car.rotation;

    // Rotate wheels
    for (const w of wheelRefs.current) {
      if (w) w.rotation.x = car.wheelRotation;
    }
  });

  const wheelPositions: Array<{ pos: [number, number, number]; id: string }> = [
    { pos: [-0.65, 0.2, 0.85], id: "fl" },
    { pos: [0.65, 0.2, 0.85], id: "fr" },
    { pos: [-0.65, 0.2, -0.85], id: "rl" },
    { pos: [0.65, 0.2, -0.85], id: "rr" },
  ];

  return (
    <group ref={groupRef}>
      {/* Car body */}
      <mesh position={[0, 0.35, 0]}>
        <boxGeometry args={[1.1, 0.5, 2.2]} />
        <meshLambertMaterial color="#E84040" />
      </mesh>
      {/* Cab/roof */}
      <mesh position={[0, 0.72, -0.1]}>
        <boxGeometry args={[0.85, 0.38, 1.1]} />
        <meshLambertMaterial color="#C82020" />
      </mesh>
      {/* Windshield tint */}
      <mesh position={[0, 0.72, 0.42]}>
        <boxGeometry args={[0.82, 0.32, 0.08]} />
        <meshLambertMaterial color="#88CCFF" transparent opacity={0.6} />
      </mesh>
      {/* Front bumper */}
      <mesh position={[0, 0.25, 1.1]}>
        <boxGeometry args={[0.9, 0.2, 0.1]} />
        <meshLambertMaterial color="#CC3030" />
      </mesh>
      {/* Headlights */}
      <mesh position={[-0.3, 0.38, 1.12]}>
        <boxGeometry args={[0.22, 0.14, 0.06]} />
        <meshBasicMaterial color="#FFEE99" />
      </mesh>
      <mesh position={[0.3, 0.38, 1.12]}>
        <boxGeometry args={[0.22, 0.14, 0.06]} />
        <meshBasicMaterial color="#FFEE99" />
      </mesh>
      {/* Wheels */}
      {wheelPositions.map(({ pos, id }, i) => (
        <mesh
          key={`w-${id}`}
          ref={(el) => {
            if (el) wheelRefs.current[i] = el;
          }}
          position={pos}
          rotation={[0, 0, Math.PI / 2]}
        >
          <cylinderGeometry args={[0.28, 0.28, 0.22, 8]} />
          <meshLambertMaterial color="#222222" />
        </mesh>
      ))}
      {/* Wheel hubs */}
      {wheelPositions.map(({ pos, id }, i) => (
        <mesh
          key={`h-${id}`}
          position={[pos[0] + (i % 2 === 0 ? -0.12 : 0.12), pos[1], pos[2]]}
          rotation={[0, 0, Math.PI / 2]}
        >
          <cylinderGeometry args={[0.12, 0.12, 0.05, 6]} />
          <meshLambertMaterial color="#AAAAAA" />
        </mesh>
      ))}
    </group>
  );
}

// Camera follows car
function FollowCamera({ carRef }: { carRef: React.RefObject<CarState> }) {
  const { camera } = useThree();
  const targetPos = useRef(new THREE.Vector3(0, 5, 12));
  const targetLook = useRef(new THREE.Vector3(0, 0, 0));

  useFrame(() => {
    const car = carRef.current;
    if (!car) return;

    const offset = new THREE.Vector3(0, 4.5, 9);
    offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), car.rotation);

    const desiredPos = car.position.clone().add(offset);
    targetPos.current.lerp(desiredPos, 0.08);
    camera.position.copy(targetPos.current);

    const lookTarget = car.position.clone().add(new THREE.Vector3(0, 1.2, 0));
    targetLook.current.lerp(lookTarget, 0.1);
    camera.lookAt(targetLook.current);
  });

  return null;
}

// Environment: sky, ocean, ground
function Environment() {
  return (
    <>
      {/* Sky dome */}
      <mesh>
        <sphereGeometry args={[180, 16, 10]} />
        <meshBasicMaterial color="#1A0A3E" side={THREE.BackSide} />
      </mesh>

      {/* Horizon glow */}
      <mesh position={[0, 8, -100]} rotation={[-0.1, 0, 0]}>
        <planeGeometry args={[400, 50]} />
        <meshBasicMaterial color="#FF6B35" transparent opacity={0.35} />
      </mesh>

      {/* Sun */}
      <mesh position={[40, 35, -120]}>
        <sphereGeometry args={[8, 8, 6]} />
        <meshBasicMaterial color="#FFD166" />
      </mesh>

      {/* Sand ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]}>
        <planeGeometry args={[300, 300, 4, 4]} />
        <meshLambertMaterial color="#D4A853" />
      </mesh>

      {/* Ocean */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, -80]}>
        <planeGeometry args={[300, 100, 4, 4]} />
        <meshLambertMaterial color="#1A6B9A" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[80, -0.5, 0]}>
        <planeGeometry args={[60, 300]} />
        <meshLambertMaterial color="#1A6B9A" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-80, -0.5, 0]}>
        <planeGeometry args={[60, 300]} />
        <meshLambertMaterial color="#1A6B9A" />
      </mesh>

      {/* Grass patches near track */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]}>
        <planeGeometry args={[160, 160, 2, 2]} />
        <meshLambertMaterial color="#2E7D2E" />
      </mesh>
    </>
  );
}

// Lap counter rocks (decorative markers)
function TrackDecorations() {
  return (
    <>
      {PALM_TREE_POSITIONS.map((p) => (
        <PalmTree
          key={`palm-${p.x}-${p.z}`}
          x={p.x}
          z={p.z}
          scale={p.scale}
          rot={p.rot}
        />
      ))}

      {/* Rocks */}
      {(
        [
          [20, 0, 5],
          [-20, 0, -8],
          [15, 0, -25],
          [-35, 0, 20],
        ] as [number, number, number][]
      ).map(([x, y, z]) => (
        <mesh key={`rock-${x}-${z}`} position={[x, y, z]}>
          <dodecahedronGeometry args={[0.6, 0]} />
          <meshLambertMaterial color="#888878" />
        </mesh>
      ))}
    </>
  );
}

// The physics + game logic loop component
interface GameLoopProps {
  carRef: React.RefObject<CarState>;
  controlsRef: React.RefObject<Controls>;
  onHUDUpdate: (data: HUDData) => void;
  settingsRef: React.RefObject<ReturnType<typeof loadSettings>>;
}

function GameLoop({
  carRef,
  controlsRef,
  onHUDUpdate,
  settingsRef,
}: GameLoopProps) {
  const raceStarted = useRef(false);
  const raceStartTime = useRef(0);
  const lap = useRef(0);
  const raceComplete = useRef(false);
  const finalTime = useRef(0);
  const lastFinishCross = useRef(-5000); // last time we crossed finish (ms)
  const lastHUDUpdate = useRef(0);

  // Build a flat array of finish zone waypoints for lap detection
  const finishPos = TRACK_WAYPOINTS[0];
  const finishNext = TRACK_WAYPOINTS[1];
  const finishDir = new THREE.Vector3()
    .subVectors(finishNext, finishPos)
    .normalize();

  useFrame((_, delta) => {
    if (raceComplete.current) return;

    const car = carRef.current;
    const ctrl = controlsRef.current;
    const settings = settingsRef.current;
    if (!car || !ctrl || !settings) return;

    const maxSpeed = 0.38;
    const acceleration = 0.012;
    const brakeForce = 0.018;
    const friction = 0.008;
    const reverseMax = 0.08;
    const steerSpeed = 0.035;

    let steerInput = 0;
    if (ctrl.left) steerInput += 1;
    if (ctrl.right) steerInput -= 1;

    if (ctrl.accelerate) {
      car.speed = Math.min(car.speed + acceleration, maxSpeed);
    } else if (ctrl.brake) {
      if (car.speed > 0) {
        car.speed = Math.max(car.speed - brakeForce, 0);
      } else {
        car.speed = Math.max(car.speed - brakeForce * 0.5, -reverseMax);
      }
    } else {
      // Friction
      if (car.speed > 0) {
        car.speed = Math.max(car.speed - friction, 0);
      } else if (car.speed < 0) {
        car.speed = Math.min(car.speed + friction, 0);
      }
    }

    // Steer only when moving
    const speedFactor = Math.abs(car.speed) / maxSpeed;
    car.rotation +=
      steerInput * steerSpeed * speedFactor * Math.sign(car.speed);

    // Move car forward
    const forward = new THREE.Vector3(
      Math.sin(car.rotation),
      0,
      Math.cos(car.rotation),
    );
    car.position.addScaledVector(forward, car.speed);

    // Clamp Y position
    car.position.y = 0.3;

    // Wheel rotation
    car.wheelRotation += car.speed * 3.5;

    // Start timer on first movement
    if (!raceStarted.current && Math.abs(car.speed) > 0.001) {
      raceStarted.current = true;
      raceStartTime.current = performance.now();
    }

    // Lap detection: check if car is near finish line
    const now = performance.now();
    if (raceStarted.current && now - lastFinishCross.current > 3000) {
      const toFinish = new THREE.Vector3().subVectors(car.position, finishPos);
      const along = toFinish.dot(finishDir);
      const across = Math.abs(
        toFinish.x * finishDir.z - toFinish.z * finishDir.x,
      );

      if (Math.abs(along) < 2.5 && across < TRACK_WIDTH / 2 + 1) {
        lap.current += 1;
        lastFinishCross.current = now;

        if (lap.current >= 3) {
          raceComplete.current = true;
          finalTime.current = now - raceStartTime.current;
        }
      }
    }

    // Throttled HUD update (16ms ~ 60fps but React state update ~30fps)
    if (now - lastHUDUpdate.current > 50) {
      lastHUDUpdate.current = now;
      const elapsed = raceStarted.current ? now - raceStartTime.current : 0;
      onHUDUpdate({
        speed: Math.round((Math.abs(car.speed) / maxSpeed) * 200),
        lap: Math.min(lap.current + 1, 3),
        time: elapsed,
        raceComplete: raceComplete.current,
        finalTime: finalTime.current,
      });
    }

    void delta;
  });

  return null;
}

// Format time as MM:SS.ms
function formatTime(ms: number): string {
  const minutes = Math.floor(ms / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  const centis = Math.floor((ms % 1000) / 10);
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}.${String(centis).padStart(2, "0")}`;
}

// HUD overlay
interface HUDProps {
  data: HUDData;
  onPlayAgain: () => void;
  onMainMenu: () => void;
}

function HUD({ data, onPlayAgain, onMainMenu }: HUDProps) {
  return (
    <div className="hud-overlay">
      {/* Speed */}
      <div
        style={{
          position: "absolute",
          bottom: "2rem",
          right: "2rem",
          textAlign: "right",
        }}
        data-ocid="game.speedometer"
      >
        <div
          className="hud-glass"
          style={{ display: "inline-block", minWidth: "120px" }}
        >
          <div
            className="speed-glow"
            style={{
              fontFamily: "'Bricolage Grotesque', sans-serif",
              fontWeight: 800,
              fontSize: "3rem",
              lineHeight: 1,
              textAlign: "center",
            }}
          >
            {data.speed}
          </div>
          <div
            style={{
              fontFamily: "'Outfit', sans-serif",
              color: "oklch(0.6 0.06 285)",
              fontSize: "0.7rem",
              letterSpacing: "0.1em",
              textAlign: "center",
            }}
          >
            KM/H
          </div>
        </div>
      </div>

      {/* Lap counter */}
      <div
        style={{
          position: "absolute",
          top: "1.5rem",
          left: "50%",
          transform: "translateX(-50%)",
        }}
        data-ocid="game.lap_counter"
      >
        <div
          className="hud-glass"
          style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}
        >
          <span
            style={{
              fontFamily: "'Bricolage Grotesque'",
              fontWeight: 700,
              color: "oklch(0.72 0.2 42)",
              fontSize: "0.85rem",
              letterSpacing: "0.1em",
            }}
          >
            LAP
          </span>
          <span
            style={{
              fontFamily: "'Bricolage Grotesque'",
              fontWeight: 800,
              fontSize: "1.5rem",
              color: "oklch(0.95 0.1 75)",
            }}
          >
            {data.lap}
          </span>
          <span
            style={{
              fontFamily: "'Outfit'",
              color: "oklch(0.5 0.04 285)",
              fontSize: "1rem",
            }}
          >
            / 3
          </span>
        </div>
      </div>

      {/* Timer */}
      <div
        style={{ position: "absolute", top: "1.5rem", right: "1.5rem" }}
        data-ocid="game.timer"
      >
        <div className="hud-glass">
          <div
            style={{
              fontFamily: "'Bricolage Grotesque', monospace",
              fontWeight: 700,
              fontSize: "1.2rem",
              letterSpacing: "0.05em",
              color: "oklch(0.85 0.08 75)",
            }}
          >
            {formatTime(data.time)}
          </div>
        </div>
      </div>

      {/* Controls hint */}
      <div
        style={{
          position: "absolute",
          bottom: "2rem",
          left: "2rem",
        }}
      >
        <div
          className="hud-glass"
          style={{
            fontSize: "0.72rem",
            color: "oklch(0.5 0.04 285)",
            lineHeight: 1.8,
            fontFamily: "'Outfit', sans-serif",
          }}
        >
          <div>W / ↑ — Accelerate</div>
          <div>S / ↓ — Brake</div>
          <div>A / ← D / → — Steer</div>
        </div>
      </div>

      {/* Race Complete overlay */}
      {data.raceComplete && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "oklch(0.08 0.04 285 / 85%)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "1.5rem",
            backdropFilter: "blur(8px)",
          }}
          data-ocid="game.race_complete_modal"
        >
          {/* Trophy */}
          <div style={{ fontSize: "5rem", lineHeight: 1 }}>🏆</div>

          <h1
            style={{
              fontFamily: "'Bricolage Grotesque', sans-serif",
              fontWeight: 800,
              fontSize: "clamp(2rem, 5vw, 3.5rem)",
              background: "linear-gradient(135deg, #FFD166, #FF8FAB)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              margin: 0,
              letterSpacing: "-0.02em",
            }}
          >
            Race Complete!
          </h1>

          <div
            style={{
              background: "oklch(0.14 0.04 285 / 90%)",
              border: "1px solid oklch(0.72 0.2 42 / 40%)",
              borderRadius: "1rem",
              padding: "1rem 2.5rem",
              textAlign: "center",
            }}
          >
            <div
              style={{
                fontFamily: "'Outfit'",
                color: "oklch(0.6 0.04 285)",
                fontSize: "0.8rem",
                letterSpacing: "0.15em",
                textTransform: "uppercase",
                marginBottom: "0.25rem",
              }}
            >
              Final Time
            </div>
            <div
              style={{
                fontFamily: "'Bricolage Grotesque', monospace",
                fontWeight: 800,
                fontSize: "2.5rem",
                color: "oklch(0.85 0.18 75)",
                letterSpacing: "0.05em",
              }}
            >
              {formatTime(data.finalTime)}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              gap: "1rem",
              flexWrap: "wrap",
              justifyContent: "center",
            }}
          >
            <button
              type="button"
              className="btn-tropical"
              style={{ fontSize: "1rem", padding: "0.75rem 1.75rem" }}
              onClick={onPlayAgain}
              data-ocid="game.play_again_button"
            >
              🏁 Play Again
            </button>
            <button
              type="button"
              className="btn-ocean"
              style={{ fontSize: "1rem", padding: "0.75rem 1.75rem" }}
              onClick={onMainMenu}
              data-ocid="game.main_menu_button"
            >
              🌴 Main Menu
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// The full 3D game scene
interface GameSceneProps {
  carRef: React.RefObject<CarState>;
  controlsRef: React.RefObject<Controls>;
  onHUDUpdate: (data: HUDData) => void;
  settingsRef: React.RefObject<ReturnType<typeof loadSettings>>;
  sceneKey: number;
}

function GameScene({
  carRef,
  controlsRef,
  onHUDUpdate,
  settingsRef,
}: Omit<GameSceneProps, "sceneKey">) {
  return (
    <>
      <ambientLight intensity={0.7} />
      <directionalLight
        position={[20, 40, 10]}
        intensity={1.3}
        color="#FFB347"
        castShadow={false}
      />
      <directionalLight
        position={[-10, 20, -20]}
        intensity={0.4}
        color="#FF69B4"
      />

      <Environment />
      <TrackMesh />
      <FinishLine />
      <TrackDecorations />
      <CarMesh carRef={carRef} />
      <FollowCamera carRef={carRef} />
      <GameLoop
        carRef={carRef}
        controlsRef={controlsRef}
        onHUDUpdate={onHUDUpdate}
        settingsRef={settingsRef}
      />
    </>
  );
}

// Main Game component
export function Game({ onNavigate }: GameProps) {
  const [hudData, setHudData] = useState<HUDData>({
    speed: 0,
    lap: 1,
    time: 0,
    raceComplete: false,
    finalTime: 0,
  });
  const [sceneKey, setSceneKey] = useState(0);

  const carRef = useRef<CarState>({
    position: new THREE.Vector3(0, 0.3, 0),
    rotation: 0,
    speed: 0,
    wheelRotation: 0,
  });

  const controlsRef = useRef<Controls>({
    accelerate: false,
    brake: false,
    left: false,
    right: false,
  });

  const settingsRef = useRef(loadSettings());

  const handleHUDUpdate = useCallback((data: HUDData) => {
    setHudData(data);
  }, []);

  const handlePlayAgain = useCallback(() => {
    // Reset car state
    carRef.current = {
      position: new THREE.Vector3(0, 0.3, 0),
      rotation: 0,
      speed: 0,
      wheelRotation: 0,
    };
    setHudData({
      speed: 0,
      lap: 1,
      time: 0,
      raceComplete: false,
      finalTime: 0,
    });
    setSceneKey((k) => k + 1);
  }, []);

  // Keyboard controls
  useEffect(() => {
    const settings = settingsRef.current;
    const keybinds = settings.keybinds;

    const down = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (key === keybinds.accelerate || key === "arrowup")
        controlsRef.current.accelerate = true;
      if (key === keybinds.brake || key === "arrowdown")
        controlsRef.current.brake = true;
      if (key === keybinds.steerLeft || key === "arrowleft")
        controlsRef.current.left = true;
      if (key === keybinds.steerRight || key === "arrowright")
        controlsRef.current.right = true;
    };

    const up = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (key === keybinds.accelerate || key === "arrowup")
        controlsRef.current.accelerate = false;
      if (key === keybinds.brake || key === "arrowdown")
        controlsRef.current.brake = false;
      if (key === keybinds.steerLeft || key === "arrowleft")
        controlsRef.current.left = false;
      if (key === keybinds.steerRight || key === "arrowright")
        controlsRef.current.right = false;
    };

    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        position: "relative",
        background: "#0D0622",
      }}
    >
      <Canvas
        key={sceneKey}
        style={{ position: "absolute", inset: 0 }}
        camera={{ position: [0, 5, 12], fov: 70, near: 0.1, far: 400 }}
        gl={{
          antialias: settingsRef.current.graphics.quality !== "Low",
          powerPreference: "high-performance",
        }}
        dpr={
          settingsRef.current.graphics.quality === "Low"
            ? 0.75
            : settingsRef.current.graphics.quality === "Medium"
              ? 1
              : window.devicePixelRatio
        }
      >
        <GameScene
          carRef={carRef}
          controlsRef={controlsRef}
          onHUDUpdate={handleHUDUpdate}
          settingsRef={settingsRef}
        />
      </Canvas>

      <HUD
        data={hudData}
        onPlayAgain={handlePlayAgain}
        onMainMenu={() => onNavigate("menu")}
      />
    </div>
  );
}
