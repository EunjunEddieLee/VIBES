import { useEffect, useMemo, useRef, useState } from 'react';
import { Compass, RotateCcw, Search, Sparkles, X } from 'lucide-react';
import type { Artist, SceneFilter } from '../../types/artist';

interface TopLeftHudProps {
  artists: Artist[];
  selectedId: string | null;
  sceneFilter: SceneFilter;
  onSceneFilterChange: (filter: SceneFilter) => void;
  onSelectArtist: (id: string) => void;
  onResetView: () => void;
}

const FILTER_OPTIONS: Array<{
  value: SceneFilter;
  label: string;
  dotClass?: string;
}> = [
  { value: 'all', label: '전체' },
  {
    value: 'jpop',
    label: 'J-Pop',
    dotClass: 'bg-blue-300 shadow-[0_0_8px_#60a5fa]',
  },
  {
    value: 'kband',
    label: '한국 밴드',
    dotClass: 'bg-amber-200 shadow-[0_0_8px_#f59e0b]',
  },
];

export function TopLeftHud({
  artists,
  selectedId,
  sceneFilter,
  onSceneFilterChange,
  onSelectArtist,
  onResetView,
}: TopLeftHudProps) {
  const [query, setQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  const matches = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return [];
    return artists.filter((artist) => {
      return (
        artist.name.toLowerCase().includes(trimmed) ||
        artist.nameEn.toLowerCase().includes(trimmed) ||
        artist.constellation.toLowerCase().includes(trimmed) ||
        artist.tags.some((t) => t.toLowerCase().includes(trimmed))
      );
    });
  }, [artists, query]);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setIsSearchOpen(false);
      }
    };
    window.addEventListener('mousedown', handleOutsideClick);
    return () => window.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleChooseArtist = (artistId: string) => {
    onSelectArtist(artistId);
    setQuery('');
    setIsSearchOpen(false);
  };

  return (
    <header className="fixed top-5 left-5 z-20 flex flex-col gap-3 w-[min(320px,calc(100vw-2.5rem))] pointer-events-none">
      {/* Title block */}
      <div className="pointer-events-auto select-none">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-blue-200/80" strokeWidth={1.6} />
          <h1 className="font-serif-star text-[24px] leading-none tracking-[0.14em] text-slate-50 font-medium">
            MUSIC ATLAS
          </h1>
        </div>
        <p className="mt-1.5 text-[11px] tracking-[0.06em] text-slate-400/85 font-light">
          밤하늘 별자리로 탐색하는 J-Pop &amp; 한국 밴드 성도
        </p>
      </div>

      {/* Search bar */}
      <div ref={searchContainerRef} className="relative pointer-events-auto">
        <div className="relative flex items-center">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 pointer-events-none" />
          <input
            type="text"
            value={query}
            onFocus={() => setIsSearchOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsSearchOpen(true);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && matches.length > 0) {
                handleChooseArtist(matches[0].id);
              } else if (e.key === 'Escape') {
                setIsSearchOpen(false);
              }
            }}
            placeholder="아티스트, 별자리, 태그 검색..."
            aria-label="아티스트 검색"
            className="w-full pl-9 pr-8 py-2 rounded-xl bg-[#080e21]/72 backdrop-blur-md border border-slate-300/14 text-[13px] text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-blue-300/40 focus:bg-[#0a1228]/88 transition-colors"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="검색어 지우기"
              className="absolute right-2.5 p-0.5 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Search results dropdown */}
        {isSearchOpen && query.trim().length > 0 && (
          <div className="mt-1.5 rounded-xl bg-[#070d1f]/92 backdrop-blur-xl border border-slate-300/16 shadow-2xl overflow-hidden max-h-64 overflow-y-auto atlas-scroll">
            {matches.length > 0 ? (
              <ul className="py-1">
                {matches.map((artist) => (
                  <li key={artist.id}>
                    <button
                      type="button"
                      onClick={() => handleChooseArtist(artist.id)}
                      className={[
                        'w-full px-3.5 py-2.5 text-left flex items-center justify-between gap-2 transition-colors cursor-pointer',
                        selectedId === artist.id
                          ? 'bg-slate-200/10'
                          : 'hover:bg-slate-200/8',
                      ].join(' ')}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={[
                            'w-2 h-2 rounded-full shrink-0',
                            artist.scene === 'jpop'
                              ? 'bg-blue-300 shadow-[0_0_8px_#60a5fa]'
                              : 'bg-amber-200 shadow-[0_0_8px_#f59e0b]',
                          ].join(' ')}
                        />
                        <div className="min-w-0">
                          <div className="text-[13px] text-slate-100 font-medium truncate">
                            {artist.name}
                          </div>
                          <div className="text-[11px] text-slate-400 truncate">
                            {artist.nameEn}
                          </div>
                        </div>
                      </div>
                      <span className="text-[10px] tracking-wider text-slate-400/90 shrink-0">
                        {artist.constellation}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="px-3.5 py-4 text-[12px] text-slate-400 text-center">
                일치하는 별을 찾지 못했습니다.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Scene filter pills & Full sky reset */}
      <div className="flex flex-wrap items-center gap-2 pointer-events-auto">
        <div
          role="group"
          aria-label="씬 필터"
          className="inline-flex items-center p-1 rounded-xl bg-[#080e21]/72 backdrop-blur-md border border-slate-300/14"
        >
          {FILTER_OPTIONS.map((option) => {
            const active = sceneFilter === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => onSceneFilterChange(option.value)}
                className={[
                  'px-2.5 py-1 rounded-lg text-[12px] transition-all flex items-center gap-1.5 cursor-pointer',
                  active
                    ? 'bg-slate-100/14 text-slate-50 font-medium shadow-sm'
                    : 'text-slate-400 hover:text-slate-200',
                ].join(' ')}
              >
                {option.dotClass && (
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${option.dotClass}`}
                  />
                )}
                <span>{option.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onResetView}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#080e21]/72 hover:bg-[#0d1633]/85 backdrop-blur-md border border-slate-300/14 hover:border-slate-300/28 text-[12px] text-slate-300 hover:text-slate-50 transition-all cursor-pointer"
          title="전체 밤하늘 뷰로 복귀"
        >
          {selectedId ? (
            <Compass className="w-3.5 h-3.5 text-blue-200/90" />
          ) : (
            <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
          )}
          <span>전체 하늘 보기</span>
        </button>
      </div>
    </header>
  );
}
