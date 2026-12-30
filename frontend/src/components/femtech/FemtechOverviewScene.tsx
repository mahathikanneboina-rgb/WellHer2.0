"use client";

import Image from "next/image";
import { Canvas, useFrame } from "@react-three/fiber";
import { Image as SceneImage, Sparkles } from "@react-three/drei";
import { Pause, Play } from "lucide-react";
import { Suspense, useEffect, useRef, useState } from "react";
import * as THREE from "three";

const HERO_ART = "/femtech/dashboard/hero-uterus-clean.jpg";

function FloatingCycleScene({ animated }: { animated: boolean }) {
  const artworkRef = useRef<THREE.Group>(null);
  const orbitRef = useRef<THREE.Group>(null);
  const nodesRef = useRef<Array<THREE.Mesh | null>>([]);

  useFrame((state, delta) => {
    if (animated && artworkRef.current) {
      artworkRef.current.rotation.y =
        Math.sin(state.clock.elapsedTime * 0.48) * 0.085;
      artworkRef.current.rotation.x =
        Math.sin(state.clock.elapsedTime * 0.62) * 0.025;
      artworkRef.current.position.y =
        Math.sin(state.clock.elapsedTime * 0.8) * 0.055;
    }

    if (animated && orbitRef.current) {
      orbitRef.current.rotation.z += delta * 0.13;
    }

    if (animated) {
      nodesRef.current.forEach((node, index) => {
        if (!node) return;
        const phase = state.clock.elapsedTime * 1.15 + index * 1.45;
        const pulse = 0.88 + (Math.sin(phase) + 1) * 0.12;
        node.scale.setScalar(pulse);
      });
    }
  });

  return (
    <>
      <ambientLight intensity={0.9} />
      <directionalLight
        position={[2.5, 3.5, 4]}
        intensity={1.5}
        color="#FFF8F4"
      />
      <pointLight position={[-2.8, 0.8, 1.6]} intensity={0.5} color="#D9C2ED" />

      <group ref={orbitRef}>
        <mesh rotation={[0.8, 0.1, 0.3]}>
          <torusGeometry args={[2.2, 0.009, 8, 120]} />
          <meshBasicMaterial color="#83A88E" transparent opacity={0.58} />
        </mesh>
        <mesh rotation={[1.15, -0.3, -0.5]}>
          <torusGeometry args={[2.55, 0.007, 8, 120]} />
          <meshBasicMaterial color="#B494BE" transparent opacity={0.38} />
        </mesh>
        <mesh rotation={[0.42, 0.55, 0.9]}>
          <torusGeometry args={[1.88, 0.006, 8, 120]} />
          <meshBasicMaterial color="#D9A5A8" transparent opacity={0.34} />
        </mesh>

        {[
          { position: [-2.08, 0.57, 0.24], color: "#78A98A" },
          { position: [1.67, 1.48, 0.16], color: "#AD8BBC" },
          { position: [2.26, -0.18, 0.3], color: "#E3A48E" },
          { position: [-1.46, -1.32, 0.25], color: "#D889A2" },
        ].map((node, index) => (
          <mesh
            key={node.color}
            ref={(element) => {
              nodesRef.current[index] = element;
            }}
            position={node.position as [number, number, number]}
          >
            <sphereGeometry args={[0.075, 24, 24]} />
            <meshPhysicalMaterial
              color={node.color}
              roughness={0.2}
              metalness={0.04}
              clearcoat={0.9}
              emissive={node.color}
              emissiveIntensity={0.1}
            />
          </mesh>
        ))}
      </group>

      <group ref={artworkRef}>
        <mesh position={[0, 0, -0.09]} castShadow receiveShadow>
          <boxGeometry args={[5.05, 1.8, 0.14]} />
          <meshPhysicalMaterial
            color="#FFF9F7"
            roughness={0.26}
            metalness={0.02}
            clearcoat={0.75}
          />
        </mesh>
        <SceneImage
          url={HERO_ART}
          scale={[5.05, 1.8]}
          position={[0, 0, 0.01]}
          transparent
        />
      </group>

      <Sparkles
        count={32}
        scale={[5.4, 3, 1.3]}
        size={2}
        speed={animated ? 0.35 : 0}
        opacity={0.42}
        color="#A78BB8"
      />
    </>
  );
}

function canUseWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl") || canvas.getContext("experimental-webgl")),
    );
  } catch {
    return false;
  }
}

export function FemtechOverviewScene() {
  const [webglReady, setWebglReady] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const animated = webglReady && !reducedMotion && isPlaying;

  useEffect(() => {
    const motionPreference = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );
    const initializationFrame = window.requestAnimationFrame(() => {
      setWebglReady(canUseWebGL());
      setReducedMotion(motionPreference.matches);
    });
    const updateMotionPreference = (event: MediaQueryListEvent) => {
      setReducedMotion(event.matches);
    };

    motionPreference.addEventListener("change", updateMotionPreference);
    return () => {
      window.cancelAnimationFrame(initializationFrame);
      motionPreference.removeEventListener("change", updateMotionPreference);
    };
  }, []);

  return (
    <div className="relative h-[196px] w-full sm:h-[222px] lg:h-full lg:min-h-[235px]">
      <div className="absolute inset-0 overflow-hidden rounded-[1.4rem]">
        <div className="absolute inset-[8%_7%] rounded-full border border-white/65" />
        <div className="absolute inset-[15%_17%] rounded-full border border-dashed border-[#BBD6C5]/55" />

        {webglReady ? (
          <Canvas
            camera={{ position: [0, 0, 6.4], fov: 36 }}
            dpr={[1, 1.5]}
            gl={{ alpha: true, antialias: true }}
            frameloop={animated ? "always" : "demand"}
          >
            <Suspense fallback={null}>
              <FloatingCycleScene animated={animated} />
            </Suspense>
          </Canvas>
        ) : (
          <Image
            src={HERO_ART}
            alt="Detailed 3D illustration of the uterus, fallopian tubes, and ovaries"
            fill
            unoptimized
            priority
            sizes="(max-width: 1024px) 100vw, 660px"
            className="object-contain"
          />
        )}

        <span className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 rounded-full border border-white/80 bg-white/80 px-2.5 py-1.5 text-[9px] font-semibold text-[#4C1E44] shadow-sm backdrop-blur-md sm:left-4 sm:px-3 sm:text-[10px]">
          Cycle phases
        </span>
        <span className="pointer-events-none absolute right-2 top-[18%] rounded-full border border-white/80 bg-white/80 px-2.5 py-1.5 text-[9px] font-semibold text-[#4C1E44] shadow-sm backdrop-blur-md sm:right-4 sm:px-3 sm:text-[10px]">
          Hormone health
        </span>

        <button
          type="button"
          onClick={() => setIsPlaying((playing) => !playing)}
          disabled={reducedMotion || !webglReady}
          aria-label={
            reducedMotion
              ? "Animation disabled by reduced motion preference"
              : isPlaying
                ? "Pause 3D animation"
                : "Play 3D animation"
          }
          className="absolute bottom-2 right-2 inline-flex min-h-8 items-center gap-1.5 rounded-full border border-white/85 bg-white/90 px-3 text-[10px] font-semibold text-[#4A1D3D] shadow-sm backdrop-blur-md transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-65 sm:bottom-3 sm:right-3"
        >
          {isPlaying && !reducedMotion ? (
            <Pause className="h-3 w-3" aria-hidden="true" />
          ) : (
            <Play className="h-3 w-3" aria-hidden="true" />
          )}
          {reducedMotion ? "Motion reduced" : isPlaying ? "Pause" : "Play"}
        </button>
      </div>
    </div>
  );
}
