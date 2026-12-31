import { useEffect, useMemo, useRef } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { Artist } from '../../types/artist';
import { getStarTextures } from '../../utils/starTextures';

interface StarNodeProps {
  artist: Artist;
  magnitude: number;
  isSelected: boolean;
  isNeighbor: boolean;
  isHovered: boolean;
  isDimmed: boolean;
  onHover: (id: string | null) => void;
  onSelect: (id: string) => void;
}

const CORE_COLORS = {
  jpop: {
    bright: new THREE.Color('#dbeafe'),
    normal: new THREE.Color('#93c5fd'),
    dim: new THREE.Color('#1e3a5f'),
  },
  kband: {
    bright: new THREE.Color('#fef3c7'),
    normal: new THREE.Color('#fde68a'),
    dim: new THREE.Color('#5c3d1e'),
  },
};

export function StarNode({
  artist,
  magnitude,
  isSelected,
  isNeighbor,
  isHovered,
  isDimmed,
  onHover,
  onSelect,
}: StarNodeProps) {
  const coreMeshRef = useRef<THREE.Mesh>(null);
  const coreMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const glowSpriteRef = useRef<THREE.Sprite>(null);
  const glowMatRef = useRef<THREE.SpriteMaterial>(null);
  const glintSpriteRef = useRef<THREE.Sprite>(null);
  const glintMatRef = useRef<THREE.SpriteMaterial>(null);

  const textures = useMemo(() => getStarTextures(), []);
  const glowTexture = artist.scene === 'jpop' ? textures.jpopGlow : textures.kbandGlow;
  const glintTexture = artist.scene === 'jpop' ? textures.jpopGlint : textures.kbandGlint;

  // Deterministic twinkle parameters per artist
  const { twinkleSpeed, twinklePhase } = useMemo(() => {
    let hash = 0;
    for (let i = 0; i < artist.id.length; i++) {
      hash = (hash * 37 + artist.id.charCodeAt(i)) % 1000;
    }
    return {
      twinkleSpeed: 0.75 + (hash % 100) / 140,
      twinklePhase: (hash / 1000) * Math.PI * 2,
    };
  }, [artist.id]);

  // Reset cursor if unmounted while hovered
  useEffect(() => {
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, []);

  const currentScale = useRef(magnitude);
  const currentGlowScale = useRef(magnitude * 2.1);
  const currentGlowOpacity = useRef(0.85);
  const currentGlintOpacity = useRef(0.2);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const breath = Math.sin(t * twinkleSpeed + twinklePhase);
    const twinkleFactor = 1 + breath * (isSelected ? 0.05 : 0.08);
    const lerpAlpha = 1 - Math.exp(-delta * 7.5);

    const targetCoreScale = isSelected
      ? magnitude * 1.45
      : isHovered
      ? magnitude * 1.32
      : isNeighbor
      ? magnitude * 1.18
      : isDimmed
      ? magnitude * 0.74
      : magnitude;

    const targetGlowScale = isSelected
      ? magnitude * 3.6
      : isHovered
      ? magnitude * 3.05
      : isNeighbor
      ? magnitude * 2.6
      : isDimmed
      ? magnitude * 1.25
      : magnitude * 2.15;

    const targetGlowOpacity = isSelected
      ? 1.0
      : isHovered
      ? 0.96
      : isNeighbor
      ? 0.9
      : isDimmed
      ? 0.16
      : 0.78 + breath * 0.1;

    const targetGlintOpacity = isSelected
      ? 0.72 + breath * 0.12
      : isHovered
      ? 0.56
      : isNeighbor
      ? 0.34
      : isDimmed
      ? 0.0
      : 0.14 + Math.max(0, breath) * 0.08;

    currentScale.current = THREE.MathUtils.lerp(
      currentScale.current,
      targetCoreScale,
      lerpAlpha
    );
    currentGlowScale.current = THREE.MathUtils.lerp(
      currentGlowScale.current,
      targetGlowScale,
      lerpAlpha
    );
    currentGlowOpacity.current = THREE.MathUtils.lerp(
      currentGlowOpacity.current,
      targetGlowOpacity,
      lerpAlpha
    );
    currentGlintOpacity.current = THREE.MathUtils.lerp(
      currentGlintOpacity.current,
      targetGlintOpacity,
      lerpAlpha
    );

    if (coreMeshRef.current) {
      const s = currentScale.current * (0.98 + breath * 0.02);
      coreMeshRef.current.scale.setScalar(s);
    }

    if (coreMatRef.current) {
      const palette = CORE_COLORS[artist.scene];
      const targetColor =
        isSelected || isHovered
          ? palette.bright
          : isDimmed
          ? palette.dim
          : palette.normal;
      coreMatRef.current.color.lerp(targetColor, lerpAlpha);
      coreMatRef.current.opacity = THREE.MathUtils.lerp(
        coreMatRef.current.opacity,
        isDimmed ? 0.32 : 1.0,
        lerpAlpha
      );
    }

    if (glowSpriteRef.current && glowMatRef.current) {
      const gs = currentGlowScale.current * twinkleFactor;
      glowSpriteRef.current.scale.set(gs, gs, 1);
      glowMatRef.current.opacity = currentGlowOpacity.current;
    }

    if (glintSpriteRef.current && glintMatRef.current) {
      const gls = currentGlowScale.current * 1.18;
      glintSpriteRef.current.scale.set(gls, gls, 1);
      glintMatRef.current.opacity = currentGlintOpacity.current;
    }
  });

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    document.body.style.cursor = 'pointer';
    onHover(artist.id);
  };

  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    document.body.style.cursor = 'auto';
    onHover(null);
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelect(artist.id);
  };

  const showLabel = isHovered || isSelected || isNeighbor;

  return (
    <group position={artist.coords}>
      {/* Generous invisible hit sphere for effortless star selection */}
      <mesh
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        onClick={handleClick}
      >
        <sphereGeometry args={[0.78, 12, 12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Luminous star core */}
      <mesh ref={coreMeshRef}>
        <sphereGeometry args={[0.17, 20, 20]} />
        <meshBasicMaterial
          ref={coreMatRef}
          color={artist.scene === 'jpop' ? '#93c5fd' : '#fde68a'}
          transparent
          opacity={1}
          toneMapped={false}
        />
      </mesh>

      {/* Radial canvas gradient glow sprite */}
      <sprite ref={glowSpriteRef} scale={[magnitude * 2.15, magnitude * 2.15, 1]}>
        <spriteMaterial
          ref={glowMatRef}
          map={glowTexture}
          transparent
          opacity={0.82}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </sprite>

      {/* Delicate 4-point star-chart diffraction flare */}
      <sprite ref={glintSpriteRef} scale={[magnitude * 2.5, magnitude * 2.5, 1]}>
        <spriteMaterial
          ref={glintMatRef}
          map={glintTexture}
          transparent
          opacity={0.18}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </sprite>

      {/* Clean floating star label on hover, selection, or connected neighbor */}
      {showLabel && (
        <Html
          position={[0, isSelected ? 0.62 : 0.52, 0]}
          center
          distanceFactor={18}
          style={{ pointerEvents: 'none', userSelect: 'none' }}
        >
          <div
            className={[
              'whitespace-nowrap transition-all duration-200 flex flex-col items-center',
              isSelected
                ? 'scale-105'
                : isHovered
                ? 'scale-100'
                : 'opacity-85 scale-95',
            ].join(' ')}
          >
            <div
              className={[
                'px-2.5 py-0.5 rounded-full backdrop-blur-md border text-[12px] tracking-wide font-medium shadow-lg flex items-center gap-1.5',
                isSelected
                  ? artist.scene === 'jpop'
                    ? 'bg-[#081024]/85 border-blue-300/45 text-blue-50 shadow-blue-500/20'
                    : 'bg-[#17110a]/85 border-amber-300/45 text-amber-50 shadow-amber-500/20'
                  : isHovered
                  ? 'bg-[#070c1c]/82 border-slate-200/30 text-slate-50'
                  : 'bg-[#070c1c]/68 border-slate-400/20 text-slate-200/95',
              ].join(' ')}
            >
              <span
                className={[
                  'w-1.5 h-1.5 rounded-full shrink-0',
                  artist.scene === 'jpop'
                    ? 'bg-blue-300 shadow-[0_0_6px_#60a5fa]'
                    : 'bg-amber-200 shadow-[0_0_6px_#f59e0b]',
                ].join(' ')}
              />
              <span>{artist.name}</span>
            </div>
            {(isHovered || isSelected) && (
              <span className="mt-0.5 text-[10px] tracking-[0.14em] uppercase text-slate-300/75 drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
                {artist.constellation}
              </span>
            )}
          </div>
        </Html>
      )}
    </group>
  );
}
