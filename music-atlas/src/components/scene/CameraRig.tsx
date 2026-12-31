import { useEffect, useRef, type ComponentRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { Artist } from '../../types/artist';

export const DEFAULT_CAMERA_POSITION = new THREE.Vector3(0, 3.6, 22.5);
export const DEFAULT_CAMERA_TARGET = new THREE.Vector3(0, 0.3, 0);

interface CameraRigProps {
  selectedArtist: Artist | null;
  neighborArtists: Artist[];
  resetSignal: number;
  autoRotateEnabled: boolean;
  onUserInteract: () => void;
}

export function CameraRig({
  selectedArtist,
  neighborArtists,
  resetSignal,
  autoRotateEnabled,
  onUserInteract,
}: CameraRigProps) {
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);
  const { camera } = useThree();

  const isFlyingRef = useRef(false);
  const desiredPosRef = useRef(DEFAULT_CAMERA_POSITION.clone());
  const desiredTargetRef = useRef(DEFAULT_CAMERA_TARGET.clone());
  const initializedRef = useRef(false);

  // Fly smoothly to the selected artist & its neighboring constellation
  useEffect(() => {
    if (!initializedRef.current) {
      initializedRef.current = true;
      if (!selectedArtist) return;
    }

    if (selectedArtist) {
      const starPos = new THREE.Vector3(...selectedArtist.coords);

      // Blend selected star (74%) with its neighbors' center (26%) so the
      // surrounding constellation sits harmoniously in frame.
      const focusTarget = starPos.clone();
      if (neighborArtists.length > 0) {
        const neighborCenter = new THREE.Vector3();
        for (const n of neighborArtists) {
          neighborCenter.add(new THREE.Vector3(...n.coords));
        }
        neighborCenter.divideScalar(neighborArtists.length);
        focusTarget.lerp(neighborCenter, 0.24);
      }

      // Compute comfortable viewing distance from neighbor spread
      let maxNeighborDist = 4.2;
      for (const n of neighborArtists) {
        const d = starPos.distanceTo(new THREE.Vector3(...n.coords));
        if (d > maxNeighborDist) maxNeighborDist = d;
      }
      const distance = THREE.MathUtils.clamp(maxNeighborDist * 1.45, 9.2, 13.8);

      // Approach from current viewing direction blended with outward radial vector
      // so transitions feel fluid and avoid cutting sharply across the sky.
      const currentDir = camera.position.clone().sub(focusTarget);
      if (currentDir.lengthSq() < 0.01) {
        currentDir.set(0, 0.25, 1);
      }
      currentDir.normalize();

      const outwardDir = starPos.clone();
      if (outwardDir.lengthSq() < 0.1) {
        outwardDir.set(0, 0.2, 1);
      } else {
        outwardDir.normalize();
      }

      const viewDir = currentDir.multiplyScalar(0.65).add(outwardDir.multiplyScalar(0.35));
      viewDir.y = THREE.MathUtils.clamp(viewDir.y + 0.14, -0.35, 0.48);
      viewDir.normalize();

      desiredTargetRef.current.copy(focusTarget);
      desiredPosRef.current.copy(focusTarget).addScaledVector(viewDir, distance);
      isFlyingRef.current = true;
    } else {
      desiredTargetRef.current.copy(DEFAULT_CAMERA_TARGET);
      desiredPosRef.current.copy(DEFAULT_CAMERA_POSITION);
      isFlyingRef.current = true;
    }
  }, [selectedArtist, neighborArtists, resetSignal, camera]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    if (isFlyingRef.current) {
      const alpha = 1 - Math.exp(-delta * 4.2);
      camera.position.lerp(desiredPosRef.current, alpha);
      controls.target.lerp(desiredTargetRef.current, alpha);

      const posDone = camera.position.distanceTo(desiredPosRef.current) < 0.04;
      const targetDone = controls.target.distanceTo(desiredTargetRef.current) < 0.04;

      if (posDone && targetDone) {
        camera.position.copy(desiredPosRef.current);
        controls.target.copy(desiredTargetRef.current);
        isFlyingRef.current = false;
      }
    }

    controls.update();
  });

  const handleControlStart = () => {
    // Immediately cancel automatic camera flight when the user drags or zooms
    isFlyingRef.current = false;
    onUserInteract();
  };

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.055}
      enablePan={false}
      minDistance={5.5}
      maxDistance={38}
      rotateSpeed={0.62}
      zoomSpeed={0.85}
      autoRotate={autoRotateEnabled}
      autoRotateSpeed={0.34}
      onStart={handleControlStart}
    />
  );
}
