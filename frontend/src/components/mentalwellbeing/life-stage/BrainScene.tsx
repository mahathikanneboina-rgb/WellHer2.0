"use client";

import { Component, type ReactNode, useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import { Brain } from "lucide-react";
import { BrainModel } from "@/components/mentalwellbeing/life-stage/BrainModel";
import { BrainCameraControls } from "@/components/mentalwellbeing/life-stage/BrainCameraControls";
import type { BrainRegionKey } from "@/lib/mentalwellbeing/lifeStageData";

interface BrainSceneProps {
  selectedRegion: BrainRegionKey;
  onSelectRegion: (key: BrainRegionKey) => void;
  autoRotate: boolean;
  showAllLabels: boolean;
  resetSignal: number;
  reduceMotion: boolean;
  stageTitle: string;
}

function canUseWebGL(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

function DepthOfFieldBokeh() {
  const particles = useMemo(
    () => [
      { pos: [-1.8, 1.1, -1.6] as [number, number, number], r: 0.12, c: "#F7CFE2" },
      { pos: [1.9, -0.5, -1.9] as [number, number, number], r: 0.16, c: "#E4CCF2" },
      { pos: [-1.4, -0.9, -1.4] as [number, number, number], r: 0.09, c: "#FCE1EE" },
      { pos: [1.5, 1.3, -1.8] as [number, number, number], r: 0.14, c: "#DEC3EF" },
    ],
    []
  );

  return (
    <group>
      {particles.map((p, i) => (
        <mesh key={i} position={p.pos}>
          <sphereGeometry args={[p.r, 16, 16]} />
          <meshBasicMaterial color={p.c} transparent opacity={0.35} />
        </mesh>
      ))}
    </group>
  );
}

class SceneErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export function BrainScene({
  selectedRegion,
  onSelectRegion,
  autoRotate,
  showAllLabels,
  resetSignal,
  reduceMotion,
  stageTitle,
}: BrainSceneProps) {
  const webglReady = useMemo(() => canUseWebGL(), []);

  const fallback = (
    <div className="h-full min-h-[384px] flex flex-col items-center justify-center p-6 text-center space-y-4">
      <span className="h-14 w-14 rounded-2xl bg-white border border-[#E7D0E4] flex items-center justify-center text-[#9E6BB8]">
        <Brain className="h-7 w-7" aria-hidden="true" />
      </span>
      <p className="text-sm font-semibold text-[#3E2245]">
        Accessible Brain Region Explorer
      </p>
      <p className="text-xs text-[#6E5673] max-w-sm">
        Use the keyboard-accessible region buttons on the right to inspect all
        10 brain regions, sleep guidance, foods, and focus tips for {stageTitle}.
      </p>
    </div>
  );

  if (!webglReady) {
    return fallback;
  }

  return (
    <SceneErrorBoundary fallback={fallback}>
      <Canvas
        shadows="soft"
        camera={{ position: [0.45, 0.28, 2.65], fov: 44 }}
        dpr={[1, 1.5]}
      >
        <fog attach="fog" args={["#FAF0F7", 4.4, 9.2]} />
        <ambientLight intensity={0.78} />
        <hemisphereLight args={["#FFF5FA", "#E4D1EE", 0.58]} />
        <directionalLight
          position={[3.2, 4.5, 3.8]}
          intensity={1.35}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.0005}
        />
        <pointLight position={[-3, 2, -2]} intensity={0.62} color="#F7C7DE" />

        <DepthOfFieldBokeh />
        <BrainModel
          selectedRegion={selectedRegion}
          onSelectRegion={onSelectRegion}
          autoRotate={autoRotate}
          showAllLabels={showAllLabels}
          reduceMotion={reduceMotion}
        />
        <ContactShadows
          position={[0, -0.94, 0]}
          opacity={0.32}
          scale={5}
          blur={2.4}
          far={2.5}
          color="#7D3B68"
        />
        <BrainCameraControls
          selectedRegion={selectedRegion}
          resetSignal={resetSignal}
          reduceMotion={reduceMotion}
        />
      </Canvas>
    </SceneErrorBoundary>
  );
}
