export type SceneType = 'jpop' | 'kband';

export type SceneFilter = 'all' | SceneType;

export interface ArtistTrack {
  title: string;
  query?: string;
}

export interface ArtistRelation {
  targetId: string;
  reason: string;
}

export interface Artist {
  id: string;
  name: string;
  nameEn: string;
  scene: SceneType;
  coords: [number, number, number];
  constellation: string;
  tags: string[];
  soundNote: string;
  tracks: ArtistTrack[];
  relations: ArtistRelation[];
}

export interface ConstellationEdge {
  id: string;
  sourceId: string;
  targetId: string;
  source: [number, number, number];
  target: [number, number, number];
  sourceScene: SceneType;
  targetScene: SceneType;
}

export interface ResolvedRelation {
  artist: Artist;
  reason: string;
}
