export type Difficulty = 'Basic' | 'Advanced' | 'Expert' | 'Master' | 'Re:MASTER';

export type ComboStatus = 'None' | 'FC' | 'FC+' | 'AP' | 'AP+';
export type SyncStatus = 'None' | 'FS' | 'FS+' | 'FDX' | 'FDX+';

export type Genre =
  | 'POPS & ANIME'
  | 'niconico & VOCALOID'
  | 'Touhou Project'
  | 'GAME & VARIETY'
  | 'maimai'
  | 'ONGEKI & CHUNITHM';

export interface MaimaiScore {
  title: string;
  genre?: Genre | string;
  difficulty: Difficulty;
  level: string; // e.g. "13+", "14", "14+"
  internalLevel?: number; // e.g. 14.1
  rating?: number; // DX Rating earned on this chart
  chartType: 'DX' | 'STD';
  achievement: number; // e.g. 100.5123
  dxScore?: number;
  maxDxScore?: number;
  comboStatus: ComboStatus;
  syncStatus?: SyncStatus;
  playCount?: number;
  isRecent?: boolean;
  playDate?: string; // ISO or display date
  jacketUrl?: string;
  chartId?: string | number;
  globalPercentile?: number; // % of all players on maishift with >= this rank
  peerPercentile?: number; // % of peers in same rating band with >= this rank
  peerBand?: string; // e.g. "15.25k–15.5k"
}

export interface MaimaiProfile {
  name: string;
  rating: number;
  title: string;
  titleTier?: string;
  iconUrl?: string;
  courseRank?: string; // e.g. "真皆伝" / "10th Dan"
  classRank?: string; // e.g. "SS5"
  totalPlayCount: number;
  currentVersionPlays?: number;
  baselineDate?: string;
  region?: 'INTL' | 'JP';
}

export interface MaimaiWrappedData {
  version: string;
  year: number;
  exportedAt: string;
  profile: MaimaiProfile;
  scores: MaimaiScore[];
  recentPlays?: MaimaiScore[];
}

export interface WrappedStats {
  profile: MaimaiProfile;
  year: number;
  totalTrackedCharts: number;
  estimatedCredits: number;
  estimatedHours: number;
  rankCounts: {
    sssPlus: number;
    sss: number;
    ssPlus: number;
    ss: number;
    sAndBelow: number;
  };
  comboCounts: {
    apPlus: number;
    ap: number;
    fcPlus: number;
    fc: number;
  };
  syncCounts: {
    fdx: number;
    fs: number;
  };
  recent2026Plays: MaimaiScore[];
  difficultyBreakdown: Array<{
    difficulty: Difficulty;
    count: number;
    avgAchievement: number;
  }>;
  genreBreakdown: Array<{
    genre: string;
    count: number;
    percentage: number;
  }>;
  topSongs: MaimaiScore[];
  topSongsByPeer: MaimaiScore[];
  mostPlayedCharts: Array<{
    score: MaimaiScore;
    metricLabel: string;
  }>;
  hasPlayCountPerChart: boolean;
  hardestClears: MaimaiScore[]; // Highest level S+ / SSS+
  averageAchievement: number;
  highestAchievement: MaimaiScore | null;
  ratingTier: {
    label: string;
    gradient: string;
    border: string;
    text: string;
  };
  persona: {
    title: string;
    subtitle: string;
    description: string;
    badge: string;
    accentColor: string;
  };
}
