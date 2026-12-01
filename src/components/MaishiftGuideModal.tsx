import React, { useEffect } from 'react';
import { Check, ExternalLink, LockOpen, Terminal, User, X } from 'lucide-react';

interface MaishiftGuideModalProps {
  open: boolean;
  onClose: () => void;
}

export const MaishiftGuideModal: React.FC<MaishiftGuideModalProps> = ({ open, onClose }) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-6 text-[var(--text-primary)] animate-slide-up"
        style={{ boxShadow: 'var(--card-shadow)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-4 mb-5">
          <div>
            <div className="font-mono text-xs text-[var(--accent-cyan)]">Visual guide</div>
            <h3 className="text-lg font-medium text-[var(--text-primary)]">
              How to load your 2026 Wrapped from maishift
            </h3>
          </div>
          <button
            onClick={onClose}
            aria-label="Close guide"
            className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors duration-150 cursor-pointer"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="space-y-4">
          <div className="rounded-xl border border-[var(--accent-cyan)]/30 bg-[var(--accent-cyan)]/[0.06] px-4 py-3 text-xs leading-relaxed text-[var(--text-secondary)]">
            <strong className="font-medium text-[var(--text-primary)]">
              Why early-2026 maishift syncs matter:
            </strong>{' '}
            maimai DX NET doesn&rsquo;t store play dates on older scores. To isolate 2026 plays,
            this app compares your current profile against your earliest 2026 (or late-2025)
            maishift snapshot—so you&rsquo;ll get the cleanest 2026 recap if you synced to maishift
            near the start of 2026.
          </div>

          {/* Step 1: Public toggles */}
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-4 space-y-3">
            <div className="flex items-center gap-2 text-sm font-medium text-[var(--text-primary)]">
              <span className="font-mono text-xs text-[var(--accent-cyan)]">01</span>
              <LockOpen className="h-4 w-4 text-[var(--text-muted)]" strokeWidth={1.5} />
              <span>Enable Public Profile and Past Records</span>
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              Sign in on maishift, open <strong>Settings</strong>, and turn on both visibility
              toggles so your 2026 snapshots can be read and compared.
            </p>
            <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] p-3 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-primary)]">Public profile</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#16a34a]/15 px-2.5 py-0.5 font-mono text-[11px] text-[#16a34a] dark:text-[#4cc38a]">
                  <Check className="h-3 w-3" strokeWidth={2} /> On
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-[var(--border-hairline)] pt-2">
                <span className="text-[var(--text-primary)]">Public past records (Time Travel)</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#16a34a]/15 px-2.5 py-0.5 font-mono text-[11px] text-[#16a34a] dark:text-[#4cc38a]">
                  <Check className="h-3 w-3" strokeWidth={2} /> On
                </span>
              </div>
            </div>
          </div>

          {/* Step 2: Handle */}
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-4 space-y-3">
            <div className="flex items-center gap-2 text-sm font-medium text-[var(--text-primary)]">
              <span className="font-mono text-xs text-[var(--accent)]">02</span>
              <User className="h-4 w-4 text-[var(--text-muted)]" strokeWidth={1.5} />
              <span>Copy your handle from the profile URL</span>
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              Open your maishift profile page and copy only the username after{' '}
              <code>/profile/</code> (before <code>/home</code>).
            </p>
            <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] px-3 py-2 font-mono text-xs text-[var(--text-muted)] overflow-x-auto">
              <span>https://maimai.shiftpsh.com/profile/</span>
              <span className="rounded bg-[var(--accent)]/15 px-1.5 py-0.5 font-semibold text-[var(--accent)]">
                your_handle
              </span>
              <span>/home</span>
            </div>
          </div>

          {/* Step 3: API Key */}
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-4 space-y-3">
            <div className="flex items-center gap-2 text-sm font-medium text-[var(--text-primary)]">
              <span className="font-mono text-xs text-[var(--accent-teal)]">03</span>
              <Terminal className="h-4 w-4 text-[var(--text-muted)]" strokeWidth={1.5} />
              <span>Generate your X-API-Key</span>
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              In maishift <strong>Settings → Developer</strong>, register an app, issue an API key,
              and paste the <code>msk_...</code> key into the form.
            </p>
            <div className="flex items-center justify-between rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] px-3 py-2 text-xs">
              <span className="font-mono text-[var(--text-secondary)]">
                X-API-Key: <span className="text-[var(--accent-teal)]">msk_••••••••••••</span>
              </span>
              <span className="rounded border border-[var(--border-hairline)] bg-[var(--bg-page)] px-2 py-0.5 text-[11px] text-[var(--text-muted)]">
                Copy once
              </span>
            </div>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-[var(--border-hairline)] pt-4">
          <a
            href="https://maimai.shiftpsh.com/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-cyan)] hover:underline"
          >
            Open maimai.shiftpsh.com
            <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.5} />
          </a>
          <button
            onClick={onClose}
            className="h-9 rounded-[10px] bg-[var(--btn-primary-bg)] px-4 text-xs font-medium text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-hover)] transition-colors duration-150 cursor-pointer"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};
