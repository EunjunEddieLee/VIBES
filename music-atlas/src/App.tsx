import { useCallback, useEffect, useMemo, useState } from 'react';
import rawArtists from './data/artists.json';
import type { Artist, SceneFilter } from './types/artist';
import {
  buildConstellationEdges,
  getResolvedRelations,
} from './utils/constellation';
import { StarCanvas } from './components/scene/StarCanvas';
import { TopLeftHud } from './components/ui/TopLeftHud';
import { ArtistDrawer } from './components/ui/ArtistDrawer';

const ARTISTS = rawArtists as Artist[];

export function App() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [sceneFilter, setSceneFilter] = useState<SceneFilter>('all');
  const [hasUserInteracted, setHasUserInteracted] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);

  const edges = useMemo(() => buildConstellationEdges(ARTISTS), []);

  const selectedArtist = useMemo(
    () => ARTISTS.find((a) => a.id === selectedId) ?? null,
    [selectedId]
  );

  const resolvedRelations = useMemo(
    () => (selectedArtist ? getResolvedRelations(selectedArtist, ARTISTS) : []),
    [selectedArtist]
  );

  const neighborArtists = useMemo(
    () => resolvedRelations.map((r) => r.artist),
    [resolvedRelations]
  );

  const neighborIds = useMemo(
    () => new Set(neighborArtists.map((a) => a.id)),
    [neighborArtists]
  );

  const handleSelectArtist = useCallback((id: string) => {
    setSelectedId(id);
    setHoveredId(null);
  }, []);

  const handleClearSelection = useCallback(() => {
    setSelectedId((prev) => {
      if (prev === null) return null;
      return null;
    });
  }, []);

  const handleResetView = useCallback(() => {
    setSelectedId(null);
    setHoveredId(null);
    setSceneFilter('all');
    setHasUserInteracted(false);
    setResetSignal((n) => n + 1);
  }, []);

  const handleSceneFilterChange = useCallback((filter: SceneFilter) => {
    setSceneFilter(filter);
    // Clear active selection if it doesn't belong to the chosen scene
    setSelectedId((prev) => {
      if (!prev || filter === 'all') return prev;
      const current = ARTISTS.find((a) => a.id === prev);
      return current && current.scene === filter ? prev : null;
    });
  }, []);

  const handleUserInteract = useCallback(() => {
    setHasUserInteracted(true);
  }, []);

  // ESC returns to the full night sky view
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedId !== null) {
        setSelectedId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedId]);

  const autoRotateEnabled = selectedArtist === null && !hasUserInteracted;

  return (
    <main className="relative w-screen h-screen overflow-hidden select-none">
      {/* 3D Night Sky Constellation Canvas */}
      <StarCanvas
        artists={ARTISTS}
        edges={edges}
        selectedArtist={selectedArtist}
        neighborIds={neighborIds}
        neighborArtists={neighborArtists}
        hoveredId={hoveredId}
        sceneFilter={sceneFilter}
        autoRotateEnabled={autoRotateEnabled}
        resetSignal={resetSignal}
        onHover={setHoveredId}
        onSelect={handleSelectArtist}
        onClearSelection={handleClearSelection}
        onUserInteract={handleUserInteract}
      />

      {/* Minimal Top-Left HUD */}
      <TopLeftHud
        artists={ARTISTS}
        selectedId={selectedId}
        sceneFilter={sceneFilter}
        onSceneFilterChange={handleSceneFilterChange}
        onSelectArtist={handleSelectArtist}
        onResetView={handleResetView}
      />

      {/* Right Translucent Glass Detail Drawer */}
      <ArtistDrawer
        artist={selectedArtist}
        relations={resolvedRelations}
        onClose={handleClearSelection}
        onSelectArtist={handleSelectArtist}
        onHoverArtist={setHoveredId}
      />

      {/* Subtle Astronomical Legend & Controls Hint */}
      <footer className="fixed bottom-5 left-5 z-10 pointer-events-none flex flex-col gap-1.5 text-[11px] text-slate-400/80">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-blue-300 shadow-[0_0_8px_#60a5fa]" />
            <span>J-Pop</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-200 shadow-[0_0_8px_#f59e0b]" />
            <span>한국 밴드</span>
          </span>
        </div>
        <p className="text-[10.5px] text-slate-500/85 hidden sm:block">
          드래그로 회전 · 스크롤로 줌 · 별을 클릭해 성좌 탐색 · 빈 공간 클릭 시 복귀
        </p>
      </footer>
    </main>
  );
}

export default App;
