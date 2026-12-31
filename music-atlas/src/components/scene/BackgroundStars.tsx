import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getStarTextures } from '../../utils/starTextures';

interface StarLayerProps {
  count: number;
  minRadius: number;
  maxRadius: number;
  size: number;
  opacity: number;
  speedY: number;
  speedX: number;
  seedOffset: number;
}

function createSeededRandom(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function StarLayer({
  count,
  minRadius,
  maxRadius,
  size,
  opacity,
  speedY,
  speedX,
  seedOffset,
}: StarLayerProps) {
  const pointsRef = useRef<THREE.Points>(null);
  const { dustDot } = useMemo(() => getStarTextures(), []);

  const geometry = useMemo(() => {
    const rand = createSeededRandom(seedOffset);
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const palette = [
      new THREE.Color('#e2e8f0'),
      new THREE.Color('#cbd5e1'),
      new THREE.Color('#93c5fd'),
      new THREE.Color('#fde68a'),
      new THREE.Color('#94a3b8'),
    ];

    for (let i = 0; i < count; i++) {
      const u = rand();
      const v = rand();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const r = minRadius + Math.pow(rand(), 0.7) * (maxRadius - minRadius);

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);

      const baseColor = palette[Math.floor(rand() * palette.length)];
      const brightness = 0.45 + rand() * 0.55;
      colors[i * 3] = baseColor.r * brightness;
      colors[i * 3 + 1] = baseColor.g * brightness;
      colors[i * 3 + 2] = baseColor.b * brightness;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [count, minRadius, maxRadius, seedOffset]);

  useFrame((_, delta) => {
    if (!pointsRef.current) return;
    pointsRef.current.rotation.y += delta * speedY;
    pointsRef.current.rotation.x += delta * speedX;
  });

  return (
    <points ref={pointsRef} geometry={geometry} frustumCulled={false}>
      <pointsMaterial
        map={dustDot}
        size={size}
        sizeAttenuation
        vertexColors
        transparent
        opacity={opacity}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

export function BackgroundStars() {
  return (
    <group>
      {/* Distant fine starfield */}
      <StarLayer
        count={900}
        minRadius={36}
        maxRadius={92}
        size={0.34}
        opacity={0.55}
        speedY={0.005}
        speedX={0.0014}
        seedOffset={104729}
      />
      {/* Slightly closer sparse luminous specks */}
      <StarLayer
        count={240}
        minRadius={24}
        maxRadius={56}
        size={0.48}
        opacity={0.42}
        speedY={-0.0035}
        speedX={0.0018}
        seedOffset={319993}
      />
    </group>
  );
}
