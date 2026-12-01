import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Flame,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Share2,
  Sun,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { toPng } from 'html-to-image';
import type { Difficulty, WrappedStats } from '../types/maimai';
import type { Theme } from '../App';
import { computeChartRating, getRankLabel } from '../utils/analytics';
import { CabinetRingMark } from './CabinetRingMark';
import { DxRatingPlate } from './DxRatingPlate';
import { WrappedPosterCard } from './WrappedPosterCard';

interface WrappedStoryProps {
  stats: WrappedStats;
  isDemo: boolean;
  theme: Theme;
  onToggleTheme: () => void;
  onExit: () => void;
}

const TOTAL_SLIDES = 8;
const SLIDE_DURATION_MS = 6500;

const DIFF_DOT: Record<Difficulty, string> = {
  Basic: 'bg-[#4cc38a]',
  Advanced: 'bg-[#eab308]',
  Expert: 'bg-[#e5484d]',
  Master: 'bg-[#a855f7]',
  'Re:MASTER': 'bg-[#d4d4d8]',
};

function getTitleBadgeClass(tier?: string): string {
  switch ((tier || '').toUpperCase()) {
    case 'GOLD':
      return 'border-[#d97706]/50 bg-[#fef3c7] text-[#92400e] dark:border-[#eab308]/45 dark:bg-[#eab308]/12 dark:text-[#fde047]';
    case 'SILVER':
      return 'border-[#94a3b8]/50 bg-[#f1f5f9] text-[#334155] dark:border-[#94a3b8]/45 dark:bg-[#94a3b8]/12 dark:text-[#e2e8f0]';
    case 'BRONZE':
      return 'border-[#c2410c]/45 bg-[#ffedd5] text-[#9a3412] dark:border-[#d97706]/45 dark:bg-[#d97706]/12 dark:text-[#fdba74]';
    case 'RAINBOW':
      return 'border-[#0284c7]/45 bg-[#e0f2fe] text-[#0369a1] dark:border-[#38bdf8]/45 dark:bg-[#38bdf8]/12 dark:text-[#7dd3fc]';
    default:
      return 'border-[var(--border-hairline)] bg-[var(--bg-page)] text-[var(--text-secondary)]';
  }
}

function getDanBadgeClass(dan?: string): string {
  const d = dan || '';
  if (d.includes('皆伝')) {
    return 'border-[#a855f7]/50 bg-[#a855f7]/15 text-[#7e22ce] dark:text-[#d8b4fe]';
  }
  if (d.includes('九') || d.includes('十')) {
    return 'border-[#eab308]/50 bg-[#eab308]/15 text-[#a16207] dark:text-[#fde047]';
  }
  if (d.includes('六') || d.includes('七') || d.includes('八')) {
    return 'border-[#e5484d]/50 bg-[#e5484d]/15 text-[#b91c1c] dark:text-[#fca5a5]';
  }
  return 'border-[#38bdf8]/45 bg-[#38bdf8]/15 text-[#0369a1] dark:text-[#7dd3fc]';
}

function getClassBadgeClass(cls?: string): string {
  const c = (cls || '').toUpperCase();
  if (c.startsWith('SSS') || c.includes('LEGEND')) {
    return 'border-[#ec4899]/50 bg-[#ec4899]/15 text-[#be185d] dark:text-[#f9a8d4]';
  }
  if (c.startsWith('SS')) {
    return 'border-[#a855f7]/50 bg-[#a855f7]/15 text-[#7e22ce] dark:text-[#d8b4fe]';
  }
  if (c.startsWith('S')) {
    return 'border-[#eab308]/50 bg-[#eab308]/15 text-[#a16207] dark:text-[#fde047]';
  }
  if (c.startsWith('A')) {
    return 'border-[#e5484d]/50 bg-[#e5484d]/15 text-[#b91c1c] dark:text-[#fca5a5]';
  }
  return 'border-[#0d9488]/45 bg-[#0d9488]/15 text-[#0f766e] dark:text-[#5eead4]';
}

export const WrappedStory: React.FC<WrappedStoryProps> = ({
  stats,
  isDemo,
  theme,
  onToggleTheme,
  onExit,
}) => {
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [downloading, setDownloading] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [musicOn, setMusicOn] = useState(true);
  const [volume, setVolume] = useState(25);
  const [percentileMode, setPercentileMode] = useState<'global' | 'peer'>('global');
  const cardRef = useRef<HTMLDivElement>(null);
  const ytIframeRef = useRef<HTMLIFrameElement>(null);

  const sendYtCommand = useCallback((func: string, args: unknown[] = []) => {
    ytIframeRef.current?.contentWindow?.postMessage(
      JSON.stringify({ event: 'command', func, args }),
      '*'
    );
  }, []);

  const applyInitialVolume = useCallback(() => {
    sendYtCommand('setVolume', [volume]);
    setTimeout(() => sendYtCommand('setVolume', [volume]), 500);
    setTimeout(() => sendYtCommand('setVolume', [volume]), 1400);
  }, [sendYtCommand, volume]);

  const handleVolumeChange = (nextVol: number) => {
    setVolume(nextVol);
    sendYtCommand('setVolume', [nextVol]);
    if (nextVol === 0) {
      sendYtCommand('mute');
      setMusicOn(false);
    } else {
      sendYtCommand('unMute');
      if (!musicOn) {
        sendYtCommand('playVideo');
        setMusicOn(true);
      }
    }
  };

  const toggleMusic = () => {
    if (musicOn) {
      sendYtCommand('pauseVideo');
      setMusicOn(false);
    } else {
      sendYtCommand('playVideo');
      sendYtCommand('unMute');
      sendYtCommand('setVolume', [volume || 25]);
      if (volume === 0) setVolume(25);
      setMusicOn(true);
    }
  };

  const nextSlide = useCallback(() => {
    setSlide((prev) => (prev >= TOTAL_SLIDES - 1 ? prev : prev + 1));
    setProgress(0);
  }, []);

  const prevSlide = useCallback(() => {
    setSlide((prev) => (prev <= 0 ? 0 : prev - 1));
    setProgress(0);
  }, []);

  useEffect(() => {
    if (paused || slide === TOTAL_SLIDES - 1) return;

    const intervalMs = 50;
    const step = (intervalMs / SLIDE_DURATION_MS) * 100;
    const timer = setInterval(() => {
      setProgress((p) => Math.min(100, p + step));
    }, intervalMs);

    return () => clearInterval(timer);
  }, [paused, slide]);

  useEffect(() => {
    if (progress >= 100 && !paused && slide < TOTAL_SLIDES - 1) {
      nextSlide();
    }
  }, [progress, paused, slide, nextSlide]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') nextSlide();
      else if (e.key === 'ArrowLeft') prevSlide();
      else if (e.key === ' ') {
        e.preventDefault();
        setPaused((p) => !p);
      } else if (e.key === 'Escape') {
        onExit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [nextSlide, prevSlide, onExit]);

  const handleDownloadCard = async () => {
    if (!cardRef.current) return;
    setDownloading(true);
    try {
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: theme === 'dark' ? '#11131f' : '#f2f6fb',
      });
      const link = document.createElement('a');
      link.download = `maimai-wrapped-${stats.year}-${stats.profile.name}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Failed to export PNG:', err);
    } finally {
      setDownloading(false);
    }
  };

  const handleCopySummary = async () => {
    const topSong = stats.topSongs[0];
    const lines = [
      `maimai DX Wrapped ${stats.year} — ${stats.profile.name}`,
      `DX Rating: ${stats.profile.rating.toLocaleString()} (${stats.ratingTier.label})`,
      `Plays: ${stats.profile.totalPlayCount.toLocaleString()} (~${stats.estimatedHours} hrs)`,
      `SSS+: ${stats.rankCounts.sssPlus} | AP/AP+: ${stats.comboCounts.ap + stats.comboCounts.apPlus} | FC/FC+: ${stats.comboCounts.fc + stats.comboCounts.fcPlus}`,
      topSong
        ? `Top score: ${topSong.title} [${topSong.difficulty} ${topSong.level}] — ${topSong.achievement.toFixed(4)}%`
        : '',
      `Playstyle: ${stats.persona.title}`,
    ]
      .filter(Boolean)
      .join('\n');
    await navigator.clipboard.writeText(lines);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2000);
  };

  const apTotal = stats.comboCounts.ap + stats.comboCounts.apPlus;
  const fcTotal = stats.comboCounts.fc + stats.comboCounts.fcPlus;

  return (
    <div className="min-h-screen w-full bg-[var(--bg-page)] text-[var(--text-primary)] flex flex-col items-center justify-between p-4 md:p-6">
      <iframe
        ref={ytIframeRef}
        title="Wrapped background music"
        src="https://www.youtube.com/embed/rljYD-bs5Qw?autoplay=1&start=1&loop=1&playlist=rljYD-bs5Qw&enablejsapi=1"
        allow="autoplay; encrypted-media"
        onLoad={applyInitialVolume}
        className="pointer-events-none fixed bottom-0 right-0 h-[120px] w-[200px] opacity-[0.001]"
      />
      {/* Top Bar: 8-step Progress & Controls */}
      <div className="w-full max-w-xl space-y-3">
        <div className="grid grid-cols-8 gap-1.5">
          {Array.from({ length: TOTAL_SLIDES }).map((_, idx) => {
            const fill =
              idx < slide
                ? 100
                : idx === slide
                  ? slide === TOTAL_SLIDES - 1
                    ? 100
                    : progress
                  : 0;
            return (
              <button
                key={idx}
                onClick={() => {
                  setSlide(idx);
                  setProgress(0);
                }}
                aria-label={`Go to slide ${idx + 1}`}
                className="h-1 w-full rounded-full bg-[var(--border-hairline)] overflow-hidden cursor-pointer"
              >
                <div
                  className="h-full bg-[var(--accent)] transition-[width] duration-75"
                  style={{ width: `${fill}%` }}
                />
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
          <div className="flex items-center gap-2">
            <CabinetRingMark className="h-4 w-4 text-[var(--accent)]" />
            <span className="font-medium text-[var(--text-primary)]">
              maimai Wrapped {stats.year}
            </span>
            {isDemo && (
              <span className="rounded px-1.5 py-0.5 font-mono text-[11px] border border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-secondary)]">
                Demo
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <div className="relative group">
              <button
                onClick={toggleMusic}
                aria-label={musicOn ? 'Mute music' : 'Play music'}
                title={musicOn ? 'Pause music' : 'Play music'}
                className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] hover:bg-[var(--bg-raised)] p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors duration-150 cursor-pointer"
              >
                {musicOn && volume > 0 ? (
                  <Volume2 className="h-3.5 w-3.5 text-[var(--accent)]" strokeWidth={1.5} />
                ) : (
                  <VolumeX className="h-3.5 w-3.5" strokeWidth={1.5} />
                )}
              </button>

              {/* Hover volume slider popover */}
              <div className="pointer-events-none opacity-0 group-hover:pointer-events-auto group-hover:opacity-100 focus-within:pointer-events-auto focus-within:opacity-100 transition-opacity duration-150 absolute right-0 top-full pt-2 z-30">
                <div className="flex items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] px-2.5 py-2 shadow-sm">
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={musicOn ? volume : 0}
                    onChange={(e) => handleVolumeChange(Number(e.target.value))}
                    aria-label="Music volume"
                    className="h-1 w-24 accent-[var(--accent)] cursor-pointer"
                  />
                  <span className="w-8 text-right font-mono text-[11px] tabular-nums text-[var(--text-secondary)]">
                    {musicOn ? volume : 0}%
                  </span>
                </div>
              </div>
            </div>
            <button
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
              className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] hover:bg-[var(--bg-raised)] p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors duration-150 cursor-pointer"
            >
              {theme === 'dark' ? (
                <Sun className="h-3.5 w-3.5" strokeWidth={1.5} />
              ) : (
                <Moon className="h-3.5 w-3.5" strokeWidth={1.5} />
              )}
            </button>
            {slide < TOTAL_SLIDES - 1 && (
              <button
                onClick={() => setPaused((p) => !p)}
                className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] hover:bg-[var(--bg-raised)] p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors duration-150 cursor-pointer"
                title={paused ? 'Resume' : 'Pause'}
              >
                {paused ? (
                  <Play className="h-3.5 w-3.5" strokeWidth={1.5} />
                ) : (
                  <Pause className="h-3.5 w-3.5" strokeWidth={1.5} />
                )}
              </button>
            )}
            <button
              onClick={onExit}
              className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] hover:bg-[var(--bg-raised)] p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors duration-150 cursor-pointer"
              title="Exit"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </div>

      {/* Main Slide Stage */}
      <div className={`my-auto w-full py-4 ${slide === 7 ? 'max-w-6xl' : 'max-w-xl'}`}>
        <div key={slide} className="animate-slide-up">
          {/* SLIDE 0: Player */}
          {slide === 0 && (
            <div
              className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-8 md:p-10 text-center space-y-6"
              style={{ boxShadow: 'var(--card-shadow)' }}
            >
              <div className="inline-flex items-center gap-2 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 py-1 font-mono text-xs text-[var(--text-secondary)]">
                {stats.year} arcade recap
              </div>

              <div className="flex items-center justify-center gap-4 text-left">
                {stats.profile.iconUrl ? (
                  <img
                    src={stats.profile.iconUrl}
                    alt={stats.profile.name}
                    referrerPolicy="no-referrer"
                    className="h-16 w-16 shrink-0 rounded-2xl object-cover border border-[var(--border-hairline)]"
                  />
                ) : (
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-page)]">
                    <CabinetRingMark className="h-8 w-8 text-[var(--accent)]" />
                  </div>
                )}

                <div className="space-y-1.5 min-w-0">
                  <p className="text-xs text-[var(--text-muted)]">Player</p>
                  <h2 className="text-3xl md:text-4xl font-medium tracking-[-0.02em] text-[var(--text-primary)] truncate">
                    {stats.profile.name}
                  </h2>
                  <span
                    className={`inline-block rounded-md border px-2.5 py-0.5 text-xs font-medium ${getTitleBadgeClass(
                      stats.profile.titleTier
                    )}`}
                  >
                    {stats.profile.title}
                  </span>
                </div>
              </div>

              <div className="mx-auto max-w-xs rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-5 space-y-2.5 flex flex-col items-center">
                <div className="text-xs text-[var(--text-muted)]">DX Rating</div>
                <DxRatingPlate rating={stats.profile.rating} size="lg" />
                <div className="text-[11px] font-mono text-[var(--text-secondary)]">
                  {stats.ratingTier.label}
                </div>
              </div>

              {(stats.profile.courseRank || stats.profile.classRank) && (
                <div className="flex items-center justify-center gap-3 text-xs font-medium">
                  {stats.profile.courseRank && (
                    <span
                      className={`rounded-md border px-3 py-1 ${getDanBadgeClass(
                        stats.profile.courseRank
                      )}`}
                    >
                      Dan {stats.profile.courseRank}
                    </span>
                  )}
                  {stats.profile.classRank && (
                    <span
                      className={`rounded-md border px-3 py-1 font-mono ${getClassBadgeClass(
                        stats.profile.classRank
                      )}`}
                    >
                      Class {stats.profile.classRank}
                    </span>
                  )}
                </div>
              )}
            </div>
          )}

          {/* SLIDE 1: The Arcade Grind */}
          {slide === 1 && (
            <div
              className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-8 md:p-10 space-y-6"
              style={{ boxShadow: 'var(--card-shadow)' }}
            >
              <div className="space-y-1.5">
                <p className="text-xs font-mono text-[var(--text-muted)]">
                  The arcade grind • {stats.year}
                  {stats.profile.baselineDate ? ` (since ${stats.profile.baselineDate})` : ''}
                </p>
                <h2 className="text-3xl font-medium tracking-[-0.02em] text-[var(--text-primary)]">
                  <span className="font-mono tabular-nums text-[var(--accent)]">
                    {stats.profile.totalPlayCount.toLocaleString()}
                  </span>{' '}
                  plays logged
                </h2>
                <p className="text-sm text-[var(--text-secondary)]">
                  Estimated{' '}
                  <span className="font-mono tabular-nums text-[var(--text-primary)]">
                    {stats.estimatedHours} hours
                  </span>{' '}
                  at the cabinet
                  {stats.recent2026Plays.length > 0 && (
                    <>
                      {' '}•{' '}
                      <span className="font-mono tabular-nums text-[var(--text-primary)]">
                        {stats.recent2026Plays.length} dated {stats.year} plays
                      </span>
                    </>
                  )}
                  {stats.profile.currentVersionPlays ? (
                    <>
                      {' '}•{' '}
                      <span className="font-mono tabular-nums">
                        {stats.profile.currentVersionPlays.toLocaleString()}
                      </span>{' '}
                      in current version
                    </>
                  ) : null}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-4">
                  <div className="text-xs text-[var(--text-muted)]">All Perfect</div>
                  <div className="mt-1 font-mono text-3xl font-medium tabular-nums text-[var(--text-primary)]">
                    {apTotal}
                  </div>
                  <div className="mt-1 font-mono text-xs tabular-nums text-[var(--text-muted)]">
                    {stats.comboCounts.apPlus} AP+
                  </div>
                </div>

                <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-4">
                  <div className="text-xs text-[var(--text-muted)]">Full Combo</div>
                  <div className="mt-1 font-mono text-3xl font-medium tabular-nums text-[var(--text-primary)]">
                    {fcTotal}
                  </div>
                  <div className="mt-1 font-mono text-xs tabular-nums text-[var(--text-muted)]">
                    {stats.comboCounts.fcPlus} FC+
                  </div>
                </div>

                <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-4">
                  <div className="text-xs text-[var(--text-muted)]">Full Sync DX</div>
                  <div className="mt-1 font-mono text-3xl font-medium tabular-nums text-[var(--text-primary)]">
                    {stats.syncCounts.fdx}
                  </div>
                  <div className="mt-1 font-mono text-xs tabular-nums text-[var(--text-muted)]">
                    +{stats.syncCounts.fs} Full Sync
                  </div>
                </div>

                <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-4">
                  <div className="text-xs text-[var(--text-muted)]">Tracked charts</div>
                  <div className="mt-1 font-mono text-3xl font-medium tabular-nums text-[var(--accent)]">
                    {stats.totalTrackedCharts}
                  </div>
                  <div className="mt-1 font-mono text-xs tabular-nums text-[var(--text-muted)]">
                    Avg {stats.averageAchievement.toFixed(2)}%
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SLIDE 2: Genres & Difficulties */}
          {slide === 2 && (
            <div
              className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-8 md:p-10 space-y-6"
              style={{ boxShadow: 'var(--card-shadow)' }}
            >
              <div className="space-y-1.5">
                <p className="text-xs font-mono text-[var(--text-muted)]">Genre distribution</p>
                <h2 className="text-3xl font-medium tracking-[-0.02em] text-[var(--text-primary)]">
                  {stats.genreBreakdown[0]?.genre || 'maimai'} led your sessions
                </h2>
              </div>

              <div className="space-y-3">
                {stats.genreBreakdown.map((g, idx) => (
                  <div key={g.genre} className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-[var(--text-primary)]">
                        0{idx + 1}. {g.genre}
                      </span>
                      <span className="font-mono tabular-nums text-[var(--text-secondary)]">
                        {g.percentage}%
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[var(--bg-page)] overflow-hidden">
                      <div
                        className={`h-full rounded-full ${idx === 0 ? 'bg-[var(--accent)]' : 'bg-[var(--text-muted)]'
                          }`}
                        style={{ width: `${Math.max(6, g.percentage)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-[var(--border-hairline)]">
                <div className="text-xs text-[var(--text-muted)] mb-2.5">Difficulty spread</div>
                <div className="flex flex-wrap gap-2">
                  {stats.difficultyBreakdown.map((d) => (
                    <span
                      key={d.difficulty}
                      className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 py-1.5 text-xs font-mono tabular-nums text-[var(--text-primary)]"
                    >
                      <span className={`h-2 w-2 rounded-full ${DIFF_DOT[d.difficulty]}`} />
                      {d.difficulty}: {d.count} ({d.avgAchievement.toFixed(2)}%)
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SLIDE 3: Top 5 Charts */}
          {slide === 3 && (
            <div
              className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-7 md:p-9 space-y-5"
              style={{ boxShadow: 'var(--card-shadow)' }}
            >
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-xs font-mono text-[var(--text-muted)]">Peak performances</p>
                  <h2 className="text-3xl font-medium tracking-[-0.02em] text-[var(--text-primary)]">
                    Top 5 charts
                  </h2>
                </div>
                {(stats.topSongs.some((s) => typeof s.globalPercentile === 'number') ||
                  stats.topSongsByPeer.some((s) => typeof s.peerPercentile === 'number')) && (
                  <div className="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] p-0.5 text-[11px] font-mono">
                    <button
                      type="button"
                      onClick={() => setPercentileMode('global')}
                      className={`rounded-md px-2.5 py-1 transition-colors cursor-pointer ${
                        percentileMode === 'global'
                          ? 'bg-[var(--bg-card)] text-[var(--text-primary)] font-medium shadow-xs'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
                      }`}
                    >
                      All players
                    </button>
                    <button
                      type="button"
                      onClick={() => setPercentileMode('peer')}
                      className={`rounded-md px-2.5 py-1 transition-colors cursor-pointer ${
                        percentileMode === 'peer'
                          ? 'bg-[var(--bg-card)] text-[var(--text-primary)] font-medium shadow-xs'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
                      }`}
                    >
                      {stats.topSongsByPeer[0]?.peerBand || 'Peer tier'}
                    </button>
                  </div>
                )}
              </div>

              <div className="space-y-2.5">
                {(percentileMode === 'peer' ? stats.topSongsByPeer : stats.topSongs).map((song, idx) => (
                  <div
                    key={`${song.title}-${song.difficulty}-${idx}`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3.5 py-3"
                  >
                    <div className="flex flex-1 items-center gap-3 min-w-0">
                      <span className="font-mono text-xs tabular-nums text-[var(--text-muted)] w-5 shrink-0">
                        0{idx + 1}
                      </span>
                      {song.jacketUrl && (
                        <img
                          src={song.jacketUrl}
                          alt={song.title}
                          referrerPolicy="no-referrer"
                          className="h-10 w-10 shrink-0 rounded-lg object-cover border border-[var(--border-hairline)]"
                        />
                      )}
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium text-[var(--text-primary)]">
                          {song.title}
                        </div>
                        <div className="flex items-center gap-1.5 mt-0.5 text-xs text-[var(--text-secondary)]">
                          <span
                            className={`inline-block h-1.5 w-1.5 rounded-full ${DIFF_DOT[song.difficulty]}`}
                          />
                          <span>
                            {song.difficulty}{' '}
                            {song.internalLevel ? song.internalLevel.toFixed(1) : song.level}
                          </span>
                          {song.comboStatus !== 'None' && (
                            <>
                              <span className="text-[var(--text-muted)]">•</span>
                              <span className="font-mono text-[var(--text-primary)]">
                                {song.comboStatus}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="font-mono text-sm font-medium tabular-nums text-[var(--accent)]">
                        {song.achievement.toFixed(4)}%
                      </div>
                      <div className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                        {percentileMode === 'global' && typeof song.globalPercentile === 'number'
                          ? `Top ${song.globalPercentile}% of players`
                          : typeof song.peerPercentile === 'number'
                            ? `Top ${song.peerPercentile}% (${song.peerBand})`
                            : `${Math.floor(computeChartRating(song))} rt • ${getRankLabel(song.achievement)}`}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SLIDE 4: Most Played / Most Challenged Charts */}
          {slide === 4 && (
            <div
              className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-7 md:p-9 space-y-5"
              style={{ boxShadow: 'var(--card-shadow)' }}
            >
              <div className="space-y-1">
                <p className="text-xs font-mono text-[var(--text-muted)]">High-level grind</p>
                <h2 className="text-3xl font-medium tracking-[-0.02em] text-[var(--text-primary)]">
                  Hardest challenged charts
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  Highest-level {stats.year} charts cleared at 95.00% or above
                </p>
              </div>

              <div className="space-y-2.5">
                {stats.mostPlayedCharts.map(({ score, metricLabel }, idx) => (
                  <div
                    key={`${score.title}-${score.difficulty}-mp-${idx}`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3.5 py-3"
                  >
                    <div className="flex flex-1 items-center gap-3 min-w-0">
                      <span className="font-mono text-xs tabular-nums text-[var(--text-muted)] w-5 shrink-0">
                        0{idx + 1}
                      </span>
                      {score.jacketUrl && (
                        <img
                          src={score.jacketUrl}
                          alt={score.title}
                          referrerPolicy="no-referrer"
                          className="h-10 w-10 shrink-0 rounded-lg object-cover border border-[var(--border-hairline)]"
                        />
                      )}
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium text-[var(--text-primary)]">
                          {score.title}
                        </div>
                        <div className="flex items-center gap-1.5 mt-0.5 text-xs text-[var(--text-secondary)]">
                          <span
                            className={`inline-block h-1.5 w-1.5 rounded-full ${DIFF_DOT[score.difficulty]}`}
                          />
                          <span>
                            {score.difficulty}{' '}
                            {score.internalLevel ? score.internalLevel.toFixed(1) : score.level}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="font-mono text-sm font-medium tabular-nums text-[var(--accent)]">
                        {metricLabel}
                      </div>
                      <div className="font-mono text-[11px] text-[var(--text-muted)]">
                        {getRankLabel(score.achievement)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SLIDE 5: Precision & Hardest Clears */}
          {slide === 5 && (
            <div
              className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-8 md:p-10 space-y-6"
              style={{ boxShadow: 'var(--card-shadow)' }}
            >
              <div className="space-y-1.5">
                <p className="text-xs font-mono text-[var(--text-muted)]">
                  Precision and clears
                </p>
                <h2 className="text-3xl font-medium tracking-[-0.02em] text-[var(--text-primary)]">
                  <span className="font-mono tabular-nums text-[var(--accent)]">
                    {stats.rankCounts.sssPlus}
                  </span>{' '}
                  charts at SSS+
                </h2>
                <p className="text-sm text-[var(--text-secondary)]">
                  Average accuracy across tracked charts:{' '}
                  <span className="font-mono tabular-nums text-[var(--text-primary)]">
                    {stats.averageAchievement.toFixed(4)}%
                  </span>
                </p>
              </div>

              <div className="grid grid-cols-4 gap-2.5 text-center">
                <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-3">
                  <div className="text-xs font-mono text-[var(--text-muted)]">SSS+</div>
                  <div className="mt-1 font-mono text-2xl font-medium tabular-nums text-[var(--accent)]">
                    {stats.rankCounts.sssPlus}
                  </div>
                </div>
                <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-3">
                  <div className="text-xs font-mono text-[var(--text-muted)]">SSS</div>
                  <div className="mt-1 font-mono text-2xl font-medium tabular-nums text-[var(--text-primary)]">
                    {stats.rankCounts.sss}
                  </div>
                </div>
                <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-3">
                  <div className="text-xs font-mono text-[var(--text-muted)]">SS+</div>
                  <div className="mt-1 font-mono text-2xl font-medium tabular-nums text-[var(--text-primary)]">
                    {stats.rankCounts.ssPlus}
                  </div>
                </div>
                <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-3">
                  <div className="text-xs font-mono text-[var(--text-muted)]">SS / S</div>
                  <div className="mt-1 font-mono text-2xl font-medium tabular-nums text-[var(--text-primary)]">
                    {stats.rankCounts.ss + stats.rankCounts.sAndBelow}
                  </div>
                </div>
              </div>

              {stats.hardestClears.length > 0 && (
                <div className="space-y-2.5 pt-4 border-t border-[var(--border-hairline)]">
                  <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                    <Flame className="h-3.5 w-3.5" strokeWidth={1.5} />
                    Hardest clears
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    {stats.hardestClears.map((c, idx) => (
                      <div
                        key={`${c.title}-${idx}`}
                        className="flex items-center gap-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-2.5"
                      >
                        {c.jacketUrl && (
                          <img
                            src={c.jacketUrl}
                            alt={c.title}
                            referrerPolicy="no-referrer"
                            className="h-9 w-9 shrink-0 rounded-lg object-cover border border-[var(--border-hairline)]"
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-xs font-medium text-[var(--text-primary)]">
                            {c.title}
                          </div>
                          <div className="mt-1 flex items-center justify-between text-[11px] font-mono tabular-nums">
                            <span className="text-[var(--text-secondary)]">
                              {c.difficulty} {c.internalLevel ? c.internalLevel.toFixed(1) : c.level}
                            </span>
                            <span className="text-[var(--accent)]">
                              {c.achievement.toFixed(2)}% ({getRankLabel(c.achievement)})
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* SLIDE 6: Playstyle */}
          {slide === 6 && (
            <div
              className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-8 md:p-10 text-center space-y-6"
              style={{ boxShadow: 'var(--card-shadow)' }}
            >
              <div className="inline-flex items-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 py-1 font-mono text-xs text-[var(--text-secondary)]">
                {stats.year} playstyle
              </div>

              <div className="space-y-2.5">
                <div className="inline-block rounded-md bg-[var(--accent)] px-3 py-1 font-mono text-xs font-medium text-[var(--accent-fg)]">
                  {stats.persona.badge}
                </div>
                <h2 className="text-3xl md:text-4xl font-medium tracking-[-0.02em] text-[var(--text-primary)]">
                  {stats.persona.title}
                </h2>
                <p className="text-sm text-[var(--text-secondary)]">{stats.persona.subtitle}</p>
              </div>

              <p className="mx-auto max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
                {stats.persona.description}
              </p>
            </div>
          )}

          {/* SLIDE 7: Shareable Poster */}
          {slide === 7 && (
            <div className="space-y-4">
              <WrappedPosterCard stats={stats} cardRef={cardRef} percentileMode={percentileMode} />

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  onClick={handleDownloadCard}
                  disabled={downloading}
                  className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-[var(--btn-primary-bg)] hover:bg-[var(--btn-primary-hover)] px-5 text-sm font-medium text-[var(--btn-primary-fg)] transition-colors duration-150 cursor-pointer disabled:opacity-60"
                >
                  <Download className="h-4 w-4" strokeWidth={1.5} />
                  {downloading ? 'Exporting PNG' : 'Download PNG'}
                </button>

                <button
                  onClick={handleCopySummary}
                  className="inline-flex h-10 items-center gap-2 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-card)] hover:bg-[var(--bg-raised)] px-4 text-sm font-medium text-[var(--text-primary)] transition-colors duration-150 cursor-pointer"
                >
                  {copiedSummary ? (
                    <>
                      <Check
                        className="h-4 w-4 text-[#16a34a] dark:text-[#4cc38a]"
                        strokeWidth={1.5}
                      />
                      Copied
                    </>
                  ) : (
                    <>
                      <Share2 className="h-4 w-4 text-[var(--text-secondary)]" strokeWidth={1.5} />
                      Copy text
                    </>
                  )}
                </button>

                <button
                  onClick={() => {
                    setSlide(0);
                    setProgress(0);
                  }}
                  className="inline-flex h-10 items-center gap-2 rounded-[10px] border border-[var(--border-hairline)] bg-transparent hover:bg-[var(--bg-card)] px-4 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors duration-150 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" strokeWidth={1.5} />
                  Replay
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="flex w-full max-w-xl items-center justify-between text-xs text-[var(--text-muted)]">
        <button
          onClick={prevSlide}
          disabled={slide === 0}
          className="inline-flex items-center gap-1 rounded-lg px-3 py-2 hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)] disabled:opacity-30 transition-colors duration-150 cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" strokeWidth={1.5} />
          Back
        </button>

        <span className="font-mono tabular-nums">
          {slide + 1} / {TOTAL_SLIDES}
        </span>

        <button
          onClick={nextSlide}
          disabled={slide === TOTAL_SLIDES - 1}
          className="inline-flex items-center gap-1 rounded-lg px-3 py-2 hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)] disabled:opacity-30 transition-colors duration-150 cursor-pointer"
        >
          Next
          <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
};
