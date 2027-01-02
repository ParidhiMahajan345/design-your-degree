const STYLES = {
  pending: "bg-brass/15 text-brass-dark border-brass/40",
  approved: "bg-forest/10 text-forest border-forest/40",
  rejected: "bg-rust/10 text-rust border-rust/40",
};

const LABELS = {
  pending: "Under review",
  approved: "Approved",
  rejected: "Not offered a place",
};

export default function StatusBadge({ status }) {
  const cls = STYLES[status] || STYLES.pending;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-medium ${cls}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {LABELS[status] || status}
    </span>
  );
}
