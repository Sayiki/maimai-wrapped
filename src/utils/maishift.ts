import type {
  ComboStatus,
  Difficulty,
  MaimaiScore,
  MaimaiWrappedData,
  SyncStatus,
} from '../types/maimai';
import { compareTopCharts } from './analytics';

interface MaishiftProfileResponse {
  handle: string;
  region: 'intl' | 'jp' | 'na';
  profile: {
    name: string;
    rating: number;
    iconUrl?: string;
    title?: string | { text?: string; tier?: string };
    classRank?: string | { text?: string; tier?: string };
    courseRank?: string | { text?: string; tier?: string };
    playCount?: number | { total: number; current: number } | null;
    syncedAt?: string;
  };
}

interface MaishiftSnapshotMeta {
  id: string;
  syncedAt: string;
  rating: number;
  version: number;
}

interface MaishiftRecordItem {
  chartId: string;
  title: string;
  type: 'dx' | 'std' | 'DX' | 'STD';
  difficulty: string;
  level: string;
  internalLevel?: number;
  achievement: number;
  combo?: string | null;
  sync?: string | null;
  dxScore?: number;
  dxScoreMax?: number;
  rating?: number;
  ratingAccurate?: boolean;
}

interface MaishiftRecordsResponse {
  handle: string;
  region: string;
  syncedAt?: string;
  records: MaishiftRecordItem[];
}

interface MaishiftSongItem {
  title: string;
  genre?: string;
  jacketUrl?: string;
}

interface DistributionCounts {
  LT_94: number;
  AAA: number;
  S: number;
  S_PLUS: number;
  SS: number;
  SS_PLUS: number;
  SSS: number;
  SSS_PLUS_WITHOUT_AP: number;
  ALL_PERFECT: number;
  ALL_PERFECT_PLUS: number;
}

interface DistributionBand {
  from: number;
  to: number;
  players: number;
  suppressed: boolean;
  counts: DistributionCounts | null;
}

interface ChartDistributionResponse {
  chartId: number;
  coarse: DistributionBand[];
  fine?: DistributionBand[];
}

function formatBandLabel(from: number, to: number): string {
  const fmt = (n: number) => `${(n / 1000).toFixed(n % 1000 === 0 ? 0 : n % 250 === 0 ? 2 : 1).replace(/\.00$/, '')}k`;
  return to >= 20000 ? `${fmt(from)}+` : `${fmt(from)}–${fmt(to)}`;
}

function countScoresAtOrAbove(
  c: DistributionCounts,
  score: MaimaiScore
): number | null {
  let countAtOrAbove = c.ALL_PERFECT_PLUS;

  if (score.comboStatus === 'AP+') {
    // already ALL_PERFECT_PLUS
  } else if (score.comboStatus === 'AP') {
    countAtOrAbove += c.ALL_PERFECT;
  } else if (score.achievement >= 100.5) {
    countAtOrAbove += c.ALL_PERFECT + c.SSS_PLUS_WITHOUT_AP;
  } else if (score.achievement >= 100.0) {
    countAtOrAbove += c.ALL_PERFECT + c.SSS_PLUS_WITHOUT_AP + c.SSS;
  } else if (score.achievement >= 99.5) {
    countAtOrAbove += c.ALL_PERFECT + c.SSS_PLUS_WITHOUT_AP + c.SSS + c.SS_PLUS;
  } else if (score.achievement >= 99.0) {
    countAtOrAbove += c.ALL_PERFECT + c.SSS_PLUS_WITHOUT_AP + c.SSS + c.SS_PLUS + c.SS;
  } else if (score.achievement >= 98.0) {
    countAtOrAbove +=
      c.ALL_PERFECT + c.SSS_PLUS_WITHOUT_AP + c.SSS + c.SS_PLUS + c.SS + c.S_PLUS;
  } else if (score.achievement >= 97.0) {
    countAtOrAbove +=
      c.ALL_PERFECT + c.SSS_PLUS_WITHOUT_AP + c.SSS + c.SS_PLUS + c.SS + c.S_PLUS + c.S;
  } else {
    return null;
  }

  return countAtOrAbove;
}

function computeChartPercentiles(
  score: MaimaiScore,
  dist: ChartDistributionResponse,
  playerRating: number
): {
  globalPercentile?: number;
  peerPercentile?: number;
  peerBand?: string;
} {
  const pickBand = (bands?: DistributionBand[]) => {
    if (!bands || bands.length === 0) return null;
    const match =
      bands.find((b) => playerRating >= b.from && playerRating < b.to) ||
      bands[bands.length - 1];
    if (!match || match.suppressed || !match.counts || match.players <= 0) return null;
    return match;
  };

  let peerPercentile: number | undefined;
  let peerBand: string | undefined;
  const band = pickBand(dist.fine) || pickBand(dist.coarse);
  if (band && band.counts) {
    const count = countScoresAtOrAbove(band.counts, score);
    if (count !== null) {
      const pct = Math.min(100, Math.max(0.1, (count / band.players) * 100));
      peerPercentile = Math.round(pct * 10) / 10;
      peerBand = formatBandLabel(band.from, band.to);
    }
  }

  let globalPercentile: number | undefined;
  if (Array.isArray(dist.coarse) && dist.coarse.length > 0) {
    let totalPlayers = 0;
    let totalAtOrAbove = 0;
    for (const b of dist.coarse) {
      if (b.suppressed || !b.counts || b.players <= 0) continue;
      const count = countScoresAtOrAbove(b.counts, score);
      if (count === null) {
        totalPlayers = 0;
        break;
      }
      totalPlayers += b.players;
      totalAtOrAbove += count;
    }
    if (totalPlayers > 0) {
      const pct = Math.min(100, Math.max(0.1, (totalAtOrAbove / totalPlayers) * 100));
      globalPercentile = Math.round(pct * 10) / 10;
    }
  }

  return { globalPercentile, peerPercentile, peerBand };
}

function extractText(val: unknown): string | undefined {
  if (typeof val === 'string') return val;
  if (
    val &&
    typeof val === 'object' &&
    'text' in val &&
    typeof (val as { text?: unknown }).text === 'string'
  ) {
    return (val as { text: string }).text;
  }
  return undefined;
}

function extractTier(val: unknown): string | undefined {
  if (
    val &&
    typeof val === 'object' &&
    'tier' in val &&
    typeof (val as { tier?: unknown }).tier === 'string'
  ) {
    return (val as { tier: string }).tier.toUpperCase();
  }
  return undefined;
}

function formatCourseRank(raw?: string): string | undefined {
  if (!raw) return undefined;
  const upper = raw.toUpperCase();
  const map: Record<string, string> = {
    DAN_1: '初段',
    DAN_2: '二段',
    DAN_3: '三段',
    DAN_4: '四段',
    DAN_5: '五段',
    DAN_6: '六段',
    DAN_7: '七段',
    DAN_8: '八段',
    DAN_9: '九段',
    DAN_10: '十段',
    SHIN_DAN_1: '真初段',
    SHIN_DAN_2: '真二段',
    SHIN_DAN_3: '真三段',
    SHIN_DAN_4: '真四段',
    SHIN_DAN_5: '真五段',
    SHIN_DAN_6: '真六段',
    SHIN_DAN_7: '真七段',
    SHIN_DAN_8: '真八段',
    SHIN_DAN_9: '真九段',
    SHIN_DAN_10: '真十段',
    KAIDEN: '皆伝',
    SHINKAIDEN: '真皆伝',
    SHIN_KAIDEN: '真皆伝',
    URAKAIDEN: '裏皆伝',
    URA_KAIDEN: '裏皆伝',
  };
  return map[upper] || raw;
}

function mapDifficulty(diff: string): Difficulty {
  const d = diff.toLowerCase();
  if (d.includes('remaster') || d === 're:master') return 'Re:MASTER';
  if (d.includes('master')) return 'Master';
  if (d.includes('expert')) return 'Expert';
  if (d.includes('advanced')) return 'Advanced';
  return 'Basic';
}

function mapCombo(combo?: string | null): ComboStatus {
  const c = (combo || '').toUpperCase();
  if (c === 'ALL_PERFECT_PLUS' || c === 'APP' || c === 'AP+') return 'AP+';
  if (c === 'ALL_PERFECT' || c === 'AP') return 'AP';
  if (c === 'FULL_COMBO_PLUS' || c === 'FCP' || c === 'FC+') return 'FC+';
  if (c === 'FULL_COMBO' || c === 'FC') return 'FC';
  return 'None';
}

function mapSync(sync?: string | null): SyncStatus {
  const s = (sync || '').toUpperCase();
  if (s === 'FULL_SYNC_DX_PLUS' || s === 'FDXP' || s === 'FDX+') return 'FDX+';
  if (s === 'FULL_SYNC_DX' || s === 'FDX') return 'FDX';
  if (s === 'FULL_SYNC_PLUS' || s === 'FSP' || s === 'FS+') return 'FS+';
  if (s === 'FULL_SYNC' || s === 'FS') return 'FS';
  return 'None';
}

function formatGenre(genre?: string): string {
  if (!genre) return 'maimai';
  const map: Record<string, string> = {
    MAIMAI: 'maimai',
    POPS_AND_ANIME: 'POPS & ANIME',
    NICONICO_AND_VOCALOID: 'niconico & VOCALOID',
    TOUHOU_PROJECT: 'Touhou Project',
    GAME_AND_VARIETY: 'GAME & VARIETY',
    ONGEKI_AND_CHUNITHM: 'ONGEKI & CHUNITHM',
  };
  return map[genre.toUpperCase()] || genre.replace(/_/g, ' ');
}

async function maishiftGet<T>(path: string, apiKey: string): Promise<T> {
  const res = await fetch(`/maishift-api/v1${path}`, {
    headers: {
      'X-API-Key': apiKey.trim(),
    },
  });
  if (!res.ok) {
    let code = '';
    let detail = '';
    try {
      const body = (await res.json()) as { error?: string; message?: string };
      code = body.error || '';
      detail = body.message || '';
    } catch {
      // ignore non-JSON body
    }

    if (code === 'not_public') {
      throw new Error(
        'Your maishift profile is not public (not_public). Set your profile to Public in maishift settings.'
      );
    }
    if (res.status === 401 || code === 'invalid_api_key' || code === 'missing_api_key') {
      throw new Error(
        `Invalid maishift API key (${code || res.status}). Make sure you copied the X-API-Key from maishift Developer settings.`
      );
    }
    if (res.status === 404) {
      throw new Error('maishift handle not found.');
    }
    throw new Error(
      `maishift API error (${res.status}${code ? `: ${code}` : ''})${detail ? ` — ${detail}` : ''}`
    );
  }
  return res.json() as Promise<T>;
}

export async function fetchMaishiftWrapped(
  rawHandle: string,
  apiKey: string,
  year = 2026,
  baseline2025Plays?: number
): Promise<{ data: MaimaiWrappedData; summaryNote: string }> {
  const handle = rawHandle.trim().replace(/^@/, '');
  if (!handle) throw new Error('Please enter your maishift handle.');
  if (!apiKey.trim()) throw new Error('Please enter your maishift API key.');

  let snapshotsBlocked = false;
  const [profileRes, snapshotsRes, recordsRes, songsRes] = await Promise.all([
    maishiftGet<MaishiftProfileResponse>(`/profiles/${encodeURIComponent(handle)}`, apiKey),
    maishiftGet<{ snapshots: MaishiftSnapshotMeta[] }>(
      `/profiles/${encodeURIComponent(handle)}/snapshots`,
      apiKey
    ).catch(() => {
      snapshotsBlocked = true;
      return { snapshots: [] };
    }),
    maishiftGet<MaishiftRecordsResponse>(
      `/profiles/${encodeURIComponent(handle)}/records`,
      apiKey
    ),
    maishiftGet<{ songs: MaishiftSongItem[] }>('/songs', apiKey).catch(() => ({ songs: [] })),
  ]);

  const songMetaByTitle = new Map<string, { genre?: string; jacketUrl?: string }>();
  for (const s of songsRes.songs || []) {
    if (s.title) {
      let normalizedJacket = s.jacketUrl;
      if (normalizedJacket) {
        const fileName = normalizedJacket.split('/').pop();
        if (fileName && /\.(png|jpg|jpeg|webp)$/i.test(fileName)) {
          normalizedJacket = `/sega-jacket/${fileName}`;
        } else if (normalizedJacket.startsWith('/')) {
          normalizedJacket = `https://maimai.shiftpsh.com${normalizedJacket}`;
        }
      }
      songMetaByTitle.set(s.title, {
        genre: s.genre,
        jacketUrl: normalizedJacket,
      });
    }
  }

  const snapshots = [...(snapshotsRes.snapshots || [])].sort(
    (a, b) => new Date(a.syncedAt).getTime() - new Date(b.syncedAt).getTime()
  );

  const preYearSnaps = snapshots.filter((s) => new Date(s.syncedAt).getFullYear() < year);
  const yearSnaps = snapshots.filter((s) => new Date(s.syncedAt).getFullYear() === year);

  const baselineMeta =
    preYearSnaps.length > 0
      ? preYearSnaps[preYearSnaps.length - 1]
      : yearSnaps.length > 1
        ? yearSnaps[0]
        : null;

  let baselineMap: Map<string, MaishiftRecordItem> | null = null;
  let autoBaselinePlayCount: number | undefined;
  if (baselineMeta) {
    const [baseSnapRes, baseHomeHtml] = await Promise.all([
      maishiftGet<{ records: MaishiftRecordItem[] }>(
        `/profiles/${encodeURIComponent(handle)}/snapshots/${encodeURIComponent(baselineMeta.id)}`,
        apiKey
      ).catch(() => null),
      typeof baseline2025Plays !== 'number'
        ? fetch(
            `/maishift-web/profile/${encodeURIComponent(handle)}~${encodeURIComponent(baselineMeta.id)}/home`
          )
            .then((r) => (r.ok ? r.text() : ''))
            .catch(() => '')
        : Promise.resolve(''),
    ]);

    if (baseSnapRes) {
      baselineMap = new Map(baseSnapRes.records.map((r) => [r.chartId, r]));
    }
    if (baseHomeHtml) {
      const match = baseHomeHtml.match(/playCount:[^}]*\{total:(\d+),current:\d+\}/);
      if (match) {
        const parsed = parseInt(match[1], 10);
        if (parsed > 0) {
          autoBaselinePlayCount = parsed;
        }
      }
    }
  }

  const allRecords = recordsRes.records || [];
  const filteredRecords = baselineMap
    ? allRecords.filter((rec) => {
        const prev = baselineMap!.get(rec.chartId);
        if (!prev) return true;
        return (
          rec.achievement > prev.achievement ||
          (rec.combo && rec.combo !== prev.combo) ||
          (rec.sync && rec.sync !== prev.sync)
        );
      })
    : allRecords;

  const scoresToUse = filteredRecords.length > 0 ? filteredRecords : allRecords;

  const scores: MaimaiScore[] = scoresToUse.map((r) => {
    const rawAch = Number(r.achievement);
    const achievement = rawAch > 200 ? rawAch / 10000 : rawAch;
    const meta = songMetaByTitle.get(r.title);
    const rawIntLv = r.internalLevel;
    const internalLevel =
      typeof rawIntLv === 'number' ? (rawIntLv > 20 ? rawIntLv / 10 : rawIntLv) : undefined;
    return {
      chartId: r.chartId,
      title: r.title,
      genre: formatGenre(meta?.genre),
      difficulty: mapDifficulty(r.difficulty),
      level: String(r.level),
      internalLevel,
      rating: typeof r.rating === 'number' ? r.rating : undefined,
      chartType: String(r.type).toLowerCase() === 'dx' ? 'DX' : 'STD',
      achievement,
      dxScore: r.dxScore,
      maxDxScore: r.dxScoreMax,
      comboStatus: mapCombo(r.combo),
      syncStatus: mapSync(r.sync),
      playDate: recordsRes.syncedAt,
      jacketUrl: meta?.jacketUrl,
    };
  });

  // Enrich top 10 candidate charts with peer rating-band distribution (costs 5 units each)
  const playerRating = profileRes.profile.rating || 0;
  const distRegion = profileRes.region || 'intl';
  if (playerRating > 0 && scores.length > 0) {
    const candidates = [...scores]
      .filter((s) => s.chartId !== undefined && s.achievement >= 97.0)
      .sort(compareTopCharts)
      .slice(0, 10);

    await Promise.all(
      candidates.map(async (cand) => {
        try {
          const dist = await maishiftGet<ChartDistributionResponse>(
            `/charts/${encodeURIComponent(String(cand.chartId))}/distribution?region=${distRegion}`,
            apiKey
          );
          const pct = computeChartPercentiles(cand, dist, playerRating);
          if (typeof pct.globalPercentile === 'number') {
            cand.globalPercentile = pct.globalPercentile;
          }
          if (typeof pct.peerPercentile === 'number') {
            cand.peerPercentile = pct.peerPercentile;
            cand.peerBand = pct.peerBand;
          }
        } catch {
          // ignore rate-limit or unavailable distribution
        }
      })
    );
  }

  const rawPlayCount = profileRes.profile.playCount;
  const allTimePlayCount =
    typeof rawPlayCount === 'number'
      ? rawPlayCount
      : rawPlayCount && typeof rawPlayCount === 'object'
        ? rawPlayCount.total
        : scores.length;
  const currentVersionPlays =
    rawPlayCount && typeof rawPlayCount === 'object' ? rawPlayCount.current : undefined;

  const effectiveBaselinePlays =
    typeof baseline2025Plays === 'number' && baseline2025Plays >= 0
      ? baseline2025Plays
      : autoBaselinePlayCount;

  const totalPlayCount =
    typeof effectiveBaselinePlays === 'number' &&
    effectiveBaselinePlays >= 0 &&
    allTimePlayCount > effectiveBaselinePlays
      ? allTimePlayCount - effectiveBaselinePlays
      : allTimePlayCount;

  const ratingDelta =
    baselineMeta && yearSnaps.length > 0
      ? yearSnaps[yearSnaps.length - 1].rating - baselineMeta.rating
      : 0;

  const summaryNote = snapshotsBlocked
    ? `Past snapshots are private (403) on maishift, so all ${scores.length} current charts are shown.`
    : baselineMeta
      ? `Compared against baseline snapshot (${new Date(baselineMeta.syncedAt).toLocaleDateString()}): ${filteredRecords.length} new/improved charts in ${year} (${ratingDelta >= 0 ? '+' : ''}${ratingDelta} rating, ${yearSnaps.length} syncs in ${year}).`
      : `Loaded ${scores.length} charts from maishift (${yearSnaps.length} syncs in ${year}).`;

  const rawIcon = profileRes.profile.iconUrl;
  const iconFile = rawIcon ? rawIcon.split('/').pop() : undefined;
  const iconUrl =
    iconFile && /\.(png|jpg|jpeg|webp)$/i.test(iconFile)
      ? `/sega-icon/${iconFile}`
      : rawIcon;

  return {
    data: {
      version: 'maishift-v1',
      year,
      exportedAt: new Date().toISOString(),
      profile: {
        name: profileRes.profile.name || profileRes.handle,
        rating: profileRes.profile.rating || 0,
        title: extractText(profileRes.profile.title) || 'maishift Player',
        titleTier: extractTier(profileRes.profile.title),
        iconUrl,
        courseRank: formatCourseRank(extractText(profileRes.profile.courseRank)),
        classRank: extractText(profileRes.profile.classRank),
        totalPlayCount: totalPlayCount || scores.length,
        currentVersionPlays,
        baselineDate: baselineMeta ? baselineMeta.syncedAt.slice(0, 10) : undefined,
        region: profileRes.region === 'jp' ? 'JP' : 'INTL',
      },
      scores,
      recentPlays: scores.slice(0, 50),
    },
    summaryNote,
  };
}
