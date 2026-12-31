import { Line } from '@react-three/drei';
import type { ConstellationEdge, SceneFilter } from '../../types/artist';

interface ConstellationLinesProps {
  edges: ConstellationEdge[];
  selectedId: string | null;
  hoveredId: string | null;
  sceneFilter: SceneFilter;
}

const SCENE_LINE_COLORS = {
  jpop: '#7dd3fc',
  kband: '#fcd34d',
  cross: '#d8b4fe',
  ambient: '#8da2c0',
};

export function ConstellationLines({
  edges,
  selectedId,
  hoveredId,
  sceneFilter,
}: ConstellationLinesProps) {
  return (
    <group>
      {edges.map((edge) => {
        const isConnectedToSelected =
          selectedId !== null &&
          (edge.sourceId === selectedId || edge.targetId === selectedId);
        const isConnectedToHovered =
          hoveredId !== null &&
          (edge.sourceId === hoveredId || edge.targetId === hoveredId);

        const sourceMatchesFilter =
          sceneFilter === 'all' || edge.sourceScene === sceneFilter;
        const targetMatchesFilter =
          sceneFilter === 'all' || edge.targetScene === sceneFilter;

        const isCrossScene = edge.sourceScene !== edge.targetScene;
        const litColor = isCrossScene
          ? SCENE_LINE_COLORS.cross
          : edge.sourceScene === 'jpop'
          ? SCENE_LINE_COLORS.jpop
          : SCENE_LINE_COLORS.kband;

        let opacity = 0.14;
        let lineWidth = 0.95;
        let color = SCENE_LINE_COLORS.ambient;

        if (selectedId !== null) {
          if (isConnectedToSelected) {
            opacity = 0.84;
            lineWidth = 1.9;
            color = litColor;
          } else {
            opacity = 0.035;
            lineWidth = 0.7;
            color = SCENE_LINE_COLORS.ambient;
          }
        } else if (isConnectedToHovered) {
          opacity = 0.44;
          lineWidth = 1.35;
          color = litColor;
        } else if (sceneFilter !== 'all') {
          if (sourceMatchesFilter && targetMatchesFilter) {
            opacity = 0.22;
            lineWidth = 1.05;
            color = litColor;
          } else if (sourceMatchesFilter || targetMatchesFilter) {
            opacity = 0.06;
            lineWidth = 0.75;
          } else {
            opacity = 0.025;
            lineWidth = 0.65;
          }
        }

        return (
          <Line
            key={edge.id}
            points={[edge.source, edge.target]}
            color={color}
            lineWidth={lineWidth}
            transparent
            opacity={opacity}
            depthWrite={false}
          />
        );
      })}
    </group>
  );
}
