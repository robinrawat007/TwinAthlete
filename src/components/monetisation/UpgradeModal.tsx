"use client";

export function UpgradeModal({
  open,
  onClose,
  onUpgradePro,
}: {
  open: boolean;
  onClose: () => void;
  onUpgradePro?: () => void;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
      <div className="w-full max-w-3xl rounded-2xl border border-border bg-bg-secondary p-5 backdrop-blur-md">
        <div className="flex items-center justify-between">
          <div className="text-lg font-bold text-text-primary">Upgrade</div>
          <button
            type="button"
            onClick={onClose}
            className="text-text-muted hover:text-text-primary"
            aria-label="Close upgrade modal"
          >
            ✕
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="rounded-2xl border border-border bg-bg-tertiary p-4">
            <div className="text-sm font-semibold text-text-primary">Free</div>
            <div className="mt-2 text-sm text-text-muted">5 messages/day</div>
            <div className="mt-1 text-sm text-text-muted">Chat only</div>
            <div className="mt-1 text-sm text-text-muted">No voice</div>
          </div>

          <div className="rounded-2xl border-2 p-4" style={{ borderColor: "#0EA5E9" }}>
            <div className="text-sm font-semibold text-text-primary">Fan Pro</div>
            <div className="mt-2 text-sm text-text-muted">Unlimited messages</div>
            <div className="mt-1 text-sm text-text-muted">All 5 modes</div>
            <div className="mt-1 text-sm text-text-muted">Voice + memory</div>
          </div>

          <div className="rounded-2xl border border-border bg-bg-tertiary p-4">
            <div className="text-sm font-semibold text-text-primary">Creator</div>
            <div className="mt-2 text-sm text-text-muted">Everything in Pro</div>
            <div className="mt-1 text-sm text-text-muted">API access</div>
            <div className="mt-1 text-sm text-text-muted">Analytics</div>
          </div>
        </div>

        <button
          type="button"
          onClick={onUpgradePro}
          className="mt-5 w-full rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-bg-primary hover:bg-brand-dark"
          aria-label="Upgrade to Pro"
        >
          Upgrade to Pro — $9/month
        </button>

        <button
          type="button"
          onClick={onClose}
          className="mt-3 w-full text-center text-sm text-text-muted hover:text-text-primary"
          aria-label="Maybe later"
        >
          Maybe later
        </button>
      </div>
    </div>
  );
}


