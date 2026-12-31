import { ArrowUpRight, Disc3, Sparkles, X } from 'lucide-react';
import type { Artist, ResolvedRelation } from '../../types/artist';
import { getYoutubeSearchUrl } from '../../utils/constellation';

interface ArtistDrawerProps {
  artist: Artist | null;
  relations: ResolvedRelation[];
  onClose: () => void;
  onSelectArtist: (id: string) => void;
  onHoverArtist: (id: string | null) => void;
}

export function ArtistDrawer({
  artist,
  relations,
  onClose,
  onSelectArtist,
  onHoverArtist,
}: ArtistDrawerProps) {
  const isOpen = artist !== null;
  const isJpop = artist?.scene === 'jpop';

  return (
    <aside
      aria-hidden={!isOpen}
      className={[
        'fixed top-4 right-4 bottom-4 z-30 w-[min(390px,calc(100vw-2rem))] rounded-2xl',
        'bg-[#070d1e]/80 backdrop-blur-xl border border-slate-200/14 shadow-[0_24px_80px_rgba(2,6,23,0.75)]',
        'transition-all duration-300 ease-out flex flex-col overflow-hidden',
        isOpen
          ? 'translate-x-0 opacity-100 pointer-events-auto'
          : 'translate-x-[108%] opacity-0 pointer-events-none',
      ].join(' ')}
    >
      {artist && (
        <>
          {/* Subtle starlight top accent aura */}
          <div
            className={[
              'pointer-events-none absolute -top-24 -right-24 w-64 h-64 rounded-full blur-3xl opacity-25',
              isJpop ? 'bg-blue-400' : 'bg-amber-400',
            ].join(' ')}
          />

          {/* Header */}
          <div className="relative px-6 pt-6 pb-4 border-b border-slate-200/10">
            <div className="flex items-start justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={[
                    'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border',
                    isJpop
                      ? 'bg-blue-400/12 border-blue-300/30 text-blue-200'
                      : 'bg-amber-400/12 border-amber-300/30 text-amber-200',
                  ].join(' ')}
                >
                  <span
                    className={[
                      'w-1.5 h-1.5 rounded-full',
                      isJpop
                        ? 'bg-blue-300 shadow-[0_0_8px_#60a5fa]'
                        : 'bg-amber-200 shadow-[0_0_8px_#f59e0b]',
                    ].join(' ')}
                  />
                  {isJpop ? 'J-Pop' : '한국 밴드'}
                </span>

                <span className="inline-flex items-center gap-1 text-[11px] tracking-[0.06em] text-slate-300/80">
                  <Sparkles className="w-3 h-3 text-slate-400" />
                  {artist.constellation}
                </span>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="패널 닫기"
                className="p-1.5 -mt-1 -mr-1 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-200/10 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-3.5">
              <h2 className="text-[24px] font-semibold tracking-tight text-slate-50 leading-snug">
                {artist.name}
              </h2>
              <p className="font-serif-star text-[15px] tracking-[0.08em] text-slate-400 mt-0.5">
                {artist.nameEn}
              </p>
            </div>

            {/* Tags */}
            <div className="mt-3.5 flex flex-wrap gap-1.5">
              {artist.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-0.5 rounded-full text-[11px] text-slate-300/90 bg-slate-100/[0.06] border border-slate-200/10"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>

          {/* Scrollable Body */}
          <div className="relative flex-1 overflow-y-auto atlas-scroll px-6 py-5 space-y-6">
            {/* Sound Curation Note */}
            <section>
              <h3 className="text-[11px] tracking-[0.14em] uppercase text-slate-400/90 font-medium mb-2">
                Sound Note
              </h3>
              <p className="text-[13.5px] leading-[1.72] text-slate-200/92 font-light">
                {artist.soundNote}
              </p>
            </section>

            {/* Starter Tracks */}
            <section>
              <div className="flex items-center justify-between mb-2.5">
                <h3 className="text-[11px] tracking-[0.14em] uppercase text-slate-400/90 font-medium">
                  대표 입문곡
                </h3>
                <span className="text-[10px] text-slate-500">
                  YouTube 검색으로 열기
                </span>
              </div>
              <ul className="space-y-1.5">
                {artist.tracks.map((track) => (
                  <li key={track.title}>
                    <a
                      href={getYoutubeSearchUrl(artist, track.title, track.query)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-slate-100/[0.04] hover:bg-slate-100/[0.09] border border-slate-200/8 hover:border-slate-200/20 transition-all"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Disc3
                          className={[
                            'w-4 h-4 shrink-0 transition-transform duration-300 group-hover:rotate-45',
                            isJpop ? 'text-blue-300/80' : 'text-amber-200/80',
                          ].join(' ')}
                        />
                        <span className="text-[13px] text-slate-200 group-hover:text-white truncate">
                          {track.title}
                        </span>
                      </div>
                      <ArrowUpRight className="w-3.5 h-3.5 shrink-0 text-slate-500 group-hover:text-slate-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                    </a>
                  </li>
                ))}
              </ul>
            </section>

            {/* Connected Stars */}
            <section>
              <div className="flex items-center justify-between mb-2.5">
                <h3 className="text-[11px] tracking-[0.14em] uppercase text-slate-400/90 font-medium">
                  이어진 별
                </h3>
                <span className="text-[10px] text-slate-500">
                  클릭하여 별자리 이동
                </span>
              </div>

              <div className="space-y-2">
                {relations.map(({ artist: neighbor, reason }) => {
                  const neighborIsJpop = neighbor.scene === 'jpop';
                  const isCross = neighbor.scene !== artist.scene;

                  return (
                    <button
                      key={neighbor.id}
                      type="button"
                      onClick={() => onSelectArtist(neighbor.id)}
                      onMouseEnter={() => onHoverArtist(neighbor.id)}
                      onMouseLeave={() => onHoverArtist(null)}
                      className="w-full text-left p-3.5 rounded-xl bg-slate-100/[0.04] hover:bg-slate-100/[0.1] border border-slate-200/8 hover:border-slate-200/24 transition-all group cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className={[
                              'w-2 h-2 rounded-full shrink-0',
                              neighborIsJpop
                                ? 'bg-blue-300 shadow-[0_0_8px_#60a5fa]'
                                : 'bg-amber-200 shadow-[0_0_8px_#f59e0b]',
                            ].join(' ')}
                          />
                          <span className="text-[13.5px] font-medium text-slate-100 group-hover:text-white truncate">
                            {neighbor.name}
                          </span>
                          <span className="text-[11px] text-slate-500 truncate">
                            {neighbor.nameEn}
                          </span>
                        </div>

                        {isCross && (
                          <span className="px-1.5 py-0.5 rounded text-[9.5px] tracking-wide bg-purple-400/12 text-purple-200/90 border border-purple-300/20 shrink-0">
                            교차 연결
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 pl-4 text-[12px] leading-relaxed text-slate-400 group-hover:text-slate-300 transition-colors">
                        {reason}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        </>
      )}
    </aside>
  );
}
