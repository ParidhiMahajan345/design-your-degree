import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { api } from "../api.js";
import StatusBadge from "../components/StatusBadge.jsx";

const TABS = [
  { key: "", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "approved", label: "Approved" },
  { key: "rejected", label: "Rejected" },
];

export default function AdminDashboard() {
  const { token } = useAuth();
  const [tab, setTab] = useState("pending");
  const [query, setQuery] = useState("");
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);
  const [showBroadcast, setShowBroadcast] = useState(false);

  async function refresh() {
    setLoading(true);
    setError("");
    try {
      const { applications: apps } = await api.listApplications(token, {
        ...(tab ? { status: tab } : {}),
        ...(query ? { q: query } : {}),
      });
      setApplications(apps);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  function handleSearch(e) {
    e.preventDefault();
    refresh();
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-ink">Registrar's desk</h1>
          <p className="mt-1 text-slate">Review applications and keep applicants informed.</p>
        </div>
        <button
          onClick={() => setShowBroadcast(true)}
          className="rounded-full bg-ink px-5 py-2.5 font-medium text-paper hover:bg-ink/85 transition-colors focus-ring"
        >
          Send a notice
        </button>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-b border-ink/10 pb-4">
        <div className="flex gap-1 rounded-full bg-parchment/60 p-1">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors focus-ring ${
                tab === t.key ? "bg-ink text-paper" : "text-ink/70 hover:text-ink"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <form onSubmit={handleSearch} className="flex gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, program, or email"
            className="w-64 rounded-full border border-ink/15 bg-paper px-4 py-1.5 text-sm text-ink focus-ring focus:border-brass"
          />
          <button
            type="submit"
            className="rounded-full border border-ink/15 px-4 py-1.5 text-sm font-medium text-ink hover:border-ink/40 focus-ring"
          >
            Search
          </button>
        </form>
      </div>

      {error && (
        <div className="mt-6 rounded-lg border border-rust/30 bg-rust/5 px-4 py-3 text-sm text-rust">{error}</div>
      )}

      <div className="mt-6 overflow-x-auto rounded-xl border border-ink/10">
        <table className="w-full text-left text-sm">
          <thead className="bg-parchment/50 text-slate">
            <tr>
              <th className="px-4 py-3 font-medium">Applicant</th>
              <th className="px-4 py-3 font-medium">Program</th>
              <th className="px-4 py-3 font-medium">Submitted</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate">Loading applications…</td>
              </tr>
            )}
            {!loading && applications.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate">No applications here yet.</td>
              </tr>
            )}
            {!loading &&
              applications.map((app) => (
                <tr key={app.id} className="border-t border-ink/10 hover:bg-parchment/30">
                  <td className="px-4 py-3">
                    <p className="font-medium text-ink">{app.full_name}</p>
                    <p className="text-slate">{app.student_email}</p>
                  </td>
                  <td className="px-4 py-3 text-ink/80">{app.program}</td>
                  <td className="px-4 py-3 text-ink/80">
                    {new Date(app.submitted_at).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={app.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => setSelected(app)}
                      className="rounded-full border border-ink/15 px-3 py-1 text-xs font-medium text-ink hover:border-ink/40 focus-ring"
                    >
                      Review
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {selected && (
        <ReviewModal
          application={selected}
          token={token}
          onClose={() => setSelected(null)}
          onSaved={() => {
            setSelected(null);
            refresh();
          }}
        />
      )}

      {showBroadcast && (
        <BroadcastModal token={token} onClose={() => setShowBroadcast(false)} />
      )}
    </div>
  );
}

function ReviewModal({ application, token, onClose, onSaved }) {
  const [notes, setNotes] = useState(application.review_notes || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function decide(status) {
    setSaving(true);
    setError("");
    try {
      await api.reviewApplication(application.id, status, notes, token);
      onSaved();
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <Modal onClose={onClose} title={application.full_name}>
      <dl className="grid grid-cols-2 gap-4 text-sm">
        <Detail label="Email" value={application.student_email} />
        <Detail label="Program" value={application.program} />
        <Detail label="Phone" value={application.phone || "—"} />
        <Detail
          label="Date of birth"
          value={application.date_of_birth ? application.date_of_birth.slice(0, 10) : "—"}
        />
        <Detail label="Previous school" value={application.previous_school || "—"} />
        <Detail label="Percentage / GPA" value={application.percentage ?? "—"} />
      </dl>
      {application.statement && (
        <div className="mt-4">
          <p className="text-sm font-medium text-ink">Statement</p>
          <p className="mt-1 text-sm text-ink/80 leading-relaxed">{application.statement}</p>
        </div>
      )}

      <div className="mt-5">
        <label className="block text-sm font-medium text-ink">Note to applicant (optional)</label>
        <textarea
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="mt-1.5 w-full rounded-lg border border-ink/15 bg-paper px-4 py-2.5 text-sm text-ink focus-ring focus:border-brass"
        />
      </div>

      {error && (
        <div className="mt-3 rounded-lg border border-rust/30 bg-rust/5 px-4 py-2.5 text-sm text-rust">{error}</div>
      )}

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          disabled={saving}
          onClick={() => decide("approved")}
          className="rounded-full bg-forest px-5 py-2.5 text-sm font-medium text-paper hover:bg-forest/85 focus-ring disabled:opacity-60"
        >
          Approve
        </button>
        <button
          disabled={saving}
          onClick={() => decide("rejected")}
          className="rounded-full bg-rust px-5 py-2.5 text-sm font-medium text-paper hover:bg-rust/85 focus-ring disabled:opacity-60"
        >
          Decline
        </button>
        {application.status !== "pending" && (
          <button
            disabled={saving}
            onClick={() => decide("pending")}
            className="rounded-full border border-ink/15 px-5 py-2.5 text-sm font-medium text-ink hover:border-ink/40 focus-ring disabled:opacity-60"
          >
            Reopen for review
          </button>
        )}
      </div>
    </Modal>
  );
}

function BroadcastModal({ token, onClose }) {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [audience, setAudience] = useState("all");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function handleSend(e) {
    e.preventDefault();
    setSending(true);
    setError("");
    try {
      await api.sendBroadcast(title, message, audience, token);
      setSent(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <Modal onClose={onClose} title="Send a notice">
      {sent ? (
        <div className="space-y-4">
          <div className="rounded-lg border border-forest/30 bg-forest/5 px-4 py-3 text-sm text-forest">
            Notice sent.
          </div>
          <button
            onClick={onClose}
            className="rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-paper hover:bg-ink/85 focus-ring"
          >
            Done
          </button>
        </div>
      ) : (
        <form onSubmit={handleSend} className="space-y-4">
          {error && (
            <div className="rounded-lg border border-rust/30 bg-rust/5 px-4 py-2.5 text-sm text-rust">{error}</div>
          )}
          <div>
            <label className="block text-sm font-medium text-ink">Title</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-ink/15 bg-paper px-4 py-2.5 text-sm text-ink focus-ring focus:border-brass"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-ink">Message</label>
            <textarea
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-ink/15 bg-paper px-4 py-2.5 text-sm text-ink focus-ring focus:border-brass"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-ink">Send to</label>
            <select
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-ink/15 bg-paper px-4 py-2.5 text-sm text-ink focus-ring focus:border-brass"
            >
              <option value="all">Everyone</option>
              <option value="pending">Applicants under review</option>
              <option value="approved">Approved applicants</option>
              <option value="rejected">Declined applicants</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={sending}
            className="rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-paper hover:bg-ink/85 focus-ring disabled:opacity-60"
          >
            {sending ? "Sending…" : "Send notice"}
          </button>
        </form>
      )}
    </Modal>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/40 px-4" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-paper p-6 shadow-xl"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-ink">{title}</h2>
          <button onClick={onClose} className="rounded-full p-1 text-slate hover:text-ink focus-ring" aria-label="Close">
            ✕
          </button>
        </div>
        <div className="mt-4">{children}</div>
      </div>
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div>
      <dt className="text-slate">{label}</dt>
      <dd className="font-medium text-ink">{value}</dd>
    </div>
  );
}
