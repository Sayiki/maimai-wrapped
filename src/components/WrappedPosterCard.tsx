import React from 'react';
import { Award, Compass, Flame, Layers, Repeat } from 'lucide-react';
import type { Difficulty, WrappedStats } from '../types/maimai';
import { computeChartRating, getRankLabel, parseLevelValue } from '../utils/analytics';
import { CabinetRingMark } from './CabinetRingMark';
import { DxRatingPlate } from './DxRatingPlate';

interface WrappedPosterCardProps {
  stats: WrappedStats;
  cardRef: React.RefObject<HTMLDivElement | null>;
  percentileMode?: 'global' | 'peer';
}

const RANK_BADGE_STYLES: Record<string, string> = {
  'SSS+': 'bg-[#eab308] text-[#141415]',
  SSS: 'bg-[#4cc38a] text-[#141415]',
  'SS+': 'bg-[#38bdf8] text-[#141415]',
  SS: 'bg-[#60a5fa] text-[#141415]',
  'S+': 'bg-[#a78bfa] text-[#141415]',
  S: 'bg-[#a1a1a6] text-[#141415]',
};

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
      return 'border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-secondary)]';
  }
}

export const WrappedPosterCard: React.FC<WrappedPosterCardProps> = ({
  stats,
  cardRef,
  percentileMode = 'global',
}) => {
  const scores =
    percentileMode === 'peer' && stats.topSongsByPeer.length > 0
      ? stats.topSongsByPeer
      : stats.topSongs.length > 0
        ? stats.topSongs
        : [];
  const totalCharts = Math.max(1, stats.totalTrackedCharts);
  const apTotal = stats.comboCounts.ap + stats.comboCounts.apPlus;
  const fcTotal = stats.comboCounts.fc + stats.comboCounts.fcPlus + apTotal;
  const syncTotal = stats.syncCounts.fdx + stats.syncCounts.fs;

  const favDiff =
    [...stats.difficultyBreakdown].sort((a, b) => b.count - a.count)[0] ?? null;

  const allLevels = [...stats.topSongs, ...stats.hardestClears]
    .map((s) => parseLevelValue(s.level))
    .filter((v) => v > 0);
  const avgTopLevel =
    allLevels.length > 0
      ? (allLevels.reduce((a, b) => a + b, 0) / allLevels.length).toFixed(2)
      : '—';

  const sssPlusPct = ((stats.rankCounts.sssPlus / totalCharts) * 100).toFixed(1);
  const sssOrBetterPct = (
    ((stats.rankCounts.sssPlus + stats.rankCounts.sss) / totalCharts) *
    100
  ).toFixed(1);
  const fcPct = ((fcTotal / totalCharts) * 100).toFixed(1);
  const apPct = ((apTotal / totalCharts) * 100).toFixed(1);
  const syncPct = ((syncTotal / totalCharts) * 100).toFixed(1);

  const crownSong = stats.hardestClears[0] ?? stats.highestAchievement;

  return (
    <div className="w-full overflow-x-auto pb-2">
      <div className="mx-auto w-[1120px]">
        <div
          ref={cardRef}
          className="w-[1120px] rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-6 text-[var(--text-primary)]"
          style={{ boxShadow: 'var(--card-shadow)' }}
        >
        {/* Top Header */}
        <div className="flex items-center justify-between text-xs mb-4">
          <div className="flex items-center gap-2 font-medium text-[var(--text-secondary)]">
            <span className="text-[var(--accent)]">maimai Wrapped</span>
            <span className="text-[var(--text-muted)]">/</span>
            <span className="font-mono tabular-nums text-[var(--text-primary)]">{stats.year}</span>
          </div>
          <div className="font-mono text-[var(--text-muted)]">maimai-dx-wrapped</div>
        </div>

        {/* Player Identity Row */}
        <div className="flex items-center gap-4 mb-5">
          {stats.profile.iconUrl ? (
            <img
              src={stats.profile.iconUrl}
              alt={stats.profile.name}
              referrerPolicy="no-referrer"
              className="h-14 w-14 rounded-xl object-cover border border-[var(--border-hairline)]"
            />
          ) : (
            <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)]">
              <CabinetRingMark className="h-7 w-7 text-[var(--accent)]" />
            </div>
          )}
          <div>
            <div className="text-xs text-[var(--text-muted)]">Year in rhythm</div>
            <h2 className="text-3xl font-medium tracking-[-0.02em] text-[var(--text-primary)]">
              {stats.profile.name}&rsquo;s {stats.year}
            </h2>
            <div className="mt-1 flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <span>maimai DX {stats.profile.region || 'INTL'}</span>
              <span
                className={`inline-block rounded border px-2 py-0.5 text-[11px] font-medium ${getTitleBadgeClass(
                  stats.profile.titleTier
                )}`}
              >
                {stats.profile.title}
              </span>
            </div>
          </div>
        </div>

        {/* Main 12-Col Grid */}
        <div className="grid grid-cols-12 gap-3 mb-3">
          {/* LEFT COLUMN (4 cols) */}
          <div className="col-span-4 flex flex-col gap-3">
            {/* 2x3 Stat Grid */}
            <div className="grid grid-cols-3 gap-2.5">
              {/* Single Accent Card */}
              <div className="rounded-xl bg-[var(--accent)] p-3 text-[var(--accent-fg)]">
                <div className="text-[11px] font-medium opacity-80">Plays</div>
                <div className="mt-1 font-mono text-2xl font-semibold tabular-nums leading-none">
                  {stats.profile.totalPlayCount.toLocaleString()}
                </div>
                <div className="mt-1.5 text-[11px] font-mono tabular-nums opacity-75">
                  ~{stats.estimatedHours} hrs
                </div>
              </div>

              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-3">
                <div className="text-[11px] text-[var(--text-muted)]">Avg accuracy</div>
                <div className="mt-1 font-mono text-xl font-medium tabular-nums text-[var(--text-primary)]">
                  {stats.averageAchievement.toFixed(2)}%
                </div>
                <div className="mt-1 text-[11px] font-mono text-[var(--text-secondary)]">
                  {getRankLabel(stats.averageAchievement)} avg
                </div>
              </div>

              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-2.5 flex flex-col justify-between">
                <div className="text-[11px] text-[var(--text-muted)]">DX Rating</div>
                <div className="my-1">
                  <DxRatingPlate rating={stats.profile.rating} size="sm" />
                </div>
                <div className="text-[10px] font-mono text-[var(--text-muted)]">
                  {stats.ratingTier.label}
                </div>
              </div>

              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-3">
                <div className="text-[11px] text-[var(--text-muted)]">All Perfect</div>
                <div className="mt-1 font-mono text-xl font-medium tabular-nums text-[var(--accent-amber)]">
                  {apTotal}
                </div>
                <div className="mt-1 text-[11px] font-mono tabular-nums text-[var(--text-muted)]">
                  {stats.comboCounts.apPlus} AP+
                </div>
              </div>

              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-3">
                <div className="text-[11px] text-[var(--text-muted)]">Full Combo</div>
                <div className="mt-1 font-mono text-xl font-medium tabular-nums text-[var(--accent-teal)]">
                  {fcTotal}
                </div>
                <div className="mt-1 text-[11px] font-mono tabular-nums text-[var(--text-muted)]">
                  {stats.comboCounts.fcPlus} FC+
                </div>
              </div>

              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-3">
                <div className="text-[11px] text-[var(--text-muted)]">SSS+ charts</div>
                <div className="mt-1 font-mono text-xl font-medium tabular-nums text-[var(--accent)]">
                  {stats.rankCounts.sssPlus}
                </div>
                <div className="mt-1 text-[11px] font-mono tabular-nums text-[var(--text-muted)]">
                  {stats.rankCounts.sss} SSS
                </div>
              </div>
            </div>

            {/* 2026 Activity / Version Banner */}
            <div className="flex items-center justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] px-4 py-3">
              <div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  {stats.recent2026Plays.length > 0
                    ? `${stats.year} recent history`
                    : 'Current version'}
                </div>
                <div className="text-base font-medium text-[var(--text-primary)]">
                  {stats.recent2026Plays.length > 0
                    ? `${stats.recent2026Plays.length} dated plays`
                    : `${(stats.profile.currentVersionPlays || stats.profile.totalPlayCount).toLocaleString()} plays`}
                </div>
                <div className="text-[11px] font-mono text-[var(--text-muted)]">
                  {stats.recent2026Plays[0]?.playDate
                    ? `Latest ${stats.recent2026Plays[0].playDate.slice(0, 10)}`
                    : 'maimai DX NET export'}
                </div>
              </div>
              <div className="text-right">
                <div className="font-mono text-2xl font-medium tabular-nums text-[var(--text-primary)]">
                  {stats.totalTrackedCharts.toLocaleString()}
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">tracked charts</div>
              </div>
            </div>

            {/* Favorite Difficulty */}
            <div className="flex items-center justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] px-4 py-3">
              <div className="flex items-center gap-3">
                <Layers className="h-4 w-4 text-[var(--text-muted)]" strokeWidth={1.5} />
                <div>
                  <div className="text-[11px] text-[var(--text-muted)]">Favorite difficulty</div>
                  <div className="text-sm font-medium text-[var(--text-primary)]">
                    {favDiff ? favDiff.difficulty : 'Master'}
                  </div>
                </div>
              </div>
              <div className="text-right font-mono text-[11px] tabular-nums text-[var(--text-secondary)]">
                {favDiff
                  ? `${favDiff.count} charts • ${favDiff.avgAchievement.toFixed(2)}%`
                  : 'Primary'}
              </div>
            </div>

            {/* Playstyle */}
            <div className="flex-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-3.5 space-y-3 flex flex-col justify-center">
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--accent-teal)]/30 bg-[var(--accent-teal)]/10 text-[var(--accent-teal)]">
                  <Compass className="h-4 w-4" strokeWidth={1.5} />
                </div>
                <div>
                  <div className="text-[11px] text-[var(--accent-teal)]">Playstyle</div>
                  <div className="text-sm font-medium text-[var(--text-primary)]">
                    {stats.persona.title}
                  </div>
                  <div className="text-[11px] text-[var(--text-secondary)] leading-snug">
                    {stats.persona.subtitle}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-2.5 border-t border-[var(--border-hairline)]">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--accent-amber)]/30 bg-[var(--accent-amber)]/10 text-[var(--accent-amber)]">
                  <Repeat className="h-4 w-4" strokeWidth={1.5} />
                </div>
                <div>
                  <div className="text-[11px] text-[var(--accent-amber)]">Archetype</div>
                  <div className="text-sm font-medium text-[var(--text-primary)]">
                    {stats.persona.badge}
                  </div>
                  <div className="text-[11px] text-[var(--text-secondary)] leading-snug">
                    {stats.profile.totalPlayCount.toLocaleString()} plays across{' '}
                    {stats.totalTrackedCharts} charts
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* MIDDLE COLUMN (5 cols): Top 5 Plays */}
          <div className="col-span-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-4 flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <div>
                <div className="text-sm font-medium text-[var(--accent)]">Top 5 plays</div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  {percentileMode === 'global' && typeof scores[0]?.globalPercentile === 'number'
                    ? 'Rarest clears among all players'
                    : scores[0]?.peerBand
                      ? `Rarest clears among ${scores[0].peerBand} peers`
                      : 'Ranked by tier and internal level'}
                </div>
              </div>
              <span className="font-mono text-xs text-[var(--text-muted)]">01–05</span>
            </div>

            <div className="flex-1 flex flex-col justify-between gap-2">
              {scores.slice(0, 5).map((song, idx) => {
                const rank = getRankLabel(song.achievement);
                const badgeClass =
                  RANK_BADGE_STYLES[rank] || 'bg-[#85858b] text-[#141415]';
                return (
                  <div
                    key={`${song.title}-${song.difficulty}-${idx}`}
                    className="flex items-center justify-between gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 py-2.5"
                  >
                    <div className="flex flex-1 items-center gap-3 min-w-0">
                      <span className="font-mono text-xs tabular-nums text-[var(--text-muted)] w-5 shrink-0">
                        0{idx + 1}
                      </span>
                      <div className="relative h-10 w-10 shrink-0">
                        {song.jacketUrl ? (
                          <img
                            src={song.jacketUrl}
                            alt={song.title}
                            referrerPolicy="no-referrer"
                            className="h-10 w-10 rounded-lg object-cover border border-[var(--border-hairline)]"
                          />
                        ) : (
                          <div
                            className={`flex h-10 w-10 items-center justify-center rounded-lg ${badgeClass} text-xs font-semibold`}
                          >
                            {rank}
                          </div>
                        )}
                        {song.jacketUrl && (
                          <span
                            className={`absolute -bottom-1 -right-1 rounded px-1 ${badgeClass} text-[9px] font-semibold`}
                          >
                            {rank}
                          </span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium text-[var(--text-primary)]">
                          {song.title}
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-secondary)]">
                          <span
                            className={`inline-block h-1.5 w-1.5 rounded-full ${DIFF_DOT[song.difficulty]}`}
                          />
                          <span>
                            {song.difficulty}{' '}
                            {song.internalLevel ? song.internalLevel.toFixed(1) : song.level}
                          </span>
                          <span className="text-[var(--text-muted)]">•</span>
                          <span>{song.chartType}</span>
                          {song.comboStatus !== 'None' && (
                            <>
                              <span className="text-[var(--text-muted)]">•</span>
                              <span className="text-[var(--text-primary)]">{song.comboStatus}</span>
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
                        {(() => {
                          const pct =
                            percentileMode === 'global'
                              ? (song.globalPercentile ?? song.peerPercentile)
                              : (song.peerPercentile ?? song.globalPercentile);
                          return typeof pct === 'number'
                            ? `Top ${pct}% • ${Math.floor(computeChartRating(song))} rt`
                            : `${Math.floor(computeChartRating(song))} rt • ${
                                song.syncStatus && song.syncStatus !== 'None'
                                  ? song.syncStatus
                                  : rank
                              }`;
                        })()}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT COLUMN (3 cols) */}
          <div className="col-span-3 flex flex-col gap-3">
            {/* Difficulties */}
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-3.5 space-y-2.5">
              <div className="text-xs font-medium text-[var(--text-primary)]">Difficulties</div>
              <div className="space-y-2">
                {stats.difficultyBreakdown.slice(0, 4).map((d, idx) => (
                  <div
                    key={d.difficulty}
                    className="flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                        0{idx + 1}
                      </span>
                      <span
                        className={`h-2 w-2 rounded-full ${DIFF_DOT[d.difficulty]}`}
                      />
                      <span className="text-[var(--text-primary)]">{d.difficulty}</span>
                    </div>
                    <span className="font-mono tabular-nums text-[var(--text-secondary)]">
                      {d.count}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Top Genres */}
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-3.5 space-y-2.5">
              <div className="text-xs font-medium text-[var(--text-primary)]">Top genres</div>
              <div className="space-y-2">
                {stats.genreBreakdown.slice(0, 4).map((g, idx) => (
                  <div key={g.genre} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 min-w-0 pr-2">
                      <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                        0{idx + 1}
                      </span>
                      <span className="truncate text-[var(--text-primary)]">{g.genre}</span>
                    </div>
                    <span className="font-mono tabular-nums text-[var(--text-secondary)] shrink-0">
                      {g.percentage}%
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Crown Clear */}
            <div className="flex-1 rounded-xl border border-[var(--accent-amber)]/35 bg-[var(--accent-amber)]/[0.06] p-3.5 flex items-center gap-3">
              {crownSong?.jacketUrl ? (
                <img
                  src={crownSong.jacketUrl}
                  alt={crownSong.title}
                  referrerPolicy="no-referrer"
                  className="h-12 w-12 shrink-0 rounded-lg object-cover border border-[var(--accent-amber)]/40"
                />
              ) : (
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-[var(--accent-amber)]/40 bg-[var(--accent-amber)]/15 text-[var(--accent-amber)]">
                  <Award className="h-5 w-5" strokeWidth={1.5} />
                </div>
              )}
              <div className="min-w-0">
                <div className="text-[11px] font-medium text-[var(--accent-amber)]">
                  Crown clear • {stats.year}
                </div>
                <div className="truncate text-sm font-medium text-[var(--text-primary)]">
                  {crownSong ? crownSong.title : 'DX Challenger'}
                </div>
                <div className="font-mono text-[11px] tabular-nums text-[var(--text-secondary)]">
                  {crownSong
                    ? `${crownSong.difficulty} ${crownSong.internalLevel ? crownSong.internalLevel.toFixed(1) : crownSong.level} • ${crownSong.achievement.toFixed(2)}%`
                    : `${stats.rankCounts.sssPlus} SSS+`}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar 1: Average Chart Profile */}
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] px-4 py-3 mb-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-[var(--accent-cyan)]">
              Average chart profile
            </span>
            <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
              {stats.totalTrackedCharts} charts
            </span>
          </div>
          <div className="grid grid-cols-6 gap-4">
            <div>
              <div className="text-[11px] text-[var(--text-muted)]">Top avg level</div>
              <div className="font-mono text-lg font-medium tabular-nums text-[var(--text-primary)]">
                {avgTopLevel}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[var(--text-muted)]">Avg accuracy</div>
              <div className="font-mono text-lg font-medium tabular-nums text-[var(--text-primary)]">
                {stats.averageAchievement.toFixed(2)}%
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[var(--text-muted)]">SSS+ count</div>
              <div className="font-mono text-lg font-medium tabular-nums text-[var(--text-primary)]">
                {stats.rankCounts.sssPlus}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[var(--text-muted)]">SSS count</div>
              <div className="font-mono text-lg font-medium tabular-nums text-[var(--text-primary)]">
                {stats.rankCounts.sss}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[var(--text-muted)]">Full Sync</div>
              <div className="font-mono text-lg font-medium tabular-nums text-[var(--text-primary)]">
                {syncTotal}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[var(--text-muted)]">Estimated time</div>
              <div className="font-mono text-lg font-medium tabular-nums text-[var(--accent)]">
                {stats.estimatedHours}h
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar 2: Clear Rates */}
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] px-4 py-3 mb-3">
          <div className="text-xs font-medium text-[var(--accent-violet)] mb-2">
            Skillsets and clear rates
          </div>
          <div className="grid grid-cols-5 gap-4">
            <div>
              <div className="text-[11px] text-[var(--text-muted)]">SSS+ precision</div>
              <div className="font-mono text-lg font-medium tabular-nums text-[var(--text-primary)]">
                {sssPlusPct}%{' '}
                <span className="text-[11px] text-[var(--text-muted)]">
                  {stats.rankCounts.sssPlus}
                </span>
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[var(--text-muted)]">SSS+ and SSS</div>
              <div className="font-mono text-lg font-medium tabular-nums text-[var(--text-primary)]">
                {sssOrBetterPct}%{' '}
                <span className="text-[11px] text-[var(--text-muted)]">
                  {stats.rankCounts.sssPlus + stats.rankCounts.sss}
                </span>
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[var(--text-muted)]">Full Combo</div>
              <div className="font-mono text-lg font-medium tabular-nums text-[var(--text-primary)]">
                {fcPct}% <span className="text-[11px] text-[var(--text-muted)]">{fcTotal}</span>
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[var(--text-muted)]">All Perfect</div>
              <div className="font-mono text-lg font-medium tabular-nums text-[var(--text-primary)]">
                {apPct}% <span className="text-[11px] text-[var(--text-muted)]">{apTotal}</span>
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[var(--text-muted)] flex items-center gap-1">
                <Flame className="h-3 w-3 text-[var(--text-muted)]" strokeWidth={1.5} /> Sync rate
              </div>
              <div className="font-mono text-lg font-medium tabular-nums text-[var(--text-primary)]">
                {syncPct}%{' '}
                <span className="text-[11px] text-[var(--text-muted)]">{syncTotal}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)] pt-1">
          <span>
            Score coverage: {stats.totalTrackedCharts} charts
            {stats.profile.baselineDate ? ` since ${stats.profile.baselineDate}` : ''}
            {stats.recent2026Plays.length > 0
              ? ` • ${stats.recent2026Plays.length} dated ${stats.year} plays`
              : ''}
          </span>
          <span>Independent fan project • Not affiliated with SEGA</span>
        </div>
        </div>
      </div>
    </div>
  );
};
