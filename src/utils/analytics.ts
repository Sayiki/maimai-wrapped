import type { Difficulty, MaimaiScore, MaimaiWrappedData, WrappedStats } from '../types/maimai';

export type PercentileMode = 'global' | 'peer';

export function rankTopCharts(
  scores: MaimaiScore[],
  mode: PercentileMode = 'global'
): MaimaiScore[] {
  return [...scores].sort((a, b) => {
    const aVal =
      mode === 'global'
        ? (a.globalPercentile ?? a.peerPercentile)
        : (a.peerPercentile ?? a.globalPercentile);
    const bVal =
      mode === 'global'
        ? (b.globalPercentile ?? b.peerPercentile)
        : (b.peerPercentile ?? b.globalPercentile);
    const aHas = typeof aVal === 'number';
    const bHas = typeof bVal === 'number';
    if (aHas && bHas) {
      const diff = aVal! - bVal!;
      if (Math.abs(diff) > 0.05) return diff;
    } else if (aHas !== bHas) {
      return aHas ? -1 : 1;
    }
    return compareTopCharts(a, b);
  });
}

export function parseLevelValue(level: string): number {
  const cleaned = level.trim();
  const isPlus = cleaned.endsWith('+');
  const base = parseFloat(cleaned.replace('+', ''));
  if (Number.isNaN(base)) return 0;
  return isPlus ? base + 0.7 : base;
}

export function computeChartRating(score: MaimaiScore): number {
  if (typeof score.rating === 'number' && score.rating > 0) {
    return score.rating;
  }
  const lv = score.internalLevel ?? parseLevelValue(score.level);
  const ach = Math.min(100.5, score.achievement);
  let factor = 0;
  if (ach >= 100.5) factor = 22.4;
  else if (ach >= 100.0) factor = 21.6;
  else if (ach >= 99.5) factor = 21.1;
  else if (ach >= 99.0) factor = 20.8;
  else if (ach >= 98.0) factor = 20.3;
  else if (ach >= 97.0) factor = 20.0;
  else if (ach >= 94.0) factor = 16.8;
  else if (ach >= 90.0) factor = 15.2;
  else if (ach >= 80.0) factor = 13.6;
  return lv * factor * (ach / 100);
}

export function getRankLabel(achievement: number): string {
  if (achievement >= 100.5) return 'SSS+';
  if (achievement >= 100.0) return 'SSS';
  if (achievement >= 99.5) return 'SS+';
  if (achievement >= 99.0) return 'SS';
  if (achievement >= 98.0) return 'S+';
  if (achievement >= 97.0) return 'S';
  if (achievement >= 94.0) return 'AAA';
  if (achievement >= 90.0) return 'AA';
  if (achievement >= 80.0) return 'A';
  return 'B';
}

export function getRatingTier(rating: number): WrappedStats['ratingTier'] {
  if (rating >= 15000) {
    return {
      label: 'RAINBOW',
      gradient: 'from-rose-400 via-amber-300 via-emerald-300 to-cyan-400',
      border: 'border-cyan-300/60',
      text: 'text-transparent bg-clip-text bg-gradient-to-r from-rose-300 via-amber-200 to-cyan-300',
    };
  }
  if (rating >= 14500) {
    return {
      label: 'PLATINUM',
      gradient: 'from-slate-100 via-cyan-200 to-sky-300',
      border: 'border-sky-200/60',
      text: 'text-sky-200',
    };
  }
  if (rating >= 14000) {
    return {
      label: 'GOLD',
      gradient: 'from-amber-200 via-yellow-400 to-orange-400',
      border: 'border-amber-300/60',
      text: 'text-amber-300',
    };
  }
  if (rating >= 13000) {
    return {
      label: 'SILVER',
      gradient: 'from-slate-200 via-slate-300 to-indigo-200',
      border: 'border-slate-300/60',
      text: 'text-slate-200',
    };
  }
  if (rating >= 12000) {
    return {
      label: 'BRONZE',
      gradient: 'from-orange-300 via-amber-600 to-yellow-700',
      border: 'border-orange-400/60',
      text: 'text-orange-300',
    };
  }
  if (rating >= 10000) {
    return {
      label: 'PURPLE',
      gradient: 'from-fuchsia-400 via-purple-500 to-indigo-500',
      border: 'border-purple-400/60',
      text: 'text-purple-300',
    };
  }
  return {
    label: 'CHALLENGER',
    gradient: 'from-cyan-400 to-blue-500',
    border: 'border-cyan-400/50',
    text: 'text-cyan-300',
  };
}

function determinePersona(
  scores: MaimaiScore[],
  totalPlayCount: number,
  apTotal: number,
  fcTotal: number,
  sssPlusCount: number,
  rating: number
): WrappedStats['persona'] {
  const reMasterCount = scores.filter((s) => s.difficulty === 'Re:MASTER').length;
  const highLevelCount = scores.filter((s) => parseLevelValue(s.level) >= 14.0 && s.achievement >= 97).length;
  const fdxCount = scores.filter((s) => s.syncStatus === 'FDX' || s.syncStatus === 'FDX+').length;

  if (apTotal >= 15 || (scores.length > 0 && apTotal / scores.length > 0.25)) {
    return {
      title: 'ALL PERFECT ARCHON',
      subtitle: 'Zero Great, Pure Critical Precision',
      description:
        'You do not just clear charts—you dissect them frame by frame. Your timing window is practically locked to CRITICAL PERFECT.',
      badge: 'AP+ HUNTER',
      accentColor: 'from-amber-300 via-yellow-400 to-orange-500',
    };
  }

  if (reMasterCount >= 5 || highLevelCount >= 8) {
    return {
      title: '14+ STAMINA DEMON',
      subtitle: 'Born for Slider Madness & Trills',
      description:
        'While others warm up on Expert, you head straight for the purple and white charts. High-BPM streams and cross-hand patterns are your comfort zone.',
      badge: 'HIGH DIFFICULTY',
      accentColor: 'from-fuchsia-400 via-purple-500 to-pink-500',
    };
  }

  if (fdxCount >= 5) {
    return {
      title: 'SYNC PARTNER LEGEND',
      subtitle: 'Two Players, One Shared Braincell',
      description:
        'Arcade cabinets fear your duo sessions. Your Full Sync DX count proves you thrive on coordinated chaos and shared hype.',
      badge: 'FDX DUO',
      accentColor: 'from-cyan-300 via-sky-400 to-blue-500',
    };
  }

  if (sssPlusCount >= 10 || rating >= 14500) {
    return {
      title: 'SSS+ PERFECTIONIST',
      subtitle: '100.5000% or Retry',
      description:
        'A 100.4% is basically a miss in your book. You chase every last decimal of DX Rating with laser-focused consistency.',
      badge: 'RATING CLIMBER',
      accentColor: 'from-emerald-300 via-teal-400 to-cyan-500',
    };
  }

  if (fcTotal >= 12) {
    return {
      title: 'COMBO ARCHITECT',
      subtitle: 'Never Drop a Single Note',
      description:
        'Your consistency is unmatched. Even when the chart throws unexpected break notes or sudden slide delays, your hands stay locked in.',
      badge: 'FULL COMBO',
      accentColor: 'from-pink-400 via-rose-400 to-orange-400',
    };
  }

  if (totalPlayCount >= 300) {
    return {
      title: 'ARCADE REGULAR',
      subtitle: 'Cabinet #1 Is Basically Your Desk',
      description:
        'Rain or shine, you are at the arcade feeding credits and pushing your limits. Your dedication keeps the rhythm alive.',
      badge: 'DEDICATED PLAYER',
      accentColor: 'from-violet-400 via-indigo-400 to-cyan-400',
    };
  }

  return {
    title: 'RISING STAR',
    subtitle: 'Every Credit Unlocks a New Peak',
    description:
      'You are building momentum fast—exploring new genres, pushing into higher levels, and stacking personal bests every session.',
    badge: 'MAIMAI CHALLENGER',
    accentColor: 'from-cyan-400 via-blue-500 to-indigo-500',
  };
}

export function getTopChartTier(score: MaimaiScore): number {
  const lv = score.internalLevel ?? parseLevelValue(score.level);
  const ach = score.achievement;
  const isAp = score.comboStatus === 'AP' || score.comboStatus === 'AP+';

  if (lv >= 14.5 && isAp) return 6; // 14+ AP
  if (lv >= 14.0 && ach >= 100.5) return 5; // 14.0+ SSS+ (14.9 > 14.5 > 14.1 > 14.0)
  if (lv >= 14.1 && ach >= 100.0) return 4; // 14.1+ SSS
  if (lv >= 13.0 && isAp) return 3; // 13+ / 13 AP
  if (lv >= 13.5) return 2; // 13+ highest rating
  return 1;
}

export function compareTopCharts(a: MaimaiScore, b: MaimaiScore): number {
  const tierDiff = getTopChartTier(b) - getTopChartTier(a);
  if (tierDiff !== 0) return tierDiff;

  const tier = getTopChartTier(b);
  const lvA = a.internalLevel ?? parseLevelValue(a.level);
  const lvB = b.internalLevel ?? parseLevelValue(b.level);

  if (tier >= 3) {
    if (lvB !== lvA) return lvB - lvA;
    return b.achievement - a.achievement;
  }

  const ratingDiff = computeChartRating(b) - computeChartRating(a);
  if (Math.abs(ratingDiff) > 0.001) return ratingDiff;
  if (lvB !== lvA) return lvB - lvA;
  return b.achievement - a.achievement;
}

export function computeWrappedStats(data: MaimaiWrappedData): WrappedStats {
  const scores = data.scores ?? [];
  const totalTrackedCharts = scores.length;
  const totalPlayCount = data.profile.totalPlayCount || totalTrackedCharts;
  const estimatedCredits = totalPlayCount;
  // 1 playCount (1 pc / credit) = ~10 min solo (3 tracks) or ~15 min duo (4 tracks), ~12.5 min avg
  const estimatedHours = Math.max(1, Math.round((totalPlayCount * 12.5) / 60));

  const rankCounts = {
    sssPlus: 0,
    sss: 0,
    ssPlus: 0,
    ss: 0,
    sAndBelow: 0,
  };

  const comboCounts = {
    apPlus: 0,
    ap: 0,
    fcPlus: 0,
    fc: 0,
  };

  const syncCounts = {
    fdx: 0,
    fs: 0,
  };

  let sumAchievement = 0;

  for (const s of scores) {
    sumAchievement += s.achievement;
    if (s.achievement >= 100.5) rankCounts.sssPlus++;
    else if (s.achievement >= 100.0) rankCounts.sss++;
    else if (s.achievement >= 99.5) rankCounts.ssPlus++;
    else if (s.achievement >= 99.0) rankCounts.ss++;
    else rankCounts.sAndBelow++;

    if (s.comboStatus === 'AP+') comboCounts.apPlus++;
    else if (s.comboStatus === 'AP') comboCounts.ap++;
    else if (s.comboStatus === 'FC+') comboCounts.fcPlus++;
    else if (s.comboStatus === 'FC') comboCounts.fc++;

    if (s.syncStatus === 'FDX' || s.syncStatus === 'FDX+') syncCounts.fdx++;
    else if (s.syncStatus === 'FS' || s.syncStatus === 'FS+') syncCounts.fs++;
  }

  const averageAchievement = totalTrackedCharts > 0 ? sumAchievement / totalTrackedCharts : 0;

  const difficulties: Difficulty[] = ['Re:MASTER', 'Master', 'Expert', 'Advanced', 'Basic'];
  const difficultyBreakdown = difficulties
    .map((diff) => {
      const matching = scores.filter((s) => s.difficulty === diff);
      const avg =
        matching.length > 0
          ? matching.reduce((acc, cur) => acc + cur.achievement, 0) / matching.length
          : 0;
      return {
        difficulty: diff,
        count: matching.length,
        avgAchievement: avg,
      };
    })
    .filter((d) => d.count > 0);

  const genreMap = new Map<string, number>();
  for (const s of scores) {
    const g = s.genre && s.genre.trim() ? s.genre.trim() : 'maimai / Other';
    genreMap.set(g, (genreMap.get(g) ?? 0) + (s.playCount ?? 1));
  }
  const totalGenreWeight = Array.from(genreMap.values()).reduce((a, b) => a + b, 0) || 1;
  const genreBreakdown = Array.from(genreMap.entries())
    .map(([genre, count]) => ({
      genre,
      count,
      percentage: Math.round((count / totalGenreWeight) * 100),
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const topSongs = rankTopCharts(scores, 'global').slice(0, 5);
  const topSongsByPeer = rankTopCharts(scores, 'peer').slice(0, 5);

  const hardestClears = [...scores]
    .filter((s) => s.achievement >= 97.0)
    .sort((a, b) => {
      const lvA = a.internalLevel ?? parseLevelValue(a.level);
      const lvB = b.internalLevel ?? parseLevelValue(b.level);
      if (lvB !== lvA) return lvB - lvA;
      return b.achievement - a.achievement;
    })
    .slice(0, 4);

  const hasPlayCountPerChart = false;

  const mostPlayedCharts = [...scores]
    .filter((s) => s.achievement >= 95.0)
    .sort((a, b) => {
      const lvA = a.internalLevel ?? parseLevelValue(a.level);
      const lvB = b.internalLevel ?? parseLevelValue(b.level);
      if (lvB !== lvA) return lvB - lvA;
      return b.achievement - a.achievement;
    })
    .slice(0, 5)
    .map((score) => ({
      score,
      metricLabel: `${score.achievement.toFixed(2)}%`,
    }));

  const highestAchievement =
    scores.length > 0
      ? [...scores].sort((a, b) => b.achievement - a.achievement)[0]
      : null;

  const apTotal = comboCounts.ap + comboCounts.apPlus;
  const fcTotal = comboCounts.fc + comboCounts.fcPlus + apTotal;

  const persona = determinePersona(
    scores,
    totalPlayCount,
    apTotal,
    fcTotal,
    rankCounts.sssPlus,
    data.profile.rating
  );

  return {
    profile: data.profile,
    year: data.year || new Date().getFullYear(),
    totalTrackedCharts,
    estimatedCredits,
    estimatedHours,
    rankCounts,
    comboCounts,
    syncCounts,
    recent2026Plays: (data.recentPlays ?? []).filter(
      (p) => !p.playDate || p.playDate.includes(String(data.year || 2026))
    ),
    difficultyBreakdown,
    genreBreakdown,
    topSongs,
    topSongsByPeer,
    mostPlayedCharts,
    hasPlayCountPerChart,
    hardestClears,
    averageAchievement,
    highestAchievement,
    ratingTier: getRatingTier(data.profile.rating),
    persona,
  };
}
