import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { api } from "../api.js";
import StatusBadge from "../components/StatusBadge.jsx";

const EMPTY_FORM = {
  fullName: "",
  program: "",
  phone: "",
  dateOfBirth: "",
  previousSchool: "",
  percentage: "",
  statement: "",
};

const NAV_ITEMS = [
  { id: "overview", label: "Overview" },
  { id: "application", label: "Application" },
  { id: "notices", label: "Notices" },
];

export default function StudentDashboard() {
  const { token, user } = useAuth();
  const [application, setApplication] = useState(undefined);
  const [broadcasts, setBroadcasts] = useState([]);
  const [form, setForm] = useState({ ...EMPTY_FORM, fullName: user?.name || "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [editing, setEditing] = useState(false);
  const [activeSection, setActiveSection] = useState("overview");

  useEffect(() => {
    async function load() {
      try {
        const [{ application: app }, { broadcasts: feed }] = await Promise.all([
          api.myApplication(token),
          api.listBroadcasts(token),
        ]);

        setApplication(app);
        setBroadcasts(feed);

        if (app) {
          setForm({
            fullName: app.full_name || "",
            program: app.program || "",
            phone: app.phone || "",
            dateOfBirth: app.date_of_birth ? app.date_of_birth.slice(0, 10) : "",
            previousSchool: app.previous_school || "",
            percentage: app.percentage || "",
            statement: app.statement || "",
          });
        }
      } catch (err) {
        setError(err.message);
        setApplication(null);
      }
    }

    load();
  }, [token]);

  useEffect(() => {
    if (!editing) return;

    const handleEscape = (event) => {
      if (event.key === "Escape" && application) setEditing(false);
    };

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [editing, application]);

  function update(field) {
    return (e) => setForm((current) => ({ ...current, [field]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      const { application: app } = await api.submitApplication(form, token);
      setApplication(app);
      setSuccess(application ? "Your application has been updated." : "Your application has been submitted.");
      setEditing(false);
      setActiveSection("application");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  const locked = application && application.status !== "pending";
  const initials = getInitials(application?.full_name || user?.name || "Applicant");
  const journey = getJourney(application);

  if (application === undefined) {
    return <LoadingState />;
  }

  const goTo = (id) => {
    setActiveSection(id);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="min-h-screen bg-[#f7f7f5] text-[#111827]">
      <header className="border-b border-[#e8e6e1] bg-[#fafaf9]">
        <div className="mx-auto flex h-[72px] max-w-[1600px] items-center justify-between px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="grid h-9 w-11 place-items-center rounded-[10px] border border-[#d9d5cd] bg-white font-display text-[15px] font-semibold text-[#17345f] shadow-[0_2px_10px_rgba(17,24,39,0.05)]">
              <span className="text-[11px] font-bold tracking-[-0.04em]">DYD</span>
            </div>
            <div>
              <p className="text-[13px] font-semibold tracking-[-0.01em] text-[#17345f]">University of Jammu</p>
              <p className="text-[11px] text-[#7c7b77]">DYD (Design Your Degree) · UGP Applicant Portal</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden text-right sm:block">
              <p className="text-[12px] font-medium text-[#353b46]">{user?.name || "Applicant"}</p>
              <p className="text-[11px] text-[#8a8985]">{user?.email}</p>
            </div>
            <div className="grid h-9 w-9 place-items-center rounded-full bg-[#17345f] text-[12px] font-semibold text-white">
              {initials}
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1600px] px-5 sm:px-8">
        <div className="flex min-h-[calc(100vh-72px)] flex-col lg:flex-row">
          <aside className="border-b border-[#e8e6e1] py-4 lg:w-[220px] lg:shrink-0 lg:border-b-0 lg:border-r lg:py-8 lg:pr-6">
            <nav className="flex gap-1 overflow-x-auto lg:block">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => goTo(item.id)}
                  className={`whitespace-nowrap rounded-lg px-3 py-2 text-left text-[13px] transition lg:mb-1 lg:block lg:w-full ${
                    activeSection === item.id
                      ? "bg-[#eceff4] font-semibold text-[#17345f]"
                      : "text-[#73757a] hover:bg-[#f1f1ef] hover:text-[#34383f]"
                  }`}
                >
                  {item.label}
                  {item.id === "notices" && broadcasts.length > 0 && (
                    <span className="ml-2 rounded-full bg-white px-1.5 py-0.5 text-[10px] font-semibold text-[#77756f] ring-1 ring-inset ring-[#dfddd8]">
                      {broadcasts.length > 9 ? "9+" : broadcasts.length}
                    </span>
                  )}
                </button>
              ))}
            </nav>

            <div className="mt-10 hidden border-t border-[#e8e6e1] pt-5 lg:block">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#a09e98]">DYD · UGP Admissions</p>
              <p className="mt-2 text-[12px] leading-5 text-[#85837e]">
                Keep this page bookmarked for official updates on your application.
              </p>
            </div>
          </aside>

          <main className="min-w-0 flex-1 py-8 lg:pl-8 lg:py-10">
            <div className="mx-auto max-w-none">
              {error && <Alert tone="error">{error}</Alert>}
              {success && !editing && <Alert tone="success">{success}</Alert>}

              {!editing ? (
                <>
                  <section id="overview" className="scroll-mt-6">
                    <div className="flex flex-col gap-5 border-b border-[#e8e6e1] pb-8 sm:flex-row sm:items-end sm:justify-between">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9a7b41]">DYD UGP Admissions 2026–27</p>
                        <h1 className="mt-2 font-display text-[34px] font-medium leading-[1.08] tracking-[-0.035em] text-[#17202e] sm:text-[40px]">
                          {application?.full_name ? `Welcome, ${firstName(application.full_name)}` : "Welcome to your application"}
                        </h1>
                        <p className="mt-3 max-w-[760px] text-[14px] leading-6 text-[#767874]">
                          One place to review your application, monitor its progress, and read official admissions notices.
                        </p>
                      </div>

                      <div className="shrink-0 sm:pb-1">
                        {application ? <StatusBadge status={application.status} /> : <span className="text-[12px] font-medium text-[#77756f]">Application not started</span>}
                      </div>
                    </div>

                    <div className="mt-7 rounded-[18px] border border-[#dedbd5] bg-white shadow-[0_8px_30px_-24px_rgba(15,23,42,0.38)]">
                      <div className="flex flex-col gap-5 px-5 py-5 sm:px-6 sm:py-6 lg:flex-row lg:items-center lg:justify-between">
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#a09e98]">Application status</p>
                          <div className="mt-1.5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                            <h2 className="font-display text-[23px] font-medium tracking-[-0.02em] text-[#1b2635]">
                              {application ? statusTitle(application.status) : "Begin your application"}
                            </h2>
                            {application?.submitted_at && (
                              <span className="text-[12px] text-[#8a8985]">Submitted {formatDate(application.submitted_at)}</span>
                            )}
                          </div>
                        </div>

                        {!application && (
                          <button
                            type="button"
                            onClick={() => setEditing(true)}
                            className="inline-flex items-center justify-center rounded-lg bg-[#17345f] px-4 py-2.5 text-[13px] font-semibold text-white transition hover:bg-[#214474] focus:outline-none focus:ring-4 focus:ring-[#17345f]/10"
                          >
                            Start application
                          </button>
                        )}
                      </div>

                      <div className="border-t border-[#eceae6] px-5 py-5 sm:px-6">
                        <div className="grid grid-cols-4 gap-3 sm:gap-6">
                          {journey.steps.map((step, index) => (
                            <div key={step.label}>
                              <div className="flex items-center">
                                <div className={`h-1.5 w-full rounded-full ${index < journey.completed ? "bg-[#17345f]" : "bg-[#e6e4df]"}`} />
                              </div>
                              <div className="mt-2 flex items-center justify-between gap-2">
                                <span className={`text-[11px] font-medium ${index < journey.completed ? "text-[#39404a]" : "text-[#a1a09b]"}`}>{step.label}</span>
                                {index === journey.current && <span className="hidden text-[10px] font-semibold uppercase tracking-[0.1em] text-[#9a7b41] sm:block">Current</span>}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </section>

                  <section id="application" className="mt-10 scroll-mt-6">
                    <div className="flex items-end justify-between border-b border-[#e8e6e1] pb-4">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#a09e98]">Your record</p>
                        <h2 className="mt-1 text-[20px] font-semibold tracking-[-0.02em] text-[#1d2633]">Application details</h2>
                      </div>
                      {application && !locked && (
                        <button
                          type="button"
                          onClick={() => setEditing(true)}
                          className="rounded-lg border border-[#d9d6d0] bg-white px-3.5 py-2 text-[12px] font-semibold text-[#48505a] transition hover:border-[#c7c4bd] hover:bg-[#fbfbfa] focus:outline-none focus:ring-4 focus:ring-black/5"
                        >
                          Edit application
                        </button>
                      )}
                    </div>

                    {application ? (
                      <ApplicationRecord application={application} locked={locked} />
                    ) : (
                      <EmptyApplication onStart={() => setEditing(true)} />
                    )}
                  </section>

                  <section id="notices" className="mt-10 scroll-mt-6">
                    <div className="border-b border-[#e8e6e1] pb-4">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#a09e98]">From University of Jammu</p>
                      <h2 className="mt-1 text-[20px] font-semibold tracking-[-0.02em] text-[#1d2633]">Official notices</h2>
                    </div>
                    <NoticeList broadcasts={broadcasts} />
                  </section>

                  <footer className="mt-12 border-t border-[#e8e6e1] pt-5 text-[11px] text-[#a09e98]">
                    University of Jammu · Office of Admissions · DYD (Design Your Degree) · UGP Applicant Portal
                  </footer>
                </>
              ) : (
                <ApplicationForm
                  application={application}
                  form={form}
                  update={update}
                  handleSubmit={handleSubmit}
                  submitting={submitting}
                  setEditing={setEditing}
                  success={success}
                />
              )}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

function ApplicationRecord({ application, locked }) {
  const submitted = application.submitted_at ? formatDate(application.submitted_at, { month: "long", day: "numeric", year: "numeric" }) : "—";
  const dob = application.date_of_birth ? application.date_of_birth.slice(0, 10) : "—";

  return (
    <div className="mt-5 overflow-hidden rounded-[18px] border border-[#dedbd5] bg-white shadow-[0_8px_30px_-24px_rgba(15,23,42,0.35)]">
      <div className="grid gap-x-10 gap-y-7 px-5 py-6 sm:grid-cols-2 sm:px-7 sm:py-7 xl:grid-cols-3">
        <RecordItem label="Full name" value={application.full_name} />
        <RecordItem label="Program" value={application.program} />
        <RecordItem label="Phone" value={application.phone || "—"} />
        <RecordItem label="Date of birth" value={dob} />
        <RecordItem label="Previous school" value={application.previous_school || "—"} />
        <RecordItem label="Percentage / GPA" value={application.percentage ?? "—"} />
        <RecordItem label="Submitted" value={submitted} />
        <RecordItem label="Decision" value={statusTitle(application.status)} />
      </div>

      {application.statement && (
        <div className="border-t border-[#eceae6] px-5 py-6 sm:px-7">
          <p className="text-[11px] font-semibold uppercase tracking-[0.13em] text-[#a09e98]">Statement of purpose</p>
          <p className="mt-3 max-w-3xl whitespace-pre-line text-[14px] leading-7 text-[#59606a]">{application.statement}</p>
        </div>
      )}

      {application.review_notes && (
        <div className="border-t border-[#eceae6] bg-[#faf9f7] px-5 py-5 sm:px-7">
          <p className="text-[11px] font-semibold uppercase tracking-[0.13em] text-[#9a7b41]">Admissions note</p>
          <p className="mt-2 text-[13px] leading-6 text-[#555b63]">{application.review_notes}</p>
        </div>
      )}

      <div className="border-t border-[#eceae6] px-5 py-4 sm:px-7">
        <p className="text-[12px] leading-5 text-[#8b8984]">
          {locked
            ? "Your application is locked because a decision has been recorded."
            : "You may update your application while it remains under review."}
        </p>
      </div>
    </div>
  );
}

function EmptyApplication({ onStart }) {
  return (
    <div className="mt-5 rounded-[18px] border border-[#dedbd5] bg-white px-6 py-9 shadow-[0_8px_30px_-24px_rgba(15,23,42,0.35)] sm:px-8">
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9a7b41]">Application workspace</p>
      <h3 className="mt-2 font-display text-[25px] font-medium tracking-[-0.02em] text-[#1d2633]">Your application has not been submitted.</h3>
      <p className="mt-2 max-w-xl text-[14px] leading-6 text-[#7a7b78]">
        Enter your personal and academic information, add your statement, and submit once everything is ready.
      </p>
      <button
        type="button"
        onClick={onStart}
        className="mt-6 rounded-lg bg-[#17345f] px-4 py-2.5 text-[13px] font-semibold text-white transition hover:bg-[#214474] focus:outline-none focus:ring-4 focus:ring-[#17345f]/10"
      >
        Start application
      </button>
    </div>
  );
}

function ApplicationForm({ application, form, update, handleSubmit, submitting, setEditing, success }) {
  return (
    <div className="mx-auto max-w-none">
      <div className="mb-8 flex items-end justify-between border-b border-[#e8e6e1] pb-5">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#9a7b41]">Application</p>
          <h1 className="mt-1.5 font-display text-[30px] font-medium tracking-[-0.03em] text-[#17202e]">
            {application ? "Edit application" : "Complete your application"}
          </h1>
          <p className="mt-2 text-[13px] leading-6 text-[#7c7b77]">Please use your official information and review it carefully before submitting.</p>
        </div>
        {application && <StatusBadge status={application.status} />}
      </div>

      {success && <Alert tone="success">{success}</Alert>}

      <form onSubmit={handleSubmit} className="rounded-[18px] border border-[#dedbd5] bg-white shadow-[0_8px_30px_-24px_rgba(15,23,42,0.35)]">
        <fieldset disabled={submitting} className="space-y-0 disabled:opacity-60">
          <FormSection title="Personal information">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Full name" value={form.fullName} onChange={update("fullName")} required placeholder="Your full name" />
              <Field label="Phone" value={form.phone} onChange={update("phone")} placeholder="Phone number" />
              <Field label="Date of birth" type="date" value={form.dateOfBirth} onChange={update("dateOfBirth")} />
            </div>
          </FormSection>

          <FormSection title="Academic information" bordered>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Program applying to" value={form.program} onChange={update("program")} required placeholder="DYD (Design Your Degree) · UGP" />
              <Field label="Previous school" value={form.previousSchool} onChange={update("previousSchool")} placeholder="School / college name" />
              <Field label="Percentage / GPA" type="number" step="0.01" value={form.percentage} onChange={update("percentage")} placeholder="e.g. 92.5" />
            </div>
          </FormSection>

          <FormSection title="Statement of purpose" bordered>
            <label className="block text-[13px] font-semibold text-[#343a44]">Your statement</label>
            <textarea
              rows={9}
              value={form.statement}
              onChange={update("statement")}
              className="mt-2.5 w-full resize-y rounded-lg border border-[#d8d5ce] bg-[#fcfcfb] px-3.5 py-3 text-[13px] leading-6 text-[#202733] outline-none transition placeholder:text-[#aaa8a2] focus:border-[#8799b1] focus:bg-white focus:ring-4 focus:ring-[#17345f]/5"
              placeholder="Why this program, and why you?"
            />
            <p className="mt-2 text-[11px] text-[#a09e98]">Write clearly and focus on your academic interests, goals, and motivation.</p>
          </FormSection>

          <div className="flex flex-col-reverse gap-3 border-t border-[#eceae6] px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="text-[12px] font-semibold text-[#6f6f6c] transition hover:text-[#33383f]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-[#17345f] px-5 py-2.5 text-[13px] font-semibold text-white transition hover:bg-[#214474] focus:outline-none focus:ring-4 focus:ring-[#17345f]/10 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Saving…" : application ? "Save changes" : "Submit application"}
            </button>
          </div>
        </fieldset>
      </form>
    </div>
  );
}

function FormSection({ title, bordered = false, children }) {
  return (
    <section className={`${bordered ? "border-t border-[#eceae6]" : ""} px-5 py-6 sm:px-7 sm:py-7`}>
      <h2 className="text-[14px] font-semibold tracking-[-0.01em] text-[#242c38]">{title}</h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function NoticeList({ broadcasts }) {
  if (broadcasts.length === 0) {
    return (
      <div className="mt-5 rounded-[18px] border border-dashed border-[#d8d5ce] bg-[#fbfbfa] px-5 py-7 text-[13px] text-[#85837f]">
        No official notices have been published yet.
      </div>
    );
  }

  return (
    <div className="mt-5 divide-y divide-[#eceae6] rounded-[16px] border border-[#dedbd5] bg-white shadow-[0_8px_26px_-22px_rgba(15,23,42,0.3)]">
      {broadcasts.map((notice) => (
        <article key={notice.id} className="px-5 py-5 sm:px-7 sm:py-5">
          <div className="flex gap-3.5">
            <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#9a7b41]" />
            <div className="min-w-0">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                <h3 className="text-[13px] font-semibold text-[#2a313b]">{notice.title}</h3>
                <time className="text-[10px] font-medium uppercase tracking-[0.1em] text-[#a09e98]">
                  {formatDate(notice.created_at)}
                </time>
              </div>
              <p className="mt-1.5 max-w-3xl text-[13px] leading-6 text-[#71736f]">{notice.message}</p>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

function RecordItem({ label, value }) {
  return (
    <div>
      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#a09e98]">{label}</p>
      <p className="mt-1.5 break-words text-[14px] font-medium text-[#343b45]">{value}</p>
    </div>
  );
}

function Field({ label, required, ...props }) {
  return (
    <div>
      <label className="block text-[13px] font-semibold text-[#343a44]">
        {label}
        {required && <span className="ml-1 text-[#9a7b41]">*</span>}
      </label>
      <input
        {...props}
        required={required}
        className="mt-2 w-full rounded-lg border border-[#d8d5ce] bg-[#fcfcfb] px-3.5 py-3 text-[13px] text-[#202733] outline-none transition placeholder:text-[#aaa8a2] focus:border-[#8799b1] focus:bg-white focus:ring-4 focus:ring-[#17345f]/5"
      />
    </div>
  );
}

function Alert({ tone, children }) {
  const isSuccess = tone === "success";
  return (
    <div className={`mb-6 rounded-lg border px-4 py-3 text-[13px] ${isSuccess ? "border-[#cfe0d3] bg-[#f5faf6] text-[#365c40]" : "border-[#e5ceca] bg-[#fcf6f5] text-[#7a4039]"}`}>
      {children}
    </div>
  );
}

function LoadingState() {
  return (
    <div className="min-h-screen bg-[#f7f7f5]">
      <div className="border-b border-[#e8e6e1] bg-[#fafaf9]">
        <div className="mx-auto flex h-[72px] max-w-[1600px] items-center px-5 sm:px-8">
          <div className="h-9 w-36 animate-pulse rounded bg-[#e8e6e1]" />
        </div>
      </div>
      <div className="mx-auto max-w-none px-5 py-10 sm:px-8">
        <div className="animate-pulse">
          <div className="h-3 w-28 rounded bg-[#dfddd8]" />
          <div className="mt-3 h-10 w-72 rounded bg-[#dfddd8]" />
          <div className="mt-3 h-4 w-[540px] max-w-full rounded bg-[#e7e5e0]" />
          <div className="mt-8 h-44 rounded-[20px] bg-white ring-1 ring-[#e3e0da]" />
          <div className="mt-9 h-7 w-44 rounded bg-[#e2e0db]" />
          <div className="mt-4 h-64 rounded-[20px] bg-white ring-1 ring-[#e3e0da]" />
        </div>
      </div>
    </div>
  );
}

function getJourney(application) {
  const steps = [
    { label: "Started" },
    { label: "Submitted" },
    { label: "Under review" },
    { label: "Decision" },
  ];

  if (!application) return { steps, completed: 1, current: 0 };
  if (application.status === "pending") return { steps, completed: 3, current: 2 };
  return { steps, completed: 4, current: 3 };
}

function statusTitle(status) {
  if (!status) return "Pending";
  if (status === "pending") return "Under review";
  if (status === "approved") return "Decision issued";
  if (status === "rejected") return "Decision issued";
  return status.charAt(0).toUpperCase() + status.slice(1);
}

function firstName(value) {
  return value.trim().split(/\s+/)[0] || "there";
}

function getInitials(value) {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "A";
}

function formatDate(value, options) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, options || { month: "short", day: "numeric", year: "numeric" });
}
