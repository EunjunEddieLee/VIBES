import type {
  Artist,
  ConstellationEdge,
  ResolvedRelation,
} from '../types/artist';

/**
 * Builds deduplicated undirected constellation edges from artist relations.
 */
export function buildConstellationEdges(artists: Artist[]): ConstellationEdge[] {
  const byId = new Map(artists.map((a) => [a.id, a]));
  const seen = new Set<string>();
  const edges: ConstellationEdge[] = [];

  for (const artist of artists) {
    for (const rel of artist.relations) {
      const target = byId.get(rel.targetId);
      if (!target) continue;

      const pairKey =
        artist.id < target.id
          ? `${artist.id}::${target.id}`
          : `${target.id}::${artist.id}`;

      if (seen.has(pairKey)) continue;
      seen.add(pairKey);

      edges.push({
        id: pairKey,
        sourceId: artist.id,
        targetId: target.id,
        source: artist.coords,
        target: target.coords,
        sourceScene: artist.scene,
        targetScene: target.scene,
      });
    }
  }

  return edges;
}

/**
 * Returns all connected neighbors for a selected artist (including reverse links
 * so the constellation graph feels completely symmetrical).
 */
export function getResolvedRelations(
  selected: Artist,
  artists: Artist[]
): ResolvedRelation[] {
  const byId = new Map(artists.map((a) => [a.id, a]));
  const resolved: ResolvedRelation[] = [];
  const seen = new Set<string>();

  for (const rel of selected.relations) {
    const target = byId.get(rel.targetId);
    if (target && !seen.has(target.id)) {
      seen.add(target.id);
      resolved.push({ artist: target, reason: rel.reason });
    }
  }

  // Also include reverse links if another artist points to `selected`
  for (const other of artists) {
    if (other.id === selected.id || seen.has(other.id)) continue;
    const reverseRel = other.relations.find((r) => r.targetId === selected.id);
    if (reverseRel) {
      seen.add(other.id);
      resolved.push({ artist: other, reason: reverseRel.reason });
    }
  }

  return resolved;
}

/**
 * Computes a deterministic subtle magnitude (0.88 ~ 1.18) for natural star chart variation.
 */
export function getStarMagnitude(artist: Artist, edgeCount: number): number {
  let hash = 0;
  for (let i = 0; i < artist.id.length; i++) {
    hash = (hash * 31 + artist.id.charCodeAt(i)) % 997;
  }
  const jitter = (hash / 997 - 0.5) * 0.14;
  const degreeBoost = Math.min(edgeCount, 6) * 0.035;
  return Number((0.92 + degreeBoost + jitter).toFixed(3));
}

export function getYoutubeSearchUrl(artist: Artist, title: string, query?: string): string {
  const searchQuery = query ?? `${artist.name} ${title}`;
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(searchQuery)}`;
}
