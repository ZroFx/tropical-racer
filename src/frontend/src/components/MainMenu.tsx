import { Canvas, useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import type { Screen } from "../App";

interface MainMenuProps {
  onNavigate: (screen: Screen) => void;
}

const TRUNK_RINGS = [0.4, 0.8, 1.2, 1.6, 2.0];
const FROND_INDICES = [0, 1, 2, 3, 4, 5];
const RAY_INDICES = [0, 1, 2, 3, 4, 5, 6, 7];

// Animated palm tree for menu scene
function MenuPalmTree({
  x,
  z,
  scale = 1,
}: { x: number; z: number; scale?: number }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.z =
        Math.sin(state.clock.elapsedTime * 0.8 + x) * 0.04;
    }
  });

  return (
    <group ref={groupRef} position={[x, -1.5, z]} scale={scale}>
      {/* Trunk */}
      <mesh position={[0, 1.2, 0]} rotation={[0, 0, x * 0.02]}>
        <cylinderGeometry args={[0.12, 0.2, 2.8, 6]} />
        <meshLambertMaterial color="#8B6914" />
      </mesh>
      {/* Trunk rings */}
      {TRUNK_RINGS.map((y) => (
        <mesh key={y} position={[0, y, 0]}>
          <cylinderGeometry args={[0.22, 0.22, 0.08, 6]} />
          <meshLambertMaterial color="#7A5C10" />
        </mesh>
      ))}
      {/* Fronds */}
      {FROND_INDICES.map((i) => {
        const angle = (i / 6) * Math.PI * 2;
        return (
          <group key={i} position={[0, 2.7, 0]} rotation={[0, angle, 0]}>
            <mesh position={[0.6, 0, 0]} rotation={[0, 0, Math.PI * 0.3]}>
              <coneGeometry args={[0.15, 1.4, 4]} />
              <meshLambertMaterial color="#2D7A2A" />
            </mesh>
          </group>
        );
      })}
      {/* Coconuts */}
      <mesh position={[0.15, 2.5, 0]}>
        <sphereGeometry args={[0.18, 5, 4]} />
        <meshLambertMaterial color="#5C3D11" />
      </mesh>
      <mesh position={[-0.2, 2.55, 0.1]}>
        <sphereGeometry args={[0.16, 5, 4]} />
        <meshLambertMaterial color="#5C3D11" />
      </mesh>
    </group>
  );
}

// Animated wave/ocean element
function OceanPlane() {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.position.y =
        -3.5 + Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
    }
  });

  return (
    <mesh ref={meshRef} position={[0, -3.5, -8]} rotation={[-0.15, 0, 0]}>
      <planeGeometry args={[80, 30, 8, 4]} />
      <meshLambertMaterial color="#1A6B9A" />
    </mesh>
  );
}

// Floating particles (sun rays)
function SunRays() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.z = state.clock.elapsedTime * 0.1;
    }
  });

  const rays = RAY_INDICES.map((i) => {
    const angle = (i / 8) * Math.PI * 2;
    return {
      idx: i,
      x: Math.cos(angle) * 2,
      y: Math.sin(angle) * 2,
    };
  });

  return (
    <group ref={groupRef} position={[0, 4, -10]}>
      {rays.map((ray) => (
        <mesh
          key={ray.idx}
          position={[ray.x, ray.y, 0]}
          rotation={[0, 0, (ray.idx / 8) * Math.PI * 2]}
        >
          <boxGeometry args={[0.08, 3, 0.05]} />
          <meshBasicMaterial color="#FFD166" transparent opacity={0.3} />
        </mesh>
      ))}
      <mesh>
        <sphereGeometry args={[0.8, 8, 6]} />
        <meshBasicMaterial color="#FFD166" />
      </mesh>
    </group>
  );
}

function MenuScene() {
  return (
    <>
      <ambientLight intensity={0.8} />
      <directionalLight position={[5, 8, 3]} intensity={1.2} color="#FFB347" />
      <directionalLight
        position={[-3, 4, -5]}
        intensity={0.5}
        color="#FF69B4"
      />

      {/* Sky background sphere */}
      <mesh scale={[-1, -1, -1]}>
        <sphereGeometry args={[60, 16, 12]} />
        <meshBasicMaterial color="#1A0A2E" side={THREE.BackSide} />
      </mesh>

      {/* Gradient horizon bands */}
      <mesh position={[0, 2, -20]} rotation={[-0.2, 0, 0]}>
        <planeGeometry args={[100, 15]} />
        <meshBasicMaterial color="#FF6B35" transparent opacity={0.5} />
      </mesh>
      <mesh position={[0, 6, -25]} rotation={[-0.25, 0, 0]}>
        <planeGeometry args={[100, 10]} />
        <meshBasicMaterial color="#FF8FAB" transparent opacity={0.4} />
      </mesh>

      <SunRays />

      {/* Sand ground */}
      <mesh position={[0, -3.8, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[80, 40]} />
        <meshLambertMaterial color="#D4A853" />
      </mesh>

      <OceanPlane />

      {/* Palm trees */}
      <MenuPalmTree x={-8} z={-5} scale={1.3} />
      <MenuPalmTree x={8} z={-5} scale={1.1} />
      <MenuPalmTree x={-14} z={-8} scale={0.9} />
      <MenuPalmTree x={14} z={-8} scale={1.0} />
      <MenuPalmTree x={-20} z={-3} scale={1.2} />
      <MenuPalmTree x={20} z={-3} scale={1.2} />

      {/* Decorative road */}
      <mesh position={[0, -3.7, -2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[6, 20]} />
        <meshLambertMaterial color="#C4965A" />
      </mesh>
    </>
  );
}

export function MainMenu({ onNavigate }: MainMenuProps) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        position: "relative",
        background:
          "linear-gradient(180deg, #0D0622 0%, #2D1B4E 25%, #FF6B35 60%, #FF8FAB 80%, #FFD166 100%)",
      }}
    >
      {/* 3D Background Canvas */}
      <Canvas
        style={{ position: "absolute", inset: 0 }}
        camera={{ position: [0, 2, 12], fov: 60 }}
        gl={{ antialias: false, powerPreference: "high-performance" }}
      >
        <MenuScene />
      </Canvas>

      {/* UI Overlay */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: "2rem",
          zIndex: 10,
        }}
      >
        {/* Title Card */}
        <div
          style={{
            textAlign: "center",
            padding: "2rem 3rem",
            background: "oklch(0.1 0.04 285 / 75%)",
            backdropFilter: "blur(20px)",
            borderRadius: "1.5rem",
            border: "1px solid oklch(0.72 0.2 42 / 40%)",
            boxShadow:
              "0 8px 60px oklch(0.72 0.2 42 / 30%), 0 0 0 1px oklch(0.72 0.2 20 / 20%)",
          }}
        >
          {/* Game icon */}
          <div style={{ fontSize: "3rem", marginBottom: "0.25rem" }}>🌴</div>

          {/* Title */}
          <h1
            style={{
              fontFamily: "'Bricolage Grotesque', sans-serif",
              fontWeight: 800,
              fontSize: "clamp(2.5rem, 6vw, 4.5rem)",
              letterSpacing: "-0.02em",
              lineHeight: 1.0,
              margin: 0,
              background:
                "linear-gradient(135deg, #FFD166 0%, #FF8FAB 50%, #FF6B35 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              filter: "drop-shadow(0 0 30px oklch(0.72 0.2 42 / 60%))",
            }}
          >
            TROPICAL
          </h1>
          <h1
            style={{
              fontFamily: "'Bricolage Grotesque', sans-serif",
              fontWeight: 800,
              fontSize: "clamp(2.5rem, 6vw, 4.5rem)",
              letterSpacing: "-0.02em",
              lineHeight: 1.0,
              margin: 0,
              marginBottom: "0.25rem",
              background: "linear-gradient(135deg, #FF6B35 0%, #FFD166 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              filter: "drop-shadow(0 0 30px oklch(0.72 0.2 42 / 40%))",
            }}
          >
            RACER
          </h1>

          <p
            style={{
              fontFamily: "'Outfit', sans-serif",
              color: "oklch(0.8 0.08 75)",
              fontSize: "0.9rem",
              letterSpacing: "0.25em",
              textTransform: "uppercase",
              margin: 0,
            }}
          >
            Island Speed Challenge
          </p>
        </div>

        {/* Menu Buttons */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "0.875rem",
            alignItems: "center",
            width: "280px",
          }}
        >
          <button
            type="button"
            className="btn-tropical"
            style={{ width: "100%", fontSize: "1.2rem", padding: "1rem 2rem" }}
            onClick={() => onNavigate("game")}
            data-ocid="main_menu.campaign_button"
          >
            🏁 Campaign
          </button>

          <button
            type="button"
            className="btn-ocean"
            style={{ width: "100%", fontSize: "1.2rem", padding: "1rem 2rem" }}
            onClick={() => onNavigate("settings")}
            data-ocid="main_menu.settings_button"
          >
            ⚙️ Settings
          </button>
        </div>

        {/* Footer */}
        <p
          style={{
            position: "absolute",
            bottom: "1rem",
            fontFamily: "'Outfit', sans-serif",
            color: "oklch(0.5 0.04 285)",
            fontSize: "0.75rem",
            textAlign: "center",
          }}
        >
          © {new Date().getFullYear()}.{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: "oklch(0.6 0.1 42)", textDecoration: "none" }}
          >
            Built with ❤️ using caffeine.ai
          </a>
        </p>
      </div>
    </div>
  );
}
