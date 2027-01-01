"use client";

import { useMemo, useRef } from "react";
import { type ThreeEvent, useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import {
  BRAIN_REGIONS,
  type BrainRegionKey,
} from "@/lib/mentalwellbeing/lifeStageData";

interface BrainModelProps {
  selectedRegion: BrainRegionKey;
  onSelectRegion: (key: BrainRegionKey) => void;
  autoRotate: boolean;
  showAllLabels: boolean;
  reduceMotion: boolean;
}

function createProceduralHemisphereGeometry(side: -1 | 1): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.62, 72, 72);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i += 1) {
    v.fromBufferAttribute(pos, i);

    if ((side === -1 && v.x > 0.04) || (side === 1 && v.x < -0.04)) {
      v.x *= 0.2;
    }

    v.x *= 0.84;
    v.y *= 0.91;
    v.z *= 1.22;

    if (v.z > 0.2) v.x *= 0.92;
    if (v.y < -0.1 && Math.abs(v.z) < 0.35) v.x *= 1.06;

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

function createNeuralCurves(): THREE.CatmullRomCurve3[] {
  return [
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.24, 0.64),
      new THREE.Vector3(-0.22, 0.24, 0.32),
      new THREE.Vector3(-0.4, -0.05, 0.06),
    ]),
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.24, 0.64),
      new THREE.Vector3(0.22, 0.18, 0.36),
      new THREE.Vector3(0.38, -0.08, 0.16),
    ]),
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.4, -0.05, 0.06),
      new THREE.Vector3(-0.18, -0.25, -0.22),
      new THREE.Vector3(0, -0.45, -0.48),
    ]),
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.38, -0.08, 0.16),
      new THREE.Vector3(0.2, -0.28, -0.2),
      new THREE.Vector3(0, -0.45, -0.48),
    ]),
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.32, 0.2, 0.12),
      new THREE.Vector3(0, 0.26, 0.04),
      new THREE.Vector3(0.32, 0.2, 0.12),
    ]),
  ];
}

function SynapticPulse({
  curve,
  speed,
  offset,
  reduceMotion,
}: {
  curve: THREE.CatmullRomCurve3;
  speed: number;
  offset: number;
  reduceMotion: boolean;
}) {
  const pulseRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!pulseRef.current || reduceMotion) return;
    const t = (state.clock.elapsedTime * speed + offset) % 1;
    pulseRef.current.position.copy(curve.getPointAt(t));
  });

  if (reduceMotion) return null;

  return (
    <mesh ref={pulseRef}>
      <sphereGeometry args={[0.024, 12, 12]} />
      <meshBasicMaterial color="#FFF6FB" />
    </mesh>
  );
}

function resolveCorticalRegionFromPoint(localPoint: THREE.Vector3): BrainRegionKey {
  if (localPoint.z > 0.3) return "frontal-lobe";
  if (localPoint.z < -0.36) return "occipital-lobe";
  if (localPoint.y > 0.22) return "parietal-lobe";
  return "temporal-lobe";
}

export function BrainModel({
  selectedRegion,
  onSelectRegion,
  autoRotate,
  showAllLabels,
  reduceMotion,
}: BrainModelProps) {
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
    if (brainRef.current && autoRotate && !reduceMotion) {
      brainRef.current.rotation.y += 0.0032;
    }
    if (pulseRef.current && !reduceMotion) {
      const s = 1 + Math.sin(state.clock.elapsedTime * 3.2) * 0.12;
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
    selectedRegion === "frontal-lobe" ||
    selectedRegion === "occipital-lobe" ||
    selectedRegion === "parietal-lobe" ||
    selectedRegion === "temporal-lobe";

  return (
    <group ref={brainRef} position={[0, 0.08, 0]} scale={0.62}>
      {/* Left & Right Cortical Hemispheres */}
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
          roughness={0.32}
          metalness={0.04}
          clearcoat={0.5}
          clearcoatRoughness={0.3}
          transparent
          opacity={0.84}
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
          roughness={0.32}
          metalness={0.04}
          clearcoat={0.5}
          clearcoatRoughness={0.3}
          transparent
          opacity={0.84}
        />
      </mesh>

      {/* Corpus Callosum Arch */}
      <mesh
        position={[0, 0.14, 0.02]}
        rotation={[0, Math.PI / 2, 0]}
        scale={[1.15, 0.72, 1.3]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectRegion("corpus-callosum");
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
          emissive="#E39CC2"
          emissiveIntensity={selectedRegion === "corpus-callosum" ? 0.55 : 0.24}
          roughness={0.28}
          clearcoat={0.4}
        />
      </mesh>

      {/* Thalamus Core */}
      <mesh
        position={[0, 0.02, 0.02]}
        scale={[1.25, 0.85, 1.15]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectRegion("thalamus");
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
          emissive="#B47AC9"
          emissiveIntensity={selectedRegion === "thalamus" ? 0.65 : 0.28}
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
          opacity={0.12}
          depthWrite={false}
        />
      </mesh>

      {/* Neural Tract Tubes + Traveling Synaptic Pulses */}
      {pathways.map((tubeGeo, idx) => (
        <group key={idx}>
          <mesh geometry={tubeGeo}>
            <meshStandardMaterial
              color="#FFFFFF"
              emissive="#E99AC2"
              emissiveIntensity={0.45}
              roughness={0.25}
              transparent
              opacity={0.75}
            />
          </mesh>
          <SynapticPulse
            curve={curves[idx]}
            speed={0.3 + idx * 0.04}
            offset={idx * 0.21}
            reduceMotion={reduceMotion}
          />
        </group>
      ))}

      {/* Cerebellum with Folia Ridges */}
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
            emissive={selectedRegion === "cerebellum" ? "#6FA387" : "#000000"}
            emissiveIntensity={selectedRegion === "cerebellum" ? 0.38 : 0}
            roughness={0.38}
            clearcoat={0.32}
            transparent
            opacity={0.94}
          />
        </mesh>
      ))}

      {/* Brainstem (Pons & Medulla) */}
      <mesh
        position={[0, -0.5, -0.25]}
        scale={[1.15, 0.9, 1.05]}
        castShadow
        onClick={(e) => {
          e.stopPropagation();
          onSelectRegion("brainstem");
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setPointer(true);
        }}
        onPointerOut={() => setPointer(false)}
      >
        <sphereGeometry args={[0.135, 20, 20]} />
        <meshStandardMaterial
          color="#EBD6E3"
          emissive={selectedRegion === "brainstem" ? "#C47D9E" : "#000000"}
          emissiveIntensity={selectedRegion === "brainstem" ? 0.35 : 0}
          roughness={0.48}
        />
      </mesh>
      <mesh
        position={[0, -0.7, -0.22]}
        rotation={[0.22, 0, 0]}
        castShadow
        onClick={(e) => {
          e.stopPropagation();
          onSelectRegion("brainstem");
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setPointer(true);
        }}
        onPointerOut={() => setPointer(false)}
      >
        <cylinderGeometry args={[0.105, 0.082, 0.44, 24]} />
        <meshStandardMaterial
          color="#EBD6E3"
          emissive={selectedRegion === "brainstem" ? "#C47D9E" : "#000000"}
          emissiveIntensity={selectedRegion === "brainstem" ? 0.35 : 0}
          roughness={0.5}
        />
      </mesh>

      {/* 10 Interactive Region Nodes & Anatomical Labels */}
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
              <sphereGeometry args={[isSelected ? 0.135 : 0.09, 24, 24]} />
              <meshPhysicalMaterial
                color={region.color}
                emissive={region.color}
                emissiveIntensity={isSelected ? 0.95 : 0.32}
                roughness={0.18}
                clearcoat={0.65}
              />
            </mesh>

            {isSelected && (
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.185, 0.012, 12, 32]} />
                <meshBasicMaterial
                  color={region.color}
                  transparent
                  opacity={0.82}
                />
              </mesh>
            )}

            {(isSelected || showAllLabels) && (
              <Html
                position={[0, isSelected ? 0.25 : 0.18, 0]}
                center
                distanceFactor={6}
                zIndexRange={[10, 0]}
              >
                <button
                  type="button"
                  onClick={() => onSelectRegion(region.key)}
                  className={`whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[10px] font-semibold shadow-sm transition cursor-pointer ${
                    isSelected
                      ? "border-[#9E6BB8] bg-white text-[#3E2245] shadow-md"
                      : "border-white/80 bg-white/80 backdrop-blur-md text-[#5E3868] hover:bg-white"
                  }`}
                >
                  {region.name}
                </button>
              </Html>
            )}
          </group>
        );
      })}
    </group>
  );
}
