"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, type ThreeEvent, useFrame } from "@react-three/fiber";
import { ContactShadows, Html, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import {
  Brain,
  MapPin,
  Moon,
  Play,
  RotateCcw,
  Sparkles,
  Utensils,
  Zap,
} from "lucide-react";
import {
  BRAIN_REGIONS,
  LIFE_STAGE_VIDEO_CHAPTERS,
  YOUTUBE_BRAIN_VIDEO_ID,
  type BrainRegionKey,
  type LifeStageDefinition,
} from "@/lib/mentalwellbeing/lifeStageData";

interface LifeStageBrainSceneProps {
  stage: LifeStageDefinition;
  selectedRegion: BrainRegionKey;
  onSelectRegion: (key: BrainRegionKey) => void;
}

type SideTab = "brain" | "sleep" | "foods" | "focus";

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

/**
 * Procedural cortical hemisphere geometry with multi-octave gyri/sulci folding and anatomical lobes.
 */
function createProceduralHemisphereGeometry(side: -1 | 1): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.62, 72, 72);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i += 1) {
    v.fromBufferAttribute(pos, i);

    // Flatten the medial longitudinal fissure wall
    if ((side === -1 && v.x > 0.04) || (side === 1 && v.x < -0.04)) {
      v.x *= 0.2;
    }

    // Anatomical lobe proportions: tapered frontal pole, rounded occipital pole, temporal bulge
    v.x *= 0.84;
    v.y *= 0.91;
    v.z *= 1.22;

    if (v.z > 0.2) {
      v.x *= 0.92;
    }
    if (v.y < -0.1 && Math.abs(v.z) < 0.35) {
      v.x *= 1.06;
    }

    // Multi-octave gyri and sulci cortical surface folding
    const foldPrimary = Math.sin(v.x * 12 + v.z * 9.5) * Math.cos(v.y * 10.5);
    const foldSecondary = Math.sin(v.y * 16 - v.z * 11) * 0.45;
    const foldFine = Math.cos(v.x * 20 + v.y * 15 + v.z * 14) * 0.22;
    const displacement = (foldPrimary + foldSecondary + foldFine) * 0.024;
    v.addScaledVector(v.clone().normalize(), displacement);

    pos.setXYZ(i, v.x, v.y, v.z);
  }

  geo.computeVertexNormals();
  return geo;
}

/**
 * Procedural cerebellum geometry with fine horizontal folia ridges.
 */
function createProceduralCerebellumGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.32, 48, 40);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i += 1) {
    v.fromBufferAttribute(pos, i);
    v.x *= 1.12;
    v.y *= 0.65;
    v.z *= 0.76;

    const folia = Math.sin(v.y * 48) * 0.014;
    v.addScaledVector(v.clone().normalize(), folia);
    pos.setXYZ(i, v.x, v.y, v.z);
  }

  geo.computeVertexNormals();
  return geo;
}

/**
 * Procedural neural tract curves connecting key brain regions.
 */
function createNeuralCurves(): THREE.CatmullRomCurve3[] {
  return [
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.24, 0.64),
      new THREE.Vector3(-0.22, 0.24, 0.32),
      new THREE.Vector3(-0.42, -0.05, 0.05),
    ]),
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.24, 0.64),
      new THREE.Vector3(0.22, 0.18, 0.36),
      new THREE.Vector3(0.38, -0.1, 0.15),
    ]),
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.42, -0.05, 0.05),
      new THREE.Vector3(-0.18, -0.25, -0.22),
      new THREE.Vector3(0, -0.45, -0.5),
    ]),
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.38, -0.1, 0.15),
      new THREE.Vector3(0.2, -0.28, -0.2),
      new THREE.Vector3(0, -0.45, -0.5),
    ]),
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.32, 0.2, 0.12),
      new THREE.Vector3(0, 0.28, 0.08),
      new THREE.Vector3(0.32, 0.2, 0.12),
    ]),
  ];
}

function SynapticPulse({
  curve,
  speed,
  offset,
}: {
  curve: THREE.CatmullRomCurve3;
  speed: number;
  offset: number;
}) {
  const pulseRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!pulseRef.current) return;
    const t = (state.clock.elapsedTime * speed + offset) % 1;
    const point = curve.getPointAt(t);
    pulseRef.current.position.copy(point);
  });

  return (
    <mesh ref={pulseRef}>
      <sphereGeometry args={[0.026, 12, 12]} />
      <meshBasicMaterial color="#FFF6FB" />
    </mesh>
  );
}

/**
 * Maps a local 3D hit point on the cerebral cortex to the closest anatomical brain region.
 */
function resolveCorticalRegionFromPoint(localPoint: THREE.Vector3): BrainRegionKey {
  if (localPoint.z > 0.32) return "prefrontal-cortex";
  if (localPoint.z < -0.36) return "occipital-lobe";
  if (localPoint.y > 0.24) return "parietal-lobe";
  return "temporal-lobe";
}

function DetailedBrainModel({
  selectedRegion,
  onSelectRegion,
  autoRotate,
}: {
  selectedRegion: BrainRegionKey;
  onSelectRegion: (key: BrainRegionKey) => void;
  autoRotate: boolean;
}) {
  const brainRef = useRef<THREE.Group>(null);
  const pulseRef = useRef<THREE.Mesh>(null);

  const leftGeo = useMemo(() => createProceduralHemisphereGeometry(-1), []);
  const rightGeo = useMemo(() => createProceduralHemisphereGeometry(1), []);
  const cerebellumGeo = useMemo(() => createProceduralCerebellumGeometry(), []);
  const curves = useMemo(() => createNeuralCurves(), []);
  const pathways = useMemo(
    () => curves.map((c) => new THREE.TubeGeometry(c, 36, 0.014, 10, false)),
    [curves]
  );

  useFrame((state) => {
    if (brainRef.current && autoRotate) {
      brainRef.current.rotation.y += 0.0038;
    }
    if (pulseRef.current) {
      const s = 1 + Math.sin(state.clock.elapsedTime * 3.4) * 0.14;
      pulseRef.current.scale.set(s, s, s);
    }
  });

  const setPointer = (active: boolean) => {
    if (typeof document !== "undefined") {
      document.body.style.cursor = active ? "pointer" : "auto";
    }
  };

  const handleCortexClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (!brainRef.current) return;
    const localPoint = brainRef.current.worldToLocal(e.point.clone());
    onSelectRegion(resolveCorticalRegionFromPoint(localPoint));
  };

  const isCortexSelected =
    selectedRegion === "prefrontal-cortex" ||
    selectedRegion === "occipital-lobe" ||
    selectedRegion === "parietal-lobe" ||
    selectedRegion === "temporal-lobe";
  const isCerebellumSelected = selectedRegion === "cerebellum";

  return (
    <group ref={brainRef} position={[0, 0.08, 0]} scale={1.14}>
      {/* Left & Right Procedural Gyri Hemispheres (Clickable by lobe) */}
      <mesh
        geometry={leftGeo}
        position={[-0.27, 0.1, 0]}
        castShadow
        receiveShadow
        onClick={handleCortexClick}
        onPointerOver={(e) => {
          e.stopPropagation();
          setPointer(true);
        }}
        onPointerOut={() => setPointer(false)}
      >
        <meshPhysicalMaterial
          color="#F3AACB"
          emissive={isCortexSelected ? "#E58CB6" : "#000000"}
          emissiveIntensity={isCortexSelected ? 0.16 : 0}
          roughness={0.3}
          metalness={0.04}
          clearcoat={0.55}
          clearcoatRoughness={0.28}
          transparent
          opacity={0.86}
        />
      </mesh>

      <mesh
        geometry={rightGeo}
        position={[0.27, 0.1, 0]}
        castShadow
        receiveShadow
        onClick={handleCortexClick}
        onPointerOver={(e) => {
          e.stopPropagation();
          setPointer(true);
        }}
        onPointerOut={() => setPointer(false)}
      >
        <meshPhysicalMaterial
          color="#DAB6E8"
          emissive={isCortexSelected ? "#B98AD4" : "#000000"}
          emissiveIntensity={isCortexSelected ? 0.16 : 0}
          roughness={0.3}
          metalness={0.04}
          clearcoat={0.55}
          clearcoatRoughness={0.28}
          transparent
          opacity={0.86}
        />
      </mesh>

      {/* Corpus Callosum Arch (Clickable) */}
      <mesh
        position={[0, 0.14, 0.02]}
        rotation={[0, Math.PI / 2, 0]}
        scale={[1.15, 0.72, 1.3]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectRegion("parietal-lobe");
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setPointer(true);
        }}
        onPointerOut={() => setPointer(false)}
      >
        <torusGeometry args={[0.22, 0.055, 18, 32, Math.PI]} />
        <meshPhysicalMaterial
          color="#FFF5FA"
          emissive="#F2B8D4"
          emissiveIntensity={0.28}
          roughness={0.28}
          clearcoat={0.4}
        />
      </mesh>

      {/* Thalamus / Inner Limbic Core (Clickable -> Hypothalamus) */}
      <mesh
        position={[0, 0.02, 0.02]}
        scale={[1.25, 0.85, 1.15]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectRegion("hypothalamus");
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setPointer(true);
        }}
        onPointerOut={() => setPointer(false)}
      >
        <sphereGeometry args={[0.16, 24, 24]} />
        <meshPhysicalMaterial
          color="#F8D7E8"
          emissive="#D988B9"
          emissiveIntensity={0.35}
          roughness={0.25}
        />
      </mesh>

      {/* Translucent Layered-Glass Cranial Halo */}
      <mesh scale={[1.16, 1.03, 1.34]} position={[0, 0.08, 0]}>
        <sphereGeometry args={[0.72, 32, 32]} />
        <meshPhysicalMaterial
          color="#FFF7FB"
          roughness={0.12}
          metalness={0}
          transmission={0.62}
          thickness={0.4}
          transparent
          opacity={0.14}
          depthWrite={false}
        />
      </mesh>

      {/* Procedural Neural Tract Tubes + Traveling Synaptic Pulses */}
      {pathways.map((tubeGeo, idx) => (
        <group key={idx}>
          <mesh geometry={tubeGeo}>
            <meshStandardMaterial
              color="#FFFFFF"
              emissive="#E99AC2"
              emissiveIntensity={0.48}
              roughness={0.25}
              transparent
              opacity={0.78}
            />
          </mesh>
          <SynapticPulse
            curve={curves[idx]}
            speed={0.32 + idx * 0.05}
            offset={idx * 0.21}
          />
        </group>
      ))}

      {/* Detailed Cerebellum with Folia Ridges (Clickable -> Cerebellum) */}
      {([-0.16, 0.16] as const).map((xPos, i) => (
        <mesh
          key={i}
          geometry={cerebellumGeo}
          position={[xPos, -0.45, -0.48]}
          castShadow
          receiveShadow
          onClick={(e) => {
            e.stopPropagation();
            onSelectRegion("cerebellum");
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            setPointer(true);
          }}
          onPointerOut={() => setPointer(false)}
        >
          <meshPhysicalMaterial
            color="#92C0AA"
            emissive={isCerebellumSelected ? "#6FA387" : "#000000"}
            emissiveIntensity={isCerebellumSelected ? 0.35 : 0}
            roughness={0.38}
            clearcoat={0.32}
            transparent
            opacity={0.94}
          />
        </mesh>
      ))}

      {/* Pons & Medulla (Brainstem - Clickable -> Hypothalamus / Regulation) */}
      <mesh
        position={[0, -0.5, -0.25]}
        scale={[1.15, 0.9, 1.05]}
        castShadow
        onClick={(e) => {
          e.stopPropagation();
          onSelectRegion("hypothalamus");
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setPointer(true);
        }}
        onPointerOut={() => setPointer(false)}
      >
        <sphereGeometry args={[0.135, 20, 20]} />
        <meshStandardMaterial color="#EBD6E3" roughness={0.48} />
      </mesh>
      <mesh
        position={[0, -0.7, -0.22]}
        rotation={[0.22, 0, 0]}
        castShadow
        onClick={(e) => {
          e.stopPropagation();
          onSelectRegion("hypothalamus");
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setPointer(true);
        }}
        onPointerOut={() => setPointer(false)}
      >
        <cylinderGeometry args={[0.105, 0.082, 0.44, 24]} />
        <meshStandardMaterial color="#EBD6E3" roughness={0.5} />
      </mesh>

      {/* Clickable Brain Region Nodes with PBR Glow & 3D Floating Label */}
      {BRAIN_REGIONS.map((region) => {
        const isSelected = selectedRegion === region.key;
        return (
          <group key={region.key} position={region.position}>
            <mesh
              ref={isSelected ? pulseRef : undefined}
              castShadow
              onClick={(e) => {
                e.stopPropagation();
                onSelectRegion(region.key);
              }}
              onPointerOver={(e) => {
                e.stopPropagation();
                setPointer(true);
              }}
              onPointerOut={() => setPointer(false)}
            >
              <sphereGeometry args={[isSelected ? 0.145 : 0.105, 28, 28]} />
              <meshPhysicalMaterial
                color={region.color}
                emissive={region.color}
                emissiveIntensity={isSelected ? 0.95 : 0.35}
                roughness={0.18}
                clearcoat={0.65}
              />
            </mesh>

            {isSelected && (
              <>
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                  <torusGeometry args={[0.2, 0.012, 12, 32]} />
                  <meshBasicMaterial
                    color={region.color}
                    transparent
                    opacity={0.8}
                  />
                </mesh>
                <Html
                  position={[0, 0.28, 0]}
                  center
                  distanceFactor={6}
                  zIndexRange={[10, 0]}
                >
                  <div className="pointer-events-none whitespace-nowrap rounded-full border border-white/80 bg-white/90 backdrop-blur-md px-3 py-1 text-[11px] font-semibold text-[#3E2245] shadow-md">
                    {region.name}
                  </div>
                </Html>
              </>
            )}
          </group>
        );
      })}
    </group>
  );
}

/**
 * Ambient depth-of-field bokeh particles distributed in background planes.
 */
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

interface YouTubePlayerInstance {
  getCurrentTime?: () => number;
  seekTo?: (seconds: number, allowSeekAhead?: boolean) => void;
  playVideo?: () => void;
  pauseVideo?: () => void;
  destroy?: () => void;
}

interface YouTubeNamespace {
  Player: new (
    element: HTMLElement | string,
    options: {
      videoId: string;
      playerVars?: Record<string, number | string>;
      events?: {
        onReady?: (event: { target: YouTubePlayerInstance }) => void;
        onStateChange?: (event: { data: number; target: YouTubePlayerInstance }) => void;
      };
    }
  ) => YouTubePlayerInstance;
}

declare global {
  interface Window {
    YT?: YouTubeNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

function StageYouTubePlayer({
  stageTitle,
  chapterTitle,
  timeLabel,
  startSeconds,
  endSeconds,
  onSwitchToBrain,
}: {
  stageTitle: string;
  chapterTitle: string;
  timeLabel: string;
  startSeconds: number;
  endSeconds: number;
  onSwitchToBrain: () => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YouTubePlayerInstance | null>(null);
  const [segmentEnded, setSegmentEnded] = useState(false);

  useEffect(() => {
    let intervalId: number | null = null;
    let isCancelled = false;

    const mountPlayer = () => {
      if (isCancelled || !containerRef.current || !window.YT?.Player) return;

      if (playerRef.current?.destroy) {
        playerRef.current.destroy();
        playerRef.current = null;
      }

      const mountNode = document.createElement("div");
      mountNode.className = "h-full w-full";
      containerRef.current.innerHTML = "";
      containerRef.current.appendChild(mountNode);

      const player = new window.YT.Player(mountNode, {
        videoId: YOUTUBE_BRAIN_VIDEO_ID,
        playerVars: {
          start: startSeconds,
          end: endSeconds,
          autoplay: 1,
          rel: 0,
          modestbranding: 1,
          playsinline: 1,
          enablejsapi: 1,
        },
        events: {
          onReady: (e) => {
            setSegmentEnded(false);
            e.target.seekTo?.(startSeconds, true);
            e.target.playVideo?.();
          },
          onStateChange: (e) => {
            if (e.data === 0) {
              e.target.pauseVideo?.();
              setSegmentEnded(true);
            }
          },
        },
      });

      playerRef.current = player;

      intervalId = window.setInterval(() => {
        const current = player.getCurrentTime?.();
        if (typeof current === "number" && current >= endSeconds) {
          player.pauseVideo?.();
          setSegmentEnded(true);
        }
      }, 250);
    };

    if (window.YT?.Player) {
      mountPlayer();
    } else {
      const existingScript = document.querySelector<HTMLScriptElement>(
        'script[src="https://www.youtube.com/iframe_api"]'
      );
      const prevCallback = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prevCallback?.();
        mountPlayer();
      };
      if (!existingScript) {
        const script = document.createElement("script");
        script.src = "https://www.youtube.com/iframe_api";
        script.async = true;
        document.body.appendChild(script);
      }
    }

    return () => {
      isCancelled = true;
      if (intervalId !== null) window.clearInterval(intervalId);
      if (playerRef.current?.destroy) {
        playerRef.current.destroy();
        playerRef.current = null;
      }
    };
  }, [startSeconds, endSeconds]);

  const handleReplay = () => {
    setSegmentEnded(false);
    playerRef.current?.seekTo?.(startSeconds, true);
    playerRef.current?.playVideo?.();
  };

  return (
    <div className="relative h-full min-h-[384px] sm:min-h-[448px] w-full bg-[#24132B]">
      <div ref={containerRef} className="absolute inset-0 h-full w-full" />

      {segmentEnded && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#2B1733]/85 backdrop-blur-md p-6 text-center space-y-4">
          <span className="rounded-full border border-white/25 bg-white/15 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#F9D6E7]">
            {stageTitle} Segment Complete &middot; {timeLabel}
          </span>
          <h3 className="font-display text-xl sm:text-2xl font-semibold text-white max-w-md">
            {chapterTitle}
          </h3>
          <p className="text-xs text-[#E7D4EC] max-w-sm">
            The video paused automatically at the end of the {stageTitle}{" "}
            brain development segment.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#D57AA8] to-[#9E6BB8] px-4 py-2 text-xs font-semibold text-white shadow-md hover:opacity-95 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Replay {stageTitle} Segment
            </button>
            <button
              type="button"
              onClick={onSwitchToBrain}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/15 px-4 py-2 text-xs font-semibold text-white hover:bg-white/25 cursor-pointer"
            >
              <Brain className="h-3.5 w-3.5" />
              Explore Interactive 3D Brain
            </button>
          </div>
        </div>
      )}

      {!segmentEnded && (
        <div className="pointer-events-auto absolute left-4 bottom-4 flex flex-wrap items-center gap-2 rounded-full border border-white/75 bg-white/90 backdrop-blur-md px-3.5 py-1.5 text-[11px] font-medium text-[#3E2245] shadow-md">
          <span>
            {stageTitle} &middot; Stops at{" "}
            {timeLabel.split("–")[1]?.trim() ?? timeLabel}
          </span>
          <button
            type="button"
            onClick={onSwitchToBrain}
            className="rounded-full bg-[#9E6BB8] px-2.5 py-0.5 text-[10px] font-semibold text-white hover:opacity-90 cursor-pointer"
          >
            Interactive 3D Brain
          </button>
        </div>
      )}
    </div>
  );
}

export function LifeStageBrainScene({
  stage,
  selectedRegion,
  onSelectRegion,
}: LifeStageBrainSceneProps) {
  const [viewMode, setViewMode] = useState<"brain" | "video">("brain");
  const [sideTab, setSideTab] = useState<SideTab>("brain");
  const [autoRotate, setAutoRotate] = useState(true);
  const [videoNonce, setVideoNonce] = useState(0);
  const [webglReady] = useState<boolean>(() => canUseWebGL());
  const [reduceMotion] = useState<boolean>(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false
  );

  const activeRegion =
    BRAIN_REGIONS.find((r) => r.key === selectedRegion) ?? BRAIN_REGIONS[0];
  const stageVideo = LIFE_STAGE_VIDEO_CHAPTERS[stage.slug];

  const handleSelectBrainPart = (key: BrainRegionKey) => {
    onSelectRegion(key);
    setSideTab("brain");
  };

  return (
    <section
      aria-label="Interactive 3D Brain Explorer"
      className="rounded-3xl border border-white/75 bg-white/70 backdrop-blur-xl p-6 sm:p-8 shadow-[0_20px_48px_-20px_rgba(130,48,98,0.22)] space-y-6"
    >
      {/* Top Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#F0D8E5] pb-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9A68B0] flex items-center gap-2">
            <Brain className="h-3.5 w-3.5" aria-hidden="true" />
            {stage.cardTitle} &middot; Interactive 3D Brain &amp; Video
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#3E2245]">
            {viewMode === "brain"
              ? "Click Any Part of the 3D Brain to Learn About It"
              : stageVideo.title}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {viewMode === "video" ? (
            <button
              type="button"
              onClick={() => setViewMode("brain")}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#D57AA8] to-[#9E6BB8] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:opacity-95 cursor-pointer"
            >
              <Brain className="h-3.5 w-3.5" />
              Interactive 3D Brain
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setAutoRotate((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-full border border-[#E2CCE0] bg-white/85 px-4 py-2 text-xs font-semibold text-[#5E3868] hover:bg-[#FCEFF5] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {autoRotate ? "Pause 360°" : "Resume 360°"}
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              if (viewMode === "video") {
                setVideoNonce((n) => n + 1);
              } else {
                setViewMode("video");
              }
            }}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer ${
              viewMode === "video"
                ? "bg-[#3E2245] text-white shadow-sm"
                : "bg-gradient-to-r from-[#D57AA8] to-[#9E6BB8] text-white shadow-sm hover:opacity-95"
            }`}
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            {viewMode === "video"
              ? `Replay Video (${stageVideo.timeLabel})`
              : `3D Brain Video (${stageVideo.timeLabel})`}
          </button>
        </div>
      </div>

      {/* Main 3D Brain Viewport + Layered Glass Side Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 relative min-h-[384px] sm:min-h-[448px] rounded-3xl border border-white/80 bg-gradient-to-br from-[#FDF2F7] via-[#FFF9FC] to-[#F4ECF9] overflow-hidden shadow-inner">
          {viewMode === "video" ? (
            <StageYouTubePlayer
              key={`${stage.slug}-${videoNonce}`}
              stageTitle={stage.cardTitle}
              chapterTitle={stageVideo.title}
              timeLabel={stageVideo.timeLabel}
              startSeconds={stageVideo.startSeconds}
              endSeconds={stageVideo.endSeconds}
              onSwitchToBrain={() => setViewMode("brain")}
            />
          ) : webglReady && !reduceMotion ? (
            <Canvas
              shadows="soft"
              camera={{ position: [0.35, 0.25, 2.55], fov: 44 }}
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
              <pointLight
                position={[-3, 2, -2]}
                intensity={0.62}
                color="#F7C7DE"
              />

              <DepthOfFieldBokeh />
              <DetailedBrainModel
                selectedRegion={selectedRegion}
                onSelectRegion={handleSelectBrainPart}
                autoRotate={autoRotate}
              />
              <ContactShadows
                position={[0, -0.94, 0]}
                opacity={0.32}
                scale={5}
                blur={2.4}
                far={2.5}
                color="#7D3B68"
              />
              <OrbitControls
                enablePan={false}
                enableZoom={true}
                minDistance={1.55}
                maxDistance={4.2}
              />
            </Canvas>
          ) : (
            <div className="h-full min-h-[384px] flex flex-col items-center justify-center p-6 text-center space-y-4">
              <span className="h-14 w-14 rounded-2xl bg-white border border-[#E7D0E4] flex items-center justify-center text-[#9E6BB8]">
                <Brain className="h-7 w-7" />
              </span>
              <p className="text-sm font-semibold text-[#3E2245]">
                Accessible 2D Brain Explorer
              </p>
              <p className="text-xs text-[#6E5673] max-w-sm">
                Select any brain region on the right to explore its function,
                sleep needs, foods, and focus tips for {stage.cardTitle}.
              </p>
            </div>
          )}

          {viewMode !== "video" && (
            <>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-3xl shadow-[inset_0_0_48px_rgba(246,225,238,0.65)]"
              />
              <div className="pointer-events-none absolute left-4 bottom-4 rounded-full border border-white/80 bg-white/80 backdrop-blur-md px-3.5 py-1.5 text-[11px] font-medium text-[#64426D] shadow-xs">
                Click any brain part to inspect · Drag 360° · Scroll to zoom
              </div>
            </>
          )}
        </div>

        {/* Right Side Panel: Layered Glass Inspector */}
        <div className="lg:col-span-5 flex flex-col rounded-3xl border border-white/80 bg-white/75 backdrop-blur-lg p-6 space-y-4 shadow-[0_12px_28px_-18px_rgba(130,48,98,0.16)]">
          <div className="grid grid-cols-4 gap-1 rounded-2xl border border-[#EAD6E5] bg-white/90 p-1">
            {(
              [
                { id: "brain", label: "Brain", icon: Brain },
                { id: "sleep", label: "Sleep", icon: Moon },
                { id: "foods", label: "Foods", icon: Utensils },
                { id: "focus", label: "Focus", icon: Zap },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = sideTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSideTab(tab.id)}
                  className={`inline-flex items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-semibold transition cursor-pointer ${
                    active
                      ? "bg-[#9E6BB8] text-white shadow-sm"
                      : "text-[#64426D] hover:bg-[#FCEFF5]"
                  }`}
                >
                  <Icon className="h-3 w-3" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {sideTab === "brain" && (
            <div className="space-y-4 flex-1">
              <div className="grid grid-cols-2 gap-2">
                {BRAIN_REGIONS.map((region) => {
                  const active = region.key === selectedRegion;
                  return (
                    <button
                      key={region.key}
                      type="button"
                      onClick={() => handleSelectBrainPart(region.key)}
                      className={`rounded-xl border px-3 py-2 text-left text-[11px] font-semibold transition cursor-pointer ${
                        active
                          ? "border-[#9E6BB8] bg-[#F5EAF9] text-[#4E2866]"
                          : "border-[#E9D4E2] bg-white/90 text-[#64426D] hover:bg-[#FCEFF5]"
                      }`}
                    >
                      <span
                        className="inline-block h-2 w-2 rounded-full mr-1.5"
                        style={{ backgroundColor: region.color }}
                      />
                      {region.name}
                    </button>
                  );
                })}
              </div>

              <div className="rounded-2xl border border-[#E7D5EE] bg-white/95 p-4 space-y-2.5">
                <div className="flex items-center gap-2">
                  <span
                    className="h-3 w-3 rounded-full shrink-0"
                    style={{ backgroundColor: activeRegion.color }}
                  />
                  <h3 className="font-display text-lg font-semibold text-[#3E2245]">
                    {activeRegion.name}
                  </h3>
                </div>

                <p className="text-[11px] text-[#7A5E81] flex items-start gap-1.5">
                  <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[#9E6BB8]" />
                  <span>{activeRegion.location}</span>
                </p>

                <p className="text-xs text-[#4C3254] leading-relaxed">
                  <span className="font-semibold text-[#3E2245]">
                    What it does:{" "}
                  </span>
                  {activeRegion.generalFunction}
                </p>

                <div className="rounded-xl bg-[#FAF2F8] border border-[#EFE0EA] p-3">
                  <p className="text-[11px] font-semibold text-[#8A4A78] mb-0.5">
                    In {stage.cardTitle}
                  </p>
                  <p className="text-xs text-[#5E4564] leading-relaxed">
                    {stage.regionRelevance[activeRegion.key]}
                  </p>
                </div>
              </div>
            </div>
          )}

          {sideTab === "sleep" && (
            <div className="space-y-4 flex-1">
              <div className="rounded-2xl border border-[#E4D1EE] bg-[#F5EAF9]/90 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#6D4180]">
                  Recommended Sleep ({stage.cardTitle})
                </p>
                <p className="mt-1 font-display text-2xl font-semibold text-[#3E2245]">
                  {stage.sleepHoursRecommended}
                </p>
              </div>
              <p className="text-xs text-[#5E4564] leading-relaxed">
                {stage.sleepAndMemoryNote}
              </p>
            </div>
          )}

          {sideTab === "foods" && (
            <div className="space-y-2 flex-1">
              <p className="text-xs font-semibold text-[#3E2245]">
                Key Brain-Supportive Foods ({stage.cardTitle})
              </p>
              <div className="space-y-2">
                {stage.foods.slice(0, 4).map((food) => (
                  <div
                    key={food.name}
                    className="flex items-center gap-3 rounded-2xl border border-[#EFE0EA] bg-white/90 px-3 py-2"
                  >
                    <span className="text-lg">{food.emoji}</span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#3E2245]">
                        {food.name}
                      </p>
                      <p className="text-[11px] text-[#7A5E81] truncate">
                        {food.importantNutrient}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {sideTab === "focus" && (
            <div className="space-y-3 flex-1">
              <p className="text-xs font-semibold text-[#3E2245] flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-[#C26791]" />
                Supporting Focus &amp; Memory ({stage.cardTitle})
              </p>
              <ul className="space-y-2 text-xs text-[#5E4564] leading-relaxed">
                {stage.focusAndMemoryTips.map((tip) => (
                  <li
                    key={tip}
                    className="rounded-2xl border border-[#EFE0EA] bg-white/90 p-3"
                  >
                    {tip}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
