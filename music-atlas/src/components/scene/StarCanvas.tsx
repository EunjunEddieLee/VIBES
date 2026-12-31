import { useMemo, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import type { Artist, ConstellationEdge, SceneFilter } from '../../types/artist';
import { getStarMagnitude } from '../../utils/constellation';
import { BackgroundStars } from './BackgroundStars';
import { CameraRig, DEFAULT_CAMERA_POSITION } from './CameraRig';
import { ConstellationLines } from './ConstellationLines';
import { StarNode } from './StarNode';

interface StarCanvasProps {
  artists: Artist[];
  edges: ConstellationEdge[];
  selectedArtist: Artist | null;
  neighborIds: Set<string>;
  neighborArtists: Artist[];
  hoveredId: string | null;
  sceneFilter: SceneFilter;
  autoRotateEnabled: boolean;
  resetSignal: number;
  onHover: (id: string | null) => void;
  onSelect: (id: string) => void;
  onClearSelection: () => void;
  onUserInteract: () => void;
}

export function StarCanvas({
  artists,
  edges,
  selectedArtist,
  neighborIds,
  neighborArtists,
  hoveredId,
  sceneFilter,
  autoRotateEnabled,
  resetSignal,
  onHover,
  onSelect,
  onClearSelection,
  onUserInteract,
}: StarCanvasProps) {
  // Guard empty-space click against orbit drags
  const pointerDownPos = useRef<{ x: number; y: number } | null>(null);

  const edgeCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const edge of edges) {
      counts.set(edge.sourceId, (counts.get(edge.sourceId) ?? 0) + 1);
      counts.set(edge.targetId, (counts.get(edge.targetId) ?? 0) + 1);
    }
    return counts;
  }, [edges]);

  const handlePointerMissed = (event: MouseEvent) => {
    if (!pointerDownPos.current) {
      onClearSelection();
      return;
    }
    const dx = event.clientX - pointerDownPos.current.x;
    const dy = event.clientY - pointerDownPos.current.y;
    if (dx * dx + dy * dy <= 25) {
      onClearSelection();
    }
  };

  return (
    <div
      className="fixed inset-0 w-full h-full"
      onPointerDown={(e) => {
        pointerDownPos.current = { x: e.clientX, y: e.clientY };
      }}
    >
      <Canvas
        dpr={[1, 2]}
        camera={{
          position: [
            DEFAULT_CAMERA_POSITION.x,
            DEFAULT_CAMERA_POSITION.y,
            DEFAULT_CAMERA_POSITION.z,
          ],
          fov: 46,
          near: 0.1,
          far: 200,
        }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
        }}
        onPointerMissed={handlePointerMissed}
      >
        <BackgroundStars />

        <ConstellationLines
          edges={edges}
          selectedId={selectedArtist?.id ?? null}
          hoveredId={hoveredId}
          sceneFilter={sceneFilter}
        />

        <group>
          {artists.map((artist) => {
            const isSelected = selectedArtist?.id === artist.id;
            const isNeighbor = neighborIds.has(artist.id);
            const isHovered = hoveredId === artist.id;

            let isDimmed = false;
            if (selectedArtist) {
              isDimmed = !isSelected && !isNeighbor;
            } else if (sceneFilter !== 'all') {
              isDimmed = artist.scene !== sceneFilter;
            }

            const magnitude = getStarMagnitude(
              artist,
              edgeCounts.get(artist.id) ?? 2
            );

            return (
              <StarNode
                key={artist.id}
                artist={artist}
                magnitude={magnitude}
                isSelected={isSelected}
                isNeighbor={isNeighbor}
                isHovered={isHovered}
                isDimmed={isDimmed}
                onHover={onHover}
                onSelect={onSelect}
              />
            );
          })}
        </group>

        <CameraRig
          selectedArtist={selectedArtist}
          neighborArtists={neighborArtists}
          resetSignal={resetSignal}
          autoRotateEnabled={autoRotateEnabled}
          onUserInteract={onUserInteract}
        />
      </Canvas>
    </div>
  );
}
