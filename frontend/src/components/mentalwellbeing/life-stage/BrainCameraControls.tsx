"use client";

import { useEffect, useRef } from "react";
import { useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import gsap from "gsap";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import {
  BRAIN_REGIONS,
  type BrainRegionKey,
} from "@/lib/mentalwellbeing/lifeStageData";

interface BrainCameraControlsProps {
  selectedRegion: BrainRegionKey;
  resetSignal: number;
  reduceMotion: boolean;
}

const DEFAULT_CAMERA: [number, number, number] = [0.45, 0.28, 2.65];

export function BrainCameraControls({
  selectedRegion,
  resetSignal,
  reduceMotion,
}: BrainCameraControlsProps) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const isFirstMount = useRef(true);

  useEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false;
      return;
    }

    const region = BRAIN_REGIONS.find((r) => r.key === selectedRegion);
    const targetPos = region?.cameraTarget ?? DEFAULT_CAMERA;

    if (reduceMotion) {
      camera.position.set(targetPos[0], targetPos[1], targetPos[2]);
      controlsRef.current?.update();
      return;
    }

    gsap.to(camera.position, {
      x: targetPos[0],
      y: targetPos[1],
      z: targetPos[2],
      duration: 0.75,
      ease: "power2.out",
      onUpdate: () => {
        controlsRef.current?.update();
      },
    });
  }, [selectedRegion, camera, reduceMotion]);

  useEffect(() => {
    if (resetSignal === 0) return;

    if (reduceMotion) {
      camera.position.set(...DEFAULT_CAMERA);
      controlsRef.current?.target.set(0, 0.08, 0);
      controlsRef.current?.update();
      return;
    }

    gsap.to(camera.position, {
      x: DEFAULT_CAMERA[0],
      y: DEFAULT_CAMERA[1],
      z: DEFAULT_CAMERA[2],
      duration: 0.75,
      ease: "power2.out",
      onUpdate: () => {
        controlsRef.current?.update();
      },
    });
  }, [resetSignal, camera, reduceMotion]);

  return (
    <OrbitControls
      ref={controlsRef}
      enablePan={false}
      enableZoom={true}
      minDistance={1.55}
      maxDistance={4.4}
      target={[0, 0.08, 0]}
    />
  );
}
