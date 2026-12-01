import React, { useState } from 'react';
import { AlertCircle, HelpCircle, KeyRound, Loader2, Moon, Play, Sun } from 'lucide-react';
import { fetchMaishiftWrapped } from '../utils/maishift';
import type { MaimaiWrappedData } from '../types/maimai';
import type { Theme } from '../App';
import { CabinetRingMark } from './CabinetRingMark';
import { DxRatingPlate } from './DxRatingPlate';
import { GeminiMark } from './GeminiMark';
import { MaishiftGuideModal } from './MaishiftGuideModal';

interface LandingViewProps {
  theme: Theme;
  onToggleTheme: () => void;
  onStartWrapped: (data: MaimaiWrappedData) => void;
  onStartDemo: () => void;
}

const PREVIEW_SCORES = [
  {
    title: "Love's Theme of BADASS ～バッド・アス 愛のテーマ～",
    chart: 'Master 14.1',
    ach: '100.5830%',
    rank: 'SSS+',
    peer: 'Top 14.4%',
    jacketUrl: '/sega-jacket/fd30be82f708758f.png',
  },
  {
    title: 'Sky Trails',
    chart: 'Master 14.7',
    ach: '100.5189%',
    rank: 'SSS+',
    peer: 'Top 18.2%',
    jacketUrl: '/sega-jacket/17afc6f7c4af0a9e.png',
  },
  {
    title: 'TECHNOPOLIS 2085',
    chart: 'Master 13.8',
    ach: '100.1290%',
    rank: 'SSS',
    peer: 'Top 21.5%',
    jacketUrl: '/sega-jacket/d6b14454a1b5d260.png',
  },
];

export const LandingView: React.FC<LandingViewProps> = ({
  theme,
  onToggleTheme,
  onStartWrapped,
  onStartDemo,
}) => {
  const [maishiftHandle, setMaishiftHandle] = useState('');
  const [maishiftKey, setMaishiftKey] = useState('');
  const [maishiftLoading, setMaishiftLoading] = useState(false);
  const [maishiftError, setMaishiftError] = useState<string | null>(null);
  const [guideOpen, setGuideOpen] = useState(false);

  const handleMaishiftFetch = async (e: React.FormEvent) => {
    e.preventDefault();
    setMaishiftError(null);
    setMaishiftLoading(true);
    try {
      const { data } = await fetchMaishiftWrapped(maishiftHandle, maishiftKey, 2026);
      onStartWrapped(data);
    } catch (err) {
      setMaishiftError(err instanceof Error ? err.message : 'Failed to fetch from maishift');
    } finally {
      setMaishiftLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)]">
      {/* Top Navigation */}
      <header className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-6">
        <div className="flex items-center gap-2.5 text-[var(--text-primary)]">
          <CabinetRingMark className="h-5 w-5 text-[var(--accent)]" />
          <span className="text-base font-medium tracking-tight">maimai Wrapped</span>
        </div>
        <div className="flex items-center gap-4 text-sm text-[var(--text-secondary)]">
          <a
            href="#maishift-import"
            className="hidden sm:inline hover:text-[var(--text-primary)] transition-colors duration-150"
          >
            maishift
          </a>
          <button
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-raised)] transition-colors duration-150 cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" strokeWidth={1.5} />
            ) : (
              <Moon className="h-4 w-4" strokeWidth={1.5} />
            )}
          </button>
          <button
            onClick={onStartDemo}
            className="h-9 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-card)] px-4 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-raised)] transition-colors duration-150 cursor-pointer"
          >
            Preview demo
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-6 pb-20 pt-12 md:pt-16">
        {/* Asymmetric Split Hero */}
        <section className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-6">
            <p className="text-[13px] font-mono text-[var(--text-muted)]">2026 arcade recap</p>

            <h1 className="text-4xl md:text-[52px] font-medium leading-[1.06] tracking-[-0.02em] text-[var(--text-primary)]">
              Your 2026 maimai DX year in one poster
            </h1>

            <p className="max-w-lg text-base md:text-lg leading-relaxed text-[var(--text-secondary)]">
              Pull your 2026 records and Time Travel snapshots from maishift. Step through seven
              recap slides and save a summary poster with your song jackets.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={onStartDemo}
                className="inline-flex h-11 items-center gap-2 rounded-[10px] bg-[var(--btn-primary-bg)] px-5 text-sm font-medium text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-hover)] transition-colors duration-150 cursor-pointer"
              >
                <Play className="h-4 w-4 fill-current" strokeWidth={1.5} />
                Preview demo
              </button>
              <a
                href="#maishift-import"
                className="inline-flex h-11 items-center px-3 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors duration-150"
              >
                Connect maishift
              </a>
            </div>
          </div>

          {/* Product Preview Moment */}
          <div className="lg:col-span-6">
            <div
              className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-5"
              style={{ boxShadow: 'var(--card-shadow)' }}
            >
              <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-4 mb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-raised)]">
                    <CabinetRingMark className="h-5 w-5 text-[var(--accent)]" />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-[var(--text-primary)]">
                      STARLIGHT★
                    </div>
                    <div className="mt-0.5 flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                      <span>maimai DX INTL</span>
                      <span className="rounded border border-[#d97706]/50 bg-[#fef3c7] px-1.5 py-0.2 text-[10px] font-medium text-[#92400e] dark:border-[#eab308]/45 dark:bg-[#eab308]/12 dark:text-[#fde047]">
                        Prism Circle Explorer
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] text-[var(--text-muted)] mb-1">DX Rating</div>
                  <div className="w-[104px]">
                    <DxRatingPlate rating={15428} size="sm" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 mb-4">
                <div className="rounded-xl bg-[var(--accent)] p-3 text-[var(--accent-fg)]">
                  <div className="text-xs font-medium opacity-80">Plays</div>
                  <div className="mt-1 font-mono text-xl font-semibold tabular-nums">842</div>
                </div>
                <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-3">
                  <div className="text-xs text-[var(--text-muted)]">SSS+</div>
                  <div className="mt-1 font-mono text-xl font-medium tabular-nums text-[var(--accent)]">
                    14
                  </div>
                </div>
                <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-3">
                  <div className="text-xs text-[var(--text-muted)]">AP / FC</div>
                  <div className="mt-1 font-mono text-xl font-medium tabular-nums text-[var(--accent-teal)]">
                    6 / 15
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                {PREVIEW_SCORES.map((row, idx) => (
                  <div
                    key={row.title}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 py-2.5"
                  >
                    <div className="flex flex-1 items-center gap-3 min-w-0">
                      <span className="font-mono text-xs tabular-nums text-[var(--text-muted)] w-5 shrink-0">
                        0{idx + 1}
                      </span>
                      <div className="relative h-9 w-9 shrink-0">
                        <img
                          src={row.jacketUrl}
                          alt={row.title}
                          referrerPolicy="no-referrer"
                          className="h-9 w-9 rounded-lg object-cover border border-[var(--border-hairline)]"
                        />
                        <span className="absolute -bottom-1 -right-1 rounded bg-[#eab308] px-1 text-[8px] font-semibold text-[#141415]">
                          {row.rank}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium text-[var(--text-primary)]">
                          {row.title}
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                          <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#a855f7]" />
                          <span>{row.chart}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-mono text-sm font-medium tabular-nums text-[var(--accent)]">
                        {row.ach}
                      </div>
                      <div className="text-[11px] font-mono text-[var(--text-muted)]">
                        {row.peer}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* maishift Import */}
        <section id="maishift-import" className="mt-16">
          <div
            className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-6"
            style={{ boxShadow: 'var(--card-shadow)' }}
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-5">
              <div className="flex items-center gap-3">
                <KeyRound className="h-4 w-4 text-[var(--text-muted)]" strokeWidth={1.5} />
                <div>
                  <h2 className="text-base font-medium text-[var(--text-primary)]">
                    Load from maishift
                  </h2>
                  <p className="text-xs text-[var(--text-muted)]">
                    Uses your API key from{' '}
                    <a
                      href="https://maimai.shiftpsh.com/"
                      target="_blank"
                      rel="noreferrer"
                      className="text-[var(--text-secondary)] underline decoration-[var(--border-hairline)] hover:text-[var(--text-primary)]"
                    >
                      maimai.shiftpsh.com
                    </a>{' '}
                    to fetch scores, genres, and song jackets
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono text-[var(--text-muted)]">2026 snapshot diff</span>
                <button
                  type="button"
                  onClick={() => setGuideOpen(true)}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] px-2.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-raised)] transition-colors duration-150 cursor-pointer"
                >
                  <HelpCircle className="h-3.5 w-3.5 text-[var(--accent-cyan)]" strokeWidth={1.5} />
                  Visual guide
                </button>
              </div>
            </div>

            <form onSubmit={handleMaishiftFetch} className="grid gap-3 md:grid-cols-12">
              <div className="md:col-span-4">
                <input
                  type="text"
                  value={maishiftHandle}
                  onChange={(e) => setMaishiftHandle(e.target.value)}
                  placeholder="maishift handle"
                  className="h-10 w-full rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
              <div className="md:col-span-5">
                <input
                  type="password"
                  value={maishiftKey}
                  onChange={(e) => setMaishiftKey(e.target.value)}
                  placeholder="X-API-Key (Developer settings)"
                  className="h-10 w-full rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 text-sm font-mono text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
              <div className="md:col-span-3">
                <button
                  type="submit"
                  disabled={maishiftLoading}
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-[10px] bg-[var(--btn-primary-bg)] px-4 text-sm font-medium text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-hover)] transition-colors duration-150 cursor-pointer disabled:opacity-60"
                >
                  {maishiftLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} />
                      Fetching
                    </>
                  ) : (
                    'Fetch 2026 Wrapped'
                  )}
                </button>
              </div>
            </form>

            <p className="mt-3 text-xs leading-relaxed text-[var(--text-muted)]">
              maimai DX NET does not track play dates from the start of the year, so 2026-only
              stats work by comparing against your earliest 2026 (or late-2025) maishift sync. Best
              results if you synced to maishift near the start of 2026, with your profile and past
              records set to Public.
            </p>

            {maishiftError && (
              <div className="mt-3 flex items-start gap-2 rounded-[10px] border border-[#e5484d]/40 bg-[#e5484d]/10 px-3 py-2 text-xs text-[#e5484d]">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" strokeWidth={1.5} />
                <span>{maishiftError}</span>
              </div>
            )}
          </div>
        </section>

        {/* How it works / Tutorial */}
        <section className="mt-6 grid gap-4 md:grid-cols-3">
          <div
            className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-5 space-y-2"
            style={{ boxShadow: 'var(--card-shadow)' }}
          >
            <div className="font-mono text-xs text-[var(--accent-cyan)]">01</div>
            <h3 className="text-sm font-medium text-[var(--text-primary)]">
              Set your maishift profile to Public
            </h3>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              Sign in to{' '}
              <a
                href="https://maimai.shiftpsh.com/"
                target="_blank"
                rel="noreferrer"
                className="text-[var(--text-primary)] underline decoration-[var(--border-hairline)]"
              >
                maimai.shiftpsh.com
              </a>
              , open Settings, and make both your profile and past records public so 2026
              snapshots can be compared.
            </p>
          </div>

          <div
            className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-5 space-y-2"
            style={{ boxShadow: 'var(--card-shadow)' }}
          >
            <div className="font-mono text-xs text-[var(--accent)]">02</div>
            <h3 className="text-sm font-medium text-[var(--text-primary)]">
              Get your handle and API key
            </h3>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              Your handle is the name in your profile URL (
              <code className="text-[var(--text-primary)]">/profile/handle</code>). Go to Settings →
              Developer, create an app, and copy its{' '}
              <code className="text-[var(--text-primary)]">X-API-Key</code>.
            </p>
          </div>

          <div
            className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-5 space-y-2"
            style={{ boxShadow: 'var(--card-shadow)' }}
          >
            <div className="font-mono text-xs text-[var(--accent-teal)]">03</div>
            <h3 className="text-sm font-medium text-[var(--text-primary)]">
              Fetch and download your poster
            </h3>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              Paste your handle and API key above, click Fetch 2026 Wrapped, step through the
              slides, and click Download PNG on the final card.
            </p>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-[1200px] flex-col sm:flex-row items-center justify-between gap-2 border-t border-[var(--border-hairline)] px-6 py-6 text-xs text-[var(--text-muted)]">
        <span className="inline-flex items-center gap-1.5">
          Made by Saiki and
          <span className="inline-flex items-center gap-1 text-[var(--text-secondary)]">
            <GeminiMark className="h-3.5 w-3.5 text-[var(--accent-cyan)]" />
            Gemini
          </span>
        </span>
        <span>Data via maishift • Independent fan project, not affiliated with SEGA</span>
      </footer>

      <MaishiftGuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />
    </div>
  );
};
